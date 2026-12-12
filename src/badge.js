import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function artwork(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapNearestFilter;
  texture.anisotropy = 8;
  return texture;
}

function printBadge(image, pale, back = false) {
  return artwork(900, 1200, ctx => {
    const gradient = ctx.createLinearGradient(0, 1120, 890, 0);
    gradient.addColorStop(0, '#10142b');
    gradient.addColorStop(.6, '#292c55');
    gradient.addColorStop(1, '#665795');
    ctx.fillStyle = pale ? '#e1e7ff' : gradient;
    ctx.fillRect(0, 0, 900, 1200);
    ctx.strokeStyle = pale ? '#7762af42' : '#c3cdff42';
    ctx.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      ctx.ellipse(790, 490, 450, 95 + i * 11, -.9 + i * .025, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = pale ? '#383057' : '#dae5ff';
    ctx.font = 'bold 45px monospace';
    ctx.fillText('ALL ACCESS', 62, 128);
    ctx.font = '700 52px "Space Grotesk", sans-serif';
    ctx.fillText('hicarl.', 680, 128);
    if (back) {
      ctx.font = 'bold 195px monospace';
      ctx.fillText('</>', 60, 550);
      ctx.font = 'bold 70px "Space Grotesk",sans-serif';
      ctx.fillText('Hafiz Haiqal',60,800);
      ctx.font = '48px "DM Sans",sans-serif';
      ctx.fillText('Kuala Lumpur, Malaysia',60,890);
      ctx.fillText('github.com/eitvh',60,1100);
      return;
    }
    ctx.beginPath();
    ctx.arc(267, 429, 209, 0, Math.PI*2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(267, 429, 201, 0, Math.PI*2);
    ctx.save();
    ctx.clip();
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    ctx.drawImage(image, (image.naturalWidth-side)/2, (image.naturalHeight-side)/2, side, side, 66, 228, 402, 402);
    ctx.restore();
    ctx.fillStyle = pale ? '#141b39' : '#ffffff';
    ctx.font = '700 112px "Space Grotesk", sans-serif';
    ctx.fillText('Hafiz Haiqal', 60, 800, 780);
    ctx.font = '600 60px "DM Sans", sans-serif';
    ctx.fillStyle = pale ? '#25345f' : '#d9e5ff';
    ctx.fillText('Software Engineer', 66, 880);
    ctx.fillRect(66, 976, 768, 2);
    // Decorative barcode, with no personal data encoded.
    for (let x = 66; x < 487; x += 8 + x % 7) {
      ctx.fillRect(x, 1048, 2 + x % 6, 84);
    }
    ctx.font = 'bold 48px monospace';
    ctx.fillStyle = pale ? '#473b89' : '#c7baff';
    ctx.fillText('KL / 2026', 588, 1110);
    ctx.fillStyle = '#111427';
    ctx.beginPath();
    ctx.roundRect(378, 36, 144, 22, 11);
    ctx.fill();
  });
}

// Calibrate to the way the visitor is holding the device when tilt starts.
function deviceTilt(host,paused) {
  const tilt=new THREE.Vector2();
  if (!matchMedia('(any-pointer: coarse)').matches && !navigator.maxTouchPoints) return tilt;
  const button=host.querySelector('#badge-tilt');
  const label=button.querySelector('span');
  const status=host.querySelector('.tilt-status');
  const sensor=window.DeviceOrientationEvent;
  if(!sensor || !isSecureContext) return tilt;
  button.hidden=false;
  const needsTap=typeof sensor.requestPermission==='function';
  let inView=false,reading=false,pending=false,ready=false,disabled=false,zero,timeout;
  let error='';
  try { disabled=localStorage.getItem('hicarl-tilt')==='off'; } catch {}
  function remember(value) {
    disabled=!value;
    try { localStorage.setItem('hicarl-tilt',value?'on':'off'); } catch {}
  }
  function display() {
    const active=ready && !disabled && !paused();
    button.disabled=paused() || pending;
    button.setAttribute('aria-pressed',String(active));
    label.textContent=paused()?'Tilt paused':active?'Tilt on':pending?'Allow tilt':'Enable tilt';
    status.textContent=paused()?'Resume motion to try device tilt.':error ||
      (active?'Tilt your device to swing the badge.':
       pending?'Allow motion access to swing the badge.':
       'Tap Enable tilt, then gently tilt your device to swing the badge.');
  }
  function orient(event) {
    if(!Number.isFinite(event.gamma)||!Number.isFinite(event.beta)) return;
    clearTimeout(timeout);
    if(!ready){ready=true;error='';display()}
    const angle=screen.orientation?.angle ?? window.orientation ?? 0;
    const {gamma,beta}=event;
    if(!zero || zero.angle!==angle) zero={gamma,beta,angle};
    const wrap=degrees=>((degrees+540)%360)-180;
    // At portrait vertical the sensor may flip gamma by 180 degrees.
    const roll=((gamma-zero.gamma+270)%180)-90;
    tilt.set(roll,wrap(beta-zero.beta)).rotateAround(origin,-angle*Math.PI/180);
    tilt.multiplyScalar(1/26).clampLength(0,1);
  }
  const origin=new THREE.Vector2();
  function sync(){
    // A passive listener also works when permission was granted on an earlier visit.
    const active=inView && !disabled && !paused() && !document.hidden && !error;
    display();
    if(active===reading) return;
    reading=active;
    zero=null;
    tilt.set(0,0);
    clearTimeout(timeout);
    if(!active) return window.removeEventListener('deviceorientation',orient);
    window.addEventListener('deviceorientation',orient);
    if(!needsTap || ready) watchForData();
  }
  function watchForData(){
    clearTimeout(timeout);
    timeout=setTimeout(()=>{
      ready=false;
      error='No tilt data received. You can still drag the badge.';
      sync();
    },4500);
  }
  button.onclick=async()=>{
    if(ready && !disabled){
      remember(false);
      sync();
      return;
    }
    error='';
    if(needsTap && !ready){
      pending=true;
      display();
      try {
        if(await sensor.requestPermission()!=='granted') {
          error='Motion access is off. You can still drag the badge.';
          return;
        }
      } catch {
        error='Tilt is unavailable. You can still drag the badge.';
        return;
      } finally {
        pending=false;
        sync();
      }
    }
    remember(true);
    sync();
    if(reading && !zero) watchForData();
  };
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    sync();
  }).observe(host);
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
  sync();
  return tilt;
}

