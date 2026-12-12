import * as THREE from 'three';

// A single point cloud bends into a rolling surface behind the portrait.
export function initBackground(paused) {
  const host = document.querySelector('#about');
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {alpha:true});
  if (!context) return;
  canvas.setAttribute('aria-hidden','true');
  const renderer = new THREE.WebGLRenderer({canvas, context, alpha:true});
  host.prepend(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48,1,.1,100);
  camera.position.set(0,2,6);
  camera.lookAt(0,0,0);
  const wave = new THREE.Points(new THREE.PlaneGeometry(24,9,200,76),
    new THREE.ShaderMaterial({
      transparent:true,
      uniforms:{time:{value:0}},
      vertexShader:`
        uniform float time;
        varying float depth;
        void main() {
          float z = position.y;
          float x = position.x;
          float y = 1.1*sin(x*.74+time+z*.53)+.42*cos(z*1.6-time+x*.3);
          vec4 p = modelViewMatrix * vec4(x,y-.9,z,1.);
          depth = smoothstep(-10.,-2.,p.z);
          gl_PointSize=1.+depth*2.;
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`
        varying float depth;
        void main(){
          float a = 1.-smoothstep(.15,.5,length(gl_PointCoord-.5));
          gl_FragColor=vec4(mix(vec3(.52,.37,1.),vec3(.48,.8,1.),depth),a*.65);
        }`
    }));
  scene.add(wave);
  let visible=false, dirty=true, last=0;
  new ResizeObserver(()=>{
    camera.aspect=host.clientWidth/host.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(host.clientWidth,host.clientHeight,false);
    dirty=true;
  }).observe(host);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting}).observe(host);
  renderer.setAnimationLoop(time=>{
    if(!visible || document.hidden || (!dirty && (paused() || time-last<40))) return;
    if(!paused()) wave.material.uniforms.time.value+=Math.min(60,time-last)*.00045;
    renderer.render(scene,camera);
    dirty=false;
    last=time;
  });
}
