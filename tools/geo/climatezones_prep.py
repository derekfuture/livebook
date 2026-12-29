# 世界气候类型的数据。在数据文件夹里运行：LB_ROOT=<仓库> python3 climatezones_prep.py
# 需要：normals_1991_2020_v2022_10.nc（GPCC，opendata.dwd.de，doi:10.5676/DWD_GPCC/CLIM_M_V2022_100）；grid_10min_tmp.dat.gz、grid_10min_pre.dat.gz（CRU CL 2.0，crudata.uea.ac.uk/cru/data/hrg/tmc）；/tmp/plates/etopo.csv（见 plates_prep.py）。
# 分类：类型照课本图 4.24 取色；课本图上太小、没画到的地方，用逐月气温、降水和海拔判断。
import netCDF4 as nc,gzip
import numpy as np
d=nc.Dataset('normals_1991_2020_v2022_10.nc');P=np.ma.filled(d['precip'][:],np.nan).astype(float);P[P<0]=np.nan
if d['lat'][0]<0:P=P[:,::-1]
a=np.loadtxt(gzip.open('grid_10min_tmp.dat.gz'));i=(90-a[:,0]).astype(int);j=(a[:,1]+180).astype(int);S=np.zeros((12,180,360));C=np.zeros((180,360));np.add.at(C,(i,j),1)
for m in range(12):np.add.at(S[m],(i,j),a[:,2+m])
np.savez('tp.npz',T=np.where(C>0,S/np.maximum(C,1),np.nan),P=P)
import csv,numpy as np,os
D=np.load('tp.npz');T,P=D['T'],D['P'][:,:180,:360]
rows=[r for i,r in enumerate(csv.reader(open('/tmp/plates/etopo.csv'))) if i>1]
la=np.array(sorted({float(r[0]) for r in rows}));lo=np.array(sorted({float(r[1]) for r in rows}));ia={v:i for i,v in enumerate(la)};io={v:i for i,v in enumerate(lo)};Z=np.zeros((len(la),len(lo)))
for r in rows:Z[ia[float(r[0])],io[float(r[1])]]=float(r[2])
iy=np.abs(la[:,None]-(89.5-np.arange(180))[None]).argmin(0);ix=np.abs(lo[:,None]-(np.arange(360)-179.5)[None]).argmin(0)
def box(k):
  E=np.zeros((180,360))
  for i in range(180):
    a=Z[(la>89.5-i-k)&(la<89.5-i+k)]
    for j in range(360):E[i,j]=a[:,(lo>j-179.5-k)&(lo<j-179.5+k)].mean()
  return E
E=box(.5);np.savez('elev.npz',E=E)
# 气温缺的格子（海边）用邻近的补
from math import inf
def fill(A,m,n=3):
  A=A.copy()
  for _ in range(n):
    B=np.stack([np.roll(A,s,ax) for s,ax in((1,1),(-1,1),(1,2),(-1,2))]);import warnings;warnings.simplefilter('ignore');f=np.nanmean(B,0);h=np.isnan(A)&m;A[h]=f[h]
  return A
land=np.isfinite(P).all(0);T=fill(T,np.broadcast_to(land,T.shape));ok=land&np.isfinite(T).all(0)
LA=89.5-np.arange(180)[:,None]*np.ones((1,360));LO=np.arange(360)[None]-179.5+0*LA
a,p=T.mean(0),P.sum(0);mx,mn=T.max(0),T.min(0);dry=P.min(0);n=LA>=0
su=np.where(n,P[3:9].sum(0),p-P[3:9].sum(0));wi=p-su
JJA=np.where(n,P[5:8].sum(0),P[[11,0,1]].sum(0));DJF=np.where(n,P[[11,0,1]].sum(0),P[5:8].sum(0))
c=np.zeros((180,360),int);AL=np.abs(LA)
asia=(LO>66)&(LO<150)&(LA>5)
def put(m,k):
  global c;c=np.where((c==0)&m&ok,k,c)
