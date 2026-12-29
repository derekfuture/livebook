import os;ROOT=os.environ.get('LB_ROOT','.')
import pickle,json,math,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from shapely.geometry import Polygon
OUT=ROOT+'/src/lessons/data/'
U=pickle.load(open('U.pkl','rb'));Q=json.load(open('q.json'));PID=dict(NAM=101,GRL=102,SAM=201,AFR=701,MDG=702,ARA=503,EUR=301,IND=501,AUS=801,ANT=802,NZL=806)
CH=[['EUR','MDG'],['AFR','IND','NAM','ANT'],['ARA','GRL','NZL','AUS','SAM']]
W,H,K=2048,1024,4
def raster(gs):
  im=Image.new('L',(W*K,H*K),0);d=ImageDraw.Draw(im);f=lambda r:[((x+180)/360*W*K,(90-y)/180*H*K) for x,y in r.coords]
  for g in gs:
    for p in getattr(U[g],'geoms',[U[g]]):
      if p.is_empty: continue
      d.polygon(f(p.exterior),fill=255)
      for h in p.interiors:
        if Polygon(h).area>0.3: d.polygon(f(h),fill=0)
  a=np.array(im)>0
  if 'ANT' in gs: a[int((90+83.5)/180*H*K):]=True
  pad=np.concatenate([a[:,-64:],a,a[:,:64]],1);sd=nd.distance_transform_edt(pad)-nd.distance_transform_edt(~pad);sd=sd[:,64:-64]
  sd=sd.reshape(H,K,W,K).mean((1,3))/K;return np.clip(128+sd*32,0,255).astype(np.uint8)
im=np.stack([raster(g) for g in CH],-1);Image.fromarray(im).save(OUT+'drift_land.png',optimize=True)
# 边墙：每块的岸线，简化、差分
def rings(u):
  o=[]
  for p in getattr(u,'geoms',[u]):
    if p.area<0.25: continue
    for r in [p.exterior]+[h for h in p.interiors if Polygon(h).area>1.2]:
      c=np.round(np.array(r.simplify(0.09).coords)*20).astype(int).tolist()
      if len(c)<4: continue
      f=[c[0][0],c[0][1]]
      for a,b in zip(c,c[1:]): f+=[b[0]-a[0],b[1]-a[1]]
      o.append(f)
  return o
