import { setHeroNotification } from './demo-ui.js?v=20261214-musique';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const $$ = selector => [...document.querySelectorAll(selector)];
$$('.reveal').forEach(element => element.classList.remove('reveal'));

if ('IntersectionObserver' in window) {
  initAmbient();
  if (!reduced.matches) initReveals();
}

function initAmbient() {
  const zones = $$('.hero-scene, .demo-stage, .demo-start-hint, .swiss-card, .project-path, .adapt-options, .faq-list, .trial-media, .footer');
  const control = document.querySelector('.ambient-toggle');
  const hero = document.querySelector('.hero-scene');
  let paused = false;
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) target.classList.toggle('ambient-in-view', isIntersecting);
    syncNotifications();
  }, {threshold: .02});
  for (const zone of zones) observer.observe(zone);

  function update() {
    control.hidden = reduced.matches;
    control.textContent = paused ? 'Reprendre les animations' : 'Mettre les animations en pause';
    control.setAttribute('aria-pressed', String(paused));
    document.body.classList.toggle('ambient-paused', paused || reduced.matches || document.hidden);
    syncNotifications();
  }
  control.addEventListener('click', () => {
    paused = !paused;
    update();
  });
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', update);

  // Rotate short sample messages and the occasional calendar reminder.
  const examples = [
    { kind: 'message', message: { sender: 'thomas', text: 'Je passe dimanche, maman.' } },
    { kind: 'message', message: { sender: 'alice', text: 'Je pense à toi.' } },
    { kind: 'agenda' },
    { kind: 'message', message: { sender: 'thomas', text: 'Je t’apporte du gâteau.' } },
    { kind: 'message', message: { sender: 'alice', text: 'On s’appelle ce soir ?' } },
    { kind: 'agenda' },
  ];
  let activeNotice = null;
  let leaving = false;
  let shown = 0;
  let noticeTimer;
  function syncNotifications() {
    const inView = hero.classList.contains('ambient-in-view');
    if (!inView || paused || reduced.matches || document.hidden) {
      clearTimeout(noticeTimer);
      noticeTimer = undefined;
      if (reduced.matches && activeNotice) {
        activeNotice = null;
        leaving = false;
        setHeroNotification(null);
      }
      return;
    }
    if (noticeTimer !== undefined) return;
    const delay = leaving ? 440 : activeNotice ? 5200 : shown === 0 ? 2800 : 8200;
    noticeTimer = setTimeout(() => {
      noticeTimer = undefined;
      if (!activeNotice) {
        activeNotice = examples[shown++ % examples.length];
        setHeroNotification(activeNotice);
      } else if (!leaving) {
        leaving = true;
        setHeroNotification(activeNotice, 'leaving');
      } else {
        activeNotice = null;
        leaving = false;
        setHeroNotification(null);
      }
      syncNotifications();
    }, delay);
  }
  update();
}

function initReveals() {
  document.documentElement.classList.add('motion');

  for (const title of $$('main h1, main h2')) {
    const lines = title.innerHTML.split(/<br\s*\/?>/i);
    title.innerHTML = lines.map((line, index) =>
      `<span class="m-line" style="--m-l:${index}"><span>${line}</span></span>`).join('');
    title.classList.add('m-title');
  }

  const cards = [
    '.hero-scene', '.demo-stage', '.swiss-card', '.swiss-seal', '.swiss-points > li',
    '.project-path > li', '.adapt-options', '.adapt-example', '.adapt-device',
    '.faq-list > details', '.trial-media',
  ];
  const paragraphs = $$('main p').filter(p => !p.closest('#demo-player') && !p.classList.contains('sr-only'));
  const controls = $$('.hero-actions, .demo-player-controls, .demo-start-hint, .demo-bottom, .project-path a, .trial-invite > .button');
  const subtitles = $$('main h3').filter(h => !h.closest('#demo-player'));
  for (const el of $$(cards.join(','))) el.classList.add('m-item', 'm-card');
  for (const el of [...paragraphs, ...subtitles]) el.classList.add('m-item', 'm-copy');
  for (const el of controls) el.classList.add('m-item');

  const reveal = (element, delay = 0, quick = false) => {
    element.style.setProperty('--m-d', `${delay}ms`);
    if (quick) element.classList.add('m-quick');
    element.classList.add('m-in');
    observer.unobserve(element);
  };

  const observer = new IntersectionObserver(entries => {
    let visible = 0;
    for (const {isIntersecting, target} of entries) {
      if (isIntersecting) reveal(target, Math.min(visible++ * 48, 150));
    }
  }, { threshold: .06, rootMargin: '0px 0px -22px 0px' });
  $$('.m-title, .m-item').forEach(element => observer.observe(element));

  document.addEventListener('focusin', ({target}) => {
    let element = target;
    while (element && element !== document.body) {
      if (element.matches('.m-item:not(.m-in), .m-title:not(.m-in)')) reveal(element, 0, true);
      element = element.parentElement;
    }
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) $$('.m-item:not(.m-in), .m-title:not(.m-in)').forEach(el => reveal(el, 0, true));
  });

  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);

  const layers = [
    ['.orbit-one', -60], ['.orbit-two', -100], ['.scene-star', -140], ['.swiss-seal', -24],
  ].flatMap(([selector, speed]) => $$(selector).map(element => ({element, speed})));
  let frame = 0;
  function update() {
    frame = 0;
    if (reduced.matches) {
      layers.forEach(({element}) => element.style.removeProperty('--m-p'));
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    const height = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${height > 0 ? Math.min(1, scrollY / height) : 0})`;
    const factor = innerWidth <= 600 ? .5 : 1;
    for (const {element, speed} of layers) {
      const box = element.getBoundingClientRect();
      if (box.bottom < -200 || box.top > innerHeight + 200) continue;
      const progress = 1 - (box.top + box.height / 2) / (innerHeight / 2);
      element.style.setProperty('--m-p', `${(progress * speed * factor).toFixed(1)}px`);
    }
  }
  const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
  addEventListener('scroll', queue, {passive:true});
  addEventListener('resize', queue);
  reduced.addEventListener('change', queue);
  update();
}
