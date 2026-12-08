/* বাংলা: overview, era pages, writer/topic pages, grammar pages. Content: content/bangla/** */
{
const {bn,esc,M,store,load}=window.SITE;
const B='content/bangla/';
const st=store('bn-done');
const main=document.getElementById('main'),rail=document.getElementById('rail');
let IDX=null;
const STAR=n=>n?'<span class="stars" title="গুরুত্ব">'+'★'.repeat(n)+'</span>':'';
const IMPT={3:'সর্বাধিক গুরুত্বপূর্ণ',2:'গুরুত্বপূর্ণ',1:'জেনে রাখুন'};
const impB=n=>n?'<span class="impb imp'+n+'">'+'★'.repeat(n)+' '+IMPT[n]+'</span>':'';
const yrs=it=>{
  if(!it.b)return it.per?M(it.per):'';
  const a=it.d?' · '+(it.ap?'আনুমানিক ':'')+bn(it.d-it.b)+' বছর বেঁচেছিলেন':'';
  return (it.ap?'আনু. ':'')+bn(it.b)+'–'+(it.d?bn(it.d):'বর্তমান')+a;
};
function drawRail(cur){
  const s=IDX.sahitya.eras,g=IDX.byakaron.groups;
  rail.innerHTML='<a href="#home" class="'+(cur==='home'?'on':'')+'"><span class="no">⌂</span><span class="nm">সূচিপত্র</span></a>'+
   '<h4>বাংলা সাহিত্য</h4>'+s.map((e,i)=>'<a href="#era-'+e.id+'" class="'+(cur==='era-'+e.id?'on':'')+'"><span class="no">'+(e.special?'✦':bn(i+1))+'</span><span class="nm">'+esc(e.name)+'</span><span class="pc">'+(e.items.length?bn(e.items.length):'')+'</span></a>').join('')+
   '<h4>ব্যাকরণ ও নির্মিতি</h4>'+g.map(gr=>'<a href="#grp-'+gr.id+'" class="'+(cur==='grp-'+gr.id?'on':'')+'"><span class="no">'+esc(gr.icon||'অ')+'</span><span class="nm">'+esc(gr.name)+'</span><span class="pc">'+bn(gr.topics.filter(t=>t.ready).length)+'/'+bn(gr.topics.length)+'</span></a>').join('');
  const a=rail.querySelector('.on');a&&a.scrollIntoView({block:'nearest',inline:'nearest'});
}
function eraCard(e,i){
  const n=e.items.filter(x=>x.kind!=='topic').length,t=e.items.filter(x=>x.kind==='topic').length;
  return '<a class="era'+(e.special?' special':'')+(e.items.length?'':' soon')+'" href="#era-'+e.id+'"><div class="per">'+M(e.period||'')+'</div><h3>'+esc(e.name)+'</h3><div class="cnt">'+(e.items.length?[t?bn(t)+'টি আলোচ্য বিষয়':'',n?bn(n)+' জন কবি-সাহিত্যিক':''].filter(Boolean).join(' · '):'শীঘ্রই যুক্ত হবে')+'</div></a>';
}
function home(){
  drawRail('home');
  const s=IDX.sahitya,g=IDX.byakaron;
  main.innerHTML='<div class="chead"><div><h2>বাংলা</h2><div class="en">সাহিত্য · ব্যাকরণ · নির্মিতি</div></div></div>'+
  '<p class="lead">সাহিত্য অংশ যুগ অনুযায়ী সাজানো; প্রতিটি যুগে কবি-সাহিত্যিকরা জন্মসাল অনুযায়ী আছেন। লাল দাগ (★★★) মানে পরীক্ষায় সবচেয়ে বেশি প্রশ্ন আসে, হলুদ (★★) মানে প্রায়ই আসে।</p>'+
  '<div class="sec-h"><h2>বাংলা সাহিত্য</h2><span>যুগ ও সময়কাল</span></div><div class="eras">'+s.eras.map(eraCard).join('')+'</div>'+
  '<div class="sec-h"><h2>ব্যাকরণ ও নির্মিতি</h2><span>সহজ করে সাজানো</span></div><div class="ggrid">'+g.groups.map(gr=>'<div class="gg"><h3>'+esc(gr.name)+'</h3>'+gr.topics.map(t=>'<a href="#g-'+t.id+'" class="'+(t.ready?'':'soon')+'">'+esc(t.t)+'</a>').join('')+'</div>').join('')+'</div>';
  window.scrollTo(0,0);
}
function wCard(it,i){
  const top=(it.works||[]).slice(0,4).join(', ');
  return '<a class="wc i'+(it.imp||0)+(it.kind==='topic'?' topic':'')+'" href="#w-'+it.id+'"><span class="ord">'+(it.kind==='topic'?'✦':bn(i))+'</span><div><h3>'+esc(it.name)+'</h3><div class="yrs">'+(it.kind==='topic'?'আলোচ্য বিষয়':yrs(it))+'</div>'+(top?'<div class="wk">'+esc(top)+'</div>':'')+'</div>'+impB(it.imp)+'</a>';
}
async function era(id){
  const e=IDX.sahitya.eras.find(x=>x.id===id);if(!e)return home();
  drawRail('era-'+id);
  if(!e.items.length){main.innerHTML='<div class="chead"><div><h2>'+esc(e.name)+'</h2><div class="en">'+M(e.period||'')+'</div></div></div><p class="empty">এই অংশটি শীঘ্রই যুক্ত হবে।</p>';return}
  const d=await load(B+'sahitya/'+e.file);
  const topics=d.items.filter(x=>x.kind==='topic'),people=d.items.filter(x=>x.kind!=='topic');
  main.innerHTML='<div class="chead"><div><h2>'+esc(d.name)+'</h2><div class="en">'+M(d.period||'')+'</div></div></div>'+
   (d.intro?'<div class="intro">'+(Array.isArray(d.intro)?d.intro.map(M).join('<br>'):M(d.intro))+'</div>':'')+
   (d.tricks&&d.tricks.length?'<div class="trick"><h4>মনে রাখার কৌশল</h4><ul>'+d.tricks.map(t=>'<li>'+M(t)+'</li>').join('')+'</ul></div>':'')+
   (topics.length?'<div class="sec-h"><h2>আলোচ্য বিষয়</h2><span>'+bn(topics.length)+'টি</span></div><div class="wl">'+topics.map((t,i)=>wCard({...t,works:(t.works||[]).map(w=>w.t)},i+1)).join('')+'</div>':'')+
   (people.length?'<div class="sec-h"><h2>কবি-সাহিত্যিক</h2><span>জন্মসাল অনুযায়ী · '+bn(people.length)+' জন</span></div><div class="wl">'+people.map((t,i)=>wCard({...t,works:(t.works||[]).map(w=>w.t)},i+1)).join('')+'</div>':'');
  window.scrollTo(0,0);
}
function findItem(id){for(const e of IDX.sahitya.eras){const i=e.items.findIndex(x=>x.id===id);if(i>-1)return [e,i]}return [null,-1]}
const mcqH=(list,key)=>'<div class="tools"><button type="button" data-all="'+key+'">সব উত্তর দেখাও</button><button type="button" data-reset="'+key+'">আবার শুরু</button><span class="score" id="sc-'+key+'"></span></div>'+
  list.map((m,i)=>'<div class="mcq" data-a="'+m.a+'" data-g="'+key+'"><div class="mq"><span class="pn">'+bn(i+1)+'</span><div>'+M(m.q)+'</div></div><div class="opts">'+m.o.map((o,j)=>'<button type="button" class="opt" data-j="'+j+'">'+'কখগঘ'[j]+'. '+M(o)+'</button>').join('')+'</div>'+(m.e?'<div class="ex">'+M(m.e)+'</div>':'<div class="ex">সঠিক উত্তর: '+M(m.o[m.a])+'</div>')+'</div>').join('');
const wqH=list=>list.map((w,i)=>'<div class="wq"><div class="qq"><span class="pn">'+bn(i+1)+'</span><div>'+M(w.q)+'</div></div><button class="shw" aria-expanded="false" aria-controls="wa-'+i+'">উত্তর দেখুন</button><div class="wa" id="wa-'+i+'" hidden>'+[].concat(w.a).map(p=>'<p>'+M(p)+'</p>').join('')+'</div></div>').join('');
function workH(w){
  return '<div class="wk'+(w.imp>=3?' hot':'')+'"><div class="wt"><b>'+esc(w.t)+'</b>'+(w.k?'<span class="k">'+esc(w.k)+'</span>':'')+(w.y?'<span class="y">'+M(String(w.y))+'</span>':'')+STAR(w.imp)+'</div>'+
   (w.n?'<div class="nt">'+M(w.n)+'</div>':'')+
   (w.lines||[]).map(l=>'<blockquote>'+M(typeof l==='string'?l:l.l)+(l.s?'<small>'+M(l.s)+'</small>':'')+'</blockquote>').join('')+
   (w.q&&w.q.length?'<div class="xq">'+w.q.map(x=>'<div><b>প্র.</b> '+M(x[0])+' <b>উ.</b> '+M(x[1])+'</div>').join('')+'</div>':'')+'</div>';
}
async function item(id){
  const [e,ix]=findItem(id);if(!e)return home();
  drawRail('era-'+e.id);
  const d=await load(B+'sahitya/'+e.file);const it=d.items.find(x=>x.id===id);
  const prev=e.items[ix-1],next=e.items[ix+1];
  const S=[];
  S.push(['p','পরিচিতি',(it.intro?[].concat(it.intro).map(p=>'<p>'+M(p)+'</p>').join(''):'')+(it.pts&&it.pts.length?'<ul class="pts">'+it.pts.map(p=>'<li>'+M(p)+'</li>').join('')+'</ul>':'')]);
  if(it.table)S.push(['t',it.table.title||'তালিকা','<div class="scroll"><table class="tbl"><thead><tr>'+it.table.head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+it.table.rows.map(r=>'<tr>'+r.map(c=>'<td>'+M(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>']);
  if(it.works&&it.works.length)S.push(['k',it.kind==='topic'?'গুরুত্বপূর্ণ গ্রন্থ ও তথ্য':'সাহিত্যকর্ম','<div class="works">'+it.works.map(workH).join('')+'</div>']);
  if(it.mcq&&it.mcq.length)S.push(['m','সম্ভাব্য MCQ',mcqH(it.mcq,it.id)]);
  if(it.wq&&it.wq.length)S.push(['w','লিখিত পরীক্ষার প্রশ্ন',wqH(it.wq)]);
  if(it.disc&&it.disc.length)S.push(['d','আলোচনা','<div class="disc">'+[].concat(it.disc).map(p=>'<p>'+M(p)+'</p>').join('')+'</div>']);
  const facts=(it.facts||[]).map(f=>'<span class="fact"><b>'+esc(f[0])+'</b>'+M(f[1])+'</span>').join('');
  main.innerHTML='<div class="whead i'+(it.imp||0)+'"><div class="crumb"><a href="#era-'+e.id+'">'+esc(e.name)+'</a></div><h2>'+esc(it.name)+'</h2>'+
   (it.alias?'<div class="alias">'+M(it.alias)+'</div>':'')+
   '<div class="facts">'+(it.kind!=='topic'&&(it.b||it.d)?'<span class="fact"><b>জীবনকাল</b>'+yrs(it)+'</span>':'')+facts+'</div>'+
   '<div style="margin-top:10px">'+impB(it.imp)+' <label class="mk" style="display:inline-flex;margin:0 0 0 8px"><input type="checkbox" data-k="'+it.id+'"'+(st.get(it.id)?' checked':'')+'> পড়া শেষ</label></div></div>'+
   '<nav class="subnav">'+S.map(s=>'<a href="#w-'+id+'" data-go="s-'+s[0]+'">'+esc(s[1])+'</a>').join('')+'</nav>'+
   S.map(s=>'<section class="blk" id="s-'+s[0]+'"><h3>'+esc(s[1])+(s[0]==='m'?' <span class="n">'+bn(it.mcq.length)+'</span>':'')+'</h3>'+s[2]+'</section>').join('')+
   '<div class="pn2">'+(prev?'<a href="#w-'+prev.id+'"><small>← আগের</small>'+esc(prev.name)+'</a>':'<span></span>')+(next?'<a class="nx" href="#w-'+next.id+'"><small>পরের →</small>'+esc(next.name)+'</a>':'<span></span>')+'</div>';
  window.scrollTo(0,0);
}
function group(gid){
  const gr=IDX.byakaron.groups.find(x=>x.id===gid);if(!gr)return home();
  drawRail('grp-'+gid);
  main.innerHTML='<div class="chead"><div><h2>'+esc(gr.name)+'</h2><div class="en">'+bn(gr.topics.length)+'টি অধ্যায়</div></div></div>'+(gr.intro?'<div class="intro">'+M(gr.intro)+'</div>':'')+
   '<div class="wl">'+gr.topics.map((t,i)=>'<a class="wc'+(t.imp?' i'+t.imp:'')+'" href="#g-'+t.id+'"'+(t.ready?'':' style="opacity:.55;pointer-events:none"')+'><span class="ord">'+bn(i+1)+'</span><div><h3>'+esc(t.t)+'</h3><div class="yrs">'+(t.ready?esc((t.secs||[]).slice(0,5).join(' · ')):'শীঘ্রই যুক্ত হবে')+'</div></div>'+impB(t.imp)+'</a>').join('')+'</div>';
  window.scrollTo(0,0);
}
async function gtopic(id){
  let gr,t;for(const g of IDX.byakaron.groups){const x=g.topics.find(y=>y.id===id);if(x){gr=g;t=x;break}}
  if(!t||!t.ready)return home();
  drawRail('grp-'+gr.id);
  const d=await load(B+'byakaron/'+t.file);
  const flat=IDX.byakaron.groups.flatMap(g=>g.topics.filter(x=>x.ready));const k=flat.findIndex(x=>x.id===id);
  const prev=flat[k-1],next=flat[k+1];
  const S=d.sections.map((s,i)=>['g'+i,s.h,
    (s.body||[]).map(p=>'<p>'+M(p)+'</p>').join('')+
    (s.rules&&s.rules.length?'<div class="rbox">'+s.rules.map(r=>'<div>'+M(r)+'</div>').join('')+'</div>':'')+
    (s.table?'<div class="scroll"><table class="tbl"><thead><tr>'+s.table.head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+s.table.rows.map(r=>'<tr>'+r.map(c=>'<td>'+M(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'')+
    (s.ex&&s.ex.length?'<ul class="exl">'+s.ex.map(x=>'<li>'+M(x)+'</li>').join('')+'</ul>':'')+
    (s.trick?'<div class="trick"><h4>মনে রাখার কৌশল</h4>'+M(s.trick)+'</div>':'')]);
  if(d.mcq&&d.mcq.length)S.push(['m','সম্ভাব্য MCQ',mcqH(d.mcq,'g-'+id)]);
  if(d.wq&&d.wq.length)S.push(['w','লিখিত পরীক্ষার প্রশ্ন',wqH(d.wq)]);
  main.innerHTML='<div class="whead'+(t.imp?' i'+t.imp:'')+'"><div class="crumb"><a href="#grp-'+gr.id+'">'+esc(gr.name)+'</a></div><h2>'+esc(d.t)+'</h2>'+(d.intro?'<div class="alias">'+M(d.intro)+'</div>':'')+
   '<div style="margin-top:10px">'+impB(t.imp)+' <label class="mk" style="display:inline-flex;margin:0 0 0 8px"><input type="checkbox" data-k="g-'+id+'"'+(st.get('g-'+id)?' checked':'')+'> পড়া শেষ</label></div></div>'+
   '<nav class="subnav">'+S.map(s=>'<a href="#g-'+id+'" data-go="s-'+s[0]+'">'+esc(s[1])+'</a>').join('')+'</nav>'+
   S.map(s=>'<section class="blk" id="s-'+s[0]+'"><h3>'+M(s[1])+'</h3>'+s[2]+'</section>').join('')+
   '<div class="pn2">'+(prev?'<a href="#g-'+prev.id+'"><small>← আগের</small>'+esc(prev.t)+'</a>':'<span></span>')+(next?'<a class="nx" href="#g-'+next.id+'"><small>পরের →</small>'+esc(next.t)+'</a>':'<span></span>')+'</div>';
  window.scrollTo(0,0);
}
function route(){
  const h=decodeURIComponent(location.hash.slice(1));
  let m;
  if((m=/^era-([a-z0-9-]+)$/.exec(h)))return era(m[1]);
  if((m=/^w-([a-z0-9-]+)$/.exec(h)))return item(m[1]);
  if((m=/^grp-([a-z0-9-]+)$/.exec(h)))return group(m[1]);
  if((m=/^g-([a-z0-9-]+)$/.exec(h)))return gtopic(m[1]);
  return home();
}
function score(g){
  const all=[...main.querySelectorAll('.mcq[data-g="'+g+'"]')],done=all.filter(x=>x.classList.contains('done')),ok=done.filter(x=>x.dataset.ok==='1');
  const s=document.getElementById('sc-'+g);if(s)s.textContent=done.length?'সঠিক '+bn(ok.length)+' / '+bn(done.length)+' (মোট '+bn(all.length)+')':'';
}
function reveal(q,j){
  if(q.classList.contains('done'))return;
  const a=+q.dataset.a,bs=q.querySelectorAll('.opt');
  bs[a].classList.add('right');if(j!=null&&j!==a)bs[j].classList.add('wrong');
  q.dataset.ok=(j===a)?'1':'0';q.classList.add('done');
}
main.addEventListener('click',e=>{
  const go=e.target.closest('[data-go]');if(go){e.preventDefault();const t=document.getElementById(go.dataset.go);t&&t.scrollIntoView({behavior:'smooth'});return}
  const o=e.target.closest('.opt');if(o){const q=o.closest('.mcq');reveal(q,+o.dataset.j);score(q.dataset.g);return}
  const all=e.target.closest('[data-all]');if(all){main.querySelectorAll('.mcq[data-g="'+all.dataset.all+'"]').forEach(q=>reveal(q,null));score(all.dataset.all);return}
  const rs=e.target.closest('[data-reset]');if(rs){main.querySelectorAll('.mcq[data-g="'+rs.dataset.reset+'"]').forEach(q=>{q.classList.remove('done');delete q.dataset.ok;q.querySelectorAll('.opt').forEach(b=>b.classList.remove('right','wrong'))});score(rs.dataset.reset);return}
  const b=e.target.closest('.shw');if(b){const p=document.getElementById(b.getAttribute('aria-controls'));const op=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!op));b.textContent=op?'উত্তর দেখুন':'উত্তর লুকান';p.hidden=op}
});
main.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.k;if(k)st.set(k,e.target.checked)});
function search(v){
  v=v.trim().toLowerCase();if(!v){route();return}
  const hits=[];
  IDX.sahitya.eras.forEach(e=>e.items.forEach(it=>{const w=(it.works||[]).filter(x=>x.toLowerCase().includes(v));if(it.name.toLowerCase().includes(v)||w.length)hits.push('<a href="#w-'+it.id+'"><b>'+esc(e.name)+'</b>'+esc(it.name)+(w.length?' — '+esc(w.slice(0,3).join(', ')):'')+'</a>')}));
  IDX.byakaron.groups.forEach(g=>g.topics.forEach(t=>{if(t.ready&&(t.t+' '+(t.secs||[]).join(' ')).toLowerCase().includes(v))hits.push('<a href="#g-'+t.id+'"><b>'+esc(g.name)+'</b>'+esc(t.t)+'</a>')}));
  main.innerHTML='<div class="chead"><div><h2>খোঁজের ফল</h2><div class="en">“'+esc(v)+'” — '+bn(hits.length)+'টি</div></div></div>'+(hits.length?'<div class="toc">'+hits.join('')+'</div>':'<p class="empty">কিছু পাওয়া যায়নি। অন্য বানানে খুঁজুন।</p>');
}
const q=document.getElementById('q');
q.addEventListener('input',()=>search(q.value));
document.getElementById('sf').addEventListener('submit',e=>{e.preventDefault();search(q.value)});
window.addEventListener('hashchange',()=>{q.value='';route()});
load(B+'index.json').then(d=>{IDX=d;route()}).catch(()=>{main.innerHTML='<p class="empty">বিষয়বস্তু লোড করা যায়নি। সাইটটি একটি ওয়েব সার্ভার থেকে খুলুন (যেমন GitHub Pages)।</p>'});
}