L={g:rings(U[g]) for g in PID};print({g:sum(len(r)//2 for r in v) for g,v in L.items()})
box={}
for g in PID:
  b=U[g].bounds;box[g]=[math.floor(b[0])-1,max(-90,math.floor(b[1])-1),math.ceil(b[2])+1,min(90,math.ceil(b[3])+1)]
print(box)
T=[float(t) for t in Q];T.sort();q={g:[[round(v,5) for v in Q[f'{t:.1f}'][str(PID[g])]] for t in T] for g in PID}

F,fig=pickle.load(open('fit.pkl','rb'));src=open('trace.py').read();ns={'np':np,'math':math}
exec(src[src.index('def proj'):src.index('def inv')]+src[src.index('def basis'):src.index('F={}')],ns)
hh,ww=fig.shape[:2];r,g,b=[nd.gaussian_filter(fig[...,i].astype(float),0.6) for i in range(3)]
A=((b-g>14)&(r-g>6)&(r<235)).astype(float);B=((g-r>12)&(g-b>5)&(r<235)).astype(float)
sl=np.zeros((hh,ww),bool);sl[int(hh*.86):,int(ww*.57):]=True;A[sl]=0;B[sl]=0
gr=(r+g+b<560)&~sl
B2=nd.binary_closing(B>0,iterations=7)&((B>0)|gr);B=np.maximum(B,B2)          # 压在色块上的字补平
from scipy.ndimage import map_coordinates as mc,zoom
def clean(m):
  lb,n=nd.label(m>0);sz=nd.sum(m>0,lb,range(1,n+1));return np.isin(lb,[i+1 for i,v in enumerate(sz) if v>25]).astype(float)
# 色带在课本上一直画到海岸，描边的蓝线把最后几个像素盖掉了：海里、描边上的每一点，跟着离它最近的那点陆地走（真实海岸和课本画的差几个像素，也就补上了）
A=clean(A);B=clean(B);solid=nd.binary_erosion(~(b-r>30),iterations=3)&~sl;dd,(iy,ix)=nd.distance_transform_edt(~solid,return_indices=True);ext=(~solid)&(dd<13)
for M_ in (A,B):
  near=nd.binary_dilation(M_>0,iterations=2)[iy,ix];M_[ext&near]=1
B[A>0]=0
A=nd.gaussian_filter(A,1.1);B=nd.gaussian_filter(B,1.1)
bx=[-85,-57,55,40];TW,TH=1024,710;lon,lat=np.meshgrid(bx[0]+(np.arange(TW)+.5)/TW*140,bx[3]-(np.arange(TH)+.5)/TH*97)
o=np.zeros((TH,TW,3),np.uint8);af=lon>-34+np.where(lat>5,-0,0)
af=np.where(lat>4,lon>-28,np.where(lat>-15,lon>-20,lon>-10))
for g,m in (('SAM',~af),('AFR',af)):
  c,M=F[g];qq=ns['basis'](ns['proj'](lon[m],lat[m],c),3)@M;xy=[qq[:,1],qq[:,0]]
  for k,L_ in enumerate((A,B)):
    v=mc(L_,xy,order=1,cval=0);o[...,k][m]=np.clip((v-.5)*3*255+128,0,255).astype(np.uint8)
o[(lon>25)&(lat>-12)]=0          # “洲”字留下的残点
Image.fromarray(o).save(OUT+'drift_strata.png',optimize=True)
meso=[(19.1,-31.4),(19.8,-31.5),(23.1,-31.4),(24.2,-29.6),(24.2,-29.4),(24.8,-28.7),(14.1,-21.2),(18.0,-25.8),(18.2,-26.3),(-51.5,-22.0),(-48.0,-23.6),(-47.7,-22.7),(-52.7,-17.2),(-52.1,-17.5),(-50.7,-25.6),(-50.2,-25.1),(-54.6,-30.4),(-56.5,-25.8),(-54.0,-31.9)]
box['EUR']=[-26,-11.6,191,84];box['ANT']=[-180,-90,180,-61]
js='// 大陆漂移的数据，自动生成，请改 tools/geo/drift_prep/。\n// 岸线、每 500 万年各大陆的转动：GPlates Web Service，模型 Müller 等 2019（doi:10.1029/2018TC005462）。Q：[w, x, y, z]，地心坐标，x 朝 0°经线、z 朝北极，把现在的位置转到那时。\n// LINES：岸线（经度、纬度 × 20，后面是差）；BOX：[西, 南, 东, 北]；CH：在 drift_land.png 的哪个通道。MESO：中龙化石的产地，Paleobiology Database（Mesosauridae）；塞阿拉州孤零零的一处没有收。STRATA：drift_strata.png 盖住的范围，照课本图 3.24 描。\n'
js+='export const T = '+json.dumps([int(t) for t in T])+';\nexport const Q = '+json.dumps(q,default=lambda a:__import__('numpy').round(a,5).tolist(),separators=(',',':'))+';\nexport const BOX = '+json.dumps(box)+';\nexport const CH = '+json.dumps({g:i for i,c in enumerate(CH) for g in c})+';\nexport const STRATA = '+json.dumps(bx)+';\nexport const MESO = '+json.dumps(meso)+';\nexport const LINES = '+json.dumps(L,separators=(',',':'))+';\n'
open(OUT+'drift.js','w').write(js)
# ---- 海面以下的大陆边缘：今天水深不到 2000 米、连着大陆的浅海（ETOPO1），分给最近的那块大陆 ----
import csv
rows=[r for i,r in enumerate(csv.reader(open('/tmp/plates/etopo.csv'))) if i>1]
la=np.array(sorted({float(r[0]) for r in rows}));lo=np.array(sorted({float(r[1]) for r in rows}));Z=np.zeros((len(la),len(lo)));ia={v:i for i,v in enumerate(la)};io={v:i for i,v in enumerate(lo)}
for r in rows: Z[ia[float(r[0])],io[float(r[1])]]=float(r[2])
SW,SH=1024,512;gx,gy=np.meshgrid(-180+(np.arange(SW)+.5)/SW*360,90-(np.arange(SH)+.5)/SH*180)
z=mc(Z,[np.interp(gy,la,range(len(la))),np.interp(gx,lo,range(len(lo)))],order=1,mode='nearest')
xyz=np.stack([np.cos(np.radians(gy))*np.cos(np.radians(gx)),np.cos(np.radians(gy))*np.sin(np.radians(gx)),np.sin(np.radians(gy))],-1)
from scipy.spatial import cKDTree
def fine(g):
  im=Image.new('L',(SW,SH),0);d=ImageDraw.Draw(im)
  for p in getattr(U[g],'geoms',[U[g]]):
    if not p.is_empty: d.polygon([((x+180)/360*SW,(90-y)/180*SH) for x,y in p.exterior.coords],fill=255)
  return np.array(im)>0
LD={g:fine(g) for g in PID};G_=list(PID);D=np.stack([cKDTree(xyz[LD[g]]).query(xyz)[0] for g in G_]);own=D.argmin(0);near=D.min(0)<math.radians(8.5)
shal=(z>-2000)&near&~((gx>-33)&(gx<-9)&(gy>58)&(gy<70))&~((gx>-33)&(gx<-20)&(gy>30)&(gy<42))
pad=dict(NAM=[-176,6,-42,86],GRL=[-78,56,-4,86],SAM=[-94,-59,-30,15],AFR=[-29,-41,61,41],MDG=[40,-29,54,-9],ARA=[31,10,63,42],EUR=[-28,-12.4,191,85],IND=[62,1,99,37],AUS=[107,-48,160,4],ANT=[-180,-90,180,-58],NZL=[161,-56,180,-28])
S3=np.zeros((SH,SW,3),np.uint8)
for i,c in enumerate(CH):
  m=np.zeros((SH,SW),bool)
  for g in c:
    s=(shal&(own==G_.index(g)))|LD[g];lb,_=nd.label(s);s=np.isin(lb,np.unique(lb[LD[g]]))&(lb>0);s=nd.binary_opening(s,iterations=1)|LD[g]
    b=pad[g];s&=(((gx>=b[0])&(gx<=b[2]))|(gx+360<=b[2]))&(gy>=b[1])&(gy<=b[3]);m|=s
  sd=nd.distance_transform_edt(m)-nd.distance_transform_edt(~m);sd=nd.gaussian_filter(sd,0.7);S3[...,i]=np.clip(128+sd*32,0,255)
Image.fromarray(S3).save(OUT+'drift_shelf.png',optimize=True)
box=pad;js=__import__('re').sub(r'export const BOX = .*?;\n','export const BOX = '+json.dumps(pad)+';\n',open(OUT+'drift.js').read());js=js.replace('CH：在 drift_land.png 的哪个通道','CH：在 drift_land.png、drift_shelf.png（水深不到 2000 米、连着大陆的浅海，ETOPO1）的哪个通道');open(OUT+'drift.js','w').write(js)
Image.fromarray(S3).resize((1400,700)).save('/tmp/drift/m.png')
