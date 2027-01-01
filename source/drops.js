// Rolls are part of the save. Sprites and animation times stay out of save data.
const landingTimes=new WeakMap()
function groundLoot(){
  if(delve)return delve.room.ground??=[]
  if(inside)return inside.cave?(hollow(inside.cave).ground??=[]):[]
  return p.ground??=[]
}
function dropUnit(){return delve ? 1 : inside ? .8 : tileUnit}
function lootReachable(from,to){
  if(delve)return delve.nav.clearLine(from,to)
  if(inside)return rockLine(from.x,from.y,to.x,to.y)
  return terrainClear(from,to)&&clearLine(from,to)
}
function canReachDrop(bag){
  const hero=delve?.run||inside||p
  return dist(hero,bag)<=24*dropUnit()&&lootReachable(hero,bag)
}
function dropReady(bag){
  return !(bag.potionsOnly&&p.pots>=POTION_CAP)&&canReachDrop(bag)
}
function putDrop(pos,pack,grade=0){
  const ground=groundLoot()
  const point=delve?delve.nav.freePosition(pos):inside?{x:pos.x,y:pos.y}:freePosition(pos)
  let bag=ground.find(b=>dist(b,point)<7*dropUnit()&&lootReachable(point,b))
  if(!bag){
    bag={...point,grade,packs:[],potionsOnly:true}
    ground.push(bag)
  }
  bag.grade=Math.max(bag.grade,grade)
  if(pack.stock||pack.gold||pack.relic||pack.gear||pack.essence!=null||pack.trinket)bag.potionsOnly=false
  bag.packs.push(pack)
  landingTimes.set(bag,performance.now())
}
// A finished run is discarded. Carry the unclaimed bundles to a physical
// stash by its entrance, including any one-time first clear rewards.
function leaveDrops(run,exit){
  for(const room of run.rooms)for(const bag of room.ground||[]){
    for(const pack of bag.packs)putDrop(exit,pack,bag.grade)
  }
}
function bossSalvage(d,pack){
  const first=!p.clears[d.id],l=d.level
  if(d.id===0&&!p.passage&&!p.bag.ironHook&&!flood.pending())pack.ironHook=true
  if(first){
    pack.gold+=l<25?16:8
    pack.pots+=l<25?2:l<45?1:0
    if(l<10)pack.stock={1:2,2:4}
    else pack.stock={3:3+Math.floor(l/15),4:2+Math.floor(l/25),5:1+Math.floor(l/25)}
  }
  const add=(id,n)=>pack.stock[id]=(pack.stock[id]||0)+n
  if(l<5){
    add(d.id===0?0:1,2);add(2,1);pack.pots++
  }else{
    add(3,2);add(4,1)
    if(l>=10)add(5,1)
  }
}
function pickUpDrops(){
  const ground=groundLoot()
  if(!ground.length)return
  const names=[]
  let spare=0,coins=0,potions=0
  for(let i=ground.length-1;i>=0;i--){
    const bag=ground[i]
    if(!dropReady(bag))continue
    const sprites=new Set()
    let left=0
    for(const pack of bag.packs){
      addPackSprites(sprites,pack,p.pots<POTION_CAP)
      takeGoods(pack,names)
      heirlooms.collect(pack,names)
      if(pack.ironHook&&!p.passage&&!p.bag.ironHook){
        p.bag.ironHook='bare'
        names.unshift('Iron Hook')
      }
      if(pack.relic)names.unshift(...takeRelics(pack.relic))
      coins+=pack.gold||0
      const pots=gainPotions(pack.pots||0)
      left+=(pack.pots||0)-pots
      potions+=pots
    }
    launchPickup(bag,[...sprites])
    if(!left)ground.splice(i,1)
    else{
      spare+=left
      bag.packs=[{pots:left}]
      bag.potionsOnly=true;bag.grade=0
    }
  }
  if(coins){p.gold+=coins;names.push(coins+' gold')}
  if(potions)names.push(potions+' × Potion')
  if(!names.length&&!spare)return
  if(names.length)sound.fx(coins?'coin':'chest',1.2)
  if(delve&&names.length)rememberLoot('Picked up',names)
  save()
  const message=pickupSummary(names)
  if(!delve||spare)note([message,spare?'Potions full · '+spare+' left':''].filter(Boolean).join(' · '))
}
function pickupSummary(names){
  if(names.length<=4)return names.join(' · ')
  return names.slice(0,3).join(' · ')+' · +'+(names.length-3)+' more'
}
// Resolve duplicate relics the same way for the preview and the actual award.
function resolveRelicRoll(owned,roll){
  const [key]=roll
  if(key==='ring'&&owned?.rank[0])return [2,1]
  if(key==='helm'&&owned?.rank[1])return [3,1]
  if(key==='radiant'&&owned?.radiant)return [3,2]
  return roll
}
function addPackSprites(out,pack,showPotion=true){
  if(pack.essence!=null)out.add(heirlooms.icon(pack.essence,true))
  if(pack.trinket)out.add(heirlooms.icon(heirlooms.all.indexOf(trinkets.byId[pack.trinket])))
  if(pack.ironHook)out.add(flood.icon())
  if(pack.gear){
    const [tier,roll]=pack.gear,slot=gearSlot(tier,roll)
    if(slot==null)out.add(goodsSprite('material',tier>=3?5:4))
    else out.add(slot?goodsSprite('vest',tier):weaponArt.sprite(p.i,artForm(),tier))
  }
  if(pack.relic){
    const {id,rolls}=pack.relic
    for(const roll of rolls){
      const [key]=resolveRelicRoll(p.relics.items[id],roll)
      if(typeof key==='number')out.add(materialSprite(id,key))
      else if(key)out.add(classRelicIcon(relicColorOf(id),key==='ring'?0:1,p.i,id))
    }
  }
  for(const key in pack.stock)if(pack.stock[key])out.add(goodsSprite('material',Number(key)))
  if(pack.pots&&showPotion)out.add(art.potion)
  if(pack.gold)out.add(art.coin)
}
function dropSprites(bag){
  const out=new Set()
  for(const pack of bag.packs)addPackSprites(out,pack)
  return [...out]
}
// Keep the pile centered over its collision point. Extra rows extend upwards.
function pileOffset(i,count){
  const cols=count<=3?count:count<=6?3:4
  const row=Math.floor(i/cols),width=Math.min(cols,count-row*cols)
  return [(i%cols-(width-1)/2)*16,-row*16]
}
function tapDrop(point){
  const u=dropUnit()
  const bag=groundLoot().find(b=>{
    if(b.potionsOnly&&p.pots>=POTION_CAP)return false
    if(Math.abs(point.x-b.x)>38*u)return false
    const gap=delve||inside?point.y-b.y:projectedY(point.x,point.y)-projectedY(b.x,b.y)
    return dropSprites(b).some((_,i,list)=>{
      const [dx,dy]=pileOffset(i,list.length)
      return Math.hypot(point.x-b.x-dx*u,gap+(10-dy)*u)<14*u
    })
  })
  if(!bag)return false
  if(delve){
    delve.sleep=false
    delve.aim={path:delve.nav.walkRoute(delve.run,bag)}
  }else if(inside)inside.target={x:bag.x,y:bag.y}
  else headFor({x:bag.x,y:bag.y})
  return true
}
function itemSize(sprite){
  if(sprite===art.coin)return 11
  if(sprite===art.potion)return 13
  return sprite.width===28?25:16
}
function drawDrop(bag,now){
  const {x,y,grade}=bag,u=dropUnit(),sprites=dropSprites(bag)
  const age=Math.max(0,now-(landingTimes.get(bag)??-1000))
  const t=(now+x*5+y*3)/310
  const color=['#fff294','#72faff','#ffcc45'][grade]
  for(let i=sprites.length-1;i>=0;i--){
    const [dx,dy]=pileOffset(i,sprites.length)
    const lift=age<390?10*Math.sin(Math.PI*age/390):1+Math.sin(t+i)
    const cx=x+dx*u,base=y+dy*u,bottom=base-u*(2+lift)
    const h=itemSize(sprites[i])*u
    ellipse(cx,base,5*u,2*u,'#29163477')
    glow(cx,bottom-h*.45,12*u,color+'55')
    stampImage(sprites[i],cx,bottom,h)
    if(i===0||grade&&i===sprites.length-1)
      sparkle(cx+6*u,bottom-h+u*Math.sin(t),u*(2.4+Math.sin(t*2)),color)
  }
}

