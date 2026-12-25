(() => {
  'use strict';
  const query = selector => document.querySelector(selector);
  const root = document.documentElement;
  const toolbar = query('.toolbar');
  const night = query('#night');
  const scaleDown = query('#smaller');
  const scaleUp = query('#larger');
  const toc = query('#toc');
  const notice = query('#notice');
  const track = query('#track');
  const resume = query('.return');
  const runs = [...document.querySelectorAll('.run')];
  const marks = [...toc.querySelectorAll('a')];
  const save = (key,value) => {
    try { localStorage.setItem('csc.' + key,JSON.stringify(value)); } catch {}
  };
  const load = key => {
    try { return JSON.parse(localStorage.getItem('csc.'+key)); } catch {return null}
  };
  const bounded = n => Math.min(1, Math.max(0,n));
  const line = () => toolbar.getBoundingClientRect().bottom + 25;
  const scrollMax = () => Math.max(1, root.scrollHeight - innerHeight);
  function mode() {
    const dark = root.dataset.theme === 'night';
    night.setAttribute('aria-pressed',String(dark));
    night.title = dark ? 'Switch to day mode' : 'Switch to night mode';
    query('[name="theme-color"]').content = dark ? '#101a29' : '#ffffff';
  }
  mode();
  night.addEventListener('click',() => {
    root.dataset.theme = root.dataset.theme === 'night' ? 'day' : 'night';
    try {localStorage.setItem('csc.theme',root.dataset.theme)} catch {}
    mode();
  });

  // Use a position within a text block, so different widths and type sizes can share a bookmark.
  function anchor() {
    const baseline = line();
    if (runs[0].getBoundingClientRect().top > baseline + 6) return null;
    const i = runs.findIndex(r=>r.getBoundingClientRect().bottom > baseline);
    if (i < 0) return null;
    const rect = runs[i].getBoundingClientRect();
    return {i,offset:bounded((baseline-rect.top) / rect.height)};
  }
  function jump(mark) {
    const rect=runs[mark.i].getBoundingClientRect();
    window.scrollBy(0,rect.top + rect.height*mark.offset - line());
  }
  let size=() => Math.round(parseFloat(getComputedStyle(query('.passage')).fontSize) / parseFloat(getComputedStyle(root).fontSize) * 16);
  function limits() {
    scaleDown.disabled = size()<=16;
    scaleUp.disabled = size()>=30;
  }
  function resize(delta) {
    const mark=anchor();
    const px=Math.min(30,Math.max(16,size()+delta));
    root.style.setProperty('--size',px/16+'rem');
    save('size',px);
    limits();
    if(mark) jump(mark);
    notice.textContent='Text size '+px;
    update();
  }
  scaleDown.addEventListener('click',()=>resize(-2));
  scaleUp.addEventListener('click',()=>resize(2));
  limits();
  function closeMenu() {toc.open=false}
  toc.addEventListener('click',e=>{
    if(e.target.closest('a'))closeMenu();
  });
  document.addEventListener('click',e=>{if(!toc.contains(e.target))closeMenu()});
  document.addEventListener('focusin',e=>{if(!toc.contains(e.target))closeMenu()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && toc.open){closeMenu();toc.querySelector('summary').focus();}
  });

  const saved=load('place');
  if(!location.hash && saved && Number.isInteger(saved.i) && runs[saved.i] &&
    Number.isFinite(saved.offset) && saved.offset>=0 && saved.offset<=1 && saved.percent>0 && saved.percent<100) {
    resume.hidden=false;
    query('#resume').textContent='Continue reading ('+saved.percent+'%)';
    query('#resume').addEventListener('click',()=>{
      resume.hidden=true;
      jump(saved);
      runs[saved.i].closest('p').focus({preventScroll:true});
      update();
    });
  }
  query('#dismiss').addEventListener('click',()=>{
    resume.hidden=true;
    save('place',null);
    notice.textContent='Reading position cleared';
    query('#study').focus({preventScroll:true});
  });
  function remember() {
    const mark=anchor();
    const percent=Math.round(100*bounded(scrollY / scrollMax()));
    if(percent>=100) save('place',null);
    else if(mark) save('place',{...mark,percent});
  }
  function update() {
    const ratio = bounded(scrollY / scrollMax());
    track.firstElementChild.style.transform='scaleX('+ratio+')';
    track.setAttribute('aria-valuenow',Math.round(ratio*100));
    const later=query('#mountain').getBoundingClientRect().top < Math.max(line()+30,innerHeight*.42);
    const current=ratio>.995 || later ? '#mountain' : (query('#study').getBoundingClientRect().top<line()+45 ? '#study' : '#top');
    for(const mark of marks){
      if(mark.hash===current)mark.setAttribute('aria-current','location');
      else mark.removeAttribute('aria-current');
    }
  }
  let timer;
  addEventListener('scroll',()=>{
    update();
    clearTimeout(timer);
    timer=setTimeout(remember,180);
  },{passive:true});
  addEventListener('pagehide',remember);
  addEventListener('resize',update);
  addEventListener('pageshow',update);
  addEventListener('hashchange',()=>{
    if(location.hash==='#top') {
      resume.hidden=true;
      save('place',null);
    }
    update();
  });
  update();
})();
