import {disclosure} from './disclosure.js';
const root=document.documentElement;
const modes=[
  ['tilt','Project cards','Classic','3D tilt'],
  ['trail','Cursor trail','Off','Silk'],
  ['dock','Logo','Classic','Liquid'],
  ['scrollFx','On scroll','Fade','Flow'],
  ['spill','Theme switch','Circle','Paint spill']
];

export function initEffects(paused,setPaused) {
  const panel=document.querySelector('#effects-panel');
  const trigger=document.querySelector('#effects-trigger');
  const power=document.querySelector('#effects-power');
  const options=document.querySelector('#effect-options');
  const settings=document.querySelector('#effects');
  const defaults=()=>Object.fromEntries(modes.map(([key])=>[key,true]));
  let saved=defaults();
  try { Object.assign(saved,JSON.parse(localStorage.getItem('hicarl-effects'))); } catch {}
  function render(){
    for(const [key] of modes){
      const active=saved[key]!==false;
      root.dataset[key]=active?'on':'off';
      options.querySelectorAll('[data-key="'+key+'"] button').forEach((button,i)=>{
        button.setAttribute('aria-pressed',String(Boolean(i)===active));
      });
    }
    try {localStorage.setItem('hicarl-effects',JSON.stringify(saved));} catch {}
  }
  for(const [key,label,old,newMode] of modes){
    const row=document.createElement('div');
    row.dataset.key=key;
    row.innerHTML='<span>'+label+'</span><div role="group" aria-label="'+label+'"><button>'+old+'</button><button>'+newMode+'</button></div>';
    row.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{
      saved[key]=Boolean(i);
      render();
    });
    options.append(row);
  }
  render();
  const settingsPanel=disclosure(panel);
  function open(show,focus=false) {
    settingsPanel.show(show);
    trigger.setAttribute('aria-expanded',String(show));
    if(focus) (show?power:trigger).focus({preventScroll:true});
  }
  trigger.onclick=e=>open(!settingsPanel.isOpen(),e.detail===0);
  document.querySelector('#effects-close').onclick=()=>open(false,true);
  document.addEventListener('pointerdown',e=>{if(!settings.contains(e.target)) open(false)});
  document.addEventListener('focusin',e=>{if(!settings.contains(e.target)) open(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&settingsPanel.isOpen()) open(false,true)});
  power.onclick=()=>setPaused(!paused());
  document.querySelector('#effects-reset').onclick=()=>{
    saved=defaults();
    render();
    setPaused(false);
  };
  initTrail(paused);
  document.querySelectorAll('.project').forEach(card=>tiltCard(card,paused));
}

function tiltCard(card,paused) {
  let x=0,y=0,vx=0,vy=0,tx=0,ty=0,frame=0,last=0,hover=false;
  function step(time) {
    const dt=Math.min(.032,(time-last)/1000);
    last=time;
    if(paused()||root.dataset.tilt==='off'||card.hidden) {
      card.style.removeProperty('--tilt');
      frame=0;
      x=y=vx=vy=0;
      return;
    }
    vx+=(190*(tx-x)-21*vx)*dt;
    vy+=(190*(ty-y)-21*vy)*dt;
    x+=vx*dt;
    y+=vy*dt;
    card.style.setProperty('--tilt','rotateX('+(-y*8)+'deg) rotateY('+x*8+'deg)');
    if(Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(vx)+Math.abs(vy)>.002) frame=requestAnimationFrame(step);
    else {
      frame=0;
      if(!hover) card.style.removeProperty('--tilt');
    }
  }
  function start(){if(!frame) frame=requestAnimationFrame(step)}
  card.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||paused()||root.dataset.tilt==='off') return;
    const r=card.getBoundingClientRect();
    tx=2*(e.clientX-r.left)/r.width-1;
    ty=2*(e.clientY-r.top)/r.height-1;
    hover=true;
    start();
  });
  card.addEventListener('pointerleave',()=>{hover=false;tx=ty=0;start()});
}

function initTrail(paused) {
  const canvas=document.createElement('canvas');
  canvas.id='silk';
  canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');
  document.body.append(canvas);
  let points=[],x,y,frame=0,last=0,bounds;
  function resize(){
    const ratio=Math.min(devicePixelRatio,1.5);
    canvas.width=innerWidth*ratio;
    canvas.height=innerHeight*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    points=[];
  }
  resize();
  addEventListener('resize',resize);
  function enabled(){return !paused()&&root.dataset.trail==='on'&&!document.querySelector('dialog[open]')}
  function draw(time){
    if(bounds) ctx.clearRect(...bounds);
    frame=0;
    if(!points.length||!enabled()){points=[];return}
    const follow=1-Math.pow(.46,Math.min(1.45,(time-last)/16.67));
    last=time;
    let length=0;
    const light=root.dataset.theme==='light';
    // A single tapered silhouette needs one glow pass instead of one per segment.
    let left=x,right=x,top=y,bottom=y;
    const tail=[];
    ctx.beginPath();
    for(let i=0;i<points.length;i++){
      const p=points[i],prev=points[i-1]||{x,y};
      p.x+=(prev.x-p.x)*follow;
      p.y+=(prev.y-p.y)*follow;
      const dx=prev.x-p.x,dy=prev.y-p.y,d=Math.hypot(dx,dy);
      length+=d;
      if(d<.03) continue;
      left=Math.min(left,p.x);right=Math.max(right,p.x);
      top=Math.min(top,p.y);bottom=Math.max(bottom,p.y);
      const half=2.6*(1-i/points.length)/d;
      ctx.lineTo(prev.x+dy*half,prev.y-dx*half);
      tail.push(prev.y+dx*half,prev.x-dy*half);
    }
    bounds=[left-24,top-24,right-left+48,bottom-top+48];
    const end=points[points.length-1];
    ctx.lineTo(end.x,end.y);
    while(tail.length) ctx.lineTo(tail.pop(),tail.pop());
    const tint=ctx.createLinearGradient(x,y,end.x,end.y);
    tint.addColorStop(0,light?'#1980efdc':'#a1dcffdc');
    tint.addColorStop(1,light?'#7819eb14':'#c098ff14');
    ctx.fillStyle=tint;
    ctx.shadowBlur=8;
    ctx.shadowColor=light?'#6343c9':'#82acff';
    ctx.fill();
    if(length>.2) frame=requestAnimationFrame(draw);
    else {
      ctx.clearRect(...bounds);
      for(const p of points){p.x=x;p.y=y}
    }
  }
  addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||!enabled()){points=[];return;}
    x=e.clientX;y=e.clientY;
    if(!points.length) points=Array.from({length:40},()=>({x,y}));
    if(!frame) frame=requestAnimationFrame(draw);
  },{passive:true});
  document.addEventListener('pointerleave',()=>{points=[]});
}

