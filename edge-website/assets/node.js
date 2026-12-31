/* EDGE · shared chrome, the small glyph engine (arrows), product marks, the grid and the notch. */
(()=>{
const Q=[0,0,0,0],E=null,H=.5;
const G=window.NODE={
  node:[[H,0,0,0],Q,Q,[0,0,H,0]], block:[Q,Q,Q,Q], empty:[E,E,E,E],
  point:[[1,0,0,0],Q,E,[0,0,1,0]],                       // direction: points NE at 0°
};
const poly=([a,b,c,d])=>`polygon(${[[a,0],[1-b,0],[1,b],[1,1-c],[1-c,1],[d,1],[0,1-d],[0,a]].map(([x,y])=>`${x*100}% ${y*100}%`).join(',')})`;
function ensure(el){if(!el.querySelector(':scope>.q'))for(let i=0;i<4;i++){const d=document.createElement('div');d.className='q';el.insertBefore(d,el.querySelector(':scope>svg'))}return el.querySelectorAll(':scope>.q')}
const setG=window.setG=(el,name)=>{const def=G[name];if(!def)return;const qs=ensure(el);def.forEach((q,i)=>{const n=qs[i];
  if(q===E){n.style.transform='scale(0)';n.style.opacity=0;return}
  n.style.clipPath=poly(q.c||q);n.style.transform=`scale(${q.s||1})`;n.style.opacity=1});el.dataset.g=name};
const mk=window.mkG=(name,cls='')=>{const g=document.createElement('div');g.className='glyph '+cls;setG(g,name);return g};
window.sleep=ms=>new Promise(r=>setTimeout(r,ms));
const LOGO='<svg viewBox="0 0 184 184" aria-hidden="true"><path d="M46 0H184V138L138 184H0V46Z" fill="#fff"/><path d="M70 24H160V112H134V50H70Z" fill="#000"/></svg>';

/* ---------- chrome ---------- */
const PAGES=[['index.html','Home'],['products.html','Products'],['people.html','People'],['contact.html','Contact']];
const here=document.body.dataset.page||'index.html';
document.body.insertAdjacentHTML('afterbegin',`<nav class="top"><a class="logo" href="index.html" aria-label="EDGE Industries">${LOGO}<span class="lt"><b>EDGE</b><small>INDUSTRIES</small></span></a>
<div class="menu">${PAGES.slice(1,3).map(([h,t])=>`<a href="${h}" class="${h===here?'on':''}"><i class="notch" data-notch></i>${t}</a>`).join('')}</div>
<a class="btn navcta" href="contact.html" style="color:#fff;border-color:rgba(255,255,255,.3)"><span class="glyph" data-glyph="point" style="--fill:#fff"></span>Get in Touch</a><button class="menubtn" aria-label="Menu"><span class="glyph" data-glyph="node" style="--fill:#fff"></span>Menu</button></nav>
<div class="mmenu">${PAGES.map(([h,t])=>`<a href="${h}" class="${h===here?'on':''}">${t}<span class="glyph" data-glyph="point"></span></a>`).join('')}</div>`);
document.querySelector('.menubtn').onclick=()=>document.body.classList.toggle('menu-open');
const i=PAGES.findIndex(p=>p[0]===here),nx=PAGES[(i+1)%PAGES.length];
const main=document.querySelector('main');
main.insertAdjacentHTML('afterend',`<a class="next" href="${nx[0]}"><div><div class="label" style="margin-bottom:24px">Next</div><div class="display">${nx[0]==='index.html'?'Back to start':nx[1]}</div></div><div class="glyph tone" data-glyph="point"></div></a>
<footer><span>EDGE Industries IND Pvt. Ltd. · Built in India</span><span class="flinks">${PAGES.map(([h,t])=>`<a href="${h}">${t}</a>`).join('')}<a href="#">Privacy</a></span><span>© 2026</span></footer>`);


/* ---------- product marks, exported from the EDGE Branding Figma file (Electra 243:29062, Atmos 619:2265, Indus 955:150) ---------- */
const MARKS={"electra": [["M168 181L138 211L108 211L108 181L138 151L168 151L168 181Z", "M180 109L150 139L120 139L120 109L150 79L180 79L180 109Z", "M159 130L129 160L99 160L99 130L129 100L159 100L159 130Z", "M189 160L159 190L129 190L129 160L159 130L189 130L189 160Z"], 53], "atmos": [["M114 115L84 115L114 85L144 85L144 115L114 145L114 115Z", "M114 175L84 175L114 145L144 145L144 175L114 205L114 175Z", "M174 115L144 115L174 85L204 85L204 115L174 145L174 115Z", "M174 175L144 175L174 145L204 145L204 175L174 205L174 175Z"], 53], "indus": [["M203.999 69L204 99L174 129H144V99L173.999 69.001V69H203.999Z", "M203.999 129L204 159L174 189H144V159L173.999 129.001V129H203.999Z", "M84.001 159L84 129L114 98.9998L144 98.9998L144 129L114.001 158.999L114.001 159L84.001 159Z", "M84.001 219L84 189L114 159L144 159L144 189L114.001 218.999L114.001 219L84.001 219Z"], 52]};
// Each mark is four Node blocks. They arrive along the direction the mark describes, in the order the thing moves:
// Electra: current strikes top to bottom. Indus: two streams run down the diagonal. Atmos: a formation climbs up the diagonal.
const FLOW={electra:{order:[3,0,1,2]},indus:{order:[0,1,2,3]},atmos:{order:[1,0,3,2]}};
window.markSVG=n=>{const [ds,y]=MARKS[n],o=FLOW[n].order;return `<svg class="pmk pmk-${n} pre" viewBox="52 ${y} 184 184" aria-label="EDGE ${n[0].toUpperCase()+n.slice(1)}"><rect class="sq" x="52" y="${y}" width="184" height="184"/>${ds.map((d,i)=>`<path class="p" style="--i:${o[i]}" d="${d}"/>`).join('')}</svg>`};
document.querySelectorAll('[data-logo]').forEach(el=>{el.innerHTML=markSVG(el.dataset.logo);const sv=el.firstChild;
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){setTimeout(()=>sv.classList.remove('pre'),200);o.disconnect()}}).observe(el)});

