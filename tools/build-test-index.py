import json,os
base='content/math/test/'
pg=json.load(open('content/math/patiganit/index.json'))['chapters']
ALG=[(101,'বীজগাণিতিক সূত্রাবলি'),(102,'উৎপাদকে বিশ্লেষণ'),(103,'বীজগাণিতিক ল.সা.গু, গ.সা.গু ও ভগ্নাংশ'),
     (104,'এক ও দুই চলকের সমীকরণ'),(105,'দ্বিঘাত সমীকরণ'),(106,'অসমতা'),(107,'সূচক'),(108,'লগারিদম'),
     (109,'সমান্তর ও গুণোত্তর ধারা'),(110,'সেট'),(111,'বিন্যাস ও সমাবেশ'),(112,'সম্ভাবনা'),(113,'ফাংশন'),(114,'পরিসংখ্যান')]
out={"chapters":[]}
def add(n,t,sec,no):
    f='ch%02d.json'%n;p=base+f
    cnt=len(json.load(open(p))['items']) if os.path.exists(p) else 0
    out['chapters'].append({"n":n,"no":no,"t":t,"sec":sec,"file":f if cnt else None,"count":cnt})
for c in pg: add(c['n'],c['t'],'পাটিগণিত',c['n'])
for i,(n,t) in enumerate(ALG,1): add(n,t,'বীজগণিত',i)
json.dump(out,open(base+'index.json','w'),ensure_ascii=False,indent=1)
print(sum(c['count'] for c in out['chapters']))
