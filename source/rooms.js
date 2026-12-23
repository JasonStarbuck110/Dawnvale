// Room footprints are generated once per run. Drawing, navigation and drops
// all use the same rectangles, including when a run is loaded from a save.
const braziers=[{x:70,y:120},{x:250,y:120}]
function sealedHall(r){return r.tag==='A'&&r.lights!==3}
function roomBoxes(room){
  // Missing floor blocks feet but leaves a clear shot. Old untyped blocks stay solid.
  return room.blocks.map(b=>({
    x0:b.x-5,y0:b.y-2,x1:b.x+b.w+5,y1:b.y+b.h+4,
    gap:b.type==='pool'||b.type==='pit'||b.type==='void'
  }))
}
// Close a few redundant connections on each visit. Never disconnect a room,
// remove a trap crossing or require crossing the locked boss room for a sigil.
function varyPassages(rooms,rand){
  const edges=[]
  for(const r of rooms)for(const dir of ['E','N']){
    const other=rooms[r.exits[dir]]
    if(other&&![other.tag,r.tag].some(t=>'BXS'.includes(t)))edges.push([r,dir,other])
  }
  let budget=Math.ceil(rooms.length/12)
  while(edges.length&&budget){
    const [r,dir,other]=edges.splice(Math.floor(rand()*edges.length),1)[0]
    const reverse=opposite[dir]
    delete r.exits[dir];delete other.exits[reverse]
    const seen=new Set([r.index])
    for(const i of seen)for(const j of Object.values(rooms[i].exits)){
      if(rooms[j].tag!=='B')seen.add(j)
    }
    if(seen.size===rooms.length-1)budget--
    else {r.exits[dir]=other.index;other.exits[reverse]=r.index}
  }
}

// A union of walkable rectangles defines a raised floor. Turn the gaps into
// solid rectangles for the same pathfinder used by monsters and dropped loot.
function raisedFloor(room,pads,surface){
  room.platform={pads,surface}
  const rows=[...new Set([44,208,...pads.flatMap(([x,y,w,h])=>[y,y+h])])].sort((a,b)=>a-b)
  const sorted=pads.slice().sort((a,b)=>a[0]-b[0])
  for(let i=1;i<rows.length;i++){
    const y=rows[i-1],h=rows[i]-y
    const gap=(x,w)=>{
      if(w<=0)return
      const prev=room.blocks.find(b=>b.x===x&&b.w===w&&b.y+b.h===y)
      if(prev)prev.h+=h
      else room.blocks.push({type:'void',x,y,w,h})
    }
    let edge=16
    for(const [x,v,w,t] of sorted){
      if(y<v||y>=v+t)continue
      gap(edge,x-edge)
      edge=Math.max(edge,x+w)
    }
    gap(edge,304-edge)
  }
}
function buildIsland(room,d){
  const dirs=roomDirections(room),pads=[]
  const pad=(x,y,w,h)=>pads.push([x,y,w,h])
  const arm=(dir,r)=>{
    if(dir==='N')pad(160-r,44,2*r,76)
    if(dir==='S')pad(160-r,120,2*r,88)
    if(dir==='W')pad(16,120-r,144,2*r)
    if(dir==='E')pad(160,120-r,144,2*r)
  }
  const style=room.layout
  if(style==='switchback'){
    // Offset the middle span. Both door landings stay level with the stairs.
    const y=room.seed%2?54:148
    pad(16,98,74,44);pad(230,98,74,44)
    for(const x of [48,230])pad(x,Math.min(y,98),42,Math.abs(y-98)+44)
    pad(48,y,224,44)
  }else if(style==='terrace'){
    for(const dir of dirs)arm(dir,23)
    pad(82,86,156,74);pad(108,68,104,108);pad(132,58,56,128)
  }else if(style==='cavern'){
    for(const dir of dirs)arm(dir,23)
    pad(56,86,208,76);pad(76,68,168,110);pad(102,54,116,140)
    if(room.seed%2)pad(34,68,66,68)
    else pad(216,114,70,70)
  }else if(style==='viaduct'){
    for(const dir of dirs)arm(dir,20)
    pad(112,88,96,64);pad(126,76,68,88)
    if(dirs.includes('E'))pad(254,88,50,64)
    if(dirs.includes('W'))pad(16,88,50,64)
  }else{
    for(const dir of dirs)arm(dir,24)
    pad(136,96,48,48)
    if(room.tag==='S')pad(122,144,76,52)
  }
  const water=['sewer','slime','coast','abbey','pirate'].includes(d.theme)
  raisedFloor(room,pads,water?'water':['ember','forge','demon'].includes(d.theme)?'lava':'abyss')
}

