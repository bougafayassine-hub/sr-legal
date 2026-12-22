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
const views = [...document.querySelectorAll('.view')];
const homeView = views[0];
const homeSections = new Set([...homeView.querySelectorAll('section[id]')].map(s => s.id));
const menu = document.querySelector('.menu');
const nav = document.querySelector('.navlinks');
const header = document.querySelector('.header');
const altLang = document.querySelector('.lang-switch a[data-base]');
const mobileNav = matchMedia('(max-width:1180px)');
const hoverPointer = matchMedia('(hover:hover) and (pointer:fine)');
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
let observer = null;
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? ui.close : ui.open);
}
function scrollToElement(node, smooth = false) {
  if (node) node.scrollIntoView({block: 'start', behavior: smooth && !reduced.matches ? 'smooth' : 'instant'});
}
function reveal(view) {
  if (observer) observer.disconnect();
  if (reduced.matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('motion-ready');
  observer = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-visible'); observer.unobserve(e.target); }
  }, {threshold: 0.02});
  view.querySelectorAll('.split-head,.service,.about-grid,.experience,.approach-grid article,.blog-grid article,.contact-grid>*,.metier-grid>*,.contact-page-grid>*,.profession .content>section:not(.editorial-section),.editorial-section .reveal,.related,.closing-grid').forEach(el => {
    el.classList.add('reveal');
    if (!el.classList.contains('is-visible')) observer.observe(el);
  });
}
// Keeps the FR/EN link pointing at the same page in the other language.
function updateLanguageLink(hash, active) {
  if (!altLang) return;
  const source = homeSections.has(hash) ? document.getElementById(hash) : active;
  const alt = source && source !== homeView ? source.dataset.alt : '';
  altLang.setAttribute('href', altLang.dataset.base + (alt ? '#' + alt : ''));
}
function route() {
  let hash = location.hash.slice(1) || homeView.id;
  let target = homeSections.has(hash) ? homeView.id : hash;
  if (!views.some(v => v.id === target)) { hash = homeView.id; target = homeView.id; }
  setMenu(false);
  const active = views.find(v => v.id === target);
  views.forEach(v => v.hidden = v !== active);
  nav.querySelectorAll(':scope>a').forEach(a => {
    if (a.getAttribute('href') === '#' + target) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (homeSections.has(hash)) scrollToElement(document.getElementById(hash));
  else window.scrollTo({top: 0, left: 0, behavior: 'instant'});
  reveal(active);
  updateLanguageLink(hash, active);
  document.title = (active.dataset.title || 'SR Legal') + ' | SR Legal';
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('pointerdown', e => { if (nav.classList.contains('open') && !header.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
mobileNav.addEventListener('change', () => setMenu(false));
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const next = a.getAttribute('href');
  if (nav.contains(a)) setMenu(false);
  if (next === location.hash || (next === '#' + homeView.id && !location.hash)) { e.preventDefault(); route(); }
}));
window.addEventListener('hashchange', route);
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
route();
