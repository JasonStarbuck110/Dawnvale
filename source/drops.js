// Rolls are part of the save. Only the short landing animation is transient.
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
  if(pack.stock||pack.gold||pack.relic||pack.gear)bag.potionsOnly=false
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
function pickUpDrops(selected){
  const ground=groundLoot()
  if(selected&&(!ground.includes(selected)||!canReachDrop(selected)))return
  const names=[]
  let spare=0,coins=0,potions=0
  for(let i=ground.length-1;i>=0;i--){
    const bag=ground[i]
    if(!canReachDrop(bag))continue
    let left=0
    for(const pack of bag.packs){
      takeGoods(pack,names)
      if(pack.relic)names.unshift(...takeRelics(pack.relic))
      coins+=pack.gold||0
      const pots=gainPotions(pack.pots||0)
      left+=(pack.pots||0)-pots
      potions+=pots
    }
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
  if(delve&&names.length)rememberLoot('Picked up',names)
  save()
  const message=pickupSummary(names)
  if(!delve||spare)note([message,spare?'Pouch full · '+spare+' left':''].filter(Boolean).join(' · '))
}
function pickupSummary(names){
  if(names.length<=4)return names.join(' · ')
  return names.slice(0,3).join(' · ')+' · +'+(names.length-3)+' more'
}
function tapDrop(point){
  const u=dropUnit()
  const bag=groundLoot().find(b=>Math.hypot(point.x-b.x,point.y-b.y+9*u)<16*u)
  if(!bag)return false
  const arrive=()=>pickUpDrops(bag)
  if(canReachDrop(bag))arrive()
  else if(delve){
    delve.sleep=false
    delve.aim={path:delve.nav.walkRoute(delve.run,bag),action:arrive}
  }else if(inside)inside.target={x:bag.x,y:bag.y,bag}
  else headFor(bag,arrive)
  return true
}

// Small tied pouches. Rare drops have a blue clasp, bosses a gold crown.
const pouchSprites=[
  ['#ffd78b','#d47841','#8b3f30','#fff587'],
  ['#a6faff','#4897db','#47418b','#77ffff'],
  ['#ffdf6b','#e95157','#912553','#ffdb47']
].map(([light,mid,dark,gem],grade)=>{
  const rows=[
    '   ## ##   ','  #lm#ml#  ','  #dmmmd#  ','   #ggg#   ','  #lmmm##  ',
    ' #llmmmmd# ',' #lm#g#md# ','#lm#gwg#md#','#mmmg#gmdd#',
    '#dmmmmmmdd#',' #ddddddd# ','  #######  '
  ]
  if(grade===2)rows.splice(0,3,'  #  #  #  ','  #g#g#g#  ','  #ggwgg#  ')
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=11;c.height=12
  const colors={'#':'#321d37',l:light,m:mid,d:dark,g:gem,w:'#fffbe2'}
  rows.forEach((row,y)=>[...row].forEach((k,x)=>{
    if(colors[k]){g.fillStyle=colors[k];g.fillRect(x,y,1,1)}
  }))
  return c
})
function drawDrop(bag,now){
  const {x,y,grade}=bag,u=dropUnit()
  const age=Math.max(0,now-(landingTimes.get(bag)??-1000))
  const t=(now+x*5+y*3)/310
  const lift=age<390?12*Math.sin(Math.PI*age/390):1+Math.sin(t)
  const h=(grade===2?17:13)*u
  const color=['#fff294','#72faff','#ffcc45'][grade]
  const bottom=y-u*(2+lift)
  ellipse(x,y,6*u,2*u,'#29163477')
  glow(x,bottom-h*.45,h,color+'55')
  const m=ctx.getTransform(),size=Math.max(1,Math.round(h*m.d))
  ctx.save();ctx.resetTransform()
  ctx.drawImage(pouchSprites[grade],Math.round(x*m.a+m.e-size*.46),Math.round(bottom*m.d+m.f)-size,Math.round(size*11/12),size)
  ctx.restore()
  sparkle(x+6*u,bottom-h+u*Math.sin(t),u*(2.7+Math.sin(t*2)),color)
  if(grade)sparkle(x-6*u,bottom-h*.55,u*(3-Math.sin(t*2)),'#fffbd3')
}