function furnishRooms(d,rooms,rand){
  // Draw without replacement, so even short runs have different encounters.
  const styles=['canals','barricade','bridges','gallery','pillars','passage','pit','cloister']
  const draw=[]
  const nextStyle=()=>{
    if(!draw.length)draw.push(...styles)
    return draw.splice(Math.floor(rand()*draw.length),1)[0]
  }
  const first=['viaduct','rift',['crypt','sand','star'].includes(d.theme)?'tombs':'cavern']
  let vault=0
  for(const room of rooms){
    const {exits,tag,blocks}=room
    const block=(type,x,y,w,h)=>blocks.push({type,x,y,w,h})
    const post=(x,y)=>block('post',x-11,y-8,22,16)
    if(tag==='B')continue
    if(tag==='S'){
      room.layout=d.id===0?'sluice':'entry'
      if(['sky','ice','slime','veil','demon','coast','ember'].includes(d.theme))room.layout='terrace'
      if(room.layout==='entry'){
        if(d.id%3===1){
          for(const x of [16,228])for(const y of [44,154])block('wall',x,y,76,54)
        }else if(d.id%3===2){
          for(const x of [54,224])block('pool',x,66,42,30)
          post(76,165);post(244,165)
        }else {post(74,88);post(246,88)}
      }
    }else if(tag==='A'){
      room.layout='seal';room.lights=0
      for(const x of [70,250])for(const y of [78,162])post(x,y)
    }else if(tag==='H'||tag==='T'){
      room.layout=tag==='T'?'treasury':'spring'
      if(tag==='T'&&vault++%2===1)room.layout='terrace'
      else for(const x of [21,243])for(const y of [47,161])block(tag==='T'?'wall':'pool',x,y,56,42)
    }else{
      const dirs=Object.keys(exits)
      const turn=dirs.length===2&&(exits.W!=null||exits.E!=null)&&(exits.N!=null||exits.S!=null)
      if(tag==='X')room.layout='spikes'
      else if(d.id===0){
        if(room.gy===4)room.layout=turn?'sluice':'switchback'
        else if(room.gy===3)room.layout='viaduct'
        else if(room.gy===2)room.layout='canals'
        else room.layout=tag==='R'?'pit':exits.S!=null?'bridges':'cavern'
      }else if(tag==='R')room.layout=['pit','rift','cloister'][(d.id+room.index)%3]
      else{
        if(first.length)room.layout=first.splice(Math.floor(rand()*first.length),1)[0]
        else if(turn&&rand()<.5)room.layout='sluice'
        else if(dirs.length===2&&exits.E!=null&&exits.W!=null)room.layout='switchback'
        else room.layout=nextStyle()
      }
    }
    const arch=room.layout
    if(['sluice','switchback','viaduct','cavern','terrace'].includes(arch)){
      buildIsland(room,d)
    }else if(arch==='rift'){
      // Stepped rim with two separate paths around a deep chasm.
      block('pit',84,100,152,44)
      block('pit',102,88,116,12);block('pit',102,144,116,12)
      block('pit',120,78,80,10);block('pit',120,156,80,10)
      post(55,74);post(265,172)
    }else if(arch==='canals'){
      for(const x of [86,205]){
        const y=x===86?85:151
        block('pool',x,44,29,y-44)
        block('pool',x,y+40,29,208-y-40)
      }
    }else if(arch==='cloister'){
      for(const x of [83,191])for(const y of [64,142])block('pit',x,y,46,42)
    }else if(arch==='tombs'){
      for(const x of [64,116,186,238])for(const y of [64,144])block('tomb',x,y,18,34)
    }else if(arch==='spikes'){
      for(const x of [16,199])for(const y of [44,152])block('wall',x,y,105,56)
      if(exits.W==null)block('wall',16,100,105,52)
      if(exits.E==null)block('wall',199,100,105,52)
      if(exits.N==null)block('wall',121,44,78,56)
      if(exits.S==null)block('wall',121,152,78,56)
      room.traps=Object.keys(exits).map(dir=>{
        const [dx,dy]=steps[dir]
        return {x:160+dx*78,y:120+dy*43,w:dx?22:72,h:dy?18:48,phase:dx?0:1.8}
      })
    }else if(arch==='passage'||arch==='bridges'){
      // Build around the actual doors. Omitted arms close all the way to
      // the central intersection, so a two-door bend has no dead stubs.
      const surface=arch==='bridges'?'pit':d.id===0?'pool':'wall'
      const width=arch==='bridges'?24:33
      const l=160-width,r=160+width,top=120-width,bot=120+width
      if(exits.W==null)block(surface,16,44,l-16,164)
      if(exits.E==null)block(surface,r,44,304-r,164)
      const x=exits.W==null?l:16,end=exits.E==null?r:304
      for(const [dir,y,h] of [['N',44,top-44],['S',bot,208-bot]]){
        if(exits[dir]==null)block(surface,x,y,end-x,h)
        else{
          if(x<l)block(surface,x,y,l-x,h)
          if(r<end)block(surface,r,y,end-r,h)
        }
      }
    }else if(arch==='pit'){
      block('pit',108,87,104,68)
      for(const x of [68,252])for(const y of [73,169])post(x,y)
    }else if(arch==='gallery'){
      for(const x of [16,230]){
        block('wall',x,44,74,48);block('wall',x,151,74,57)
      }
      for(const x of [125,195])for(const y of [84,160])post(x,y)
    }else if(arch==='barricade'){
      block('wall',88,44,28,94);block('wall',204,106,28,102)
      post(64,174);post(256,70)
    }else if(arch==='pillars'){
      for(const x of [75,127,193,245])for(const y of [85,158])post(x,y)
    }
    if(['T','H','A','X'].includes(tag))continue
    const roles=tag==='R'?[2,rand()<.55?0:1]:[0,1]
    if(tag==='b'&&rand()<.16)roles[0]=2
    if(tag==='b'&&rand()<.5||tag==='R'&&d.level>=5)roles.push(rand()<.5?1:0)
    if(tag==='S'&&d.id===0)roles[1]=0
    const spots=[]
    for(let y=72;y<=174;y+=12)for(let x=48;x<=272;x+=14){
      if(tag==='S'&&y>132)continue
      if(roomDirections(room).some(dir=>dist({x,y},doorSpots[dir])<44))continue
      if(blocks.every(b=>x<b.x-12||x>b.x+b.w+12||y<b.y-10||y>b.y+b.h+12))spots.push({x,y})
    }
    for(const role of roles){
      const score=o=>Math.min(58,...room.foes.map(e=>dist(e,o)))+rand()*9
      let best=-1,spot
      for(const point of spots){
        const value=score(point)
        if(value>best){best=value;spot=point}
      }
      room.foes.push(newFoe(d,role,spot.x,spot.y))
    }
  }
}
function lightBrazier(i){
  const r=delve.room
  if(!sealedHall(r)||!braziers[i]||dist(delve.run,braziers[i])>28)return
  r.lights|=1<<i
  save()
  note(sealedHall(r)?'One flame remains':'The seal opens')
}
function drawBraziers(now){
  if(delve.room.tag!=='A')return
  for(const [i,{x,y}] of braziers.entries()){
    const lit=delve.room.lights&(1<<i)
    ellipse(x,y,12,4,'#12112688')
    for(const [w,h,v,c] of [[16,5,5,'#302039'],[10,11,14,'#463c54'],[6,10,13,'#9b8181'],[16,6,18,'#2e1d30'],[20,3,20,'#efa74e'],[18,1,20,'#fff299']]){
      ctx.fillStyle=c;ctx.fillRect(x-w/2,y-v,w,h)
    }
    if(lit){
      glow(x,y-23,19,'#ffb033a0')
      for(let j=0;j<9;j++){
        const w=4-Math.floor(j/2),u=Math.round(Math.sin(now/94+j*.6)*j*.24)
        ctx.fillStyle=j<4?'#fff6a4':'#ff782d';ctx.fillRect(x+u-w,y-21-j,2*w+1,1)
      }
    }else sparkle(x,y-26,4+Math.sin(now/230),'#fff39d')
  }
}

