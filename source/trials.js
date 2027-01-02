// Boss signatures alternate with the dungeon's normal rotation. The pending
// sequence belongs to the live room, never to the serialized enemy.
const trials=(()=>{
  const {lane,circle,contains}=dangerZones
  const tells=[
    'Twin jets · Sidestep twice','Soul tether · Leave the line','Fuse plates · Leave the cross',
    'Crown split','Burrow wake · Step aside','Honey seals · Slip between cells',
    'Tentacles · Change lanes','Root spiral · Move outward','Split prism · Step diagonally',
    'False bell · Stay close or far','Petal trail · Cross behind','Repair pulse · Stun to interrupt',
    'Returning axe · Avoid both passes','Lightning sweep · Follow the gap','Sun pillars · Stay in the shade',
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
  // Follow-up projectiles respect a raised guard without counting as a new swing.
  function followUp(e){
    const g=delve?.guard
    if(g?.e!==e)return 1
    reposition(delve,g)
    return raised(g) ? .42 : 1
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
    const refuge=()=>circle(at(p.x+s*48,clamp(p.y,70,180)),400,29)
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
      case 9:return [[ring(b,60)],[refuge()]]
      case 10:return [fan(.32,3,.47),fan(-.32,3,.47)]
      case 11:return [[circle(b,43)]]
      case 12:{
        const end=ray(aim,Math.min(...[Math.cos(aim)>0?(296-b.x)/Math.cos(aim):(24-b.x)/Math.cos(aim),
          Math.sin(aim)>0?(202-b.y)/Math.sin(aim):(48-b.y)/Math.sin(aim)].map(n=>Number.isFinite(n)?n:320)))
        return [[lane(b,end,11)],[lane(end,b,16)]]
      }
      case 13:return [[col(-42),col(0)],[col(42),col(84)]]
      case 14:return [[circle(p,23),circle(off(s*98,0),22)],[refuge()]]
      case 15:return [0,1,2].map(j=>[circle(at(p.x+s*44*j,clamp(p.y+[0,-22,16][j],58,194)),25)])
      case 16:return [[row(0)],[ring(b,77)]]
      case 17:return [[lane(b,ray(aim),15)],[circle(p,30)]]
      case 18:return [[col(-52),col(52)],[col(-20,9),col(20,9)]]
      case 19:return [[circle(p,28),ring(b,64)],[...fan(-.72,2,.32),...fan(.72,2,.32)]]
    }
  }
  function cast(s,e,power){
    const i=s.d.id,opening=i===19&&!e.turn
    if(s.run.cave!=null||s.run.echo||!opening&&e.turn%3!==1||s.signature||s.lockOn?.aimed)return false
    const n=opening?0:(e.turn-1)/3,waves=plan(i,e,s.run,n)
    if(!waves)return false

    const delay=i===11?1.6:i===10?1.28:1.08
    sound.fx('castWard',.82,0,.3)
    const q=s.signature={e,waves,power,delay,time:0,i,part:0}
    if(i===9||i===14)q.refuge=waves[1][0]
    if(i===8)q.facet=s.nav.freePosition({x:s.run.x+(s.run.x>160?-31:31),y:s.run.y+(s.run.y>125?-31:31)})
    if(i===10)q.mirror={x:e.x<160?e.x+72:e.x-72,y:e.y}
    if(i===18&&s.feature?.sites.length){
      // Keep a walkable seam on the side of the nearer mirror.
      const [a,b]=s.feature.sites
      q.gate=dist(a,s.run)<dist(b,s.run)?a:b
      const u=clamp(q.gate.x,s.run.x-34,s.run.x+34)
      const wall=(x,r)=>lane({x,y:42},{x,y:205},r)
      waves[0]=[wall(u-50,13),wall(u+50,13)]
      waves[1]=[wall(u-26,12),wall(u+26,12)]
      q.seam=u
    }
    if(i===3)q.next=['fire','water','storm','nature'][n%4]
    if(i===5)q.seal=s.nav.freePosition({x:s.run.x+(s.run.x>160?-39:39),y:s.run.y})
    q.interval=q.refuge?1.48:.81
    e.turn+=opening?2:1
    e.casting=delay+(waves.length-1)*q.interval+.44;e.timer=e.casting+.52
    commitWave(s,q)
    return true
  }
  // Forecast a straight walk at normal speed, including a short reaction
  // delay. Only called when a warning is about to be committed.
  function escape(s,zones,delay){
    const hero=s.run,step=.08
    const speed=95*Math.min(1,dungeonTraits.speed(s))
    const hazards=s.events.filter(v=>v.hostile&&v.t>0)
    function safe(o,t){
      if(dungeonTraits.danger(s,o,t))return false
      for(const v of hazards){
        if(v.type==='warning'&&v.t<=t&&v.t>t-step&&dist(v,o)<v.r+2)return false
        const age=t-(v.wait||0)
        if(v.type==='shot'&&age>=0&&age<=v.t&&Math.hypot(v.x+age*v.dx-o.x,v.y+age*v.dy-o.y)<14)return false
      }
      return true
    }
    const travel=(delay-.22)*speed
    for(const r of [0,travel*.55,travel]){
      for(let j=0;j<(r?24:1);j++){
        const a=TAU*j/24
        const end=s.nav.freePosition({x:hero.x+r*Math.cos(a),y:hero.y+r*Math.sin(a)})
        if(zones.some(z=>contains(z,end))||!s.nav.clearLine(hero,end))continue
        const length=dist(hero,end)||1
        let clear=true
        for(let t=step;t<delay+step;t+=step){
          const k=clamp((t-.2)*speed/length,0,1)
          const o={x:hero.x+k*(end.x-hero.x),y:hero.y+k*(end.y-hero.y)}
          if(!safe(o,Math.min(delay,t))){clear=false;break}
        }
        if(clear)return end
      }
    }
    return null
  }
  function commitWave(s,q){
    if(escape(s,q.waves[q.part],q.delay))return
    // A floor hazard already pins the hero. Give that hazard priority and
    // let the boss recover instead of painting a second unavoidable hit.
    s.signature=null
    q.e.casting=.75;q.e.timer=1.05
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
      const target=circle(s.run,19)
      if(!escape(s,[target],1.1)){m.time=1.9;return}
      m.aimed=target;m.time=0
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
    if(i===1&&dist(s.run,waves[0][1])>46){interrupt(e);return}
    q.time+=dt
    if(q.time<q.delay)return
    const hit=waves[part].some(z=>contains(z,s.run))&&s.nav.clearLine(e,s.run)
    if(hit){
      hurtHero(q.power,now,i===19?(part?'shadow':'fire'):attackElement(e))
    }
    if(downed)return
    if(!part&&i===0){
      // The second head takes a fresh snapshot after the first jet.
      waves[1]=plan(0,e,s.run,0)[0]
    }
    if(!part&&q.refuge)sound.fx(i===9?'castHoly':'castFire',.94,0,.32)
    if(i===4&&!part){
      // Emerge at the end of the burrow wake, before the vent erupts.
      const vent=waves[1][0]
      Object.assign(e,s.nav.freePosition({x:vent.x,y:vent.y}))
    }
    if(!hit&&(q.facet&&dist(s.run,q.facet)<=15||part&&(i===4||i===9||i===14||i===16&&dist(s.run,e)<60))){
      expose(s,e,1.6);e.casting=1.25;e.timer=1.65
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
    else{q.time=0;q.delay=q.interval;commitWave(s,q)}
  }
  function paint(s){
    ctx.save()
    ctx.beginPath();ctx.rect(16,39,288,172);ctx.clip()
    const q=s.signature
    if(s.lockOn?.aimed&&!s.run.done)dangerZones.paint(s.lockOn.aimed,s.lockOn.time/1.1,'#ff732b')
    if(q&&q.e.h){
      for(const z of q.waves[q.part])dangerZones.paint(z,q.time/q.delay,'#ff754c')
      arenaArt(q)
    }
    ctx.restore()
  }
  function arenaArt(q){
    const {i,part,waves,refuge}=q,progress=q.time/q.delay
    const ink='#281a37',cream='#fff7cb',gold='#ffd34d',violet='#edb2ff'
    const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
    const circleAt=(p,r,c,fill=false)=>{
      ctx.beginPath();ctx.arc(p.x,p.y,r,0,TAU)
      if(fill){ctx.fillStyle=c;ctx.fill()}
      else{ctx.strokeStyle=c;ctx.lineWidth=1.5;ctx.stroke()}
    }
    if(refuge){
      const {x,y,inner:r}=refuge
      if(i===9){
        circleAt(refuge,r,'#ffcd4252',true);circleAt(refuge,r,gold)
        for(let j=0;j<4;j++){
          ctx.save();ctx.translate(x,y);ctx.rotate(j*TAU/4)
          for(let k=0;k<6;k++)box(-k,9+k,k*2+1,1,cream)
          ctx.restore()
        }
        box(x-6,y-5,13,10,ink);box(x-4,y-7,9,10,gold)
        box(x-7,y+3,15,2,gold);box(x-1,y+5,3,2,cream)
      }else{
        circleAt(refuge,r,'#201639d9',true);circleAt(refuge,r,'#c6c8ff')
        for(const u of [x,x+(x<160?84:-84)]){
          const v=y-21
          box(u-8,v-22,17,24,ink);box(u-6,v-20,13,20,'#bd7d47')
          box(u-6,v-20,4,20,'#ffe797')
          for(const k of [-23,-4]){
            box(u-10,v+k,21,6,ink);box(u-9,v+k+1,19,3,gold)
          }
        }
      }
    }
    if(q.facet){
      const {x,y}=q.facet
      circleAt(q.facet,15,cream)
      for(let k=-9;k<=9;k++){
        const r=9-Math.abs(k)
        box(x-r,y+k,2*r+1,1,'#52ebe5');box(x-r,y+k,r,1,'#535db5')
        if(Math.abs(k)<6)box(x+Math.round(2*Math.sin(k)),y+k,2,1,ink)
      }
    }
    if(q.mirror){
      const a=q.mirror,b=q.e,img=foeSprite(dungeons[i],3)
      ctx.save();ctx.globalAlpha=.66
      ctx.drawImage(img,Math.round(a.x-img.width/2),Math.round(a.y-img.height))
      ctx.restore()
      for(let k=0;k<16;k++){
        const t=(k/16+progress)%1
        const x=a.x+(b.x-a.x)*t,y=b.y+Math.sin(t*13)*7
        box(x,y,4,2,'#fc79af');box(x+1,y-1,2,2,cream)
      }
    }
    if(i===12){
      const z=waves[part][0]
      ctx.save();ctx.translate(z.x+(z.u-z.x)*progress,z.y+(z.v-z.y)*progress)
      ctx.rotate(progress*TAU*2)
      box(-1,-11,3,21,ink);box(0,-10,1,19,'#dfac59')
      box(-6,-9,13,6,'#61abe4');box(-8,-11,3,10,cream);box(6,-11,3,10,cream)
      ctx.restore()
    }
    if(i===15){
      ctx.save();ctx.strokeStyle=cream;ctx.setLineDash([2,3]);ctx.beginPath()
      for(const [z] of waves)ctx.lineTo(z.x,z.y)
      ctx.stroke();ctx.restore()
      waves.forEach(([z],j)=>{
        if(j<part)return
        circleAt(z,8,ink,true)
        for(let k=0;k<=j;k++)box(z.x-1+4*k-2*j,z.y-3,2,7,j===part?gold:cream)
      })
    }
    if(i===16&&!part){
      const z=waves[0][0]
      for(let j=-1;j<=1;j++){
        const ball={x:22+progress*276,y:z.y+j*8}
        circleAt(ball,5,ink,true);box(ball.x-2,ball.y-3,3,2,cream)
      }
    }
    if(q.gate){
      circleAt(q.gate,19,violet)
      for(let k=48;k<206;k+=8)box(q.seam-1,k,3,4,violet)
    }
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
      1:'Run beyond the outer ring to snap the tether, or step off both the line and the ring.',
      4:'Leave the burrow wake. Dodge the eruption to expose the head.',
      6:'Follow the white chevrons through the weak current. Change lanes between the tentacles.',
      8:'Step diagonally onto the cracked crystal before the beams cross to expose the Titan.',
      9:'Evade the false bell ring. When the high bell sounds, stand on the golden rune.',
      10:'Petals flow toward the true Kitsura. Cross behind her and save blossoms for when you need healing.',
      12:'The axe retraces its path. Steer against the ice or tap a safe tile to stop precisely.',
      13:'Use the wind arrows to accelerate out of both lightning lanes.',
      14:'Only a real pillar casts a shadow. Stand in its shade during the flare.',
      15:'The constellation shows the order of the strikes. Stars recharge skills after the last impact.',
      16:'Leave the cannon lane. Move inside the chain ring to expose the Admiral.',
      18:'The violet line marks the opening between the silk walls. Walk there or blink through a mirror.',
      2:'Step on a plate to light the fuse. Lure Brakka onto the blast and leave before it fires.',
      3:'The crown announces the next element. Below half health, the first completed crown strike summons two slimes.',
      5:'Touch the gold seal before the swarm strikes to interrupt the queen.',
      7:'Keep moving to plant thorns behind you. Lead the boss across a patch to pin him.',
      11:'Stun the Colossus during the repair pulse to stop it healing.',
      17:'Stand within charging distance. Sidestep the rush so the hammer lands on the King.',
      19:'Leave the burning seals. Step between the inner bolts and strike after the volley.'
    }[s.d.id]||tells[s.d.id])
    return (tip?'<br>'+tip:'')+(guarded(s)?'<br>Three basic hits from one spot raise a shield. Further basic hits deal 42% damage and lose both on-hit healing and the Sharpshooter critical bonus. Move a body length or land a damaging skill to break it.':'')
  }
  function hint(s){
    const q=s.signature
    if(s.lockOn?.aimed&&!s.run.done)return 'Targeted · Move out of the circle'
    if(q?.e.h){
      if(q.i===0)return q.part?'Second jet · Sidestep again':'First jet · Sidestep'
      if(q.i===19&&dungeonTraits.danger(s,s.run,.45))return 'Lava rising · Move uphill'
      if(q.i===1)return 'Run past the ring to break the tether'
      if(q.i===4)return q.part?'Vent erupting · Get clear':'Burrow wake · Step aside'
      if(q.i===6)return q.part?'Leave the middle lane':'Slip between the tentacles'
      if(q.i===8)return 'Step onto the cracked gem'
      if(q.i===9)return q.part?'True bell · Stand on the rune':'False bell · Dodge the ring'
      if(q.i===10)return 'Petals lead to the true fox'
      if(q.i===12)return q.part?'Axe returning · Stay clear':'Axe sliding · Step aside'
      if(q.i===14)return q.part?'Sun flare · Stay in the shade':'Find the pillar with a shadow'
      if(q.i===15)return 'Star chart · Strike '+(q.part+1)+' of 3'
      if(q.i===16)return q.part?'Chain sweep · Step inside':'Broadside · Leave the lane'
      if(q.i===18)return 'Silk walls · Follow the violet seam'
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
  return {cast,interrupt,tick,paint,markers,hint,plan,escape,basic,followUp,skill,badge,end,expose,guide}
})()
