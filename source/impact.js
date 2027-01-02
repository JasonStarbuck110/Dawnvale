// Movement impulses and defeat effects are visual/session state. Only the
// resulting coordinates, health, and awarded loot belong in the save.
const recoil = new WeakMap()
function strikeForce(){
  return p.i===1 ? [12,17,8,12,17,10,18][artForm()] : p.i===2 ? 6 : 5
}
function shove(e,from,power){
  if(!power||e.h<=0)return
  const hero=delve?.run||inside||p
  let dx=e.x-from.x,dy=e.y-from.y
  if(!dx&&!dy){dx=e.x-hero.x;dy=e.y-hero.y}
  if(!dx&&!dy)dy=-1
  const boss=e.role===3||e.miniboss!=null
  const heavy=e.role===2||foeStats[e.kind]?.heavy
  const mass=boss ? .18 : heavy ? .55 : 1
  const scale=(delve||inside?1:tileUnit)*mass
  const d=power*scale/Math.hypot(dx,dy)
  const duration=boss ? .065 : .115
  recoil.set(e,{x:dx*d,y:dy*d,t:0,duration})
  if(e.nav)e.nav=null
}
function recoilStep(e,dt){
  const r=recoil.get(e)
  if(!r)return false
  const old=1-r.t/r.duration
  r.t=Math.min(r.duration,r.t+dt)
  const fraction=old*old-(1-r.t/r.duration)**2
  const dx=r.x*fraction,dy=r.y*fraction
  if(inside){
    const x=clamp(e.x+dx,27,165),y=clamp(e.y+dy,65,124)
    if(rockLine(e.x,e.y,x,y)){e.x=x;e.y=y}
  }else if(delve)delve.nav.walkStep(e,dx,dy)
  else walkStep(e,dx,dy)
  if(r.t>=r.duration)recoil.delete(e)
  return true
}

