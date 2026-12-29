import json,math,collections,sys
sys.argv=['x'];exec(open('/tmp/drift/get.py').read().split("r=post([")[0])
from shapely.geometry import Polygon
pts=[]
for p in polys:
  try:
    q=Polygon(p).buffer(0);c=q.representative_point();pts.append((c.x,c.y))
  except Exception: pts.append(p[0])
ids=[]
for i in range(0,len(pts),300): ids+=post(pts[i:i+300])
json.dump(ids,open('ids.json','w'));A=collections.Counter();N=collections.Counter();ex={}
for p,i,c in zip(polys,ids,pts): A[i]+=area(p)/1e6;N[i]+=1;ex.setdefault(i,(round(c[0]),round(c[1])))
for i,a in A.most_common(75): print(i,round(a,3),N[i],ex[i],end=' ; ')