// Theme colors come from the dungeon's own masonry and water palette.
function paintRoomLayout(g,d,room,colors){
  if(!room.layout)return
  const [ink,dark,wall,lit,joint,base,top,deep,bright,glint]=colors
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const random=randomStream(room.seed+818)
  const arch=room.layout
  g.save()
  g.beginPath();g.rect(16,44,288,164);g.clip()
  if(arch==='rift'||arch==='cloister'||arch==='tombs'||arch==='spikes'){
    // Large flagstones, patterned tile or riveted iron suit different rooms.
    const metal=arch==='spikes',mosaic=arch==='cloister'
    const w=mosaic?12:metal?24:32,h=mosaic?12:metal?24:16
    for(let y=44;y<208;y+=h)for(let x=16;x<304;x+=w){
      rect(x,y,w,h,joint)
      rect(x+1,y+1,w-1,h-1,base)
      if(random()<.36)rect(x+1,y+1,w-1,h-1,joint+'50')
      rect(x+1,y+1,w-1,1,top);rect(x+1,y+2,1,h-2,top+'9f')
      if(metal){
        rect(x+2,y+2,w-4,h-4,dark+'4a')
        for(const i of [3,20])for(const j of [3,20])rect(x+i,y+j,1,1,ink)
      }else if(mosaic){
        for(let j=-4;j<=4;j++){
          const n=4-Math.abs(j)
          rect(x+6-n,y+6+j,1+n*2,1,((x+y)/12)%2?top+'8f':joint+'8f')
        }
      }else if(random()<.55){
        const u=x+6+Math.floor(random()*18)
        rect(u,y+1,1,3,joint);rect(u-2,y+4,3,1,joint)
        rect(u-2,y+5,1,2,joint);rect(u-1,y+5,1,2,top)
      }
    }
    if(arch==='tombs'){
      rect(142,44,36,164,dark);rect(144,44,32,164,deep)
      for(const x of [146,173])rect(x,44,1,164,lit)
      for(let y=52;y<208;y+=24)for(let j=-8;j<=8;j++){
        const a=8-Math.abs(j)
        rect(160-a,y+j,1,1,bright);rect(160+a,y+j,1,1,bright)
      }
    }
    if(arch==='rift'){
      // Extrude the whole stepped outline together, leaving one continuous pit.
      const gaps=room.blocks.filter(b=>b.type==='pit')
      for(const [dy,size,c] of [[0,3,wall],[0,2,lit],[0,1,ink],[0,0,dark],[4,0,wall],[6,0,dark],[10,0,ink],[14,0,'#0f0d23']]){
        for(const b of gaps){
          const left=b.x-size,right=b.x+b.w+size
          const bottom=b.y+b.h+size
          rect(left,b.y-size+dy,right-left,Math.max(0,bottom-(b.y-size+dy)),c)
        }
      }
      for(const b of gaps){
        const bottom=b.y+b.h
        if(b.y>120)rect(b.x,b.y,b.w,b.h,'#0f0d23')
        for(let x=b.x+4;x<b.x+b.w;x+=9){
          const topEdge=Math.min(...gaps.filter(p=>x>=p.x&&x<p.x+p.w).map(p=>p.y))
          if(b.y===topEdge){
            rect(x,b.y,1,6,ink)
            rect(x+3,b.y+6,1,5,ink)
          }
          if(b.h>20||b.y>120)rect(x,bottom-5,2,1,bright+'aa')
        }
      }
    }
  }else if(arch==='canals'){
    // Stagger the two crossings, with nailed sleepers spanning the current.
    for(const [x,y] of [[86,85],[205,151]]){
      for(let j=0;j<40;j+=8){
        rect(x-5,y+j,39,8,'#412532');rect(x-4,y+j+1,37,6,'#b77143')
        rect(x-4,y+j+1,37,1,'#ffbd6b')
        rect(x+5+Math.floor(random()*6),y+j+4,10,1,'#884538')
        for(const u of [x-2,x+28])rect(u,y+j+3,2,2,ink)
      }
    }
  }else if(arch==='spring'){
    for(let j=-32;j<=32;j++){
      const w=Math.round(43*Math.sqrt(1-(j/32)**2))
      rect(160-w,123+j,w*2+1,1,joint)
      if(w>3)rect(163-w,123+j,w*2-5,1,glint)
      if(w>6)rect(166-w,123+j,w*2-11,1,top)
    }
  }
  if(arch==='bridges'){
    // Plank seams, alternating grain, iron straps and rivets.
    for(let y=44;y<208;y+=9){
      rect(16,y,288,9,'#462c30')
      rect(16,y,288,8,random()<.45?'#ac6743':'#b8784b')
      rect(16,y,288,1,'#edb86c')
      for(let x=21;x<300;x+=17)rect(x,y+3+Math.floor(random()*4),4+Math.floor(random()*10),1,'#8d4e39')
    }
    for(const x of [139,178]){
      rect(x,44,3,164,ink);rect(x,44,1,164,'#a7aaa2')
      for(let y=48;y<205;y+=9)rect(x+1,y,1,1,'#fff3ae')
    }
  }else if(arch==='seal'||arch==='gallery'||arch==='pit'){
    for(let i=0;i<18;i++)for(let j=0;j<11;j++){
      const x=16+i*16,y=44+j*16
      rect(x,y,16,16,joint);rect(x+1,y+1,15,15,(i+j)%2?base:top)
      rect(x+1,y+1,15,1,lit+'a0')
      rect(x,y,2,2,dark)
    }
    if(arch==='seal'){
      for(let x=70;x<=250;x+=5)rect(x,119,3,2,ink)
      for(let i=-16;i<=16;i++){
        const a=Math.abs(i)
        rect(144+a,120+i,33-2*a,ink)
        if(a<13)rect(148+a,120+i,25-2*a,bright)
        if(a<10)rect(151+a,120+i,19-2*a,deep)
      }
    }
  }else if(arch==='passage'){
    for(const [x,y,w,h] of [[16,94,288,2],[16,143,288,2],[133,44,2,164],[186,44,2,164]])rect(x,y,w,h,joint)
    for(let y=52;y<201;y+=16)for(let x=23;x<300;x+=16){
      rect(x,y,3,2,dark+'99');rect(x,y,2,1,lit)
    }
  }
  for(const b of room.blocks){
    const {x,y,w,h,type}=b
    if(type==='post'||!type||arch==='rift'&&type==='pit')continue
    g.save()
    g.beginPath();g.rect(x,y,w,h);g.clip()
    rect(x,y,w,h,ink)
    if(type==='tomb'){
      rect(x+1,y+1,w-2,h-4,wall);rect(x+1,y+1,w-2,2,lit)
      rect(x+3,y+4,w-6,h-10,dark);rect(x+4,y+5,w-8,h-12,top)
      rect(x+8,y+9,2,14,wall);rect(x+5,y+12,8,2,wall)
      rect(x+5,y+11,8,1,lit);rect(x+8,y+8,2,3,lit)
      for(const j of [3,h-7])for(const i of [2,w-4])rect(x+i,y+j,2,2,'#ffcd73')
    }else if(type==='wall'){
      for(let j=0;j<h;j+=9)for(let i=(j%2?-10:0);i<w;i+=20){
        rect(x+i+1,y+j+1,19,8,j<h-16?dark:wall)
        rect(x+i+1,y+j+1,19,1,j<h-16?wall:lit)
        if(random()<.42)rect(x+i+5,y+j+4,4,1,ink+'60')
      }
      rect(x,y,w,h-16,ink+'75')
      rect(x,y+h-17,w,3,ink);rect(x,y+h-16,w,1,lit)
      for(let i=0;i<w;i+=24)rect(x+i,y+h-18,2,5,wall)
      rect(x,y+h-3,w,3,ink)
    }else{
      const pool=type==='pool'||['ember','forge'].includes(d.theme)
      if(arch==='canals'){
        rect(x+2,y,w-4,h,deep)
        for(let j=3;j<h-2;j+=5){
          const u=x+4+Math.floor(random()*(w-16))
          rect(u,y+j,8,1,bright);rect(u+3,y+j-1,2,1,glint)
        }
        for(const i of [x,x+w-2])rect(i,y,2,h,wall)
        g.restore()
        continue
      }
      rect(x+2,y+2,w-4,h-4,pool?deep:'#100f21')
      for(let j=0;j<3;j++)for(let i=j%2?-5:0;i<w;i+=13){
        rect(x+i,y+2+j*5,12,4,[wall,dark,ink][j])
        rect(x+i,y+2+j*5,12,1,[lit,wall,dark][j])
      }
      rect(x,y,w,2,dark);rect(x,y,w,1,lit)
      rect(x,y+h-3,w,3,ink);rect(x,y+h-2,w,2,wall)
      for(let i=0;i<w*h/108;i++){
        const u=x+3+Math.floor(random()*(w-9)),v=y+16+Math.floor(random()*(h-20))
        if(pool){
          rect(u,v,5,1,bright+'c4')
          if(i%4===0)rect(u+2,v-1,2,1,glint)
        }else if(i%3===0)rect(u,v,1,1,bright+'80')
      }
      for(let i=4;i<w;i+=19){
        const len=4+Math.round(random()*10)
        rect(x+i,y+5,2,len,pool?bright:dark)
        rect(x+i,y+4,1,len,pool?glint:wall)
      }
    }
    g.restore()
  }
  if(arch==='spikes')drawSpikeLane(g,room.traps,0)
  g.restore()
}

