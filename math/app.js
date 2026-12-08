/* গণিত: chapter rail, type sheets with worked example and practice. Content: content/math/patiganit/*.json */
{
const {bn,esc,M,store,load}=window.SITE;
const BASE='content/math/patiganit/';
const st=store('pg-done');
const main=document.getElementById('main'),rail=document.getElementById('rail');
let IDX=null;
const id=(c,t)=>'ch-'+String(c).padStart(2,'0')+(t!=null?'-t'+(t+1):'');
const solH=(s,a)=>'<div class="sol">'+s.map(l=>l.startsWith('# ')?'<span class="ln nt">'+M(l.slice(2))+'</span>':'<span class="ln">'+M(l)+'</span>').join('')+(a?'<span class="ln"><span class="ans">উত্তর: '+M(a)+'</span></span>':'')+'</div>';
function drawRail(cur){
  rail.innerHTML=IDX.chapters.map(c=>{const d=c.types.filter((t,i)=>st.get(id(c.n,i))).length;
   return '<a href="#'+id(c.n)+'" class="'+(c.n===cur?'on':'')+'"><span class="no">'+bn(c.n)+'</span><span class="nm">'+esc(c.t)+'</span><span class="pc'+(d===c.types.length?' done':'')+'">'+bn(d)+'/'+bn(c.types.length)+'</span></a>'}).join('');
}
function typeH(c,t,i){
  const k=id(c.n,i);
  return '<article class="sheet" id="'+k+'"><div class="sh"><span class="tag">টাইপ '+bn(i+1)+'</span><h3>'+M(t.t)+'</h3><label class="mk"><input type="checkbox" data-k="'+k+'"'+(st.get(k)?' checked':'')+'> আয়ত্ত করেছি</label></div>'+
  (t.f?'<div class="rule"><b>কৌশল/সূত্র:</b> '+M(t.f)+'</div>':'')+
  '<div class="ex"><div class="lbl">নমুনা অঙ্ক</div><div class="qq">'+M(t.q)+'</div><div class="lbl">সমাধান</div>'+solH(t.s,t.a)+'</div>'+
  '<div class="prs"><div class="lbl">অনুশীলনী — একই টাইপের ৩টি অঙ্ক</div>'+t.p.map((p,j)=>
   '<div class="pr"><div class="ph"><span class="pn">'+bn(j+1)+'</span><div class="qq">'+M(p.q)+(p.x?'<span class="tw">একটু ভিন্ন</span>':'')+'</div></div>'+
   '<button class="shw" aria-expanded="false" aria-controls="'+k+'-p'+j+'">সমাধান দেখুন</button><div id="'+k+'-p'+j+'" hidden>'+solH(p.s,p.a)+'</div></div>').join('')+'</div></article>';
}
async function show(){
  const h=decodeURIComponent(location.hash.slice(1));
  const m=/^ch-(\d+)(?:-t(\d+))?$/.exec(h);
  const meta=IDX.chapters.find(x=>x.n===(m?+m[1]:IDX.chapters[0].n))||IDX.chapters[0];
  drawRail(meta.n);
  let c;try{c=await load(BASE+meta.file)}catch(e){main.innerHTML='<p class="empty">অধ্যায়টি লোড করা যায়নি।</p>';return}
  main.innerHTML='<div class="chead"><span class="big">'+bn(String(c.n).padStart(2,'0'))+'</span><div><h2>'+esc(c.t)+'</h2><div class="en">'+esc(c.e)+' · মোট '+bn(c.types.length)+'টি টাইপ</div></div></div>'+
   (c.intro?'<div class="intro">'+M(c.intro)+'</div>':'')+
   '<div class="toc">'+c.types.map((t,i)=>'<a href="#'+id(c.n,i)+'" class="'+(st.get(id(c.n,i))?'ok':'')+'"><b>'+bn(i+1)+'</b>'+M(t.t)+'</a>').join('')+'</div>'+
   c.types.map((t,i)=>typeH(c,t,i)).join('');
  const el=m&&m[2]?document.getElementById(h):null;
  if(el){el.scrollIntoView();el.classList.add('hit');setTimeout(()=>el.classList.remove('hit'),1600)}else window.scrollTo(0,0);
  const a=rail.querySelector('.on');a&&a.scrollIntoView({block:'nearest',inline:'nearest'});
}
main.addEventListener('click',e=>{const b=e.target.closest('.shw');if(!b)return;const p=document.getElementById(b.getAttribute('aria-controls'));const o=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!o));b.textContent=o?'সমাধান দেখুন':'সমাধান লুকান';p.hidden=o});
main.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.k;if(!k)return;st.set(k,e.target.checked);drawRail(+k.slice(3,5));const t=main.querySelector('.toc a[href="#'+k+'"]');t&&t.classList.toggle('ok',e.target.checked)});
function search(v){
  v=v.trim();if(!v){show();return}
  const hits=[];IDX.chapters.forEach(c=>c.types.forEach((t,i)=>{if((c.t+' '+c.e+' '+t).toLowerCase().includes(v.toLowerCase()))hits.push([c,t,i])}));
  main.innerHTML='<div class="chead"><div><h2>খোঁজের ফল</h2><div class="en">“'+esc(v)+'” — '+bn(hits.length)+'টি টাইপ</div></div></div>'+
   (hits.length?'<div class="toc">'+hits.map(([c,t,i])=>'<a href="#'+id(c.n,i)+'"><b>'+bn(c.n)+'.'+bn(i+1)+'</b>'+esc(c.t)+' — '+M(t)+'</a>').join('')+'</div>':'<p class="empty">কিছু পাওয়া যায়নি। অন্য শব্দে খুঁজুন।</p>');
}
const q=document.getElementById('q');
q.addEventListener('input',()=>search(q.value));
document.getElementById('sf').addEventListener('submit',e=>{e.preventDefault();search(q.value)});
window.addEventListener('hashchange',()=>{q.value='';show()});
load(BASE+'index.json').then(d=>{IDX=d;show()}).catch(()=>{main.innerHTML='<p class="empty">বিষয়বস্তু লোড করা যায়নি। সাইটটি একটি ওয়েব সার্ভার থেকে খুলুন (যেমন GitHub Pages)।</p>'});
}
