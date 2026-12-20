#!/usr/bin/env python3
"""Build content/english/*.json from tools/src/eng/*.json.
Words get exam tags from master_syn.json (headwords found in job-exam questions of the
Master English book, synonym/antonym chapters) merged with hand-written tags."""
import json,re,glob,os
R=os.path.dirname(os.path.abspath(__file__))+'/..'
S=R+'/tools/src/eng/'
O=R+'/content/english/'
os.makedirs(O,exist_ok=True)
def L(f): return json.load(open(S+f))
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
def ordn(n):
    n=int(n); suf='th' if 10<=n%100<=13 else {1:'st',2:'nd',3:'rd'}.get(n%10,'th'); return f'{n}{suf}'
def yr(y):
    y=int(y); return 2000+y if y<=26 else (1900+y if y>=90 else None)
MS=L('master_syn.json')
def mtags(w):
    m=MS.get(w.lower())
    if not m: return []
    t=[]
    for c in m['c']:
        if c.startswith('BCS') and c[3:].isdigit() and 1<=int(c[3:])<=50: t.append(ordn(c[3:])+' BCS')
    ys=sorted({yr(y) for y in m['y'] if y.isdigit() and yr(y)})
    ys=', '.join(str(y) for y in ys)
    if 'BANK' in m['c']: t.append('ব্যাংক'+(f' ({ys})' if ys and 'JOB' not in m['c'] else ''))
    if 'JOB' in m['c']: t.append('সরকারি চাকরি'+(f' ({ys})' if ys else ''))
    return t
def clean(it):
    for k in ('exbn',):
        if it.get(k): it[k]=re.sub(r'\.$','।',it[k].strip())
    return it
def dedupe_tags(t):
    out=[]
    for x in t:
        if x not in out: out.append(x)
    return out
decks=[]
# words
seen=set();words=[]
for f in sorted(glob.glob(S+'words_*.json')):
    for it in json.load(open(f)):
        k=it['w'].lower()
        if k in seen: continue
        seen.add(k);it=clean(it)
        it['t']=dedupe_tags((it.get('t') or [])+mtags(it['w']))
        if not it['t']: it.pop('t')
        it['id']='w-'+slug(it['w']);words.append(it)
words.sort(key=lambda x:x['w'].lower())
def deck(id,items,prefix,meta):
    ids=set()
    for it in items:
        it=clean(it)
        if 'id' not in it:
            i=prefix+slug(it['w'])
            while i in ids: i+='-2'
            it['id']=i
        ids.add(it['id'])
    json.dump({'id':id,'items':items},open(O+id+'.json','w'),ensure_ascii=False,separators=(',',':'))
    m=dict(meta);m.update(id=id,file=id+'.json',n=len(items),exam=sum(1 for x in items if x.get('t')))
    decks.append(m)
deck('words',words,'w-',dict(g='শব্দভান্ডার',ic='≈',t='Synonym & Antonym',k='শব্দ · অর্থ · সমার্থক · বিপরীত',intro='প্রতিটি শব্দের কার্ডে বাংলা অর্থ, ব্যবহারের বাক্য, Synonym (≈) ও Antonym (≠) একসাথে। আলাদা আলাদা তালিকা মুখস্থ না করে একটি শব্দকে তার পরিবারসহ চিনুন।'))
idi=L('idioms.json')
deck('idioms',idi,'i-',dict(g='শব্দভান্ডার',ic='❝',t='Idioms',k='বাগধারা · অর্থ · উৎস',intro='প্রতিটি idiom-এর বাংলা অর্থ, পরীক্ষার ইংরেজি অর্থ ও বাক্য। যেখানে আছে, 💡 চিহ্নে idiom-টির পেছনের ছবি বা গল্প — ছবিটা মনে থাকলে অর্থও মনে থাকে।'))
gv=L('gv.json')
for it in gv:
    if it['w']=='get along with': it['ca']='along'
deck('gv',gv,'g-',dict(g='Phrases',ic='↗',t='Group Verbs',k='Phrasal verb · particle',intro='Particle-এর মূল অর্থ ধরে শিখুন: up = শেষ/বৃদ্ধি, out = বাইরে/শেষ হয়ে যাওয়া, off = বিচ্ছিন্ন/বন্ধ, down = কমা/ভেঙে পড়া। উপরের particle বোতামে একই particle-এর verbগুলো একসাথে দেখুন, কিন্তু কুইজে মিশিয়ে অনুশীলন করুন।'))
pr=[x for x in L('prep.json') if x['w']!='comprise']
for it in pr:
    if it['w']=='consist of': it['note']='comprise of ভুল — হয় comprise (preposition ছাড়া), নয় consist of।'
deck('prep',pr,'p-',dict(g='Phrases',ic='⌖',t='Appropriate Preposition',k='শব্দ + নির্দিষ্ট preposition',intro='কোন শব্দের পরে কোন preposition বসে — এগুলো শব্দজোড় হিসেবে মুখস্থ করুন (adhere to, identical with)। কাছাকাছি জোড়গুলোর ⚠ নোট খেয়াল করুন।'))
deck('foreign',L('foreign.json'),'f-',dict(g='Phrases',ic='Æ',t='Foreign Phrases',k='Latin · French',intro='আক্ষরিক অর্থ আগে, তারপর প্রচলিত অর্থ। পরীক্ষায় কম আসে, কিন্তু অল্প পরিশ্রমে নম্বর।'))
ow=L('oneword.json')
for it in ow: it['id']='o-'+slug(it['w'])
deck('oneword',ow,'o-',dict(g='Phrases',ic='①',t='One-word Substitution',k='সংজ্ঞা → এক শব্দ',intro='বাঁ দিকের সংজ্ঞা দেখে এক শব্দটি মনে করুন। -cide (হত্যা), -logy (বিদ্যা), omni- (সব), miso- (বিদ্বেষ) ধরনের মূল দিয়ে মনে রাখা সহজ।'))
json.dump({'decks':decks},open(O+'index.json','w'),ensure_ascii=False,indent=1)
for d in decks: print(d['id'],d['n'],'tagged',d['exam'])
