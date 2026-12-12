// Eight bars of electric piano, bass and a stereo bell melody.
export function initAmbient() {
  const button = document.querySelector('#sound');
  if (!window.AudioContext) { button.hidden = true; return; }
  let audio, gain, timer, step = 0;
  let muted = false;
  try { muted = localStorage.getItem('hicarl-muted') === 'yes'; } catch {}
  const beat = 60/78;
  const score = [
    [38,[57,61,64,66],[76,0,73,0,69,0,0,71]],
    [35,[54,57,61,62],[73,0,0,69,0,66,0,0]],
    [31,[54,57,59,62],[71,0,74,0,0,73,71,0]],
    [33,[55,59,62,64],[69,0,0,0,0,64,66,0]],
    [38,[54,57,61,64],[69,0,73,76,0,78,0,0]],
    [37,[56,59,61,64],[76,0,0,73,0,71,0,68]],
    [31,[54,57,59,62],[69,0,71,0,74,0,0,73]],
    [33,[55,59,61,64],[71,0,0,69,0,0,0,0]]
  ];
  let next = 0;
  function note(key,start,length,level,pan) {
    const stereo=audio.createStereoPanner();
    stereo.pan.value=pan;
    stereo.connect(gain);
    for(const harmonic of [1,2]) {
      const osc=audio.createOscillator();
      const env=audio.createGain();
      const end=start+length/harmonic;
      osc.frequency.value=440*2**((key-69)/12)*harmonic;
      env.gain.setValueAtTime(0,start);
      env.gain.linearRampToValueAtTime(level/harmonic**3,start+.028);
      env.gain.exponentialRampToValueAtTime(.00001,end);
      osc.connect(env).connect(stereo);
      osc.start(start);
      osc.stop(end);
    }
  }
  function schedule() {
    if(next<audio.currentTime) next=audio.currentTime+.04;
    while(next<audio.currentTime+.28) {
      const [bass,keys,melody]=score[Math.floor(step/8)%score.length];
      const i=step%8;
      if(i===0 || i===5) {
        note(bass,next,2.1,i===0 ? .072 : .034,0);
        keys.forEach((key,j)=>note(key,next+j*.035,3.2,i===0 ? .032 : .018,j*.24-.4));
      }
      if(melody[i]) {
        note(melody[i],next,1.85,.042,-.15);
        note(melody[i],next+beat*.75,1.5,.011,.52);
      }
      next+=beat*(i%2 ? .46 : .54);
      step++;
    }
  }
  function sync() {
    const playing = !muted && audio?.state === 'running';
    button.setAttribute('aria-pressed',String(!!playing));
    button.title = playing ? 'Mute ambient music' : 'Play ambient music';
    button.setAttribute('aria-label',button.title);
    if (playing && !timer) {
      schedule();
      timer = setInterval(schedule,100);
    } else if (!playing) {
      clearInterval(timer);
      timer = null;
    }
    gain?.gain.setTargetAtTime(playing ? .65 : 0,audio.currentTime,.08);
  }
  function start() {
    if (!audio) {
      audio = new AudioContext();
      gain = audio.createGain();
      gain.gain.value = 0;
      gain.connect(audio.destination);
      audio.onstatechange = sync;
    }
    if (audio.state !== 'running') audio.resume().catch(sync);
    sync();
  }
  button.onclick = () => {
    muted = button.getAttribute('aria-pressed') === 'true';
    try { localStorage.setItem('hicarl-muted',muted ? 'yes' : 'no'); } catch {}
    if (muted) sync(); else start();
  };
  function unlock(e) {
    if (!muted && !button.contains(e.target) && audio?.state !== 'running') start();
  }
  // A drag may never fire a click. Touch activation can arrive on release.
  for (const event of ['pointerdown','pointerup','touchend','keydown','click']) {
    document.addEventListener(event,unlock,{capture:true,passive:true});
  }
  if (!muted) start();
}
