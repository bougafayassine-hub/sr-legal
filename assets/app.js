'use strict';
const homeSections = new Set(['services','apropos','approche','contact']);
const views = [...document.querySelectorAll('.view')];
const menu = document.querySelector('.menu');
const nav = document.querySelector('.navlinks');
const header = document.querySelector('.header');
const mobileNav = matchMedia('(max-width:1180px)');
const hoverPointer = matchMedia('(hover:hover) and (pointer:fine)');
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const titles = {accueil:'Stéphanie Remy – Avocate et médiatrice à Bruxelles',travail:'Droit du travail',commercial:'Droit commercial',famille:'Séparation, divorce et médiation familiale',tarifs:'Tarifs et honoraires',blog:'Blog'};
let observer = null;
function setMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Fermer le menu':'Ouvrir le menu');
}
function scrollToElement(node,smooth=false){
  if(node) node.scrollIntoView({block:'start',behavior:smooth&&!reduced.matches?'smooth':'instant'});
}
function reveal(view){
  if(observer) observer.disconnect();
  if(reduced.matches||!('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('motion-ready');
  observer=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target);}
  },{threshold:0.02});
  view.querySelectorAll('.split-head,.service,.about-grid,.experience,.approach-grid article,.blog-grid article,.contact-grid>*,.metier-grid>*,.profession .content>section:not(.editorial-section),.editorial-section .reveal,.related,.closing-grid').forEach(el=>{
    el.classList.add('reveal');
    if(!el.classList.contains('is-visible')) observer.observe(el);
  });
}
function route(){
  let hash=location.hash.slice(1)||'accueil';
  let target=homeSections.has(hash)?'accueil':hash;
  if(!views.some(v=>v.id===target)){hash='accueil';target='accueil';}
  setMenu(false);
  const active=views.find(v=>v.id===target);
  views.forEach(v=>v.hidden=v!==active);
  nav.querySelectorAll('a').forEach(a=>{
    if(a.getAttribute('href')==='#'+(hash==='contact'?'contact':target))a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  if(homeSections.has(hash))scrollToElement(document.getElementById(hash));
  else window.scrollTo({top:0,left:0,behavior:'instant'});
  reveal(active);
  document.title=titles[target]+' | SR Legal';
}
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
document.addEventListener('pointerdown',e=>{if(nav.classList.contains('open')&&!header.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus();}});
mobileNav.addEventListener('change',()=>setMenu(false));
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  const next=a.getAttribute('href');
  if(nav.contains(a))setMenu(false);
  if(next===location.hash || (next==='#accueil'&&!location.hash)){e.preventDefault();route();}
}));
window.addEventListener('hashchange',route);
document.querySelectorAll('[data-jump]').forEach(b=>b.addEventListener('click',()=>scrollToElement(document.getElementById(b.dataset.jump),true)));
document.querySelectorAll('.hover-details').forEach(d=>{
  let hover=false;
  d.addEventListener('pointerenter',e=>{if(hoverPointer.matches&&e.pointerType==='mouse'){hover=true;d.open=true;}});
  d.addEventListener('pointerleave',e=>{if(hover&&e.pointerType==='mouse'){hover=false;d.open=false;}});
  d.querySelector('summary').addEventListener('click',e=>{if(hover&&hoverPointer.matches&&e.detail>0&&(!e.pointerType||e.pointerType==='mouse'))e.preventDefault();});
});
document.getElementById('contactform').addEventListener('submit',e=>{e.preventDefault();document.getElementById('message').textContent='Simulation terminée : aucun message ni rendez-vous réel n’a été envoyé.';});
route();
