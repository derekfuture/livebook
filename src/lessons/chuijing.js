import * as T from 'three';
import { makeBench, radius, spring, half, tilt, span } from './kit/archBench.js';
import { makeDrawing, polar, mirror } from './kit/archDrawing.js';
import { construction, equationRow, equationY } from './kit/archReasoning.js';
import { draggable, clamp } from './kit/interact.js';
import { mathOwn } from './kit/mathPhone.js';
import { mathActionCue } from './kit/mathActionCue.js';
import { sfx } from './kit/audio.js';
import './kit/archNotes.css';

const symmetry='圆是轴对称图形，任何一条直径所在直线都是圆的对称轴．';
const theorem='垂直于弦的直径平分弦，并且平分弦所对的两条弧．';
const converse='平分弦（不是直径）的直径垂直于弦，并且平分弦所对的两条弧．';
const answer='因此，赵州桥主桥拱的半径长约为 '+radius.toFixed(1)+' m．';
const opening='跨度 37 m、拱高 7.23 m，画赵州桥主拱的圆规要张开多少米？';
const questions={
  first:'圆样沿这根直径折起来，两边能合上吗？',rotate:'换个方向对折，还能严丝合缝吗？',
  again:'沿你选的方向折，两边还合得上吗？',point:'为什么随便挑一个边缘点，它的像还在圆上？',
  fixed:'如果把 M 移到折轴的一端，它的像在哪里？',align:'轴上的点折过去不动，怎样让弦的两个端点也合上？',
  pair:'沿这根垂径对折，除了弦，还有什么同时重合？',vary:'把弦挪到别的高度，刚才的三对还会重合吗？',
  repeat:'这条新弦和它的两条弧也能一起合上吗？',inverse:'只给弦的中点 N，哪条直径一定垂直于弦？',
  diameter:'推论中为什么要排除直径？能把这条弦变成直径吗？',exception:'现在绕 O 斜拨直径，还会垂直吗？',
  measure:'回到桥上，哪条弦是跨度？把横尺架到两只拱脚。',arm:'在中线上试取圆心 O，把半径牵到一只拱脚。',
  compass:'上下移动试圆心 O，经过拱脚的弧比拱顶高还是低？',corner:'半径是多少米，图上量不准，要算。三角形的直角在哪里？',end:'答出来了。板书上的每一行都可以再看。',
  rings:'过 O 作一条垂径，能同时平分哪两条弦？',ringsCut:'垂径平分两条弦。从左半弦 AP 去掉哪段才剩 AC？',ringsOther:'右半弦上要去掉和 CP 等长的一段，选哪段？',ringsCompare:'把左边剩下的 AC 平移到右边，它与哪一段重合？',
  square:'两条弦相等，先在一条弦上取出从 A 出发的半弦。',squareNext:'另一条弦上，哪一段和刚取出的半弦等长？',
  tunnel:'M 已是隧道底边的中点，过它的哪条直线给出直角？',tunnelArm:'把圆心连到一只洞底端点，能得到什么三角形？',
};
const tasks={rings:'同心圆截弦',square:'等弦围方',tunnel:'隧道半径'};
function initial(){return {mode:'first',survey:true,axis:.32,h:.38,fold:0,sheet:true,shaft:true,chord:false,mid:false,
  pairs:false,bar:false,handle:null,t:.42,miss:false,app:false,trace:false,practice:'',practiceSide:-1,part:0,firstHalf:'',measured:false,arm:null,gesture:0,carried:null,
  trial:0,oy:0,solved:false,lines:0,rightKnown:false,halfKnown:false,heightKnown:false,radiusKnown:false,slots:[null,null,null]};}
const frac=(a,b)=>'<span class="ac-fr"><span>'+a+'</span><span>'+b+'</span></span>';
const halfChord='<i class="ac-g">MN = M′N</i>';
const drawPose=S=>({...S,slots:S.slots.slice(),handle:S.handle&&S.handle.slice(),arm:S.arm&&S.arm.slice()});

