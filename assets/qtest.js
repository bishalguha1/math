/* দৈনিক টেস্ট (বাংলাদেশ ও আন্তর্জাতিক বিষয়াবলি): 20 MCQ per set, by chapter, by topic, or mixed.
   Data: content/<sub>/test/index.json + one file per chapter. Every item was asked in a real exam: BCS preliminary (b:1) or another job/admission exam (b:0).
   A set never repeats a question; across sets nothing repeats until the pool is used up, then a new round starts with wrong ones first.
   BCS questions (b:1) are always drawn before questions from other exams. Progress is kept in localStorage. */
{
const {bn,esc,M,load}=window.SITE;
const SUB=document.documentElement.dataset.qsub,TITLE=document.documentElement.dataset.qtitle;
const B='content/'+SUB+'/test/',KEY='qtest-'+SUB+'-v1',N=20,L='কখগঘ';
const main=document.getElementById('main'),rail=document.getElementById('rail');
let IDX=null;const CH={};
let S;try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
if(!S||typeof S!=='object')S={seed:Math.floor(Math.random()*1e9),t:{},days:[],rd:{},w:{}};
S.rd=S.rd||{};S.w=S.w||{};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const T=k=>S.t[k]||(S.t[k]={sets:[],used:[]});
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffled(arr,seed){const a=arr.slice(),r=rng(seed);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const hash=s=>{let h=0;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
async function chData(cid){
  if(CH[cid])return CH[cid];
  const m=IDX.chapters.find(c=>c.id===cid);
  CH[cid]=m?await load(B+m.file).catch(()=>({items:[]})):{items:[]};
  return CH[cid];
}
const chOfTopic=k=>IDX.chapters.find(c=>c.topics.some(t=>t.k===k));
const topicName=k=>{for(const c of IDX.chapters)for(const t of c.topics)if(t.k===k)return t.t;return ''};
/* the pool of items for a key: mix = all chapters, c-<id> = one chapter, t-<k> = one topic */
async function pool(key){
  if(key==='mix'){const all=await Promise.all(IDX.chapters.map(c=>chData(c.id)));return all.flatMap(d=>d.items)}
  if(key.startsWith('c-'))return (await chData(key.slice(2))).items;
  const k=key.slice(2),c=chOfTopic(k);return c?(await chData(c.id)).items.filter(x=>x.tp===k):[];
}
const itemById=async id=>{for(const c of IDX.chapters){const d=await chData(c.id);const it=d.items.find(x=>x.id===id);if(it)return it}return null};
const seenAll=()=>{const u=new Set();Object.values(S.t).forEach(t=>t.used.forEach(i=>u.add(i)));return u};
const rdOf=key=>S.rd[key]||0;
async function newSet(key){
  const t=T(key),items=await pool(key),r=rdOf(key);
  let seen=key==='mix'?seenAll():new Set(t.used);
  const order=shuffled(items,S.seed+hash(key)+r*7919+t.sets.length*131);
  const bcs=x=>x.b?0:1;
  let fresh=order.filter(x=>!seen.has(x.id)).sort((a,b)=>bcs(a)-bcs(b));
  let ids=fresh.slice(0,N).map(x=>x.id);
  if(ids.length<Math.min(N,items.length)){
    /* pool used up: new round, wrong answers first, still no repeat inside this set */
    S.rd[key]=r+1;t.used=t.used.filter(i=>ids.includes(i));
    const wr=x=>S.w[x.id]===0?0:1;
    const rest=shuffled(items,S.seed+hash(key)+(r+1)*104729).filter(x=>!ids.includes(x.id)).sort((a,b)=>wr(a)-wr(b)||bcs(a)-bcs(b));
    ids=ids.concat(rest.slice(0,Math.min(N,items.length)-ids.length).map(x=>x.id));
  }
  ids.forEach(i=>t.used.push(i));
  t.sets.push({d:today(),items:ids,pick:{}});save();
}
const picked=s=>Object.keys(s.pick).length;
const right=(s,its)=>its.filter(it=>it&&s.pick[it.id]===it.a).length;
function streak(){const ds=new Set(S.days);let n=0;const d=new Date();if(!ds.has(today()))d.setDate(d.getDate()-1);
  while(true){const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(ds.has(k)){n++;d.setDate(d.getDate()-1)}else break}return n}
const name=k=>k==='mix'?'মিশ্র টেস্ট (সব অধ্যায়)':k.startsWith('c-')?IDX.chapters.find(c=>c.id===k.slice(2)).t:topicName(k.slice(2));
const done=k=>{const t=S.t[k];return t?t.sets.filter(s=>picked(s)===s.items.length).length:0};

function drawRail(cur){
  const curCh=cur&&cur.startsWith('t-')?(chOfTopic(cur.slice(2))||{}).id:cur&&cur.startsWith('c-')?cur.slice(2):null;
  const row=(k,no,t,cls)=>{const n=done(k);return '<a href="#'+k+'" class="'+(cls||'')+(cur===k?' on':'')+'"><span class="no">'+no+'</span><span class="nm">'+esc(t)+'</span><span class="pc'+(n?' done':'')+'">'+(n?bn(n)+' সেট':'')+'</span></a>'};
  rail.innerHTML='<a href="#home" class="'+(cur==='home'?'on':'')+'"><span class="no">⌂</span><span class="nm">টেস্টের সূচি</span></a>'+row('mix','✦','মিশ্র টেস্ট')+
   '<h4>অধ্যায়</h4>'+IDX.chapters.map(c=>row('c-'+c.id,bn(c.no),c.t)+(c.id===curCh?c.topics.filter(t=>t.count).map(t=>row('t-'+t.k,'•',t.t,'sub')).join(''):'')).join('');
  const a=rail.querySelector('.on');a&&a.scrollIntoView({block:'nearest',inline:'nearest'});
}
function home(){
  drawRail('home');
  const all=Object.values(S.t).flatMap(t=>t.sets),fin=all.filter(s=>picked(s)===s.items.length),ans=all.reduce((a,s)=>a+picked(s),0);
  const ok=Object.values(S.w).filter(v=>v===1).length,tried=Object.keys(S.w).length;
  const tot=IDX.chapters.reduce((a,c)=>a+c.count,0);
  main.innerHTML='<div class="chead"><div><h2>'+esc(TITLE)+' — দৈনিক টেস্ট</h2><div class="en">'+bn(IDX.chapters.length)+'টি অধ্যায় · '+bn(IDX.chapters.reduce((a,c)=>a+c.topics.filter(t=>t.count).length,0))+'টি টপিক · পরীক্ষায় আসা '+bn(tot)+'টি প্রশ্ন (বিসিএস প্রিলিমিনারির '+bn(IDX.chapters.reduce((a,c)=>a+(c.bcs||0),0))+'টি)</div></div></div>'+
   '<div class="stats"><div class="stat"><b>'+bn(streak())+'</b><span>দিনের ধারাবাহিকতা</span></div><div class="stat"><b>'+bn(fin.length)+'</b><span>সেট সম্পন্ন</span></div><div class="stat"><b>'+bn(tried)+'</b><span>আলাদা প্রশ্নের উত্তর দিয়েছেন</span></div><div class="stat"><b>'+(tried?bn(Math.round(ok*100/tried))+'%':'—')+'</b><span>সঠিকের হার</span></div></div>'+
   '<a class="mix" href="#mix"><div><h3>আজকের মিশ্র টেস্ট</h3><p>সব অধ্যায় থেকে এলোমেলো '+bn(N)+'টি প্রশ্ন, প্রতিদিনের অনুশীলনের জন্য।</p></div><span class="go">শুরু করুন →</span></a>'+
   '<p class="lead">অথবা অধ্যায় বা টপিক বেছে নিন। প্রতিটি সেটে '+bn(N)+'টি বহুনির্বাচনী প্রশ্ন; অপশনে ক্লিক করলেই সঠিক উত্তর আর পরীক্ষার নাম দেখাবে। একই সেটে কোনো প্রশ্ন দুবার আসবে না, আর সব প্রশ্ন শেষ না হওয়া পর্যন্ত আগের প্রশ্ন ফিরে আসবে না। পরের রাউন্ডে আগে ভুল করা প্রশ্নগুলো আগে আসবে।</p>'+
   '<div class="tcs">'+IDX.chapters.map(c=>{const t=S.t['c-'+c.id],u=t?new Set(t.used).size:0;
     return '<div class="tc"><a class="tl" href="#c-'+c.id+'"><div class="n">'+bn(c.no)+'</div><h3>'+esc(c.t)+'</h3><div class="m">'+bn(c.count)+'টি প্রশ্ন'+(u?' · দেখা '+bn(Math.min(u,c.count)):'')+'</div></a><div class="tps">'+c.topics.filter(x=>x.count).map(x=>'<a href="#t-'+x.k+'">'+esc(x.t)+' <span>'+bn(x.count)+'</span></a>').join('')+'</div></div>'}).join('')+'</div>'+
   '<p class="note" style="margin-top:18px">অগ্রগতি এই ব্রাউজারেই সংরক্ষিত থাকে। যেসব প্রশ্নের উত্তর সময়ের সঙ্গে বদলায়, সেগুলোর ব্যাখ্যায় বর্তমান তথ্য দেওয়া আছে।</p>';
  window.scrollTo(0,0);
}
function card(it,i,s,ro){
  const k=it.id,p=s.pick[k],ans=p!==undefined;
  const opts=shuffled([it.a].concat(it.d),hash(k)+S.seed);
  const li=opts.map((o,j)=>{let c='';if(ans){if(o===it.a)c=' class="ok"';else if(o===p)c=' class="no"'}
    return '<li><button'+c+' data-o="'+esc(o)+'"'+(ans||ro?' disabled':'')+'><b>'+L[j]+'</b> '+M(o)+'</button></li>'}).join('');
  const st=ans?(p===it.a?' ok':' no'):'';
  return '<article class="q mc'+st+'" id="q-'+i+'" data-k="'+esc(k)+'"><div class="qh"><span class="qn">'+bn(i+1)+'</span><div class="qt">'+M(it.q)+'</div></div><ol class="mcq">'+li+'</ol>'+
   '<div class="rev"'+(ans?'':' hidden')+'><span class="chip src">'+esc(it.src)+'</span>'+(s.mixed?'<span class="chip ch">'+esc(topicName(it.tp))+'</span>':'')+(it.n?'<p class="why">'+M(it.n)+'</p>':'')+'</div></article>';
}
async function setView(key,idx,ro){
  const t=T(key);
  if(idx==null){
    const last=t.sets[t.sets.length-1];
    if(!last||(picked(last)===last.items.length&&last.d!==today()))await newSet(key);
    idx=t.sets.length-1;
  }
  const s=t.sets[idx];s.mixed=key!=='c'&&!key.startsWith('t-');
  drawRail(key);
  const its=await Promise.all(s.items.map(itemById));
  const tot=s.items.length,complete=picked(s)===tot,sc=right(s,its);
  const sub=key.startsWith('c-')?'<div class="tps big">'+IDX.chapters.find(c=>c.id===key.slice(2)).topics.filter(x=>x.count).map(x=>'<a href="#t-'+x.k+'">'+esc(x.t)+' <span>'+bn(x.count)+'</span></a>').join('')+'</div>':
    key.startsWith('t-')?'<p class="sw"><a href="#c-'+chOfTopic(key.slice(2)).id+'">← '+esc(chOfTopic(key.slice(2)).t)+' (পুরো অধ্যায়)</a></p>':'';
  const head='<div class="chead"><div><h2>'+esc(name(key))+'</h2><div class="en">সেট '+bn(idx+1)+' · '+bn(s.d.split('-').reverse().join('/'))+' · '+bn(tot)+'টি প্রশ্ন'+(ro?' · পুরোনো সেট':'')+'</div></div></div>'+sub;
  const bar='<div class="shd"><div class="pg"><i style="width:'+(picked(s)*100/tot)+'%"></i></div><span class="tx">'+bn(picked(s))+'/'+bn(tot)+' উত্তর · সঠিক '+bn(sc)+'</span></div>';
  const fin=complete&&!ro?'<div class="fin" id="done"><div class="sc">'+bn(sc)+'/'+bn(tot)+'</div><p>'+(sc>=tot*0.8?'চমৎকার! এভাবেই চালিয়ে যান।':sc>=tot*0.5?'ভালো হয়েছে। ভুলগুলোর ব্যাখ্যা আরেকবার দেখে নিন।':'ভুলগুলো মন দিয়ে পড়ুন, তারপর নতুন সেট ধরুন।')+'</p><div class="row"><button class="btn big" id="more">নতুন '+bn(N)+'টি প্রশ্ন</button>'+(sc<tot?'<button class="btn" id="wrong">শুধু ভুলগুলো দেখুন</button>':'')+'</div></div>':'';
  const hist=t.sets.length>1?'<div class="hist"><h3>আগের সেটগুলো</h3>'+t.sets.map((x,j)=>j===idx?'':'<a href="#h-'+key+'~'+j+'"><b>সেট '+bn(j+1)+'</b>'+bn(x.d.split('-').reverse().join('/'))+'<span>'+(picked(x)===x.items.length?'উত্তর দেওয়া '+bn(x.items.length):'অসম্পূর্ণ')+'</span></a>').reverse().join('')+'</div>':'';
  main.innerHTML=head+(ro?'':bar)+fin+its.map((it,i)=>it?card(it,i,s,ro):'').join('')+hist;
  main.querySelectorAll('.q').forEach(q=>q.addEventListener('click',e=>{
    const b=e.target.closest('button[data-o]');if(!b||ro)return;const k=q.dataset.k,it=its.find(x=>x&&x.id===k);if(!it||k in s.pick)return;
    const o=b.dataset.o;s.pick[k]=o;S.w[k]=o===it.a?1:0;
    q.classList.add(o===it.a?'ok':'no');q.querySelectorAll('button[data-o]').forEach(x=>{x.disabled=true;if(x.dataset.o===it.a)x.classList.add('ok');else if(x===b)x.classList.add('no')});
    q.querySelector('.rev').hidden=false;
    if(picked(s)===tot){if(!S.days.includes(today()))S.days.push(today());save();setView(key,idx).then(()=>{const d=document.getElementById('done');d&&d.scrollIntoView({behavior:'smooth',block:'start'})});return}
    save();const sc2=right(s,its),pg=main.querySelector('.shd');pg.querySelector('i').style.width=(picked(s)*100/tot)+'%';pg.querySelector('.tx').textContent=bn(picked(s))+'/'+bn(tot)+' উত্তর · সঠিক '+bn(sc2);
  }));
  const more=document.getElementById('more');more&&more.addEventListener('click',async()=>{await newSet(key);setView(key,T(key).sets.length-1);window.scrollTo(0,0)});
  const wr=document.getElementById('wrong');wr&&wr.addEventListener('click',()=>{main.querySelectorAll('.q').forEach(q=>{q.hidden=q.classList.contains('ok')});wr.remove()});
  if(!complete||ro)window.scrollTo(0,0);
}
function go(h){
  if(!h||h==='home')return home();
  if(h==='mix'||/^c-\w+$/.test(h)&&IDX.chapters.some(c=>'c-'+c.id===h)||/^t-\w+$/.test(h)&&chOfTopic(h.slice(2)))return setView(h);
  const m=h.match(/^h-(.+)~(\d+)$/);if(m){const t=S.t[m[1]];if(t&&t.sets[+m[2]])return setView(m[1],+m[2],true)}
  home();
}
load(B+'index.json').then(d=>{IDX=d;addEventListener('hashchange',()=>go(location.hash.slice(1)));go(location.hash.slice(1))})
 .catch(()=>{main.innerHTML='<p class="empty">বিষয়বস্তু লোড করা যায়নি। সাইটটি একটি ওয়েব সার্ভার থেকে খুলুন।</p>'});
}
