import * as T from 'three';
import { draggable, clamp, rayToLocal } from './kit/interact.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx, Tone } from './kit/audio.js';
import { makeGrinder, makeEnvelope, normal, tangent, along, tilt, tau, samples, guardDistance } from './kit/grindingWheel.js';
import { makeDrawing } from './kit/tangentDrawing.js';
import './kit/archNotes.css';

const startAngle=.81, dir=[0,Math.sin(tilt),Math.cos(tilt)];
const opening='火星从砂轮上飞出去，是朝哪个方向飞的？护罩该挡在哪里？';
const property='圆的切线垂直于过切点的半径．';
const criterion='经过半径的外端并且垂直于这条半径的直线是圆的切线．';
const answer='火星沿接触点处的切线飞出。这条线垂直于过接触点的半径，护罩要挡在火星飞出的方向上。';
// “发现|下一步”：牌子上两行，一直留到学生动手。
const lines={
  freeze:'刚好相切，火星飞出来了。|想看清它朝哪飞，点一下砂轮，让火星停住。',
  extend:'火星停住了。|抓住它的亮线，沿飞来的路往回拖过 A。',
  radius:'这条直线和圆只有一个公共点 A，它是圆的切线。|从圆心 O 拖出一条半径，连到 A。',
  compare:'量出来，OA 和切线成 90 度。|一定是直角吗？沿切线拖动 P，找离 O 最近的位置。',
  property:'离 O 最近的就是 A。垂线段最短，所以 OA⊥l。|反过来，过半径外端又垂直于半径的直线，一定是切线吗？在圆周上另点一点 B。',
  square:'B 是半径 OB 的外端。|拖三角板，把直角顶点放到 B 上。',
  draw:'一条直角边贴住了 OB。|从 B 沿另一条直角边画一条直线。',
  ignite:'这条直线垂直于 OB，d＝r，它就是切线。|点红色开关，看火星是不是沿着它飞。',
  lit:'火星正沿着你画的切线飞出。|拖着 B 绕砂轮走一圈，看这些切线会围出什么。',
  guard:'每条切线都只碰圆上一点，一圈切线围出了圆。|转动护罩，把火星挡住。',
  end:'火星沿切线飞出，护罩挡住了它的去路。',
};
const initial=()=>({step:'approach',a:startAngle,d:1.34,ext:0,rx:0,ry:0,p:.54,sx:0,sy:0,draw:0,guard:0});
const v=(x,y)=>new T.Vector2(x,y);
const txt={
  away:'直线与圆没有公共点，这时称这条直线与圆相离．',
  touch:'直线与圆只有一个公共点，这时称这条直线与圆相切，这条直线叫作圆的切线，这个点叫作切点．',
  cross:'直线与圆有两个公共点，这时称这条直线与圆相交，这条直线叫作圆的割线．',
  proof:'设 P 为直线 l 上不同于点 A 的点，因为直线 l 与 ⊙O 只有一个公共点 A，所以点 P 在 ⊙O 外，从而 OP＞OA，即半径 OA 是圆心 O 与直线 l 上的点的最短连线．因此，半径 OA 与直线 l 垂直．',
};
export default {
  id:'qiexian',fig:'图30.1-11',title:'圆的切线',flow:'explore',ask:opening,
  need:'这里不计重力，只看火星离开砂轮时的方向。',
  conclusion:{page:157,rect:[64,106,337,154],crops:[{page:156,rect:[64,523,240,545]},{page:157,rect:[64,108,337,152]}],quote:property+' '+criterion,why:property+' 反过来，直线过半径的外端并与半径垂直，圆心到直线的距离就等于半径。',src:'课本 · 第150页切线的性质，第151页切线的判定与砂轮实例'},
  create({aim,camera,tag}){
    let leaveMath = null;
    const group=new T.Group(),m=makeGrinder(group),g=makeDrawing(m.face),family=makeEnvelope(m.face);
    const frame=new T.Mesh(new T.BoxGeometry(.37,.315,.14),new T.MeshBasicMaterial({opacity:0,transparent:true,depthWrite:false}));
    frame.position.y=.158;group.add(frame);
    const S=initial(), records=new Map(),timers=new Set();
    let ui,board,motor,cue,lastHead='',caption='',done=false,review=false,dead=false;
    let slide=0,guardStart=0,strokeStart=-Infinity,lastStep='',cancelled=false;
    let crossed=false,compared=false,initialD=0,startP=0,squareStart,heldPoint,blocked=false,lastArc=null,sparkTime=0,flashAt=-10000;
    const later=(ms,fn)=>{const id=setTimeout(()=>{timers.delete(id);if(!dead)fn();},ms);timers.add(id);};
    const clearTimers=()=>{for(const id of timers)clearTimeout(id);timers.clear();};
    const enabled=step=>!cancelled&&S.step===step;
    // 回看某一步以后，直接从那一步接着玩。
    function take(){
      if(!review)return;review=false;
      for(const row of board.querySelectorAll('button'))row.classList.remove('selected');
    }
    function align(){
      const q=m.face.getWorldQuaternion(new T.Quaternion()),wanted=new T.Vector3(0,0,-1).applyQuaternion(q);
      if(camera.getWorldDirection(new T.Vector3()).angleTo(wanted)>.045)aim(dir);
    }
    function hum(on){if(on&&!motor)motor=new Tone({freq:82,type:'triangle',gain:.013});motor?.on(on);}
    function paint(){
      if(lastStep!==S.step){
        lastStep=S.step;
        strokeStart=!review&&['square','ignite'].includes(S.step)?performance.now():-Infinity;
      }
      m.placeBar(S.a,S.d,slide);m.guard.rotation.z=S.guard;g.render(S,Math.min(1,(performance.now()-strokeStart)/400));
      m.bar.visible=!['square','draw','ignite'].includes(S.step);
      family.shape.visible=['sweep','guard','end'].includes(S.step);
    }
    function say(s){
      if(caption!==s){caption=s;m.engrave(s);}
      ui.status(s.replace('|','　'));
    }
    function enter(step,msg){
      S.step=step;paint();say(msg||lines[step]);
      if(['radius','compare','square'].includes(step))align();
    }
    function note(id,head,body,comment=lines[S.step]){
      if(records.has(id))return;
      if(head!==lastHead){const h=document.createElement('h4');h.textContent=head;if(id==='question')h.className='ac-q';board.append(h);lastHead=head;}
      const el=document.createElement('button');el.type='button';el.className='ac-row'+(id==='question'?' ac-q':/^(答|问题)$/.test(head)?' ac-plain':'');el.innerHTML=body;
      const rec={state:{...S},comment,crossed,seen:[...family.seen]};records.set(id,rec);
      el.onclick=()=>{
        if(!done)return;clearTimers();review=true;hum(false);Object.assign(S,rec.state);
        crossed=rec.crossed;compared=false;lastArc=null;flashAt=-10000;strokeStart=-Infinity;lastStep=S.step;
        family.clear();for(const k of rec.seen)family.mark(k*tau/samples);
        paint();say(comment);align();for(const row of board.querySelectorAll('button'))row.classList.toggle('selected',row===el);
      };
      board.append(el);
      requestAnimationFrame(()=>{
        const sc=board.closest('.p-body');if(!sc||!el.isConnected)return;
        const bottom=el.getBoundingClientRect().bottom-sc.getBoundingClientRect().bottom+16;
        if(bottom>0)sc.scrollTop+=bottom;
      });
    }
    function ding(freq,p){g.burst(p);sfx.ding(freq,{gain:.068,decay:.48});}
    function position(d){
      if(!enabled('approach'))return;
      if(!records.has('away'))note('away','位置关系',txt.away+' <i class="ac-g">d＞r</i>','相离，d＞r。|继续推钢条，什么时候第一次碰到圆？');
      const previous=S.d;
      d=clamp(d,.66,1.55);
      S.d=Math.abs(d-1)<.055||(previous-1)*(d-1)<0?1:d;
      paint();
      if(S.d===1){
        if(previous!==1)ding(820,normal(S.a));
        note('touch','位置关系',txt.touch+' <i class="ac-g">d＝r</i>','相切，d＝r。|再向里推，会出现几个公共点？');
        say(crossed?'相切，d＝r。|松开钢条，看看火星。':'相切，d＝r。|再向里推，会出现几个公共点？');
      }else if(S.d<1){
        crossed=true;note('cross','位置关系',txt.cross+' <i class="ac-g">d＜r</i>','有两个公共点，相交，d＜r。|把钢条退回到刚好相切，再松手。');
        say('有两个公共点，相交，d＜r。|把钢条退回到刚好相切，再松手。');
      }else say('相离，d＞r。|'+(crossed?'退得太远了，往里推到刚好相切。':'继续推，什么时候第一次碰到圆？'));
    }
    function releaseBar(){
      if(enabled('approach')&&S.d===1&&crossed)enter('freeze');
    }
    function freeze(){
      if(!enabled('freeze'))return;take();hum(false);S.ext=0;enter('extend');
    }
    function extend(p,start){
      if(!enabled('extend'))return;
      S.ext=clamp(v(start.x-p.x,start.y-p.y).dot(tangent(S.a)),0,1.45);paint();
      if(S.ext>1.15)extended();
    }
    function extended(){
      if(!enabled('extend'))return;
      if(S.ext<.53){say('还没有拖过 A。|抓住亮线，沿火星来的方向继续往回拖。');return;}
      ding(740,normal(S.a));Object.assign(S,{ext:1.45,rx:0,ry:0,step:'radius'});
      note('tangent','探究','火星飞出的这条直线和圆只有一个公共点 A，它是圆的切线。');enter('radius');
    }
    function radius(p){
      if(!enabled('radius'))return;
      S.rx=p.x;S.ry=p.y;paint();
      if(normal(S.a).distanceTo(v(p.x,p.y))<.06)join();
    }
    function join(){
      if(!enabled('radius'))return;
      const A=normal(S.a);
      const end=v(S.rx,S.ry),over=end.length()>=1&&end.clone().normalize().distanceTo(A)<.15;          // 方向对、只是拖过了头：收回到 A
      if(!over&&A.distanceTo(end)>.15){say('半径还没有连到切点。|从 O 出发，一直拖到 A。');return;}
      ding(1000,A);Object.assign(S,{rx:A.x,ry:A.y,p:.54,step:'compare'});compared=false;
      note('angle','探究','连接 O，A 两点，得到过切点 A 的半径 OA。量得半径与切线的夹角为 90°。');enter('compare');
    }
    function moveP(p){
      if(!enabled('compare'))return;
      let t=clamp(v(p.x,p.y).sub(normal(S.a)).dot(tangent(S.a)),-1,1.11);
      if(Math.abs(t)<.14)t=0;
      if(Math.abs(startP-t)>.16)compared=true;
      if(t===0&&S.p!==0)ding(880,normal(S.a));
      S.p=t;paint();
      say(t===0?'P 与 A 重合，OP＝OA，这时最短。|在这里松手。':'P 在圆外，OP＞OA。|继续沿切线拖，哪里离 O 最近？');
    }
    function shortest(){
      if(!enabled('compare')||!compared||S.p!==0)return;
      S.step='property';note('proof','证明',txt.proof);
      note('property','性质','<b>'+property+'</b>');enter('property');
    }
    function pickB(p){
      if(!enabled('property'))return;
      if(!p||Math.abs(Math.hypot(p.x,p.y)-1)>.15){say('B 要在圆周上。|在砂轮边缘另点一个位置。');return;}
      const angle=Math.atan2(p.y,p.x);
      if(normal(angle).distanceTo(normal(S.a))<.18){say('这里就在 A 旁边。|在砂轮边缘换一个远一点的位置。');return;}
      take();S.a=angle;const corner=along(angle,.49,-.21);S.sx=corner.x;S.sy=corner.y;S.draw=0;ding(700,normal(angle));enter('square');
    }
    function shiftSquare(p,start){
      if(!enabled('square'))return;
      S.sx=squareStart.x+p.x-start.x;S.sy=squareStart.y+p.y-start.y;paint();
      if(v(S.sx,S.sy).distanceTo(normal(S.a))<.07)seat();
    }
    function seat(){
      if(!enabled('square'))return;
      const b=normal(S.a);if(v(S.sx,S.sy).distanceTo(b)>.16){say('直角顶点还没到 B。|再把三角板往 B 移。');return;}
      S.sx=b.x;S.sy=b.y;S.draw=0;ding(820,b);enter('draw');
    }
    function trace(p){
      if(!enabled('draw'))return;const pt=v(p.x,p.y).sub(normal(S.a));
      if(Math.abs(pt.dot(normal(S.a)))>.34){say('离开尺边了。|沿三角板经过 B 的那条直角边画。');return;}
      S.draw=clamp(pt.dot(tangent(S.a)),0,1.12);paint();if(S.draw>.95)drawn();
    }
    function drawn(){
      if(!enabled('draw'))return;
      if(S.draw<.37){say('线还太短。|从 B 沿尺边再画长一点。');return;}
      ding(1000,normal(S.a));S.step='ignite';
      note('criterion','判定','过 B 作 OB 的垂线，圆心到它的距离就是 OB，<i class="ac-g">d＝r</i>。<b>'+criterion+'</b>');enter('ignite');
    }
    function ignite(){
      if(!enabled('ignite'))return;take();hum(true);S.step='lit';ding(1100,normal(S.a));
      note('lit','验证','打开砂轮，火星沿着过 B 的这条切线飞出。');enter('lit');
    }
    function startSweep(){
      if(S.step==='lit'){family.clear();family.mark(S.a);S.step='sweep';paint();}
      hum(true);lastArc=S.a;
    }
    function sweep(p){
      if(!enabled('sweep'))return;
      const r=Math.hypot(p.x,p.y);
      if(r<.55||r>1.5){lastArc=null;return;}
      const a=Math.atan2(p.y,p.x),delta=lastArc===null?0:Math.atan2(Math.sin(a-lastArc),Math.cos(a-lastArc));
      if(Math.abs(delta)<.65){
        const steps=Math.max(1,Math.ceil(Math.abs(delta)*samples/tau*2));
        for(let j=1;j<=steps;j++)family.mark(a-delta*(1-j/steps));
      }
      lastArc=a;S.a=a;paint();if(family.seen.size>=samples)swept();
    }
    function swept(){
      if(!enabled('sweep'))return;lastArc=null;
      if(family.seen.size<samples){say('还没有走满一圈。|沿轮边继续拖，把没有亮线的那一段也走完。');return;}
      flashAt=performance.now();ding(660,normal(S.a));
      later(115,()=>sfx.ding(825,{gain:.062}));later(245,()=>sfx.ding(990,{gain:.074,decay:.85}));
      const gap=guardGap(S.guard);if(gap<.6||gap>2.9)S.guard=aside();
      blocked=false;S.step='guard';
      note('family','发现','每一条切线都只碰圆上一点。一圈切线，把圆围了出来。');enter('guard');
    }
    const isBlocked=()=>Number.isFinite(guardDistance(S.a,S.guard));
    const guarding=()=>!cancelled&&['guard','end'].includes(S.step);
    // 护罩前缘离接触点还有多远（顺着火星飞的方向量）。钢条占着的地方，护罩进不去。
    const guardGap=g=>(((S.a-g-4.63)%tau)+tau)%tau;
    const aside=()=>S.a-.133;
    function turnGuard(step){
      if(!guarding())return;
      let gap=guardGap(S.guard)-step,stopped=false;
      if(gap<.2)gap=.2;if(gap>2.95){gap=2.95;stopped=true;}
      S.guard=S.a-4.63-gap;m.guard.rotation.z=S.guard;
      const now=isBlocked();
      if(now&&!blocked)ding(520,normal(S.a));
      blocked=now;
      say(now?'火星的去路被护罩挡住了。'+(S.step==='guard'?'|在这里松手。':''):
        stopped?'钢条挡住了护罩。|从另一边转过来，转到火星前面。':'火星从护罩外面飞走了。|沿轮缘转动护罩，转到火星前面。');
    }
    function guarded(){
      if(!enabled('guard')||!blocked)return;
      hum(false);done=true;board.classList.add('complete');S.step='end';
      note('answer','答',answer);enter('end');ui.unlock();ui.fold(false);
    }
    function reset(){
      clearTimers();hum(false);review=done=crossed=compared=blocked=false;lastArc=null;flashAt=-10000;
      Object.assign(S,initial());records.clear();family.clear();board.replaceChildren();board.classList.remove('complete');
      lastHead='';slide=0;cue.reset();ui.relock();ui.go(1);
      // 开场先问问题，再顺着问题带出第一步要做的事；板书第一行就是这个问题
      note('question','问题',opening,opening);
      paint();say('火星从砂轮上飞出去，朝哪个方向飞？|先抓住钢条，把它推向砂轮。');
    }
    const drags=[];
    function drag(obj,step,hint,handlers){
      drags.push({obj,plane:'xy',offset:.163,enabled:()=>enabled(step),hint:()=>enabled(step)?hint:'',...handlers,
        onStart(p){take();handlers.onStart?.(p);}});
    }
    drag(m.bar,'approach','抓住钢条，推向轮心',{onStart(){hum(true);initialD=S.d;},
      onDrag(p,start){position(initialD+v(p.x-start.x,p.y-start.y).dot(normal(S.a)));},onEnd:releaseBar});
    drag(g.line,'extend','把火星的亮线向 A 后方拉长',{onDrag:extend,onEnd:extended});
    drag(g.origin,'radius','从轴心牵一条半径到 A',{onDrag:radius,onEnd:join});
    drag(g.other,'radius','接着拖到 A',{onDrag:radius,onEnd:join});
    drag(g.P,'compare','沿直线移动 P，再拖回切点',{onStart(){startP=S.p;},onDrag:moveP,onEnd:shortest});
    drag(g.square,'square','把三角板的直角顶点移到 B',{onStart(){squareStart=v(S.sx,S.sy);},onDrag:shiftSquare,onEnd:seat});
    // The same contact handle is used for ruling a line and for travelling around the rim.
    drags.push({obj:g.contact,plane:'xy',offset:.17,enabled:()=>enabled('draw')||enabled('lit')||enabled('sweep'),
      hint:()=>enabled('draw')?'从 B 沿着尺边画出直线':enabled('lit')||enabled('sweep')?'拖着 B 沿轮缘走一圈':'',
      onStart(){take();heldPoint=S.step;if(heldPoint!=='draw')startSweep();},onDrag(p){if(heldPoint==='draw')trace(p);else sweep(p);},
      onEnd(){if(heldPoint==='draw')drawn();else swept();}});
    for(const part of m.guardParts)drags.push({obj:part,plane:'xy',offset:.163,enabled:guarding,
      hint:()=>S.step==='guard'?'沿轮缘转动护罩，挡住火星':'',cueTarget:m.guard,
      onStart(p){take();guardStart=p?Math.atan2(p.y,p.x):0;blocked=isBlocked();if(S.step==='guard')hum(true);},
      onDrag(p){const a=Math.atan2(p.y,p.x),d=Math.atan2(Math.sin(a-guardStart),Math.cos(a-guardStart));guardStart=a;turnGuard(d);},onEnd:guarded});
    const taps=[{obj:m.wheel,hint:()=>enabled('freeze')?'点一下，让火星停住':enabled('property')?'在砂轮边缘另点一点 B':'',enabled:()=>enabled('freeze')||enabled('property'),
      onTap:ray=>S.step==='freeze'?freeze():pickB(rayToLocal(ray,m.face,'xy',.152))},
      {obj:m.key,hint:()=>enabled('ignite')?'点红色开关，检验你画的线':'',enabled:()=>enabled('ignite'),onTap:ignite}];
    const api=draggable(m.face,drags,{taps,tip:tag('','pill'),onClick(ray){
      if(!enabled('property'))return false;
      const p=rayToLocal(ray,m.face,'xy',.152);
      if(!p||Math.abs(Math.hypot(p.x,p.y)-1)>.045)return false;
      pickB(p);return true;
    }});
    const focus={approach:m.bar,freeze:m.wheel,extend:g.line,radius:g.origin,compare:g.P,property:m.wheel,square:g.square,draw:g.contact,ignite:m.key,lit:g.contact,sweep:g.contact,guard:m.guardParts[1]};
    const cancellable={...api,up(ray,e){
      const before=cancelled;cancelled=before||e?.type==='pointercancel';
      try{return api.up(ray,e);}finally{cancelled=before;}
    }};
    cue=mathActionCue(camera,cancellable,api,()=>focus[S.step]||null);
    function key(e){
      if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;
      if(e.code==='Space'&&enabled('freeze')){e.preventDefault();freeze();}
      if(e.key.toLowerCase()==='r'){cancelled=true;cue.pointer.up(null,{type:'pointercancel'});cancelled=false;reset();align();}
    }
    const qa=[
      ['approach','钢条靠近、相切、相交、退回',()=>{position(1.2);position(1);position(.78);position(1);releaseBar();}],
      ['freeze','定格并回溯火星',()=>{freeze();extend(along(S.a,1,-.7),along(S.a,1,.6));if(S.step==='extend')extended();}],
      ['radius','连到切点',()=>{radius(normal(S.a));if(S.step==='radius')join();}],
      ['compare','比较并回到最短处',()=>{startP=S.p;moveP(along(S.a,1,.96));if(S.p<.9)throw Error('P 未离开 A');moveP(normal(S.a));shortest();}],
      ['property','另取半径的外端',()=>pickB(normal(2.18))],
      ['square','三角板贴住半径',()=>{squareStart=v(S.sx,S.sy);shiftSquare(normal(S.a),squareStart);if(S.step!=='draw')throw Error('没有吸住');}],
      ['draw','沿直角边作切线',()=>{trace(along(S.a,1,.6));drawn();}],
      ['ignite','开砂轮核判定',ignite],
      ['lit','走过完整圆周',()=>{startSweep();const a=S.a;lastArc=a;for(let i=1;i<=96;i++)sweep(normal(a+tau*i/96));if(S.step!=='guard')throw Error('一圈没有走满');}],
      ['guard','护罩转到火星前面',()=>{turnGuard(.1);if(blocked)throw Error('还没到就挡住了');for(let i=0;i<80&&!blocked;i++)turnGuard(.05);guarded();}],
      ['end','答句和切线覆盖',()=>{if(!done||!records.has('answer')||family.seen.size!==samples)throw Error('缺答句或切线');}],
    ].map(([step,name,run,wait=1.6])=>({name,wait,run(){if(S.step!==step)throw Error('应为 '+step+'，实际为 '+S.step);run();}}));
    return {group,card:false,place:'spread',scale:.92,size:{w:.37,h:.315,d:.16},view:{elev:17,azim:0,lookY:.5,frameMargin:1.12},pointer:cue.pointer,
      mount(u) {
        leaveMath = mathOwn(group);ui=u;board=document.createElement('section');board.className='ac-board';u.controls.append(board);
        u.controls.closest('.p-step')?.classList.add('ac-lesson');
        reset();addEventListener('keydown',key);
        requestAnimationFrame(()=>{if(!dead)aim(dir);});later(700,()=>aim(dir));},
      update(dt){if(!ui)return;const moving=(!review||['lit','sweep','guard','end'].includes(S.step))&&['approach','freeze','lit','sweep','guard','end'].includes(S.step);
        const desiredSlide=['approach','sweep'].includes(S.step)?0:['guard','end'].includes(S.step)?-.75:-.52;
        // 选好 B 以后护罩让到对面去，不挡火星；等他自己来转。
        if(['square','draw','ignite','lit','sweep'].includes(S.step)){const off=aside()-S.guard;S.guard+=Math.atan2(Math.sin(off),Math.cos(off))*(1-Math.exp(-Math.min(.1,dt)*7));m.guard.rotation.z=S.guard;}
        slide+=(desiredSlide-slide)*(1-Math.exp(-Math.min(.1,dt)*8));m.placeBar(S.a,S.d,slide);
        if(strokeStart!==-Infinity){const f=Math.min(1,(performance.now()-strokeStart)/400);g.render(S,f);if(f===1)strokeStart=-Infinity;}
        if(moving){sparkTime+=Math.min(.06,dt);m.wheel.rotation.z-=Math.min(.06,dt)*2.1;}
        const frozen=S.step==='extend',shielded=['guard','end'].includes(S.step),on=(S.d===1&&moving)||frozen||S.step==='lit'||shielded;
        g.emit(S.a,on,sparkTime,frozen,Math.min(shielded?guardDistance(S.a,S.guard):Infinity,g.reach(S.a)));family.light(Math.max(0,1-(performance.now()-flashAt)/1350));cue.update(S.step);},
      dispose() {
        leaveMath?.();dead=true;clearTimers();motor?.stop();cue.dispose();api.dispose();removeEventListener('keydown',key);},debug:{S,qa,parts:()=>({face:m.face,key:m.key})},
    };
  },
};