asl=(E>2500)&((LA<45)|(LO<0))
put(asl&(np.abs(LA)<60),10)
put(mx<10,11)
hot=(mn>=15)
put((a>=17)&(p<np.where(su>.65*p,300,250))&(AL<36),4)
put((a>=17)&(LO>112)&(LO<155)&(LA<-19)&(LA>-31)&(p<380),4)
put((a>=15)&(LO>14)&(LO<25)&(LA<-18)&(LA>-32)&(p<330),4)
put(hot&(dry>=50)|hot&(p>1450)&(AL<8)&(np.sort(P,0)[:3].mean(0)>=42),1)
put((LO>70)&(LO<93)&(LA>20)&(LA<30)&(mn>=9)&(p>650),3)
put((LO>98)&(LO<123)&(LA>=23)&(LA<34)&(mn>=0)&(mx>=20)&(p>700),5)
put(hot&asia&(LO<125)&(LA<27)&(p>700),3)
put(hot,2)
put((AL>28)&(AL<47)&(mn>-1)&(mn<15)&(mx>=20)&(DJF>1.6*JJA)&(p>250),6)
put((mn>=8)&(AL<28)&(p>=350),2)
put((mn>=0)&(mx>=22)&(p>=650)&(AL<41)&(AL>20),5)
put((mn>-1.5)&(mx<22.5)&(p>450)&(AL>38),7)
put((LO>104)&(LO<146)&(LA>32)&(LA<54)&(p>420)&(JJA>2.5*DJF)&(mn<0.5),8)
put(ok,9)
c[(LA<-60)&(E>0)]=11;c[(LA>60)&(c==0)&(LO>-60)&(LO<-15)&(E>200)]=11
# 零散的单格并到周围去
for _ in range(2):
  k=np.stack([sum(np.roll(np.roll(c==t,a,0),b,1) for a in(-1,0,1) for b in(-1,0,1)) for t in range(1,12)]);m=k.argmax(0)+1;own=np.take_along_axis(k,np.maximum(c-1,0)[None],0)[0];c=np.where((c>0)&(own<=2)&(k.max(0)>=4),m,c)
