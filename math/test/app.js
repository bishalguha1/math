/* দৈনিক গণিত টেস্ট: 10 problems per set from content/math/test/chNN.json (পাটিগণিত 1-21, বীজগণিত 101+, grouped by chapter 'sec').
   When every problem of a chapter has been seen, a new round starts (wrong ones first).
   gen.js is kept only so old saved sets that contain generated items still open. Progress is kept in localStorage. */
{
const {bn,esc,M,load}=window.SITE;
const B='content/math/test/';
const KEY='mtest-v1';
const main=document.getElementById('main'),rail=document.getElementById('rail');
let IDX=null;const CH={};
let S;try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
if(!S||typeof S!=='object')S={seed:Math.floor(Math.random()*1e9),t:{},days:[],gseq:1};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const T=k=>S.t[k]||(S.t[k]={sets:[],used:[]});
const chOf=id=>+id.slice(1,id.indexOf('-'));
const secs=()=>{const m=new Map();IDX.chapters.forEach(c=>{const k=c.sec||'পাটিগণিত';m.has(k)||m.set(k,[]);m.get(k).push(c)});return [...m]};
const ALG='বীজগণিত';
const solH=(s,a)=>'<div class="sol">'+s.map(l=>'<span class="ln">'+M(l)+'</span>').join('')+(a?'<span class="ln"><span class="ans">উত্তর: '+M(a)+'</span></span>':'')+'</div>';
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffled(arr,seed){const a=arr.slice(),r=rng(seed);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
async function chData(n){
  if(CH[n])return CH[n];
  const m=IDX.chapters.find(c=>c.n===n);
  CH[n]=m&&m.file?await load(B+m.file).catch(()=>({items:[]})):{items:[]};
  return CH[n];
}
async function item(id){
  const n=chOf(id);
  if(id[0]==='g')return window.MTGEN.make(n,+id.slice(id.indexOf('-')+1));
  const d=await chData(n);return d.items.find(x=>x.id===id)||null;
}
/* all used ids across every key, so the mixed test and chapter tests never repeat a book problem */
const usedAll=()=>{const u=new Set();Object.values(S.t).forEach(t=>t.used.forEach(i=>u.add(i)));return u};
/* ids the user marked wrong in any finished set (latest mark wins) */
function wrongIds(){const w=new Map();Object.values(S.t).forEach(t=>t.sets.forEach(s=>Object.entries(s.mk).forEach(([k,v])=>w.set(k,v))));return new Set([...w].filter(([k,v])=>v===0).map(([k])=>k))}
async function nextFrom(n,used,cur){
  const d=await chData(n);
  const rd=(S.rd||{})[n]||0;
  let pool=shuffled(d.items.map(x=>x.id),S.seed+n*97+rd*7919).filter(id=>!used.has(id));
  if(rd){const wr=wrongIds();pool=pool.filter(id=>wr.has(id)).concat(pool.filter(id=>!wr.has(id)))}
  if(pool.length){used.add(pool[0]);cur.add(pool[0]);return pool[0]}
  /* every book problem of this chapter already seen: start a new round, wrong ones first */
  S.rd=S.rd||{};const r=S.rd[n]=(S.rd[n]||0)+1,wr=wrongIds();
  const all=shuffled(d.items.map(x=>x.id),S.seed+n*131+r*7919).filter(id=>!cur.has(id));
  if(!all.length)return null;
  const pick=all.find(id=>wr.has(id))||all[0];cur.add(pick);
  Object.values(S.t).forEach(t=>{t.used=t.used.filter(i=>chOf(i)!==n||i===pick)});used.clear();usedAll().forEach(i=>used.add(i));cur.forEach(i=>used.add(i));
  return pick;
}
async function newSet(key){
  const t=T(key),used=usedAll(),ids=[],cur=new Set();
  if(key==='mix'||key==='mixb'){
    const chs=IDX.chapters.filter(c=>c.count&&(key==='mix'||c.sec===ALG)).map(c=>c.n),r=rng(S.seed+t.sets.length*31+Date.now()%997);
    for(let i=0;i<10;i++){const id=await nextFrom(chs[Math.floor(r()*chs.length)],used,cur);id&&ids.push(id)}
  }else{const n=+key.slice(2);for(let i=0;i<10;i++){const id=await nextFrom(n,used,cur);id&&ids.push(id)}}
  ids.forEach(i=>t.used.push(i));
  t.sets.push({d:today(),items:ids,mk:{},op:{}});save();
}
const score=s=>Object.values(s.mk).filter(v=>v===1).length;
const marked=s=>Object.keys(s.mk).length;
function streak(){const ds=new Set(S.days);let n=0;const d=new Date();if(!ds.has(today()))d.setDate(d.getDate()-1);
  while(true){const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(ds.has(k)){n++;d.setDate(d.getDate()-1)}else break}return n}
const name=k=>k==='mix'?'সব অধ্যায় — মিশ্র টেস্ট':k==='mixb'?'বীজগণিত — মিশ্র টেস্ট':IDX.chapters.find(c=>'ch'+c.n===k).t;

function drawRail(cur){
  const row=(k,no,t)=>{const tt=S.t[k],n=tt?tt.sets.filter(s=>marked(s)===s.items.length).length:0;
    return '<a href="#t-'+k+'" class="'+(cur===k?'on':'')+'"><span class="no">'+no+'</span><span class="nm">'+esc(t)+'</span><span class="pc'+(n?' done':'')+'">'+(n?bn(n)+' সেট':'')+'</span></a>'};
  rail.innerHTML='<a href="#home" class="'+(cur==='home'?'on':'')+'"><span class="no">⌂</span><span class="nm">টেস্টের সূচি</span></a>'+row('mix','✦','মিশ্র টেস্ট (সব অধ্যায়)')+
   secs().map(([sn,cs])=>'<h4>'+esc(sn)+' — অধ্যায়</h4>'+(sn===ALG?row('mixb','✦','বীজগণিত মিশ্র টেস্ট'):'')+cs.map(c=>row('ch'+c.n,bn(c.no||c.n),c.t)).join('')).join('');
  const a=rail.querySelector('.on');a&&a.scrollIntoView({block:'nearest',inline:'nearest'});
}
function home(){
  drawRail('home');
  const all=Object.values(S.t).flatMap(t=>t.sets),fin=all.filter(s=>marked(s)===s.items.length),solved=fin.reduce((a,s)=>a+s.items.length,0),right=fin.reduce((a,s)=>a+score(s),0);
  const tot=IDX.chapters.reduce((a,c)=>a+c.count,0);
  main.innerHTML='<div class="chead"><div><h2>দৈনিক গণিত টেস্ট</h2><div class="en">'+secs().map(([sn,cs])=>esc(sn)+' '+bn(cs.length)+'টি অধ্যায়').join(' · ')+' · মোট '+bn(tot)+'টি অঙ্ক</div></div></div>'+
   '<div class="stats"><div class="stat"><b>'+bn(streak())+'</b><span>দিনের ধারাবাহিকতা</span></div><div class="stat"><b>'+bn(fin.length)+'</b><span>সেট সম্পন্ন</span></div><div class="stat"><b>'+bn(solved)+'</b><span>অঙ্ক করা হয়েছে</span></div><div class="stat"><b>'+(solved?bn(Math.round(right*100/solved))+'%':'—')+'</b><span>সঠিকের হার</span></div></div>'+
   '<a class="mix" href="#t-mix"><div><h3>আজকের মিশ্র টেস্ট</h3><p>সব অধ্যায় থেকে এলোমেলো ১০টি অঙ্ক — প্রতিদিনের অনুশীলনের জন্য সবচেয়ে ভালো।</p></div><span class="go">শুরু করুন →</span></a>'+
   '<p class="lead">অথবা একটি অধ্যায় বেছে নিন। প্রতিটি সেটে বিভিন্ন নিয়োগ পরীক্ষার ধরনের অঙ্ক আসবে, প্রতিটির সাথে লিখিত সমাধান। অধ্যায়ের সব অঙ্ক দেখা শেষ হলে নতুন রাউন্ড শুরু হবে, আগে যেগুলো ভুল করেছিলেন সেগুলো আগে আসবে।</p>'+
   secs().map(([sn,cs])=>'<h3 class="sech">'+esc(sn)+'</h3>'+(sn===ALG?'<a class="mix mixb" href="#t-mixb"><div><h3>বীজগণিত মিশ্র টেস্ট</h3><p>বীজগণিতের সব অধ্যায় থেকে এলোমেলো ১০টি অঙ্ক</p></div><span class="go">শুরু করুন →</span></a>':'')+'<div class="tcs">'+cs.map(c=>{const t=S.t['ch'+c.n],u=t?new Set(t.used.filter(i=>i[0]!=='g')).size:0;return '<a class="tc" href="#t-ch'+c.n+'"><div class="n">'+bn(c.no||c.n)+'</div><h3>'+esc(c.t)+'</h3><div class="m">অঙ্ক: '+bn(u)+'/'+bn(c.count)+' দেখা হয়েছে'+(t?' · '+bn(t.sets.length)+' সেট':'')+'</div><div class="bar2"><i style="width:'+(c.count?Math.round(u*100/c.count):0)+'%"></i></div></a>'}).join('')+'</div>').join('')+
   '<p class="note" style="margin-top:18px">অগ্রগতি এই ব্রাউজারেই সংরক্ষিত থাকে। অন্য ডিভাইস বা ব্রাউজারে খুললে নতুন করে শুরু হবে।</p>';
  window.scrollTo(0,0);
}
async function qCard(it,i,s,ro){
  const k=it.id,m=s.mk[k],op=s.op[k]||0;
  const src=it.src?'<span class="chip src">'+bn(esc(it.src))+'</span>':'';
  const gen=it.gen?'<span class="chip gen">নতুন অঙ্ক (বইয়ের ধরনে)</span>':'';
  const part={p:'Practice Part',m:'Model Test',w:'লিখিত অংশ',e:'উদাহরণ'}[k[0]];
  const pc=part?'<span class="chip ch">'+part+'</span>':'';
  const L='কখগঘঙ',opts=it.o?'<ol class="opts">'+it.o.map((o,j)=>'<li><b>'+L[j]+'.</b> '+M(o)+'</li>').join('')+'</ol>':'';
  const ob=it.o?(it.ov?opts:'<details class="optd"><summary>অপশন দেখুন</summary>'+opts+'</details>'):'';
  const ch=s.mixed?'<span class="chip ch">'+esc(IDX.chapters.find(c=>c.n===chOf(k)).t)+'</span>':'';
  return '<article class="q'+(m===1?' ok':m===0?' no':'')+'" id="q-'+i+'" data-k="'+esc(k)+'"><div class="qh"><span class="qn">'+bn(i+1)+'</span><div class="qt">'+M(it.q)+ob+'<div>'+ch+pc+src+gen+'</div></div></div>'+
   '<div class="acts"><button class="btn" data-a="ans" aria-expanded="'+(op>=1)+'">উত্তর দেখুন</button><button class="btn" data-a="sol" aria-expanded="'+(op>=2)+'">সমাধান দেখুন</button></div>'+
   '<div class="rev"'+(op>=1?'':' hidden')+' data-r="ans"><span class="ansbox">উত্তর: '+M(it.a)+'</span></div>'+
   '<div class="rev"'+(op>=2?'':' hidden')+' data-r="sol">'+(it.w?'<div class="wr"><b class="wl">সমাধান (লিখিত পদ্ধতি):</b>'+solH(it.w,it.a)+'</div>'+(it.s&&it.s.length?'<details class="sc"><summary>MCQ-এর জন্য দ্রুত পদ্ধতি</summary>'+solH(it.s,'')+'</details>':''):solH(it.s,it.a))+'</div>'+
   (ro?'':'<div class="mkq">নিজের উত্তর মিলিয়ে চিহ্ন দিন: <button class="btn ok'+(m===1?' on':'')+'" data-a="ok">✓ পেরেছি</button><button class="btn no'+(m===0?' on':'')+'" data-a="no">✗ পারিনি</button></div>')+'</article>';
}
async function setView(key,idx,ro){
  const t=T(key);
  if(idx==null){
    const last=t.sets[t.sets.length-1];
    /* first visit, or yesterday's set already finished → a fresh 10 for today */
    if(!last||(marked(last)===last.items.length&&last.d!==today()))await newSet(key);
    idx=t.sets.length-1;
  }
  const s=t.sets[idx];s.mixed=key==='mix'||key==='mixb';
  drawRail(key);
  const items=await Promise.all(s.items.map(item));
  const complete=marked(s)===s.items.length;
  const head='<div class="chead"><div><h2>'+esc(name(key))+'</h2><div class="en">সেট '+bn(idx+1)+' · '+bn(s.d.split('-').reverse().join('/'))+(ro?' · পুরোনো সেট (শুধু দেখার জন্য)':'')+'</div></div></div>';
  const bar='<div class="shd"><div class="pg"><i style="width:'+(marked(s)*10)+'%"></i></div><span class="tx">'+bn(marked(s))+'/'+bn(s.items.length)+' চিহ্নিত · সঠিক '+bn(score(s))+'</span></div>';
  const done=complete&&!ro?'<div class="fin" id="done"><div class="sc">'+bn(score(s))+'/'+bn(s.items.length)+'</div><p>'+(score(s)>=8?'চমৎকার! এভাবেই চালিয়ে যান।':score(s)>=5?'ভালো হয়েছে। ভুলগুলোর সমাধান আরেকবার দেখে নিন।':'সমাধানগুলো মন দিয়ে দেখুন, তারপর নতুন সেট ধরুন।')+'</p><div class="row"><button class="btn big" id="more">নতুন ১০টি অঙ্ক</button>'+(score(s)<s.items.length?'<button class="btn" id="wrong">শুধু ভুলগুলো দেখুন</button>':'')+'</div></div>':'';
  const cards=(await Promise.all(items.map((it,i)=>it?qCard(it,i,s,ro):''))).join('');
  const hist=t.sets.length>1?'<div class="hist"><h3>আগের সেটগুলো</h3>'+t.sets.map((x,j)=>j===idx?'':'<a href="#h-'+key+'-'+j+'"><b>সেট '+bn(j+1)+'</b>'+bn(x.d.split('-').reverse().join('/'))+'<span>'+(marked(x)===x.items.length?'সঠিক '+bn(score(x))+'/'+bn(x.items.length):'অসম্পূর্ণ')+'</span></a>').reverse().join('')+'</div>':'';
  main.innerHTML=head+(ro?'':bar)+(complete&&!ro?done:'')+cards+(complete&&!ro?'':'')+hist;
  main.querySelectorAll('.q').forEach(q=>{
    const k=q.dataset.k;
    q.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
      if(a==='ans'||a==='sol'){const r=q.querySelector('[data-r="'+a+'"]'),open=r.hidden;r.hidden=!open;b.setAttribute('aria-expanded',open);
        if(open&&!ro){s.op[k]=Math.max(s.op[k]||0,a==='ans'?1:2);save()}}
      if((a==='ok'||a==='no')&&!ro){const was=marked(s)===s.items.length;s.mk[k]=a==='ok'?1:0;
        if(!was&&marked(s)===s.items.length){if(!S.days.includes(today()))S.days.push(today());save();setView(key,idx).then(()=>{const d=document.getElementById('done');d&&d.scrollIntoView({behavior:'smooth',block:'start'})});return}
        save();q.className='q '+(a==='ok'?'ok':'no');q.querySelectorAll('.mkq .btn').forEach(x=>x.classList.toggle('on',x.dataset.a===a));
        const pg=main.querySelector('.shd');pg.querySelector('i').style.width=(marked(s)*10)+'%';pg.querySelector('.tx').textContent=bn(marked(s))+'/'+bn(s.items.length)+' চিহ্নিত · সঠিক '+bn(score(s));
        const nx=[...main.querySelectorAll('.q')].find(x=>!(x.dataset.k in s.mk));nx&&nx.scrollIntoView({behavior:'smooth',block:'start'});}
    });
  });
  const more=document.getElementById('more');more&&more.addEventListener('click',async()=>{await newSet(key);setView(key,T(key).sets.length-1);window.scrollTo(0,0)});
  const wr=document.getElementById('wrong');wr&&wr.addEventListener('click',()=>{main.querySelectorAll('.q').forEach(q=>{q.hidden=s.mk[q.dataset.k]===1});wr.remove()});
  if(!complete||ro)window.scrollTo(0,0);
}
function go(h){
  if(!h||h==='home')return home();
  let m=h.match(/^t-(mixb|mix|ch\d+)$/);if(m)return setView(m[1]);
  m=h.match(/^h-(mixb|mix|ch\d+)-(\d+)$/);if(m){const t=S.t[m[1]];if(t&&t.sets[+m[2]])return setView(m[1],+m[2],true)}
  home();
}
load(B+'index.json').then(d=>{IDX=d;addEventListener('hashchange',()=>go(location.hash.slice(1)));go(location.hash.slice(1))})
 .catch(()=>{main.innerHTML='<p class="empty">বিষয়বস্তু লোড করা যায়নি। সাইটটি একটি ওয়েব সার্ভার থেকে খুলুন।</p>'});
}
