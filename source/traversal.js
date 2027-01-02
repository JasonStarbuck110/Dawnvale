// Direct movement can deliberately cross an exposed south lip. Pathfinding
// and dodging always treat the same edges as walls.
const swimSpeed=247*.52,breathSeconds=4
let edgeHold=null,landing=null
function dashStep(o,dx,dy){
  walkStep(o,dx,dy)
  return !flood.wet(o.x,o.y)
}
function resetTravel(){
  edgeHold=landing=null
  if(p)p.voyage=null
}
function surface(o){
  if(flood.wet(o.x,o.y))return flood.deep(o.x,o.y)?'swim':'wade'
  if(!overWater(o.x,o.y))return 'land'
  if(p.voyage?.boat)return 'boat'
  const depth=Math.max(-relief.depth(o.x,o.y),-shore(o.x,o.y),-waterways.bank(o.x,o.y))
  return depth<33?'wade':'swim'
}
function travelTick(now,dt){
  const mode=surface(p)
  if(mode==='land'){
    if(p.voyage)p.voyage=null
    p.bank={x:p.x,y:p.y}
    return
  }
  // The calm pond is shallow all the way across, even for a returning
  // hero whose old save now lands in the expanded water.
  if(p.passage&&flood.wet(p.x,p.y)){
    p.voyage=null
    return
  }
  const pool=flood.wet(p.x,p.y)&&flood.basin(p.x,p.y)
  if(pool&&!p.voyage?.flood){
    // A save made on the old, smaller shoreline may now start in water.
    if(!p.bank||passages.locked(p.bank)||overWater(p.bank.x,p.bank.y)||dist(p.bank,p)>920)
      p.bank={...pool.shore}
    p.voyage={remaining:Math.min(breathSeconds,p.voyage?.remaining??breathSeconds),boat:false,flood:true}
    note('Floodwater · Too rough for a boat')
  }
  if(!p.voyage){
    // Older saves can resume in open water without a recorded shore.
    p.voyage={remaining:breathSeconds,boat:!p.bank}
    if(p.bank)note(mobile.matches?'Swim or tap Boat for a long crossing':'Swim or press E to launch your boat')
  }
  if(mode==='swim'&&!p.voyage.boat){
    p.voyage.remaining-=dt
    if(p.voyage.remaining<=0){
      let bank=p.bank
      if(!bank||passages.locked(bank)||overWater(bank.x,bank.y)){
        if(!pool){p.voyage.boat=true;return}
        bank=pool.shore
      }
      Object.assign(p,freePosition(bank));resetTravel();resetTouch()
      note(pool?'Out of breath · Open the beaver dam':'Out of breath · Back on the bank');save()
    }
  }else p.voyage.remaining=breathSeconds
}
function launchSkiff(){
  if(inside||delve||flood.wet(p.x,p.y)||!overWater(p.x,p.y))return
  p.voyage={boat:true,remaining:breathSeconds}
  save();note('Boat launched · Land to disembark')
}
function tryLedge(now,dt,dx,dy){
  if(landing&&now<landing.until||surface(p)!=='land')return
  const ahead={x:p.x+dx*2,y:p.y+dy*2}
  const wall=corridor(p,ahead).find(b=>b.terrain&&ahead.x>b.x0&&ahead.x<b.x1&&ahead.y>b.y0&&ahead.y<b.y1&&
    (b.pit||b.lip&&dy>0&&Math.abs(p.y-b.y0)<.05&&p.x>b.x0+8&&p.x<b.x1-8))
  if(!wall){edgeHold=null;return}
  if(edgeHold?.wall!==wall)edgeHold={wall,t:0}
  edgeHold.t+=dt
  if(edgeHold.t<.4)return
  const pit=wall.pit
  let dest
  if(pit){
    const len=Math.hypot(dx,dy)||1
    dest=freePosition({x:p.x-dx*46/len,y:p.y-dy*46/len})
    if(!terrainClear(p,dest))dest={x:p.x,y:p.y}
  }else{
    dest=freePosition({x:p.x,y:wall.y1+7})
    if(elevationAt(dest.x,dest.y)!==elevationAt(p.x,p.y)-1||Math.abs(dest.y-wall.y1-7)>1)return
  }
  if(passages.locked(dest))return
  const damage=Math.min(p.hp-1,Math.ceil(stats()[1]*(pit?.16:.08)))
  landing={x:p.x,y:p.y,pit,until:now+450}
  p.x=dest.x;p.y=dest.y;p.hp-=Math.max(0,damage)
  edgeHold=null;hurt=now+510;resetTouch()
  note((pit?'Pulled to safety':'Hard landing')+' · −'+Math.max(0,damage)+' HP')
  save()
}
function travelHero(now,x,y,height,bob){
  const mode=surface(p),water=mode==='swim'||mode==='wade'
  if(landing&&now<landing.until){
    const f=(landing.until-now)/450
    const u=x+(landing.x-x)*f,v=y+(landing.y-y)*f
    const arc=Math.sin(f*Math.PI)
    drawHeroMotion(u,v-(landing.pit?-22:24)*arc,height*(landing.pit?1-arc*.64:1),now,false,false)
    return
  }
  if(water){
    const sub=mode==='swim'?height*.40:height*.13
    const crest=comfort.motion.matches?0:Math.sin(now/145)*2
    ellipse(x,y,41+crest,9,'#276ab783')
    ctx.save();ctx.beginPath();ctx.rect(x-110,y-156,220,155);ctx.clip()
    drawHeroMotion(x,y+sub+crest,height,now,true,false)
    ctx.restore()
    for(let k=-1;k<=1;k+=2){
      ctx.fillStyle='#bcfbff';ctx.fillRect(x+k*(27+crest)-8,y+crest,17,3)
      ctx.fillStyle='#68dcff';ctx.fillRect(x+k*14-10,y+5,22,3)
    }
  }else drawHeroMotion(x,y+bob-(mode==='boat'?19:0),height,now,true,mode!=='boat')
  if(mode==='swim'||edgeHold){
    const danger=!!edgeHold,ratio=clamp(danger?edgeHold.t/.4:(p.voyage?.remaining??breathSeconds)/breathSeconds,0,1)
    const y0=y-height-18
    ctx.fillStyle='#1e1930';ctx.fillRect(x-51,y0,102,13)
    ctx.fillStyle=danger||ratio<.3?'#ff8255':'#63e8ff';ctx.fillRect(x-48,y0+3,96*ratio,7)
    signText(x,y0-7,danger?(edgeHold.wall.pit?'Pit!':'Drop'):'Breath')
  }
}
