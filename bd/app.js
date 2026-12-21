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
         '<a href="#'+c.id+'-recap"><span class="no">✦</span><span class="nm">এক নজরে সাল ও কৌশল</span></a>'+
         (c.quiz?'<a href="#'+c.id+'-quiz"'+(cur===c.id+'-quiz'?' class="on"':'')+'><span class="no">✎</span><span class="nm">কুইজ</span></a>':'');
    }
  });
  rail.innerHTML=h;
}
function home(){
  drawRail('home');
  main.innerHTML='<div class="chead"><div><h2>বাংলাদেশ বিষয়াবলি</h2><div class="en">ইতিহাস · ভূগোল · সংবিধান · অর্থনীতি</div></div></div>'+
   '<p class="lead">প্রতিটি অধ্যায় সময়ের ক্রমে সাজানো টাইমলাইন — সাল, একটি ছোট গল্প, আর নিচে পরীক্ষার পিনপয়েন্ট। লাল চিহ্নিত ঘটনা বিসিএসে সবচেয়ে বেশি আসে।</p>'+
   '<div class="chs">'+IDX.chapters.map(c=>'<a class="chc'+(c.ready?'':' soon')+'" href="#'+c.id+'"><div class="k">অধ্যায় '+bn(c.n)+' · '+M(c.per)+'</div><h3>'+esc(c.t)+'</h3><div class="m">'+(c.ready?bn(c.parts.length)+'টি পর্ব · '+bn(c.parts.reduce((a,p)=>a+p.n,0))+'টি ঘটনা'+(c.quiz?' · কুইজ':''):'শীঘ্রই যুক্ত হবে')+'</div></a>').join('')+'</div>';
  window.scrollTo(0,0);
}
/* ---------- infographic blocks ---------- */
const dot=(d,t)=>'<li><span class="dch">'+M(d)+'</span><span class="dtx">'+M(t)+'</span></li>';
function hubsH(hs){return '<div class="hubs">'+hs.map(h=>'<div class="hub"><ul class="hl">'+h.l.map(x=>dot(x[0],x[1])).join('')+'</ul><div class="hc"><span>'+M(h.y)+'</span></div><ul class="hr">'+h.r.map(x=>dot(x[0],x[1])).join('')+'</ul></div>').join('')+'</div>'}
function datesH(ds){return '<ol class="dates">'+ds.map(x=>dot(x[0],x[1])).join('')+'</ol>'}
function sixH(a){return '<div class="six">'+a.map((x,i)=>'<div class="sx"><span class="sn">'+bn(i+1)+'</span><b>'+M(x[0])+'</b><p>'+M(x[1])+'</p></div>').join('')+'</div>'}
function barsH(b){const half=b.half?'<i class="half" style="left:'+(b.half/b.max*100)+'%" title="সংখ্যাগরিষ্ঠতা"></i>':'';
  return '<figure class="bars"><figcaption>'+M(b.t)+'</figcaption>'+b.rows.map(r=>'<div class="br"><span class="bl">'+M(r[0])+'</span><span class="bt">'+half+'<i class="bf '+(r[2]||'')+'" style="width:'+Math.max(1.2,r[1]/b.max*100)+'%"></i></span><b class="bv">'+bn(r[1])+'</b></div>').join('')+(b.half?'<div class="bn2">লাল দাগ = সংখ্যাগরিষ্ঠতার জন্য দরকারি '+bn(b.half)+'টি আসন</div>':'')+(b.note?'<p class="bnote">'+M(b.note)+'</p>':'')+'</figure>'}
function orgH(o){const top=o[0],cab=o.slice(1,6),mil=o.slice(6);const c=x=>'<div class="oc"><small>'+M(x[0])+'</small><b>'+M(x[1])+'</b>'+(x[2]?'<span>'+M(x[2])+'</span>':'')+'</div>';
  return '<div class="org"><div class="orow top">'+c(top)+'</div><div class="ocap">মন্ত্রিসভা</div><div class="orow">'+cab.map(c).join('')+'</div><div class="ocap">সামরিক নেতৃত্ব</div><div class="orow">'+mil.map(c).join('')+'</div></div>'}
