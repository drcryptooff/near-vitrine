import { pauseDemo } from './demo-ui.js?v=20261202-coherence';
import { setupDemoNavigation } from './demo-navigation.js?v=20261113-music3';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const profileButtons = $$('[data-phrase]');
const profileExamples = $$('[data-example]');
profileButtons.forEach(button => button.addEventListener('click', () => {
  profileButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
  profileExamples.forEach(example => {
    example.hidden = example.dataset.example !== button.dataset.phrase;
  });
}));

setupDemoNavigation();

$('.menu-toggle').addEventListener('click', () => {
  const open = $('#nav-links').classList.toggle('open');
  $('.menu-toggle').setAttribute('aria-expanded', String(open));
  $('.menu-toggle').setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
});
$('#nav-links').addEventListener('click', (event) => { if(event.target.closest('a')) { $('#nav-links').classList.remove('open'); $('.menu-toggle').setAttribute('aria-expanded','false'); $('.menu-toggle').setAttribute('aria-label','Ouvrir le menu'); } });
document.addEventListener('keydown', event => { if (event.key === 'Escape') { $('#nav-links').classList.remove('open'); $('.menu-toggle').setAttribute('aria-expanded', 'false'); $('.menu-toggle').setAttribute('aria-label', 'Ouvrir le menu'); } });

const dialogContent = {
  privacy: '<h2>Vos données sur ce site</h2><p>Aucun traceur publicitaire, aucune mesure d’audience, aucun formulaire. Polices, images et voix sont fournies avec le site.</p><p>La démo est fictive : elle n’utilise pas votre micro, n’appelle aucun service d’IA et n’envoie aucun message.</p><p>Le bouton de contact ouvre votre messagerie avec l’adresse de Marvin. Vous choisissez ensuite de lui envoyer votre message. Vous pouvez aussi lui écrire pour demander la suppression de vos données.</p>',
  legal: '<h2>Near, un projet en développement.</h2><p>Ce site présente Near et sa démonstration. Le projet prépare ses essais. Le tarif et les conditions de mise à disposition de la tablette restent à confirmer.</p><p>Jeanne et Alice sont des personnages fictifs. Les images et les voix illustrent un exemple de conversation familiale.</p><p>Contact : Marvin — Marvinnussberger@gmail.com.</p>'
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
