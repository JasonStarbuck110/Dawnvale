// Dungeon rules use the active combat clock. Geometry is derived from the
// saved room seed. Only spent, one-use blessings need to enter the save.
const dungeonTraits=(()=>{
  const guidebook={
    sewer:['Sluice surge','Water floods the lower walkway, slowing you and the rats. Head uphill or wait for it to drain.'],
    crypt:['Crumbling graves','Cracks form beneath your feet. Step away before the stone collapses, and avoid the hole until it closes.'],
    fort:['Goblin powder','Step on a brass plate to light the fuse. Leave the blast zone and lure goblins into it to stun them.'],
    slime:['Goo trails','Blue slime pools slow your steps. Fallen slimes leave fresh puddles. Dodge to cross them quickly.'],
    ember:['Steam vents','The vents flare one at a time. Move off the glowing grate before it erupts.'],
    hive:['Amber guard','Collect the honeycomb for three seconds of protection. Each comb works once.'],
    coast:['Riptide','Whirlpools pull you toward their centers. Walk against the current to escape.'],
    grove:['Briar trail','Thorns sprout in your footsteps. Keep moving and lure enemies across your trail to pin them.'],
    crystal:['Prism beams','When the crystal locks onto you, step diagonally out of the two lines of light.'],
    abbey:['Sanctuary bell','Stand inside the golden sanctuary when the bell tolls. The pulse strikes everywhere outside it.'],
    petal:['Moon blossoms','Gather a pink flower to recover 8% of your maximum health. Flowers wait until you need them.'],
    clock:['Saw carriage','Watch the toothed wheel move along its track. Cross behind it.'],
    ice:['Glacial drift','On blue ice, you slide briefly after releasing the stick or keys. Steer to brake. Tap movement stops at its destination.'],
    sky:['Tailwind','Follow the feather arrows for a burst of walking speed. The wind changes direction.'],
    sand:['Sinking sand','Standing still sinks you into the sand. Keep walking to regain your speed.'],
    star:['Borrowed time','Collect a star to take four seconds off active skill cooldowns. Stars wait until a skill is cooling down.'],
    pirate:['Broadside','Step out of the marked firing lane before the cannon launches its volley.'],
    forge:['Falling hammer','The hammer strikes the marked rectangle. It can stun enemies caught under it.'],
    veil:['Mirror gates','Tap a violet gate or use Blink beside it to jump to its twin. The pair recharges after three seconds.'],
    demon:['Infernal tide','Lava rises from below. Move above the glowing edge. The tide accelerates when the Demon Lord reaches half health.']
  }
  function guide(d){
    const [name,tip]=guidebook[d.theme]
    return '<p><b>'+name+'</b><br><small>'+tip+'</small></p>'
  }
  const persists=key=>key==='veil'||key==='petal'||key==='star'
  const active=s=>s?.feature&&!s.victory&&!s.run.done&&
    (persists(s.feature.key)||s.room.foes.some(e=>e.h>0))
  const at=(p,q,r)=>dist(p,q)<=r
  const inBox=(p,q,w,h)=>Math.abs(p.x-q.x)<=w&&Math.abs(p.y-q.y)<=h
  const xy=p=>({x:p.x,y:p.y})
  const contains=(q,p)=>at(q,p,q.r)
  const spend=(s,i)=>{
    s.room.spent=(s.room.spent||0)|(1<<i)
    save()
  }
  function setup(s){
    const {room,d,run,nav}=s
    if(run.cave!=null||!persists(d.theme)&&!room.foes.some(e=>e.h>0))return
    // Keep existing keeper traps and boss spell patterns readable.
    if(room.tag==='R'&&trapRooms[d.id])return
    // Boss halls use selected versions of their area's hazards. Echo rooms
    // keep their own rotations, and the abbey bell is timed by the Bishop.
    if(room.tag==='B'&&run.echo&&d.theme!=='demon')return
    if(room.tag==='B'&&['abbey','hive','sand'].includes(d.theme))return
    if(!['S','b','R','B'].includes(room.tag))return
    const random=randomStream(room.seed+5301),sites=[],cells=[]
    const doors=roomDirections(room).map(dir=>doorSpots[dir])
    const terrain=new Path2D()
    // Open-water layouts reach the edges of the canvas. Only the stair
    // landings break the surface there. Stone rooms have a masonry border.
    const openSea=d.theme==='sewer'&&room.platform
    if(openSea){
      terrain.rect(0,0,320,224)
      for(const dir of roomDirections(room)){
        const [x,y,w,h]=platformDoors[dir]
        terrain.rect(x+w,y,-w,h)
      }
    }else terrain.rect(16,44,288,164)
    // The surge spans the basin, including pits and the voids between
    // platforms. Keep the walk mask for the other dungeon hazards.
    for(const b of room.blocks){
      if(d.theme==='sewer'&&['void','pit','pool'].includes(b.type))continue
      terrain.rect(b.x+b.w,b.y,-b.w,b.h)
    }
    const blocks=roomBoxes(room)
    for(let y=58;y<=194;y+=8)for(let x=34;x<=286;x+=8){
      if(blocks.some(b=>x>b.x0-6&&x<b.x1+6&&y>b.y0-6&&y<b.y1+6))continue
      if(doors.every(q=>dist(q,{x,y})>42))cells.push({x,y})
    }
    if(!cells.length)return
    // Favor clear floor away from doors. Spread pads across opposite sides.
    for(let i=0;i<3;i++){
      let high=-1,best
      for(const q of cells){
        const score=(i?Math.min(...sites.map(v=>dist(q,v))):150-dist(centerSpot,q)*.4)+random()*25
        if(score>high){best=q;high=score}
      }
      if(i&&high<60)break
      sites.push({...best,r:16})
    }
    if(d.theme==='veil'){
      if(sites.length<2)return
      if(sites.length===3)sites.shift()
    }
    const f=s.feature={key:d.theme,sites,terrain,marks:[],next:1.5,cool:0,wind:room.seed%2?1:-1,
      low:Math.min(...cells.map(q=>q.y)),high:Math.max(...cells.map(q=>q.y)),sink:0}
    if(d.theme==='clock'){
      // Find a straight unobstructed rail, including on narrow bridges.
      let best=-1
      for(const q of cells)for(const axis of ['x','y']){
        const end={...q}
        while(end[axis]+8<=(axis==='x'?286:194)&&nav.clearLine(q,{...end,[axis]:end[axis]+8}))end[axis]+=8
        const score=end[axis]-q[axis]-.18*dist(centerSpot,{x:(q.x+end.x)/2,y:(q.y+end.y)/2})
        if(!f.track||score>best){best=score;f.track=[q,end]}
      }
    }
  }
  function portal(point,r){
    if(!active(delve)||delve.feature.key!=='veil'||delve.feature.cool>delve.clock)return -1
    return delve.feature.sites.findIndex(q=>at(point,q,r)&&delve.nav.clearLine(point,q))
  }
  function blink(i){
    if(portal(delve.run,17)!==i)return
    const {feature:f,run,clock}=delve
    burst(delve,run,'#f2abff')
    Object.assign(run,xy(f.sites[1-i]))
    burst(delve,run,'#f2abff')
    delve.aim=null;delve.sleep=false;f.cool=clock+3
  }
  function burst(s,q,col,r=20){
    s.events.push({type:'burst',x:q.x,y:q.y,t:.48,col,r})
  }
  function fall(s,e){
    if(s.feature?.key==='slime')s.feature.marks.push({...xy(e),r:19,end:s.clock+5})
  }
  function tide(s,after=0){
    const {feature:f,clock:t}=s
    const lava=f.key==='demon'
    const fast=lava&&after&&s.room.foes.some(e=>e.role===3&&e.h<=e.max*.5)
    const a=(t+(f.rush??0)+after*(fast?1.45:1))%(lava?9:7)
    const height=clamp(Math.min((a-1.5)/3.2,(6.9-a)/1.25),0,1)
    return Math.round(211-(211-(f.low+(f.high-f.low)*.42))*height)
  }
  function saw(s,after=0){
    const [a,b]=s.feature.track,u=.5-.5*Math.cos((s.clock+after)*1.65)
    return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u}
  }
  // Face the gap toward open floor so there is a way out even near a wall.
  const channelAngle=q=>Math.atan2(125-q.y,160-q.x)
  function channel(s,q,o){
    if(s.room.tag!=='B')return false
    return Math.cos(Math.atan2(o.y-q.y,o.x-q.x)-channelAngle(q))>.84
  }
  function onIce(s){return s.feature.sites.some(q=>at(q,s.run,26))}
  function speed(s){
    if(!active(s))return 1
    const {feature:f,run}=s
    switch(f.key){
      case 'sewer':return run.y>=tide(s) ? .62 : 1
      case 'slime':return f.sites.some(q=>contains(q,run))||f.marks.some(q=>contains(q,run)) ? .48 : 1
      case 'sand':return 1-f.sink*.58
      case 'sky':return f.boost>s.clock?1.65:1
      default:return 1
    }
  }
  function update(s,dt,now){
    if(!active(s)||s.sleep||!overlay.hidden)return
    const {feature:f,clock:t,room,run,nav}=s
    const {sites,key}=f
    const hurt=()=>{
      if(s.shield>0||t<f.cool)return
      hurtHero(5+s.d.level*.95,now)
      f.cool=t+1.2
    }
    const stun=(q,r,box=false)=>{
      for(const e of room.foes)if(e.h>0&&(box?inBox(e,q,26,18):at(e,q,r))&&nav.clearLine(q,e))
        {e.stun=Math.max(e.stun||0,1.65);if(e.role===3){trials.expose(s,e,1.65);q.spent=true;q.end=t}}
    }
    const add=(q,delay,life,r)=>f.marks.push({...xy(q),start:t,hit:t+delay,end:t+delay+life,r})
    f.marks=f.marks.filter(q=>q.end>t)
    const prev=f.prev||xy(run)
    const dx=run.x-prev.x,dy=run.y-prev.y
    f.prev=xy(run)
    switch(key){
      case 'sewer':
        for(const e of room.foes)if(e.role===0&&e.y>=tide(s))e.slow=Math.max(e.slow||0,.15)
        break
      case 'demon':
        if(room.foes.some(e=>e.role===3&&e.h<=e.max*.5))f.rush=(f.rush||0)+dt*.45
        if(run.y>=tide(s))hurt()
        break
      case 'crypt':
        if(t>=f.next){add(run,1.55,2.4,17);f.next=t+5}
        for(const q of f.marks)if(t>=q.hit&&inBox(run,q,17,17)){
          // Rescue onto the nearest sound edge without crossing any walls.
          if(s.shield>0||t<f.cool)continue
          hurt()
          const ledges=[]
          for(const [a,b] of Object.values(steps)){
            const v=nav.freePosition({x:q.x+a*23,y:q.y+b*23})
            if(!inBox(v,q,17,17)&&nav.clearLine(run,v))ledges.push(v)
          }
          if(ledges.length){
            Object.assign(run,ledges.sort((a,b)=>dist(run,a)-dist(run,b))[0])
            s.aim=null
          }
        }
        break
      case 'fort':
        for(const q of sites)if(!q.lit&&at(q,run,11)){
          q.lit=true;add(q,1.35,.28,30)
        }
        break
      case 'ember':
        if(t>=f.next){
          add(sites[(f.turn||0)%sites.length],1.3,1.2,18)
          f.turn=(f.turn||0)+1;f.next=t+2
        }
        break
      case 'hive':
      case 'petal':
      case 'star':
        for(const [i,q] of sites.entries()){
          if(room.spent&(1<<i)||!at(q,run,14)||!nav.clearLine(q,run))continue
          if(key==='hive'){
            if(s.shield>.85)continue
            s.shield=3;f.guard=t+3;note('Amber guard · 3s')
          }else if(key==='petal'){
            const max=stats()[1],before=p.hp
            if(before>=max)continue
            restore(Math.ceil(max*.08));note('Moon blossom · +'+(p.hp-before)+' HP')
          }else{
            if(room.tag==='B'&&s.signature?.i===15)continue
            const keys=Object.keys(abilityReady).filter(k=>k!=='potion'&&abilityReady[k]>now)
            if(!keys.length)continue
            for(const k of keys)abilityReady[k]-=4000
            note('Borrowed time · Skills −4s')
          }
          burst(s,q,s.d.tint);spend(s,i)
        }
        break
      case 'coast':{
        const q=sites[Math.floor(t/5)%sites.length],r=dist(q,run)
        if(t%5>1.35&&r>2&&r<55&&!channel(s,q,run)&&nav.clearLine(run,q)){
          const pull=Math.min(r,dt*38)
          nav.walkStep(run,(q.x-run.x)*pull/r,(q.y-run.y)*pull/r)
          if(s.aim?.path.length&&!s.aim.foe)s.aim.path=nav.walkRoute(run,s.aim.path.at(-1))
        }
        break
      }
      case 'grove':
        if(room.tag==='B'){
          // Leave one snare behind the moving player. Standing on a root
          // must never pin the boss indefinitely.
          f.rootTrail??=xy(run)
          if(t>=f.next&&dist(f.rootTrail,run)>=24){
            add(f.rootTrail,.55,3.3,14)
            f.rootTrail=xy(run);f.next=t+2.3
          }
        }else if(t>=f.next){add(run,1.45,3.3,14);f.next=t+2.3}
        break
      case 'crystal':
      case 'forge':
      case 'abbey':
      case 'pirate':
        if(room.tag==='B'&&['forge','crystal','pirate'].includes(key))break
        if(t>=f.next){
          const refuge=key==='abbey'
          add(run,refuge?2.5:1.65,key==='pirate'?2.4:.36,refuge?36:20)
          f.next=t+(refuge?8:5.5)
        }
        break
      case 'clock':
        if(t>1.5&&at(run,saw(s),11)&&nav.clearLine(run,saw(s)))hurt()
        break
      case 'ice':
        if(onIce(s)&&!s.aim&&dt>0){
          if(walking){
            const scale=Math.min(95/Math.max(.001,Math.hypot(dx,dy)),1/dt)
            f.glide={x:dx*scale,y:dy*scale}
          }else if(f.glide){
            nav.walkStep(run,f.glide.x*dt,f.glide.y*dt)
            f.glide.x*=Math.exp(-4*dt);f.glide.y*=Math.exp(-4*dt)
          }
        }else f.glide=null
        break
      case 'sky':
        f.wind=(Math.floor(t/4)+room.seed)%2?1:-1
        if(dx*f.wind>0)f.boost=t+.4
        break
      case 'sand':
        f.sink=clamp(f.sink+(walking?-1.85:.46)*dt,0,1)
        break
    }
    for(const q of f.marks){
      if(!q.hit||t<q.hit||q.spent)continue
      switch(key){
        case 'fort':
        case 'forge':{
          const hammer=key==='forge'
          if((hammer?inBox(run,q,26,18):contains(q,run))&&nav.clearLine(run,q))hurt()
          stun(q,q.r,hammer);burst(s,q,'#ffbe46',q.r);q.spent=true
          break
        }
        case 'grove':
        case 'ember':
          if(contains(q,run))hurt()
          if(key==='grove')stun(q,q.r)
          break
        case 'crystal':
          if((Math.abs(run.x-q.x)<=5||Math.abs(run.y-q.y)<=5)&&nav.clearLine(run,q))hurt()
          break
        case 'abbey':
          if(!contains(q,run))hurt()
          q.spent=true;burst(s,q,'#fffabb',q.r)
          break
        case 'pirate':{
          const x=cannonX(q,t,f.wind)
          if(Math.abs(x-run.x)<8&&Math.abs(run.y-q.y)<=16)hurt()
          break
        }
      }
    }
  }
  function cannonX(q,t,dir){return dir>0?16+(t-q.hit)*120:304-(t-q.hit)*120}
  const tips={
    sewer:'High water · Move uphill',crypt:'Cracks! Step away',fort:'Fuse lit · Leave the blast',
    slime:'Sticky slime · Dodge across',ember:'Watch the hot vents',hive:'Honey gives a shield',
    coast:'Fight the current',grove:'Thorns follow your trail',crystal:'Move off both beams',
    abbey:'Stay in the gold circle',petal:'Flowers heal you',clock:'Cross behind the saw',
    ice:'Ice · Steer to brake',sky:'Follow the wind arrows',sand:'Keep moving on sand',
    star:'Stars shorten cooldowns',pirate:'Clear the firing lane',forge:'Leave the hammer mark',
    veil:'Tap a ring to blink',demon:'Lava rising · Move up'
  }
  function hint(s){
    if(!active(s)||s.sleep)return ''
    const {feature:f,clock:t}=s,k=f.key
    if(k==='demon'||k==='sewer'){
      if(tide(s)<201)return tips[k]
    }else if(k==='hive'&&t<f.guard)return 'Amber guard · '+Math.ceil(f.guard-t)+'s'
    else if(k==='veil'&&t<f.cool)return 'Gates recharge · '+Math.ceil(f.cool-t)+'s'
    else if(k==='slime'&&speed(s)<1||k==='sand'&&f.sink>.55||k==='ice'&&onIce(s))return tips[k]
    else if(f.marks.some(q=>q.hit>t))return tips[k]
    if(t<2.4&&!s.spellTime&&s.recentTime<=0)return guidebook[k][0]
    return ''
  }

  // Pixel primitives in the same 320 × 224 space as combat. The floor clip
  // keeps effects off walls, pits and the water outside raised platforms.
  const ink='#221834',cream='#fff7c8',gold='#ffbf40',hot='#ff593a',blue='#73f9ff'
  function rect(x,y,w,h,c){
    ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  function disk(x,y,r,c){
    for(let i=-r;i<=r;i++){
      const v=Math.floor(Math.sqrt(r*r-i*i))
      rect(x-v,y+i,2*v+1,1,c)
    }
  }
  function diamond(x,y,r,c){
    for(let i=-r;i<=r;i++)rect(x-r+Math.abs(i),y+i,2*(r-Math.abs(i))+1,1,c)
  }
  function ring(x,y,r,c,spin=0,n=30){
    for(let i=0;i<n;i++){
      const a=spin+i*TAU/n
      rect(x+Math.cos(a)*r-1,y+Math.sin(a)*r-1,2,2,c)
    }
  }
  function rim(x,y,w,h,c){
    rect(x-w,y-h,2*w,1,c);rect(x-w,y+h,2*w,1,c)
    rect(x-w,y-h,1,2*h,c);rect(x+w,y-h,1,2*h,c)
  }
  function flood(s){
    const t=s.clock,fire=s.feature.key==='demon',openSea=!fire&&s.room.platform
    const left=openSea?0:16,right=320-left,bottom=openSea?224:208
    // Carry the last ripples beyond the open-water frame as the tide drains.
    const level=tide(s),y=openSea&&level>202?202+Math.round((level-202)*3):level
    const glowColor=fire?'#ffb72d':'#a7ffef',mid=fire?'#ff6024':'#43d4d7'
    if(y>=bottom+2)return
    rect(left,y,right-left,Math.max(0,bottom-y),fire?'#ca291ad9':'#087cbcb8')
    for(let x=left;x<right;x+=4){
      const a=Math.sin(t*4+x*.1),v=y+Math.round(a*2)
      rect(x,v,4,5,mid);rect(x,v,4,1,glowColor)
      if(a>.6)rect(x,v-1,3,1,cream)
    }
    for(let j=0;j<66;j++){
      const x=left+2+(j*41+Math.floor(t*12))%(right-left-8),v=y+6+(j*67)%105
      if(v>bottom-3)continue
      rect(x,v,5+j%7,2,mid);rect(x+1,v,3,1,glowColor)
      if(fire&&j%3===0)rect(x,v-((t*10+j)%13),2,2,gold)
    }
  }
  function pool(q,t,ice){
    const r=ice?26:q.r,x=q.x,y=q.y
    disk(x,y,r,ice?'#57beff9e':'#086ac9b8')
    ring(x,y,r,ice?'#cfffff':'#49e7ff',0,r*2)
    if(ice){
      for(let i=0;i<5;i++)for(let j=0;j<7;j++){
        rect(x-15+i*6+j,y+((i*11)%24)-j-9,3,1,'#e8ffffb8')
      }
    }else{
      for(let j=0;j<4;j++){
        const u=x+(j*11)%19-9,v=y+8-(t*9+j*4)%14
        disk(u,v,3,'#1da0ed');disk(u,v,2,blue);rect(u-1,v-2,2,1,cream)
      }
    }
  }
  function blessing(q,k,t){
    const x=q.x,y=q.y-5+Math.round(Math.sin(t*3+x)*2)
    const c=k==='petal'?'#ff7dbe':k==='hive'?gold:'#b6b9ff'
    glow(x,y,20,c+'b0');ellipse(x,q.y+3,8,3,ink+'88')
    ring(x,q.y,13,c,t,9)
    if(k==='hive'){
      for(let j=-7;j<=7;j++){
        const w=Math.min(7,13-Math.abs(j)*1.5)|0
        rect(x-w,y+j,2*w+1,1,ink)
        if(w>2)rect(x-w+2,y+j,2*w-3,1,j<-2?cream:gold)
      }
      diamond(x,y,4,'#ce6123');diamond(x,y-1,2,'#ffde62')
    }else if(k==='petal'){
      for(let j=0;j<5;j++){
        const a=j*TAU/5+t*.4,u=x+Math.cos(a)*5,v=y+Math.sin(a)*5
        disk(u,v,4,'#822057');disk(u,v,3,c);rect(u-1,v-2,3,2,'#ffe5fa')
      }
      disk(x,y,3,gold);disk(x,y-1,1,cream)
    }else{
      diamond(x,y,9,ink);diamond(x,y,7,'#7870f9');diamond(x,y,5,c)
      rect(x-1,y-8,2,17,cream);rect(x-6,y-1,13,2,cream)
    }
  }
  function drawSaw(s){
    const [a,b]=s.feature.track,{x,y}=saw(s)
    const dx=b.x-a.x,dy=b.y-a.y
    rect(a.x-3,a.y-3,dx+7,dy+7,ink);rect(a.x-1,a.y-1,dx+3,dy+3,'#a47a55')
    for(let i=0;i<10;i++){
      const t=s.clock*5+i*TAU/10,u=x+Math.cos(t)*9,v=y+Math.sin(t)*9
      diamond(u,v,4,ink);diamond(u,v,3,'#e4f8ff')
    }
    disk(x,y,9,ink);disk(x,y,8,'#92afcc');disk(x,y,6,'#544e6a')
    disk(x,y,4,gold);disk(x-1,y-1,2,cream)
  }
  function drawMark(q,s){
    const {x,y,r}=q,k=s.feature.key,t=s.clock
    const firing=t>=q.hit,progress=clamp((t-q.start)/(q.hit-q.start),0,1)
    const accent=firing?cream:progress>.7?hot:gold
    if(k==='crypt'){
      rect(x-r,y-r,2*r,2*r,firing?'#100f21':'#42233e93')
      rim(x,y,r,r,accent)
      if(firing){
        rect(x-r+1,y-r+1,2*r-1,4,'#645570')
        rect(x-r+1,y-r+5,2*r-1,3,'#322740')
      }else for(let j=0;j<6;j++)for(let i=0;i<17*progress;i++){
        const a=j*TAU/6+i%3*.12
        rect(x+i*Math.cos(a),y+i*Math.sin(a),2,2,ink)
      }
    }else if(k==='crystal'){
      for(const [dx,dy] of Object.values(steps)){
        for(let i=0;i<=320;i+=3){
          const p={x:x+dx*i,y:y+dy*i}
          if(p.x<16||p.x>304||p.y<44||p.y>208||!s.nav.clearLine(q,p))break
          rect(p.x-5,p.y-5,11,11,firing?'#984aff':'#d670ff38')
          rect(p.x-1,p.y-1,3,3,firing?cream:'#e9bbff')
        }
      }
      diamond(x,y,9,ink);diamond(x,y,7,'#ac68fc');diamond(x,y-2,4,cream)
    }else if(k==='pirate'){
      rect(16,y-16,288,32,'#dd363646')
      for(const v of [-16,16])rect(16,y+v,288,1,accent)
      if(!firing)for(let j=0;j<8;j++)for(let v=-4;v<=4;v++)
        rect(23+j*36+s.feature.wind*(progress*20-Math.abs(v)),y+v,2,1,gold)
      else{
        const u=cannonX(q,t,s.feature.wind)
        for(const v of [-10,0,10]){
          rect(u-12*s.feature.wind,y+v-2,12*s.feature.wind,4,hot)
          disk(u,y+v,6,ink);disk(u,y+v,4,'#635470');rect(u-2,y+v-3,3,2,cream)
        }
      }
    }else if(k==='forge'){
      rect(x-26,y-18,52,36,firing?'#ffb22ecc':'#f7533380')
      rim(x,y,26,18,accent);rim(x,y,26*progress,18*progress,gold)
      const v=y-32+progress*32
      rect(x-3,v-16,7,16,ink);rect(x-1,v-16,3,16,'#d68c56')
      rect(x-14,v-6,28,14,ink);rect(x-12,v-4,24,10,'#835363')
      rect(x-12,v-4,24,2,gold);diamond(x,v,4,hot);diamond(x,v,2,cream)
    }else if(k==='abbey'){
      rect(16,44,288,164,firing?'#ffddb081':'#1b16594c')
      disk(x,y,r,'#ffc84865');ring(x,y,r,cream,t,64);ring(x,y,r-4,gold,-t,40)
      ring(x,y,Math.max(5,(1-progress)*r),cream,t,18)
      const u=x+Math.sin(t*8)*2,v=y-26
      disk(u,v,7,ink);rect(u-8,v,17,7,ink);disk(u,v+7,3,ink)
      disk(u,v,5,gold);rect(u-6,v,13,5,gold);rect(u-7,v+4,15,2,cream)
      rect(u-3,v-2,2,5,cream);rect(u-1,v+7,3,2,gold)
    }else{
      disk(x,y,r,firing?'#ff56216f':'#4416385e')
      ring(x,y,r,accent,t,36)
      if(!firing)ring(x,y,progress*r,cream,-t,24)
      if(k==='grove'){
        for(let i=0;i<7;i++){
          const u=x+Math.sin(i*7)*10,v=y+Math.cos(i*7)*9
          diamond(u,v,4,'#21472b');diamond(u,v-2,3,'#adc84b')
          if(firing)rect(u-1,v-8,2,6,'#ffede2')
        }
      }else if(k==='ember'&&firing){
        for(let j=0;j<9;j++){
          const a=(t*24+j*3)%20
          disk(x+Math.sin(j*7)*9,y-a,Math.round(5-a/6),a>9?'#fffad5c0':gold)
        }
      }else if(k==='fort'){
        disk(x,y,7,ink);disk(x-1,y-2,4,'#63566c');rect(x+1,y-10,2,5,'#d2863e')
        sparkle(x+3,y-10,4+Math.sin(t*12),cream)
      }
    }
  }
  function paint(s){
    if(!active(s))return
    const {feature:f,clock:t,run}=s,k=f.key
    ctx.save();ctx.clip(f.terrain)
    if(k==='sewer'||k==='demon')flood(s)
    if(k==='clock')drawSaw(s)
    if(k==='sand'&&f.sink>.05){
      disk(run.x,run.y,18,'#a0432185')
      for(let i=0;i<3;i++)ring(run.x,run.y,18-(i*6+t*9)%18,'#ffdd88',t,16)
    }
    if(k==='sky'){
      for(let i=0;i<16;i++){
        const x=160+f.wind*((i*53+t*42)%280-140),y=57+(i*29)%136
        for(const [size,c] of [[3,'#48508e'],[1,'#faffff']]){
          for(let v=-4;v<=4;v++)rect(x-Math.abs(v)*f.wind,y+v-(size>>1),2,size,c)
          rect(x-f.wind*12,y-(size>>1),f.wind*12,size,c)
        }
      }
    }
    for(const [i,q] of f.sites.entries()){
      const {x,y}=q
      if(k==='slime'||k==='ice')pool(q,t,k==='ice')
      if(k==='fort'&&!q.lit||k==='ember'){
        rect(x-10,y-8,21,17,ink);rect(x-9,y-7,19,15,'#ae623b')
        rim(x,y,8,6,gold)
        if(k==='ember')for(let j=-5;j<6;j+=3)rect(x+j,y-4,2,9,ink)
        else {diamond(x,y,5,ink);rect(x-1,y-3,2,4,gold);rect(x-1,y+2,2,2,gold)}
      }
      if(['petal','hive','star'].includes(k)&&!(s.room.spent&(1<<i))){
        ctx.save()
        if(k==='star'&&s.signature?.i===15)ctx.globalAlpha=.35
        blessing(q,k,t);ctx.restore()
      }
      if(k==='coast'&&i===Math.floor(t/5)%f.sites.length){
        disk(x,y,54,'#11629566')
        for(let j=0;j<65;j++){
          const a=j*.22-t*4
          const p={x:x+Math.cos(a)*j*.78,y:y+Math.sin(a)*j*.78}
          if(!channel(s,q,p))rect(p.x,p.y,4,2,j%3?blue:'#358fdd')
        }
        if(s.room.tag==='B'){
          ctx.save();ctx.translate(x,y);ctx.rotate(channelAngle(q))
          for(const r of [17,29,41])for(let j=-5;j<=5;j++)rect(r-Math.abs(j),j,3,2,cream)
          ctx.restore()
        }
        disk(x,y,6,'#194079')
      }
      if(k==='veil'){
        const lit=t>=f.cool
        disk(x,y,16,ink);ring(x,y,15,lit?'#ffaeff':'#726077',t,30)
        ring(x,y,10,lit?'#b654fa':'#503a64',-t,17)
        if(lit)diamond(x,y,5+Math.round(Math.sin(5*t)*2),'#ffedff')
      }
    }
    for(const q of f.marks){
      if(k==='slime')pool(q,t,false)
      else drawMark(q,s)
    }
    ctx.restore()
    if(f.guard>t&&s.shield>0)ring(run.x,run.y-11,17,gold,t,18)
  }
  function danger(s,o,after){
    const f=s.feature,t=s.clock+after
    if(!f)return false
    if(f.key==='demon')return o.y>=tide(s,after)-2
    if(f.key==='clock')return t>1.5&&at(o,saw(s,after),16)
    for(const q of f.marks){
      if(!q.hit||q.spent||q.hit>t||q.end<t)continue
      if(f.key==='crypt'?inBox(o,q,19,19):at(o,q,q.r+2))return true
    }
    return false
  }
  return {guide,setup,portal,blink,update,speed,fall,hint,paint,danger}
})()