export default {
  id:'chuijing',fig:'图29.2-2',title:'垂径定理',flow:'explore',ask:opening,need:'先在圆样上找到对称，再给桥拱放样。',
  conclusion:{page:130,rect:[62,42,426,131],quote:theorem+' '+converse,
    why:'沿垂径对折，两个弦端重合，两条弧也各自对折。桥脚间的半跨是 18.5 m，圆心到弦的距离是 R − 7.23 m。用勾股定理就能求出圆弧的半径。',
    src:'课本 · 第123–125页，垂直于弦的直径'},
  create({aim,camera,tag}){
    let leaveMath = null;
    const group=new T.Group(),{face,engrave}=makeBench(group),d=makeDrawing(face);
    const frame=new T.Mesh(new T.BoxGeometry(.37,.285,.14),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    frame.position.y=.145;group.add(frame);
    const S=initial(),records=[],tried=new Set(),timers=new Set();
    let ui,board,choices,caption='',finished=false,reviewing=false,live=null,locked=false,dirty=true,dead=false;
    let motion=null,fromFold=0,startOffset=0,oldHeight=0,startAxis=0,stale=false,traveled=0,lastAngle=0,lastGroup='';
    const active=()=>!locked&&!reviewing;
    const later=(ms,fn)=>{const id=setTimeout(()=>{timers.delete(id);if(!dead)fn();},ms);timers.add(id);};
    function clearTimers(){for(const id of timers)clearTimeout(id);timers.clear();motion=null;locked=false;}
    function ask(message){
      const s=message||questions[S.mode];
      if(s!==caption){caption=s;engrave(s);}
      ui?.status(s.replace('|','　'));
    }
    let inkStart=-1000,inkFrame=0;
    // found：刚才得出的一句，和下一步一起留在牌子上，直到他动手。
    function enter(mode,patch={},found='',next=''){
      if(['point','align','inverse','vary','repeat','measure','arm','compass','equation','rings','ringsCut','ringsOther','ringsCompare','square','squareNext','tunnel','tunnelArm'].includes(mode))d.beginTransition();
      Object.assign(S,patch,{mode});
      inkStart=['align','point'].includes(mode)?performance.now():-1000;
      inkFrame=0;dirty=true;ask(found?found+(next===null?'':'|'+(next||prompt())):next||prompt());
    }
    function note(head,html,msg){
      const state=drawPose(S);
      const row=document.createElement('button');row.type='button';row.className='ac-row'+(/^(答|问题)$/.test(head)?' ac-plain':'');row.innerHTML=html;
      if(lastGroup!==head){const h=document.createElement('h4');h.textContent=head;board.append(h);lastGroup=head;}
      board.append(row);records.push({row,state,msg,head});
      scrollToWork(row);
    }
    function replay(rec){
      // 正在自己展开或正在写推导的那几秒，先让它演完。
      if(locked)return;
      clearTimers();if(!reviewing)live={state:drawPose(S),caption};reviewing=true;Object.assign(S,drawPose(rec.state));dirty=true;d.beginTransition();ask(rec.msg);
      for(const entry of records)entry.row.classList.toggle('selected',entry===rec);
    }
    // A short burst belongs to the two points that meet, in the plane of the sample.
    const segments=[];
    for(let i=0;i<12;i++){const a=i*Math.PI/6;segments.push(.034*Math.cos(a),.034*Math.sin(a),0,.083*Math.cos(a),.083*Math.sin(a),0);}
    const rays=new T.BufferGeometry();rays.setAttribute('position',new T.Float32BufferAttribute(segments,3));
    const flashes=Array.from({length:3},()=>{const m=new T.LineSegments(rays,new T.LineBasicMaterial({color:0xffd878,transparent:true,depthTest:false}));m.visible=false;m.renderOrder=9;face.add(m);return m;});
    let burstAt=-10000;
    function beat(points,strong=false){burstAt=performance.now();flashes.forEach((f,i)=>{f.visible=!!points[i];if(points[i])f.position.set(...points[i],.064);});sfx.ding(strong?1040:790,{gain:strong?.045:.024});}
    // 折好以后停一下让他看清，再自己展开，然后停住：发现和下一步一直在牌子上。
    function openAfter(message,fn,hold=1000){
      locked=true;ask(message);later(hold,()=>{S.trace=false;motion={start:performance.now(),from:S.fold,fn};});
    }
    function foldEnd(){
      if(S.fold<.75){if(S.fold>.02)ask('还差一点。|沿折轴接着折，把两边合到一起。');return;}
      S.fold=1;d.layout(S);
      if(S.mode==='align'&&S.axis!==0){
        S.miss=true;dirty=true;
        openAfter('圆合上了，弦的两个端点却错开了。|转动铜轴，换一条折轴再试。',()=>{S.miss=false;dirty=true;},1300);return;
      }
      if(S.mode==='first'){
        beat([[0,0]]);note('探究','沿一条直径对折，圆样的两边重合。','沿这条直径折，两边重合了。');
        const next=['沿这条直径折，两边重合了。','转动铜轴，换个方向再折一次。'];
        openAfter(next.join('|'),()=>enter('rotate',{},...next));return;
      }
      if(S.mode==='again'){
        beat([[0,0]]);note('结论',symmetry,symmetry);
        const next=['任何一条直径所在直线，都是圆的对称轴。','再看圆边上一点 M。拖到别处，它的像 M′ 会不会跑到圆外？'];
        openAfter(next.join('|'),()=>enter('point',{sheet:false,handle:polar(S.t)},...next));return;
      }
      if(S.mode==='pair'||S.mode==='repeat'){
        const other=S.mode==='repeat',w=Math.sqrt(1-S.h*S.h);
        S.pairs=true;dirty=true;beat([[-w,S.h],[0,1],[0,-1]],!other);
        note(other?'定理':'证明',other?theorem:halfChord+'。M 的像仍在圆上，又在过 M 且垂直于轴的弦线上，正是另一交点 M′。N、A、B 都不动，两条弧各自对折。',
          other?theorem:'弦的两半、经过 A 的两段弧、经过 B 的两段弧分别重合。');
        const next=other?['垂直于弦的直径平分弦，也平分弦所对的两条弧。','反过来，只知道弦的中点 N：转动直径，让它穿过 N。']:
          ['弦的两半重合，两边的弧也分别重合。','把弦挪到别的高度，还会这样吗？'];
        openAfter(next.join('|'),()=>other?enter('inverse',{sheet:false,axis:.48,bar:false,mid:true},...next):(oldHeight=S.h,enter('vary',{sheet:false,bar:true},...next)),1700);
      }
    }
    function turnAxis(p,start){
      const delta=Math.atan2(p.y,p.x)-Math.atan2(start.y,start.x);
      let a=startAxis+Math.atan2(Math.sin(delta),Math.cos(delta));
      if(['align','inverse'].includes(S.mode)&&Math.abs(Math.sin(a))<.073)a=0;
      if(a===0&&S.axis!==0)sfx.ding(760,{gain:.03});
      S.axis=a;S.mid=S.mode==='inverse'||(S.chord&&a===0);dirty=true;
    }
    function axisEnd(){
      if(S.mode==='rotate'&&Math.abs(Math.sin(S.axis-.32))>.12){enter('again',{},'折轴换了方向。','沿它把圆样折过去，两边还合得上吗？');return;}
      if(S.mode==='align'){
        if(S.axis===0)enter('pair',{mid:true},'这条直径和弦垂直了。','沿它对折，弦和弧会怎样？');
        else {ask('这条轴还是斜的。|沿它折折看，或者接着转，让弦的两端能合上。');}
        return;
      }
      if(S.mode==='inverse'){
        if(S.axis!==0){ask('还没有穿过 N。|接着转，让直径经过弦的中点 N。');return;}
        note('推论',converse+' O 到两端等距，O、N 是垂直平分线上两个不同的点。',converse);
        enter('diameter',{bar:true,sheet:false},'这条直径过弦的中点，就垂直于弦，也平分两条弧。','这条弦如果是直径呢？把它拖到圆心 O 试试。');return;
      }
      if(S.mode==='exception'&&Math.abs(Math.sin(S.axis))>.21){
        beat([[0,0]]);const text='两条直径总在中点相交，却不一定垂直。';
        note('条件',text+' 所以推论里写着“不是直径”。',text);
        // 横着的这条弦就是等会儿量桥的尺：拿起它，才换到桥上。
        enter('measure',{bar:true},text,'所以弦不能是直径。回到桥上：拿起横尺，架到两只拱脚。');return;
      }
    }
    function moveBar(y){
      const mode=S.mode,before=S.h;
      S.h=clamp(y,-.86,.86);
      if(mode==='diameter'&&Math.abs(S.h)<.055)S.h=0;
      if(mode==='measure'&&Math.abs(S.h-spring)<.055)S.h=spring;
      if(S.h!==before&&(mode==='diameter'&&S.h===0||mode==='measure'&&S.h===spring))sfx.ding(820,{gain:.04});
      dirty=true;
    }
    function barEnd(){
      if(S.mode==='vary'&&Math.abs(S.h-oldHeight)>.15&&Math.abs(S.h)>.075)enter('repeat',{sheet:true,bar:false,pairs:false,fold:0},'弦换了位置。','再沿这条直径对折一次。');
      else if(S.mode==='vary')ask(Math.abs(S.h)<=.075?'这时弦快成直径了。|先换个别的高度，看看普通的弦。':'挪得还不多。|再挪远一点，换个明显不同的高度。');
      else if(S.mode==='diameter'&&S.h===0)enter('exception',{bar:false,mid:true},'弦变成了直径，它的中点就是 O。','把铜轴斜着拨开：还平分这条弦吗？还垂直吗？');
      else if(S.mode==='measure'&&S.h===spring){
        const t=.40,rr=(half*half+t*t)/(2*t),oy=spring+t-rr;
        beat([[-half,spring],[half,spring]]);
        enter('arm',{bar:false,measured:true,oy,handle:[0,oy],arm:[0,oy]},'尺的两端是拱脚 A、B，AB＝37 m，中点是 D。','圆心到 A、B 一样远，所以在 AB 的中垂线上。从 O 拖出一条半径，连到一只拱脚。');
        note('放样','尺的两端是拱脚 A、B，AB = 37 m。尺的中点记作 D。','横尺架在两只拱脚之间，D 是尺的中点。');
      }
    }
    // 屏幕上这么多像素，在图上是多长。
    function reach(px){
      const at=y=>{const v=face.localToWorld(new T.Vector3(0,y,0)).project(camera);return [v.x*innerWidth/2,v.y*innerHeight/2];};
      const a=at(0),b=at(1);return px/Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]));
    }
    function setTrialCenter(y){
      const last=S.oy;S.oy=clamp(y,-.58,spring-.13);
      if(S.mode==='compass'&&Math.abs(S.oy)<reach(9)){S.oy=0;if(last!==0)sfx.ding(1040,{gain:.04});}
      const dx=spring-S.oy;
      S.trial=Math.sqrt(dx*dx+half*half)-dx;S.handle=[0,S.oy];dirty=true;
    }
    function trialObservation(){
      const gap=spring+S.trial-1;
      if(Math.abs(gap)<.004)return '弧顶碰到了拱顶';
      return gap>0?'试弧高过拱顶':'试弧低于拱顶';
    }
    function movePoint(p){
      if(['point','fixed'].includes(S.mode)){
        const a=Math.atan2(p.y,p.x);traveled+=Math.abs(Math.atan2(Math.sin(a-lastAngle),Math.cos(a-lastAngle)));lastAngle=a;
        const ends=[S.axis+Math.PI/2,S.axis-Math.PI/2];
        const hit=ends.find(t=>Math.cos(t-a)>(S.mode==='fixed'?.987:.997));
        if(S.mode==='fixed'&&hit!==undefined&&S.t!==hit)sfx.ding(790,{gain:.03});
        S.t=hit===undefined?a:hit;S.handle=polar(S.t);
      }else if(S.mode==='compass'){
        setTrialCenter(p.y);
        const message=trialObservation()+'。|'+(S.oy===0?'松手，圆心就定在这里。':'上下移动 O，让弧顶碰到拱顶。');
        if(caption!==message)ask(message);
      }
      else if(['arm','rings','tunnel','tunnelArm'].includes(S.mode)){
        S.handle=[clamp(p.x,-1,1),clamp(p.y,-1,1)];
        if(S.mode==='arm')S.arm=S.handle.slice();
      }
      dirty=true;
    }
    function pointEnd(){
      const p=S.handle;if(!p)return;
      if(S.mode==='point'&&traveled>.25){
        const msg='因为圆心 O 在折轴上，所以 OM′＝OM，点 M′ 在圆上。';
        note('证明',msg+' 折轴垂直平分连接两个对称点的线段。',msg);
        enter('fixed',{},'不会：O 在折轴上，OM′＝OM，M′ 总在圆上。','把 M 拖到折轴的一端，它的像在哪里？');return;
      }
      if(S.mode==='fixed'&&Math.hypot(...mirror(p,S.axis).map((v,i)=>v-p[i]))<.002){
        beat([p]);note('证明','M 落在折轴上时，它的对称点就是它自己。','折轴上的点，折过去仍在原处。');
        enter('align',{axis:.45,sheet:true,chord:true,handle:null},'折轴上的点，折过去还在原处。','再看一条弦：转动铜轴，让弦的两端折过去能合上。');return;
      }
      if(S.mode==='fixed'){ask('M 还没到折轴上。|再拖到折轴的一端，看它的像在哪里。');return;}
      if(S.mode==='arm'&&Math.hypot(Math.abs(p[0])-half,p[1]-spring)<.16){
        // Both bridge feet give the same triangle; retain the student's chosen foot.
        const foot=[Math.sign(p[0])*half,spring];S.arm=foot;
        setTrialCenter(S.oy);beat([foot]);enter('compass',{},'以 O 为圆心、过两只拱脚，画出一段试弧。','上下移动 O，让弧顶碰到拱顶。');return;
      }
      if(S.mode==='compass'){
        if(S.oy!==0)return;
        beat([[0,1]]);enter('corner',{handle:null},'弧和主拱合上了，圆心找到了。','可半径是多少米？要算：先点出三角形里的直角。');return;
      }
      finishPractice(p);
    }
    function startPractice(kind){
      clearTimers();reviewing=false;
      Object.assign(S,initial(),{practice:kind,survey:false,axis:0,shaft:false,sheet:false,handle:kind==='square'?null:[0,0]});
      const task={rings:'同心的两道圆边，在弦上截下的 AC、BD 一样长吗？',square:'AB、AC 垂直且相等，四边形 ADOE 有什么特点？',tunnel:'洞底宽 4 m，从底边中点到洞顶 6 m。圆弧半径是多少？'}[kind];
      ui.go(1);enter(kind);tried.add(kind);stale=true;
      const old=records.find(rec=>rec.msg===task);
      if(old){
        const from=records.indexOf(old),to=records.findIndex((rec,i)=>i>from&&rec.head==='迁移');
        for(const rec of records.splice(from,(to<0?records.length:to)-from))rec.row.remove();
        for(const h of board.querySelectorAll('h4'))if(h.nextElementSibling?.tagName!=='BUTTON')h.remove();
        lastGroup='';
      }
      note('迁移',task,task);
    }
    function finishPractice(p){
      const close=(x,y)=>Math.hypot(x-p[0],y-p[1])<.14;
      if(S.mode==='rings'&&close(0,.28)){
        enter('ringsCut',{part:1,handle:null},'P 是两条弦共同的中点。','从左半弦 AP 去掉哪段，才剩 AC？');
        note('同心圆','OP 垂直于公共弦线，两次用垂径定理，得到 AP = BP、CP = DP。','大小两条弦共用同一个中点 P。');
      }else if(S.mode==='tunnel'&&close(0,-.8)){
        enter('tunnelArm',{part:1,handle:[0,0],rightKnown:true},'OM 过弦的中点，直角在 M。','再把圆心连到一只洞底端点。');
        note('隧道','M 是弦 CD 的中点。由垂径定理的推论，OM ⊥ CD。','OM 经过弦中点，直角在 M。');
      }else if(S.mode==='tunnelArm'&&(close(-.6,-.8)||close(.6,-.8))){
        S.practiceSide=Math.sign(p[0]);const half=sideNames().base;
        enter('heightLength',{part:2,handle:null,halfKnown:true},'得到直角三角形，半弦 '+half+'＝2 m。');
        note('隧道','<i class="ac-g">'+half+' = '+frac(1,2)+' × 4 = 2 m</i>。','垂径平分弦，半弦是 2 m。');
      }
    }
    function suggestedPiece(){
      if(S.mode==='squareNext')return S.firstHalf==='AD'?'AE':'AD';
      return {ringsCut:'CP',ringsOther:'DP',ringsCompare:'BD',square:'AD'}[S.mode];
    }
    function selectHalf(name){
      const square=S.mode==='square'||S.mode==='squareNext';
      if(square){
        if(name!=='AD'&&name!=='AE'){ask(name+' 也是半弦，要围成 ADOE，该取从 A 出发的哪一段？');return;}
        if(name===S.firstHalf){ask('这条半弦已经取过了，另一条弦上哪段与它相邻？');return;}
      }else if(name!==suggestedPiece()){
        const question={ringsCut:'要留下 AC，应从 AP 中去掉哪段？',ringsOther:'比较 CP 的长度，右侧哪段也是小圆的半弦？',ringsCompare:'AC 在左端，右半弦去掉 DP 后留下哪段？'};
        ask('选中 '+name+'。'+question[S.mode]);return;
      }
      if(S.mode==='ringsCut'){
        enter('ringsOther',{part:2},'左边去掉 CP，剩下 AC。','右半弦上要去掉和 CP 等长的一段，选哪段？');
        note('同心圆','AC = AP − CP。','左边去掉 CP，剩下 AC。');
      }else if(S.mode==='ringsOther'){
        enter('ringsCompare',{part:3},'右边去掉 DP，剩下 BD。','把左边剩下的 AC 平移到右边，比一比。');
        note('同心圆','BD = BP − DP。','右边去掉 DP，剩下 BD。');
      }else if(S.mode==='ringsCompare'){
        practiceResult('同心圆','AP = BP，CP = DP。等长的大半弦减去等长的小半弦，所以 AC = BD。','两边减去等长的小半弦，剩下 AC＝BD。');
      }else if(square){
        const first=S.mode==='square',horizontal=name==='AD';
        const chord=horizontal?'AB':'AC',perp=horizontal?'OD':'OE';
        if(first)enter('squareNext',{part:1,firstHalf:name},name+' 是 '+chord+' 的一半。','另一条弦上，哪一段和它等长？');
        else enter('squareShape',{part:2},'两条弦相等，所以 AD＝AE。');
        note('等弦围方',perp+' ⊥ '+chord+'，由垂径定理，'+name+' = '+frac(1,2)+' '+chord+'。'+(first?'':'两条弦相等，所以 AD = AE。'),
          first?name+' 是 '+chord+' 的一半。':'两条等弦的一半也相等。');
      }
    }
    function practiceResult(head,html,msg){
      S.handle=null;const rest=Object.keys(tasks).filter(id=>!tried.has(id)).map(id=>tasks[id]);
      enter('end',{},msg,rest.length?'板书里还有“'+rest.join('”“')+'”可以试。':null);note(head,html,msg);scrollToWork(choices);
    }
    const tunnel=()=>S.practice==='tunnel';
    function sideNames(){
      if(tunnel())return {base:S.practiceSide<0?'MC':'MD',height:'OM',radius:S.practiceSide<0?'OC':'OD'};
      return {base:S.arm?.[0]>0?'BD':'AD',height:'OD',radius:S.arm?.[0]>0?'OB':'OA'};
    }
    function prompt(){
      const names=sideNames();
      switch(S.mode){
        case 'heightLength':return tunnel()?'从洞高 EM 横向移开 EO，留下的 OM 有多长？':'从半径 OC 横向移开拱高 CD，留下的 OD 有多长？';
        case 'equation':return '把三角形的边拖到图上 a²＋b²＝c² 的对应位置。';
        case 'solve':return '左边展开也有一个 R²，和右边的消掉。点一下等式，把它解出来。';
        case 'squareShape':return '绕 A 把 '+S.firstHalf+' 转到另一条蓝边：三个直角已围成矩形，它还是正方形吗？';
        default:return questions[S.mode];
      }
    }
    function markCorner(){
      if(S.mode!=='corner')return;
      enter('heightLength',{rightKnown:true,halfKnown:true,handle:null,trial:0},'OC 过弦的中点 D，垂直于 AB：直角在 D，半弦 18.5 m。');
      note('推理','∠'+(S.arm[0]>0?'ODB':'ODA')+' = 90°。直径经过弦中点 D，由垂径定理的推论，OC ⊥ AB。'+sideNames().base+' = '+frac(1,2)+' × 37 = 18.5 m，CD 是拱高 7.23 m。','直角在 D，从 D 到拱顶 C 是已知的拱高。');
    }
    function gestureMove(p,start){
      const {x,y}=construction(S);
      if(S.mode==='ringsCompare'){
        S.gesture=clamp(p.x-start.x,-.2,1.85);
      }else if(S.mode==='heightLength'){
        S.gesture=clamp(p.x-start.x,-.58,.58);
      }else if(S.mode==='squareShape'){
        const k=Math.SQRT1_2;
        const a=Math.atan2(k-p.y,k-p.x);
        S.gesture=clamp(S.firstHalf==='AD'?a/(Math.PI/2):1-a/(Math.PI/2),0,1.2);
      }
      dirty=true;
    }
    function gestureEnd(){
      const mode=S.mode, names=sideNames(),head=tunnel()?'隧道':'推理';
      if(mode==='ringsCompare'){
        const distance=Math.sqrt(1-.28**2)+Math.sqrt(.64**2-.28**2);
        const fits=Math.abs(S.gesture-distance)<.10;
        S.gesture=0;dirty=true;
        if(fits)selectHalf('BD');else ask('沿弦平移 AC，让两端和右边的余段对齐。');
        return;
      }
      const close=mode==='heightLength'?Math.abs(S.gesture)>.23:Math.abs(1-S.gesture)<.10;
      S.gesture=0;dirty=true;
      if(!close){ask(prompt());return;}
      if(mode==='heightLength'){
        enter('equation',{heightKnown:true,radiusKnown:true},'留下的 '+names.height+'＝'+(tunnel()?'6 − R':'R − 7.23')+'；斜边 '+names.radius+' 是半径 R。');
        const reason=tunnel()?'OM = EM − EO = 6 − R，因为 EM = 6，EO = R。':'OD = OC − CD = R − 7.23，因为 OC = R，CD = 7.23。';
        note(head,'<i class="ac-b">'+reason+'</i>斜边 '+names.radius+' = R。',reason);
      }else if(mode==='squareShape'){
        S.part=3;practiceResult('等弦围方','∠DAE、∠ADO、∠AEO 都是直角，AD = AE。有相等邻边的矩形 ADOE 是正方形。','两条邻边转过直角恰好重合，矩形 ADOE 是正方形。');
      }
    }
    function carry(key,p){
      S.carried={key,x:p.x,y:p.y};dirty=true;
    }
    function dropSide(){
      const piece=S.carried;if(!piece)return;
      S.carried=null;dirty=true;
      const xs=equationRow(S).map(t=>t.x),i=xs.reduce((best,x,j)=>Math.abs(x-piece.x)<Math.abs(xs[best]-piece.x)?j:best,0);
      if(Math.abs(xs[i]-piece.x)>.34||Math.abs(piece.y-equationY(S))>.17){ask(prompt());return;}
      if(S.slots[i]){ask('这个位置已经有边了，看看其余的位置。');return;}
      if((i===2)!==(piece.key==='radius')){
        ask(i===2?'等号右边要放斜边，哪一边正对直角？':'斜边正对直角，它的平方应放在哪一侧？');return;
      }
      S.slots[i]=piece.key;
      if(S.slots.includes(null)){ask('这条边已经就位，剩下的边该拖到哪一项？');return;}
      const [a,b,c]=S.slots,names=sideNames(),v=equationRow(S).map(t=>t.text);
      note('列式',names[a]+'² + '+names[b]+'² = '+names[c]+'²（勾股定理）。<br>'+v[0]+' + '+v[1]+' = R²。','三条边组成勾股等式。');
      enter('solve',{},'勾股等式列好了。');
    }
    // 他点一下等式，三行接着写完，写过的都留着；写完才停下说答案。
    function solve(){
      if(S.mode!=='solve'||S.solved)return;
      locked=true;S.solved=true;S.lines=1;dirty=true;sfx.clink({freq:700,gain:.03});
      ask('左边展开，两边的 R² 消掉，再除一次。');
      later(1500,()=>{S.lines=2;dirty=true;sfx.clink({freq:700,gain:.03});});
      later(3000,()=>{S.lines=3;dirty=true;});
      later(3300,()=>{locked=false;finishSolve();});
    }
    function finishSolve(){
      beat([[0,equationY(S)-.525]],true);
      if(tunnel()){
        practiceResult('隧道','展开并消去 R²，12R = 40，解得 R = '+frac(10,3)+'，半径是 '+frac(10,3)+' m。','圆弧的半径是三分之十米。');return;
      }
      enter('end',{},'圆规要张开约 '+radius.toFixed(1)+' m，这就是主桥拱的半径。','还想试，板书里有三个新问题。');
      note('解','展开后两边的 R² 消去，2 × 7.23 × R = 18.5² + 7.23²，R = '+frac('18.5² + 7.23²','2 × 7.23')+' ≈ '+radius.toFixed(1)+'。','R² 消去以后，一步除法就得到半径。');
      note('答',answer,answer);finished=true;board.classList.add('complete');choices.hidden=false;
      ui.unlock();ui.fold(false);scrollToWork(choices);
    }
    function scrollToWork(target){
      requestAnimationFrame(()=>{
        const panel=board.closest('.p-body');
        if(!panel||!target.isConnected)return;
        const bottom=target.getBoundingClientRect().bottom-panel.getBoundingClientRect().bottom+12;
        if(bottom>0)panel.scrollTop+=bottom;
      });
    }
    const axisModes=['rotate','align','inverse','exception'],foldModes=['first','again','align','pair','repeat'];
    const objectHints={first:'捏住右半圆样，向左折到另一边',again:'沿新折轴把圆样翻过去',align:'转动铜轴，让两个弦端能叠在一起',pair:'把右半圆样翻到左半边',repeat:'把新的两半弦折到一起',rotate:'握住轴端，绕 O 换一个方向',point:'沿圆边拖动金色取样点 M',fixed:'把金点移到折轴的一端',vary:'握住金色横弦，上下换个位置',inverse:'拨动直径，让它经过中点 N',diameter:'把金色弦移到圆心 O',exception:'把直径从竖直位置斜拨开',measure:'把横尺移到两只拱脚 A、B',arm:'从试圆心牵出半径，连到拱脚',compass:'上下移动试圆心，比较试弧和拱顶的高低',rings:'从 O 向公共弦线拖出垂线',ringsCut:'在左半弦上点出要减去的那一段',square:'取出横弦靠 A 的一半',ringsOther:'在右半弦上找出同样长的小半弦',squareNext:'取出竖弦靠 A 的一半',corner:'找到跨度线和中线的交点，点出直角',tunnel:'从 O 向弦中点 M 连线',tunnelArm:'从 O 向任一底端牵出半径'};
    function hint(obj){
      if(S.mode==='ringsCompare')return '把青色余段移到右半弦的外端';
      if(S.mode==='heightLength')return '把上段横向移开，看原线上剩下的部分';
      if(S.mode==='equation')return '将这条边拖到图上的平方项';
      if(S.mode==='squareShape')return '绕 A 将这条蓝边转到相邻蓝边';
      if(S.mode==='solve')return '点一下等式';
      if(S.mode==='align'&&obj===d.leaf)return '沿这条轴折过去，比较两个端点';
      if(d.samples.includes(obj)){
        if(S.mode==='squareNext')return '在另一条弦上取与第一段相邻的半弦';
        if(S.mode==='square')return '任选一条弦，取出从 A 出发的半弦';
      }
      return objectHints[S.mode]||'';
    }
    const enabled=fn=>()=>active()&&fn();
    function item(obj,when,ops){
      const on=enabled(when);
      return {obj,plane:'xy',offset:.04,enabled:on,hint:()=>on()?hint(obj):'',cueText:()=>hint(obj),...ops,
        // 重来或换题时手里还拖着的那一下作废。
        ...Object.fromEntries(['onDrag','onEnd'].filter(k=>ops[k]).map(k=>[k,(...a)=>{if(!stale)ops[k](...a);}]))};
    }
    const turn={onStart(){startAxis=S.axis;},onDrag:turnAxis,onEnd:axisEnd};
    const fold={
      onStart(p){if(S.survey){d.beginTransition();S.survey=false;dirty=true;}fromFold=S.fold;startOffset=p.x*Math.cos(S.axis)+p.y*Math.sin(S.axis);},
      onDrag(p){const pos=p.x*Math.cos(S.axis)+p.y*Math.sin(S.axis);
        S.fold=clamp(fromFold+(startOffset-pos)/(2*Math.max(.36,Math.abs(startOffset))),0,1);
        S.trace=S.mode==='pair';
        if((S.mode==='pair'||S.mode==='repeat')&&S.fold>.59&&!S.pairs){S.pairs=true;dirty=true;}
        d.layout(S);},
      onEnd:foldEnd,
    };
    const drags=[
      item(d.corner,()=>S.mode==='corner',{onTap:markCorner}),
      item(d.equation,()=>S.mode==='solve'&&!S.solved,{onTap:solve}),
      item(d.measureTool,()=>d.measureTool.visible,{onDrag:gestureMove,onEnd:gestureEnd}),
      ...d.sides.map(({obj,key})=>item(obj,()=>S.mode==='equation'&&!S.slots.includes(key),{
        onStart:()=>ask(sideNames()[key]+' 的平方该放在哪一项？'),
        onDrag:p=>carry(key,p),onEnd:dropSide,
      })),
      ...d.samples.map(obj=>item(obj,()=>obj.visible,{onTap:()=>selectHalf(obj.userData.segment)})),
      item(d.grip,()=>axisModes.includes(S.mode),turn),item(d.shaft,()=>axisModes.includes(S.mode),turn),
      item(d.leaf,()=>foldModes.includes(S.mode),fold),
      item(d.chordBar,()=>S.bar,{onStart(){
        if(S.mode==='measure'&&!S.app){d.beginTransition();Object.assign(S,{app:true,sheet:false,shaft:false,chord:false,mid:false,pairs:false,handle:null});dirty=true;ask('这是赵州桥的主拱。|把横尺往上架，架到两只拱脚 A、B。');}
        },onDrag:p=>moveBar(p.y),onEnd:barEnd}),
      item(d.pearl,()=>!!S.handle,{
        onStart(){traveled=0;lastAngle=S.t;},onDrag:movePoint,onEnd(moved){if(moved)pointEnd();},
        onTap(){if(S.mode==='fixed')pointEnd();},
      })];
    const drag=draggable(face,drags,{onClick:()=>false,tip:tag('','pill')});
    function nextObject(){
      if(!active())return null;
      if(S.mode==='corner')return d.corner;
      if(d.equation.visible)return d.equation;
      if(d.measureTool.visible)return d.measureTool;
      if(S.mode==='equation')return d.sides.find(side=>!S.slots.includes(side.key))?.obj;
      if(axisModes.includes(S.mode))return d.grip;
      if(S.bar)return d.chordBar;
      if(S.handle)return d.pearl;
      if(d.samples[0].visible)return d.samples.find(obj=>obj.userData.segment===suggestedPiece());
      return foldModes.includes(S.mode)?d.leaf:null;
    }
    const pointer={...drag,down(ray,event){
      stale=false;
      // 回看时碰一下圆样，就回到刚才停下的地方接着做。
      if(reviewing&&live){reviewing=false;Object.assign(S,drawPose(live.state));dirty=true;d.beginTransition();ask(live.caption);live=null;for(const entry of records)entry.row.classList.remove('selected');return true;}
      return drag.down(ray,event);
    },up(ray,event){
      if(event?.type==='pointercancel'){S.gesture=0;S.carried=null;dirty=true;}
      return drag.up(ray,event);
    }};
    const cue=mathActionCue(camera,pointer,drag,nextObject);
    function reset(){
      clearTimers();stale=true;tried.clear();cue.reset();for(const f of flashes)f.visible=false;
      Object.assign(S,initial());inkStart=-1000;finished=false;reviewing=false;lastGroup='';records.length=0;
      d.endTransition();board.replaceChildren();board.classList.remove('complete');choices.hidden=true;ui.relock();ui.go(1);ui.fold(false);
      note('问题','一段桥拱，怎样找回画它的整个圆？',opening);ask('跨度 37 m、拱高 7.23 m，画这段桥拱的圆规要张开多少米？|先认识圆：把右半边圆样沿直径折过去。');dirty=true;
    }
    const key=e=>{if(e.key.toLowerCase()==='r'&&!e.metaKey&&!e.ctrlKey&&!e.target?.closest?.('textarea,input'))reset();};
    const dir=[0,Math.sin(tilt),Math.cos(tilt)];
    const qaFold=()=>{S.survey=false;S.fold=1;foldEnd();};
    const qaPoint=(x,y)=>{movePoint({x,y});pointEnd();};
    const qaGesture=()=>{
      const {x,y}=construction(S);
      const start={x,y},k=Math.SQRT1_2;
      const target={heightLength:{x:x+.4,y},
        squareShape:S.firstHalf==='AE'?{x:0,y:k}:{x:k,y:0}};
      gestureMove(target[S.mode],start);gestureEnd();
    };
    const qaDrop=(key,i)=>{carry(key,{x:equationRow(S)[i].x,y:equationY(S)});dropSide();};
    const qaSolve=()=>{solve();if(!S.solved)throw Error('等式没有解开');};
    const qa=[
      ['first','折圆样',qaFold],['rotate','换轴',()=>{S.axis=-.35;axisEnd();}],['again','再折',qaFold],
      ['point','取一般点',()=>{traveled=1;qaPoint(.5,.86);}],['fixed','取轴上点',()=>qaPoint(...polar(S.axis+Math.PI/2))],
      ['align','转成垂径',()=>{S.axis=0;axisEnd();}],['pair','弦弧合样',qaFold],['vary','移动弦',()=>{oldHeight=S.h;moveBar(-.36);barEnd();}],
      ['repeat','换弦合样',qaFold],['inverse','过中点',()=>{S.axis=0;axisEnd();}],['diameter','移至圆心',()=>{moveBar(0);barEnd();}],
      ['exception','斜拨直径',()=>{S.axis=.55;axisEnd();}],['measure','架尺',()=>{S.app=true;moveBar(spring);barEnd();}],
      ['arm','连右拱脚',()=>qaPoint(half,spring)],['compass','移动试圆心',()=>{qaPoint(0,-.19);if(S.mode!=='compass')throw Error('没碰到拱顶就过了');qaPoint(0,.02);}],
      ['corner','点直角',markCorner],['heightLength','表示 OD',qaGesture],
      ['equation','组勾股等式',()=>{qaDrop('radius',0);if(S.slots[0])throw Error('斜边误放');qaDrop('height',0);qaDrop('base',1);qaDrop('radius',2);}],
      ['solve','验算后合拱',qaSolve],
      ['end','同心圆作垂线',()=>{if(!S.solved)throw Error('试弧未吻合');startPractice('rings');qaPoint(0,.28);}],
      ['ringsCut','减去左小半弦',()=>selectHalf('CP')],['ringsOther','减去右小半弦',()=>selectHalf('DP')],['ringsCompare','配对两侧余段',()=>{gestureMove({x:.77},{x:-.77});gestureEnd();}],
      ['end','等弦取半',()=>{startPractice('square');selectHalf('AE');}],['squareNext','取另一半弦',()=>selectHalf('AD')],
      ['squareShape','判定四边形',qaGesture],['end','隧道连中点',()=>{startPractice('tunnel');qaPoint(0,-.8);}],
      ['tunnelArm','连洞底端点',()=>qaPoint(-.6,-.8)],
      ['heightLength','表示 OM',qaGesture],
      ['equation','隧道配边',()=>{qaDrop('radius',2);qaDrop('height',1);qaDrop('base',0);}],['solve','求隧道半径',qaSolve],
      ['end','核对隧道结论',()=>{if(!records[records.length-1].msg.includes('三分之十'))throw Error('缺隧道结论');}],
    ].map(([mode,name,fn])=>({name,wait:fn===qaSolve?10:fn===qaFold?6:1,run(){
      if(S.mode!==mode)throw Error('应在 '+mode+'，实际在 '+S.mode);
      fn();dirty=true;
    }}));
    return {group,card:false,place:'spread',scale:.89,size:{w:.37,d:.16,h:.30},
      view:{elev:22,azim:0,lookY:.5,frameMargin:1.09},pointer:cue.pointer,
      mount(u) {
        leaveMath = mathOwn(group);
        ui=u;board=document.createElement('section');board.className='ac-board';u.controls.append(board);u.controls.closest('.p-step')?.classList.add('ac-lesson');
        board.addEventListener('click',e=>{const rec=records.find(r=>r.row===e.target.closest('button'));if(rec&&finished)replay(rec);});
        choices=document.createElement('div');choices.className='ac-choices';
        for(const [id,title] of Object.entries(tasks)){
          const b=document.createElement('button');b.textContent=title;b.onclick=()=>startPractice(id);choices.append(b);
        }
        u.controls.append(choices);reset();addEventListener('keydown',key);
        requestAnimationFrame(()=>{if(!dead)aim(dir);});later(700,()=>aim(dir));
      },
      update(){
        if(motion){const f=Math.min(1,(performance.now()-motion.start)/400);S.fold=motion.from*(1-f*f*(3-2*f));d.layout(S);if(f===1){const fn=motion.fn;motion=null;locked=false;fn();}}
        d.updateTransition();
        const progress=clamp((performance.now()-inkStart)/520,0,1);
        if(dirty||(inkStart>=0&&performance.now()>=inkFrame)){
          d.render(S,progress);dirty=false;inkFrame=performance.now()+48;if(progress===1)inkStart=-1000;
        }
        const t=clamp((performance.now()-burstAt)/620,0,1);
        for(const f of flashes)if(f.visible){f.scale.setScalar(.3+1.75*t);f.material.opacity=1-t;if(t===1)f.visible=false;}
        cue.update(S.mode);
      },
      dispose() {
        leaveMath?.();dead=true;clearTimers();d.endTransition();cue.dispose();removeEventListener('keydown',key);},
      debug:{S,qa,half,get slots(){return {x:equationRow(S).map(t=>t.x),y:equationY(S)};},parts:()=>({face,d,ground:face})},
    };
  },
};