c=np.where((c==7)&(LO>16)&(LO<45),9,c);c=np.where((c==2)&(LO>104)&(LO<118)&(LA>21)&(LA<26),5,c)
# ---- 类型照课本图 4.24：先把课本图对到经纬度上（岸线、回归线、极圈上的 40 个点），再取颜色；取不到的小岛和极地用上面算的 ----
from PIL import Image
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import uniform_filter
from scipy.spatial import cKDTree
im=np.array(Image.open('book.png').convert('RGB')).astype(int)          # 七上 PDF 第 91 页，fitz clip=(36,145,464,402)，330 dpi，只在本地用，不进仓库
CP=[(20,-34.8,408,816),(-5.6,36,307,268),(-17.4,14.7,193,447),(51.3,11.8,510,487),(80.7,7.5,652,508),(77.5,8,637,505),(103.8,1.4,768,548),(121,23.7,870,415),(109.7,19.2,808,435),(156.7,51,1048,250),(190.3,66,1165,150),(142.5,-10.7,978,630),(146.8,-42,1002,815),(115,-34.3,850,765),(114,-22,833,715),(173,-34.5,1133,773),(168.5,-46.6,1098,845),(279.2,25.2,1640,368),(250,22.9,1525,385),(325.2,-7.5,1890,610),(293,-55.5,1590,965),(197,54.8,1217,218),(51,37,566,308),(51,47,575,243),(-19,65,416,75),(25.7,71,590,82),(49.3,-12,503,645),(45.2,-25.5,500,740),(150,66.5,1040,153),(150,23.5,1017,420),(150,-23.5,1017,704),(-30,23.5,165,352),(330,23.5,1868,350),(-30,-23.5,165,768),(330,-23.5,1868,768),(-30,66.5,397,58),(330,66.5,1640,60),(-30,0,120,560),(330,0,1913,560),(150,0,1017,560)]
CC=np.array(CP,float);dl=(CC[:,0]-150)/180;la=CC[:,1]/90
bx=lambda d,l:np.stack([d,d**3,d*l**2,d**3*l**2,d*l**4],-1);by=lambda d,l:np.stack([l,l**3,l*d**2,l**3*d**2,l*d**4],-1)
kx=np.linalg.lstsq(bx(dl,la),CC[:,2]-1017,rcond=None)[0];ky=np.linalg.lstsq(by(dl,la),CC[:,3]-560,rcond=None)[0]
rx=CC[:,2]-1017-bx(dl,la)@kx;ry=CC[:,3]-560-by(dl,la)@ky
rbf=RBFInterpolator(np.stack([dl,la],-1),np.stack([rx,ry],-1),smoothing=.0005,kernel='linear')
c0=c;LO=np.arange(360)-179.5;LA=89.5-np.arange(180);G,H=np.meshgrid(np.where(LO<-30,LO+360,LO),LA);q=np.stack([(G.ravel()-150)/180,H.ravel()/90],-1)
off=rbf(q);X=1017+bx(q[:,0],q[:,1])@kx+off[:,0];Y=560+by(q[:,0],q[:,1])@ky+off[:,1]
COL=np.array([(0,170,104),(130,204,184),(182,219,157),(225,239,212),(247,233,146),(252,191,141),(245,138,138),(244,161,199),(252,214,230),(80,137,202),(193,180,218)])
dist=((im[:,:,None]-COL[None,None])**2).sum(-1);lab=np.where(dist.min(-1)<160,dist.argmin(-1)+1,0);lab[1010:]=0
# 细碎的线条像素不算：3×3 里至少 6 个同色
from scipy.ndimage import uniform_filter
L2=np.zeros_like(lab)
for k in range(1,12):L2[uniform_filter((lab==k).astype(float),3)>.6]=k
from scipy.spatial import cKDTree
yy,xx=np.nonzero(L2);t=cKDTree(np.stack([xx,yy],-1));dd,ii=t.query(np.stack([X,Y],-1));book=L2[yy[ii],xx[ii]].reshape(180,360);dd=dd.reshape(180,360);land=c0>0
c=np.where(land&(LA[:,None]>-60)&(LA[:,None]<74)&(dd<45),book,c0);print('离得远、没取到',(land&(dd>=45)&(abs(LA[:,None])<60)).sum(),'和算的一样',(c==c0)[land].mean())
np.savez('zone.npz',c=c,T=T,P=P,E=E)
C=[(200,228,245),(0,163,100),(120,205,180),(170,215,150),(225,238,205),(250,235,130),(250,190,130),(240,135,125),(240,155,200),(250,210,228),(75,130,200),(190,180,220)]
N='- 雨林 草原 热季风 热沙漠 亚热带 地中海 海洋性 温季风 大陆 高原 寒带'.split()
import base64,json,os
# 三条线上的降水用 CRU CL 2.0，和气温同一套、同一个年代；GPCC 在乍得北部站点太少，插出来偏多好几倍，只用来判断课本图上没画到的小地方
b=np.loadtxt(gzip.open('grid_10min_pre.dat.gz'));i=(90-b[:,0]).astype(int);j=(b[:,1]+180).astype(int);n=np.zeros((180,360));np.add.at(n,(i,j),1);Q=np.zeros((12,180,360))
for m in range(12):np.add.at(Q[m],(i,j),b[:,2+m])
Q=np.where(n>0,Q/np.maximum(n,1),P)
sah=(LA[:,None]>14)&(LA[:,None]<20)&(np.arange(360)[None]>162)&(np.arange(360)[None]<219)&(c==2)&(Q.sum(0)<120);c=np.where(sah,4,c)          # 撒哈拉南边：一年不到 120 毫米的归热带沙漠，地图和地条一起改
L={'africa':('n',19.5,-34.5,79.5),'eurasia':('e',50.5,-5.5,140.5),'asia':('n',110.5,-7.5,74.5)};out={}
for k,(d,f,a0,b0) in L.items():
  v=np.arange(a0,b0+.1);R=[]
  for x in v:
    i,j=(int(90-x),int(f+180)) if d=='n' else (int(90-f),int(x+180))
    q=int(c[i,j]);q=0 if E[i,j]<-12 else q
    if k=='africa':q={-31.5:4,-30.5:4,43.5:9,53.5:9}.get(x,q)          # 图上的窄边：照这一格的气温、降水归到紧挨着的那一类
    if k=='asia' and x in(20.5,21.5):q=3          # 雷州半岛：课本图上和海南岛一样
    R.append([q]+([int(round(q)) for q in T[:,i,j]]+[int(round(q)) for q in Q[:,i,j]] if c[i,j] else []))
  out[k]=dict(dir=d,at=f,from_=a0,to=b0,cells=R)
z=base64.b64encode(c.astype(np.uint8).tobytes()).decode()
js='// 世界气候类型：三条线上的逐月气温（℃）、降水（毫米），和全世界的类型（1° 一格，照课本图 4.24 描）。自动生成，请改 tools/geo/climatezones_prep.py。\n// 降水、气温都是 CRU CL 2.0（1961—1990 年平均，New 等 2002）。cells：[类型, 12 个月气温, 12 个月降水]，海上只有 [0]。\nexport const LINES = '+json.dumps(out,separators=(',',':')).replace('from_','from')+';\n// 从 89.5°N、179.5°W 起一行一行往南\nexport const ZONES = \''+z+'\';\n'
p=os.environ.get('LB_ROOT','.')+'/src/lessons/data/climatezones.js';open(p,'w').write(js);import gzip;print(len(js),len(gzip.compress(js.encode())))
for k in ('africa','eurasia','asia'):print(k,[(int(L[k][2]+i),r[1:13],r[13:]) for i,r in enumerate(out[k]['cells']) if i%13==4])
