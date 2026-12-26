/* English vocabulary: decks (words, idioms, phrase decks), flashcards, spaced review, quiz. Content: content/english/** */
{
const {bn,esc,load}=window.SITE;
const B='content/english/';
const KEY='eng-v1';
const main=document.getElementById('main'),rail=document.getElementById('rail'),qin=document.getElementById('q');
let IDX=null;const D={};               // deck id -> items
const ALL={};                          // item id -> {it,deck}
let S={c:{},nd:12,days:{},seen:{},my:{},ms:{},mq:{n:10,t:['mean','bn','syn','ant','rev','fill'],d:'',weak:0}};    // c: srs cards {d:due day,i:interval,e:ease,r:reps,l:lapses}
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const PARTS=['up','down','out','off','in','into','on','upon','over','away','back','through','after','for','with','at','by','about','across','to','from','of'];
const view={deck:null,f:'all',part:'',mode:'list',lim:60,fi:0,flip:false};

/* ---------- pronunciation (browser text-to-speech, no audio files) ---------- */
const TTS='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
let VOICE=null;
function pickVoice(){
  if(!TTS)return;const vs=speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang));
  const score=v=>(/en[-_]US/i.test(v.lang)?4:/en[-_]GB/i.test(v.lang)?3:1)+(/natural|neural|online|google|samantha|aria|jenny|guy|libby|sonia/i.test(v.name)?5:0)+(v.localService===false?1:0);
  VOICE=vs.sort((x,y)=>score(y)-score(x))[0]||null;
}
if(TTS){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
let lastSay='',lastT=0;
function say(w,el){
  if(!TTS)return;
  const now=Date.now(),slow=w===lastSay&&now-lastT<4000;lastSay=w;lastT=now;   // tap again within a few seconds = slower
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(w.replace(/\(.*?\)/g,'').replace(/[‘’]/g,"'"));
  if(VOICE){u.voice=VOICE;u.lang=VOICE.lang}else u.lang='en-US';
  u.rate=slow?.55:.9;
  if(el){el.classList.add('saying');u.onend=u.onerror=()=>el.classList.remove('saying');setTimeout(()=>el.classList.remove('saying'),4000)}
  speechSynthesis.speak(u);
}
const SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a4.5 4.5 0 0 1 0 7M18.5 6a8 8 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const spk=w=>TTS?'<button class="spk" data-say="'+esc(w)+'" title="উচ্চারণ শুনুন (আবার চাপলে ধীরে)" aria-label="'+esc(w)+' — উচ্চারণ শুনুন">'+SPK+'</button>':'';

/* ---------- helpers ---------- */
function en(s){return '<span lang="en">'+esc(s)+'</span>'}
function hlz(it){                     // highlight using the cloze: word before the blank + answer
  if(!it.cz||!it.ex)return null;
  const [a]=it.cz.split('___');const lw=(a.trim().split(/\s+/).pop()||'');
  const tgt=(lw?lw+' ':'')+it.ca;const i=it.ex.indexOf(tgt);
  if(i<0)return null;
  return esc(it.ex.slice(0,i))+'<mark>'+esc(tgt)+'</mark>'+esc(it.ex.slice(i+tgt.length));
}
function hl(ex,w){                     // highlight the headword (any inflection of its first word) in the example
  let h=esc(ex);const words=w.toLowerCase().replace(/[()]/g,'').split(/\s+/).filter(x=>x.length>1&&!/^(sb|sth|one's|someone)$/.test(x));
  if(!words.length)return h;
  const stem=words[0].slice(0,Math.max(3,Math.min(words[0].length-1,6)));
  const re=new RegExp('\\b('+stem.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[\\w\'-]*'+(words.length>1?'(?:\\s+[\\w\'-]+){0,'+(words.length+1)+'}?\\s+'+words[words.length-1].replace(/[.*+?^${}()|[\]\\]/g,'\\$&'):'')+')\\b','i');
  return h.replace(re,'<mark>$1</mark>');
}
const tagsH=it=>it.t&&it.t.length?'<div class="tags">'+it.t.map(x=>'<span class="tg">'+esc(bn(x))+'</span>').join('')+'</div>':'';
const inSRS=id=>!!S.c[id];
const due=()=>{const t=today();return Object.keys(S.c).filter(id=>S.c[id].d<=t&&ALL[id])};
function deckMeta(id){return IDX.decks.find(d=>d.id===id)}
async function ensure(id){
  if(D[id])return D[id];
  const m=deckMeta(id);const d=await load(B+m.file);
  D[id]=d.items;d.items.forEach(it=>ALL[it.id]={it,deck:id});return D[id];
}
async function ensureAll(){await Promise.all(IDX.decks.map(d=>ensure(d.id)))}
function learned(id){return (D[id]||[]).filter(it=>S.c[it.id]&&S.c[it.id].r>=2).length}

/* ---------- rail ---------- */
function drawRail(cur){
  const a=(h,no,nm,pc)=>'<a href="#'+h+'" class="'+(cur===h?'on':'')+'"><span class="no">'+no+'</span><span class="nm">'+nm+'</span>'+(pc!=null?'<span class="pc">'+pc+'</span>':'')+'</a>';
  const t=today(),nd=due().length+(Object.keys(ALL).length?Math.max(0,S.nd-((S.days[t]&&S.days[t].n)||0)):0);
  let h=a('home','⌂','শুরু')+a('review','↻','প্রতিদিনের রিভিউ',nd?bn(nd)+' বাকি':'')+a('my','✓','আমার কুইজ',Object.keys(ALL).length?bn(myIds().length)+'টি':null)+a('quiz','?','কুইজ (সব শব্দ)');
  let g='';
  IDX.decks.forEach(d=>{
    if(d.g!==g){g=d.g;h+='<h4>'+esc(g)+'</h4>'}
    h+=a('d-'+d.id,d.ic,esc(d.t),bn(d.n));
  });
  h+='<h4>Fill in the Blank</h4>'+a('g-pos','▢','Parts of Speech-এর অবস্থান')+a('g-missing','✎','Missing Word');
  rail.innerHTML=h;
}

/* ---------- home ---------- */
async function home(){
  drawRail('home');
  await ensureAll();drawRail('home');
  const nd=due().length,tot=Object.keys(S.c).length,mature=Object.values(S.c).filter(c=>c.i>=21).length;
  const days=Object.keys(S.days).length;
  main.innerHTML='<div class="chead"><div><h2>English শব্দভান্ডার</h2><div class="en">Synonym · Antonym · Idioms · Phrases</div></div></div>'+
   '<a class="hero" href="#review"><div><h3>আজকের রিভিউ</h3><p>'+(nd?bn(nd)+'টি কার্ড রিভিউর জন্য অপেক্ষা করছে':'আজ রিভিউ বাকি নেই')+' · প্রতিদিন নতুন '+bn(S.nd)+'টি</p></div><span class="go">শুরু করুন →</span></a>'+
   '<div class="stats"><div class="stat"><b>'+bn(tot)+'</b><span>শেখা শুরু করেছেন</span></div><div class="stat"><b>'+bn(mature)+'</b><span>পাকা হয়ে গেছে (২১+ দিন)</span></div><div class="stat"><b>'+bn(days)+'</b><span>দিন রিভিউ করেছেন</span></div><div class="stat"><b>'+bn(Object.values(ALL).filter(x=>(x.it.imp||0)>=2).length)+'</b><span>🔥 গুরুত্বপূর্ণ (পরীক্ষার বিশ্লেষণে)</span></div></div>'+
   '<div class="decks">'+IDX.decks.map(d=>{const n=D[d.id].length,l=learned(d.id);return '<a class="dk" href="#d-'+d.id+'"><div class="k">'+esc(d.g)+'</div><h3>'+esc(d.t)+'</h3><div class="m">'+bn(n)+'টি · '+esc(d.k)+'</div><div class="bar2"><i style="width:'+(n?Math.round(l*100/n):0)+'%"></i></div></a>'}).join('')+'</div>'+
   '<div class="how"><h3>কীভাবে পড়বেন</h3><ol>'+
   '<li><b>একটি শব্দ একবারে</b> — Synonym ও Antonym আলাদা তালিকায় মুখস্থ করবেন না। প্রতিটি শব্দের কার্ডেই তার বাংলা অর্থ, বাক্য, সমার্থক (≈) ও বিপরীত (≠) একসাথে আছে।</li>'+
   '<li><b>নতুন শব্দ মেশানো ক্রমে</b> — একই অর্থের অনেক নতুন শব্দ একদিনে শিখলে গুলিয়ে যায়। রিভিউ তাই প্রতিদিন বিভিন্ন পরিবারের '+bn(S.nd)+'টি নতুন শব্দ দেয়।</li>'+
   '<li><b>দেখে নয়, মনে করে</b> — রিভিউতে আগে বাংলা অর্থ আর ফাঁকা বাক্য দেখাবে; ইংরেজি শব্দটা নিজে মনে করুন, তারপর মিলিয়ে নিন।</li>'+
   '<li><b>ফিরে ফিরে দেখা</b> — যেটা পারলেন সেটা ১, ৩, ৮, ২০… দিন পর আবার আসবে; ভুল করলে আবার শুরু থেকে।</li>'+
   '<li><b>পরীক্ষার মতো যাচাই</b> — কুইজে Synonym/Antonym-এর ফাঁদ (সমার্থক শব্দকে বিপরীত হিসেবে দেওয়া) সহ MCQ।</li></ol></div>';
  window.scrollTo(0,0);
}

/* ---------- deck ---------- */
function filtered(id){
  let a=D[id];const q=(qin.value||'').trim().toLowerCase();
  if(q)a=a.filter(it=>[it.w,it.bn,it.df,it.def,(it.syn||[]).map(rw).join(' '),(it.ant||[]).map(rw).join(' ')].join(' ').toLowerCase().includes(q));
  if(view.f==='exam')a=a.filter(it=>it.t&&it.t.length);
  if(view.f==='imp')a=a.filter(it=>(it.imp||0)>=2).sort((x,y)=>(y.imp||0)-(x.imp||0)||x.w.localeCompare(y.w));
  if(view.f==='new')a=a.filter(it=>!inSRS(it.id));
  if(view.f==='lrn')a=a.filter(it=>inSRS(it.id));
  if(view.part)a=a.filter(it=>(it.w||'').toLowerCase().split(/\s+/).includes(view.part));
  return a;
}
function cardH(it,d){
  const s=S.c[it.id];
  const head=d==='oneword'
    ? '<div class="def" lang="en">'+esc(it.df)+'</div><div class="hd"><h3>'+esc(it.w)+'</h3>'+spk(it.w)+(it.p?'<span class="pos">'+esc(it.p)+'</span>':'')+IMP[it.imp||0]+'<span class="btns">'+myB(it)+addB(it)+'</span></div>'
    : '<div class="hd"><h3>'+esc(it.w)+'</h3>'+spk(it.w)+(it.p?'<span class="pos">'+esc(it.p)+'</span>':'')+IMP[it.imp||0]+'<span class="btns">'+myB(it)+addB(it)+'</span></div>';
  return '<article class="wc'+(s?' lrn':'')+'" id="c-'+esc(it.id)+'">'+head+
   (it.lit?'<div class="def">আক্ষরিক: <span lang="en">'+esc(it.lit)+'</span></div>':'')+
   '<div class="bn">'+esc(it.bn)+'</div>'+
   (it.def&&d!=='oneword'?'<div class="def"><b class="lb">English meaning:</b> <span lang="en">'+esc(it.def)+'</span></div>':'')+
   (it.ex?'<p class="ex" lang="en">'+(hlz(it)||hl(it.ex,it.w))+'</p>':'')+(it.exbn?'<p class="exbn">'+esc(it.exbn)+'</p>':'')+
   relH(it.syn,'s','≈ Synonym')+relH(it.ant,'a','≠ Antonym')+
   (it.tip?'<div class="tip"><b>🧠 মনে রাখার কৌশল</b> '+esc(it.tip)+'</div>':'')+
   (it.or?'<div class="or">💡 '+esc(it.or)+'</div>':'')+
   (it.note?'<div class="nt">⚠ '+esc(it.note)+'</div>':'')+tagsH(it)+dtBox(it,d)+'</article>';
}
const rw=x=>Array.isArray(x)?x[0]:x;
function relH(a,c,lbl){
  if(!a||!a.length)return '';
  return '<div class="rel '+c+'"><b>'+lbl+'</b>'+a.map(x=>{const w=rw(x),b=Array.isArray(x)?x[1]:'';return '<span class="w'+(TTS?' say':'')+'"'+(TTS?' data-say="'+esc(w)+'" title="উচ্চারণ শুনুন"':'')+'><span class="wt"><span lang="en">'+esc(w)+'</span>'+(TTS?'<i class="si">'+SPK+'</i>':'')+'</span>'+(b?'<small>'+esc(b)+'</small>':'')+'</span>'}).join('')+'</div>';
}
const IMP=['','<span class="imp i1" title="পরীক্ষায় এসেছে">✓ এসেছে</span>','<span class="imp i2" title="একাধিকবার বা সাম্প্রতিক পরীক্ষায় এসেছে">★ গুরুত্বপূর্ণ</span>','<span class="imp i3" title="বারবার, বিসিএসে বা ২০২১-এর পরের পরীক্ষায় এসেছে">🔥 সবচেয়ে গুরুত্বপূর্ণ</span>'];
function addB(it){return inSRS(it.id)?'<button class="add in" data-add="'+esc(it.id)+'" title="রিভিউ থেকে সরান">✓ রিভিউতে আছে</button>':'<button class="add" data-add="'+esc(it.id)+'">＋ রিভিউতে যোগ</button>'}
async function deck(id){
  const m=deckMeta(id);if(!m)return home();
  if(view.deck!==id){view.deck=id;view.f='all';view.part='';view.lim=60;view.fi=0;view.flip=false}
  drawRail('d-'+id);
  await ensure(id);
  const a=filtered(id);
  const chips=[['all','সব'],['imp','🔥 গুরুত্বপূর্ণ'],['exam','পরীক্ষায় এসেছে'],['new','এখনও শুরু করিনি'],['lrn','রিভিউতে আছে']];
  let h='<div class="chead"><div><h2>'+esc(m.t)+'</h2><div class="en">'+esc(m.k)+'</div></div></div>'+(m.intro?'<p class="lead">'+esc(m.intro)+'</p>':'')+
   '<div class="tb">'+chips.map(c=>'<button class="chip'+(view.f===c[0]?' on':'')+'" data-f="'+c[0]+'">'+c[1]+'</button>').join('')+
   '<span class="sp"></span><span class="cnt">'+bn(a.length)+'টি</span>'+
   '<button class="chip'+(view.mode==='list'?' on':'')+'" data-mode="list">তালিকা</button><button class="chip'+(view.mode==='fc'?' on':'')+'" data-mode="fc">ফ্ল্যাশকার্ড</button>'+
   '<a class="chip" href="#my" style="text-decoration:none">আমার কুইজ</a></div>';
  if(id==='gv'){
    const used=PARTS.filter(p=>D.gv.some(it=>it.w.toLowerCase().split(/\s+/).includes(p)));
    h+='<div class="tb" style="position:static;padding-top:0"><span style="font-size:14px;color:var(--soft)">Particle:</span><button class="chip'+(view.part?'':' on')+'" data-part="">সব</button>'+used.map(p=>'<button class="chip'+(view.part===p?' on':'')+'" data-part="'+p+'" lang="en">'+p+'</button>').join('')+'</div>';
  }
  if(!a.length)h+='<p class="empty">কিছু পাওয়া যায়নি।</p>';
  else if(view.mode==='fc')h+=fcH(a,id);
  else{
    const shown=a.slice(0,view.lim);
    h+='<div class="bulk">'+bulkH(shown)+'</div>';
    h+='<div class="cards">'+shown.map(it=>cardH(it,id)).join('')+'</div>';
    if(a.length>view.lim)h+='<button class="btn more" data-more="1">আরও দেখুন ('+bn(a.length-view.lim)+'টি)</button>';
    h+='<p class="note" style="margin-top:16px">আগে থেকে জানা শব্দ রিভিউতে যোগ করার দরকার নেই — যেগুলো নতুন বা গুলিয়ে যায়, সেগুলোই „＋ রিভিউতে যোগ“ করুন। রিভিউ পাতাতেও প্রতিদিন নিজে থেকে নতুন শব্দ আসবে।</p>';
  }
  main.innerHTML=h+myBar();
}
function bulkH(shown){return shown.some(it=>!inMy(it.id))?'<button class="chip" data-myall="1">＋ দেখানো '+bn(shown.length)+'টির সবগুলো কুইজে যোগ করুন</button>':'<button class="chip" data-myall="0">দেখানো '+bn(shown.length)+'টি কুইজ থেকে সরান</button>'}
function myBar(){const n=Object.keys(S.my).length;return n?'<a class="mybar" href="#my"><span>আমার কুইজে <b>'+bn(n)+'</b>টি শব্দ</span><span class="go">কুইজ দিন →</span></a>':''}
function fcH(a,id){
  if(view.fi>=a.length)view.fi=0;
  const it=a[view.fi];
  const front=id==='oneword'?'<div class="cloze" lang="en">'+esc(it.df)+'</div><div class="hint">এক কথায় কী?</div>':'<div class="big">'+esc(it.w)+spk(it.w)+'</div><div class="hint">অর্থ মনে করুন, তারপর কার্ডে চাপুন</div>';
  return '<div class="fcw"><div class="prog">'+bn(view.fi+1)+' / '+bn(a.length)+'</div><div class="fc" data-flip="1">'+front+
   (view.flip?'<div class="back">'+cardH(it,id).replace('<article class="wc','<div class="wc" style="border:0;padding:0"').replace(/<\/article>$/,'</div>')+'</div>':'')+
   '</div><div class="fcn"><button class="btn" data-fc="-1">← আগের</button><button class="btn pri" data-flip="1">'+(view.flip?'লুকান':'উত্তর দেখুন')+'</button><button class="btn" data-fc="1">পরের →</button><button class="btn" data-fc="r">এলোমেলো</button><button class="btn'+(inMy(it.id)?' pri':'')+'" data-my="'+esc(it.id)+'">'+(inMy(it.id)?'✓ কুইজে আছে':'＋ কুইজে যোগ')+'</button></div></div>';
}

/* ---------- spaced review ---------- */
let RV=null;   // {q:[ids], cur, flip, newIds:Set}
function pickNew(n){
  // new items: prefer exam-tagged, spread across decks/families, random order
  const pool=Object.values(ALL).filter(x=>!S.c[x.it.id]);
  const by=k=>shuffle(pool.filter(x=>(x.it.imp||0)===k));
  const exam=by(3).concat(by(2),by(1)),rest=by(0);
  const out=[],usedW=new Set();
  for(const x of exam.concat(rest)){
    if(out.length>=n)break;
    const fam=[x.it.w].concat((x.it.syn||[]).map(rw)).map(s=>s.toLowerCase());
    if(fam.some(f=>usedW.has(f)))continue;           // no two near-synonyms in one new batch
    fam.forEach(f=>usedW.add(f));out.push(x.it.id);
  }
  return out;
}
async function review(){
  drawRail('review');await ensureAll();
  const t=today();
  if(!RV||RV.day!==t){
    const doneNew=S.days[t]&&S.days[t].n||0;
    const fresh=pickNew(Math.max(0,S.nd-doneNew));
    RV={day:t,q:shuffle(due()).concat(fresh),newIds:new Set(fresh),flip:false,done:0};
  }
  drawReview();
}
function cloze(it){
  if(it.cz)return esc(it.cz).replace('___','<u></u>');
  if(!it.ex)return '';
  const m=hl(it.ex,it.w);return m.includes('<mark>')?m.replace(/<mark>.*?<\/mark>/,'<u></u>'):'';
}
function ivl(c,g){                                    // next interval in days for grade g (0 again,1 hard,2 good,3 easy)
  if(g===0)return 0;
  if(!c||!c.r)return g===1?1:g===2?1:3;
  if(c.r===1)return g===1?2:g===2?3:6;
  return Math.max(1,Math.round(c.i*(g===1?1.2:g===2?c.e:c.e*1.3)));
}
function drawReview(){
  const nd=RV.q.length;
  if(!nd){
    main.innerHTML='<div class="chead"><div><h2>প্রতিদিনের রিভিউ</h2></div></div><div class="score"><b>✓</b>আজকের রিভিউ শেষ! '+(RV.done?bn(RV.done)+'টি কার্ড দেখেছেন। ':'')+'কাল আবার আসুন।'+
     '<div class="fcn"><a class="btn" href="#quiz">কুইজ দিন</a><button class="btn" data-more-new="1">আরও '+bn(S.nd)+'টি নতুন শিখব</button></div>'+
     '<p class="note" style="margin-top:14px">প্রতিদিন নতুন শব্দ: <select id="nd">'+[5,8,10,12,15,20].map(n=>'<option'+(n===S.nd?' selected':'')+' value="'+n+'">'+bn(n)+'টি</option>').join('')+'</select> (১০–১৫টি সবচেয়ে ভালো কাজ করে)</p></div>';
    drawRail('review');return;
  }
  const id=RV.q[0],x=ALL[id],it=x.it,c=S.c[id],isNew=RV.newIds.has(id);
  const dm=deckMeta(x.deck);
  let front;
  if(x.deck==='oneword')front='<div class="cloze" lang="en">'+esc(it.df)+'</div><div class="hint">'+esc(it.bn)+' — ইংরেজি এক শব্দটি কী?</div>';
  else if(x.deck==='words'){const cz=cloze(it);front='<div class="hint">'+esc(dm.t)+'</div><div style="font-size:22px;font-weight:500">'+esc(it.bn)+'</div>'+(cz?'<div class="cloze" lang="en">'+cz+'</div>':'')+'<div class="hint">ইংরেজি শব্দটি মনে করুন</div>';}
  else front='<div class="hint">'+esc(dm.t)+'</div><div class="big" style="font-size:30px">'+esc(it.w)+spk(it.w)+'</div><div class="hint">বাংলা অর্থ ও ব্যবহার মনে করুন</div>';
  const g=[0,1,2,3].map(k=>{const d=ivl(c,k);return '<button class="g'+k+'" data-g="'+k+'">'+['আবার','কঠিন','পেরেছি','সহজ'][k]+'<small>'+(d?bn(d)+' দিন পর':'আজই আবার')+'</small></button>'}).join('');
  main.innerHTML='<div class="chead"><div><h2>প্রতিদিনের রিভিউ</h2><div class="en">'+bn(nd)+'টি বাকি'+(isNew?' · নতুন শব্দ':'')+'</div></div></div>'+
   '<div class="fcw"><div class="fc" data-rflip="1">'+front+
   (RV.flip?'<div class="back">'+cardH(it,x.deck).replace('<article class="wc','<div class="wc" style="border:0;padding:0"').replace(/<\/article>$/,'</div>')+'</div>':'')+'</div>'+
   (RV.flip?'<div class="grade">'+g+'</div>':'<div class="fcn"><button class="btn pri big" data-rflip="1">উত্তর দেখুন</button></div>')+'</div>';
}
function grade(g){
  const id=RV.q.shift(),t=today();let c=S.c[id];
  const wasNew=!c;
  if(!c)c=S.c[id]={i:0,e:2.5,r:0,l:0,d:t};
  const n=ivl(c,g);
  if(g===0){c.l++;c.r=0;c.i=0;c.e=Math.max(1.3,c.e-0.2);c.d=t;RV.q.splice(Math.min(3,RV.q.length),0,id)}
  else{c.i=n;c.r++;c.d=t+n;c.e=Math.max(1.3,Math.min(3,c.e+(g===1?-0.15:g===3?0.15:0)))}
  const dd=S.days[t]||(S.days[t]={n:0,r:0});dd.r++;if(wasNew)dd.n++;
  RV.newIds.delete(id);RV.flip=false;RV.done++;save();drawReview();
}

/* ---------- quiz ---------- */
let QZ=null;
const TYPES={words:'Synonym / Antonym',idioms:'Idiom-এর অর্থ',gv:'Group Verb',prep:'Appropriate Preposition',foreign:'Foreign Phrase',oneword:'One-word Substitution'};
function mk(deck,it,pool){
  const pick=(arr,n,bad)=>shuffle(arr.filter(v=>v&&!bad.has(v.toLowerCase()))).filter((v,i,a)=>a.findIndex(z=>z.toLowerCase()===v.toLowerCase())===i).slice(0,n);
  if(deck==='words'){
    const others=pool.filter(o=>o.id!==it.id);
    const SY=(it.syn||[]).map(rw),AN=(it.ant||[]).map(rw);
    const meaning=()=>({ty:'Meaning',st:'The word <b lang="en">'+esc(it.w)+'</b> means — ?',a:it.def,o:shuffle([it.def].concat(pick(others.map(o=>o.def),3,new Set([String(it.def).toLowerCase()])))),it});
    if(it.def&&(Math.random()<.3||(!SY.length&&!AN.length)))return meaning();
    const useAnt=AN.length&&(!SY.length||Math.random()<.5);
    const fam=new Set([it.w].concat(SY,AN).map(s=>s.toLowerCase()));
    if(useAnt){
      const ans=shuffle(AN)[0];
      const trap=SY.length?[shuffle(SY)[0]]:[];     // classic trap: a synonym offered as antonym
      const dis=trap.concat(pick(others.flatMap(o=>[o.w].concat((o.syn||[]).map(rw))),3-trap.length,fam));
      return {ty:'Antonym',st:'Antonym of <b lang="en">'+esc(it.w)+'</b> — ?',a:ans,o:shuffle([ans].concat(dis)),it};
    }
    if(!SY.length&&it.def)return meaning();
    const ans=shuffle(SY)[0];
    const dis=pick(others.flatMap(o=>[o.w].concat((o.syn||[]).map(rw))),3,fam);
    if(AN.length&&Math.random()<.5)dis[0]=shuffle(AN)[0];   // trap: antonym offered as synonym
    return {ty:'Synonym',st:'Synonym of <b lang="en">'+esc(it.w)+'</b> — ?',a:ans,o:shuffle([ans].concat(dis.slice(0,3))),it};
  }
  if(deck==='oneword'){
    const dis=pick(pool.filter(o=>o.id!==it.id).map(o=>o.w),3,new Set([it.w.toLowerCase()]));
    return {ty:'One-word',st:'<span lang="en">'+esc(it.df)+'</span>',a:it.w,o:shuffle([it.w].concat(dis)),it};
  }
  if((deck==='gv'||deck==='prep')&&it.cz){
    const fam=new Set([it.ca.toLowerCase()]);
    const dis=pick(PARTS.concat(['in','on','at','with','for','to','of','from']),3,fam);
    return {ty:TYPES[deck],st:'<span lang="en">'+esc(it.cz).replace('___','<b>_____</b>')+'</span>',a:it.ca,o:shuffle([it.ca].concat(dis)),it};
  }
  // idioms, foreign, gv without cloze: meaning in English (exam style)
  const key=it.def?'def':'bn';
  const dis=pick(pool.filter(o=>o.id!==it.id).map(o=>o[key]),3,new Set([String(it[key]).toLowerCase()]));
  return {ty:TYPES[deck],st:'<b lang="en">'+esc(it.w)+'</b> means — ?',a:it[key],o:shuffle([it[key]].concat(dis)),it,bnopt:key==='bn'};
}
async function quiz(sel){
  drawRail('quiz');await ensureAll();
  const decks=sel?[sel]:IDX.decks.map(d=>d.id);
  const qs=[];
  // prefer items already in review (to test them), then exam-tagged, then any
  const per=Math.ceil(10/decks.length);
  decks.forEach(d=>{
    const pool=D[d];
    const pri=shuffle(pool.filter(it=>S.c[it.id])).concat(shuffle(pool.filter(it=>!S.c[it.id]&&it.t&&it.t.length)),shuffle(pool.filter(it=>!S.c[it.id]&&!(it.t&&it.t.length))));
    pri.slice(0,sel?10:per).forEach(it=>qs.push(mk(d,it,pool)));
  });
  QZ={qs:shuffle(qs).slice(0,10),i:0,ok:0,ans:null,sel:sel||''};
  drawQuiz();
}
function drawQuiz(){
  const head='<div class="chead"><div><h2>কুইজ</h2><div class="en">পরীক্ষার ধরনে ১০টি MCQ</div></div></div>'+
   '<p class="note">এখানে পুরো অধ্যায় থেকে প্রশ্ন আসে। শুধু নিজের পড়া শব্দ থেকে চাইলে <a href="#my">আমার কুইজ</a> ব্যবহার করুন।</p><div class="qsel"><a class="chip'+(QZ.sel?'':' on')+'" href="#quiz" style="text-decoration:none">মিশ্র</a>'+IDX.decks.map(d=>'<a class="chip'+(QZ.sel===d.id?' on':'')+'" href="#quiz-'+d.id+'" style="text-decoration:none">'+esc(d.t)+'</a>').join('')+'</div>';
  if(QZ.i>=QZ.qs.length){
    main.innerHTML=head+'<div class="qz"><div class="score"><b>'+bn(QZ.ok)+' / '+bn(QZ.qs.length)+'</b>'+(QZ.ok>=8?'চমৎকার!':QZ.ok>=5?'ভালো — ভুলগুলো রিভিউতে যোগ হয়ে গেছে।':'ভুলগুলো রিভিউতে যোগ হয়ে গেছে — কাল আবার দেখবেন।')+
     '<div class="fcn"><button class="btn pri" data-qagain="1">আবার ১০টি</button><a class="btn" href="#review">রিভিউ</a></div></div></div>';
    return;
  }
  const q=QZ.qs[QZ.i];
  main.innerHTML=head+'<div class="qz"><div class="prog">প্রশ্ন '+bn(QZ.i+1)+' / '+bn(QZ.qs.length)+' · সঠিক '+bn(QZ.ok)+'</div><div class="qq2"><div class="ty">'+esc(q.ty)+'</div><div class="st">'+q.st+'</div><div class="opts">'+
   q.o.map((o,k)=>{let c='';if(QZ.ans!=null){if(o===q.a)c=' ok';else if(k===QZ.ans)c=' no'}return '<button class="opt'+c+'" data-o="'+k+'"'+(QZ.ans!=null?' disabled':'')+(q.bnopt?' style="font-family:inherit"':'')+'>'+esc(o)+'</button>'}).join('')+'</div>'+
   (QZ.ans!=null?'<div class="why"><b lang="en">'+esc(q.it.w)+'</b> — '+esc(q.it.bn)+(q.it.def&&q.ty!=='Meaning'?' · <span lang="en">'+esc(q.it.def)+'</span>':'')+(q.it.ex?'<br><span lang="en">'+esc(q.it.ex)+'</span>':'')+(q.it.tip?'<br>🧠 '+esc(q.it.tip):'')+'</div><div class="fcn"><button class="btn pri" data-qn="1">পরের প্রশ্ন →</button></div>':'')+'</div></div>';
}
function answer(k){
  const q=QZ.qs[QZ.i];QZ.ans=k;
  if(q.o[k]===q.a)QZ.ok++;
  else if(!S.c[q.it.id]){S.c[q.it.id]={i:0,e:2.5,r:0,l:0,d:today()};save()}   // wrong → straight into review
  drawQuiz();
}

/* ---------- বিস্তারিত (A to Z detail for one word) ---------- */
let DIDX={};const DT={},DOPEN=new Set();
const hasDt=it=>!!(DIDX[it.id]);
function dtBox(it,d){
  if(!hasDt(it))return '';
  const det=DT[d]&&DT[d][it.id],open=DOPEN.has(it.id)&&det;
  return '<div class="dtl'+(open?' open':'')+'" id="dt-'+esc(it.id)+'">'+(open?dtH(it,det):'<button class="dbtn" data-dt="'+esc(it.id)+'" data-dk="'+d+'">📖 শব্দটি সম্পর্কে বিস্তারিত দেখুন <span>▾</span></button>')+'</div>';
}
function sp2(en){return TTS?'<button class="spk sm" data-say="'+esc(en)+'" title="বাক্যটি শুনুন">'+SPK+'</button>':''}
function bw(s,w){ // bold the headword (and its forms) inside an example
  const e=esc(s),k=String(w).split(/\s+/)[0].replace(/[^A-Za-z]/g,'').slice(0,5);
  if(k.length<3)return e;
  return e.replace(new RegExp('\\b('+k+'[A-Za-z\'’]*)','i'),'<b>$1</b>');
}
function dtH(it,x){
  const N=['১','২','৩','৪','৫','৬','৭','৮','৯'];let n=0;
  const H=(t,en)=>'<h4><i>'+N[n++]+'</i>'+t+(en?' <small lang="en">'+en+'</small>':'')+'</h4>';
  const tbl=(head,rows)=>'<div class="dscroll"><table class="dtb"><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr>'+r.map((c,j)=>'<td'+(j===0?' lang="en" class="k"':'')+'>'+(j===0&&i===0&&head[0]==='Word'?'<b>'+esc(c)+'</b>':esc(c))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  let h='<div class="dhead"><b lang="en">'+esc(it.w)+'</b>'+(it.p?' <span class="pos">'+esc(it.p)+'</span>':'')+' — বিস্তারিত</div>';
  if(x.core)h+='<section>'+H('মূল ধারণা','Core idea')+'<p class="dcore" lang="en">'+esc(x.core.en)+'</p><p class="dbn">'+esc(x.core.bn)+'</p></section>';
  if(x.ctx)h+='<section>'+H('কোথায় ব্যবহার করবেন','Where to use it')+x.ctx.map((c,i)=>'<div class="dctx"><div class="dct"><span class="dic">'+(c.ic||'•')+'</span><b>'+'ABCDEFGH'[i]+'. <span lang="en">'+esc(c.t)+'</span></b> <small>('+esc(c.tb)+')</small></div><ul>'+c.ex.map(e=>'<li lang="en">'+bw(e,it.w)+sp2(e)+'</li>').join('')+'</ul>'+(c.bn?'<div class="dtr">অর্থ: '+esc(c.bn)+'</div>':'')+'</div>').join('')+'</section>';
  if(x.cmp)h+='<section>'+H('কাছাকাছি শব্দের সাথে পার্থক্য','Similar words compared')+tbl(['Word','মূল ভাব','কোথায় বসে'],x.cmp.rows)+
    (x.cmp.ex?'<ul class="dcmp">'+x.cmp.ex.map(e=>'<li><span lang="en">'+esc(e[0])+'</span> → '+esc(e[1])+'</li>').join('')+'</ul>':'')+(x.cmp.note?'<div class="dnote">👉 '+esc(x.cmp.note)+'</div>':'')+'</section>';
  if(x.pat)h+='<section>'+H('বাক্য গঠন ও ব্যাকরণ','Sentence patterns')+tbl(['Structure','Example'],x.pat.rows)+(x.pat.tip?'<div class="dnote">✍️ '+esc(x.pat.tip)+'</div>':'')+
    (x.pat.forms?'<div class="dforms">'+x.pat.forms.map(f=>'<span><small>'+esc(f[0])+'</small><b lang="en">'+esc(f[1])+'</b></span>').join('')+'</div>':'')+'</section>';
  if(x.fam)h+='<section>'+H('শব্দ পরিবার — অন্য রূপে ব্যবহার','Word family')+x.fam.map(f=>'<div class="dfam"><b lang="en">'+esc(f[0])+'</b> <span class="pos">'+esc(f[1])+'</span> — '+esc(f[2])+'<div lang="en" class="dex">'+bw(f[3],f[0])+sp2(f[3])+'</div></div>').join('')+'</section>';
  if(x.err)h+='<section>'+H('সাধারণ ভুল','Common mistakes')+x.err.map(e=>'<div class="derr"><div><span class="x">✗</span> <s lang="en">'+esc(e[0])+'</s></div><div><span class="o">✓</span> <span lang="en">'+esc(e[1])+'</span></div><small>'+esc(e[2])+'</small></div>').join('')+'</section>';
  if(x.acad)h+='<section>'+H('একাডেমিক ও BCS/IELTS মানের বাক্য','Sentences worth learning')+'<ol class="dac">'+x.acad.map(a=>'<li><div lang="en">'+bw(a[0],it.w)+sp2(a[0])+'</div><div class="dtr">'+esc(a[1])+'</div></li>').join('')+'</ol></section>';
  if(x.test)h+='<section>'+H('নিজেকে যাচাই করুন','Test yourself')+x.test.map((q,qi)=>'<div class="dq" data-qi="'+qi+'"><p>'+bn(qi+1)+'. <span lang="en">'+esc(q.q)+'</span></p><div class="dqo">'+q.o.map((o,oi)=>'<button data-dq="'+esc(it.id)+'|'+qi+'|'+oi+'" lang="en">'+esc(o)+'</button>').join('')+'</div></div>').join('')+'</section>';
  if(x.mem)h+='<div class="dmem"><b>🧠 মনে রাখুন</b>'+esc(x.mem)+'</div>';
  h+='<button class="dbtn up" data-dtc="'+esc(it.id)+'">▴ বিস্তারিত বন্ধ করুন</button>';
  return h;
}
async function openDt(id,d){
  const box=document.getElementById('dt-'+id);if(!box)return;
  if(!DT[d]){box.querySelector('.dbtn').innerHTML='লোড হচ্ছে…';try{DT[d]=await load(B+'detail/'+d+'.json')}catch(e){box.querySelector('.dbtn').textContent='লোড করা যায়নি — আবার চাপুন';return}}
  const it=ALL[id]?ALL[id].it:(D[d]||[]).find(o=>o.id===id);
  DOPEN.add(id);box.classList.add('open');box.innerHTML=dtH(it,DT[d][id]);
}
function closeDt(id){
  DOPEN.delete(id);const box=document.getElementById('dt-'+id);if(!box)return;
  const d=(ALL[id]||{}).deck||DIDX[id];
  box.classList.remove('open');box.innerHTML='<button class="dbtn" data-dt="'+esc(id)+'" data-dk="'+d+'">📖 শব্দটি সম্পর্কে বিস্তারিত দেখুন <span>▾</span></button>';
  const card=box.closest('.wc,.fc,.rvb')||box;const r=card.getBoundingClientRect();
  if(r.top<0)window.scrollTo({top:window.scrollY+r.top-110,behavior:'smooth'});
}

/* ---------- my quiz list: only the words I picked ---------- */
const MT={mean:'English অর্থ',bn:'বাংলা অর্থ',syn:'Synonym',ant:'Antonym',rev:'অর্থ দেখে শব্দ',fill:'শূন্যস্থান'};
const NOUN={words:'word',idioms:'idiom',gv:'phrasal verb',prep:'phrase',foreign:'phrase',oneword:'word'};
const inMy=id=>!!S.my[id];
function myB(it){return inMy(it.id)?'<button class="myq in" data-my="'+esc(it.id)+'" title="কুইজ তালিকা থেকে সরান">✓ কুইজে আছে</button>':'<button class="myq" data-my="'+esc(it.id)+'" title="এই শব্দটি আমার কুইজে যোগ করুন">＋ কুইজে</button>'}
function myIds(){return Object.keys(S.my).filter(id=>ALL[id]).sort((a,b)=>S.my[b]-S.my[a])}
function canT(deck,it,t){
  if(t==='mean')return !!(it.def||it.df);
  if(t==='bn')return !!it.bn;
  if(t==='syn')return deck==='words'&&!!(it.syn&&it.syn.length);
  if(t==='ant')return deck==='words'&&!!(it.ant&&it.ant.length);
  if(t==='rev')return !!(it.def||it.df);
  if(t==='fill')return !!it.cz;
  return false;
}
function mkT(deck,it,t){
  const pool=D[deck],others=pool.filter(o=>o.id!==it.id);
  const uniq=a=>a.filter((v,i)=>v&&a.findIndex(z=>String(z).toLowerCase()===String(v).toLowerCase())===i);
  const pick=(arr,n,bad)=>uniq(shuffle(arr.filter(v=>v&&!bad.has(String(v).toLowerCase())))).slice(0,n);
  const SY=(it.syn||[]).map(rw),AN=(it.ant||[]).map(rw);
  const fam=new Set([it.w].concat(SY,AN).map(s=>s.toLowerCase()));
  // words that are synonyms of this one (either direction) must never be wrong options in meaning/reverse questions
  const near=o=>fam.has(o.w.toLowerCase())||(o.syn||[]).map(rw).some(s=>s.toLowerCase()===it.w.toLowerCase());
  const W='<b lang="en">'+esc(it.w)+'</b>';
  const mean=it.def||it.df;
  let q;
  if(t==='mean'){
    const dis=pick(others.filter(o=>!near(o)).map(o=>o.def||o.df),3,new Set([String(mean).toLowerCase()]));
    q={st:'What is the meaning of '+W+'?',a:mean,o:[mean].concat(dis),en:1};
  }else if(t==='bn'){
    const dis=pick(others.filter(o=>!near(o)).map(o=>o.bn),3,new Set([it.bn.toLowerCase()]));
    q={st:W+' — এর বাংলা অর্থ কোনটি?',a:it.bn,o:[it.bn].concat(dis)};
  }else if(t==='syn'){
    const a=shuffle(SY)[0];
    let dis=pick(others.flatMap(o=>[o.w].concat((o.syn||[]).map(rw))),3,fam);
    if(AN.length&&Math.random()<.5)dis[0]=shuffle(AN)[0];          // exam trap: an antonym among the options
    q={st:'Which one is the synonym of '+W+'?',a:a,o:[a].concat(dis.slice(0,3)),en:1};
  }else if(t==='ant'){
    const a=shuffle(AN)[0];
    const trap=SY.length?[shuffle(SY)[0]]:[];                       // exam trap: a synonym among the options
    const dis=trap.concat(pick(others.flatMap(o=>[o.w].concat((o.syn||[]).map(rw))),3-trap.length,fam));
    q={st:'Which one is the antonym of '+W+'?',a:a,o:[a].concat(dis),en:1};
  }else if(t==='rev'){
    const dis=pick(others.filter(o=>!near(o)).map(o=>o.w),3,new Set([it.w.toLowerCase()]));
    const st=deck==='oneword'?'One word for: <span lang="en">“'+esc(it.df)+'”</span>':'Which '+NOUN[deck]+' means <span lang="en">“'+esc(it.def)+'”</span>?';
    q={st:st,a:it.w,o:[it.w].concat(dis),en:1};
  }else{
    const dis=pick(PARTS.concat(['in','on','at','with','for','to','of','from']),3,new Set([it.ca.toLowerCase()]));
    q={st:'Fill in the blank: <span lang="en">'+esc(it.cz).replace('___','<b>_____</b>')+'</span>',a:it.ca,o:[it.ca].concat(dis),en:1};
  }
  if(q.o.length<4)return null;
  q.o=shuffle(q.o);q.ty=MT[t];q.t=t;q.it=it;q.deck=deck;
  return q;
}
// build n questions from my list: every picked word comes before any word repeats, weak words first,
// and a repeated word gets a different question type.
function buildMy(ids,types,n){
  const st=id=>S.ms[id]||{ok:0,no:0};
  const order=shuffle(ids).sort((a,b)=>{const x=st(a),y=st(b);return (y.no-y.ok)-(x.no-x.ok)||(x.ok+x.no)-(y.ok+y.no)});
  const used={},out=[];let guard=0;
  while(out.length<n&&guard<12){
    let added=0;
    for(const id of order){
      if(out.length>=n)break;
      const x=ALL[id];const left=shuffle(types.filter(t=>canT(x.deck,x.it,t)&&!(used[id]||[]).includes(t)));
      for(const t of left){const q=mkT(x.deck,x.it,t);if(q){(used[id]=used[id]||[]).push(t);out.push(q);added++;break}}
    }
    if(!added)break;guard++;
  }
  return out;
}
let MQ=null;
function myPage(){
  drawRail('my');
  const all=myIds();
  const per={};all.forEach(id=>{const d=ALL[id].deck;per[d]=(per[d]||0)+1});
  if(S.mq.d&&!per[S.mq.d])S.mq.d='';
  const ids=all.filter(id=>!S.mq.d||ALL[id].deck===S.mq.d).filter(id=>!S.mq.weak||((S.ms[id]||{}).no||0)>0);
  const avail=Object.keys(MT).filter(t=>ids.some(id=>canT(ALL[id].deck,ALL[id].it,t)));
  const types=S.mq.t.filter(t=>avail.includes(t));
  const pairs=ids.reduce((s,id)=>s+types.filter(t=>canT(ALL[id].deck,ALL[id].it,t)).length,0);
  const tot=Object.values(S.ms).reduce((s,x)=>[s[0]+x.ok,s[1]+x.no],[0,0]);
  let h='<div class="chead"><div><h2>আমার কুইজ</h2><div class="en">শুধু আপনার পড়া ও বেছে নেওয়া শব্দ থেকে প্রশ্ন</div></div></div>';
  if(!all.length){
    main.innerHTML=h+'<div class="myempty"><p>তালিকা এখনও খালি।</p><ol><li>যেকোনো অধ্যায় খুলুন (Synonym & Antonym, Idioms, Group Verbs…)।</li><li>যে শব্দগুলো পড়লেন, প্রতিটির কার্ডে <span class="myq demo">＋ কুইজে</span> চাপুন — অথবা উপরের „দেখানো সবগুলো কুইজে“ বোতামে একসাথে।</li><li>তারপর এখানে এসে ১০/১৫/২০টি প্রশ্নের কুইজ দিন — প্রশ্ন আসবে শুধু ওই শব্দগুলো থেকে।</li></ol>'+
     '<div class="decks">'+IDX.decks.map(d=>'<a class="dk" href="#d-'+d.id+'"><div class="k">'+esc(d.g)+'</div><h3>'+esc(d.t)+'</h3><div class="m">'+bn(D[d.id].length)+'টি</div></a>').join('')+'</div></div>';
    return;
  }
  const opt=(k,v,l,on)=>'<button class="chip'+(on?' on':'')+'" data-mq="'+k+'" data-v="'+v+'">'+l+'</button>';
  h+='<div class="stats"><div class="stat"><b>'+bn(all.length)+'</b><span>শব্দ তালিকায়</span></div><div class="stat"><b>'+bn(tot[0]+tot[1])+'</b><span>প্রশ্নের উত্তর দিয়েছেন</span></div><div class="stat"><b>'+(tot[0]+tot[1]?bn(Math.round(tot[0]*100/(tot[0]+tot[1])))+'%':'—')+'</b><span>সঠিক</span></div><div class="stat"><b>'+bn(all.filter(id=>((S.ms[id]||{}).no||0)>((S.ms[id]||{}).ok||0)).length)+'</b><span>দুর্বল শব্দ</span></div></div>'+
   '<div class="mset"><div class="mrow"><span class="ml">কোন অংশ</span>'+opt('d','','সব ('+bn(all.length)+')',!S.mq.d)+IDX.decks.filter(d=>per[d.id]).map(d=>opt('d',d.id,esc(d.t)+' ('+bn(per[d.id])+')',S.mq.d===d.id)).join('')+'</div>'+
   '<div class="mrow"><span class="ml">শব্দ</span>'+opt('weak','0','সবগুলো',!S.mq.weak)+opt('weak','1','শুধু যেগুলো ভুল করেছি',S.mq.weak)+'</div>'+
   '<div class="mrow"><span class="ml">প্রশ্নের ধরন</span>'+avail.map(t=>opt('t',t,MT[t],types.includes(t))).join('')+'</div>'+
   '<div class="mrow"><span class="ml">কয়টি প্রশ্ন</span>'+[10,15,20,25,30,50].map(n=>opt('n',n,bn(n),S.mq.n===n)).join('')+opt('n',0,'প্রতি শব্দে ১টি ('+bn(ids.length)+')',S.mq.n===0)+'</div>'+
   '<div class="mgo"><button class="btn pri big" data-mstart="1"'+(ids.length&&types.length?'':' disabled')+'>কুইজ শুরু করুন →</button><span class="mhint">'+
   (!ids.length?'এই বাছাইয়ে কোনো শব্দ নেই।':!types.length?'অন্তত একটি প্রশ্নের ধরন বেছে নিন।':
    bn(ids.length)+'টি শব্দ থেকে '+bn(Math.min(S.mq.n||ids.length,pairs))+'টি প্রশ্ন'+((S.mq.n||0)>ids.length?' — প্রতিটি শব্দ আগে একবার আসবে, তারপর অন্য ধরনের প্রশ্নে আবার':'')+((S.mq.n||0)>pairs?' (এই ধরনগুলোতে এর বেশি আলাদা প্রশ্ন হয় না)':''))+'</span></div></div>';
  h+='<div class="mlh"><h3>তালিকার শব্দ</h3><button class="chip" data-mclear="1">তালিকা খালি করুন</button></div><div class="mlist">'+ids.map(id=>{const x=ALL[id],s=S.ms[id];
    return '<div class="mi"><div><b lang="en">'+esc(x.it.w)+'</b> <span class="md">'+esc(deckMeta(x.deck).t)+'</span><div class="mb">'+esc(x.it.bn)+'</div></div>'+
     (s?'<span class="msc"><i class="o">✓'+bn(s.ok)+'</i><i class="x">✕'+bn(s.no)+'</i></span>':'<span class="msc new">নতুন</span>')+
     '<button class="mrm" data-my="'+esc(id)+'" title="তালিকা থেকে সরান">✕</button></div>'}).join('')+'</div>';
  main.innerHTML=h;
}
function myStart(retry){
  let qs;
  if(retry)qs=shuffle(retry.map(q=>mkT(q.deck,q.it,q.t)).filter(Boolean));
  else{
    const ids=myIds().filter(id=>!S.mq.d||ALL[id].deck===S.mq.d).filter(id=>!S.mq.weak||((S.ms[id]||{}).no||0)>0);
    qs=buildMy(ids,S.mq.t,S.mq.n||ids.length);
  }
  MQ={qs,i:0,ok:0,ans:null,wrong:[]};location.hash='#my-quiz';drawMy();
}
function drawMy(){
  if(!MQ||!MQ.qs.length){location.hash='#my';return}
  drawRail('my');
  const head='<div class="chead"><div><h2>আমার কুইজ</h2><div class="en">আপনার বেছে নেওয়া শব্দ থেকে</div></div><a class="chip" href="#my" style="text-decoration:none;margin-left:auto">✕ বন্ধ</a></div>';
  if(MQ.i>=MQ.qs.length){
    const n=MQ.qs.length,p=Math.round(MQ.ok*100/n);
    main.innerHTML=head+'<div class="qz"><div class="score"><b>'+bn(MQ.ok)+' / '+bn(n)+'</b>'+(p>=80?'চমৎকার! এই শব্দগুলো ভালোভাবে মনে আছে।':p>=50?'ভালো — নিচের ভুলগুলো আরেকবার দেখে নিন।':'ভুলগুলো আরেকবার পড়ে আবার চেষ্টা করুন।')+
     '<div class="fcn">'+(MQ.wrong.length?'<button class="btn pri" data-mretry="1">শুধু ভুলগুলো আবার ('+bn(MQ.wrong.length)+')</button>':'')+'<button class="btn'+(MQ.wrong.length?'':' pri')+'" data-mstart="1">নতুন সেট</button><a class="btn" href="#my" style="display:inline-flex;align-items:center;text-decoration:none">তালিকায় ফিরুন</a></div></div>'+
     (MQ.wrong.length?'<h3 class="mwh">যেগুলো ভুল হয়েছে</h3>'+MQ.wrong.map(q=>'<div class="mw"><div class="ty">'+esc(q.ty)+'</div><div>'+q.st+'</div><div class="ma">সঠিক: <b'+(q.en?' lang="en"':'')+'>'+esc(q.a)+'</b> · আপনি দিয়েছিলেন: <s'+(q.en?' lang="en"':'')+'>'+esc(q.your)+'</s></div><div class="mb"><b lang="en">'+esc(q.it.w)+'</b> — '+esc(q.it.bn)+(q.it.tip?' · 🧠 '+esc(q.it.tip):'')+'</div></div>').join(''):'')+'</div>';
    window.scrollTo(0,0);return;
  }
  const q=MQ.qs[MQ.i];
  main.innerHTML=head+'<div class="qz"><div class="prog">প্রশ্ন '+bn(MQ.i+1)+' / '+bn(MQ.qs.length)+' · সঠিক '+bn(MQ.ok)+'</div><div class="pbar"><i style="width:'+(MQ.i*100/MQ.qs.length)+'%"></i></div><div class="qq2"><div class="ty">'+esc(q.ty)+'</div><div class="st">'+q.st+'</div><div class="opts">'+
   q.o.map((o,k)=>{let c='';if(MQ.ans!=null){if(o===q.a)c=' ok';else if(k===MQ.ans)c=' no'}return '<button class="opt'+c+'" data-mo2="'+k+'"'+(MQ.ans!=null?' disabled':'')+(q.en?' lang="en"':'')+'><span class="ok-k">'+'কখগঘ'[k]+'</span>'+esc(o)+'</button>'}).join('')+'</div>'+
   (MQ.ans!=null?'<div class="why"><b lang="en">'+esc(q.it.w)+'</b>'+spk(q.it.w)+' — '+esc(q.it.bn)+(q.it.def?' · <span lang="en">'+esc(q.it.def)+'</span>':'')+relH(q.it.syn,'s','≈')+relH(q.it.ant,'a','≠')+(q.it.ex?'<div lang="en" class="mex">'+esc(q.it.ex)+'</div>':'')+(q.it.tip?'<div>🧠 '+esc(q.it.tip)+'</div>':'')+'</div><div class="fcn"><button class="btn pri" data-mnext="1">'+(MQ.i+1<MQ.qs.length?'পরের প্রশ্ন →':'ফলাফল দেখুন')+'</button></div>':'<p class="khint">কী-বোর্ডে ১–৪ চেপেও উত্তর দিতে পারেন</p>')+'</div></div>';
}
function myAnswer(k){
  const q=MQ.qs[MQ.i];if(MQ.ans!=null)return;MQ.ans=k;
  const s=S.ms[q.it.id]=S.ms[q.it.id]||{ok:0,no:0};
  if(q.o[k]===q.a){MQ.ok++;s.ok++}else{s.no++;MQ.wrong.push(Object.assign({},q,{your:q.o[k]}))}
  save();drawMy();
}

/* ---------- search across decks ---------- */
async function search(q){
  drawRail('');await ensureAll();
  q=q.toLowerCase();
  const hits=Object.values(ALL).filter(x=>[x.it.w,x.it.bn,x.it.df,x.it.def,(x.it.syn||[]).map(rw).join(' '),(x.it.ant||[]).map(rw).join(' ')].join(' ').toLowerCase().includes(q)).slice(0,80);
  main.innerHTML='<div class="chead"><div><h2>খোঁজার ফল</h2><div class="en" lang="en">'+esc(q)+' · '+bn(hits.length)+'টি</div></div></div>'+
   (hits.length?'<div class="cards">'+hits.map(x=>cardH(x.it,x.deck)).join('')+'</div>':'<p class="empty">কিছু পাওয়া যায়নি।</p>');
}

/* ---------- fill in the blank: position rules ---------- */
let GR=null,MW=null;
const blankH=s=>esc(s).replace(/___/g,'<u class="bl"></u>');
function mcqH(q,key){
  return '<div class="mcq" data-key="'+key+'" data-a="'+q.a+'"><div class="mq" lang="en">'+esc(q.q)+'</div>'+(q.src?'<span class="tg">'+esc(bn(q.src))+'</span>':'')+
   '<div class="opts">'+q.o.map((o,k)=>'<button class="opt" data-mo="'+k+'" lang="en">'+esc(o)+'</button>').join('')+'</div>'+
   '<div class="why" hidden>'+(q.full?'<div lang="en">'+esc(q.full).replace(/\[([^\]]+)\]/g,'<mark>$1</mark>')+'</div>':'')+esc(q.why)+
   (q.rule&&GR?' <a href="#g-pos-'+q.rule+'">নিয়ম '+bn(q.rule.slice(1))+' দেখুন →</a>':'')+'</div></div>';
}
async function posPage(anchor){
  drawRail('g-pos');
  GR=GR||await load(B+'grammar.json');
  const g=GR;
  let h='<div class="chead"><div><h2>Parts of Speech-এর অবস্থান</h2><div class="en">Fill in the blank-এর ভিত্তি · Position & Identification of Parts of Speech</div></div></div>'+
   '<p class="lead">'+esc(g.intro)+'</p>'+
   '<div class="steps"><h3>যেকোনো শূন্যস্থান — ৫ ধাপে</h3><ol>'+g.steps.map(x=>'<li><b>'+esc(x.t)+'</b> — '+esc(x.d)+'</li>').join('')+'</ol></div>'+
   '<div class="gnav">'+g.groups.map(x=>'<a href="#g-pos-'+x.id+'" class="chip" data-jump="gp-'+x.id+'"><b>'+esc(x.k)+'</b> '+esc(x.t)+'</a>').join('')+'</div>';
  g.groups.forEach(gr=>{
    h+='<section class="gsec" id="gp-'+gr.id+'"><h2 class="gh"><span>'+esc(gr.k)+'</span>'+esc(gr.t)+'</h2>';
    g.rules.filter(r=>r.g===gr.id).forEach(r=>{
      const n=r.id.slice(1);
      h+='<article class="rule" id="'+r.id+'"><div class="rh"><span class="rn">নিয়ম '+bn(n)+'</span><h3>'+esc(r.t)+'</h3></div>'+
       '<div class="formula" lang="en">'+esc(r.f)+'</div><p class="rbn">'+esc(r.bn)+'</p>'+
       '<div class="tip"><b>🧠 মনে রাখার কৌশল</b> '+esc(r.trick)+'</div>'+
       '<div class="exs"><b class="lbl">উদাহরণ — আগে নিজে ভাবুন, তারপর চাপুন</b>'+r.ex.map(e=>'<button class="exq" type="button"><span lang="en">'+blankH(e.s)+'</span><span class="exa" hidden><b lang="en">'+esc(e.a)+'</b> — '+esc(e.why)+'</span></button>').join('')+'</div>'+
       (r.q&&r.q.length?'<div class="qs"><b class="lbl">পরীক্ষায় যেমন এসেছে</b>'+r.q.map((q,i)=>mcqH(q,r.id+'-'+i)).join('')+'</div>':'')+
       '</article>';
    });
    if(gr.id==='form')h+='<div class="sfx"><h3>Suffix চার্ট</h3><table><thead><tr><th>জাত</th><th>Suffix</th><th>উদাহরণ</th></tr></thead><tbody>'+g.suffix.map(x=>'<tr><td><b>'+esc(x.pos)+'</b></td><td lang="en">'+esc(x.s)+'</td><td lang="en">'+esc(x.eg)+'</td></tr>').join('')+'</tbody></table></div>';
    h+='</section>';
  });
  h+='<p class="note">পরের ধাপ: <a href="#g-missing">Missing Word অধ্যায়</a> — এই নিয়মগুলো সেখানে বাস্তব প্রশ্নে কাজে লাগান।</p>';
  main.innerHTML=h;
  const tgt=anchor&&(document.getElementById(anchor)||document.getElementById('gp-'+anchor));
  if(tgt)tgt.scrollIntoView();else window.scrollTo(0,0);
}
/* ---------- fill in the blank: missing word ---------- */
const MV={ty:'',set:null,ok:0,done:0};
async function missingPage(){
  drawRail('g-missing');
  MW=MW||await load(B+'missing.json');GR=GR||await load(B+'grammar.json');
  const m=MW;
  let items=m.items.map((x,i)=>Object.assign({i},x));
  if(MV.set)items=MV.set.map(i=>items[i]);
  else if(MV.ty)items=items.filter(x=>x.ty===MV.ty);
  const cnt=t=>m.items.filter(x=>x.ty===t).length;
  let h='<div class="chead"><div><h2>Identifying the Missing Word</h2><div class="en">বাক্যে কোন শব্দ বাদ পড়েছে — বইয়ের '+bn(m.items.filter(x=>x.src!=='অনুশীলনী').length)+'টি পরীক্ষার প্রশ্ন + অনুশীলনী</div></div></div>'+
   '<p class="lead">'+esc(m.intro)+'</p>'+
   '<div class="mtypes">'+m.types.map(t=>'<div class="mt"><b>'+esc(t.t)+'</b> <span class="cnt">'+bn(cnt(t.id))+'টি</span><br><span>'+esc(t.d)+'</span></div>').join('')+'</div>'+
   '<div class="tb"><button class="chip'+(!MV.ty&&!MV.set?' on':'')+'" data-mty="">সব</button>'+m.types.map(t=>'<button class="chip'+(MV.ty===t.id&&!MV.set?' on':'')+'" data-mty="'+t.id+'">'+esc(t.t)+'</button>').join('')+
   '<span class="sp"></span><button class="btn pri" data-mrand="1">এলোমেলো ১০টি দিয়ে টেস্ট</button></div>'+
   '<div class="mscore">উত্তর দিয়েছেন <b>'+bn(MV.done)+'</b> · সঠিক <b>'+bn(MV.ok)+'</b></div>'+
   '<div class="mlist">'+items.map((x,k)=>'<div class="mcard"><span class="mn">'+bn(k+1)+'</span>'+mcqH(x,'m'+x.i)+'</div>').join('')+'</div>';
  main.innerHTML=h;window.scrollTo(0,0);
}

/* ---------- routing & events ---------- */
async function go(){
  const h=(location.hash||'#home').slice(1);
  try{
    if(h.startsWith('d-'))await deck(h.slice(2));
    else if(h==='review')await review();
    else if(h==='my'){await ensureAll();myPage()}
    else if(h==='my-quiz'){await ensureAll();MQ&&MQ.qs.length?drawMy():myPage()}
    else if(h==='quiz')await quiz('');
    else if(h.startsWith('quiz-'))await quiz(h.slice(5));
    else if(h==='g-pos'||h.startsWith('g-pos-'))await posPage(h.slice(6));
    else if(h==='g-missing'){Object.assign(MV,{ty:'',set:null,ok:0,done:0});await missingPage();}
    else await home();
  }catch(e){main.innerHTML='<p class="empty">লোড করা যায়নি: '+esc(e.message)+'</p>';console.error(e)}
}
main.addEventListener('click',e=>{const s=e.target.closest('[data-say]');if(s){e.stopPropagation();e.preventDefault();say(s.dataset.say,s)}},true);
main.addEventListener('click',e=>{
  const ex=e.target.closest('.exq');if(ex){const a=ex.querySelector('.exa');a.hidden=!a.hidden;ex.classList.toggle('open',!a.hidden);return}
  const mo=e.target.closest('[data-mo]');
  if(mo){const box=mo.closest('.mcq');if(box.classList.contains('done'))return;box.classList.add('done');
    const k=Number(mo.dataset.mo),a=Number(box.dataset.a);
    box.querySelectorAll('.opt').forEach((o,i)=>{o.disabled=true;if(i===a)o.classList.add('ok');else if(i===k)o.classList.add('no')});
    box.querySelector('.why').hidden=false;
    if(location.hash==='#g-missing'){MV.done++;if(k===a)MV.ok++;const sc=main.querySelector('.mscore');if(sc)sc.innerHTML='উত্তর দিয়েছেন <b>'+bn(MV.done)+'</b> · সঠিক <b>'+bn(MV.ok)+'</b>'}
    return}
  const mt=e.target.closest('[data-mty]');if(mt){MV.ty=mt.dataset.mty;MV.set=null;missingPage();return}
  if(e.target.closest('[data-mrand]')){MV.set=shuffle(MW.items.map((x,i)=>i)).slice(0,10);MV.ok=0;MV.done=0;missingPage();return}
  const jp=e.target.closest('[data-jump]');if(jp){e.preventDefault();const t=document.getElementById(jp.dataset.jump);t&&t.scrollIntoView({behavior:'smooth'});return}
  const b=e.target.closest('button,[data-flip],[data-rflip]');if(!b)return;
  const ds=b.dataset;
  if(ds.dt){e.stopPropagation();openDt(ds.dt,ds.dk);return}
  if(ds.dtc){e.stopPropagation();closeDt(ds.dtc);return}
  if(ds.dq){e.stopPropagation();const [id,qi,oi]=ds.dq.split('|'),d=DIDX[id],q=DT[d][id].test[+qi],box=b.closest('.dq');if(box.classList.contains('done'))return;box.classList.add('done');box.querySelectorAll('button').forEach((x,k)=>{x.disabled=true;if(k===q.a)x.classList.add('ok');else if(k===+oi)x.classList.add('no')});box.insertAdjacentHTML('beforeend','<div class="dqr '+(+oi===q.a?'ok':'no')+'">'+(+oi===q.a?'✓ সঠিক!':'✕ সঠিক উত্তর: <b lang="en">'+esc(q.o[q.a])+'</b>')+'</div>');return}
  if(ds.my){e.stopPropagation();const id=ds.my;if(S.my[id])delete S.my[id];else S.my[id]=Date.now();save();
    const h=location.hash.slice(1);
    if(h==='my'){myPage();return}
    if(h.startsWith('d-')&&view.mode==='fc'){deck(view.deck);return}
    const x=ALL[id];const el=document.getElementById('c-'+id);if(el&&x){const t=document.createElement('div');t.innerHTML=cardH(x.it,x.deck);el.replaceWith(t.firstChild)}
    if(h.startsWith('d-')){const bl=main.querySelector('.bulk'),mb=main.querySelector('.mybar');if(bl)bl.innerHTML=bulkH(filtered(view.deck).slice(0,view.lim));if(mb)mb.remove();main.insertAdjacentHTML('beforeend',myBar())}
    drawRail(h);return}
  if(ds.myall!=null){const shown=filtered(view.deck).slice(0,view.lim);const t=Date.now();shown.forEach((it,i)=>{if(ds.myall==='1'){if(!S.my[it.id])S.my[it.id]=t+i}else delete S.my[it.id]});save();const y=window.scrollY;deck(view.deck).then(()=>window.scrollTo(0,y));return}
  if(ds.mq){const k=ds.mq,v=ds.v;
    if(k==='t'){const s=new Set(S.mq.t);s.has(v)?s.delete(v):s.add(v);S.mq.t=Object.keys(MT).filter(t=>s.has(t))}
    else if(k==='n')S.mq.n=Number(v);else if(k==='weak')S.mq.weak=Number(v);else S.mq.d=v;
    save();myPage();return}
  if(ds.mstart){myStart();return}
  if(ds.mretry){myStart(MQ.wrong);return}
  if(ds.mclear){if(confirm('তালিকার সব শব্দ সরিয়ে ফেলবেন? (আগের সঠিক/ভুলের হিসাব থেকে যাবে)')){S.my={};save();myPage()}return}
  if(ds.mo2!=null){myAnswer(Number(ds.mo2));return}
  if(ds.mnext){MQ.i++;MQ.ans=null;drawMy();window.scrollTo(0,0);return}
  if(ds.add){const id=ds.add;if(S.c[id])delete S.c[id];else S.c[id]={i:0,e:2.5,r:0,l:0,d:today()};save();
    const x=ALL[id];const el=document.getElementById('c-'+id);if(el&&x){const t=document.createElement('div');t.innerHTML=cardH(x.it,x.deck);el.replaceWith(t.firstChild)}drawRail(view.mode&&location.hash.slice(1));return}
  if(ds.f){view.f=ds.f;view.lim=60;view.fi=0;view.flip=false;deck(view.deck);return}
  if(ds.part!=null&&b.matches('[data-part]')){view.part=ds.part;view.fi=0;view.flip=false;deck(view.deck);return}
  if(ds.mode){view.mode=ds.mode;view.flip=false;deck(view.deck);return}
  if(ds.more){view.lim+=60;deck(view.deck);return}
  if(ds.fc){const n=filtered(view.deck).length;view.fi=ds.fc==='r'?Math.floor(Math.random()*n):(view.fi+Number(ds.fc)+n)%n;view.flip=false;deck(view.deck);return}
  if(ds.flip){view.flip=!view.flip;deck(view.deck);return}
  if(ds.rflip){if(!RV.flip){RV.flip=true;drawReview()}return}
  if(ds.g!=null){grade(Number(ds.g));return}
  if(ds.moreNew){RV.q=pickNew(S.nd);RV.newIds=new Set(RV.q);drawReview();return}
  if(ds.o!=null&&QZ.ans==null){answer(Number(ds.o));return}
  if(ds.qn){QZ.i++;QZ.ans=null;drawQuiz();window.scrollTo(0,0);return}
  if(ds.qagain){quiz(QZ.sel);return}
});
main.addEventListener('change',e=>{if(e.target.id==='nd'){S.nd=Number(e.target.value);save()}});
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,select,textarea'))return;
  if(location.hash==='#my-quiz'&&MQ&&MQ.i<MQ.qs.length){
    if(MQ.ans==null&&e.key.length===1&&'1234'.includes(e.key))myAnswer(Number(e.key)-1);
    else if(MQ.ans!=null&&(e.key==='Enter'||e.key===' ')){e.preventDefault();MQ.i++;MQ.ans=null;drawMy();window.scrollTo(0,0)}
    return}
  if(location.hash==='#review'&&RV&&RV.q.length){
    if(!RV.flip&&(e.key===' '||e.key==='Enter')){e.preventDefault();RV.flip=true;drawReview()}
    else if(RV.flip&&'1234'.includes(e.key))grade(Number(e.key)-1);
  }
});
document.getElementById('sf').addEventListener('submit',e=>{e.preventDefault();const q=qin.value.trim();if(q)search(q)});
let tq;qin.addEventListener('input',()=>{clearTimeout(tq);tq=setTimeout(()=>{const q=qin.value.trim();if(location.hash.startsWith('#d-')&&view.mode==='list')deck(view.deck);else if(q.length>1)search(q);else go()},250)});
window.addEventListener('hashchange',()=>{qin.value='';go()});
Promise.all([load(B+'index.json'),load(B+'detail/index.json').catch(()=>({}))]).then(([x,di])=>{IDX=x;for(const k in di)di[k].forEach(id=>DIDX[id]=k);go()}).catch(e=>{main.innerHTML='<p class="empty">লোড করা যায়নি: '+esc(e.message)+'</p>'});
}
