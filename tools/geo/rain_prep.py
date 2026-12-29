# 世界年降水量数据：GPCC normals_1991_2020_v2022_05.nc（opendata.dwd.de，doi:10.5676/DWD_GPCC/CLIM_M_V2022_050，解压在当前文件夹）；GPCP precip.mon.ltm.1991-2020.nc（downloads.psl.noaa.gov，存成 gpcp.nc）；陆地范围用 plates_prep.py 说的 etopo.csv。
import netCDF4 as nc,numpy as np
d=nc.Dataset('normals_1991_2020_v2022_05.nc');P=np.ma.filled(d['precip'][:],np.nan).astype(float);P[P<0]=np.nan;lat=d['lat'][:];print(lat[:2])
if lat[0]<0: P=P[:,::-1]
ann=P.sum(0);print('南极有没有',np.isfinite(ann[300:]).sum(),'最大',np.nanmax(ann))
def deg(a):
  b=a.reshape(180,2,360,2).transpose(0,2,1,3).reshape(180,360,4);import warnings;warnings.simplefilter('ignore');return np.nanmean(b,-1)
A=deg(ann)
g=nc.Dataset('gpcp.nc');gp=g['precip'][:];gl=g['lat'][:];go=g['lon'][:];mon=np.array([31,28.25,31,30,31,30,31,31,30,31,30,31]);G=(np.ma.filled(gp,np.nan)*mon[:,None,None]).sum(0);print('gpcp',G.shape,gl[:2],go[:2])
np.savez('a.npz',A=A,G=G,gl=np.array(gl),go=np.array(go))
def row(la,lo0=-180,lo1=180): i=int(90-la);return [(l+.5,A[i,l+180]) for l in range(lo0,lo1) if np.isfinite(A[i,l+180])]
for la in (0.5,-0.5,23.5,-23.5,50.5,45.5,52.5,75.5,70.5): 
  r=row(la);v=[x for _,x in r];print(la,len(v),'中位',round(np.median(v)),'>=1000:',round(np.mean(np.array(v)>=1000),2),'<200',round(np.mean(np.array(v)<200),2))
for la,seg in ((-23.5,[(-72,-40),(13,36),(113,152)]),(23.5,[(-17,38),(38,60),(68,92),(92,121),(-113,-97),(-107,-74)]),(50.5,[(-6,143)]),(45.5,[(-2,150)])):
  for a,b in seg: print(la,a,b,[(int(l),round(v)) for l,v in row(la,a,b)][::(6 if b-a>60 else 2)])
import csv,base64
from scipy.ndimage import map_coordinates as mc
rows=[r for i,r in enumerate(csv.reader(open('/tmp/plates/etopo.csv'))) if i>1]
la=np.array(sorted({float(r[0]) for r in rows}));lo=np.array(sorted({float(r[1]) for r in rows}));Z=np.zeros((len(la),len(lo)));ia={v:i for i,v in enumerate(la)};io={v:i for i,v in enumerate(lo)}
for r in rows: Z[ia[float(r[0])],io[float(r[1])]]=float(r[2])
L,B=np.meshgrid(np.arange(360)-179.5,89.5-np.arange(180));z=mc(Z,[np.interp(B,la,range(len(la))),np.interp(L,lo,range(len(lo)))],order=1,mode='nearest')
G2=np.hstack([G[:,-1:],G,G[:,:1]]);gi=mc(G2,[np.interp(B,np.array(gl),range(72)),(L%360-1.25)/2.5+1],order=1,mode='nearest')
m=(B<-60)&(z>0);A[m]=gi[m];w=np.cos(np.radians(B[m]));o=np.argsort(gi[m]);print('南极洲 面积加权中位',gi[m][o][np.searchsorted(np.cumsum(w[o]),w.sum()/2)],'<200 占',(w*(gi[m]<200)).sum()/w.sum())
v=np.where(np.isfinite(A),np.clip(np.round(np.sqrt(np.nan_to_num(A))*3)+1,1,255),0).astype(np.uint8);print('max',np.nanmax(A),(v>0).sum())
import os;OUT=os.environ.get('LB_ROOT','.')+'/'
js='// 世界年降水量，1° 一格（陆地），自动生成，请改 tools/geo/rain_prep.py。\n// 南纬 60° 以北：GPCC 1991—2020 年平均（doi:10.5676/DWD_GPCC/CLIM_M_V2022_050）；南极洲：GPCP 1991—2020 年平均（NOAA PSL）。从 89.5°N、179.5°W 起，一行一行往南；0 是没有数据，否则年降水量 = ((v − 1) / 3)² 毫米。\nexport default \''+base64.b64encode(v.tobytes()).decode()+"';\n"
open(OUT+'src/lessons/data/rain.js','w').write(js);import gzip;print(len(js),len(gzip.compress(js.encode())))