export async function initBadge(paused) {
  const host = document.querySelector('.lanyard');
  const image = document.querySelector('.portrait-wrap img');
  const canvas = host.querySelector('canvas');
  try {
    await Promise.all([image.decode(), document.fonts.ready]);
  } catch { return; }
  const context = canvas.getContext('webgl2', {alpha:true, antialias:true});
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({canvas, context, alpha:true});
  // The canvas travels with the badge, so supersample only its immediate bounds.
  renderer.setPixelRatio(Math.min(3,Math.max(2,devicePixelRatio)));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, .8, .1, 30);
  camera.position.z = 10;
  const pivot = new THREE.Group();
  pivot.position.y = 3.02;
  scene.add(pivot);
  const badge = new THREE.Group();
  badge.position.y = -1.62;
  pivot.add(badge);
  const silver = new THREE.MeshStandardMaterial({color:0xdce5ff, roughness:.26, metalness:.48});
  const edge = new THREE.MeshStandardMaterial({color:0x686fa4, roughness:.36});
  function box(group, w, h, d, radius, material, y, z) {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,radius),material);
    mesh.position.set(0,y,z);
    group.add(mesh);
    return mesh;
  }
  // The ribbon stays attached to the panel while the 3D card follows the pointer.
  const ribbon = host.querySelector('.ribbon path');
  const grip = host.querySelector('.grip');
  box(badge,2.77,3.69,.09,.045,edge,-1.845,0);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.72,3.63),new THREE.MeshBasicMaterial());
  face.position.set(0,-1.845,.046);
  const reverse = new THREE.Mesh(face.geometry,new THREE.MeshBasicMaterial());
  reverse.position.set(0,-1.845,-.046);
  reverse.rotation.y = Math.PI;
  badge.add(face,reverse);
  const flip = host.querySelector('button');
  let target = 0, turn = 0;
  flip.addEventListener('click', () => {
    target = target ? 0 : Math.PI;
    flip.setAttribute('aria-pressed',String(!!target));
    flip.textContent = target ? 'Show front' : 'Flip badge';
    dirty = true;
  });
  box(badge,.45,.21,.17,.04,silver,.008,.04);
  box(badge,.34,.045,.035,.012,edge,.018,.129);
  const sun = new THREE.DirectionalLight(0xffffff,3.5);
  sun.position.set(-3,5,4);
  scene.add(sun,new THREE.HemisphereLight(0xf0eeff,0x727ccc,1.6));

  host.hidden = false;
  const sensorTilt=deviceTilt(host,paused);
  let visible = false, dirty = true;
  function colorBadge() {
    const pale = document.documentElement.dataset.theme === 'dark';
    for (const side of [face,reverse]) {
      side.material.map?.dispose();
      side.material.map = printBadge(image,pale,side === reverse);
      side.material.needsUpdate = true;
    }
    dirty = true;
  }
  colorBadge();
  new MutationObserver(colorBadge).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  new ResizeObserver(() => {
    if (!canvas.clientWidth) return;
    camera.aspect = canvas.clientWidth/canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    dirty = true;
  }).observe(host);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(host);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); host.hidden = true; });
  canvas.addEventListener('webglcontextrestored', () => { host.hidden = false; dirty = true; });

  let drag = null, last = 0, elapsed = 0, previous = scrollY;
  const offset = new THREE.Vector2();
  const velocity = new THREE.Vector2();
  const clamp = THREE.MathUtils.clamp;
  grip.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    grip.setPointerCapture(e.pointerId);
    drag = {id:e.pointerId, x:e.clientX-offset.x, y:e.clientY-offset.y, time:e.timeStamp};
    velocity.set(0,0);
    host.classList.add('held');
  });
  grip.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const next = new THREE.Vector2(e.clientX-drag.x,e.clientY-drag.y);
    velocity.subVectors(next,offset).multiplyScalar(1000/Math.max(8,e.timeStamp-drag.time)).clampLength(0,1100);
    offset.copy(next);
    drag.time = e.timeStamp;
    dirty = true;
  });
  grip.addEventListener('lostpointercapture', e => {
    if (drag?.id !== e.pointerId) return;
    if (e.timeStamp-drag.time>80) velocity.set(0,0);
    drag = null;
    host.classList.remove('held');
    dirty = true;
  });
  canvas.addEventListener('keydown', e => {
    const direction = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (!direction) return;
    e.preventDefault();
    offset.set(...direction).multiplyScalar(host.clientWidth*.38);
    dirty = true;
  });
  canvas.addEventListener('blur',()=>{dirty=true});
  addEventListener('scroll', () => {
    const delta=scrollY-previous;
    previous=scrollY;
    if (drag) {offset.y+=delta;drag.y-=delta;dirty=true}
    else if (visible && !paused()) {
      velocity.x=clamp(velocity.x+delta*.8,-450,450);
      velocity.y=clamp(velocity.y+delta*1.3,-600,600);
    }
  },{passive:true});
  renderer.setAnimationLoop(time=>{
    if ((!visible && !drag) || document.hidden || (paused() && !dirty)) return;
    const dt=Math.min(.032,(time-last)/1000);
    last=time;
    const w=host.clientWidth, h=host.clientHeight;
    if(!paused()) elapsed+=dt;
    if(!drag && paused() && document.activeElement!==canvas) {
      offset.set(0,0);
      velocity.set(0,0);
    }
    // Two damped springs keep the release soft, with a faster vertical rebound.
    if(!drag && !paused()) {
      velocity.x+=(-34*(offset.x-w*.19*sensorTilt.x)-5*velocity.x+w*.66*Math.sin(elapsed*1.25))*dt;
      velocity.y+=(-55*(offset.y-h*.09*sensorTilt.y)-8*velocity.y)*dt;
      offset.addScaledVector(velocity,dt);
    }
    const {x,y}=offset;
    const tilt=clamp(x/w*.32-velocity.x*.00024,-.36,.36);
    turn+=(target-turn)*(paused()?1:1-Math.exp(-dt*9));
    badge.rotation.set(clamp(-y/h*.42,-.32,.32),turn+.09*Math.sin(elapsed*.9)+tilt,tilt);
    // Translate the entire drawing surface so no canvas edge restricts travel.
    const move=Math.round(x*devicePixelRatio)/devicePixelRatio+'px '+Math.round(y*devicePixelRatio)/devicePixelRatio+'px';
    canvas.style.translate=move;
    grip.style.translate=move;
    const end=h*.256+y;
    const bow=Math.max(0,h*.24-Math.hypot(x,end))*.8;
    ribbon.setAttribute('d',`M ${w/2} 0 Q ${w/2+x*.38+bow} ${end*.6+bow-velocity.y*.035} ${w/2+x} ${end}`);
    renderer.render(scene,camera);
    dirty=false;
  });
}

