import {detailsPanel,dismissDialog} from './disclosure.js';
const stories = {
  search: {
    question:'How do you find a creator who talks about a topic without using its exact name?',
    heading:'Search by meaning', items:['Street photography','Travel on a budget','Coffee culture'],
    code:'const query = await embed("street photography");\nconst matches = await searchByVector(query, { limit: 10 });'
  },
  subtitles: {
    question:'A subtitle has to arrive at the right moment, as well as say the right thing.',
    heading:'Subtitle editor', items:['00:02   Welcome back.','00:05   Today we’re in Hong Kong.','00:09   Let’s take a walk.'],
    code:'const captions = tracks.filter(\n  track => track.locale === "en"\n);\n\nconst active = captions.find(\n  c => c.start <= time && time < c.end\n);'
  },
  sales: {
    question:'What would the campaign team see if every update lived in one place?',
    heading:'Campaign overview', items:['Brief approved','Creators shortlisted','Reports ready'],
    code:'const response = await fetch("/api/campaigns");\nif (response.ok) dispatch(loadCampaigns(await response.json()));'
  },
  portfolio: {
    question:'Can a portfolio feel playful and still be easy to read on a phone?',
    heading:'Hafiz Haiqal',items:['Software Engineer','Selected work','Experience & education'],
    code:'renderer.setAnimationLoop(time => {\n  if (!visible || paused) return;\n  renderer.render(scene, camera);\n});'
  },
  pediatrics: {
    question:'What would a parent need to find quickly, with one hand on a phone?',
    heading:'Parent guide', items:['Browse health topics','Nearby clinics','Take a quiz'],
    code:'const nearby = clinics.filter(c => c.distanceKm <= 5);\nnearby.sort((a, b) => a.distanceKm - b.distanceKm);'
  },
  care: {
    question:'How can students find support and donors find a cause on the same site?',
    heading:'Campus giving', items:['Request financial aid','Student campaigns','Support an event'],
    code:'const open = campaigns.filter(c => c.status === "active");\nconst remaining = Math.max(0, goal - donations);'
  }
};

const preview = document.querySelector('.preview');
const devices = preview.querySelectorAll('button');
const concept=document.querySelector('.concept');
const conceptPanel=detailsPanel(concept,preview);
const media=document.querySelector('.story-media');
const largeCode=document.querySelector('#large-code');
const expand=document.querySelector('.expand-code');
const next=document.querySelector('.next-project');
const journal=document.querySelector('#project-dialog');
function changeDevice(device) {
  preview.dataset.device = device;
  devices.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.device === device)));
}
devices.forEach(b => b.onclick = () => changeDevice(b.dataset.device));

const snippet=document.querySelector('.snippet');
const code=snippet.querySelector('code');
const marker=document.createComment('code position');
snippet.before(marker);
function setExpanded(active){
  const label=active?'Collapse code':'Expand code';
  expand.title=label;
  expand.setAttribute('aria-label',label);
  expand.querySelector('path').setAttribute('d',active?'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5':'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5');
}
expand.onclick=()=>{
  if(largeCode.open) return dismissDialog(largeCode);
  largeCode.append(snippet);
  setExpanded(true);
  largeCode.showModal();
};
largeCode.addEventListener('cancel',e=>{e.preventDefault();dismissDialog(largeCode)});
largeCode.addEventListener('close',()=>{
  marker.after(snippet);
  setExpanded(false);
  expand.focus({preventScroll:true});
});
largeCode.addEventListener('click',e=>{if(e.target===largeCode) dismissDialog(largeCode)});
const copy=snippet.querySelector('.copy-code');
const copyLabel=copy.querySelector('span');
let resetCopy;
copy.onclick=async()=>{
  const source=code.textContent;
  try {
    await navigator.clipboard.writeText(source);
    if(source!==code.textContent) return;
    copyLabel.textContent='Copied';
  } catch {
    const selection=window.getSelection();
    selection.selectAllChildren(code);
    copyLabel.textContent='Selected';
  }
  clearTimeout(resetCopy);
  resetCopy=setTimeout(()=>copyLabel.textContent='Copy',2000);
};

// Tokenize only the small set of JavaScript examples in this journal.
const tokens=/"[^"]*"|\b(?:const|await|if|return)\b|\b\w+(?=\()|\b\d+\b|=>|===|<=|&&|\|\||[=<>!-]/g;
function showCode(key,source) {
  clearTimeout(resetCopy);
  copyLabel.textContent='Copy';
  snippet.hidden=!source;
  snippet.querySelector('.filename').textContent='Code example';
  snippet.querySelector('.editor-tab strong').textContent=key+'.js';
  snippet.querySelector('.line-count').textContent=source.split('\n').length+' lines';
  code.replaceChildren();
  source.split('\n').forEach((text,i)=>{
    if(i) code.append('\n');
    const line=document.createElement('span');
    line.className='code-line';
    let start=0;
    for(const match of text.matchAll(tokens)){
      const token=match[0];
      const part=document.createElement('span');
      part.className=token[0]==='"'?'string':/^\d/.test(token)?'number':
        text[match.index+token.length]==='('?'method':/^\w/.test(token)?'keyword':'operator';
      part.textContent=token;
      line.append(text.slice(start,match.index),part);
      start=match.index+token.length;
    }
    line.append(text.slice(start));
    code.append(line);
  });
}

function showWebsite(project){
  const link=document.querySelector('.site-card');
  link.hidden=!project.url;
  conceptPanel.show(false,true);
  concept.hidden=!project.screenshot;
  if(project.screenshot) concept.append(preview);
  else media.prepend(preview);
  const shot=link.querySelector('.site-shot');
  const image=shot.querySelector('img');
  shot.hidden=!project.screenshot;
  image.removeAttribute('src');
  if(!project.url){
    link.removeAttribute('href');
    return;
  }
  link.href=project.url;
  link.setAttribute('aria-label','Visit '+project.title+' in a new tab');
  link.querySelector('strong').textContent=new URL(project.url).hostname;
  link.querySelector('small').textContent=project.screenshot?'Website snapshot · Opens in a new tab':'Sign-in page · Opens in a new tab';
  if(project.screenshot){
    image.onerror=()=>{
      shot.hidden=true;
      concept.hidden=true;
      media.prepend(preview);
      link.querySelector('small').textContent='Opens in a new tab';
    };
    image.alt=project.title+' website preview';
    image.src=project.screenshot;
  }
}

export function showStory(key, project) {
  const story = stories[key] ?? {heading:project.title,items:project.tags,question:project.summary,code:''};
  const article = document.querySelector('.story');
  article.querySelector('blockquote').textContent = story.question;
  showCode(key,story.code);
  showWebsite(project);
  journal.querySelector('.journal-context').textContent={industry:'Industry · Cloudbreakr',academic:'University · UKM',personal:'Personal'}[project.category];
  const cards=[...document.querySelectorAll('.project:not([hidden])')];
  const following=cards[(cards.findIndex(card=>card.dataset.project===key)+1)%cards.length];
  next.hidden=cards.length<2;
  if(following){
    next.querySelector('strong').textContent=following.querySelector('.project-info strong').textContent;
    next.onclick=()=>following.click();
  }
  const screen = preview.querySelector('.screen');
  screen.innerHTML = `<small>${project.title}</small><strong>${story.heading}</strong>
    <div>${story.items.map(item=>`<span>${item}</span>`).join('')}</div>`;
  preview.className = 'preview ' + key;
  changeDevice('desktop');
}