// Clockwise subpaths unite the expanding pool and round-ended rivulets.
function paintPath(x,y){
  const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+10;
  const drops=Array.from({length:Math.ceil(innerWidth/54)},(_,i)=>({
    cx:26+i*54,w:11+7*Math.cos(i*7.51),speed:.33+.42*Math.sin(2.13*i)**2
  }));
  return t=>{
    const r=.01+radius*t**1.45;
    let path='M '+(x-r)+' '+y+' a '+r+' '+r+' 0 1 1 '+2*r+' 0 a '+r+' '+r+' 0 1 1 '+(-2*r)+' 0 Z ';
    for(const {cx,w,speed} of drops){
      const d=Math.abs(cx-x);
      const a=Math.min(1,Math.max(0,(r-d)/100));
      const width=.01+w*a;
      const base=y+Math.sqrt(Math.max(0,r*r-d*d));
      const bottom=base+a*innerHeight*speed*Math.sin(t*Math.PI);
      const neck=Math.min(26*a,(bottom-base)*.4);
      const left=cx-width,right=cx+width;
      path+='M '+(left-neck)+' '+(base-neck)+' H '+(right+neck)+
        ' Q '+right+' '+base+' '+right+' '+(base+neck)+
        ' V '+bottom+' a '+width+' '+width+' 0 0 1 '+(-2*width)+' 0'+
        ' V '+(base+neck)+' Q '+left+' '+base+' '+(left-neck)+' '+(base-neck)+' Z ';
    }
    return path;
  };
}

// Touch browsers can skip viewport snapshots or lack pseudo-element animations.
let finishWash;
function mobileWash(x,y,apply){
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx) return apply();
  const width=innerWidth,height=innerHeight;
  const scale=Math.min(devicePixelRatio,2);
  canvas.width=width*scale;
  canvas.height=height*scale;
  ctx.scale(scale,scale);
  canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483647';
  const light=root.dataset.theme==='dark';
  const gradient=ctx.createLinearGradient(x,y,0,height);
  gradient.addColorStop(0,light?'#faf8ff':'#101831');
  gradient.addColorStop(.65,light?'#c6dfff':'#334b80');
  gradient.addColorStop(1,light?'#d9ccff':'#54468c');
  ctx.fillStyle=gradient;
  const spill=root.dataset.spill==='on' && paintPath(x,y);
  const duration=spill?950:650;
  const radius=Math.hypot(Math.max(x,width-x),Math.max(y,height-y))+10;
  let start,frame,switched=false;
  function switchOnce(){
    if(switched) return;
    switched=true;
    apply();
  }
  finishWash=()=>{
    cancelAnimationFrame(frame);
    switchOnce();
    canvas.remove();
    finishWash=null;
  };
  function draw(now){
    start??=now;
    const elapsed=now-start;
    if(elapsed>=duration+300 || document.body.classList.contains('motion-paused')) return finishWash();
    if(elapsed<duration || !switched){
      const t=1-(1-Math.min(1,elapsed/duration))**2;
      ctx.clearRect(0,0,width,height);
      if(spill) ctx.fill(new Path2D(spill(t)));
      else {
        ctx.beginPath();
        ctx.arc(x,y,radius*t,0,Math.PI*2);
        ctx.fill();
      }
    }
    if(elapsed>=duration){
      switchOnce();
      canvas.style.opacity=1-(elapsed-duration)/300;
    }
    frame=requestAnimationFrame(draw);
  }
  document.body.append(canvas);
  frame=requestAnimationFrame(draw);
}

export function changeTheme(button,apply,paused) {
  finishWash?.();
  if(paused) return apply();
  const rect=button.getBoundingClientRect();
  const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
  if(!document.startViewTransition || matchMedia('(pointer: coarse), (max-width: 768px)').matches){
    return mobileWash(x,y,apply);
  }
  root.style.setProperty('--origin-x',x+'px');
  root.style.setProperty('--origin-y',y+'px');
  const transition=document.startViewTransition(apply);
  if(root.dataset.spill==='on'){
    transition.ready.then(()=>{
      const path=paintPath(x,y);
      const frames=Array.from({length:49},(_,i)=>({clipPath:'path("'+path(i/48)+'")'}));
      root.animate(frames,{duration:1200,easing:'cubic-bezier(.32,.05,.34,1)',pseudoElement:'::view-transition-new(root)'});
    }).catch(()=>{ /* A newer theme switch can skip the transition. */ });
  }
}
