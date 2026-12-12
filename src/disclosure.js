// Keep the content mounted while it animates out. Reopening cancels the pending hide.
export function disclosure(element, setVisible = value => { element.hidden = !value; }) {
  let open = false;
  let exit;
  function show(value,immediate=false) {
    if (value === open) return;
    open = value;
    if (open) {
      exit = null;
      element.classList.remove('leaving');
      element.inert = false;
      setVisible(true);
      return;
    }
    function hide() {
      if (open) return;
      setVisible(false);
      element.classList.remove('leaving');
      element.inert = false;
    }
    if (immediate || document.body.classList.contains('motion-paused')) return hide();
    element.inert = true;
    element.classList.add('leaving');
    const animation = element.getAnimations().find(a => a.animationName?.startsWith('dismiss-'));
    if (!animation) return hide();
    exit = animation;
    const finish = () => { if (exit === animation) hide(); };
    animation.finished.then(finish,finish);
  }
  return {show, toggle:()=>show(!open), isOpen:()=>open};
}

export function detailsPanel(details,content) {
  const panel = disclosure(content,value=>{details.open=value});
  details.querySelector('summary').addEventListener('click',e=>{
    e.preventDefault();
    if(panel.isOpen() && details.classList.contains('concept')) {
      content.style.setProperty('--expanded-height',content.offsetHeight+'px');
    }
    panel.toggle();
  });
  return panel;
}

export function dismissDialog(dialog) {
  if(!dialog.open || dialog.classList.contains('closing')) return;
  if(document.body.classList.contains('motion-paused')) return dialog.close();
  dialog.classList.add('closing');
  const animation=dialog.getAnimations().find(a=>a.animationName==='dialogOut');
  function finish(){
    dialog.classList.remove('closing');
    if(dialog.open) dialog.close();
  }
  if(animation) animation.finished.then(finish,finish);
  else finish();
}