const falls=new WeakMap()
const whiteMasks=new WeakMap()
function whiteMask(img){
  if(!whiteMasks.has(img)){
    const c=document.createElement('canvas')
    c.width=img.width;c.height=img.height
    const g=c.getContext('2d')
    g.drawImage(img,0,0)
    g.globalCompositeOperation='source-in'
    g.fillStyle='#fff6c8';g.fillRect(0,0,c.width,c.height)
    whiteMasks.set(img,c)
  }
  return whiteMasks.get(img)
}
// Each family has a collapse motion, a particle shape and a flight path.
// Dungeon rows follow the roster order (ordinary, ranged, rare, boss).
const fallFamilies={
  slime:['melt','splash','#69efff'],wolf:['roll','fur','#d5aa83'],bat:['flutter','wings','#aa8ffe'],
  golem:['shatter','rocks','#dcb286'],boar:['roll','dust','#f3ae6e'],wasp:['flutter','sting','#ffd247'],
  spider:['fold','web','#eee3ff'],goblin:['tumble','coins','#ffda55'],skeleton:['shatter','bones','#fff5d3'],
  wisp:['rise','spiral','#74ffea'],crab:['fold','shell','#ff7758'],scorpion:['fold','venom','#c7ee53'],
  treant:['topple','leaves','#a5ed68'],shroom:['melt','spores','#ffadbf'],yeti:['topple','snow','#f2faff'],
  wraith:['rise','souls','#ba9eff'],imp:['flutter','embers','#ff7843'],frostwolf:['roll','frost','#90f4ff'],
  direwolf:['roll','claws','#ec7870'],icegolem:['shatter','shards','#80e4ff']
}
const dungeonFalls=[
  ['wolf','slime','goblin','slime'],['skeleton','wisp','golem','wraith'],['goblin','boar','golem','goblin'],
  ['slime','slime','slime','slime'],['boar','imp','scorpion','imp'],['wasp','wasp','scorpion','wasp'],
  ['crab','wisp','crab','slime'],['wolf','wisp','treant','treant'],['crab','wisp','icegolem','icegolem'],
  ['wraith','wisp','golem','wisp'],['wolf','bat','frostwolf','treant'],['crab','wasp','golem','golem'],
  ['frostwolf','bat','yeti','icegolem'],['imp','bat','wasp','wisp'],['crab','scorpion','wolf','boar'],
  ['treant','wisp','wraith','wisp'],['goblin','imp','wraith','crab'],['direwolf','imp','golem','imp'],
  ['spider','wisp','scorpion','spider'],['skeleton','imp','direwolf','wraith']
]
const keeperFalls=['bat','imp','icegolem','treant','slime','spider','wraith','shroom']
function fallProfile(e){
  if(!delve)return e.kind
  if(delve.run.cave!=null)return keeperFalls[delve.run.cave]
  return dungeonFalls[delve.d.id][e.role]
}
function fallParticles(f,k,radius,h){
  const type=f.particle,alpha=ctx.globalAlpha,color=f.accent
  const count=f.boss?30:f.rare?15:10
  const style=f.variant%4
  const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
  const rise=k*(2-k)
  for(let i=0;i<count;i++){
    const a=i*2.4+f.variant*.72,dx=Math.cos(a),dy=Math.sin(a)
    ctx.save()
    if(style===1)ctx.translate(Math.round(Math.sin(a+k*7)*3),-Math.round(k*11))
    if(style===2)ctx.rotate(k*.85)
    if(style===3)ctx.translate(0,-Math.round(k*(i%5)*4))
    const r=radius*(.75+(i%5)*.17),s=i%2?1:-1
    let x=dx*r*rise,y=-h*.35+dy*rise*r*.55
    const lift=4*k*(1-k),bright=i%3?'#fffbc8':'#ffffff'
    ctx.globalAlpha=alpha*(1-k**3)
    switch(type){
      case 'splash':case 'venom':
        x*=1.25;y=-2-lift*(5+r*.8)+dy*3
        box(x-1,y,3,2,color);box(x,y-1,1,2,bright)
        if(type==='splash'&&i===0)ellipse(0,-1,radius*rise,2*(1-k),color+'59')
        if(type==='venom')box(x,y+3,1,2,color)
        break
      case 'bones':case 'rocks':case 'shards':case 'shell':case 'coins':
        y=-2-Math.abs(Math.sin(k*Math.PI*1.7))*(r+5)*(1-k)-3*(1-k)
        if(type==='bones'){
          const v=Math.round(Math.cos(k*10+i)*2)
          box(x-2,y-v,2,2,color);box(x+2,y+v,2,2,color)
          for(let j=-2;j<=2;j++)box(x+j,y+j*v/2,1,1,bright)
        }else if(type==='coins'){
          const w=Math.abs(Math.round(Math.sin(i+k*15)*2))
          box(x-w,y,1+2*w,4,'#b26935');box(x-w,y-1,1+2*w,4,color);box(x,y,1,2,bright)
        }else if(type==='shards'){
          box(x,y-3,1,7,bright);box(x-1,y-1,3,4,color)
        }else{
          box(x-2,y,4,3,'#452a40');box(x-2,y-1,4,3,color)
          box(x-1,y-1,type==='shell'?1:3,type==='shell'?3:1,bright)
        }
        break
      case 'spiral':case 'souls':case 'spores':case 'embers':
        x=Math.cos(a+k*(type==='spiral'?8:3))*r*(1-.55*k)
        y-=k*(12+i%6*4)
        if(type==='spiral')sparkle(x,y,3,color)
        if(type==='souls'){box(x,y,3,6,color);box(x+1,y+5,2,3,color);box(x+1,y+1,1,1,bright)}
        if(type==='spores'){ellipse(x,y,2,2,color);box(x-1,y-1,1,1,bright)}
        if(type==='embers'){box(x,y,2,4,color);box(x+1,y+2,1,2,bright)}
        break
      case 'wings':case 'leaves':case 'snow':case 'fur':case 'dust':
        x+=Math.sin(k*9+i)*3
        y=type==='dust'?-2-lift*5+dy*3:y-h*.45*lift+8*k
        if(type==='wings'){
          y-=rise*16
          const flap=Math.round(2*Math.sin(i+18*k))
          box(x,y,1,2,color);box(x-2,y+flap,2,1,color);box(x+1,y+flap,2,1,color)
        }else if(type==='leaves'){
          box(x,y,3,2,color);box(x+s,y-1,3,1,color);box(x,y,1,1,bright)
        }else if(type==='snow')sparkle(x,y,3,bright)
        else if(type==='fur')box(x,y,1+i%3,2,i%2?color:bright)
        else ellipse(x,y,2+rise*2,2,color+'a0')
        break
      case 'web':case 'claws':case 'frost':case 'sting':
        for(let j=0;j<6;j++){
          const length=type==='web'?j*rise*2:j
          box(x+(type==='claws'?j*.6:dx*length),y+(type==='claws'?-j:dy*length),1,1,j<2?bright:color)
        }
        if(type==='frost')sparkle(x,y,3,bright)
        if(type==='web')box(x,y,2,2,color)
        break
    }
    ctx.restore()
  }
  ctx.globalAlpha=alpha
}
function startFall(e,now){
  recoil.delete(e)
  const scene=delve||inside||p
  const boss=e.role===3||e.miniboss!=null
  const rare=e.role===2||e.elite
  const img=delve?foeSprite(delve.d,e.role):e.family!=null?wilds.sprite(e):art[e.kind]
  const unit=delve?1:inside ? .48 : tileUnit*(boss?1.6:1)
  const air=foeStats[e.kind]?.cat==='fly'
  const lift=delve?1:inside?(air?6:0):air?26:0
  const family=fallProfile(e)
  foley.death(e,family,boss,rare,now)
  const [motion,particle,color]=fallFamilies[family]
  const accent=delve&&(boss||rare)?delve.d.tint:e.family!=null?wilds.colors[e.family]:color
  // The dungeon roster distinguishes grounded, ranged, elite and boss
  // enemies. Give each a different trajectory even within a single family.
  const variant=delve?delve.d.id*4+e.role:0
  const duration=boss?(delve?.d.id===19?1860:1460):rare?1300:1100
  const f={fall:true,x:e.x,y:e.y,flip:!delve&&!inside&&e.x>p.x,img,unit,lift,
    boss,rare,motion,particle,accent,variant,start:now,duration,dir:Math.sign(e.x-(delve?.run||inside||p).x)||1}
  if(!falls.has(scene))falls.set(scene,[])
  falls.get(scene).push(f)
  if(boss&&delve)delve.finaleAt=now+duration
}
function activeFalls(scene,now){
  const list=falls.get(scene)
  if(!list)return []
  for(let i=list.length-1;i>=0;i--)if(now>=list[i].start+list[i].duration)list.splice(i,1)
  return list
}
function drawFall(f,now){
  const t=clamp((now-f.start)/f.duration,0,1)
  const {img,boss,rare,accent}=f,w=img.width,h=img.height
  const burst=boss ? .32 : .09
  const k=clamp((t-burst)/(1-burst),0,1)
  const rise=1-(1-k)**2
  const radius=boss?Math.max(21,w*.68):rare?17:11
  ctx.save()
  ctx.translate(f.x,f.y-f.lift*(1-rise));ctx.scale(f.unit,f.unit)
  const alpha=ctx.globalAlpha
  ctx.imageSmoothingEnabled=false
  if(boss){
    glow(0,-h*.45,radius*(.9+rise),accent+'90')
    // A ring of sparks closes on the keeper before the seal breaks.
    if(!k)for(let i=0;i<10;i++){
      const a=i*TAU/10+t*4,r=(1-t/burst)*radius
      sparkle(Math.cos(a)*r,-h*.46+Math.sin(a)*r,3,accent)
    }
  }
  if(k<.64){
    const progress=k/.64
    const {motion}=f
    let kick=boss?Math.round(1.7*Math.sin(t*63)):Math.round(f.dir*rise*6)
    let jump=0,rotation=0,sx=1,sy=1
    switch(motion){
      case 'melt':sx=1+progress*.42;sy=1-progress**2*.92;break
      case 'roll':rotation=f.dir*progress*1.7;jump=9*Math.sin(progress*Math.PI);break
      case 'tumble':rotation=f.dir*progress*5.8;jump=14*Math.sin(progress*Math.PI);break
      case 'topple':rotation=f.dir*progress**2*1.5;break
      case 'shatter':kick+=Math.round(Math.sin(k*70)*2);sy=1-progress**3*.68;break
      case 'flutter':kick+=Math.round(Math.sin(k*19)*5);jump=Math.sin(progress*Math.PI)*8;sx=1-progress*.72;break
      case 'rise':jump=progress*18;sx=1-progress*.85;sy=1+progress*.48;break
      case 'fold':sx=1-progress*.74;sy=1-progress*.5;rotation=progress*1.2;break
    }
    const height=Math.max(1,Math.round(h*sy)),width=Math.max(1,Math.round(w*sx))
    ctx.save()
    ctx.translate(kick,Math.round(-jump))
    if(rotation){
      ctx.translate(0,-height/2);ctx.rotate(rotation);ctx.translate(0,height/2)
    }
    ctx.scale(f.flip?-1:1,1)
    ctx.globalAlpha=alpha*(1-progress**2)
    const x=-Math.round(width/2)
    ctx.drawImage(img,x,-height,width,height)
    const flash=comfort.dim ? .32 : boss ? .48+.43*Math.cos(t*34):Math.max(0,1-t*5)
    ctx.globalAlpha*=flash
    ctx.drawImage(whiteMask(img),x,-height,width,height)
    ctx.restore()
  }
  if(k>0){
    ctx.globalAlpha=alpha*(1-k*k)
    if(boss){
      const r=radius*rise*1.65
      for(let i=0;i<60;i++){
        const a=i*TAU/60
        ctx.fillStyle=i%3?accent:'#fff4be'
        ctx.fillRect(Math.round(r*Math.cos(a)),Math.round(-3+r*.38*Math.sin(a)),2,1)
      }
      if(k<.48){
        ctx.save()
        ctx.globalAlpha*=1-k/.48
        const beam=Math.ceil(5*(1-k/.48))
        ctx.fillStyle=accent;ctx.fillRect(-beam,-100,beam*2,100)
        ctx.fillStyle='#fffbd1';ctx.fillRect(-1,-94,2,94)
        ctx.restore()
      }
    }
    fallParticles(f,k,radius,h)
  }
  ctx.restore()
}