// Award immediately even for point-blank kills. Only the visual travels.
const pickupFlights=new WeakMap()
function launchPickup(bag,sprites){
  const scene=delve||inside||p
  if(!pickupFlights.has(scene))pickupFlights.set(scene,[])
  pickupFlights.get(scene).push({x:bag.x,y:bag.y,start:performance.now(),sprites})
}
function drawPickupFlights(now){
  const flights=pickupFlights.get(delve||inside||p)
  if(!flights?.length)return
  const hero=delve?.run||inside||p,u=dropUnit()
  for(let j=flights.length-1;j>=0;j--){
    const {x,y,start,sprites}=flights[j],t=Math.max(0,(now-start)/480)
    if(t>=1){flights.splice(j,1);continue}
    const a=t*t,lift=23*Math.sin(t*Math.PI)
    const origin=inside||delve?{x,y}:view({x,y})
    sprites.forEach((sprite,i)=>{
      const [dx,dy]=pileOffset(i,sprites.length)
      const cx=(origin.x+dx*u)*(1-a)+hero.x*a
      const cy=(origin.y+(dy-2)*u)*(1-a)+(hero.y-12*u)*a-lift*u
      stampImage(sprite,cx,cy,itemSize(sprite)*u*Math.min(1,3*(1-t)))
    })
  }
}
