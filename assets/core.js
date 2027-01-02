/* Shared helpers: subject menu, footer, scroll-to-top, Bengali digits, small markup, JSON loading, progress store. */
(function(){
const ROOT=document.documentElement.dataset.root||'';
const CUR=document.documentElement.dataset.subject||'';
const SUBJECTS=[
  {id:'bangla',name:'বাংলা',href:'bangla/',ready:true},
  {id:'english',name:'English',href:'english/',ready:true},
  {id:'math',name:'গণিত',href:'math/',ready:true},
  {id:'bd',name:'বাংলাদেশ বিষয়াবলি',href:'bd/',ready:true},
  {id:'intl',name:'আন্তর্জাতিক বিষয়াবলি',href:'intl/',ready:true},
  {id:'science',name:'সাধারণ বিজ্ঞান',ready:false},
  {id:'ict',name:'কম্পিউটার ও আইসিটি',ready:false},
  {id:'mental',name:'মানসিক দক্ষতা',ready:false}
];
const BN='০১২৩৪৫৬৭৮৯';
const bn=s=>String(s).replace(/[0-9]/g,d=>BN[d]);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* markup: {a|b} fraction, √{x} ∛{x} root, ^{x} sup, _{x} sub, **x** bold, ==x== highlight */
function M(s){
  let h=esc(bn(s==null?'':s));
  h=h.replace(/([০-৯]+)\{([^{}|]*)\|([^{}|]*)\}/g,'<span class="nw">$1<span class="fr"><span>$2</span><span>$3</span></span></span>');
  for(let i=0;i<4;i++){
    h=h.replace(/(√|∛)\{([^{}]*)\}/g,'<span class="rt">$1<span>$2</span></span>')
       .replace(/\{([^{}|]*)\|([^{}|]*)\}/g,'<span class="fr"><span>$1</span><span>$2</span></span>')
       .replace(/\^\{([^{}]*)\}/g,'<sup>$1</sup>').replace(/_\{([^{}]*)\}/g,'<sub>$1</sub>');
  }
  return h.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/==(.+?)==/g,'<mark>$1</mark>');
}
function store(key){
  let s={};try{s=JSON.parse(localStorage.getItem(key)||'{}')}catch(e){}
  return {get:k=>!!s[k],set:(k,v)=>{if(v)s[k]=1;else delete s[k];try{localStorage.setItem(key,JSON.stringify(s))}catch(e){}},all:()=>s};
}
const cache={};
function load(path){
  if(!cache[path])cache[path]=fetch(ROOT+path).then(r=>{if(!r.ok)throw new Error(r.status+' '+path);return r.json()});
  return cache[path];
}
// header
const bar=document.getElementById('bar');
if(bar){
  bar.className='bar';
  bar.innerHTML='<div class="bar-in"><a class="brand" href="'+ROOT+'index.html">BCS <b>প্রস্তুতি</b></a><nav class="menu" aria-label="বিষয়">'+
   SUBJECTS.map(s=>s.ready?'<a href="'+ROOT+s.href+'index.html"'+(s.id===CUR?' class="on" aria-current="page"':'')+'>'+esc(s.name)+'</a>':'<span title="শীঘ্রই আসছে">'+esc(s.name)+' <small>শীঘ্রই</small></span>').join('')+'</nav></div>';
  const on=bar.querySelector('.menu .on');on&&on.scrollIntoView({block:'nearest',inline:'center'});
}
// footer + to-top
const f=document.createElement('footer');f.className='foot';
f.innerHTML='© 2026 Bishal Guha. All rights reserved. · Portfolio: <a href="https://bishalguha.com" target="_blank" rel="noopener">bishalguha.com</a>';
document.body.appendChild(f);
const t=document.createElement('button');t.className='totop';t.type='button';t.title='Scroll to top';t.setAttribute('aria-label','Scroll to top');t.textContent='↑';
t.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));document.body.appendChild(t);
// keep sticky offsets equal to the real header / rail height (header wraps to two rows on phones, font scaling varies)
const rs=document.documentElement.style;
function fit(){const b=document.getElementById('bar'),r=document.getElementById('rail');
  if(b)rs.setProperty('--barh',b.getBoundingClientRect().height+'px');
  rs.setProperty('--railh',(r&&getComputedStyle(r).position==='sticky'&&innerWidth<=860?r.getBoundingClientRect().height:0)+'px');}
fit();addEventListener('resize',fit);addEventListener('load',fit);
if(window.ResizeObserver){const ro=new ResizeObserver(fit);['bar','rail'].forEach(id=>{const e=document.getElementById(id);e&&ro.observe(e)})}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
window.SITE={ROOT,SUBJECTS,bn,esc,M,store,load};
})();
