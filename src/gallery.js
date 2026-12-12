import * as THREE from 'three';

import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import face from 'three/examples/fonts/helvetiker_bold.typeface.json';

function wordmark(group,material) {
  const font=new FontLoader().parse(face);
  const edge=new THREE.MeshStandardMaterial({color:0x7761cb,metalness:.4});
  const dot=new THREE.MeshStandardMaterial({color:0x9266ff});
  let x=0;
  for(const char of 'hicarl.') {
    const shape=new THREE.ExtrudeGeometry(font.generateShapes(char,1),{
      depth:.17,bevelThickness:.018,bevelSize:.012,bevelSegments:3,curveSegments:8
    });
    shape.computeBoundingBox();
    const {min,max}=shape.boundingBox;
    const letter=new THREE.Mesh(shape,[char==='.'?dot:material,edge]);
    letter.position.set(x-min.x,-.5,-.085);
    group.add(letter);
    x+=max.x-min.x+.095;
  }
  for(const letter of group.children) letter.position.x-=(x-.095)/2;
  group.scale.setScalar(5.78/x);
}

// Share one WebGL context across the visible project covers and wordmark.
export function initGallery(paused) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {alpha:true, antialias:true});
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({canvas,context,alpha:true});
  renderer.setSize(620,350,false);
  const camera = new THREE.OrthographicCamera(-3.1,3.1,1.75,-1.75,.1,30);
  camera.position.z = 8;
  const visible = new Set();
  const items = new Map();
  const observer = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      const item = items.get(entry.target);
      if (entry.isIntersecting) visible.add(item);
      else visible.delete(item);
    }
  });
  for (const card of document.querySelectorAll('.project, .header .wordmark')) {
    const cover = card.querySelector('.cover, [data-model]');
    // Keep the liquid lettering as native type so every size uses the browser's font rasterizer.
    const letters=[];
    if(cover.dataset.model) {
      const type=document.createElement('span');
      type.className='liquid-type';
      for(const character of 'hicarl.') {
        const letter=document.createElement('span');
        letter.textContent=character;
        type.append(letter);
        letters.push(letter);
      }
      cover.replaceChildren(type);
    }
    const scene = new THREE.Scene();
    const group = new THREE.Group();
    const light = new THREE.DirectionalLight(0xffffff,3.2);
    light.position.set(3,5,3);
    const back = new THREE.DirectionalLight(0xbdbfff,4);
    back.position.set(-4,-1,-2);
    scene.add(group,light,back,new THREE.HemisphereLight(0xffffff,0x675492,1.3));
    const material = new THREE.MeshStandardMaterial({
      color:new THREE.Color(getComputedStyle(cover).color),roughness:.27,metalness:.36
    });
    function add(geometry) {
      const mesh = new THREE.Mesh(geometry,material);
      group.add(mesh);
      return mesh;
    }
    const ring = new THREE.TorusGeometry(1.24,.035,10,96);
    switch (card.dataset.project || cover.dataset.model) {
      case 'hicarl':
        wordmark(group,material);
        break;
      case 'search':
        add(new THREE.IcosahedronGeometry(.44,1));
        for(let i=0;i<9;i++) add(ring).rotation.set(.85,i*.32,i*.24);
        break;
      case 'subtitles':
        for(let i=-13;i<=13;i++) {
          const height = .25+Math.abs(Math.cos(i*.46))*1.8;
          add(new THREE.CapsuleGeometry(.066,height,5,10)).position.set(i*.17,0,.45*Math.sin(i*.4));
        }
        break;
      case 'sales':
        for(let i=0;i<10;i++) {
          const height = .55+i*.21;
          add(new THREE.BoxGeometry(.3,height,.75)).position.set(i*.39-1.75,height/2-1.25,0);
        }
        break;
      case 'portfolio':
        add(new THREE.SphereGeometry(.98,48,32));
        for(let i=0;i<5;i++) add(ring).rotateX(1.33).rotateY(.2).scale.setScalar(1.1+i*.12);
        group.rotation.z=.32;
        break;
      case 'pediatrics':
        for(let i=0;i<2;i++) add(new THREE.CapsuleGeometry(.39,1.8,10,32)).rotation.z=i*Math.PI/2;
        group.rotation.z=.15;
        break;
      case 'care': {
        const heart = new THREE.Shape();
        heart.moveTo(0,-1.3);
        heart.bezierCurveTo(-3,1,-.95,1.9,0,.74);
        heart.bezierCurveTo(.95,1.9,3,1,0,-1.3);
        add(new THREE.ExtrudeGeometry(heart,{depth:.25,bevelThickness:.16,bevelSize:.12,bevelSegments:8})).position.z=-.2;
      }
    }
    const preview = document.createElement('canvas');
    preview.width=620;
    const logo=!!cover.dataset.model;
    preview.height=logo?200:350;
    preview.setAttribute('aria-hidden','true');
    const item = {scene,group,preview,ctx:preview.getContext('2d'),letters,px:0,py:0,x:0,y:0,card,logo,material,hover:false,center:0,speed:0,lift:0};
    items.set(card,item);
    observer.observe(card);
    card.addEventListener('pointermove',e=>{
      const rect = card.getBoundingClientRect();
      item.hover=true;
      item.x=(e.clientX-rect.left)/rect.width-.5;
      item.y=(e.clientY-rect.top)/rect.height-.5;
    });
    card.addEventListener('pointerleave',()=>{item.hover=false;item.x=item.y=0});
  }
  let last=0,elapsed=0;
  renderer.setAnimationLoop(time=>{
    if(document.hidden || !visible.size) return;
    const dt=Math.min(time-last,50)*.001;
    const follow=1-Math.exp(-17*dt);
    const still=paused();
    if(!still) elapsed+=dt;
    last=time;
    for (const item of visible) {
      const {group,scene,ctx,preview,card,logo,material}=item;
      const theme=document.documentElement.dataset.theme;
      const liquid=document.documentElement.dataset.dock==='on';
      if(logo && liquid) {
        const active=!still && item.hover;
        const target=active?item.x:0;
        if(item.liquid && !active && item.lift<.001) continue;
        item.liquid=true;
        const response=1-Math.exp(-20*dt);
        item.center+=(target-item.center)*response;
        item.lift=still?0:item.lift+((active?1:0)-item.lift)*response;
        const type=item.letters[0].parentElement;
        type.style.setProperty('--cx',(50+item.center*94)+'%');
        type.style.setProperty('--strength',item.lift);
        type.style.setProperty('--stretch',1+Math.abs(target-item.center)*2);
        item.letters.forEach((letter,i)=>{
          const distance=(i-3)/7-item.center;
          const lift=Math.exp(-distance*distance*58)*item.lift;
          letter.style.transform=lift>.001?'translateY('+(-6*lift)+'%) scale('+(1+.15*lift)+')':'';
        });
        continue;
      }
      item.liquid=false;
      if(still && preview.isConnected && item.theme===theme && item.still) continue;
      item.still=still;
      item.px+=(item.x-item.px)*follow;
      item.py+=(item.y-item.py)*follow;
      if(logo) {
        if(item.theme!==theme) material.color.set(theme==='light'?0x162446:0xf9faff);
        group.rotation.set(.13*Math.cos(elapsed*1.4)+item.py*.4,.16*Math.sin(elapsed)+item.px*.48,0);
      } else {
        group.rotation.y=.33+Math.sin(elapsed*.7)*.34+item.px*1.5;
        group.rotation.x=.33+item.py*.9;
        group.position.y=.055*Math.sin(elapsed*1.5);
      }
      item.theme=theme;
      renderer.render(scene,camera);
      ctx.clearRect(0,0,620,350);
      ctx.drawImage(canvas,0,logo?-75:0);
      if(!preview.isConnected) {
        const slot=card.querySelector('[data-model]');
        if(slot) slot.append(preview);
        else card.querySelector('svg').replaceWith(preview);
      }
    }
  });
}
