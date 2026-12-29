import * as T from 'three';
import { canvasMap, knob, mesh, half, spring, radius } from './archBench.js';

import { construction, sideValues, equationRow, equationSize, equationY } from './archReasoning.js';

const PI=Math.PI, TAU=2*PI;
const goldMetal=()=>new T.MeshStandardMaterial({color:0xffc83d,roughness:.52});
export const gold='#ffc83d', blue='#58c4dd', green='#5cd0b3', white='#fff4d8', red='#fc6255';
export const polar = a => [Math.cos(a),Math.sin(a)];
export function mirror(p,a) {
  const dx=-Math.sin(a),dy=Math.cos(a),dot=p[0]*dx+p[1]*dy;
  return [2*dot*dx-p[0],2*dot*dy-p[1]];
}
function layer(face,size,geometry,extent,order) {
  const map=canvasMap(size,size,()=>{});
  map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  const mat=new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false});
  const m=mesh(face,geometry,mat);m.renderOrder=order;
  return {mesh:m,paint(draw) {
    const c=map.image.getContext('2d'),scale=size/(2*extent);
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,size,size);c.translate(size/2,size/2);c.scale(scale,-scale);
    c.lineCap='round';c.lineJoin='round';c.inkProgress=1;draw(c);map.needsUpdate=true;
  }};
}
function stroke(c,path,color,width=.012,dash=false) {
  const alpha=c.globalAlpha;c.save();c.setLineDash(dash?[.031,.026]:[]);c.beginPath();path();
  c.lineWidth=width*2.5;c.strokeStyle='rgba(8,22,27,.67)';c.stroke();
  c.strokeStyle=color;c.globalAlpha=alpha*.26;c.lineWidth=width*2.3;c.stroke();
  c.globalAlpha=alpha;c.lineWidth=width;c.stroke();c.restore();
}
function line(c,p,q,color,width=.012,dash=false) {
  stroke(c,()=>{c.moveTo(...p);const t=c.inkProgress;c.lineTo(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t);},color,width,dash);
}
function arc(c,x,y,r,a,b,col,w=.014){stroke(c,()=>c.arc(x,y,r,a,a+(b-a)*c.inkProgress),col,w);}
function dot(c,p,col,r=.022){
  c.beginPath();c.arc(...p,r,0,TAU);c.fillStyle=col;c.shadowColor=col;c.shadowBlur=5;c.fill();c.shadowBlur=0;
}
// On a narrow screen the whole figure is small; its letters must still be readable.
const letter=()=>innerWidth<700?1.32:1;
function label(c,s,x,y,col=white,sz=.087,clearInk=false){
  if(sz<.1)sz*=letter();
  c.save();c.translate(x,y);c.scale(1,-1);c.font='italic 600 '+sz+'px Georgia,"Times New Roman",serif';
  if(clearInk){const w=c.measureText(s).width;c.clearRect(-w/2-.018,-sz*.57,w+.036,sz*1.14);}
  c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#18313a';c.lineWidth=.012;c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);c.restore();
}
function right(c,x,y,s=.07){stroke(c,()=>{c.moveTo(x+s,y);c.lineTo(x+s,y-s);c.lineTo(x,y-s);},white,.008);}
function graph(c,S){
  const h=S.h,w=Math.sqrt(1-h*h),lo=Math.asin(h);
  arc(c,0,0,1,0,TAU,'#dbc69c',.007);
  if(S.chord){
    arc(c,0,0,1,lo,PI-lo,blue,.026);arc(c,0,0,1,PI-lo,TAU+lo,green,.023);
    line(c,[-w,h],[w,h],gold,.023);
    dot(c,[-w,h],gold);dot(c,[w,h],gold);
    if(S.pairs) {
      for(const side of [-1,1]){
        line(c,[side*w*.5,h-.031],[side*w*.5,h+.031],white,.012);
        if(S.axis!==0)continue;
        for(const [a,num] of [[(PI/2-lo)/2,1],[(PI*1.5+lo)/2,2]]){
          for(let j=0;j<num;j++){const t=PI/2+side*(a+(j-.5*(num-1))*.037),[x,y]=polar(t);line(c,[.966*x,.966*y],[1.022*x,1.022*y],white,.01);}
        }
      }
    }
  }
}
// Two previous orientations reveal the rigid motion of each of the three pairs.
function foldTraces(hinge) {
  const frames=[.35,.69].map(fraction=>{
    const g=new T.Group();hinge.add(g);
    const lines=[gold,blue,green].map(color=>{
      const geom=new T.BufferGeometry();
      const positions=new T.Float32BufferAttribute(new Float32Array(49*3),3);
      geom.setAttribute('position',positions);
      const line=new T.Line(geom,new T.LineBasicMaterial({color,transparent:true,depthWrite:false,opacity:0}));
      line.renderOrder=4;g.add(line);return positions;
    });
    g.visible=false;return {g,lines,fraction};
  });
  let lastHeight=Infinity;
  return S=>{
    const show=S.mode==='pair'&&S.trace&&S.fold>.52;
    for(const {g,lines,fraction} of frames){
      g.visible=show;if(!show)continue;
      g.rotation.y=-PI*S.fold*fraction;
      const opacity=Math.min(1,(S.fold-.52)*5)*.63;
      g.children.forEach(line=>{line.material.opacity=opacity;});
      if(lastHeight===S.h)continue;
      const a=Math.asin(S.h),w=Math.sqrt(1-S.h*S.h);
      for(let j=0;j<49;j++){
        const t=j/48,up=a+t*(PI/2-a),down=-PI/2+t*(a+PI/2);
        lines[0].setXYZ(j,w*t,S.h,.008);
        lines[1].setXYZ(j,Math.cos(up),Math.sin(up),.008);
        lines[2].setXYZ(j,Math.cos(down),Math.sin(down),.008);
      }
      lines.forEach(attr=>{attr.needsUpdate=true;});
      g.children.forEach(line=>line.geometry.computeBoundingSphere());
    }
    if(show)lastHeight=S.h;
  };
}
export function makeDrawing(face) {
  const drawing=new T.Group();face.add(drawing);face=drawing;
  const base=layer(face,1024,new T.PlaneGeometry(2.36,2.36),1.18,2);base.mesh.position.z=.008;
  const hinge=new T.Group();face.add(hinge);hinge.position.z=.013;
  const trace=foldTraces(hinge);
  const leaf=layer(hinge,768,new T.CircleGeometry(1.012,144,-PI/2,PI),1.012,3);
  const overlay=layer(face,1024,new T.PlaneGeometry(2.44,2.44),1.22,5);overlay.mesh.position.z=.027;
  const shaft=mesh(face,new T.BoxGeometry(.019,1.995,.018),new T.MeshStandardMaterial({color:0xeed5a0,metalness:.48,roughness:.4}));
  shaft.position.z=.031;
  const pivot=knob(face,0xc1a46c,.048);pivot.position.z=.041;
  const grip=knob(face,0x64c6d9,.053), pearl=knob(face,0xe7bc5c,.049);
  const chordBar=mesh(face,new T.BoxGeometry(2,.025,.019),new T.MeshStandardMaterial({color:0xffc83d,roughness:.55}));
  const samples=Array.from({length:4},()=>mesh(face,new T.BoxGeometry(1,.034,.014),goldMetal()));
  const y=.28,outer=Math.sqrt(1-y*y),inner=Math.sqrt(.64**2-y*y),k=Math.SQRT1_2;
  const ringPieces=[
    ['AC',[-outer,y],[-inner,y]],['CP',[-inner,y],[0,y]],
    ['DP',[0,y],[inner,y]],['BD',[inner,y],[outer,y]],
  ];
  const squarePieces=[
    ['AD',[k,k],[0,k]],['DB',[0,k],[-k,k]],
    ['AE',[k,k],[k,0]],['EC',[k,0],[k,-k]],
  ];
  const corner=knob(face,0xe7bc5c,.046);
  const equation=mesh(face,new T.PlaneGeometry(1.6,.2),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
  const sides=['base','height','radius'].map((key,i)=>{
    const obj=mesh(face,new T.BoxGeometry(1,.051,.014),new T.MeshStandardMaterial({color:[gold,blue,white][i],roughness:.58}));
    return {key,obj};
  });
  function segment(obj,p,q){
    obj.position.set((p[0]+q[0])/2,(p[1]+q[1])/2,.04);
    obj.scale.x=Math.hypot(q[0]-p[0],q[1]-p[1]);
    obj.rotation.z=Math.atan2(q[1]-p[1],q[0]-p[0]);
  }
  const measureTool=mesh(face,new T.BoxGeometry(1,.043,.022),goldMetal());
  const tip=knob(measureTool,0xe9cf94,.038);
  // Scale the bar, but keep its end grip round.
  function toolPose(p,q,color,z=0){
    segment(measureTool,p,q);
    const dx=q[0]-p[0],dy=q[1]-p[1],length=Math.hypot(dx,dy,z);
    measureTool.scale.x=length;
    measureTool.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),new T.Vector3(dx,dy,z).normalize());
    measureTool.position.z=.051+z/2;
    measureTool.material.color.set(color);
    tip.position.set(.5,0,0);tip.scale.x=1/length;
  }
  function setTool(S){
    const {x,y,tunnel}=construction(S),g=S.gesture;
    measureTool.visible=true;
    if(S.mode==='heightLength'){
      toolPose([g,tunnel?0:y],[g,1],blue);
    }else if(S.mode==='squareShape'){
      const k=Math.SQRT1_2,a=(S.firstHalf==='AE'?1-g:g)*PI/2;
      toolPose([k,k],[k-k*Math.cos(a),k-k*Math.sin(a)],blue);
    }else if(S.mode==='ringsCompare'){
      toolPose([-outer+g,.28],[-inner+g,.28],green);
    }else measureTool.visible=false;
  }
  function setSample(S){
    const rings=['ringsCut','ringsOther'].includes(S.mode);
    const square=S.mode==='square'||S.mode==='squareNext';
    samples.forEach((obj,i)=>{
      obj.visible=rings||square;
      if(!obj.visible)return;
      const [name,p,q]=(rings?ringPieces:squarePieces)[i];
      obj.userData.segment=name;
      let color=gold;
      if(rings&&((name==='AC'&&S.part>=2)||(name==='BD'&&S.part>=3)))color=green;
      if(square&&name===S.firstHalf)color=blue;
      obj.material.color.set(color);segment(obj,p,q);
    });
    const tunnel=S.practice==='tunnel',y=tunnel?-.8:spring;
    const foot=tunnel?S.practiceSide*.6:S.arm?.[0];
    const o=[0,S.oy],mid=[0,y],end=[foot,y];
    equation.visible=S.mode==='solve'&&!S.solved;equation.position.set(0,equationY(S),.045);
    corner.visible=S.mode==='corner';
    if(corner.visible)corner.position.set(0,y,.047);
    sides.forEach(({key,obj})=>{
      obj.visible=S.mode==='equation'&&!S.slots.includes(key);
      if(obj.visible)segment(obj,key==='base'?mid:o,key==='height'?mid:end);
    });
  }
  const leafGrip=knob(leaf.mesh,0xcb9253,.053);leafGrip.position.set(.87,-.19,.018);
  const reverseGrip=knob(leaf.mesh,0xc8a373,.049);reverseGrip.position.set(.87,-.19,-.013);reverseGrip.rotation.y=PI;
  function layout(S) {
    trace(S);setSample(S);setTool(S);
    const a=S.axis,d=[-Math.sin(a),Math.cos(a)],h=S.h,w=Math.sqrt(1-h*h);
    hinge.rotation.z=a;leaf.mesh.rotation.y=-PI*S.fold;
    shaft.rotation.z=a;grip.position.set(d[0]*.905,d[1]*.905,.041);
    leaf.mesh.visible=S.sheet;leafGrip.visible=S.sheet;
    shaft.visible=S.shaft;grip.visible=S.shaft&&!['point','fixed'].includes(S.mode);chordBar.visible=!!S.bar;
    chordBar.position.set(0,h,.037);chordBar.scale.x=S.app?half:w;
    pearl.visible=!!S.handle;
    if(S.handle) pearl.position.set(S.handle[0],S.handle[1],.052);
    pivot.visible=!S.app;
  }
  let priorDiagram='';
  function render(S,progress=1) {
    const a=S.axis,d=[-Math.sin(a),Math.cos(a)],h=S.h,w=Math.sqrt(1-h*h);
    layout(S);
    const phase=S.mode==='align'?progress:1;
    const diagram=[S.sheet,S.app,S.axis,S.h,S.chord,S.pairs,phase].join('|');
    if(diagram!==priorDiagram){
    priorDiagram=diagram;
    base.paint(c=>{
      c.inkProgress=phase;
      if(S.sheet){c.save();c.globalAlpha=.23;graph(c,S);c.restore();c.save();c.rotate(a);c.beginPath();c.rect(-2,-2,2,4);c.clip();c.rotate(-a);graph(c,S);c.restore();}
      else if(!S.app) graph(c,S);
    });
    if(S.sheet) leaf.paint(c=>{
      const wash=c.createLinearGradient(-.04,-.8,.86,.8);
      wash.addColorStop(0,'rgba(180,205,188,.19)');
      wash.addColorStop(.38,'rgba(92,151,157,.23)');
      wash.addColorStop(.70,'rgba(181,207,189,.34)');
      wash.addColorStop(1,'rgba(191,209,201,.48)');
      c.fillStyle=wash;c.fillRect(-1.02,-1.02,2.04,2.04);
      arc(c,0,0,1.003,-PI/2,PI/2,'#d9c49a',.006);
      for(let i=0;i<28;i++){
        const a=-PI/2+i*PI/27,[x,y]=polar(a);
        line(c,[x*.953,y*.953],[x*.976,y*.976],'#a4b7ad',.004);
      }
      // Registration lines follow the rigid sheet throughout the fold.
      for(let j=1;j<=4;j++)arc(c,0,0,j*.195,-PI/2,PI/2,'#64808a',.0028);
      c.rotate(-a);c.inkProgress=phase;graph(c,S);
    });
    }
    overlay.paint(c=>{
      if(S.survey){
        line(c,[-half,spring],[half,spring],gold,.012,true);
        line(c,[0,spring],[0,1],blue,.012,true);
        arc(c,0,0,1,Math.asin(spring),PI-Math.asin(spring),gold,.018);
        label(c,'37 m',0,spring-.077,gold);label(c,'7.23 m',.20,spring+.12,blue);
      }
      if(S.shaft){
        label(c,'A',d[0]*1.095,d[1]*1.075);label(c,'B',-d[0]*.94+.052,-d[1]*.94);
      }
      if(!S.app)label(c,'O',-.078*(S.practice==='tunnel'?S.practiceSide||1:1),(S.practice==='tunnel'?S.oy:0)-.066);
      if(S.mode==='point'||S.mode==='fixed'){
        const p=polar(S.t),q=mirror(p,a);
        c.inkProgress=progress;line(c,[0,0],p,blue);line(c,[0,0],q,blue);line(c,p,q,white,.007,true);
        c.inkProgress=1;const dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy);
        if(len>.12){
          const m=[(p[0]+q[0])/2,(p[1]+q[1])/2];
          const n=[dx/len*.05,dy/len*.05],v=[-n[1],n[0]];
          stroke(c,()=>{c.moveTo(m[0]+n[0],m[1]+n[1]);c.lineTo(m[0]+n[0]+v[0],m[1]+n[1]+v[1]);c.lineTo(m[0]+v[0],m[1]+v[1]);},white,.007);
          for(const [x,y] of [p,q])line(c,[x*.54-y*.023,y*.54+x*.023],[x*.54+y*.023,y*.54-x*.023],blue,.011);
        }
        dot(c,q,blue);const inn=innerWidth<700?.82:.89;label(c,'M',p[0]*inn,p[1]*inn,blue);if(Math.hypot(p[0]-q[0],p[1]-q[1])>.12)label(c,'M′',q[0]*(inn-.02),q[1]*(inn-.02),blue);
      }
      if(S.chord&&!S.app) {
        label(c,'M',-w-.048,h+.085,gold);label(c,'M′',w+.058,h+.085,gold);
        if(S.mid&&Math.abs(h)>.075){dot(c,[0,h],white,.016);label(c,'N',-.061,h-.069);}
        if(S.mid&&a===0)right(c,0,h);
        if(S.miss){const p=mirror([w,h],a);dot(c,p,red,.03);line(c,p,[-w,h],red,.01,true);}
      }
      if(S.app){
        const A=[-half,spring],B=[half,spring],C=[0,1];
        for(const p of [A,B,C])dot(c,p,white,.018);
        label(c,'A',A[0]-.06,A[1]+.064);label(c,'B',B[0]+.06,B[1]+.064);label(c,'C',.06,1.075);
        line(c,A,B,gold,.012,true);line(c,C,[0,spring],blue,.014,true);
        const side=S.arm&&S.arm[0]>0?1:-1;
        label(c,S.halfKnown?'18.5':S.measured?'AB = 37 m':'37 m',S.halfKnown?side*half/2:S.measured?-side*.35*letter():0,spring-.09,gold);
        if(S.measured){
          label(c,'D',-side*.072,spring-.081);
          const o=[0,S.oy];dot(c,o,blue);label(c,'O',-side*.09,S.oy-.066);
          line(c,o,[0,spring],blue,S.rightKnown?.020:.012,!S.rightKnown);
          if(S.halfKnown)line(c,[0,spring],[side*half,spring],gold,.021);
          if(S.arm)line(c,o,S.arm,white,S.rightKnown?.020:.015,!S.rightKnown);
        }
        if(S.rightKnown){c.save();c.translate(0,spring);c.scale(side,1);right(c,0,0);c.restore();}
        if(S.mode==='heightLength'){
          line(c,[0,S.oy],[0,spring],blue,.027);
          const mark=-side*.16;
          line(c,[mark,S.oy],[mark,1],white,.006);
          for(const end of [S.oy,1])line(c,[mark-.025,end],[mark+.025,end],white,.007);
          label(c,'OC = R',-side*.32,.47);
        }
        if(S.rightKnown)label(c,'7.23 m',.18*letter()+(S.mode==='heightLength'?S.gesture:0),.89,blue,.087,true);
        if(S.heightKnown)label(c,'R − 7.23',-side*.25*letter(),(spring+S.oy)/2,blue);
        if(S.radiusKnown)label(c,S.solved?'R ≈ '+radius.toFixed(1)+' m':'R',side*(half*.52+(S.solved?.29*letter():.10)),(spring+S.oy)/2-(innerWidth<700&&S.solved?.14:0));
        if(S.trial&&!S.rightKnown){
          const v=S.trial,rr=(half*half+v*v)/(2*v),cy=spring+v-rr;
          const t=Math.atan2(spring-cy,half);
          arc(c,0,cy,rr,t,PI-t,Math.abs(v-(1-spring))<.004?gold:red,.019);
          dot(c,[0,spring+v],gold);
        }
      }
      if(S.practice){
        drawPractice(c,S);
        if(S.handle&&['rings','tunnel','tunnelArm'].includes(S.mode))line(c,[0,0],S.handle,white,.012,true);
      }
      if(S.radiusKnown)drawEquation(c,S,S.solved?S.lines:0);
    });
  }
  // Keep the previous ink and tools in place while the next drawing appears.
  // Only the lesson drawing is blended. The stone arch and book stay solid.
  let fade=null;
  function endTransition(){
    if(!fade)return;
    for(const {material,transparent,opacity,depthWrite} of fade.live){
      Object.assign(material,{transparent,opacity,depthWrite});
    }
    fade.old.removeFromParent();
    fade.old.traverse(o=>{if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose();}});
    fade=null;
  }
  function beginTransition(){
    endTransition();
    const old=drawing.clone(true),live=[];
    old.traverse(o=>{
      if(!o.material)return;
      o.material=o.material.clone();
      if(o.material.map){
        const original=o.material.map;
        o.material.map=canvasMap(original.image.width,original.image.height,c=>c.drawImage(original.image,0,0));
        o.material.map.generateMipmaps=false;o.material.map.minFilter=T.LinearFilter;
      }
      o.material.transparent=true;o.material.depthWrite=false;
      o.userData.fadeOpacity=o.material.opacity;
    });
    const materials=new Set();
    drawing.traverse(o=>{if(o.material)materials.add(o.material);});
    for(const material of materials){
      const {transparent,opacity,depthWrite}=material;
      live.push({material,transparent,opacity,depthWrite});
      material.transparent=true;material.depthWrite=false;material.opacity=0;
    }
    drawing.parent.add(old);fade={old,live,start:performance.now()};
  }
  function updateTransition(){
    if(!fade)return;
    const t=Math.min(1,(performance.now()-fade.start)/520);
    if(t===1){endTransition();return;}
    const u=t*t*(3-2*t);
    fade.old.traverseVisible(o=>{if(o.material)o.material.opacity=o.userData.fadeOpacity*(1-u);});
    for(const {material,opacity} of fade.live)material.opacity=opacity*u;
  }
  return {render,layout,beginTransition,endTransition,updateTransition,measureTool,corner,equation,sides,shaft,grip,pearl,samples,chordBar,leaf:leaf.mesh,leafGrip,pivot};
}
export function drawPractice(c,S) {
  const kind=S.practice, n=S.part;
  if(kind==='rings'){
    const y=.28, big=Math.sqrt(1-y*y), small=Math.sqrt(.64**2-y*y);
    arc(c,0,0,.64,0,TAU,blue,.015);line(c,[-big,y],[big,y],gold);
    for(const [x,s] of [[-big,'A'],[-small,'C'],[small,'D'],[big,'B']])label(c,s,x,y+.074);
    if(n>=1){line(c,[0,0],[0,y],white,.012,true);right(c,0,y);label(c,'P',-.066,y-.079);}
    if(n>=2)for(const sign of (n===2?[-1]:[-1,1]))line(c,[sign*small,y],[sign*big,y],green,.035);
    if(n>=3&&S.mode==='end'){
      label(c,'AC = BD',0,-.32,green,.13);
      for(const sign of [-1,1])line(c,[sign*(small+big)/2,y-.037],[sign*(small+big)/2,y+.037],white);
    }
  } else if(kind==='square'){
    const k=Math.SQRT1_2;
    if(n===3){c.fillStyle='rgba(92,208,179,.19)';c.fillRect(0,0,k,k);label(c,'AD = AE',k/2,k/2,green,.095);}
    for(const [p,q] of [[[k,k],[-k,k]],[[k,k],[k,-k]]])line(c,p,q,gold);
    const points=[[k,k,'A'],[-k,k,'B'],[k,-k,'C'],[0,k,'D'],[k,0,'E']];
    for(const [x,y,s] of points)label(c,s,x+.055,y+.065);
    line(c,[0,0],[0,k],white,.011,true);line(c,[0,0],[k,0],white,.011,true);
    if(n>=2||S.firstHalf==='AD')line(c,[0,k],[k,k],blue,.026);
    if(n>=2||S.firstHalf==='AE')line(c,[k,k],[k,0],blue,.026);
    right(c,0,k);
    c.save();c.translate(k,k);c.scale(-1,1);right(c,0,0);c.restore();
    c.save();c.translate(k,0);c.scale(-1,-1);right(c,0,0);c.restore();
  } else {
    const h=-.8,w=.6;line(c,[-w,h],[w,h],gold);
    for(const [x,y,s] of [[-w,h,'C'],[w,h,'D'],[0,h,'M'],[0,1,'E']])label(c,s,x+(s==='M'?-.08*S.practiceSide:s==='C'?-.075:s==='D'?.075:.06),y+(s==='C'||s==='D'?-.045:.065));
    if(n>=1){line(c,[0,h],[0,S.radiusKnown?0:1],blue,.013,true);c.save();c.translate(0,h);c.scale(S.practiceSide,-1);right(c,0,0);c.restore();if(!S.radiusKnown){const x=.16*S.practiceSide;line(c,[x,h],[x,1],blue,.006);for(const y of [h,1])line(c,[x-.025,y],[x+.025,y],blue,.007);label(c,'6',S.practiceSide*.26,-.15,blue);}if(S.halfKnown)label(c,'2',S.practiceSide*.32,h+.085,gold);}
    if(S.mode==='heightLength'){line(c,[0,0],[0,h],blue,.027);label(c,'R',S.gesture-.10,.52);}
    label(c,'4 m',0,h-.09,gold);
    if(n>=2)line(c,[0,S.oy],[S.practiceSide*w,h],white,.020);
    if(S.heightKnown)label(c,'6 − R',-S.practiceSide*.27,(h+S.oy)/2,blue);
    if(S.radiusKnown)label(c,'R',S.practiceSide*.40,-.40);
  }
}

