# 中国的气候（八上 第二章第二节）的数据：东亚一带的海拔、逐月气温和降水，都取自 CRU CL 2.0（1961—1990 年平均，10 分格）。
# 在放着 grid_10min_elv/tmp/pre.dat.gz 的文件夹里运行：python3 monsoonland_prep.py <仓库>；来源 crudata.uea.ac.uk/cru/data/hrg/tmc
import gzip,sys,base64,numpy as np
W,E,S,N=72,138,15,55
def load(f): return np.loadtxt(gzip.open(f))
def box(a,step,cols):
  ny,nx=round((N-S)/step),round((E-W)/step); m=(a[:,0]>S)&(a[:,0]<N)&(a[:,1]>W)&(a[:,1]<E); a=a[m]; i=((N-a[:,0])/step).astype(int).clip(0,ny-1); j=((a[:,1]-W)/step).astype(int).clip(0,nx-1); C=np.zeros((ny,nx)); np.add.at(C,(i,j),1); O=[]
  for c in cols: Q=np.zeros((ny,nx)); np.add.at(Q,(i,j),a[:,c]); O.append(np.where(C>0,Q/np.maximum(C,1),np.nan))
  return np.array(O)
def fill(A,n):
  import warnings; warnings.simplefilter('ignore')
  for _ in range(n):
    P=np.pad(A,((0,0),(1,1),(1,1)),constant_values=np.nan); B=np.nanmean(np.stack([P[:,1+y:P.shape[1]-1+y,1+x:P.shape[2]-1+x] for y in(-1,0,1) for x in(-1,0,1) if x or y]),0); A=np.where(np.isnan(A),B,A)
  return np.nan_to_num(A,nan=0)
el=load('grid_10min_elv.dat.gz'); Z=box(el,1/6,[2])[0]*1000; land=np.isfinite(Z)
z=np.where(land,np.clip(np.sqrt(np.clip(np.nan_to_num(Z),0,7000))/np.sqrt(7000)*254+1,1,255),0).round().astype(np.uint8)
T=fill(box(load('grid_10min_tmp.dat.gz'),.5,range(2,14)),6); p=load('grid_10min_pre.dat.gz'); P=fill(box(p,.5,range(2,14)),6)
t=np.clip((T+45)*3,0,255).round().astype(np.uint8); q=np.clip(np.sqrt(np.clip(P,0,1000))*8,0,255).round().astype(np.uint8)
b=lambda a:base64.b64encode(a.tobytes()).decode()
open(sys.argv[1]+'/src/lessons/data/monsoonland.js','w').write(f"// 东亚一带的海拔、逐月气温和降水。由 tools/geo/monsoonland_prep.py 生成；来源 CRU CL 2.0（1961—1990 年平均）。\n// z：{z.shape[1]}×{z.shape[0]}，0 是海，(v-1)/254 平方 × 7000 米；t、p：12 个月 × {t.shape[2]}×{t.shape[1]}，v/3-45 ℃，(v/8)² 毫米\nexport default {{ W: {W}, E: {E}, S: {S}, N: {N}, zx: {z.shape[1]}, zy: {z.shape[0]}, nx: {t.shape[2]}, ny: {t.shape[1]}, z: '{b(z)}', t: '{b(t)}', p: '{b(q)}' }};\n")
for n,la,lo in[('漠河',52.97,122.5),('哈尔滨',45.75,126.6),('北京',39.9,116.4),('武汉',30.6,114.3),('广州',23.1,113.3),('乌鲁木齐',43.8,87.65),('吐鲁番',42.95,89.2),('拉萨',29.65,91.1)]:
  i,j=int((N-la)*2),int((lo-W)*2); print(n,'1月%.1f 7月%.1f 年降水%.0f'%(T[0,i,j],T[6,i,j],P[:,i,j].sum()),'月',P[:,i,j].round().astype(int))