// Rewards and completion flags are already saved when this starts. Keep
// the room still until the last sparks fade, then open its normal reward UI.
function afterBoss(onFinish){
  resetTouch()
  delve.events=[]
  sound.fx('quest',.8,.4)
  delve.victory=onFinish
  hud.inert=true
}

// Start on the first playable frame so a quest dialogue cannot hide a level.
const levelFlashes=new WeakMap(),levelDuration=1250
function drawLevelFlash(x,y,unit,now){
  const flash=levelFlashes.get(p)
  if(!flash||!overlay.hidden||delve?.victory)return
  if(flash.start==null)sound.fx('level')
  flash.start??=now
  locateHeroEffect(flash,x,y,unit)
  const t=(now-flash.start)/levelDuration
  if(t>=1){levelFlashes.delete(p);return}
  ctx.save()
  ctx.translate(x,y);ctx.scale(unit,unit)
  ctx.globalAlpha*=Math.min(1,(1-t)*3)
  glow(0,-10,17,'#ffd45466')
  const radius=9+8*Math.sin(t*Math.PI)
  for(let i=0;i<48;i++){
    const a=i*TAU/48+2*t
    ctx.fillStyle=i%3?'#ffbf49':'#fff9b7'
    ctx.fillRect(Math.round(radius*Math.cos(a)),Math.round(radius*.33*Math.sin(a))-1,2,1)
  }
  for(let i=0;i<10;i++){
    const a=i*TAU/10+t*3.6
    const v=(t+i*.31)%1
    sparkle(Math.cos(a)*13,Math.sin(a)*3-36*v,1+3*Math.sin(v*Math.PI),i%2?'#fff59e':'#ffffff')
  }
  ctx.restore()
}

