import json,urllib.request,urllib.parse
d=json.load(open('/tmp/drift/c_MULLER2019.json'));import math
def area(r):
  a=0
  for (x1,y1),(x2,y2) in zip(r,r[1:]+r[:1]): a+=math.radians(x2-x1)*(2+math.sin(math.radians(y1))+math.sin(math.radians(y2)))
  return abs(a/2)*6371**2
polys=[]
for f in d['features']:
  g=f['geometry'];gs=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
  for p in gs: polys.append(p[0])
polys.sort(key=area,reverse=True);print(len(polys),[round(area(p)/1e6,1) for p in polys[:20]],sum(map(len,polys)))
def post(pts):
  q='https://gws.gplates.org/reconstruct/assign_points_plate_ids'
  r=urllib.request.Request(q,data=urllib.parse.urlencode({'points':','.join(f'{x:.3f},{y:.3f}' for x,y in pts),'model':'MULLER2019'}).encode());return json.loads(urllib.request.urlopen(r,timeout=90).read())
r=post([(-60,-10),(20,0),(121,23.7),(110,30),(78,20)]);print(r)
json.dump(polys,open('/tmp/drift/polys.json','w'))
