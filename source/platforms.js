const platformDoors={N:[130,0,60,51],S:[129,198,62,26],E:[298,90,22,61],W:[0,90,22,61]}
// Paint the playable footprint against open water or a chasm. Use the same
// pads that carved the collision boxes, so corners and ledges line up.
function paintPlatform(original,d,room,colors){
  const {pads,surface}=room.platform
  const [ink,dark,wall,lit,joint,base,top,deep,bright,glint]=colors
  const canvas=document.createElement('canvas')
  canvas.width=320;canvas.height=224
  const g=canvas.getContext('2d')
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const random=randomStream(room.seed+404),roll=n=>Math.floor(random()*n)
  const sea=surface==='water',fire=surface==='lava',voidColor='#0f0c21'
  const bridge=room.layout==='viaduct',rock=room.layout==='cavern'
  const dirs=roomDirections(room)
  const copper='#bd7443',gold='#ffce70'
  // Ripples, dark eddies, distant debris and masonry in the depths.
  r(0,0,320,224,sea?deep:fire?'#84233c':voidColor)
  for(let i=0;i<420;i++){
    const x=roll(320),y=roll(224)
    if(sea||fire){
      const w=4+roll(17)
      r(x,y,w,2,ink+'31');r(x+4,y+2,w-1,1,ink+'21')
      if(!roll(3))r(x+3,y,w-3,1,(fire?'#ff8831':bright)+'a0')
      if(!roll(6))r(x+5,y,3,1,glint)
    }else{
      r(x,y,2,1,bright+'50')
      if(i%4===0){r(x,y,6,4,dark+'50');r(x+1,y-1,4,1,wall+'60')}
    }
  }
  const pillar=(x,y)=>{
    r(x-12,y,24,108,ink);r(x-10,y,18,104,dark)
    for(let j=5;j<105;j+=9){
      r(x-11,y+j,21,1,ink)
      r(x+(j%2?3:-5),y+j,1,9,ink)
      r(x-11,y+j,22,9,'#08071c'+Math.round(j*1.8+16).toString(16))
    }
    r(x-16,y-6,32,13,ink);r(x-15,y-5,30,9,wall)
    r(x-12,y-8,24,3,dark);r(x-12,y-6,24,2,lit)
    r(x-14,y-3,28,4,dark)
  }
  if(!sea){
    for(const x of [27,272])pillar(x,20+roll(29))
    for(const x of [69,255])pillar(x,172+roll(30))
    for(const x of [42,278])for(let y=-6;y<85;y+=12){
      r(x-2,y,5,9,ink);r(x-1,y+1,3,7,wall);r(x,y+2,1,4,ink)
      r(x-1,y+6,3,8,ink);r(x,y+6,1,7,lit)
    }
  }
  if(d.theme==='sewer'){
    // Jointed drainpipes break up the open water at opposite ends.
    for(const x of [41,264]){
      const length=28+roll(15)
      r(x-10,0,20,length,ink);r(x-8,0,16,length,wall)
      r(x-6,0,3,length,lit);r(x+5,0,3,length,dark)
      for(const y of [8,length-7]){
        r(x-12,y,24,7,ink);r(x-11,y+1,22,4,copper)
        r(x-11,y+1,22,1,gold);r(x-8,y+3,2,2,gold);r(x+6,y+3,2,2,gold)
      }
      r(x-10,length,20,3,ink);r(x-7,length,14,12,bright)
      for(const i of [-4,-2,3])r(x+i,length,1,11,glint)
      r(x-10,length+10,20,2,glint);r(x-6,length+12,12,1,bright)
    }
  }
  // Project a stone foundation below the walkable deck. Draw all pads at
  // each depth together to leave no seams where two pieces overlap.
  const fill=(dx,dy,widen,c)=>{
    for(const [x,y,w,h] of pads)r(x+dx-widen,y+dy-widen,w+widen*2,h+widen*2,c)
  }
  fill(2,15,2,ink+'58');fill(0,13,1,ink);fill(0,10,0,dark)
  fill(0,8,0,wall);fill(0,5,0,dark);fill(0,2,1,ink)
  fill(0,0,1,ink);fill(0,0,0,lit)
  // Clip the floor to the union. Short treads lead to original exit arches.
  g.save();g.beginPath()
  for(const [x,y,w,h] of pads)g.rect(x,y,w,h)
  g.clip()
  const slabs=(x0,y0,w,h)=>{
    for(let y=y0;y<210;y+=h)for(let x=x0-((y-y0)/h%2?w/2:0);x<308;x+=w){
      r(x,y,w,h,joint);r(x+1,y+1,w-1,h-1,base)
      r(x+1,y+1,w-2,1,top);r(x+1,y+2,1,h-3,top+'a0')
      if(!roll(3))r(x+2,y+2,w-3,h-3,roll(2)?top+'55':wall+'38')
      if(!roll(3))r(x+roll(w-8)+2,y+roll(h-4)+2,3,1,joint)
    }
  }
  if(bridge){
    for(let y=44;y<210;y+=8){
      r(16,y,288,8,'#401f26')
      r(16,y,288,7,roll(2)?'#b8683d':'#c38047')
      r(16,y,288,1,'#fac36f')
      for(let x=16;x<304;x+=18)r(x,y+2+roll(4),4+roll(12),1,'#894434')
    }
    for(const x of [16,208])for(let i=x;i<x+96;i+=8){
      r(i,88,8,64,'#482829');r(i+1,89,7,63,roll(2)?'#ae5f37':'#c47d48')
      r(i+1,89,1,63,'#ebad60');r(i+2+roll(4),106+roll(12),1,16,'#83432d')
    }
    for(const x of [143,174]){
      r(x,44,3,164,ink);r(x,44,1,164,'#a6afb7')
      for(let y=48;y<208;y+=8)r(x+1,y,1,1,'#fff7b6')
    }
    for(const y of [102,135]){
      r(16,y,288,3,ink);r(16,y,288,1,'#a6afb7')
      for(let x=20;x<304;x+=8)r(x,y+1,1,1,'#fff7b6')
    }
    g.save();g.beginPath()
    for(const p of pads.slice(dirs.length))g.rect(...p)
    g.clip();slabs(16,44,24,12)
    for(let j=-22;j<=22;j++){
      const n=22-Math.abs(j)
      r(160-n,120+j,n*2+1,1,joint)
      if(n>2)r(163-n,120+j,n*2-5,1,lit)
      if(n>3)r(164-n,120+j,n*2-7,1,base)
      if(n>13)r(174-n,120+j,n*2-27,1,bright)
    }
    g.restore()
  }else if(rock){
    r(16,44,288,164,base)
    for(let i=0;i<155;i++){
      const x=roll(304),y=roll(208),w=5+roll(17),h=2+roll(7)
      const c=roll(2)?joint+'71':top+'85'
      r(x,y,w,h,c);r(x+3,y-2,w-4,h+3,c)
      r(x+4,y-2,w-5,1,top)
    }
    for(let i=0;i<200;i++){
      const x=roll(304),y=roll(208)
      r(x,y,2+roll(3),1,joint);r(x,y-1,2,1,top)
      if(i%6===0)r(x+2,y-3,2,2,bright+'94')
    }
  }else{
    slabs(16,44,20,10)
    for(let y=52;y<205;y+=16)for(let x=24;x<301;x+=16){
      r(x,y,2,2,wall);r(x,y,1,1,lit)
    }
    if(room.layout==='terrace'){
      const trim=room.tag==='T'?gold:glint
      for(let j=-39;j<=39;j++){
        const w=39-Math.abs(j)
        r(160-w,122+j,w*2+1,1,ink)
        if(w>1)r(162-w,122+j,w*2-3,1,trim)
        if(w>3)r(164-w,122+j,w*2-7,1,deep)
        if(w>6)r(167-w,122+j,w*2-13,1,bright+'70')
      }
      for(const x of [96,223])for(const y of [97,146]){
        r(x-5,y-5,11,11,wall);r(x-4,y-4,9,9,lit);r(x-3,y-3,7,7,ink)
        r(x-2,y-1,5,3,trim);r(x-1,y-2,3,5,trim);r(x-1,y-1,2,2,'#fffedc')
      }
    }
    if(d.theme==='sewer'){
      for(const [x,y,w,h] of pads){
        const cx=x+(w>>1),cy=y+(h>>1)
        if(Math.max(w,h)<65)continue
        r(cx-13,cy-7,26,14,ink);r(cx-12,cy-6,24,12,wall)
        for(let k=-10;k<11;k+=4){r(cx+k,cy-5,2,10,ink);r(cx+k-1,cy-5,1,10,lit)}
        r(cx-12,cy,24,1,dark)
      }
    }
  }
  // Dress only exposed edges, keeping the paths clear across joins.
  const floor=(x,y)=>pads.some(([u,v,w,h])=>x>=u&&x<u+w&&y>=v&&y<v+h)
  for(const [x,y,w,h] of pads){
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      for(let i=0;i<(dx?h:w);i++){
        const u=x+(dx?dx>0?w-1:0:i),v=y+(dy?dy>0?h-1:0:i)
        if(floor(u+dx,v+dy))continue
        const q=(u+v)%12
        r(u,v,1,1,ink);r(u-dx,v-dy,1,1,q===0?wall:lit)
        r(u-dx*2,v-dy*2,1,1,q===0?dark:wall)
        r(u-dx*3,v-dy*3,1,1,joint)
        if(rock&&q<4)r(u-dx*4,v-dy*4,2,2,wall)
      }
    }
  }
  g.restore()
  for(const dir of dirs){
    const box=platformDoors[dir]
    g.drawImage(original,...box,...box)
  }
  return canvas
}
function platformAmbience(g,room,now,colors){
  const {pads,surface}=room.platform
  const water=surface==='water'
  for(let i=0;i<41;i++){
    const x=(i*197+room.seed)%313
    const y=(i*83+Math.floor(now/88)*(water?1:-1)%224+224)%224
    if(pads.some(([a,b,w,h])=>x>=a-8&&x<a+w+4&&y>=b-8&&y<b+h+16))continue
    g.fillStyle=colors[i%3?8:9]
    g.fillRect(x,y,water?4:1,1)
    if(!water&&i%6===0)g.fillRect(x,y-1,1,3)
  }
}
