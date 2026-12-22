// Movement impulses and defeat effects are visual/session state. Only the
// resulting coordinates, health, and awarded loot belong in the save.
const recoil = new WeakMap()
function strikeForce(){
  return p.i===1 ? [12,17,8][p.form||0] : p.i===2 ? 6 : 5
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
function startFall(e,now){
  recoil.delete(e)
  const scene=delve||inside||p
  const boss=e.role===3||e.miniboss!=null
  const rare=e.role===2
  const img=delve?foeSprite(delve.d,e.role):art[e.kind]
  const unit=delve?1:inside ? .48 : tileUnit*(boss?1.6:1)
  const air=foeStats[e.kind]?.cat==='fly'
  const lift=delve?1:inside?(air?6:0):air?26:0
  const accent=delve?.d.tint||(boss?'#ffb14d':air?'#8eeaff':e.kind==='slime'?'#70dfff':'#ffc87a')
  const duration=boss?(delve?.d.id===19?1580:1160):rare?510:340
  const f={fall:true,x:e.x,y:e.y,flip:!delve&&!inside&&e.x>p.x,img,unit,lift,
    boss,rare,accent,start:now,duration,dir:Math.sign(e.x-(delve?.run||inside||p).x)||1}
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
  const burst=boss ? .39 : .12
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
    const kick=boss?Math.round(1.7*Math.sin(t*63)):Math.round(f.dir*rise*6)
    const jump=boss?0:Math.sin(progress*Math.PI)*3
    const height=Math.max(1,Math.round(h*(1-progress**2*.86)))
    const width=Math.round(w*(1+(boss?-.16:.19)*progress))
    ctx.save()
    ctx.translate(kick,Math.round(-jump));ctx.scale(f.flip?-1:1,1)
    ctx.globalAlpha=alpha*(1-progress**2)
    const x=-Math.round(width/2)
    ctx.drawImage(img,x,-height,width,height)
    const flash=boss ? .48+.43*Math.cos(t*34):Math.max(0,1-t*5)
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
    const count=boss?32:rare?14:8
    for(let i=0;i<count;i++){
      const angle=i*2.4,r=radius*rise*(.55+(i%5)*.19)
      const x=Math.round(Math.cos(angle)*r)
      const y=Math.round(-h*.31+Math.sin(angle)*r*.6-(boss?rise*(12+i%7*4):12*k-15*k*k))
      const color=i%3===0?'#fff8bb':i%3===1?accent:'#fff'
      if(boss&&i%4===0)sparkle(x,y,2+Math.sin(k*Math.PI)*2,color)
      else{ctx.fillStyle=color;const n=Math.ceil((1-k)*(boss?4:2));ctx.fillRect(x,y,n,n)}
    }
  }
  ctx.restore()
}

// Rewards and completion flags are already saved when this starts. Keep
// the room still until the last sparks fade, then open its normal reward UI.
function afterBoss(onFinish){
  resetTouch()
  delve.events=[]
  delve.victory=onFinish
  hud.inert=true
}
