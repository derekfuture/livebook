import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasMap, mesh } from './archBench.js';
import { drawCaption } from './richText.js';

export const tilt = .29, tau = Math.PI * 2;
export const normal = a => new T.Vector2(Math.cos(a), Math.sin(a));
export const tangent = a => new T.Vector2(Math.sin(a), -Math.cos(a));
export const along = (a, d, t) => normal(a).multiplyScalar(d).addScaledVector(tangent(a), t);
const finish = (color, metalness = .32, roughness = .42, map = null) =>
  new T.MeshStandardMaterial({color, metalness, roughness, map});
const solid = (p, w, h, d, r, mat, x, y, z) =>
  mesh(p, new RoundedBoxGeometry(w,h,d,2,r), mat,x,y,z);
function disk(parent, r, depth, mat, x, y, z, sides = 96) {
  const geo = new T.CylinderGeometry(r,r,depth,sides);
  geo.rotateX(Math.PI/2);
  return mesh(parent,geo,mat,x,y,z);
}
function sector(start, end, inner, outer, depth) {
  const s = new T.Shape();
  s.absarc(0,0,outer,start,end,false);
  s.absarc(0,0,inner,end,start,true);
  s.closePath();
  return new T.ExtrudeGeometry(s,{depth,curveSegments:64,bevelEnabled:true,bevelSegments:2,bevelSize:.009,bevelThickness:.009});
}
function grit() {
  return canvasMap(768,768,(ctx,w,h)=>{
    let seed=101;
    const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const pixels=ctx.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const r=Math.hypot(x-w/2,y-h/2);
      const grain=(rnd()-.5)*57+(rnd()>.982?55:0)+Math.sin(r*.75)*3+Math.cos(r*.058)*4;
      const i=4*(y*w+x);
      pixels.data.set([87+grain,83+grain,81+grain,255],i);
    }
    ctx.putImageData(pixels,0,0);
    for(let i=0;i<200;i++){
      ctx.beginPath();const a=rnd()*tau;
      ctx.arc(w/2,h/2,50+rnd()*325,a,a+.08+rnd()*.32);
      ctx.strokeStyle='rgba(224,211,185,.09)';ctx.stroke();
    }
  });
}
function cutMetal(round) {
  return canvasMap(512,512,(c,w,h)=>{
    const im=c.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=Math.atan2(y-h/2,x-w/2),r=Math.hypot(x-w/2,y-h/2);
      const polish=round ? 42*Math.cos(2*a+.8)+14*Math.sin(5*a)+9*Math.cos(r*1.9)
        : 31*Math.sin(y/h*5)+8*Math.sin(y*1.53+x*.02)+5*Math.cos(x*.013);
      const v=157+polish+4*Math.sin(x*74.7+y*11.3);
      im.data.set([v*.96,v,v*1.02,255],4*(y*w+x));
    }
    c.putImageData(im,0,0);
  });
}
export function makeGrinder(root) {
  const rig=new T.Group();root.add(rig);rig.scale.setScalar(.093);
  const face=new T.Group();rig.add(face);face.position.set(-.10,1.77,.04);face.rotation.x=-tilt;
  const enamel=finish(0xa9bcb0,.12,.55), rim=finish(0xc3d0c4,.12,.55), iron=finish(0x283335), steel=finish(0xa8b5b8,.61),
    brass=finish(0xc5a574,.55), dark=finish(0x21282a), black=finish(0x323b38);
  const casting=canvasMap(192,192,(c,w,h)=>{
    c.fillStyle='#dddcd6';c.fillRect(0,0,w,h);
    let seed=415;
    for(let i=0;i<7200;i++){
      seed=Math.imul(1664525,seed)+1013904223>>>0;
      const x=seed%w,y=(seed>>>12)%h;
      c.fillStyle=i%3?'rgba(255,255,255,.23)':'rgba(62,67,62,.18)';c.fillRect(x,y,1.5,1.2);
    }
  });
  casting.wrapS=casting.wrapT=T.RepeatWrapping;casting.repeat.set(2,2);
  for(const mat of [enamel,rim]){mat.map=casting;mat.bumpMap=casting;mat.bumpScale=.009;}
  // Cast foot, motor cradle and a machined work rest.
  solid(rig,2.62,.13,1.02,.06,enamel,.22,.165,0);
  for(const x of [-.92,1.36])for(const z of [-.36,.36]){
    solid(rig,.30,.11,.30,.045,black,x,.056,z);
    const bolt=disk(rig,.06,.036,steel,x,.247,z,6);bolt.rotation.x=-Math.PI/2;
  }
  const stand=new T.Shape();
  stand.moveTo(-.80,.22);stand.quadraticCurveTo(-.46,.46,-.49,1.49);
  stand.quadraticCurveTo(-.39,1.93,.37,1.72);stand.quadraticCurveTo(.52,.56,.72,.30);
  stand.lineTo(.74,.22);stand.closePath();
  mesh(rig,new T.ExtrudeGeometry(stand,{depth:.48,bevelSize:.06,bevelThickness:.055,bevelSegments:3}),enamel,0,0,-.5);
  disk(face,.63,.72,enamel,0,0,-.58);
  for(let i=0;i<6;i++)disk(face,.66,.026,iron,0,0,-.92+i*.091);
  const wheel=new T.Group();face.add(wheel);wheel.position.z=.15;
  const grain=grit(), stone=finish(0xffffff,.09,.94,grain);
  disk(wheel,1,.215,stone,0,0,-.11);
  mesh(wheel,new T.CircleGeometry(1,144),stone,0,0,.002);
  const flange=new T.Group();face.add(flange);flange.position.z=.15;
  disk(flange,.367,.048,iron,0,0,.012);
  disk(flange,.32,.033,finish(0xffffff,.28,.39,cutMetal(true)),0,0,.047);
  for(const r of [.255,.278,.303])mesh(flange,new T.TorusGeometry(r,.004,5,80),iron,0,0,.066);
  disk(wheel,.145,.07,brass,0,0,.089,6);
  disk(wheel,.077,.018,iron,0,0,.13);
  const guard=new T.Group();face.add(guard);guard.position.z=.15;
  const guardParts=[];
  for(let i=0;i<3;i++){
    const part=new T.Group();guard.add(part);guardParts.push(part);
    const start=1.92+(4.63-1.92)*i/3,end=1.92+(4.63-1.92)*(i+1)/3;
    mesh(part,sector(start,end,1.04,1.15,.29),enamel,0,0,-.26);
    mesh(part,sector(Math.max(1.96,start),Math.min(4.59,end),1.099,1.128,.017),brass,0,0,.080);
    mesh(part,sector(start,end,.88,1.15,.038),rim,0,0,.03);
    for(const a of [2.02,2.75,3.54,4.50]){
      if(a<start||a>=end)continue;
      const p=normal(a).multiplyScalar(1.016);
      disk(part,.043,.022,steel,p.x,p.y,.081,6);
      disk(part,.019,.012,dark,p.x,p.y,.095);
    }
  }
  solid(rig,.84,.085,.53,.024,steel,1.05,.92,.06);
  for(const x of [.80,1.27]){
    const screw=disk(rig,.035,.012,iron,x,.969,.09,16);screw.rotation.x=-Math.PI/2;
    solid(rig,.042,.005,.008,.002,steel,x,.977,.09);
  }
  solid(rig,.15,.68,.16,.032,steel,1.03,.56,-.04);
  // The near edge of the steel blank coincides with the mathematical line.
  const bar=new T.Group();face.add(bar);
  solid(bar,1.83,.120,.11,.013,finish(0xffffff,.25,.44,cutMetal(false)),0,.060,.018);
  solid(bar,1.79,.016,.011,.004,iron,0,.100,.079);
  const key=solid(rig,.25,.17,.085,.026,finish(0xb75235),1.30,.40,.43);
  solid(rig,.32,.24,.085,.03,steel,1.30,.38,.364);
  const plaque=mesh(rig,new T.PlaneGeometry(3.2,.358),new T.MeshBasicMaterial(),.1,.19,.70);
  plaque.rotation.x=-.18;
  function engrave(s){
    // “发现|下一步”：两行；没有竖线就是一行。
    const tex=canvasMap(1700,190,(c,w,h)=>{
      c.fillStyle='#f7f1e2';c.fillRect(0,0,w,h);
      c.strokeStyle='#d9cba8';c.lineWidth=3;c.strokeRect(4,4,w-8,h-8);
      const [big,small]=s.split('|');
      const row=(line,y,size,color)=>{c.save();c.translate(0,y-h/2);drawCaption(c,line,w,h,{size,two:size,margin:40,oneRow:true,color});c.restore();};
      if(small){row(big,61,62,'#9a4a12');row(small,133,54,'#3a332a');}else row(big,h/2,66,'#3a332a');
    });
    plaque.material.map?.dispose();plaque.material.map=tex;plaque.material.needsUpdate=true;
  }
  function placeBar(a,d,slide=0){
    const p=along(a,d,slide);bar.position.set(p.x,p.y,.082);bar.rotation.z=a-Math.PI/2;
  }
  return {rig,face,wheel,bar,key,guard,guardParts,engrave,placeBar};
}