// Freeze combat at the fatal hit, including projectiles scheduled by spells.
// Only the rescue commits a new save. Leaving the page finishes it immediately.
const defeatDuration=1450
let downed=null
function beginDefeat(now){
  if(downed||delve?.victory)return
  sound.fx('defeat',.72)
  downed={start:now,flip:left,frame:heroMotionFrame('Right',4)}
  p.hp=0
  resetTouch()
  hud.inert=true
  later.clear()
  FX.clear()
  effects=[]
  if(delve)delve.events=[]
  strikeUntil=guardUntil=dodgeUntil=0
  levelFlashes.delete(p)
}
function finishDefeat(){
  if(!downed)return
  downed=null
  hurt=last=0
  resetTravel()
  // XP is progress within the current level. Deduct once, before
  // travel or the cave exit saves the rescued hero.
  const lost=Math.ceil(p.xp/10)
  p.xp-=lost
  const message=delve?'Rescued · All collected loot kept':inside?'You flee the cave, shaken':'Rescued by villagers'
  if(delve)leaveRun(true)
  else{
    p.hp=stats()[1]
    if(inside)leaveRoom()
    else travel(p.home)
  }
  note(message+(lost?' · −'+lost+' XP':''))
}
const updateLiving=update
update=function(now,dt){
  if(!downed)return updateLiving(now,dt)
  if(now-downed.start>=defeatDuration)finishDefeat()
}

