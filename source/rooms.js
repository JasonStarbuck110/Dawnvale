// Room footprints are generated once per run. Drawing, navigation and drops
// all use the same rectangles, including when a run is loaded from a save.
const braziers=[{x:70,y:120},{x:250,y:120}]
function sealedHall(r){return r.tag==='A'&&r.lights!==3}
function roomBoxes(room){
  return room.blocks.map(b=>({x0:b.x-5,y0:b.y-2,x1:b.x+b.w+5,y1:b.y+b.h+4}))
}
function furnishRooms(d,rooms,rand){
  let n=0
  const styles=['passage','pit','gallery','bridges','barricade','pillars']
  for(const room of rooms){
    const {exits,tag,blocks}=room
    const block=(type,x,y,w,h)=>blocks.push({type,x,y,w,h})
    const post=(x,y)=>block('post',x-11,y-8,22,16)
    if(tag==='B')continue
    if(tag==='S'){
      room.layout='entry'
      if(d.id!==0){post(74,88);post(246,88)}
    }else if(tag==='A'){
      room.layout='seal';room.lights=0
      for(const x of [70,250])for(const y of [78,162])post(x,y)
    }else if(tag==='H'||tag==='T'){
      room.layout=tag==='T'?'treasury':'spring'
      for(const x of [21,243])for(const y of [47,161])block(tag==='T'?'wall':'pool',x,y,56,42)
    }else{
      const turn=Object.keys(exits).length===2&&(exits.W!=null||exits.E!=null)&&(exits.N!=null||exits.S!=null)
      const style=styles[(n++ + d.id+Math.floor(rand()*2))%styles.length]
      // The sewer has a continuous dogleg from the entrance to the sluice.
      if(d.id===0)room.layout=room.gy>=2?'passage':tag==='R'?'pit':'bridges'
      else room.layout=turn&&rand()<.7?'passage':style
    }
    const arch=room.layout
    if(arch==='passage'||arch==='bridges'){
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
    if(['T','H','A'].includes(tag))continue
    const roles=tag==='R'?[2,rand()<.55?0:1]:[0,1]
    if(tag==='b'&&rand()<.16)roles[0]=2
    if(tag==='b'&&rand()<.5||tag==='R'&&d.level>=5)roles.push(rand()<.5?1:0)
    if(tag==='S'&&d.id===0)roles[1]=0
    const spots=[]
    for(let y=72;y<=174;y+=12)for(let x=48;x<=272;x+=14){
      if(tag==='S'&&y>132)continue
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
    if(type==='post'||!type)continue
    g.save()
    g.beginPath();g.rect(x,y,w,h);g.clip()
    rect(x,y,w,h,ink)
    if(type==='wall'){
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
  g.restore()
}