// Each strip lies on n·x = 1. The middle is brightest where the strip touches the wheel.
export const samples=64;

// First positive intersection of the spark ray with the annular steel shell.
export function guardDistance(a, rotation){
  const inner=Math.sqrt(1.04**2-1),outer=Math.sqrt(1.15**2-1);
  const rel=t=>(a-Math.atan(t)-rotation)%tau;
  const entry=(rel(inner)+tau)%tau;
  if(entry>=1.92&&entry<=4.63)return inner;
  const delta=(((a-rotation-4.63)%tau)+tau)%tau;
  if(delta>Math.atan(outer)||delta<Math.atan(inner))return Infinity;
  return Math.tan(delta);
}
export function makeEnvelope(face){
  const pos=[],colors=[],levels=[-.76,-.27,0,.27,.76],tints=[0xc06a1c,0xe88a24,0xffd98a,0xf09a34,0xc06a1c];
  for(let i=0;i<samples;i++){
    const a=i*tau/samples,n=normal(a);
    for(let j=0;j<levels.length-1;j++)for(const [k,side] of [[j,-1],[j,1],[j+1,-1],[j+1,-1],[j,1],[j+1,1]]){
      const p=along(a,1,levels[k]).addScaledVector(n,.0074*side*(Math.abs(levels[k])>.7?.3:1));
      pos.push(p.x,p.y,.153);const c=new T.Color(tints[k]);colors.push(c.r,c.g,c.b);
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.85,depthWrite:false});
  mat.depthTest=false;const shape=mesh(face,geo,mat);shape.renderOrder=1;
  const index=new T.Uint16BufferAttribute(new Uint16Array(pos.length/3),1);
  geo.setIndex(index);geo.setDrawRange(0,0);
  const seen=new Set(),per=(levels.length-1)*6;
  function mark(a){
    const k=(Math.round(a/tau*samples)%samples+samples)%samples;
    if(seen.has(k))return;
    const offset=seen.size*per;seen.add(k);
    for(let j=0;j<per;j++)index.array[offset+j]=k*per+j;
    index.needsUpdate=true;geo.setDrawRange(0,seen.size*per);
  }
  return {shape,seen,mark,clear(){seen.clear();geo.setDrawRange(0,0);},light(f){mat.opacity=.8+.2*f;mat.color.setScalar(1+.35*f);}};
}
