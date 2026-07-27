const menuButton = document.querySelector('.menu-button');
const nav = document.querySelector('.nav');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const closeMenu = () => { nav.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false'); };
menuButton.addEventListener('click', () => { const open = nav.classList.toggle('open'); menuButton.setAttribute('aria-expanded', String(open)); });
document.querySelectorAll('.nav a').forEach(link => link.addEventListener('click', closeMenu));
window.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); } }), { threshold: .12, rootMargin: '0px 0px -5%' });
document.querySelectorAll('.reveal').forEach(item => revealObserver.observe(item));

const stats = document.querySelector('.stats');
const animateCount = element => { const target = Number(element.dataset.count), startedAt = performance.now(), duration = 1150; const tick = now => { const progress = Math.min((now - startedAt) / duration, 1); element.firstChild.nodeValue = `${Math.round(target * (1 - Math.pow(1 - progress, 4)))}`; if (progress < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
const statsObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (!entry.isIntersecting) return; entry.target.querySelectorAll('.count').forEach(count => reducedMotion ? count.firstChild.nodeValue = count.dataset.count : animateCount(count)); statsObserver.unobserve(entry.target); }), { threshold: .4 });
statsObserver.observe(stats);

const navLinks = document.querySelectorAll('.nav a');
const navObserver = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`)); }), { rootMargin: '-35% 0px -55% 0px' });
document.querySelectorAll('main section[id]').forEach(section => navObserver.observe(section));

const art = document.querySelector('.hero-art'), globe = document.querySelector('.orb-one'), mascot = document.querySelector('.kenny-mascot'), tiltControl = document.querySelector('.tilt-control');
let artTarget = { x: 0, y: 0 }, artCurrent = { x: 0, y: 0 };
const clamp = value => Math.max(-1, Math.min(1, value));
const setArtTarget = (x, y) => { artTarget = { x: clamp(x), y: clamp(y) }; };
if (canHover && !reducedMotion) {
  art.addEventListener('pointermove', event => { const box = art.getBoundingClientRect(); setArtTarget((event.clientX - box.left) / box.width - .5, (event.clientY - box.top) / box.height - .5); });
  art.addEventListener('pointerleave', () => setArtTarget(0, 0));
  const animateArt = () => { artCurrent.x += (artTarget.x - artCurrent.x) * .09; artCurrent.y += (artTarget.y - artCurrent.y) * .09; globe.style.translate = `${artCurrent.x * 18}px ${artCurrent.y * 14}px`; mascot.style.setProperty('--mascot-x', `${artCurrent.x * 15}px`); mascot.style.setProperty('--mascot-y', `${artCurrent.y * 10}px`); mascot.style.setProperty('--mascot-tilt', `${artCurrent.x * 5}deg`); requestAnimationFrame(animateArt); };
  requestAnimationFrame(animateArt);
}
const enableTilt = () => { window.addEventListener('deviceorientation', event => setArtTarget((event.gamma || 0) / 28, (event.beta || 0) / 38), { passive: true }); tiltControl.textContent = 'Tilt enabled ✓'; tiltControl.disabled = true; };
tiltControl.addEventListener('click', async () => { try { if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') { if (await DeviceOrientationEvent.requestPermission() === 'granted') enableTilt(); } else enableTilt(); } catch { tiltControl.textContent = 'Tilt unavailable'; } });

const greeting = document.querySelector('.mascot-greeting');
const mascotMessages = [
  'I’m Kenneth — nice to meet you!',
  'I edit ads for TikTok, Reels, Facebook, and YouTube Shorts.',
  'I work on hooks, pacing, captions, and ad variations.',
  'I also build useful AI workflows and small tools.',
  'I’m based in the Philippines and available remotely.'
];
let mascotMessageIndex = 0;
mascot.addEventListener('click', () => {
  greeting.innerHTML = `${mascotMessages[mascotMessageIndex]} <b>✦</b>`;
  mascotMessageIndex = (mascotMessageIndex + 1) % mascotMessages.length;
  mascot.classList.remove('is-greeting');
  void mascot.offsetWidth;
  mascot.classList.add('is-greeting');
});
mascot.addEventListener('animationend', event => { if (event.animationName === 'mascot-hello') mascot.classList.remove('is-greeting'); });

const typingCode = document.querySelector('#typing-code');
const codeExamples = [
  `memory = SQLiteStore()\nagent = AI(model="llama3")\n\n@app.post("/chat")\nasync def respond(message):\n  context = memory.recall()\n  return await agent.think()`,
  `# a helpful memory, not just a reply\ncontext = memory.recall()\nanswer = await agent.think(context)\n\nreturn {"reply": answer}`
];
const highlightCode = source => source
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/(#.*|"[^"]*"|@app\.post|\b(?:memory|agent|async def|return await)\b|\b(?:respond|recall|think)\b)/g, token => {
    if (token.startsWith('#')) return `<span class="code-comment">${token}</span>`;
    if (token.startsWith('"')) return `<span class="code-string">${token}</span>`;
    if (token.startsWith('@')) return `<span class="code-decorator">${token}</span>`;
    if (['respond', 'recall', 'think'].includes(token)) return `<span class="code-fn">${token}</span>`;
    return `<span class="code-key">${token}</span>`;
  });
