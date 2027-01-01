// Boss signatures alternate with the dungeon's normal rotation. The pending
// sequence belongs to the live room, never to the serialized enemy.
const trials=(()=>{
  const {lane,circle,contains}=dangerZones
  const tells=[
    'Twin jets · Sidestep twice','Soul tether · Leave the line','Fuse plates · Leave the cross',
    'Crown split','Burrow wake · Step aside','Honey seals · Slip between cells',
    'Tentacles · Change lanes','Root spiral · Move outward','Split prism · Step diagonally',
    'False bell · Stay close or far','Petal trail · Cross behind','Repair pulse · Stun to interrupt',
    'Returning axe · Avoid both passes','Lightning sweep · Follow the gap','Sun pillars · Leave the shadows',
    'Star chart · Move between impacts','Chain sweep · Step inside','Hammer rush · Leave the impact',
    'Silk walls · Find the seam','Oath seals · Dodge the volley'
  ]
  function plan(i,b,p,n){
    const at=(x,y)=>({x,y}),off=(x,y)=>at(p.x+x,p.y+y)
    const ray=(angle,length=260)=>at(b.x+Math.cos(angle)*length,b.y+Math.sin(angle)*length)
    const aim=Math.atan2(p.y-b.y,p.x-b.x)
    const row=(dy,r=12)=>lane(at(20,p.y+dy),at(300,p.y+dy),r)
    const col=(dx,r=12)=>lane(at(p.x+dx,42),at(p.x+dx,204),r)
    const fan=(a,k,w)=>Array.from({length:k},(_,j)=>lane(b,ray(aim+a+(j-(k-1)/2)*w),7))
    const ring=(o,r)=>circle(o,r,r-16)
    const orbit=(r,k)=>Array.from({length:k},(_,j)=>circle(ray(aim+j*TAU/k,r),16))
    const s=p.x>160?-1:1
    switch(i){
      case 0:return [[lane(b,ray(aim),10)],[lane(b,ray(aim+s*.45),10)]]
      case 1:return [[lane(b,p,10),ring(p,43)]]
      case 2:return n%2?[[row(0)],[col(0)]]:[[col(0)],[row(0)]]
      case 3:return [[circle(p,26)],orbit(50,5)]
      case 4:return [[lane(b,p,14)],[circle(p,38)]]
      case 5:return [orbit(55,6),[circle(b,29)]]
      case 6:return [[row(-35),row(35)],[row(0,17)]]
      case 7:return [[circle(p,18)],[ring(p,42)],[ring(p,66)]]
      case 8:return [[row(0,9),col(0,9)]]
      case 9:return [[ring(b,60)],[ring(b,85)]]
      case 10:return [fan(.32,3,.47),fan(-.32,3,.47)]
      case 11:return [[circle(b,43)]]
      case 12:return [[lane(b,ray(aim),11)],[lane(b,ray(aim),16)]]
      case 13:return [[col(-42),col(0)],[col(42),col(84)]]
      case 14:return [[circle(p,23),circle(off(s*55,26),25),circle(off(s*100,-22),25)]]
      case 15:return [[circle(p,25)],[circle(off(s*46,-22),24)],[circle(off(s*84,16),27)]]
      case 16:return [[row(0)],[ring(b,77)]]
      case 17:return [[lane(b,ray(aim),15)],[circle(p,30)]]
      case 18:return [[col(-52),col(52)],[col(-20,9),col(20,9)]]
      case 19:return [[circle(p,28),ring(b,64)],fan(0,5,.52)]
    }
  }
  function cast(s,e,power){
    if(s.run.cave!=null||s.run.echo||e.turn%3!==1||s.signature||s.lockOn?.aimed)return false
    const i=s.d.id,n=(e.turn-1)/3,waves=plan(i,e,s.run,n)
    if(!waves)return false
    if(i===3){e.rotating=true;e.aff=['fire','water','storm','nature'][n%4]}
    const delay=i===11?1.6:1.08
    sound.fx('castWard',.82,0,.3)
    s.signature={e,waves,power,delay,time:0,i,part:0}
    e.turn++;e.casting=delay+(waves.length-1)*.81+.44;e.timer=e.casting+.52
    return true
  }
  function interrupt(e){
    if(!delve||delve.signature?.e!==e)return false
    delve.signature=null;e.casting=0;e.timer=1.45;e.vuln=1.45
    return true
  }
  // A stationary target gives an experienced boss time to aim. Moving
  // half a body length is enough to prevent the lock. Keep early rooms gentle.
  function focus(s,dt,now){
    if(s.d.level<10||s.d.id===19||s.run.echo||s.run.cave!=null||s.room.kind!=='boss'||s.run.done)return
    const b=s.room.foes.find(e=>e.role===3&&e.h>0)
    if(!b)return
    const m=s.lockOn??={x:s.run.x,y:s.run.y,time:0}
    if(!m.aimed&&(dist(m,s.run)>14||!s.nav.clearLine(b,s.run))){
      s.lockOn=null;return
    }
    if(b.stun>0){s.lockOn=null;return}
    m.time+=dt
    if(!m.aimed&&m.time>=2.35&&!s.signature){
      m.aimed=circle(s.run,19);m.time=0
      sound.fx('castSteel',.8,0,.22)
    }else if(m.aimed&&m.time>=1.1){
      if(contains(m.aimed,s.run)&&s.nav.clearLine(b,s.run))hurtHero(14+4*s.d.level,now,attackElement(b))
      s.lockOn=null
    }
  }
  function tick(s,dt,now){
    focus(s,dt,now)
    if(downed)return
    const q=s.signature
    if(!q)return
    const {e,i,waves,part}=q
    if(!e.h||s.run.done||s.victory){s.signature=null;return}
    if(e.stun>0){interrupt(e);return}
    q.time+=dt
    if(q.time<q.delay)return
    if(waves[part].some(z=>contains(z,s.run))&&s.nav.clearLine(e,s.run)){
      hurtHero(q.power,now,i===19&&!part?'fire':attackElement(e))
    }
    if(i===11)e.h=Math.min(e.max,e.h+Math.ceil(.035*e.max))
    if(++q.part>=waves.length){s.signature=null;e.vuln=1}
    else{q.time=0;q.delay=.81}
  }
  function paint(s){
    ctx.save()
    ctx.beginPath();ctx.rect(16,39,288,172);ctx.clip()
    const q=s.signature
    if(s.lockOn?.aimed&&!s.run.done)dangerZones.paint(s.lockOn.aimed,s.lockOn.time/1.1,'#ff732b')
    if(q&&q.e.h)for(const z of q.waves[q.part])dangerZones.paint(z,q.time/q.delay,'#ff754c')
    ctx.restore()
  }
  function hint(s){
    const q=s.signature
    if(s.lockOn?.aimed&&!s.run.done)return 'Targeted · Move out of the circle'
    if(q?.e.h)return tells[q.i]+(q.i===3?' · '+elementName(q.e.aff):'')
  }
  return {cast,interrupt,tick,paint,hint,plan}
})()