// Project at the hero's feet, then draw after the rest of the scene. The
// floating text and the falling hero stay visible over tall foes and scenery.
function locateHeroEffect(effect,x,y,unit){
  const m=ctx.getTransform()
  effect.x=Math.round(m.a*x+m.e)
  effect.y=Math.round(m.d*y+m.f)
  effect.scale=m.d*unit
}
function drawHeroOverlay(now){
  const fx=downed||levelFlashes.get(p)
  hud.classList.toggle('leveling',!!fx&&!downed)
  if(!fx?.scale||!overlay.hidden||delve?.victory)return
  ctx.save()
  ctx.resetTransform()
  ctx.globalAlpha=1
  if(downed)drawDefeat(fx,Math.max(0,now-fx.start))
  else drawLevelText(fx,clamp((now-fx.start)/levelDuration,0,1))
  ctx.restore()
}
function drawLevelText(fx,t){
  const rise=1-(1-t)**2
  const size=Math.round(Math.max(16*fx.scale,21*canvas.width/innerWidth))
  ctx.font=size+'px Dawnfont,monospace'
  ctx.lineJoin='round'
  ctx.textAlign='center'
  ctx.textBaseline='alphabetic'
  const half=Math.ceil(ctx.measureText('Level Up').width/2)+10
  const x=Math.round(clamp(fx.x,half,canvas.width-half))
  const y=Math.max(size+4,Math.round(fx.y-(29+21*rise)*fx.scale))
  ctx.globalAlpha=Math.min(1,(1-t)*3)
  ctx.lineWidth=4;ctx.strokeStyle='#35172b'
  ctx.strokeText('Level Up',x,y+1)
  ctx.fillStyle='#b85919';ctx.fillText('Level Up',x,y+1)
  ctx.fillStyle='#ffdf48';ctx.fillText('Level Up',x,y-1)
  for(const side of [-1,1]){
    sparkle(x+side*(half-4),y-size*.4,3+Math.sin(t*12),'#fff3a0')
  }
}
function drawDefeat(fx,ms){
  const phase=(start,duration)=>clamp((ms-start)/duration,0,1)
  const fall=phase(125,400),dissolve=phase(730,425),lift=phase(700,735)
  ctx.fillStyle='rgba(13,10,36,'+(.46*phase(0,410)*(1-phase(1180,270)))+')'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.translate(fx.x,fx.y)
  ctx.scale(fx.flip?-fx.scale:fx.scale,fx.scale)
  const turn=Math.round(fall*fall*6)/6
  const bounce=Math.sin(Math.PI*phase(525,150))
  ctx.globalAlpha=1-dissolve
  ellipse(-3*turn,0,9+6*turn,3,'#1911298c')
  ctx.save()
  // Pivot back from the boots, land on the cloak and bounce once.
  ctx.translate(Math.round(8*turn),-Math.round(7*turn+2*bounce))
  ctx.rotate(-Math.PI*.5*turn)
  const x=-Math.floor(fx.frame.width/2)
  ctx.drawImage(fx.frame,x,-fx.foot)
  ctx.globalAlpha=(1-dissolve)*Math.max(.85*(1-phase(0,160)),dissolve)
  ctx.drawImage(whiteMask(fx.frame),x,-fx.foot)
  ctx.restore()
  if(ms>=525&&ms<840){
    const dust=phase(525,315)
    ctx.globalAlpha=1-dust
    for(let i=0;i<10;i++){
      ctx.fillStyle=i%2?'#e6be89':'#fff2ca'
      ctx.fillRect(Math.round(-4+(i-4.5)*(2+dust*3)),-Math.round((3+i%3)*Math.sin(dust*Math.PI)),2,2)
    }
  }
  if(!lift)return
  ctx.globalAlpha=Math.sin(lift*Math.PI)
  glow(-3,-7-24*lift,16,'#82dfff99')
  for(let i=0;i<12;i++){
    const x=-4+Math.cos(i*2.4+lift*2)*13*(1-lift*.6)
    sparkle(x,-5-lift*(18+i%5*6),2+i%3,i%2?'#abebff':'#fff8d1')
  }
}