const wait = milliseconds => new Promise(resolve => window.setTimeout(resolve, milliseconds));
const playTyping = async () => {
  if (reducedMotion) { typingCode.innerHTML = highlightCode(codeExamples[0]); return; }
  let example = 0;
  while (true) {
    const fullText = codeExamples[example];
    for (let index = 1; index <= fullText.length; index += 1) { typingCode.innerHTML = highlightCode(fullText.slice(0, index)); await wait(18); }
    await wait(1700);
    for (let index = fullText.length; index >= 0; index -= 2) { typingCode.innerHTML = highlightCode(fullText.slice(0, index)); await wait(8); }
    await wait(300);
    example = (example + 1) % codeExamples.length;
  }
};
playTyping();

if (!reducedMotion) { const planets = [[document.querySelector('.orb-two'), 1, 124, 84, .64, 1.03], [document.querySelector('.orb-three'), -1, 106, 72, .58, 1]]; const orbit = time => { planets.forEach(([planet, direction, radiusX, radiusY, minScale, maxScale], index) => { const angle = direction * time * (index ? .00061 : .00042) + (index ? Math.PI : 0), depth = (Math.sin(angle) + 1) / 2; planet.style.transform = `translate(${Math.cos(angle) * radiusX}px, ${Math.sin(angle) * radiusY}px) scale(${minScale + (maxScale - minScale) * depth})`; planet.style.zIndex = Math.round(depth * 3); planet.style.opacity = .72 + depth * .28; }); requestAnimationFrame(orbit); }; requestAnimationFrame(orbit); }

const progress = document.querySelector('.scroll-progress'), topButton = document.querySelector('.back-to-top'); let scrollQueued = false;
window.addEventListener('scroll', () => { if (scrollQueued) return; scrollQueued = true; requestAnimationFrame(() => { const scrollable = document.documentElement.scrollHeight - window.innerHeight; progress.style.transform = `scaleX(${scrollable ? window.scrollY / scrollable : 0})`; topButton.classList.toggle('show', window.scrollY > 520); scrollQueued = false; }); }, { passive: true });
topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

if (canHover && !reducedMotion) { document.querySelectorAll('.button').forEach(button => { button.addEventListener('pointermove', event => { const box = button.getBoundingClientRect(); button.style.translate = `${(event.clientX - box.left - box.width / 2) * .06}px ${(event.clientY - box.top - box.height / 2) * .06}px`; }); button.addEventListener('pointerleave', () => { button.style.translate = '0 0'; }); }); const glow = document.querySelector('.cursor-glow'); let glowTarget = { x: 0, y: 0 }, glowCurrent = { x: 0, y: 0 }; window.addEventListener('pointermove', event => { glowTarget = { x: event.clientX, y: event.clientY }; glow.style.opacity = '1'; }, { passive: true }); const animateGlow = () => { glowCurrent.x += (glowTarget.x - glowCurrent.x) * .16; glowCurrent.y += (glowTarget.y - glowCurrent.y) * .16; glow.style.left = `${glowCurrent.x}px`; glow.style.top = `${glowCurrent.y}px`; requestAnimationFrame(animateGlow); }; requestAnimationFrame(animateGlow); }
if (canHover && !reducedMotion) {
  document.querySelectorAll('.service-card, .video-card, .education-card').forEach(card => {
    let targetX = 0, targetY = 0, currentX = 0, currentY = 0, active = false;
    card.addEventListener('pointermove', event => {
      const box = card.getBoundingClientRect();
      targetX = ((event.clientX - box.left) / box.width - .5) * 5;
      targetY = ((event.clientY - box.top) / box.height - .5) * -5;
      active = true;
    });
    card.addEventListener('pointerleave', () => { targetX = 0; targetY = 0; active = false; });
    const animateCard = () => {
      currentX += (targetX - currentX) * .12;
      currentY += (targetY - currentY) * .12;
      if (Math.abs(currentX) > .01 || Math.abs(currentY) > .01 || active) card.style.transform = `perspective(900px) rotateY(${currentX}deg) rotateX(${currentY}deg) translateY(-5px)`;
      else card.style.transform = '';
      requestAnimationFrame(animateCard);
    };
    requestAnimationFrame(animateCard);
  });
}

document.getElementById('year').textContent = new Date().getFullYear();

