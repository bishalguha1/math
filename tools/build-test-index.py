import json,os
base='content/math/test/'
pg=json.load(open('content/math/patiganit/index.json'))['chapters']
out={"chapters":[]}
for c in pg:
    f='ch%02d.json'%c['n'];p=base+f
    cnt=len(json.load(open(p))['items']) if os.path.exists(p) else 0
    out['chapters'].append({"n":c['n'],"t":c['t'],"file":f if cnt else None,"count":cnt})
json.dump(out,open(base+'index.json','w'),ensure_ascii=False,indent=1)
print(sum(c['count'] for c in out['chapters']))
