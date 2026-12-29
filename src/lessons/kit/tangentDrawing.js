import * as T from 'three';
import { canvasMap, mesh } from './archBench.js';
import { glowTexture } from './props.js';
import { along, normal, tangent, tau } from './grindingWheel.js';

const gold=0xffc83d, blue=0x58c4dd, teal=0x5cd0b3, white=0xfff2cd;
const ink=(c,opacity=1)=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:opacity<1,opacity,depthWrite:false});
const strip=new T.PlaneGeometry(1,1);
const zero=new T.Vector2();
const vNormal=p=>new T.Vector2(p.y,-p.x).normalize();
function stroke(parent,color,size=.012) {
  const g=new T.Group();parent.add(g);
  for(const [w,z,c,opacity] of [[3.7,0,0x241d1a,.47],[2.7,.001,color,.62],[1,.002,white,1]]){
    const line=mesh(g,strip,ink(c,opacity),.5,0,z);line.scale.y=w*size;
    line.material.transparent=true;line.material.depthTest=false;
    line.renderOrder=2+Math.round(z*1000);
  }
  return g;
}
function segment(g,a,b,z=.161) {
  g.position.set(a.x,a.y,z);g.rotation.z=Math.atan2(b.y-a.y,b.x-a.x);
  g.scale.x=Math.max(.00001,a.distanceTo(b));
}
function knob(parent,r,c){
  const m=mesh(parent,new T.SphereGeometry(r,24,12),ink(c));m.scale.z=.28;
  const core=mesh(m,new T.CircleGeometry(r*.46,24),ink(0xfff7df),0,0,r+.001);
  m.material.transparent=true;m.material.depthTest=false;m.renderOrder=9;
  core.material.transparent=true;core.material.depthTest=false;core.renderOrder=10;return m;
}
function label(parent,color){
  const mat=new T.SpriteMaterial({transparent:true,depthTest:false,depthWrite:false});
  const sp=new T.Sprite(mat);parent.add(sp);sp.renderOrder=12;
  return (txt,p,size=.11)=>{
    if(innerWidth<760)size*=1.35;          // 手机上字大一档
    sp.visible=!!txt;if(!txt)return;
    if(sp.userData.text!==txt){
      const tex=canvasMap(Math.max(96,Math.ceil(txt.length*63+36)),118,(c,w,h)=>{
        c.font='italic 600 82px Georgia,"Times New Roman",serif';c.textAlign='center';c.textBaseline='middle';
        c.lineJoin='round';c.lineWidth=9;c.strokeStyle='#24312f';c.strokeText(txt,w/2,h*.53);
        c.fillStyle=color;c.fillText(txt,w/2,h*.53);
      });
      mat.map?.dispose();mat.map=tex;mat.needsUpdate=true;sp.userData.text=txt;
    }
    sp.scale.set(size*mat.map.image.width/mat.map.image.height,size,1);sp.position.set(p.x,p.y,.201);
  };
}
function setSquare(face){
  const g=new T.Group();face.add(g);
  const shape=new T.Shape();shape.moveTo(0,0);shape.lineTo(.76,0);shape.lineTo(0,-.48);shape.closePath();
  const hole=new T.Path();hole.moveTo(.11,-.09);hole.lineTo(.11,-.30);hole.lineTo(.46,-.09);hole.closePath();shape.holes.push(hole);
  const body=mesh(g,new T.ExtrudeGeometry(shape,{depth:.019,bevelEnabled:false}),ink(0xf1b657,.82));
  const edges=new T.LineSegments(new T.EdgesGeometry(body.geometry),new T.LineBasicMaterial({color:0x84562b}));body.add(edges);
  const marks=[];
  for(let i=1;i<21;i++){const x=i*.032;marks.push(x,0,.022,x,i%5===0?-.051:-.026,.022);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(marks,3));
  g.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0x604525})));return g;
}
const setPos=(obj,p,z)=>obj.position.set(p.x,p.y,z);
export function makeDrawing(face){
  const line=stroke(face,gold), radius=stroke(face,blue),distance=stroke(face,teal,.009),
    op=stroke(face,teal,.009),right=[stroke(face,blue,.009),stroke(face,blue,.009)];
  const origin=knob(face,.050,blue),contact=knob(face,.043,gold),P=knob(face,.046,teal),other=knob(face,.039,gold);
  const square=setSquare(face);
  const labels=Object.fromEntries(['O','A','P','r','d','l','angle','op'].map(k=>[k,label(face,
    ['O','r','angle'].includes(k)?'#9fe9fc':['P','op','d'].includes(k)?'#a4f3d9':'#ffdf92')]));
  const ring=mesh(face,new T.RingGeometry(.983,1.016,144),ink(gold,.76),0,0,.155);
  ring.material.depthTest=false;ring.renderOrder=5;
  const sparkCount=52, sparkPos=new Float32Array(18*sparkCount),sparkColor=[];
  for(let i=0;i<sparkCount;i++){
    for(const k of [0,1,2,2,1,3]){
      const c=new T.Color(k<2?0xc36d33:i%3?0xffbd61:0xfff7cb);
      sparkColor.push(c.r,c.g,c.b);
    }
  }
  const sparkGeo=new T.BufferGeometry();sparkGeo.setAttribute('position',new T.BufferAttribute(sparkPos,3).setUsage(T.DynamicDrawUsage));
  sparkGeo.setAttribute('color',new T.Float32BufferAttribute(sparkColor,3));
  const sparks=mesh(face,sparkGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.95,depthWrite:false,depthTest:false}));
  sparks.frustumCulled=false;sparks.renderOrder=7;sparks.userData.noFrame=true;
  const hot=new T.Sprite(new T.SpriteMaterial({map:glowTexture(),color:0xffad45,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending}));
  hot.renderOrder=8;face.add(hot);
  const flashPos=[];
  for(let i=0;i<15;i++){const n=normal(i*tau/15);flashPos.push(n.x*.055,n.y*.055,0,n.x*(i%2?.135:.19),n.y*(i%2?.135:.19),0);}
  const flashGeo=new T.BufferGeometry();flashGeo.setAttribute('position',new T.Float32BufferAttribute(flashPos,3));
  const flash=new T.LineSegments(flashGeo,new T.LineBasicMaterial({color:0xffcd68,transparent:true,depthWrite:false,depthTest:false}));flash.renderOrder=11;face.add(flash);
  let beatAt=-10000;
  function burst(p){setPos(flash,p,.212);beatAt=performance.now();}
  function emit(a,on,t,frozen,limit=Infinity){
    sparks.visible=on;hot.visible=on&&!frozen;
    if(on){
      const u=tangent(a),q=normal(a);
      setPos(hot,q,.195);hot.scale.setScalar(.21+.048*Math.cos(t*57));
      for(let i=0;i<sparkCount;i++){
        const phase=(i*.6180339+t*(.55+(i%7)*.09))%1;
        const head=Math.min(limit,phase*(.55+(i%13)*.096));
        const tail=Math.max(0,head-(frozen?.12:.038)-(i%6)*.023);
        // Parallel rays from the contact across the thickness of the abrasive disk.
        const z=.15-(i%9)*.026;
        for(let k=0;k<6;k++){
          const leading=k===2||k===3||k===5, pos=leading?head:tail;
          const side=(k===0||k===2||k===3?-1:1)*(leading?.0048:.0012);
          const j=i*18+k*3;
          sparkPos[j]=q.x*(1+side)+u.x*pos;sparkPos[j+1]=q.y*(1+side)+u.y*pos;sparkPos[j+2]=z;
        }
      }
      sparkGeo.attributes.position.needsUpdate=true;
    }
    const f=Math.min(1,(performance.now()-beatAt)/780);flash.visible=f<1;
    if(f<1){flash.scale.setScalar(.65+f*1.3);flash.material.opacity=1-f;}
  }
  // 牌子上沿以下不画，免得线和火星压住字。
  const floor=-1.24;
  const reach=a=>{const q=normal(a),u=tangent(a);return u.y<-.01?(floor-q.y)/u.y:Infinity;};
  function render(s,progress=1){
    const a=s.a,n=normal(a),u=tangent(a),A=n.clone(),foot=along(a,s.d,0);
    const approach=s.step==='approach',select=s.step==='property', reverse=['square','draw','ignite','lit'].includes(s.step);
    const sweep=['sweep','guard','end'].includes(s.step), comp=s.step==='compare', rad=s.step==='radius';
    const connected=s.step==='end'||comp||s.step==='property'||reverse;
    const delta=1-s.d*s.d,half=Math.sqrt(Math.max(0,delta));
    const atContact=approach&&delta>=0;
    setPos(origin,zero,.163);setPos(contact,approach?along(a,s.d,half):A,.17);
    contact.visible=approach?atContact:true;
    other.visible=approach&&delta>0;if(other.visible)setPos(other,along(a,s.d,-half),.17);
    const letter=reverse||sweep?'B':'A', vp=sweep||reverse;
    labels.O('O',new T.Vector2(-.087,-.087),.142);
    labels.A(contact.visible&&(!approach||delta===0)?letter:null,A.clone().addScaledVector(n,vp?.105:-.14).addScaledVector(u,-.10),.145);
    const base=along(a,s.d,0);
    let first=-1.02,last=1.15;
    if(s.step==='extend'){first=.38-s.ext;last=1.27;}
    if(s.step==='draw'){first=0;last=s.draw;}
    if(s.step==='ignite'){first*=progress;last=s.draw+(last-s.draw)*progress;}
    if(s.step==='freeze'){first=-.90;last=.92;}
    if(sweep){first=-.70;last=.83;}
    line.visible=!['freeze','square'].includes(s.step);
    if(!approach){
      if(u.y<-.01)last=Math.min(last,(floor-base.y)/u.y);
      if(u.y>.01)first=Math.max(first,(floor-base.y)/u.y);
    }
    if(line.visible)segment(line,base.clone().addScaledVector(u,first),base.clone().addScaledVector(u,last),.158);
    labels.l(line.visible&&!sweep&&s.step!=='extend'&&!(s.step==='draw'&&s.draw<.12)?'l':null,base.clone().addScaledVector(u,last>.45||s.step==='draw'?last:first).addScaledVector(n,.065),.14);
    ring.visible=select;
    radius.visible=approach||connected||rad;
    let radEnd=A;
    if(approach)radEnd=normal(a+1.10);
    if(s.step==='square')radEnd=A.clone().multiplyScalar(progress);
    if(rad)radEnd=new T.Vector2(s.rx,s.ry);
    if(radius.visible)segment(radius,zero,radEnd);
    // The loose end of the radius can be picked up again where it was let go.
    if(rad&&radEnd.length()>.12){other.visible=true;setPos(other,radEnd,.17);}
    let measure=null;
    if(approach)measure='r = '+radEnd.length().toFixed(2);
    else if(s.step==='property'||(comp&&s.p===0))measure='OP = OA = '+A.length().toFixed(2);
    else if(comp)measure='OA = '+A.length().toFixed(2);
    else if(['ignite','lit'].includes(s.step))measure='d = r = '+Math.abs(A.dot(n)).toFixed(2);
    // Reserve room for the horizontal text on the outside of each measured segment.
    const side=approach?normal(a-.47):u.clone().multiplyScalar(comp&&s.p<0?1:-1);
    const space=measure?.length||0;
    const padding=.065+Math.abs(side.x)*space*.028+Math.abs(side.y)*.055;
    labels.r(measure,radEnd.clone().multiplyScalar(.55).addScaledVector(side,padding),.122);
    distance.visible=approach;
    if(approach)segment(distance,zero,foot,.157);
    labels.d(approach?'d = '+foot.length().toFixed(2):null,foot.clone().multiplyScalar(.62).addScaledVector(u,.24),.122);
    const pt=along(a,1,s.p),gap=pt.distanceTo(A);
    P.visible=comp;op.visible=comp&&gap>.002;
    if(comp){setPos(P,pt,.183);segment(op,zero,pt,.166);}
    labels.P(comp&&gap>.09?'P':null,pt.clone().addScaledVector(n,.11),.143);
    labels.op(comp&&gap>.09?'OP = '+pt.length().toFixed(2):null,pt.clone().multiplyScalar(.59).addScaledVector(vNormal(pt),s.p<0?-.34:.34),.122);
    const showRight=connected&&!['square','draw'].includes(s.step);
    right.forEach(r=>r.visible=showRight);
    const ca=A.clone().addScaledVector(n,-.13),cb=ca.clone().addScaledVector(u,.13);
    if(showRight){segment(right[0],ca,cb,.168);segment(right[1],cb,A.clone().addScaledVector(u,.13),.168);}
    labels.angle(showRight&&(!comp||s.p===.54)?Math.round(n.angleTo(u)*180/Math.PI)+'°':null,ca.clone().addScaledVector(u,.26).addScaledVector(n,-.09),.129);
    square.visible=s.step==='square'||s.step==='draw';
    if(square.visible){square.rotation.z=a-Math.PI/2;square.position.set(s.sx,s.sy,.33);}
  }
  return {render,reach,emit,burst,origin,contact,other,P,line,square,ring};
}