const videoDialog = document.querySelector('.video-dialog');
const videoFrame = videoDialog?.querySelector('iframe');
const videoTitle = videoDialog?.querySelector('#video-dialog-title');
const videoSource = videoDialog?.querySelector('.video-source');
const closeVideo = () => {
  if (!videoDialog?.open) return;
  videoDialog.close();
  videoFrame.src = '';
};
document.querySelectorAll('[data-video-id]').forEach(card => card.addEventListener('click', () => {
  const id = card.dataset.videoId;
  videoTitle.textContent = card.dataset.videoTitle;
  videoFrame.src = `https://drive.google.com/file/d/${id}/preview`;
  videoSource.href = `https://drive.google.com/file/d/${id}/view`;
  videoDialog.showModal();
}));
videoDialog?.querySelector('.video-close')?.addEventListener('click', closeVideo);
videoDialog?.addEventListener('click', event => { if (event.target === videoDialog) closeVideo(); });
videoDialog?.addEventListener('close', () => { videoFrame.src = ''; });

const videoCards = [...document.querySelectorAll('.video-card')];
const videoFilters = [...document.querySelectorAll('[data-video-filter]')];
const moreVideosButton = document.querySelector('#video-more');
let activeVideoCategory = 'all';
let showAllVideos = false;
videoCards.forEach((card, index) => card.dataset.category = index < 7 ? 'ai-video' : 'ad-creative');
const renderVideoGallery = () => {
  let shown = 0;
  const matching = videoCards.filter(card => activeVideoCategory === 'all' || card.dataset.category === activeVideoCategory);
  videoCards.forEach(card => {
    const matches = matching.includes(card);
    const visible = matches && (showAllVideos || shown++ < 3);
    card.classList.toggle('is-filtered-out', !visible);
    card.tabIndex = visible ? 0 : -1;
  });
  const hasMore = matching.length > 3;
  moreVideosButton.hidden = !hasMore;
  moreVideosButton.innerHTML = showAllVideos ? 'Show fewer edits <b>↑</b>' : `See ${matching.length - 3} more edits <b>↓</b>`;
};
videoFilters.forEach(filter => filter.addEventListener('click', () => {
  activeVideoCategory = filter.dataset.videoFilter;
  showAllVideos = false;
  videoFilters.forEach(button => button.classList.toggle('is-active', button === filter));
  renderVideoGallery();
}));
moreVideosButton?.addEventListener('click', () => { showAllVideos = !showAllVideos; renderVideoGallery(); });
renderVideoGallery();

document.querySelectorAll('.tool-logo img').forEach(image => {
  image.addEventListener('error', () => {
    if (!image.dataset.retry) {
      image.dataset.retry = 'true';
      const slug = image.src.split('/').pop().split('?')[0];
      image.src = `https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/${slug}.svg`;
      return;
    }
    const fallback = document.createElement('span');
    fallback.className = 'tool-logo-fallback';
    fallback.textContent = image.alt;
    image.replaceWith(fallback);
  }, { once: false });
  if (image.complete && !image.naturalWidth) image.dispatchEvent(new Event('error'));
});

const gameStart = document.querySelector('#game-start');
const gameBeat = document.querySelector('#game-beat');
const gameStage = document.querySelector('#game-stage');
const gameScore = document.querySelector('#game-score');
const gameTime = document.querySelector('#game-time');
const gameMessage = document.querySelector('#game-message');
let gameTimer, gameMoveTimer, score = 0, timeLeft = 20, gameLive = false;
const moveBeat = () => {
  const x = 10 + Math.random() * 70;
  const y = 12 + Math.random() * 66;
  gameBeat.style.left = `${x}%`;
  gameBeat.style.top = `${y}%`;
};
const stopGame = () => {
  gameLive = false;
  clearInterval(gameTimer); clearInterval(gameMoveTimer);
  gameBeat.hidden = true;
  gameMessage.textContent = `Final score: ${score}. Timing matters.`;
  gameStart.disabled = false;
  gameStart.innerHTML = 'Play again <b>▶</b>';
};
gameStart?.addEventListener('click', () => {
  score = 0; timeLeft = 20; gameLive = true;
  gameScore.textContent = score; gameTime.textContent = timeLeft;
  gameMessage.textContent = 'Catch the KP beat marker.';
  gameBeat.hidden = false; gameStart.disabled = true; moveBeat();
  clearInterval(gameTimer); clearInterval(gameMoveTimer);
  gameMoveTimer = setInterval(moveBeat, 780);
  gameTimer = setInterval(() => { timeLeft -= 1; gameTime.textContent = timeLeft; if (!timeLeft) stopGame(); }, 1000);
});
gameBeat?.addEventListener('click', () => {
  if (!gameLive) return;
  score += 1; gameScore.textContent = score; gameMessage.textContent = score > 8 ? 'Sharp timing.' : 'Nice cut.';
  moveBeat();
});
