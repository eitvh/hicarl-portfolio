import * as THREE from 'three';

// Build a repeatable height map with broad basins, fine rock and raised crater rims.
function terrain() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  let seed = 124;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const noise = document.createElement('canvas');
  ctx.fillStyle = '#777';
  ctx.fillRect(0, 0, 2048, 1024);
  for (let size = 8; size <= 1024; size *= 2) {
    noise.width = size * 2;
    noise.height = size;
    const source = noise.getContext('2d');
    const pixels = source.createImageData(size * 2, size);
    for (let i = 0; i < pixels.data.length; i += 4) {
      pixels.data.fill(random() * 255, i, i + 3);
      pixels.data[i + 3] = 255;
    }
    source.putImageData(pixels, 0, 0);
    ctx.globalAlpha = .55 * Math.pow(8 / size, .3);
    ctx.drawImage(noise, 0, 0, 2048, 1024);
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 9000; i++) {
    const x = random() * 2048, y = random() * 1024;
    const r = 1 + 34 * Math.pow(random(), 30);
    const rim = ctx.createRadialGradient(x,y,0,x,y,r);
    rim.addColorStop(0,'#17172244');
    rim.addColorStop(.62,'#17172266');
    rim.addColorStop(.78,'#ffffff55');
    rim.addColorStop(1,'#ffffff00');
    ctx.fillStyle = rim;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  return new THREE.CanvasTexture(canvas);
}

export function initMoon(paused) {
  const host = document.querySelector('.moon');
  const header = document.querySelector('.header');
  const scroll = () => header.classList.toggle('scrolled', scrollY > 60);
  scroll();
  addEventListener('scroll', scroll, { passive:true });
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha:true, antialias:true });
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha:true });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,10);
  camera.position.z = 3;
  const map = terrain();
  const moon = new THREE.Mesh(new THREE.SphereGeometry(.995,96,64),
    new THREE.MeshStandardMaterial({map,bumpMap:map,bumpScale:.045,color:0xd9ddff}));
  moon.rotation.z = -.34;
  scene.add(moon, new THREE.AmbientLight(0x909ace,.35));
  const sun = new THREE.DirectionalLight(0xcce9ff,4);
  sun.position.set(4,3,1);
  const rim = new THREE.DirectionalLight(0xb69cff,2);
  rim.position.set(-4,-1,-1);
  scene.add(sun,rim);
  host.append(canvas);
  let active = true, last = 0, dirty = true;
  new ResizeObserver(() => {
    const size = Math.min(1200, Math.ceil(host.clientWidth * devicePixelRatio));
    renderer.setSize(size,size,false);
    dirty = true;
  }).observe(host);
  new IntersectionObserver(([entry]) => { active = entry.isIntersecting; }).observe(host);
  renderer.setAnimationLoop(time => {
    if (!active || document.hidden || (!dirty && (paused() || time-last<33))) return;
    if (!paused()) {
      moon.rotation.y += Math.min(time-last,60)*.000042;
      host.style.transform = 'translateY(' + (scrollY*.1 + Math.sin(time*.0006)*9) + 'px)';
    }
    last = time;
    dirty = false;
    renderer.render(scene,camera);
  });
}
