/* বাংলাদেশ বিষয়াবলি: chapter list, chapter timeline, search. Content: content/bd/** */
{
const {bn,esc,M,store,load}=window.SITE;
const B='content/bd/';
const st=store('bd-done');
const main=document.getElementById('main'),rail=document.getElementById('rail');
let IDX=null;const CH={};

function drawRail(cur,ch){
  let h='<a href="#home" class="'+(cur==='home'?'on':'')+'"><span class="no">⌂</span><span class="nm">সূচিপত্র</span></a><h4>অধ্যায়</h4>';
  IDX.chapters.forEach(c=>{
    h+= c.ready
      ? '<a href="#'+c.id+'" class="'+(cur===c.id?'on':'')+'"><span class="no">'+bn(c.n)+'</span><span class="nm">'+esc(c.t)+'</span><span class="pc'+(st.get(c.id)?' done':'')+'">'+(st.get(c.id)?'✓':'')+'</span></a>'
      : '<a aria-disabled="true" style="opacity:.5;pointer-events:none"><span class="no">'+bn(c.n)+'</span><span class="nm">'+esc(c.t)+'</span><span class="pc">শীঘ্রই</span></a>';
    if(ch&&ch.id===c.id){
      h+='<h4>'+esc(c.t)+' — পর্ব</h4>'+ch.parts.map((p,i)=>'<a href="#'+c.id+'-'+p.id+'"><span class="no">'+bn(i+1)+'</span><span class="nm">'+esc(p.h)+'</span><span class="pc">'+bn(p.events.length)+'</span></a>').join('')+
         '<a href="#'+c.id+'-recap"><span class="no">✦</span><span class="nm">এক নজরে সাল ও কৌশল</span></a>';
    }
  });
  rail.innerHTML=h;
}
function home(){
  drawRail('home');
  main.innerHTML='<div class="chead"><div><h2>বাংলাদেশ বিষয়াবলি</h2><div class="en">ইতিহাস · ভূগোল · সংবিধান · অর্থনীতি</div></div></div>'+
   '<p class="lead">প্রতিটি অধ্যায় সময়ের ক্রমে সাজানো টাইমলাইন — সাল, একটি ছোট গল্প, আর নিচে পরীক্ষার পিনপয়েন্ট। লাল চিহ্নিত ঘটনা বিসিএসে সবচেয়ে বেশি আসে।</p>'+
   '<div class="chs">'+IDX.chapters.map(c=>'<a class="chc'+(c.ready?'':' soon')+'" href="#'+c.id+'"><div class="k">অধ্যায় '+bn(c.n)+' · '+M(c.per)+'</div><h3>'+esc(c.t)+'</h3><div class="m">'+(c.ready?bn(c.parts.length)+'টি পর্ব · '+bn(c.parts.reduce((a,p)=>a+p.n,0))+'টি ঘটনা':'শীঘ্রই যুক্ত হবে')+'</div></a>').join('')+'</div>';
  window.scrollTo(0,0);
}
function evHTML(e,cid,pi,ei){
  const id=cid+'-e'+pi+'-'+ei;
  return '<li class="ev i'+(e.imp||1)+'" id="'+id+'"><div class="yr">'+M(e.y)+'</div><div class="ec">'+
   '<h3>'+esc(e.t)+(e.bcs?'<span class="tag bcs">'+esc(e.bcs)+'-এ এসেছে</span>':'')+(e.imp===3&&!e.bcs?'<span class="tag imp">★ গুরুত্বপূর্ণ</span>':'')+(e.supp?'<span class="tag sup" title="ভিডিওর ট্রান্সক্রিপ্টে এই অংশ ছিল না; প্রচলিত পাঠ্য থেকে যোগ করা">সংযোজিত</span>':'')+'</h3>'+
   '<p class="story">'+M(e.s)+'</p>'+
   (e.tbl?'<table class="tbl"><thead><tr>'+e.tbl.head.map(x=>'<th>'+M(x)+'</th>').join('')+'</tr></thead><tbody>'+e.tbl.rows.map(r=>'<tr>'+r.map(x=>'<td>'+M(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'')+
   (e.pts&&e.pts.length?'<div class="pin"><b class="ttl">📌 পরীক্ষার পিনপয়েন্ট</b><ul>'+e.pts.map(x=>'<li>'+M(x)+'</li>').join('')+'</ul></div>':'')+
   '</div></li>';
}
async function chapter(id,anchor){
  const c=IDX.chapters.find(x=>x.id===id);if(!c||!c.ready)return home();
  const d=CH[id]||(CH[id]=await load(B+c.file));
  drawRail(id,d);
  const k=IDX.chapters.filter(x=>x.ready),i=k.findIndex(x=>x.id===id);
  main.innerHTML='<div class="chead"><span class="big">'+bn(d.n)+'</span><div><h2>'+esc(d.t)+'</h2><div class="en">'+M(d.per)+'</div></div></div>'+
   d.intro.map(p=>'<p class="lead">'+M(p)+'</p>').join('')+
   '<div class="legend"><span><i class="r"></i>সর্বাধিক গুরুত্বপূর্ণ</span><span><i class="g"></i>গুরুত্বপূর্ণ</span><span><i></i>জেনে রাখুন</span><span><mark>হাইলাইট</mark> = পরীক্ষায় সরাসরি আসার মতো তথ্য</span></div>'+
   (d.src?'<div class="note">'+M(d.src)+'</div>':'')+
   '<nav class="subnav" aria-label="পর্ব">'+d.parts.map((p,j)=>'<a href="#'+id+'-'+p.id+'">'+bn(j+1)+'. '+esc(p.h)+'</a>').join('')+'<a href="#'+id+'-recap">এক নজরে</a></nav>'+
   d.parts.map((p,pi)=>'<section class="part" id="'+id+'-'+p.id+'"><div class="ph"><span class="pn">'+bn(pi+1)+'</span><h2>'+esc(p.h)+'</h2><span class="pp">'+M(p.per)+'</span></div><ol class="tl">'+p.events.map((e,ei)=>evHTML(e,id,pi,ei)).join('')+'</ol></section>').join('')+
   '<section class="blk" id="'+id+'-recap"><h3>এক নজরে: সাল ধরে রিভিশন</h3><div class="recap">'+d.recap.map(r=>'<div><b>'+M(r[0])+'</b><span>'+M(r[1])+'</span></div>').join('')+'</div></section>'+
   '<section class="blk"><h3>মনে রাখার কৌশল</h3>'+d.tricks.map(t=>'<div class="trick">'+M(t)+'</div>').join('')+
   '<label style="display:flex;gap:8px;align-items:center;margin-top:12px;font-size:15px"><input type="checkbox" id="done"'+(st.get(id)?' checked':'')+'> অধ্যায়টি পড়া শেষ</label></section>'+
   '<div class="pager">'+(i>0?'<a href="#'+k[i-1].id+'">← '+esc(k[i-1].t)+'</a>':'<span></span>')+(i<k.length-1?'<a href="#'+k[i+1].id+'">'+esc(k[i+1].t)+' →</a>':'<span></span>')+'</div>';
  document.getElementById('done').addEventListener('change',ev=>{st.set(id,ev.target.checked);drawRail(id,d)});
  main.querySelectorAll('.subnav a,.hits a').forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();history.replaceState(null,'',a.getAttribute('href'));go(a.getAttribute('href').slice(1))}));
  rail.querySelectorAll('a[href^="#'+id+'-"]').forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();history.replaceState(null,'',a.getAttribute('href'));go(a.getAttribute('href').slice(1))}));
  if(anchor){const el=document.getElementById(anchor);if(el){el.scrollIntoView({behavior:'smooth',block:'start'});return}}
  window.scrollTo(0,0);
}
async function search(v){
  v=v.trim().toLowerCase();if(!v)return route();
  const hits=[];
  for(const c of IDX.chapters.filter(x=>x.ready)){
    const d=CH[c.id]||(CH[c.id]=await load(B+c.file));
    d.parts.forEach((p,pi)=>p.events.forEach((e,ei)=>{
      const txt=(e.y+' '+e.t+' '+e.s+' '+(e.pts||[]).join(' ')+' '+(e.tbl?e.tbl.rows.flat().join(' '):'')).toLowerCase();
      if(txt.includes(v))hits.push('<a href="#'+c.id+'-e'+pi+'-'+ei+'"><b>'+M(e.y)+'</b>'+esc(e.t)+' <small style="color:var(--soft)">· '+esc(p.h)+'</small></a>');
    }));
  }
  drawRail('search');
  main.innerHTML='<div class="chead"><div><h2>খোঁজার ফল</h2><div class="en">“'+esc(v)+'” — '+bn(hits.length)+'টি ঘটনা</div></div></div><div class="hits">'+(hits.join('')||'<p class="empty">কিছু পাওয়া যায়নি।</p>')+'</div>';
}
function go(h){
  if(!h||h==='home')return home();
  const m=h.match(/^(ch\d+)(?:-(.+))?$/);
  if(m){
    const anchor=m[2]?(m[2].startsWith('e')||m[2].startsWith('p')||m[2]==='recap'?m[1]+'-'+m[2]:null):null;
    if(main.dataset.ch===m[1]&&anchor){const el=document.getElementById(anchor);if(el){el.scrollIntoView({behavior:'smooth',block:'start'});return}}
    main.dataset.ch=m[1];return chapter(m[1],anchor);
  }
  home();
}
function route(){main.dataset.ch='';go(location.hash.slice(1))}
(async()=>{
  try{IDX=await load(B+'index.json')}catch(e){main.innerHTML='<p class="empty">কনটেন্ট লোড করা যায়নি। সাইটটি একটি ওয়েব সার্ভার থেকে খুলুন।</p>';return}
  addEventListener('hashchange',()=>go(location.hash.slice(1)));
  const q=document.getElementById('q');let t;
  q.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>search(q.value),220)});
  document.getElementById('sf').addEventListener('submit',e=>{e.preventDefault();search(q.value)});
  route();
})();
}
