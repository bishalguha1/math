// Regenerates content index files from the content JSON. Run: node tools/build-index.js
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
const rd=p=>JSON.parse(fs.readFileSync(path.join(R,p),'utf8'));
// math
const md='content/math/patiganit';
const ch=fs.readdirSync(path.join(R,md)).filter(f=>/^ch\d+\.json$/.test(f)).sort().map(f=>{const c=rd(md+'/'+f);return {n:c.n,t:c.t,e:c.e,file:f,types:c.types.map(x=>x.t)}});
fs.writeFileSync(path.join(R,md,'index.json'),JSON.stringify({title:'পাটিগণিত',chapters:ch},null,1));
// bangla
const bd='content/bangla';
if(fs.existsSync(path.join(R,bd,'sahitya'))){
  const s=rd(bd+'/sahitya/eras.json');
  for(const e of s.eras){
    const f=bd+'/sahitya/'+e.file;
    if(!fs.existsSync(path.join(R,f))){e.items=[];continue}
    const d=rd(f);
    e.items=(d.items||[]).map(it=>({id:it.id,name:it.name,kind:it.kind||'person',b:it.b,d:it.d,ap:it.ap,per:it.per,imp:it.imp||0,works:(it.works||[]).map(w=>w.t)}));
  }
  const g=fs.existsSync(path.join(R,bd,'byakaron/topics.json'))?rd(bd+'/byakaron/topics.json'):{groups:[]};
  for(const gr of g.groups)for(const t of gr.topics){const f=bd+'/byakaron/'+t.file;t.ready=fs.existsSync(path.join(R,f));if(t.ready){const d=rd(f);t.secs=(d.sections||[]).map(x=>x.h)}}
  fs.writeFileSync(path.join(R,bd,'index.json'),JSON.stringify({sahitya:s,byakaron:g},null,1));
}
console.log('ok',ch.length,'math chapters');
