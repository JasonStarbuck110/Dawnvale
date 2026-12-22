// ---------------------------------------------------------------------------
// Basic attacks and status upkeep. Each path now has its own attack visual.
// ---------------------------------------------------------------------------
function basicFx(hits){
  if(!hits.length)return
  const c=scene(),o=c.o,id=pathId(),tier=attackTier(),el=pathEl()
  const from=handOf(o,c),bodies=hits.map(([e])=>bodyOf(e,c)),first=bodies[0]
  const far=Math.hypot(first.x-from.x,first.y-from.y)/c.u
  const dur=clamp(far*5,90,230)
  const t0=performance.now()
  const dmgColor=spellColor[el]||'#fffacd'
  const pop=(i,delay)=>FX.popup(bodies[i].x,bodies[i].y-(c.dg?12:28),hits[i][1],dmgColor,{delay})
  const burst=(b,delay,r=10)=>FX.add({k:'burst',x:b.x,y:b.y,el,r,n:9,dur:300,dg:c.dg,t0:t0+delay})
  if(p.i===0){
    if(id===2){
      // Lightning leaves the staff, strikes the nearest foe and then arcs on.
      const pts=[from,...bodies]
      FX.add({k:'bolt',pts,el:'storm',gap:70,life:280,dg:c.dg,fat:tier>1?3:2,amp:1+tier*.12})
      hits.forEach((_,i)=>{pop(i,i*70+30);burst(bodies[i],i*70+10,8+tier*2)})
      if(tier>=3)FX.add({k:'strike',x:feetOf(hits.at(-1)[0]).x,y:feetOf(hits.at(-1)[0]).y-(c.dg?4:8),h:c.dg?90:110,el:'storm',dur:420,dg:c.dg,t0:t0+hits.length*70,r:12})
    }else{
      const shape=id===0?'fireball':id===1?'shard':'orb'
      hits.forEach((_,i)=>{
        FX.add({k:'proj',a:from,b:bodies[i],el,shape,dur:dur+i*30,arc:shape==='fireball'?6:0,size:id===0?3+tier:3+(tier>1?1:0),tail:6,dg:c.dg,seed:i,t0:t0+i*40})
        pop(i,dur+i*70);burst(bodies[i],dur+i*70,id===0?10+tier*3:9)
        if(id===0&&tier>=2)FX.add({k:'nova',x:bodies[i].x,y:bodies[i].y+(c.dg?5:12),r:12+tier*6,el:'fire',dur:380,dg:c.dg,n:8,t0:t0+dur+i*70})
        if(id===1&&tier>=3)FX.add({k:'nova',x:bodies[i].x,y:bodies[i].y+(c.dg?5:12),r:20,el:'ice',dur:380,dg:c.dg,n:8,t0:t0+dur+i*70})
      })
    }
  }else if(p.i===1){
    const ang=Math.atan2(first.y-from.y,first.x-from.x),n=id===5?2:1
    FX.add({k:'slash',x:from.x,y:from.y+(c.dg?3:8),ang,r:clamp(far+3,23,reach()/tileUnit+4),span:id===3?2.2:2.7,el,dur:260,n,dg:c.dg})
    if(id===3)FX.add({k:'nova',x:first.x,y:first.y+(c.dg?6:14),r:14,el:'steel',dur:300,dg:c.dg,n:8,t0:t0+60})
    if(id===4)bodies.slice(0,3).forEach((b,i)=>FX.add({k:'burst',x:b.x,y:b.y,el:'holy',r:14,n:10,dur:380,dg:c.dg,t0:t0+80+i*40}))
    hits.forEach((_,i)=>{pop(i,70+i*40);burst(bodies[i],70+i*40,10)})
  }else{
    const shape=id===8?'dart':'arrow'
    hits.forEach((_,i)=>{
      const off={x:from.x,y:from.y+(i%2?2:-2)*c.u}
      FX.add({k:'proj',a:off,b:bodies[i],el,shape,dur:dur*(id===6?.8:1),tail:id===6?11:6,size:3,dg:c.dg,seed:i,t0:t0+i*35})
      pop(i,dur+i*45);burst(bodies[i],dur+i*45,id===8?11:9)
    })
  }
}

// ---- statuses ------------------------------------------------------------------
const oldTickStatus=tickStatus
tickStatus=function(e,dt,now){
  if(e.vuln>0)e.vuln=Math.max(0,e.vuln-dt)
  if(e.shock>0)e.shock=Math.max(0,e.shock-dt)
  oldTickStatus(e,dt,now)
}

// ---- hook the effects layer into both renderers --------------------------------------
const oldDrawEffects=drawEffects
drawEffects=function(now){oldDrawEffects(now);FX.render(now,false);FX.renderPops(now,false)}
const oldRunEffects=runEffects
runEffects=function(){oldRunEffects();const now=performance.now();FX.render(now,true);FX.renderPops(now,true)}
