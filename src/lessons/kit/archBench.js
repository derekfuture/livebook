import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI = Math.PI;
export const span = 37, rise = 7.23;
export const radius = ((span / 2) ** 2 + rise ** 2) / (2 * rise);
export const spring = 1 - rise / radius;
export const half = span / (2 * radius);
export const tilt = 22 * PI / 180;

export function canvasMap(w, h, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  paint(canvas.getContext('2d'), w, h);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
function patina(kind) {
  let seed = 71429;
  const rand = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const n=32,lattice=Array.from({length:n*n},()=>rand()-.5);
  function noise(x,y,period){
    const xx=x/period,yy=y/period,ix=Math.floor(xx),iy=Math.floor(yy);
    const smooth=t=>t*t*(3-2*t),u=smooth(xx-ix),v=smooth(yy-iy);
    const at=(i,j)=>lattice[(j%n)*n+i%n];
    return (at(ix,iy)*(1-u)+at(ix+1,iy)*u)*(1-v)+(at(ix,iy+1)*(1-u)+at(ix+1,iy+1)*u)*v;
  }
  return canvasMap(512, 512, (c, w, h) => {
    const img = c.createImageData(w, h);
    const base = { stone: [177, 159, 132], wood: [108, 65, 42], cloth: [27, 61, 70] }[kind];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      let n = (rand() - .5) * 28;
      if(kind==='stone')n+=noise(x,y,32)*27+noise(x,y,8)*14;
      if (kind === 'wood') {
        const vein=y+6*Math.sin(x*.008+y*.026)+1.3*Math.sin(x*.024+y*.014);
        n=n*.43 + 12*noise(x*.2,y,16) + 8*Math.sin(.15*vein) + 5*Math.sin(.34*vein) + 3*Math.sin(1.5*vein);
      }
      if (kind === 'cloth') n = n*.3 + 4*Math.sin(x*2)*Math.cos(y*1.56) - 10*Math.hypot(x/w-.4,y/h-.4);
      for (let k=0;k<3;k++) img.data[i+k] = base[k]+n;
      img.data[i+3]=255;
    }
    c.putImageData(img,0,0);
    if(kind==='cloth'){
      const g=c.createRadialGradient(w*.42,h*.38,18,w*.5,h*.52,w*.57);
      g.addColorStop(0,'rgba(140,172,159,.19)');g.addColorStop(.71,'rgba(14,31,36,.06)');g.addColorStop(1,'rgba(7,19,23,.54)');
      c.fillStyle=g;c.fillRect(0,0,w,h);
    }
    if (kind === 'stone') {
      for(let j=0;j<12;j++) {
        const y=j*h/12, bw=w/5;
        for(let i=-1;i<6;i++){
          const x=(i+(j%2)*.5)*bw;
          c.fillStyle='rgba(75,60,45,'+(rand()*.13)+')';c.fillRect(x,y,bw,h/12);
          c.fillStyle='#6d675a';c.fillRect(x,y,bw,2);c.fillRect(x,y,1.6,h/12);
          c.fillStyle='#d8cbb2';c.fillRect(x+1,y+2,bw-2,1.4);
        }
      }
    }
  });
}
const finish = (color, metalness=0, map=null) => new T.MeshStandardMaterial({color,map,roughness:metalness ? .42 : .86,metalness});
const shape = xy => new T.Shape(xy.map(p => new T.Vector2(...p)));
function extrude(s, depth, bevel=.003) {
  return new T.ExtrudeGeometry(s,{depth,bevelEnabled:!!bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:32});
}
export function mesh(parent, geometry, material, x=0, y=0, z=0) {
  const m = new T.Mesh(geometry,material);
  m.position.set(x,y,z);parent.add(m);return m;
}
function disc(rad, thick) {
  const g=new T.CylinderGeometry(rad,rad,thick,128);g.rotateX(PI/2);return g;
}
export function knob(parent, color, size=.048) {
  const g=new T.Group();parent.add(g);
  mesh(g,disc(size,.022),finish(0x694629,.48));
  mesh(g,new T.TorusGeometry(size*.88,size*.12,8,32),finish(0xf1cb81,.48),0,0,.017);
  const jewel=mesh(g,new T.SphereGeometry(size*.72,20,12),finish(color,.26),0,0,.019);
  jewel.scale.z=.52;return g;
}
// Batch the bridge's repeated cut stones and balusters by material.
function batch(parent, geometries, material) {
  if (!geometries.length) return;
  const all=geometries.map(g=>g.index?g.toNonIndexed():g);
  mesh(parent,mergeGeometries(all,false),material);
  for(const g of new Set([...all,...geometries])) g.dispose();
}
export function makeBench(root) {
  const rig=new T.Group();root.add(rig);rig.scale.setScalar(.103);
  const face=new T.Group();rig.add(face);face.position.y=1.265;face.rotation.x=-tilt;
  const walnut=finish(0xffffff,0,patina('wood')), cloth=finish(0xffffff,0,patina('cloth'));
  const stone=finish(0xffffff,0,patina('stone')), brass=finish(0xcda467,.45), bronze=finish(0x66533e,.5);
  stone.map.wrapS=stone.map.wrapT=T.RepeatWrapping;
  walnut.map.wrapS=walnut.map.wrapT=T.RepeatWrapping;
  walnut.map.repeat.set(.75,.72);
  // The central circular template has its own woven surface and turned brass bezel.
  mesh(face,disc(1.046,.085),walnut,0,0,-.07);
  mesh(face,new T.CircleGeometry(1.015,144),cloth,0,0,-.023);
  for(const [r,t,z,mat] of [[1.04,.014,-.016,bronze],[1.023,.009,-.006,brass],[1.006,.003,.001,brass]])
    mesh(face,new T.TorusGeometry(r,t,8,144),mat,0,0,z);
  const marks=[];
  for(let i=0;i<120;i++){
    const a=i*PI/60,h=i%10===0?.031:i%5===0?.021:.011;
    marks.push(new T.BoxGeometry(.0028,h,.004).translate(0,.991-h/2,0).rotateZ(a));
  }
  batch(face,marks,brass);
  // Deck and arch share the intrados of the mathematical circle exactly at the front face.
  const end=1.62, yEnd=.63;
  const deckY=x=>1.255-.23*(x/end)**2;
  const outline=new T.Shape();
  outline.moveTo(-end,yEnd);outline.lineTo(-half,spring);
  outline.absarc(0,0,1,PI-Math.asin(spring),Math.asin(spring),true);
  outline.lineTo(end,yEnd);outline.lineTo(end,deckY(end));
  for(let i=1;i<=60;i++){const x=end-i*2*end/60;outline.lineTo(x,deckY(x));}
  outline.closePath();
  const holes=[];
  for(const sign of [-1,1]) for(const [cx,cy,r] of [[.87,.792,.134],[1.21,.77,.095]]){
    const x=sign*cx, h=new T.Path();h.moveTo(x-r,cy);h.absarc(x,cy,r,PI,0,true);h.lineTo(x-r,cy);outline.holes.push(h);holes.push([x,cy,r]);
  }
  const depth=.32;
  const bridge=new T.Group();face.add(bridge);
  // Rake the bridge body back from its true front elevation, exposing its deck and cut stone reveals.
  bridge.matrixAutoUpdate=false;bridge.matrix.set(1,0,-.24,0, 0,1,-.20,0, 0,0,1,0, 0,0,0,1);
  const intrados=finish(0xb2a28d,0,stone.map);
  mesh(bridge,extrude(outline,depth,.004),[stone,intrados],0,0,-depth-.014);
  const stones=[[],[],[],[]];
  const tones=[0xd9c7a9,0xb6a28a,0xddcdb6,0xb9aa99].map(col=>finish(col));
  function voussoirs(x,y,r,outer,lo,hi,count,z,thick) {
    for(let i=0;i<count;i++){
      const a=lo+(hi-lo)*i/count+.001,b=lo+(hi-lo)*(i+1)/count-.001;
      const s=new T.Shape();s.absarc(x,y,r,a,b,false);s.absarc(x,y,outer,b,a,true);s.closePath();
      stones[(i*3+Math.floor(i/3))%4].push(extrude(s,thick,.0018).translate(0,0,z));
    }
  }
  voussoirs(0,0,1,1.081,Math.asin(spring),PI-Math.asin(spring),23,-depth-.025,depth+.024);
  for(const [x,y,r] of holes) voussoirs(x,y,r,r+.034,0,PI,11,-.03,.032);
  for(const sign of [-1,1]){
    // Splayed abutments on broad masonry footings, with receding courses.
    const sill=shape([[sign*1.09,.69],[sign*1.6,.66],[sign*1.54,.39],[sign*1.44,.27],[sign*1.16,.27],[sign*1.07,.36]]);
    mesh(bridge,extrude(sill,.46,.009),stone,0,0,-.46);
    for(const z of [-.18,-.49]){
      const leg=shape([[sign*1.51,-.91],[sign*1.36,-.91],[sign*1.13,.34],[sign*1.38,.34]]);
      mesh(face,extrude(leg,.092,.014),walnut,0,0,z);
      const collar=shape([[sign*1.115,.28],[sign*1.40,.28],[sign*1.40,.35],[sign*1.12,.35]]);
      mesh(face,extrude(collar,.115,.005),brass,0,0,z+.008);
    }
  }
  for(const z of [-depth,-.015]){
    for(let i=-9;i<=9;i++){
      const x=i*end/9,y=deckY(x);
      stones[0].push(new T.BoxGeometry(.044,.123,.063).translate(x,y+.065,z));
      stones[2].push(new T.SphereGeometry(.032,8,6).translate(x,y+.145,z));
      if(i<9){
        const dx=end/9,dy=deckY(x+dx)-y,angle=Math.atan2(dy,dx);
        for(const [h,w] of [[.09,.024],[.045,.019],[-.004,.043]]){
          stones[1].push(new T.BoxGeometry(Math.hypot(dx,dy)+.005,w,.049).rotateZ(angle).translate(x+dx/2,y+dy/2+h,z));
        }
      }
    }
  }
  stones.forEach((g,i)=>batch(bridge,g,tones[i]));
  // The railing inserts are carved stonework rather than identical posts on thin rails.
  const relief=canvasMap(256,80,(c,w,h)=>{
    c.fillStyle='#b9ad98';c.fillRect(0,0,w,h);
    c.strokeStyle='#8c8070';c.lineWidth=3;c.strokeRect(6,7,w-12,h-14);
    for(const [dy,col] of [[2,'#dad2be'],[-1,'#918473']]){
      c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.moveTo(12,51+dy);
      for(let x=12;x<w-12;x+=2)c.lineTo(x,39+dy+10*Math.sin(x/22)+5*Math.sin(x/10));
      c.stroke();
    }
  });
  const carving=finish(0xffffff,0,relief),panels=[];
  for(const z of [-depth+.007,.006])for(let i=-9;i<9;i++){
    const dx=end/9,x=i*dx,dy=deckY(x+dx)-deckY(x);
    panels.push(new T.PlaneGeometry(dx-.043,.060).rotateZ(Math.atan2(dy,dx)).translate(x+dx/2,deckY(x)+dy/2+.047,z+.009));
  }
  batch(bridge,panels,carving);
  const shadowTex=canvasMap(256,128,(c,w,h)=>{
    c.scale(w/2,h/2);const g=c.createRadialGradient(1,1,.40,1,1,1);g.addColorStop(0,'rgba(55,38,29,.56)');g.addColorStop(1,'rgba(55,38,29,0)');c.fillStyle=g;c.fillRect(0,0,2,2);
  });
  const shade=mesh(rig,new T.PlaneGeometry(3.75,1.22),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}),0,.007,-.015);
  shade.rotation.x=-PI/2;
  // A carved saddle spreads the weight of the circle to the open book.
  const baseShape=shape([[-1.68,0],[-1.63,.11],[-1.42,.17],[-1.25,.19],[-1.01,.3],[-.82,.48],[-.62,.44],[0,.20],[.62,.44],[.82,.48],[1.01,.3],[1.25,.19],[1.42,.17],[1.63,.11],[1.68,0]]);
  mesh(rig,extrude(baseShape,.61,.012),walnut,0,.014,-.29);
  for(const s of [-1,1]){
    const foot=mesh(rig,new T.CylinderGeometry(.35,.39,.078,40),bronze,s*1.22,.044,0);
    foot.scale.z=.86;
  }
  // Turned washers, screws and leaf-shaped inlays tie the uprights into the wood saddle.
  const plates=[],pins=[];
  for(const sign of [-1,1]){
    const inlay=new T.Shape();
    inlay.moveTo(sign*.72,.28);inlay.quadraticCurveTo(sign*.89,.54,sign*1.08,.23);
    inlay.quadraticCurveTo(sign*.92,.30,sign*.72,.28);
    plates.push(extrude(inlay,.008,.001).translate(0,0,.334));
    for(const [x,y] of [[.90,.32],[1.28,.16]]){
      pins.push(disc(.026,.014).translate(sign*x,y,.343));
    }
  }
  batch(rig,plates,brass);batch(rig,pins,bronze);
  const caption=mesh(rig,new T.PlaneGeometry(3.05,.31),new T.MeshBasicMaterial({color:0xffffff}),0,.178,.372);
  caption.rotation.x=-.24;
  function engrave(txt){
    // “发现|下一步”：两行，上一行亮、下一行稍小。
    const pair=txt.includes('|'),lines=pair?txt.split('|'):[txt];
    if(!pair&&txt.length>31){
      const near=txt.length/2,breaks=[];
      for(let i=0;i<txt.length;i++)if('，。；？'.includes(txt[i]))breaks.push(i+1);
      const split=breaks.filter(i=>i>txt.length*.25&&i<txt.length*.76).sort((a,b)=>Math.abs(a-near)-Math.abs(b-near))[0]||Math.ceil(near);
      lines.splice(0,1,txt.slice(0,split),txt.slice(split));
    }
    const tex=canvasMap(1536,156,(c,w,h)=>{
      c.fillStyle='#3c3026';c.fillRect(0,0,w,h);c.strokeStyle='#b19662';c.lineWidth=3;c.strokeRect(5,6,w-10,h-12);
      for(const x of [18,w-18]){c.fillStyle='#c7a368';c.beginPath();c.arc(x,h/2,5,0,2*PI);c.fill();}
      c.fillStyle='#fff1ce';c.textAlign='center';c.textBaseline='middle';
      lines.forEach((s,i)=>{
        if(pair)c.fillStyle=i?'#f3e6c8':'#ffd98c';
        let px=lines.length===1?56:pair?(i?46:52):48;
        const font=()=>{c.font='600 '+px+'px "Songti SC","Noto Serif CJK SC",serif';};
        font();const room=w-74,wide=c.measureText(s).width;if(wide>room){px*=room/wide;font();}
        c.fillText(s,w/2,lines.length===1?h*.52:49+i*60);
      });
    });
    caption.material.map?.dispose();caption.material.map=tex;caption.material.needsUpdate=true;
  }
  return {face,engrave};
}