// The local room clock stops in menus. Brass slots flash before the blades rise.
function spikePhase(trap,clock){return (clock+trap.phase)%3.6}
function tickSpikeLane(){
  const {room,run,d}=delve
  for(const trap of room.traps){
    if(delve.shield>0||spikePhase(trap,delve.clock)<2.65)continue
    if(Math.abs(run.x-trap.x)<trap.w/2&&Math.abs(run.y-trap.y)<trap.h/2){
      hurtHero(6+d.level,performance.now())
      delve.shield=Math.max(delve.shield,1)
    }
  }
}
function drawSpikeLane(g,traps,clock){
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  for(const trap of traps){
    const {x,y,w,h}=trap,t=spikePhase(trap,clock)
    const active=t>=2.65,blink=t>1.8&&Math.floor(t*9)%2
    const col=active||blink?'#ff563f':t>1.8?'#ffcd53':'#62dbba'
    const a=x-w/2,b=y-h/2
    r(a-2,b-2,w+4,h+4,'#24172e');r(a-1,b-1,w+2,h+2,'#a9784b');r(a,b,w,h,'#494052')
    for(const u of [a-1,a+w-1])for(const v of [b-1,b+h-1])r(u,v,2,2,col)
    for(let j=b+5;j<b+h;j+=9)for(let i=a+6;i<a+w;i+=10){
      r(i-4,j-2,8,4,'#221b32');r(i-3,j+2,6,1,'#99868a')
      r(i-2,j-1,4,1,col)
      if(active)for(let v=0;v<13;v++){
        const k=3-(v>>2)
        r(i-k,j-v,2*k+1,1,'#231d35')
        if(k)r(i-k+1,j-v,k,1,'#f6fcff')
        if(k>1)r(i+1,j-v,k-1,1,'#82bacc')
      }
    }
  }
}
