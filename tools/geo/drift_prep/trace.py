import os;ROOT=os.environ.get('LB_ROOT','.')
import fitz,numpy as np,pickle,math
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from scipy.spatial import cKDTree
d=fitz.open(ROOT+'/pdf/地理/人教版/七年级上册.pdf');px=fitz.Pixmap(d,1050);px=fitz.Pixmap(fitz.csRGB,px) if px.n>3 else px
im=np.frombuffer(px.samples,np.uint8).reshape(px.h,px.w,px.n)[...,:3].astype(int);H,W=im.shape[:2];print(W,H)
S=400/72; sx=lambda X:((X*1.0915)/S+280-287)/(474-287)*W; sy=lambda Y:((Y*1.0915)/S+180-180)/(364-180)*H          # 显示坐标 → 图片像素
U=pickle.load(open('U.pkl','rb'))
C={'SAM':((-60,-20),[(160,118,-77.5,8.3),(250,97,-71.7,12.3),(410,195,-50,0.8),(570,345,-35.3,-5.4),(405,540,-42,-22.9),(180,808,-67,-55),(118,265,-81.2,-5),(200,390,-70.4,-18.4),(145,680,-73.6,-42)]),
 'AFR':((18,3),[(600,375,9.6,3.8),(280,718,18.4,-34),(360,790,26,-34),(850,750,51.2,11.6),(755,100,10.8,37),(585,80,-6,35.8),(480,200,-17.4,14.8),(540,798,40.5,-15)])}
def proj(l,b,c):  # 等积方位
  l,b=np.radians(l),np.radians(b);l0,b0=map(math.radians,c);k=np.sqrt(2/(1+np.sin(b0)*np.sin(b)+np.cos(b0)*np.cos(b)*np.cos(l-l0)));return np.stack([k*np.cos(b)*np.sin(l-l0),k*(np.cos(b0)*np.sin(b)-np.sin(b0)*np.cos(b)*np.cos(l-l0))],-1)
def inv(p,c):
  x,y=p[...,0],p[...,1];l0,b0=map(math.radians,c);r=np.hypot(x,y)+1e-12;a=2*np.arcsin(np.clip(r/2,0,1));return np.degrees(l0+np.arctan2(x*np.sin(a),r*np.cos(b0)*np.cos(a)-y*np.sin(b0)*np.sin(a))),np.degrees(np.arcsin(np.clip(np.cos(a)*np.sin(b0)+y*np.sin(a)*np.cos(b0)/r,-1,1)))
sea=(im[...,2]-im[...,0]>70);land=~sea;lb,_=nd.label(land);keep=np.isin(lb,[lb[int(sy(300)),int(sx(300))],lb[int(sy(300)),int(sx(800))]]);edge=nd.binary_dilation(keep)&sea
ys,xs=np.nonzero(edge);B=np.stack([xs,ys],-1).astype(float)
def basis(p,deg):
  x,y=p[:,0],p[:,1];c=[np.ones_like(x),x,y]
  if deg>1:c+=[x*x,x*y,y*y]
  if deg>2:c+=[x**3,x*x*y,x*y*y,y**3]
  return np.stack(c,-1)
F={}
ov=Image.fromarray(im.astype(np.uint8)).resize((W*4,H*4));dr=ImageDraw.Draw(ov)
for g,(c,cp) in C.items():
  A=np.array(cp,float);P=proj(A[:,2],A[:,3],c);I=np.stack([sx(A[:,0]),sy(A[:,1])],-1)
  u=max(getattr(U[g],'geoms',[U[g]]),key=lambda q:q.area);e=np.array([u.exterior.interpolate(t,True).coords[0] for t in np.linspace(0,1,1500)]);E=proj(e[:,0],e[:,1],c)
  M=np.linalg.lstsq(basis(P,1),I,rcond=None)[0];print(g,'控制点误差',np.abs(basis(P,1)@M-I).mean().round(1));deg=1;T=cKDTree(B)
  for it in range(60):
    deg=1 if it<20 else 2 if it<45 else 3;q=basis(E,int(M.shape[0]==6)+1+2*int(M.shape[0]==10))@M;dd,j=T.query(q);lim=np.percentile(dd,85);k=dd<=lim
    M=np.linalg.lstsq(np.vstack([basis(E[k],deg),basis(P,deg)*0.5]),np.vstack([B[j[k]],I*0.5]),rcond=None)[0]
  q=basis(E,3)@M;print(g,'贴合误差 像素',np.median(T.query(q)[0]).round(2),'图宽',W)
  dr.line([tuple(v*4) for v in q],fill='red',width=3);F[g]=(c,M)
ov.save('ov.png');pickle.dump((F,im),open('fit.pkl','wb'))
