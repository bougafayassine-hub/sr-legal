'use strict';
const lang = (document.documentElement.lang || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr';
const ui = {
  fr: {
    open: 'Ouvrir le menu',
    close: 'Fermer le menu',
    sending: 'Envoi en cours…',
    sent: 'Merci, votre message a bien été envoyé.',
    error: 'L’envoi n’a pas abouti. Merci de réessayer dans quelques instants.'
  },
  en: {
    open: 'Open menu',
    close: 'Close menu',
    sending: 'Sending…',
    sent: 'Thank you, your message has been sent.',
    error: 'Your message could not be sent. Please try again in a moment.'
  }
}[lang];
// Old one-page links (/#travail) now have their own address.
const legacy = document.body.dataset.legacy ? JSON.parse(document.body.dataset.legacy) : {};
if (legacy[location.hash.slice(1)]) location.replace(legacy[location.hash.slice(1)]);
const view = document.querySelector('main');
const menu = document.querySelector('.menu');
const nav = document.querySelector('.navlinks');
const header = document.querySelector('.header');
const altLang = document.querySelector('.lang-switch a[data-base]');
const mobileNav = matchMedia('(max-width:1180px)');
const hoverPointer = matchMedia('(hover:hover) and (pointer:fine)');
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? ui.close : ui.open);
}
function scrollToElement(node, smooth = false) {
  if (node) node.scrollIntoView({block: 'start', behavior: smooth && !reduced.matches ? 'smooth' : 'instant'});
}
function reveal() {
  if (!view || reduced.matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('motion-ready');
  const observer = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-visible'); observer.unobserve(e.target); }
  }, {threshold: 0.02});
  view.querySelectorAll('.split-head,.service,.about-grid,.experience,.approach-grid article,.blog-grid article,.contact-grid>*,.metier-grid>*,.contact-page-grid>*,.profession .content>section:not(.editorial-section),.editorial-section .reveal,.related,.closing-grid').forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
}
// Keeps the FR/EN link on the same home section (e.g. #approche <-> #approach).
function syncLanguageLink() {
  if (!altLang) return;
  const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  const alt = target && target.tagName === 'SECTION' && target.dataset.alt;
  altLang.setAttribute('href', altLang.dataset.base + (alt ? '#' + alt : ''));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('pointerdown', e => { if (nav.classList.contains('open') && !header.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
mobileNav.addEventListener('change', () => setMenu(false));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  if (a.getAttribute('href') === location.hash) { e.preventDefault(); scrollToElement(document.getElementById(location.hash.slice(1)), true); }
}));
window.addEventListener('hashchange', () => { setMenu(false); syncLanguageLink(); });
document.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => scrollToElement(document.getElementById(b.dataset.jump), true)));
document.querySelectorAll('.hover-details').forEach(d => {
  let hover = false;
  d.addEventListener('pointerenter', e => { if (hoverPointer.matches && e.pointerType === 'mouse') { hover = true; d.open = true; } });
  d.addEventListener('pointerleave', e => { if (hover && e.pointerType === 'mouse') { hover = false; d.open = false; } });
  d.querySelector('summary').addEventListener('click', e => { if (hover && hoverPointer.matches && e.detail > 0 && (!e.pointerType || e.pointerType === 'mouse')) e.preventDefault(); });
});
// Netlify Forms: the static markup is detected at deploy time, submissions are posted here without leaving the page.
document.querySelectorAll('form[data-netlify]').forEach(form => {
  const status = form.querySelector('.form-status');
  const submit = form.querySelector('[type="submit"]');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    submit.disabled = true;
    status.classList.remove('is-ok');
    status.textContent = ui.sending;
    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: new URLSearchParams(new FormData(form)).toString()
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      form.reset();
      status.classList.add('is-ok');
      status.textContent = ui.sent;
    } catch (err) {
      status.textContent = ui.error;
    } finally {
      submit.disabled = false;
    }
  });
});
reveal();
syncLanguageLink();
