// Independent frames of reference. Time on a vessel is local to the
// observer, so a second fold can remain on the quay or in another era.
// An observer may stop, turn or leave without waking a cinematic timeline.
window.ShanMotion=(()=>{
  'use strict'
  const {sin,cos,min,max}=Math
  // One clock and path for the handlers, bell, footfalls and the walker.
  // Index -1 is the leader. The others follow along the arc, not a chord.
  const straight=55,radius=6,half=straight+Math.PI*radius,pace=.716,cycle=2*half/pace
  function caravan(t,index){
    const length=t*pace+35.4-(index<0?0:3.71+4.314*index)
    const p=(length%(2*half)+2*half)%(2*half),u=p%half,side=p<half?1:-1
    const turn=max(0,(u-straight)/radius)
    return [(straight/2-min(straight,u)-radius*sin(turn))*side,15.31+radius*side*cos(turn),
      -Math.PI/2-turn+(side===1?0:Math.PI)]
  }
  // Walk along the outside of the procession. Aim across the curve rather
  // than swinging the lens the moment the animal ahead rounds a corner.
  function roadside(t){
    const [x,z,yaw]=caravan(t,3.22),[gx,gz]=caravan(t,1.93)
    const edge=3.24+.36*sin(yaw)*-1
    const a=x+edge*cos(yaw),b=z-edge*sin(yaw)
    return {x:a-735,z:b-88,yaw:Math.atan2(a-gx,b-gz)}
  }
  const heading=roadside(0).yaw
  const angle=x=>Math.atan2(sin(x),cos(x))
  const rides={
    hexiTrail:{
      zone:'河西',start:0,end:cycle,speed:1,platform:roadside,
      phase:t=>t%cycle,
      attach(ride,state,t){
        if(!ride.still)ride.m=this.phase(t)
        const eye=roadside(ride.m),r=state.span*.959
        state.yaw=angle(state.yaw+eye.yaw-(state.trailYaw??heading))
        state.trailYaw=eye.yaw
        state.x=eye.x-r*sin(state.yaw);state.z=eye.z-r*cos(state.yaw)
        // Keep the path binding, but let the normal standing eye follow
        // the dunes beneath the viewer rather than a fixed deck height.
        state.onDeck=1;delete state.deckY
      }
    },
    get skiff(){return window.ShanChannel?.ride},
    get operaSail(){return window.ShanOpera?.ride},
    get operaWake(){return window.ShanOpera?.back},
    get train(){return window.ShanRail?.ride},
    barge:{
      zone:'汴京',start:20,end:-23,speed:-1.19,
      offset:[.57,2.53,1.46],
      platform(m,t){return {x:410,z:m,y:.025*sin(t*1.671)}}
    }
  }
  function riverSeat(elapsed){
    const current=22-elapsed*1.13+Math.floor((elapsed*1.13+60)/164)*164
    return begin('barge',{m:current>1&&current<21?current:20})
  }
  function begin(id,saved,t=0){
    const s=rides[id]
    if(!s)return null
    return {id,m:saved?.m??s.phase?.(t)??s.start,still:saved?.still??reduce}
  }
  function next(ride,dt){
    const s=rides[ride.id]
    if(ride.still||s.phase)return false
    ride.m=s.advance?s.advance(ride,dt):ride.m+s.speed*dt
    if((ride.m-s.end)*s.speed>=0){ride.still=true;ride.m=s.end;return true}
    return false
  }
  // The lens uses the same coordinate system as the deck. This
  // ephemeral binding never belongs in a bookmark or a copied link.
  const subjects=new WeakMap()
  function subject(state){
    if(!state.onDeck)return
    const v=subjects.get(state)
    if(v&&v.track.sight)return v
  }
  // Rotate about the observer's eye, instead of rotating the whole deck.
  function attach(ride,state,t){
    const s=rides[ride.id]
    if(s.sight){
      let v=subjects.get(state)
      if(!v||v.track!==s){v={track:s};subjects.set(state,v)}
      v.heading=s.platform(ride.m,t).yaw||0
    }else subjects.delete(state)
    if(s.attach)return s.attach(ride,state,t)
    const origin=s.platform(ride.m,t),[x,h,z]=s.offset
    const r=state.span*.959
    state.x=origin.x+x-r*sin(state.yaw)
    state.z=origin.z+z-r*cos(state.yaw)
    state.onDeck=1
    state.deckY=origin.y+h
  }
  function label(ride){
    if(!ride)return ''
    if(ride.id==='hexiTrail')return ride.still?'跟上驼队':'驻足'
    if(ride.id==='operaSail')return ride.m===rides.operaSail.end?'再去看戏':ride.still?'行舟':'停舟'
    if(ride.id==='operaWake')return ride.m===rides.operaWake.end?'再回望':ride.still?'行舟':'停舟'
    if(ride.id==='skiff')return ride.m===rides.skiff.end?'再下峡':ride.still?'放舟':'停舟'
    if(ride.id==='train')return ride.m===rides.train.end?'再过江':ride.still?'行车':'停车'
    return ride.m===rides[ride.id].end?'再过桥':ride.still?'行舟':'停舟'
  }
  function toggle(ride){
    const s=rides[ride.id]
    if(ride.m===s.end)return false
    ride.still=!ride.still
    return true
  }
  return {rides,caravan,riverSeat,begin,next,attach,label,toggle,subject}
})()