const sideInk={base:gold,height:blue,radius:white};
// Three written steps under the equation: open the bracket, strike out R² on both sides, divide.
const working={
  bridge:['18.5² + R² − 14.46R + 7.23² = R²','14.46R = 18.5² + 7.23²','R ≈ '+radius.toFixed(1)],
  tunnel:['4 + 36 − 12R + R² = R²','12R = 40',null],
};
function drawEquation(c,S,lines){
  const y=equationY(S),values=sideValues(S),row=equationRow(S),tunnel=S.practice==='tunnel';
  const low=row[0].x-.3,high=row[2].x+.3;
  if(tunnel)c.clearRect(low,y-.08,high-low,.16);
  row.forEach(({text,x,sign},i)=>{
    label(c,text,x,y,S.slots[i]?sideInk[S.slots[i]]:white,equationSize);
    if(i<2)label(c,i?'=':'+',sign,y,white,.10);
  });
  const steps=working[tunnel?'tunnel':'bridge'];
  for(let i=0;i<lines;i++){
    const at=y-.175*(i+1),last=i===2,size=last?.13:.1;
    c.font='italic 600 '+size+'px Georgia,"Times New Roman",serif';
    const text=steps[i]||'R = 10/3',w=c.measureText(text).width;
    if(tunnel)c.clearRect(-w/2-.05,at-.08,w+.1,.16);
    if(last&&tunnel){
      label(c,'R =',-.16,at,green,.13);label(c,'10',.06,at+.062,green,.105);line(c,[-.01,at],[.13,at],green,.008);
      label(c,'3',.06,at-.066,green,.105);label(c,'m',.22,at,green,.12);
    }else label(c,text,0,at,last?green:white,size);
    // The two R² are struck out as soon as the next line is written.
    if(i===0&&lines>1){
      const before=text.slice(0,text.indexOf('R²'));
      const x1=-w/2+c.measureText(tunnel?'4 + 36 − 12R + ':before).width,rw=c.measureText('R²').width;
      c.save();c.strokeStyle=red;c.lineWidth=.009;c.beginPath();
      for(const x of [x1,w/2-rw]){c.moveTo(x-.01,at-.045);c.lineTo(x+rw+.01,at+.045);}
      c.stroke();c.restore();
    }
  }
  if(S.carried){
    const {key,x,y}=S.carried;
    const {x:foot,y:chord}=construction(S);
    const dx=key==='height'?0:foot,dy=key==='base'?0:chord;
    const near=Math.max(0,1-Math.abs(y-equationY(S))/.55);
    const u=(1-near)*dx*.5+near*.16,v=(1-near)*dy*.5;
    line(c,[x-u,y-v],[x+u,y+v],sideInk[key],.034);
    label(c,values[key]+'²',x,y+.11,sideInk[key],.13);
  }
}
