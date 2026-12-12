import {disclosure} from './disclosure.js';

export function initSocialPreviews(){
  const card=document.querySelector('#social-preview');
  const panel=disclosure(card);
  const action=card.querySelector('a');
  const links=document.querySelectorAll('.social, .contact-bottom a[href^="https:"]');
  let current, timer, touch;
  function position(){
    if(!current) return;
    const rect=current.getBoundingClientRect();
    const gap=10;
    const above=rect.top-gap, below=innerHeight-rect.bottom-gap;
    const up=above>below;
    card.classList.toggle('above',up);
    card.style.maxHeight=Math.max(0,Math.max(above,below)-gap)+'px';
    const center=rect.left+rect.width/2;
    const left=Math.max(gap,Math.min(innerWidth-card.offsetWidth-gap,center-card.offsetWidth/2));
    card.style.left=left+'px';
    card.style.top=(up?above-card.offsetHeight:rect.bottom+gap)+'px';
  }
  function close(){
    clearTimeout(timer);
    if(!current) return;
    current.setAttribute('aria-expanded','false');
    current=null;
    panel.show(false);
  }
  function scheduleClose(){
    clearTimeout(timer);
    timer=setTimeout(close,170);
  }
  function show(link){
    clearTimeout(timer);
    if(current===link) return;
    if(current) current.setAttribute('aria-expanded','false');
    current=link;
    const github=link.hostname==='github.com';
    card.dataset.network=github?'github':'linkedin';
    action.href=link.href;
    const handle=action.querySelector('span');
    handle.textContent='@'+link.pathname.split('/').filter(Boolean).pop();
    if(github) {
      const icon=link.querySelector('svg').cloneNode(true);
      icon.setAttribute('aria-hidden','true');
      handle.prepend(icon);
    }
    action.querySelector('strong').textContent=github?'View GitHub':'View LinkedIn';
    link.setAttribute('aria-expanded','true');
    panel.show(true);
    position();
  }
  for(const link of links){
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.setAttribute('aria-controls',card.id);
    link.setAttribute('aria-expanded','false');
    link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse') show(link)});
    link.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse' && current===link) scheduleClose()});
    link.addEventListener('pointerdown',e=>{touch=e.pointerType!=='mouse' && current!==link});
    link.addEventListener('click',e=>{
      if(touch && e.detail!==0){
        e.preventDefault();
        show(link);
      }else close();
      touch=false;
    });
    link.addEventListener('focus',()=>{if(link.matches(':focus-visible')) show(link)});
    link.addEventListener('blur',()=>{if(current===link) scheduleClose()});
  }
  card.addEventListener('pointerenter',()=>clearTimeout(timer));
  card.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse') scheduleClose()});
  action.addEventListener('focus',()=>clearTimeout(timer));
  action.addEventListener('blur',scheduleClose);
  action.addEventListener('click',close);
  document.addEventListener('pointerdown',e=>{
    if(!card.contains(e.target) && !current?.contains(e.target)) close();
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape' || !current) return;
    if(card.contains(document.activeElement)) current.focus({preventScroll:true});
    close();
  });
  window.addEventListener('scroll',close,{passive:true});
  window.addEventListener('resize',position);
}