/* ---------- init glyphs ---------- */
document.querySelectorAll('[data-glyph]').forEach(el=>setG(el,el.dataset.glyph));
document.querySelectorAll('.dir').forEach(el=>{if(!el.dataset.g)setG(el,'point')});

/* ---------- the notch and the mark, as inline shapes ---------- */
const NOTCH='<svg viewBox="70 24 90 88" aria-hidden="true"><path d="M70 24H160V112H134V50H70Z"/></svg>';
document.querySelectorAll('[data-notch]').forEach(el=>el.innerHTML=NOTCH);
/* ---------- the grid: whole-pixel square cells, first line on the left content edge ---------- */
const root=document.documentElement;
function gridSize(){const w=root.clientWidth,pad=Math.min(88,Math.max(20,innerWidth*.05)),cols=w>960?12:w>600?6:4;
  root.style.setProperty('--cell',Math.round((w-2*pad)/cols)+'px')}
gridSize();addEventListener('resize',gridSize);
/* ---------- pattern: a block of flat Node tiles, tone on tone ---------- */
document.querySelectorAll('[data-pattern]').forEach(el=>{const [c,r]=el.dataset.pattern.split('x').map(Number);el.style.setProperty('--cols',c);let h='';
  for(let y=0;y<r;y++)for(let x=0;x<c;x++)h+=`<i class="fold" style="--o:${(.35+((x*3+y*5)%5)*.16).toFixed(2)}"></i>`;
  el.innerHTML=h});

/* ---------- reveal + morph-on-reveal ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;t.classList.add('in');
  if(t.dataset.to){setTimeout(()=>{setG(t,t.dataset.to);t._to=t.dataset.to},+(t.dataset.delay||500))}io.unobserve(t)}),{threshold:.2});
document.querySelectorAll('.reveal,.line,[data-to],.lines').forEach(el=>io.observe(el));

/* ---------- page change: a plain, quick fade. No custom cursor, no ambient motion. ---------- */
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href');
  if(!/\.html(#.*)?$/.test(h)||a.target||e.metaKey||e.ctrlKey)return;e.preventDefault();document.body.classList.add('leaving');setTimeout(()=>location.href=h,260)});
addEventListener('pageshow',e=>{if(e.persisted)document.body.classList.remove('leaving')});
})();
