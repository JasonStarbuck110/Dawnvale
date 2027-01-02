// ---------------------------------------------------------------------------
// Basic attacks and status upkeep. Each path now has its own attack visual.
// ---------------------------------------------------------------------------
// Only player attacks pass over open ground hazards. Movement, loot and
// enemy sight keep the full collision map.
function playerAttackClear(a,b){
  return delve ? delve.nav.clearAttack(a,b) : terrainClear(a,b,true)
}

// Start the animation and cooldown for every swing. Only a real target
// lets the caller continue into damage, knockback and on-hit bonuses.
function beginStrike(now,origin,foe,range){
  last=now+attackDelay()*(foe?1:1-heirlooms.value('missRecovery'))
  strikeUntil=now+300
  foley.attack()
  if(foe)sound.fx('hit',p.i===1 ? .86 : 1.15,p.i===1 ? .07 : .14)
  if(foe){
    faceVector(foe.x-origin.x,foe.y-origin.y)
    return true
  }
  let dx=(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0)
  let dy=(keys.s||keys.arrowdown||0)-(keys.w||keys.arrowup||0)
  if(jx||jy){dx=jx;dy=jy}
  if(dx||dy)faceVector(dx,dy)
  else if(sideFacing)dx=left?-1:1
  else dy=backFacing?-1:1
  const length=Math.hypot(dx,dy)
  const point=d=>({x:origin.x+dx*d/length,y:origin.y+dy*d/length})
  // Stop the visual at the first obstruction along the attack line.
  function clear(q){
    if(delve)return q.x>=16&&q.x<=304&&q.y>=40&&q.y<=210&&playerAttackClear(origin,q)
    if(inside)return q.x>=18&&q.x<=174&&q.y>=54&&q.y<=133&&
      (!inside.cave||rockLine(origin.x,origin.y,q.x,q.y))
    return playerAttackClear(origin,q)
  }
  if(!clear(point(range))){
    let lo=0,hi=range
    for(let i=0;i<8;i++){
      const mid=(lo+hi)/2
      if(clear(point(mid)))lo=mid
      else hi=mid
    }
    range=lo
  }
  const end=point(range)
  end.y-=inside?11:delve?14:46
  basicFx([],inside?end:view(end,end.y+46))
  return false
}

// An aimed endpoint plays just the weapon animation, without impact effects.
function basicFx(hits,endpoint){
  if(!hits.length&&!endpoint)return
  foley.matchup(hits[0]?.[2])
  const c=inside?{o:inside,u:1,dg:false}:scene()
  const o=c.o,id=pathId(),tier=attackTier(),el=pathEl()
  const from=inside?{x:o.x,y:o.y-11}:handOf(o,c)
  const bodies=endpoint?[endpoint]:hits.map(([e])=>bodyOf(e,c)),first=bodies[0]
  const emit=effect=>FX.add({...effect,dg:c.dg,room:inside})
  const far=Math.hypot(first.x-from.x,first.y-from.y)/c.u
  const dur=clamp(far*5,90,230)
  const t0=performance.now()
  const dmgColor=spellColor[el]||'#fffacd'
  const pop=(i,delay)=>FX.popup(bodies[i].x,bodies[i].y-(c.dg?12:28),hits[i][1]+(hits[i][2]||''),dmgColor,{delay})
  const burst=(b,delay,r=10)=>FX.add({k:'burst',x:b.x,y:b.y,el,r,n:9,dur:300,dg:c.dg,t0:t0+delay})
  if(p.i===0){
    if(id===2){
      // Lightning leaves the staff, strikes the nearest foe and then arcs on.
      const pts=[from,...bodies]
      emit({k:'bolt',pts,el:'storm',gap:70,life:280,fat:tier>1?3:2,amp:1+tier*.12})
      hits.forEach((_,i)=>{pop(i,i*70+30);burst(bodies[i],i*70+10,8+tier*2)})
      if(hits.length&&tier>=3)FX.add({k:'strike',x:feetOf(hits.at(-1)[0]).x,y:feetOf(hits.at(-1)[0]).y-(c.dg?4:8),h:c.dg?90:110,el:'storm',dur:420,dg:c.dg,t0:t0+hits.length*70,r:12})
    }else{
      const shape=id===0?'fireball':id===1?'shard':'orb'
      bodies.forEach((_,i)=>{
        emit({k:'proj',a:from,b:bodies[i],el,shape,dur:dur+i*30,arc:shape==='fireball'?6:0,size:id===0?3+tier:3+(tier>1?1:0),tail:6,seed:i,t0:t0+i*40})
        if(!hits.length)return
        pop(i,dur+i*70);burst(bodies[i],dur+i*70,id===0?10+tier*3:9)
        if(id===0&&tier>=2)FX.add({k:'nova',x:bodies[i].x,y:bodies[i].y+(c.dg?5:12),r:12+tier*6,el:'fire',dur:380,dg:c.dg,n:8,t0:t0+dur+i*70})
        if(id===1&&tier>=3)FX.add({k:'nova',x:bodies[i].x,y:bodies[i].y+(c.dg?5:12),r:20,el:'ice',dur:380,dg:c.dg,n:8,t0:t0+dur+i*70})
      })
    }
  }else if(p.i===1){
    const ang=Math.atan2(first.y-from.y,first.x-from.x),n=id===5?2:1
    emit({k:'slash',x:from.x,y:from.y+(inside||c.dg?3:8),ang,r:clamp(far+3,endpoint?9:23,reach()/tileUnit+4),span:id===3?2.2:2.7,el,dur:260,n})
    if(hits.length&&id===3)FX.add({k:'nova',x:first.x,y:first.y+(c.dg?6:14),r:14,el:'steel',dur:300,dg:c.dg,n:8,t0:t0+60})
    if(hits.length&&id===4)bodies.slice(0,3).forEach((b,i)=>FX.add({k:'burst',x:b.x,y:b.y,el:'holy',r:14,n:10,dur:380,dg:c.dg,t0:t0+80+i*40}))
    hits.forEach((_,i)=>{pop(i,70+i*40);burst(bodies[i],70+i*40,10)})
  }else{
    const shape=id===8?'dart':'arrow'
    bodies.forEach((_,i)=>{
      const off={x:from.x,y:from.y+(i%2?2:-2)*c.u}
      emit({k:'proj',a:off,b:bodies[i],el,shape,dur:dur*(id===6?.8:1),tail:id===6?11:6,size:3,seed:i,t0:t0+i*35})
      if(!hits.length)return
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