function cardH(c){return '<div class="vcard"><div class="vh">বিজয় · ১৬ ডিসেম্বর ১৯৭১</div><dl>'+c.map(x=>'<dt>'+M(x[0])+'</dt><dd>'+M(x[1])+'</dd>').join('')+'</dl></div>'}
function firstsH(f){return '<div class="firsts">'+f.map(x=>'<div><small>'+M(x[0])+'</small><b>'+M(x[1])+'</b></div>').join('')+'</div>'}
function titlesH(){const T=[['বীরশ্রেষ্ঠ',7,'সর্বোচ্চ'],['বীরউত্তম',68,'দ্বিতীয়'],['বীরবিক্রম',175,'তৃতীয়'],['বীরপ্রতীক',426,'চতুর্থ']];
  return '<div class="pyr">'+T.map((t,i)=>'<div class="py p'+i+'" style="width:'+(26+74*Math.sqrt(t[1]/426))+'%"><b>'+t[0]+'</b><span>'+bn(t[1])+' জন</span><small>'+t[2]+'</small></div>').join('')+'<div class="pyt">মোট <b>৬৭৬</b> জন · গেজেট ১৫ ডিসেম্বর ১৯৭৩</div></div>'}
let MAP=null;
const svgMap=(m,fill,extra)=>'<svg viewBox="'+m.vb+'" class="bdmap" role="img" aria-label="বাংলাদেশের মানচিত্র">'+(extra&&extra.defs||'')+'<g class="dzs">'+m.d.map((d,i)=>'<path data-i="'+i+'" d="'+d.p+'" fill="'+fill(d)+'"><title>'+esc(d.bn)+'</title></path>').join('')+'</g>'+(extra&&extra.top||'')+'</svg>';
async function initSectors(el,ch){
  MAP=MAP||await load(B+'map.json');const m=MAP,S=m.sec,C=m.sc,sub=(ch.sectors&&ch.sectors.sub)||{};
  let defs='<defs>';const fill=d=>{const s=S.dist[d.id];if(s.length>1){const id='st'+s[0]+'_'+s[1];if(!defs.includes(id))defs+='<pattern id="'+id+'" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="14" fill="'+C[s[0]]+'"/><rect x="7" width="7" height="14" fill="'+C[s[1]]+'"/></pattern>';return 'url(#'+id+')'}return C[s[0]]};
  const paths=m.d.map(fill);defs+='</defs>';
  const labels='<g class="slb">'+S.labels.map(l=>'<g data-s="'+l.n+'" tabindex="0" role="button" aria-label="'+bn(l.n)+' নম্বর সেক্টর"><circle cx="'+l.lx+'" cy="'+l.ly+'" r="40"/><text x="'+l.lx+'" y="'+(l.ly+14)+'">'+bn(l.n)+'</text></g>').join('')+'</g>';
  let i=0;el.innerHTML='<div class="vizw"><div class="mapbox">'+svgMap(m,()=>paths[i++],{defs,top:labels})+'</div><div class="side"><div class="secbtns">'+Object.keys(S.info).map(n=>'<button data-s="'+n+'" style="--c:'+C[n]+'">'+bn(n)+'</button>').join('')+'</div><div class="secinfo"><p class="hint">মানচিত্রে বা ওপরের নম্বরে ট্যাপ করুন। ডোরাকাটা জেলা = একাধিক সেক্টরে বিভক্ত (১৯৭১ সালের মহকুমা অনুযায়ী আনুমানিক)।</p></div></div></div>';
  const info=el.querySelector('.secinfo'),svg=el.querySelector('svg');
  const sel=n=>{n=String(n);const I=S.info[n];svg.classList.add('foc');
    svg.querySelectorAll('.dzs path').forEach((p,k)=>p.classList.toggle('on',S.dist[m.d[k].id].map(String).includes(n)));
    svg.querySelectorAll('.slb g').forEach(g=>g.classList.toggle('on',g.dataset.s===n));
    el.querySelectorAll('.secbtns button').forEach(b=>b.classList.toggle('on',b.dataset.s===n));
    const ds=m.d.filter(d=>S.dist[d.id].map(String).includes(n)).map(d=>d.bn+(S.dist[d.id].length>1?'*':''));
    info.innerHTML='<h4 style="--c:'+C[n]+'">'+bn(n)+' নম্বর সেক্টর</h4><dl><dt>এলাকা</dt><dd>'+esc(I.area)+'</dd><dt>সদর দপ্তর</dt><dd>'+esc(I.hq)+'</dd><dt>কমান্ডার</dt><dd>'+I.cmd.map(esc).join('<br>')+'</dd>'+(sub[n]!=null?'<dt>সাব-সেক্টর</dt><dd>'+(sub[n]?bn(sub[n])+'টি':'নেই')+'</dd>':'')+(ds.length?'<dt>আজকের জেলা</dt><dd class="dl">'+ds.join(', ')+'</dd>':'')+'</dl>'};
  el.addEventListener('click',e=>{const t=e.target.closest('[data-s]');if(t)return sel(t.dataset.s);const p=e.target.closest('.dzs path');if(p)sel(S.dist[m.d[+p.dataset.i].id][0])});
  el.addEventListener('keydown',e=>{const t=e.target.closest('g[data-s]');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();sel(t.dataset.s)}});
}
async function initSreshtho(el,ch){
  MAP=MAP||await load(B+'map.json');const m=MAP,P=ch.sreshtho,byId={};m.d.forEach(d=>byId[d.id]=d);
  const MODES=[['bd','জন্মস্থান','bp','born'],['dd','শহিদ হওয়ার স্থান','dp','died'],['gd','সমাধি','grave',null]];let mode='dd',cur=null;
  el.innerHTML='<div class="vizw"><div class="mapbox"><div class="modes">'+MODES.map(x=>'<button data-m="'+x[0]+'"'+(x[0]===mode?' class="on"':'')+'>'+x[1]+'</button>').join('')+'</div><div class="mp"></div><p class="mnote"></p></div><div class="side"><ol class="srl">'+P.map((p,i)=>'<li><button data-p="'+i+'"><span class="sb">'+bn(i+1)+'</span><b>'+esc(p.n)+'</b><small>'+esc(p.r)+' · '+esc(p.f)+(p.sec?' · '+bn(p.sec)+' নং সেক্টর':' · কোনো সেক্টর নয়')+'</small></button></li>').join('')+'</ol><div class="srinfo"><p class="hint">একজন বীরশ্রেষ্ঠের নামে ট্যাপ করুন।</p></div></div></div>';
  const mp=el.querySelector('.mp'),note=el.querySelector('.mnote'),info=el.querySelector('.srinfo');
  const draw=()=>{const used={};let mk='';const out=[];
    P.forEach((p,i)=>{const d=byId[p[mode]];if(!d){out.push(p.n);return}const k=d.id;const o=used[k]=(used[k]||0)+1;const dx=(o-1)*62,[x,y]=d.c;
      mk+='<g class="mk'+(cur===i?' on':'')+'" data-p="'+i+'" tabindex="0" role="button"><circle cx="'+(x+dx)+'" cy="'+y+'" r="32"/><text x="'+(x+dx)+'" y="'+(y+12)+'">'+bn(i+1)+'</text></g>'});
    const hl=new Set(P.map(p=>p[mode]).filter(Boolean));
    mp.innerHTML=svgMap(m,d=>hl.has(d.id)?'#f6dcc9':'#eef1f6',{top:'<g class="mks">'+mk+'</g>'});
    note.textContent=out.length?bn(out.length)+' জনের স্থান মানচিত্রের বাইরে: '+out.join(', ')+(mode==='dd'?' — থাট্টা, পাকিস্তান':''):'';
    if(mode==='gd')note.textContent='মিরপুর শহিদ বুদ্ধিজীবী কবরস্থানে (ঢাকা) দুজন: মতিউর রহমান ও হামিদুর রহমান — দুজনকেই বিদেশ থেকে ফিরিয়ে আনা হয়।';};
  const show=i=>{cur=i;const p=P[i];draw();el.querySelectorAll('.srl button').forEach(b=>b.classList.toggle('on',+b.dataset.p===i));
    info.innerHTML='<h4><span class="sb">'+bn(i+1)+'</span>'+esc(p.n)+'</h4><dl><dt>পদবি</dt><dd>'+esc(p.r)+' ('+esc(p.f)+')</dd><dt>জন্ম</dt><dd>'+esc(p.born)+' — '+esc(p.bp)+'</dd><dt>শহিদ</dt><dd>'+esc(p.died)+' — '+esc(p.dp)+'</dd><dt>সেক্টর</dt><dd>'+(p.sec?bn(p.sec)+' নম্বর':'কোনো সেক্টরে যুদ্ধ করেননি')+'</dd><dt>সমাধি</dt><dd>'+esc(p.grave)+'</dd></dl><p>'+esc(p.x)+'</p>'};
  el.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b){mode=b.dataset.m;el.querySelectorAll('.modes button').forEach(x=>x.classList.toggle('on',x===b));draw();return}
    const t=e.target.closest('[data-p]');if(t)show(+t.dataset.p)});
  draw();
}
function vizH(e){return e.viz==='titles'?titlesH():'<div class="viz" data-viz="'+e.viz+'"><p class="hint">মানচিত্র লোড হচ্ছে…</p></div>'}
function evHTML(e,cid,pi,ei){
  const id=cid+'-e'+pi+'-'+ei;
  return '<li class="ev i'+(e.imp||1)+'" id="'+id+'"><div class="yr">'+M(e.y)+'</div><div class="ec"'+((m=>m?' data-y="'+m[m.length-1]+'"':'')(bn(e.y).match(/[০-৯]{4}/g)))+'>'+
   '<h3>'+esc(e.t)+(e.bcs?'<span class="tag bcs">'+esc(e.bcs)+'-এ এসেছে</span>':'')+(e.imp===3&&!e.bcs?'<span class="tag imp">★ গুরুত্বপূর্ণ</span>':'')+(e.supp?'<span class="tag sup" title="ভিডিওর ট্রান্সক্রিপ্টে এই অংশ ছিল না; প্রচলিত পাঠ্য থেকে যোগ করা">সংযোজিত</span>':'')+'</h3>'+
   (e.s?'<p class="story">'+M(e.s)+'</p>':'')+
   (e.hubs?hubsH(e.hubs):'')+(e.dates?datesH(e.dates):'')+(e.six?sixH(e.six):'')+(e.bars?[].concat(e.bars).map(barsH).join(''):'')+(e.org?orgH(e.org):'')+(e.card?cardH(e.card):'')+(e.viz?vizH(e):'')+
   (e.tbl?'<table class="tbl"><thead><tr>'+e.tbl.head.map(x=>'<th>'+M(x)+'</th>').join('')+'</tr></thead><tbody>'+e.tbl.rows.map(r=>'<tr>'+r.map(x=>'<td>'+M(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'')+
   (e.firsts?firstsH(e.firsts):'')+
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
   (c.quiz?'<a class="qcta" href="#'+id+'-quiz">✎ এই অধ্যায়ের কুইজ দিন</a>':'')+
   '<label style="display:flex;gap:8px;align-items:center;margin-top:12px;font-size:15px"><input type="checkbox" id="done"'+(st.get(id)?' checked':'')+'> অধ্যায়টি পড়া শেষ</label></section>'+
   '<div class="pager">'+(i>0?'<a href="#'+k[i-1].id+'">← '+esc(k[i-1].t)+'</a>':'<span></span>')+(i<k.length-1?'<a href="#'+k[i+1].id+'">'+esc(k[i+1].t)+' →</a>':'<span></span>')+'</div>';
  main.querySelectorAll('.viz').forEach(v=>{(v.dataset.viz==='sectors'?initSectors:initSreshtho)(v,d).catch(()=>{v.innerHTML='<p class="hint">মানচিত্র লোড করা যায়নি।</p>'})});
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
      const txt=(e.y+' '+e.t+' '+(e.s||'')+' '+(e.pts||[]).join(' ')+' '+(e.tbl?e.tbl.rows.flat().join(' '):'')+' '+(e.dates||[]).flat().join(' ')+' '+(e.hubs||[]).map(h=>h.l.concat(h.r).flat().join(' ')).join(' ')+' '+(e.six||[]).flat().join(' ')+' '+(e.org||[]).flat().join(' ')+' '+(e.card||[]).flat().join(' ')).toLowerCase();
      if(txt.includes(v))hits.push('<a href="#'+c.id+'-e'+pi+'-'+ei+'"><b>'+M(e.y)+'</b>'+esc(e.t)+' <small style="color:var(--soft)">· '+esc(p.h)+'</small></a>');
    }));
  }
  drawRail('search');
  main.innerHTML='<div class="chead"><div><h2>খোঁজার ফল</h2><div class="en">“'+esc(v)+'” — '+bn(hits.length)+'টি ঘটনা</div></div></div><div class="hits">'+(hits.join('')||'<p class="empty">কিছু পাওয়া যায়নি।</p>')+'</div>';
}
/* ---------- quiz ---------- */
const QK='bd-quiz';const qbest=()=>{try{return JSON.parse(localStorage.getItem(QK)||'{}')}catch(e){return {}}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let QZ=null;
async function quizPage(id){
  const c=IDX.chapters.find(x=>x.id===id);if(!c||!c.quiz)return home();
  const d=CH[id]||(CH[id]=await load(B+c.file));const bank=(await load(B+c.quiz)).items;
  drawRail(id+'-quiz',d);
  const best=qbest()[id];const pc=p=>bank.filter(x=>x.p===p).length;
  main.innerHTML='<div class="chead"><span class="big">'+bn(d.n)+'</span><div><h2>কুইজ: '+esc(d.t)+'</h2><div class="en">'+bn(bank.length)+'টি প্রশ্ন · '+bn(bank.filter(x=>x.src).length)+'টি বিগত বিসিএস থেকে'+(best?' · সেরা স্কোর '+bn(best)+'%':'')+'</div></div></div>'+
   '<p class="lead">একটি ধরন বেছে নিন। প্রতিটি উত্তরের পর ব্যাখ্যা দেখাবে; শেষে ভুলগুলো আবার দেখতে পারবেন। অপশনগুলো প্রতিবার এলোমেলো হয়।</p>'+
   '<div class="qmodes"><button class="qm big" data-q="rand">এলোমেলো ২০টি<small>পুরো অধ্যায় থেকে</small></button><button class="qm big" data-q="bcs">শুধু বিগত বিসিএস<small>'+bn(bank.filter(x=>x.src).length)+'টি প্রশ্ন</small></button><button class="qm big" data-q="all">সব প্রশ্ন<small>'+bn(bank.length)+'টি</small></button></div>'+
   '<h3 class="qh3">পর্ব ধরে</h3><div class="qmodes">'+d.parts.filter(p=>pc(p.id)).map((p,i)=>'<button class="qm" data-q="p:'+p.id+'"><span class="no">'+bn(d.parts.indexOf(p)+1)+'</span>'+esc(p.h)+'<small>'+bn(pc(p.id))+'টি প্রশ্ন</small></button>').join('')+'</div>'+
   '<p style="margin-top:16px"><a href="#'+id+'">← অধ্যায়ে ফিরে যান</a></p>';
  main.querySelectorAll('[data-q]').forEach(b=>b.addEventListener('click',()=>{const m=b.dataset.q;
    let list=m==='rand'?shuf(bank).slice(0,20):m==='bcs'?shuf(bank.filter(x=>x.src)):m==='all'?shuf(bank):shuf(bank.filter(x=>x.p===m.slice(2)));
    QZ={id,d,list:list.map(x=>Object.assign({},x,{ord:shuf([0,1,2,3].slice(0,x.o.length))})),i:0,ok:0,ans:[],label:b.firstChild.textContent};qRender()}));
  window.scrollTo(0,0);
}
main.addEventListener('click',e=>{const a=e.target.closest('.qback');if(a&&QZ){e.preventDefault();const id=QZ.id;QZ=null;quizPage(id)}});
function qRender(){
  const z=QZ,q=z.list[z.i];
  if(!q){const pct=Math.round(z.ok*100/z.list.length);const b=qbest();if(!b[z.id]||pct>b[z.id]){b[z.id]=pct;try{localStorage.setItem(QK,JSON.stringify(b))}catch(e){}}
    const wrong=z.list.filter((x,k)=>z.ans[k]!==x.a);
    main.innerHTML='<div class="qend"><div class="qsc">'+bn(z.ok)+'/'+bn(z.list.length)+'</div><p>'+(pct>=80?'চমৎকার! এই অংশ আপনার দখলে।':pct>=50?'ভালো হয়েছে — ভুলগুলো আরেকবার দেখে নিন।':'অধ্যায়ের সংশ্লিষ্ট পর্বটি আরেকবার পড়ে আবার চেষ্টা করুন।')+'</p><div class="qrow"><button class="btnq pri" id="again">আবার শুরু</button><a class="btnq qback" href="#'+z.id+'-quiz">অন্য ধরন</a><a class="btnq" href="#'+z.id+'">অধ্যায়ে ফিরুন</a></div></div>'+
     (wrong.length?'<h3 class="qh3">ভুল হয়েছে ('+bn(wrong.length)+'টি)</h3>'+wrong.map(x=>'<div class="qrev"><p class="qq">'+M(x.q)+'</p><p class="qa">সঠিক উত্তর: <b>'+M(x.o[x.a])+'</b></p><p class="qw">'+M(x.why)+'</p>'+(x.src?'<span class="tag bcs">'+esc(x.src)+'</span>':'')+'</div>').join(''):'');
    document.getElementById('again').onclick=()=>{QZ={...z,list:shuf(z.list).map(x=>Object.assign({},x,{ord:shuf(x.ord)})),i:0,ok:0,ans:[]};qRender()};window.scrollTo(0,0);return}
  const pn=z.d.parts.findIndex(p=>p.id===q.p);
  main.innerHTML='<div class="qtop"><a class="qback" href="#'+z.id+'-quiz">✕ কুইজ বন্ধ</a><span>'+esc(z.label)+'</span><span class="qct">'+bn(z.i+1)+'/'+bn(z.list.length)+' · সঠিক '+bn(z.ok)+'</span></div><div class="qbar"><i style="width:'+(z.i*100/z.list.length)+'%"></i></div>'+
   '<div class="qcard"><div class="qmeta">'+(q.src?'<span class="tag bcs">'+esc(q.src)+'</span>':'<span class="tag sup">অনুশীলনী</span>')+(pn>=0?'<span class="tag sup">পর্ব '+bn(pn+1)+': '+esc(z.d.parts[pn].h)+'</span>':'')+'</div><p class="qq">'+M(q.q)+'</p><div class="qopts">'+q.ord.map((k,j)=>'<button class="qo" data-k="'+k+'"><span>'+'কখগঘ'[j]+'</span>'+M(q.o[k])+'</button>').join('')+'</div><div class="qexp" hidden></div></div>';
  main.querySelectorAll('.qo').forEach(b=>b.addEventListener('click',()=>{if(z.ans[z.i]!=null)return;const k=+b.dataset.k;z.ans[z.i]=k;if(k===q.a)z.ok++;
    main.querySelectorAll('.qo').forEach(x=>{x.disabled=true;const kk=+x.dataset.k;if(kk===q.a)x.classList.add('ok');else if(kk===k)x.classList.add('no')});
    const ex=main.querySelector('.qexp');ex.hidden=false;ex.innerHTML='<b>'+(k===q.a?'✓ সঠিক!':'✗ সঠিক উত্তর: '+M(q.o[q.a]))+'</b><p>'+M(q.why)+'</p><button class="btnq pri" id="next">'+(z.i+1<z.list.length?'পরের প্রশ্ন →':'ফলাফল দেখুন')+'</button>';
    main.querySelector('.qct').textContent=bn(z.i+1)+'/'+bn(z.list.length)+' · সঠিক '+bn(z.ok);
    const n=document.getElementById('next');n.focus({preventScroll:true});n.onclick=()=>{z.i++;qRender();const c=main.querySelector('.qcard');c&&c.scrollIntoView({block:'nearest'})}}));
}
function go(h){
  const qm=(h||'').match(/^(ch\d+)-quiz$/);if(qm){main.dataset.ch='';return quizPage(qm[1])}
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
