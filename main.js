const get = selector => document.querySelector(selector);
const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
const sections = navLinks.map(a => get(a.hash));
function activate(hash) {
  for (const a of navLinks) {
    if(a.hash === hash) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
function highlight() {
  if (scrollY < 2) {
    const fits = document.documentElement.scrollHeight <= innerHeight + 2;
    activate(fits && navLinks.some(a => a.hash===location.hash) ? location.hash : '#about');
    return;
  }
  const threshold = Math.min(innerHeight * 0.36, 330);
  let current = sections.filter(s => s.getBoundingClientRect().top <= threshold).at(-1) || sections[0];
  const atEnd = scrollY > 1 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  if(atEnd) {
    const researchTop = sections[1].getBoundingClientRect().top;
    current = location.hash === '#research' && researchTop > 0 ? sections[1] : sections[2];
  }
  activate('#' + current.id);
}
addEventListener('scroll',highlight,{passive:true});
addEventListener('resize',highlight);
addEventListener('hashchange',() => {if(navLinks.some(a => a.hash === location.hash))activate(location.hash);});
addEventListener('pageshow',highlight);
navLinks.forEach(a => a.addEventListener('click',() => activate(a.hash)));

async function copyText(text, source, button, status, label){
  let done = false;
  try {
    await navigator.clipboard.writeText(text);
    done = true;
  } catch {
    const range = document.createRange();
    range.selectNodeContents(source);
    const selected = window.getSelection();
    selected.removeAllRanges();
    selected.addRange(range);
    try {done = document.execCommand('copy');} catch {}
    if(done) selected.removeAllRanges();
  }
  clearTimeout(button.restore);
  const icon = button.querySelector('use');
  if (done) icon.setAttribute('href','#check');
  status.textContent = done ? label+' copied' : 'Text selected. Copy it from the selection.';
  if(button.querySelector('span')) button.querySelector('span').textContent = done ? 'Copied' : 'Copy selection';
  button.restore=setTimeout(() => {
    status.textContent='';
    icon.setAttribute('href','#duplicate');
    if(button.querySelector('span')) button.querySelector('span').textContent='Copy BibTeX';
  },2400);
}
get('.copy-mail').addEventListener('click',e=>{
  const source = get('#email span');
  copyText(source.textContent,source,e.currentTarget,get('.feedback'),'Email');
});
const modal = get('#citation');
const cite = get('#cite');
const content = modal.querySelector('code');
if (typeof modal.showModal === 'function') {
  cite.removeAttribute('download');
  cite.setAttribute('aria-haspopup','dialog');
  cite.addEventListener('click',event=>{
    if(event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    modal.showModal();
  });
  get('.close').addEventListener('click',()=>modal.close());
  modal.addEventListener('click',event=>{
    const rect = modal.getBoundingClientRect();
    if(event.target===modal && (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom)) modal.close();
  });
  get('#copy-cite').addEventListener('click',e=>copyText(content.textContent,content,e.currentTarget,modal.querySelector('[role=status]'),'Citation'));
}
