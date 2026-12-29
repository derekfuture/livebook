import json,numpy as np,math
from PIL import Image,ImageDraw
from shapely.geometry import Polygon
from shapely.ops import unary_union
polys=json.load(open('polys.json'));ids=json.load(open('ids.json'))
exec(open('get.py').read().split('polys=[]')[0].split("import math")[1].join(['import math','']) if 0 else '')
G=['NAM','GRL','SAM','AFR','MDG','ARA','EUR','IND','AUS','ANT','NZL'];PID=dict(NAM=101,GRL=102,SAM=201,AFR=701,MDG=702,ARA=503,EUR=301,IND=501,AUS=801,ANT=802,NZL=806)
AF={701,714,715,709,712,713,706,708,711,7250}
def grp(i,x,y):
  if y<-60: return 'ANT'
  if y<-45 and 60<x<80: return None
  if y>60 and -56<x<-19 and not(-25<x<-13 and y<67): return 'GRL'
  if 79<x<82.5 and 5<y<10.2: return 'IND'
  if 38<x<44 and 9.5<y<16 and i!=503: return 'AFR'
  if (32.2<x<36.8 and 27<y<33.4) or (50<x<61 and 21<y<26.6 and i!=501): return 'ARA'
  if x<-168 and y>60 and i!=101: return 'EUR'
  if i==702: return 'MDG'
  if i==102: return 'GRL'
  if i==503: return 'ARA'
  if i==501: return 'IND'
  if -30<x<62 and i in AF: return 'AFR'
  if -20<x<52 and -36<y<34 and not(x>33 and y>12): return 'AFR'
  if -92<x<-32 and y<12.8 and not (x<-76.9 and y>8.4) : return 'SAM'
  if x<-50 and y>7: return 'NAM' if not(x<-172 or (x<-140 and y<50 )) else None
  if x>112 and y<-10 and x<154.5 or (128<x<152 and y<0): return 'AUS'
  if 165<x<179.5 and -48<y<-34: return 'NZL'
  if x>155 and y<30 or x<-120 : return None
  if x<-20: return 'NAM' if False else ('EUR' if y>60 else None)
  return 'EUR' if y>-11.5 else None
out={g:[] for g in G};lost=[]
for p,i in zip(polys,ids):
  q=Polygon(p).buffer(0)
  if q.is_empty: continue
  c=q.representative_point();g=grp(i,c.x,c.y)
  a=q.area*math.cos(math.radians(c.y))*12364
  if i==806 and g: g='NZL'
  if g: out[g].append(q)
  elif a>3000: lost.append((i,round(c.x),round(c.y),round(a)))
print('没归组的大块',lost)
U={g:unary_union([q.buffer(0.02) for q in v]).buffer(-0.02) for g,v in out.items()}
for g,u in U.items(): print(g,round(u.area),len(getattr(u,'geoms',[u])),[round(b) for b in u.bounds])
import pickle;pickle.dump(U,open('U.pkl','wb'))
