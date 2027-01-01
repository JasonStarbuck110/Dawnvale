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
  // Reading a repeated basic attack is positional. A sidestep, a damaging skill
  // or a successful arena counter opens the guard, even at point blank.
  const guarded=s=>s.d.level>=7&&s.run.cave==null&&!s.run.done&&s.d.id!==19
  function stance(s,e){
    if(!s||e.role!==3||!guarded(s))return null
    if(!s.guard||s.guard.e!==e)s.guard={e,origin:null,hits:0,openUntil:0}
    return s.guard
  }
  function reset(g){g.hits=0;g.origin=null}
  function raised(g){return g&&g.hits>=3}
  function reposition(s,g){
    if(g?.origin&&dist(s.run,g.origin)>=22){
      if(raised(g))s.brokenUntil=s.clock+.65
      reset(g)
    }
  }
  function basic(e){
    const g=stance(delve,e)
    if(!g)return 1
    reposition(delve,g)
    if(delve.clock<g.openUntil)return 1
    if(!g.origin)g.origin={x:delve.run.x,y:delve.run.y}
    if(raised(g))return .42
    if(++g.hits===3)sound.fx('castSteel',.95,0,.2)
    return 1
  }
  function skill(e){
    const g=stance(delve,e)
    if(!g)return
    if(raised(g))delve.brokenUntil=delve.clock+.65
    reset(g)
    g.openUntil=Math.max(g.openUntil,delve.clock+.65)
  }
  function expose(s,e,seconds){
    const g=stance(s,e)
    if(g){
      reset(g)
      g.openUntil=Math.max(g.openUntil,s.clock+seconds)
      s.brokenUntil=g.openUntil
    }
    e.vuln=Math.max(e.vuln||0,seconds)
  }
  function badge(s,e,x,y){
    const q=s.signature
    if(q?.e===e&&q.next){
      const gold='#ffcc52',gem={fire:'#ff673b',water:'#58dfff',storm:'#dd84ff',nature:'#93ee65'}[q.next]
      const py=y+8
      const row=(dx,dy,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x+dx,py+dy,w,h)}
      row(-10,-2,20,9,'#291932');row(-9,1,18,5,gold)
      for(const dx of [-9,-2,6])row(dx,-3,3,5,gold)
      row(-3,0,6,5,'#52234f');row(-2,1,4,3,gem);row(-1,1,1,1,'#fff')
    }
    const g=s.guard
    if(!g||g.e!==e||!e.h)return
    const open=s.brokenUntil>s.clock
    if(!g.hits&&!open)return
    const u=x>256?x-42:x+42,v=y+9
    const ink='#1b1930',edge=raised(g)?'#ffe591':'#acc9e5'
    const box=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(u+a,v+b,w,h)}
    if(open){
      box(-5,-4,10,8,ink)
      for(let i=0;i<4;i++){box(-4+i,-3+i,2,2,'#68ffe6');box(3-i,-3+i,2,2,'#68ffe6')}
      return
    }
    box(-6,-6,13,10,ink);box(-4,4,9,2,ink);box(-2,6,5,1,ink)
    box(-5,-5,11,8,edge);box(-3,3,7,2,edge);box(-1,5,3,1,edge)
    box(-4,-4,9,6,'#32477a')
    for(let i=0;i<g.hits;i++)box(-4+3*i,-3,2,4,'#fff6be')
  }
  function end(s){s.guard=s.lockOn=s.signature=null;s.brokenUntil=0}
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
      case 0:return [[lane(b,ray(aim),10)],[lane(b,ray(aim),10)]]
      case 1:return [[lane(b,p,10),ring(p,43)]]
      case 2:return n%2?[[row(0)],[col(0)]]:[[col(0)],[row(0)]]
      case 3:return [[circle(p,26)],orbit(50,5)]
      case 4:return [[lane(b,p,14)],[circle(p,38)]]
      case 5:return [orbit(55,6),[circle(p,42)]]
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
      case 19:return [[circle(p,28),ring(b,64)],[...fan(-.72,2,.32),...fan(.72,2,.32)]]
    }
  }
  function cast(s,e,power){
    if(s.run.cave!=null||s.run.echo||e.turn%3!==1||s.signature||s.lockOn?.aimed)return false
    const i=s.d.id,n=(e.turn-1)/3,waves=plan(i,e,s.run,n)
    if(!waves)return false

    const delay=i===11?1.6:1.08
    sound.fx('castWard',.82,0,.3)
    const q=s.signature={e,waves,power,delay,time:0,i,part:0}
    if(i===3)q.next=['fire','water','storm','nature'][n%4]
    if(i===5)q.seal=s.nav.freePosition({x:s.run.x+(s.run.x>160?-39:39),y:s.run.y})
    e.turn++;e.casting=delay+(waves.length-1)*.81+.44;e.timer=e.casting+.52
    return true
  }
  function interrupt(e){
    if(!delve||delve.signature?.e!==e)return false
    delve.signature=null;e.casting=1;e.timer=1.45;expose(delve,e,1.45)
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
    reposition(s,s.guard)
    focus(s,dt,now)
    if(downed)return
    const q=s.signature
    if(!q)return
    const {e,i,waves,part}=q
    if(!e.h||s.run.done||s.victory){s.signature=null;return}
    if(e.stun>0||q.seal&&dist(s.run,q.seal)<=13){interrupt(e);return}
    q.time+=dt
    if(q.time<q.delay)return
    if(waves[part].some(z=>contains(z,s.run))&&s.nav.clearLine(e,s.run)){
      hurtHero(q.power,now,i===19&&!part?'fire':attackElement(e))
    }
    if(downed)return
    if(!part&&i===0){
      // The second head takes a fresh snapshot after the first jet.
      waves[1]=plan(0,e,s.run,0)[0]
    }
    if(!part&&q.next){
      e.rotating=true;e.aff=q.next;q.next=null
      if(!e.phase&&e.h<=e.max*.5){
        e.phase=true
        bossReinforcements(s)
      }
    }
    if(i===17){
      const mark=waves[1][0]
      if(!part){
        const k=Math.min(1,88/Math.max(1,dist(e,mark)))
        s.nav.walkStep(e,(mark.x-e.x)*k,(mark.y-e.y)*k)
      }else if(contains(mark,e)){
        e.stun=1.65
        expose(s,e,1.65)
      }
    }
    if(i===11)e.h=Math.min(e.max,e.h+Math.ceil(.035*e.max))
    if(++q.part>=waves.length){
      s.signature=null;e.vuln=Math.max(e.vuln||0,1)
      if(i===19){e.timer=1.8;e.casting=1.45;e.vuln=1.45;s.recovery=s.clock+1.45}
    }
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
  // Draw interactable markers over the actors so a charge or a large boss
  // cannot hide the destination. Keep the damage warnings under their feet.
  function markers(s){
    const q=s.signature
    if(!q)return
    ctx.save()
    if(q.i===2){
      const lane=q.waves[q.part][0],vertical=lane.x===lane.u
      for(const side of [-1,1]){
        ctx.save()
        ctx.translate(vertical?Math.round(lane.x):160+side*131,vertical?126+side*71:Math.round(lane.y))
        ctx.fillStyle='#30182e';ctx.fillRect(-7,-8,15,17)
        ctx.fillStyle='#a93242';ctx.fillRect(-6,-7,13,15)
        ctx.fillStyle='#ffd571';ctx.fillRect(-8,-8,17,2)
        if(!vertical)ctx.rotate(-Math.PI/2)
        ctx.fillStyle='#fff4c4';ctx.fillRect(-1,-4,3,7)
        for(let j=0;j<5;j++)ctx.fillRect(j-4,j,9-2*j,1)
        ctx.restore()
      }
    }
    if(q.seal){
      const {x,y}=q.seal
      ctx.translate(Math.round(x),Math.round(y))
      ctx.fillStyle='#402034';ctx.fillRect(-8,-7,16,14)
      ctx.fillStyle='#ffce44';ctx.fillRect(-6,-6,12,12)
      ctx.fillStyle='#7e4136';ctx.fillRect(-4,-4,8,8)
      ctx.fillStyle='#fff6a5';ctx.fillRect(-1,-3,2,6);ctx.fillRect(-3,-1,6,2)
      ctx.strokeStyle='#fff6a5';ctx.beginPath();ctx.arc(0,0,13,0,TAU);ctx.stroke()
    }
    if(q.i===17){
      const m=q.waves[1][0]
      ctx.translate(Math.round(m.x),Math.round(m.y))
      ctx.strokeStyle='#ffdc65';ctx.lineWidth=1
      ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(0,0,m.r,0,TAU);ctx.stroke()
      ctx.translate(m.x<160?23:-23,0)
      ctx.fillStyle='#32172f';ctx.fillRect(-3,-6,6,14);ctx.fillRect(-9,-10,18,9)
      ctx.fillStyle='#ffcb5d';ctx.fillRect(-1,-2,2,9);ctx.fillRect(-7,-8,14,5)
      ctx.fillStyle='#fff6cf';ctx.fillRect(-7,-8,14,1)
    }
    ctx.restore()
  }
  function guide(s){
    if(s.run.cave!=null)return ''
    const tip=s.run.echo?'':({
      0:'The second jet aims again. Sidestep each line and head uphill as the water rises.',
      2:'Step on a plate to light the fuse. Lure Brakka onto the blast and leave before it fires.',
      3:'The crown announces the next element. Below half health, the first completed crown strike summons two slimes.',
      5:'Touch the gold seal before the swarm strikes to interrupt the queen.',
      7:'Keep moving to plant thorns behind you. Lead the boss across a patch to pin him.',
      11:'Stun the Colossus during the repair pulse to stop it healing.',
      17:'Stand within charging distance. Sidestep the rush so the hammer lands on the King.',
      19:'Leave the burning seals. Step between the inner bolts and strike after the volley.'
    }[s.d.id]||tells[s.d.id])
    return (tip?'<br>'+tip:'')+(guarded(s)?'<br>Three basic hits from one spot raise a shield. Further basic hits deal 42% damage. Move a body length or land a damaging skill to break it.':'')
  }
  function hint(s){
    const q=s.signature
    if(s.lockOn?.aimed&&!s.run.done)return 'Targeted · Move out of the circle'
    if(q?.e.h){
      if(q.i===0)return q.part?'Second jet · Sidestep again':'First jet · Sidestep'
      if(q.i===2)return q.waves[q.part][0].x===q.waves[q.part][0].u?'Brakka ↓ Step sideways':'Brakka → Move up or down'
      if(q.i===3)return q.next?'Crown · Next '+elementName(q.next):'Split · Avoid the sparks'
      if(q.i===5)return 'Touch the gold seal to interrupt'
      if(q.i===17)return q.part?'Hammer falling · Get clear':'Lure the King under the hammer'
      if(q.i===19)return q.part?'Volley · Slip between bolts':'Move off the seals'
      return tells[q.i]
    }
    if(s.recovery>s.clock&&!s.run.done)return 'Demon Lord exposed · Strike now'
    if(s.sleep&&s.room.kind==='boss'&&guarded(s))return 'Break guards with movement or skills'
    if(raised(s.guard))return 'Guard up · Move or hit with a skill'
    if(s.brokenUntil>s.clock)return 'Guard broken · Strike now'
  }
  return {cast,interrupt,tick,paint,markers,hint,plan,basic,skill,badge,end,expose,guide}
})()
