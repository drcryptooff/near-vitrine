import { pauseDemo } from './demo-ui.js?v=20261212-tablette';
import { setupDemoNavigation } from './demo-navigation.js?v=20261113-music3';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const choices = $$('[data-phrase]');
const examples = $$('[data-example]');
choices.forEach(choice => choice.addEventListener('click', () => {
  stopReading();
  choices.forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
  examples.forEach(panel => {
    panel.hidden = panel.dataset.example !== choice.dataset.phrase;
    panel.toggleAttribute('data-play', !panel.hidden);
    if (!panel.hidden) {
      panel.getAnimations({ subtree: true }).forEach(animation => { animation.currentTime = 0; });
    }
  });
}));

const reading = $('#sight-voice');
const listenButton = $('.listen-example');
const listenLabel = listenButton.querySelector('span');

function stopReading() {
  reading.pause();
  reading.currentTime = 0;
  listenLabel.textContent = 'Écouter l’assistante';
}

listenButton.addEventListener('click', () => {
  if (!reading.paused) return stopReading();
  pauseDemo();
  reading.play().catch(error => {
    if (error.name !== 'AbortError') listenLabel.textContent = 'Réessayer la lecture';
  });
});
reading.addEventListener('play', () => { listenLabel.textContent = 'Arrêter la lecture'; });
reading.addEventListener('ended', stopReading);
$('#demo-audio').addEventListener('play', stopReading);
document.addEventListener('visibilitychange', () => { if (document.hidden) stopReading(); });

const firstExample = examples.find(panel => !panel.hidden);
if (firstExample && 'IntersectionObserver' in window) {
  const onView = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      firstExample.setAttribute('data-play', '');
      onView.disconnect();
    }
  }, { threshold: .5 });
  onView.observe(firstExample);
}

setupDemoNavigation();

$('.menu-toggle').addEventListener('click', () => {
  const open = $('#nav-links').classList.toggle('open');
  $('.menu-toggle').setAttribute('aria-expanded', String(open));
  $('.menu-toggle').setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
});
$('#nav-links').addEventListener('click', (event) => { if(event.target.closest('a')) { $('#nav-links').classList.remove('open'); $('.menu-toggle').setAttribute('aria-expanded','false'); $('.menu-toggle').setAttribute('aria-label','Ouvrir le menu'); } });
document.addEventListener('keydown', event => { if (event.key === 'Escape') { $('#nav-links').classList.remove('open'); $('.menu-toggle').setAttribute('aria-expanded', 'false'); $('.menu-toggle').setAttribute('aria-label', 'Ouvrir le menu'); } });

const dialogContent = {
  privacy: '<h2>Vos données sur ce site</h2><p>Aucun traceur publicitaire, aucune mesure d’audience, aucun formulaire. Polices, images et voix sont fournies avec le site.</p><p>La démo est fictive : elle n’utilise pas votre micro, n’appelle aucun service d’IA et n’envoie aucun message.</p><p>Le bouton de contact ouvre votre messagerie. Vous pouvez écrire à l’équipe Near pour poser une question ou demander la suppression de vos données.</p>',
  legal: '<h2>Near, un projet en développement.</h2><p>Ce site présente Near et sa démonstration. Le projet prépare ses essais. Le tarif et les conditions de mise à disposition de la tablette restent à confirmer.</p><p>Jeanne et Alice sont des personnages fictifs. Les images et les voix illustrent un exemple de conversation familiale.</p><p><a href="mailto:Marvinnussberger@gmail.com">Contacter l’équipe Near</a></p>'
};
$$('[data-dialog]').forEach(button => button.addEventListener('click', () => { pauseDemo(); $('#dialog-content').innerHTML = dialogContent[button.dataset.dialog]; $('#info-dialog').showModal(); }));
$('.dialog-close').addEventListener('click', () => $('#info-dialog').close());
$('.dialog-done').addEventListener('click', () => $('#info-dialog').close());
$('#info-dialog').addEventListener('click', event => { if (event.target === $('#info-dialog')) { const r = event.target.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) event.target.close(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseDemo(); });
window.addEventListener('pagehide', pauseDemo);
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: .08 });
  $$('.intro-grid, .two-world-grid, .ai-grid, .difference-heading, .day-grid, .trust-title, .swiss-card, .project-grid').forEach(element => { element.classList.add('reveal'); observer.observe(element); });
  const demoObserver = new IntersectionObserver(entries => { if (!entries[0].isIntersecting) pauseDemo(); }); demoObserver.observe($('#demo'));
}
