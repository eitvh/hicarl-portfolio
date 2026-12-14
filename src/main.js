import {detailsPanel,disclosure,dismissDialog} from './disclosure.js';
import {initSocialPreviews} from './social.js';
initSocialPreviews();
import {initEffects, changeTheme} from './effects.js';
import { initAmbient } from './ambient.js';
import { showStory } from './stories.js';
initAmbient();
import { renderProjects, projects } from './projects.js';
import { initBackground } from './background.js';
renderProjects();
import { initMoon } from './moon.js';
import { initGallery } from './gallery.js';
import { initBadge } from './badge.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const themeButton = document.querySelector('#theme-toggle');

function syncTheme() {
  const light = document.documentElement.dataset.theme === 'light';
  const logo = light ? '/favicon.svg' : '/favicon-inverse.svg';
  document.querySelector('.header .wordmark img').src = logo;
  document.querySelector('link[rel="icon"]').href = logo;
  themeButton.setAttribute('aria-checked', String(light));
  themeButton.title = light ? 'Switch to dark mode' : 'Switch to light mode';
  document.querySelector('meta[name="theme-color"]').content = light ? '#f5f7fb' : '#0c111b';
}
syncTheme();
themeButton.addEventListener('click', () => {
  const root = document.documentElement;
  const apply = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('hicarl-theme', root.dataset.theme); } catch {}
    syncTheme();
  };
  changeTheme(themeButton,apply,paused);
});
function storedMotion(){
  try {
    const value=localStorage.getItem('hicarl-paused');
    if(value!==null) return value==='yes';
  } catch {}
  return reducedMotion.matches;
}
let paused=storedMotion();
const motionButton = document.querySelector('#motion-toggle');
function updateMotion() {
  document.body.classList.toggle('motion-paused', paused);
  document.querySelector('#effects-power').setAttribute('aria-checked',String(!paused));
  motionButton.setAttribute('aria-pressed', String(paused));
  motionButton.setAttribute('aria-label', paused ? 'Resume animations' : 'Pause animations');
  motionButton.querySelector('span').textContent = paused ? 'Play motion' : 'Pause motion';
}
updateMotion();
initMoon(() => paused);
initBackground(() => paused);
initBadge(() => paused);
function setPaused(value) {
  paused = value;
  try { localStorage.setItem('hicarl-paused',value?'yes':'no'); } catch {}
  updateMotion();
}
motionButton.addEventListener('click', () => setPaused(!paused));
initEffects(()=>paused,setPaused);
reducedMotion.addEventListener('change',()=>{paused=storedMotion();updateMotion()});

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
}
menuButton.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
matchMedia('(min-width: 701px)').addEventListener('change', closeMenu);
document.addEventListener('click', e => { if (!e.target.closest('.header')) closeMenu(); });

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); } });
}, { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
const progress = document.querySelector('.scroll-progress');
addEventListener('scroll', () => {
  const scrollable = document.documentElement.scrollHeight - innerHeight;
  const percent = scrollable > 0 ? scrollY / scrollable * 100 : 0;
  progress.style.width = percent + "%";
  document.documentElement.style.setProperty("--read",percent);
}, { passive: true });
const picker = document.querySelector('.picker');
const filters = detailsPanel(picker,picker.querySelector('.options'));
const grid = document.querySelector('.projects');
const layouts = document.querySelectorAll('[data-layout]');
document.addEventListener('click', event => {
  if (!picker.contains(event.target)) filters.show(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && filters.isOpen()) {
    filters.show(false);
    picker.querySelector('summary').focus();
  }
});
layouts.forEach(button => button.addEventListener('click', () => {
  layouts.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
  grid.classList.toggle('list-view', button.dataset.layout === 'list');
  if (!paused) grid.animate([{opacity:.35, transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:340});
}));
const more = document.querySelector('#more');
let category = 'all', limit = 6;
function displayProjects(animate=false) {
  const matches = [...grid.children].filter(card => category === 'all' || card.dataset.category === category);
  const shown = matches.slice(0,limit);
  for (const card of grid.children) {
    card.hidden = !shown.includes(card);
    if (card.hidden || !animate) continue;
    card.classList.add('visible');
    if (!paused) card.animate([{opacity:0, transform:'translateY(18px) scale(.97)'},{opacity:1,transform:'none'}],
      {duration:360,delay:shown.indexOf(card)*35,easing:'ease-out',fill:'backwards'});
  }
  more.hidden = matches.length <= limit;
  const count = document.querySelector('.project-count');
  count.firstChild.textContent = more.hidden ? String(matches.length) : `${shown.length} of ${matches.length}`;
  count.querySelector('span').textContent = matches.length === 1 ? ' project' : ' projects';
}
displayProjects();
more.onclick = () => {
  const previous = limit;
  limit += 6;
  displayProjects();
  grid.querySelectorAll('.project:not([hidden])')[previous]?.focus();
};
let filterTimer;
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(item => {
    item.classList.toggle('active', item === button);
    item.setAttribute('aria-pressed', String(item === button));
  });
  picker.querySelector('summary span').textContent = button.textContent;
  filters.show(false);
  picker.querySelector('summary').focus({preventScroll:true});
  grid.classList.add('filtering');
  clearTimeout(filterTimer);
  filterTimer = setTimeout(() => {
    category = button.dataset.filter;
    limit = 6;
    displayProjects(true);
    grid.classList.remove('filtering');
  }, paused ? 0 : 180);
}));
const dialog = document.querySelector('#project-dialog');
const closeDialog=()=>dismissDialog(dialog);
const journalBar=dialog.querySelector('.story-bar');
function updateJournalProgress(){
  const range=dialog.scrollHeight-dialog.clientHeight;
  journalBar.style.setProperty('--progress',range>0?Math.min(1,Math.max(0,dialog.scrollTop/range)):0);
}
dialog.addEventListener('scroll',updateJournalProgress,{passive:true});
new ResizeObserver(updateJournalProgress).observe(dialog.querySelector('.story'));
dialog.setAttribute('aria-labelledby', 'dialog-title');
dialog.setAttribute('aria-describedby', 'dialog-description');
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => {
  const project = projects[button.dataset.project];
  journalBar.querySelector('strong').textContent=project.title;
  dialog.querySelector('.eyebrow').textContent = project.date;
  document.querySelector('#dialog-title').textContent = project.title;
  document.querySelector('#dialog-description').textContent = project.description;
  document.querySelector('#dialog-engineering').textContent = project.engineering;
  document.querySelector('#dialog-tags').replaceChildren(...project.tags.map(tag => { const span = document.createElement('span'); span.textContent = tag; return span; }));
  if(dialog.classList.contains('closing')) return;
  showStory(button.dataset.project, project);
  if(!dialog.open) dialog.showModal();
  else {
    journalBar.focus({preventScroll:true});
    if(!paused) dialog.querySelector('.story').animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:320});
  }
  dialog.scrollTop = 0;
  updateJournalProgress();
  document.body.style.overflow = 'hidden';
}));
dialog.addEventListener('close', () => { document.body.style.overflow = ''; dialog.classList.remove('closing'); });
dialog.addEventListener('cancel', e => { e.preventDefault(); closeDialog(); });
document.querySelectorAll('.dialog-close,.dialog-done').forEach(button => button.addEventListener('click', closeDialog));
dialog.addEventListener('click', e => {
  const r = dialog.getBoundingClientRect();
  if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) closeDialog();
});
initGallery(() => paused);
const company = document.querySelector('.company');
const trigger = company.querySelector('button');
const popup = company.querySelector('#company-info');
const companyPanel=disclosure(popup);
let pinned = false;
function showCompany(open) {
  companyPanel.show(open);
  trigger.setAttribute('aria-expanded',String(open));
  if (!open) pinned = false;
  else {
    const rect=trigger.getBoundingClientRect();
    const below=innerHeight-rect.bottom-10;
    const above=rect.top-80;
    popup.style.maxHeight='none';
    const flip=below<popup.offsetHeight && above>below;
    popup.classList.toggle('above',flip);
    popup.style.maxHeight=Math.max(150,flip ? above : below)+'px';
  }
}
company.addEventListener('pointerenter', e => {
  if(e.pointerType==='mouse') showCompany(true);
});
company.addEventListener('pointerleave', () => {
  if(!pinned && !popup.contains(document.activeElement)) showCompany(false);
});
trigger.addEventListener('click', () => {
  pinned = !pinned;
  showCompany(pinned);
});
company.addEventListener('focusout', e => {
  if(!company.contains(e.relatedTarget)) showCompany(false);
});
document.addEventListener('pointerdown', e => {
  if(!company.contains(e.target)) showCompany(false);
});
document.addEventListener('keydown', e => {
  if(e.key==='Escape' && companyPanel.isOpen()) {
    if(company.contains(document.activeElement)) trigger.focus();
    showCompany(false);
  }
});
for(const control of document.querySelectorAll('#sound,#motion-toggle,.hero-actions a,.social,.contact-bottom a,.project')) {
  control.classList.add('dimensional');
  control.addEventListener('pointermove',e=>{
    if(paused || e.pointerType==='touch') return;
    const r=control.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
    control.style.setProperty('--lean','rotateX('+(0.5-y)*18+'deg) rotateY('+(x-.5)*18+'deg)');
    control.style.setProperty('--spot',x*100+'% '+y*100+'%');
  });
  control.addEventListener('pointerleave',()=>control.style.removeProperty('--lean'));
}
document.querySelectorAll('.record button').forEach(button => {
  button.addEventListener('click', () => {
    button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true'));
  });
});

const navObserver = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) {
    navigation.querySelectorAll('a').forEach(link => {
      const active = link.hash === '#' + entry.target.id;
      link.classList.toggle('current', active);
      if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
    });
  }
}, { rootMargin: '-15% 0px -55% 0px' });
document.querySelectorAll('main > section[id]').forEach(section => navObserver.observe(section));
