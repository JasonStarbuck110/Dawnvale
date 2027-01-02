// ---------------------------------------------------------------------------
// Overworld enemy roster: new sprites, regional spawn tables with level bands,
// per-kind behaviour and frame-by-frame animation.
// ---------------------------------------------------------------------------
const FOE_INK='#35223a'
function foeCanvas(w,h,body,detail){
  // Leave room for the outline and props that extend past the body box.
  w+=6;h+=2
  const c=document.createElement('canvas');c.width=w;c.height=h
  const g=c.getContext('2d')
  g.translate(3,1)
  const R=(x,y,ww,hh,col)=>{g.fillStyle=col;g.fillRect(x,y,ww,hh)}
  const E=(cx,cy,rx,ry,col)=>{g.fillStyle=col;for(let y=-ry;y<=ry;y++){const half=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry+.01))));g.fillRect(cx-half,cy+y,half*2+1,1)}}
  const L=(x0,y0,x1,y1,col,t=1)=>{g.fillStyle=col;const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;for(let i=0;i<=n;i++)g.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),t,t)}
  const T=(cx,y0,rows,col)=>rows.forEach((n,i)=>g.fillRect(cx-n,y0+i,n*2+1,1))
  const tools={R,E,L,T}
  body(tools)
  // Rim light on top edges, shadow on bottom edges.
  const img=g.getImageData(0,0,w,h),src=new Uint8ClampedArray(img.data)
  const A=(x,y)=>x<0||y<0||x>=w||y>=h?0:src[(y*w+x)*4+3]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;if(src[i+3]<40)continue
    if(!A(x,y-1)){for(let k=0;k<3;k++)img.data[i+k]=Math.min(255,src[i+k]*1.18+26)}
    else if(!A(x,y+1)||!A(x+1,y)){for(let k=0;k<3;k++)img.data[i+k]=src[i+k]*.72}
  }
  g.putImageData(img,0,0)
  if(detail)detail(tools)
  const fin=g.getImageData(0,0,w,h),out=g.createImageData(w,h),d=fin.data
  const B=(x,y)=>x<0||y<0||x>=w||y>=h?0:d[(y*w+x)*4+3]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4
    if(d[i+3]>=40)out.data.set(d.slice(i,i+4),i)
    else if(B(x-1,y)>=40||B(x+1,y)>=40||B(x,y-1)>=40||B(x,y+1)>=40)out.data.set([53,34,58,255],i)
  }
  g.putImageData(out,0,0)
  return c
}
const foeMakers={
  boar:()=>foeCanvas(28,20,({R,E,L})=>{
    for(let i=5;i<=17;i+=3)R(i,2+(i%2),3,4,'#4e2e22')
    E(13,10,10,6,'#8c5a3c');E(22,11,5,4,'#9a6a46');R(25,11,3,3,'#e3a392')
    for(const x of [6,10,17,21])R(x,14,3,5,'#5a3a2a')
    R(19,5,3,3,'#6e4630')
  },({R})=>{R(24,14,1,3,'#fff5cb');R(22,8,2,2,'#fff');R(23,9,1,1,'#35223a');R(27,12,1,1,'#35223a')}),
  wasp:()=>foeCanvas(20,18,({R,E})=>{
    E(7,5,5,3,'#cfeaff');E(12,4,5,3,'#e6f6ff')
    E(9,11,6,4,'#f2c230');E(16,11,3,3,'#f2c230');R(0,11,4,1,'#3a2a2a')
    R(5,8,2,7,'#3a2a2a');R(10,8,2,7,'#3a2a2a');R(7,15,1,2,'#3a2a2a');R(11,15,1,2,'#3a2a2a')
  },({R})=>{R(16,10,2,2,'#c03030');R(17,9,1,1,'#fff');R(18,7,1,2,'#3a2a2a');R(16,6,1,3,'#3a2a2a')}),
  spider:()=>foeCanvas(24,16,({R,E,L})=>{
    for(const [x0,y0,x1,y1,x2,y2] of [[9,8,4,3,2,12],[10,9,6,5,5,14],[13,9,16,5,18,14],[14,8,19,3,22,12],[9,9,3,8,1,14],[14,9,20,8,23,14]])
      {L(x0,y0,x1,y1,'#2e1d44');L(x1,y1,x2,y2,'#2e1d44')}
    E(10,8,5,4,'#4a2f6b');E(17,8,3,3,'#5a3a80')
  },({R})=>{R(10,6,3,2,'#c0402f');R(19,7,1,1,'#ff4040');R(19,9,1,1,'#ff4040');R(17,6,1,1,'#ff4040')}),
  goblin:()=>foeCanvas(18,24,({R,E,L})=>{
    const green='#73ba48',shade='#408049'
    // Club behind the gripping hand, with a continuous outline around the ears.
    L(15,15,17,5,'#79432a',2);E(18,5,2,3,'#995636')
    for(const x of [0,12]){
      R(x,5,6,2,green);R(x+1,7,4,2,shade)
      R(x+2,6,2,1,'#f1bc75')
    }
    R(5,18,3,5,'#503039');R(10,18,3,5,'#503039')
    R(4,22,4,1,'#955137');R(10,22,4,1,'#955137')
    R(3,12,12,5,shade);R(5,11,8,8,'#914930')
    R(3,16,2,2,green);R(14,13,3,3,green)
    E(9,7,5,5,green);R(5,9,8,3,shade)
  },({R})=>{
    R(6,4,4,1,'#aaea62');R(5,6,3,2,'#ffe883');R(11,6,3,2,'#ffe883')
    R(7,6,1,2,FOE_INK);R(12,6,1,2,FOE_INK);R(9,8,2,1,'#a5db54')
    R(7,10,6,1,FOE_INK);R(7,9,1,2,'#fff3c5');R(12,9,1,2,'#fff3c5')
    R(5,12,8,1,'#de7834');R(5,16,8,2,'#4b2c36');R(8,16,3,2,'#ffca52')
    R(17,4,2,1,'#f2ae61');R(16,6,4,1,'#5c3d34')
  }),
  skeleton:()=>foeCanvas(18,26,({R,E,L})=>{
    E(9,6,4,4,'#efe9d6');R(7,10,5,2,'#efe9d6');R(8,12,2,7,'#d9d2bd')
    R(5,13,8,1,'#efe9d6');R(5,15,8,1,'#efe9d6');R(13,17,4,2,'#efe9d6');R(6,17,6,1,'#efe9d6');R(4,12,1,7,'#d9d2bd');R(14,12,1,7,'#d9d2bd')
    R(6,19,2,6,'#efe9d6');R(10,19,2,6,'#efe9d6');L(16,18,17,8,'#9a8a7a',2);R(15,18,3,2,'#6a4a3a')
  },({R})=>{R(6,5,2,3,'#35223a');R(10,5,2,3,'#35223a');R(8,9,2,1,'#35223a');R(7,7,1,1,'#ff6a4a');R(11,7,1,1,'#ff6a4a')}),
  wisp:()=>foeCanvas(16,22,({R,E,T})=>{
    T(8,1,[0,1,1,2,3,3,4,5,5],'');for(let i=0;i<9;i++)R(8-[0,1,1,2,3,3,4,5,5][i],1+i,[0,1,1,2,3,3,4,5,5][i]*2+1,1,'#7fc8ff')
    E(8,15,6,6,'#7fc8ff');E(8,16,4,4,'#c8f0ff')
  },({R})=>{R(5,14,2,3,'#35223a');R(10,14,2,3,'#35223a');R(8,19,1,1,'#35223a')}),
  crab:()=>foeCanvas(24,16,({R,E,L})=>{
    for(const x of [5,8,15,18]){L(x,10,x<12?x-4:x+4,13,'#9a3a2a');L(x<12?x-4:x+4,13,x<12?x-5:x+5,15,'#9a3a2a')}
    E(12,9,8,5,'#d9503a');E(3,5,3,3,'#e8604a');E(20,5,3,3,'#e8604a');R(2,2,2,2,'#35223a');R(20,2,2,2,'#35223a')
    L(6,8,3,6,'#e8604a');L(18,8,21,6,'#e8604a');R(8,2,1,3,'#e8604a');R(15,2,1,3,'#e8604a')
  },({R})=>{R(7,1,2,2,'#fff');R(14,1,2,2,'#fff');R(8,2,1,1,'#35223a');R(15,2,1,1,'#35223a');R(10,11,5,1,'#8a2a20')}),
  scorpion:()=>foeCanvas(28,18,({R,E,L})=>{
    for(const x of [9,12,15,18]){L(x,12,x-2,16,'#9a6a2a');}
    E(12,12,7,3,'#c89a4a');E(19,12,3,3,'#d6a85a')
    L(6,10,2,7,'#b8863a',2);L(2,7,2,3,'#b8863a',2);L(2,3,6,1,'#b8863a',2);L(6,1,10,2,'#b8863a',2);R(9,2,3,3,'#e04030')
    L(21,10,24,8,'#b8863a',2);E(25,8,2,2,'#c89a4a');L(21,13,24,14,'#b8863a',2);E(25,14,2,2,'#c89a4a')
  },({R})=>{R(20,10,1,1,'#35223a');R(21,10,1,1,'#ff4040')}),
  treant:()=>foeCanvas(30,36,({R,E,L})=>{
    R(10,15,10,17,'#6b4a2e');R(6,29,6,6,'#5a3a22');R(18,29,6,6,'#5a3a22');L(10,19,3,14,'#6b4a2e',3);L(20,19,27,14,'#6b4a2e',3)
    E(15,9,13,8,'#4c9a3c');E(8,13,6,5,'#5cb04a');E(22,13,6,5,'#5cb04a');E(15,4,8,4,'#6cc058');E(3,12,3,3,'#4c9a3c');E(27,12,3,3,'#4c9a3c')
  },({R})=>{R(11,20,3,3,'#ffe27a');R(16,20,3,3,'#ffe27a');R(12,21,1,2,'#35223a');R(17,21,1,2,'#35223a');R(12,26,6,1,'#2a1a10');R(9,5,2,2,'#a6e08a');R(19,8,2,2,'#a6e08a')}),
  shroom:()=>foeCanvas(18,20,({R,E})=>{
    R(5,10,8,8,'#f2e6c9');R(3,17,4,3,'#e6d8b8');R(11,17,4,3,'#e6d8b8');E(9,7,8,6,'#d8433b');R(5,11,8,3,'#f2e6c9')
  },({R})=>{R(5,4,3,3,'#fff');R(11,5,2,2,'#fff');R(9,2,2,2,'#fff');R(6,12,2,3,'#35223a');R(11,12,2,3,'#35223a');R(8,16,3,1,'#35223a')}),
  yeti:()=>foeCanvas(28,30,({R,E,L})=>{
    E(14,18,9,10,'#e8f0f8');E(14,7,6,6,'#f4f8fc');E(4,19,3,8,'#dbe6f2');E(24,19,3,8,'#dbe6f2');R(7,26,6,4,'#c8d6e8');R(15,26,6,4,'#c8d6e8')
    L(8,7,4,4,'#c5d7e9',3);L(20,7,24,4,'#c5d7e9',3);R(4,3,2,2,'#fff');R(25,3,2,2,'#fff')
  },({R})=>{R(10,6,9,5,'#6a80a8');R(11,7,2,2,'#35223a');R(16,7,2,2,'#35223a');R(12,10,5,1,'#fff');R(13,13,1,1,'#7fd4ff');R(10,17,3,1,'#9ec2e8');R(15,19,3,1,'#9ec2e8')}),
  wraith:()=>foeCanvas(22,30,({R,E,T})=>{
    const rows=[2,3,3,4,5,5,6,6,7,7,7,8,8,8,8,9,9,9,9,9,9,9];for(let i=0;i<rows.length;i++)R(11-rows[i],6+i,rows[i]*2+1,1,'#4a3a78')
    for(let x=2;x<21;x+=3)R(x,28-(x%2)*2,2,3,'#4a3a78');E(11,8,5,5,'#3a2c60')
  },({R})=>{R(8,7,6,4,'#120a22');R(8,8,2,1,'#7fffe0');R(12,8,2,1,'#7fffe0')}),
  imp:()=>foeCanvas(20,22,({R,E,L})=>{
    E(3,11,3,4,'#7a1f2b');E(17,11,3,4,'#7a1f2b');E(10,13,4,5,'#c0392b');E(10,7,4,4,'#d04a38')
    L(10,18,16,21,'#c0392b');R(16,20,3,2,'#ffcf5a');R(8,18,2,3,'#a02f24');R(11,18,2,3,'#a02f24');L(18,9,18,20,'#9aa6b8');R(17,7,3,2,'#cfd8e6')
  },({R})=>{R(6,2,2,4,'#fff5cb');R(13,2,2,4,'#fff5cb');R(7,6,2,2,'#ffe27a');R(11,6,2,2,'#ffe27a');R(9,9,3,1,'#35223a')})
}
// Recolour an existing sprite: new hue, saturation scale and lightness shift.
function tintFoe(src,hue,sat,lift){
  const c=document.createElement('canvas');c.width=src.width;c.height=src.height
  const g=c.getContext('2d');g.drawImage(src,0,0)
  const img=g.getImageData(0,0,c.width,c.height)
  for(let i=0;i<img.data.length;i+=4){
    if(img.data[i+3]<40)continue
    let r=img.data[i]/255,gg=img.data[i+1]/255,b=img.data[i+2]/255
    const mx=Math.max(r,gg,b),mn=Math.min(r,gg,b),l=(mx+mn)/2
    if(l<.2){continue}
    const d=mx-mn;let s=d?d/(1-Math.abs(2*l-1)):0
    s=Math.min(1,s*sat+.15);const L=Math.min(.96,Math.max(0,l+lift))
    const k=(n)=>{const a=s*Math.min(L,1-L);const q=(n+hue/30)%12;return L-a*Math.max(-1,Math.min(q-3,9-q,1))}
    img.data[i]=k(0)*255;img.data[i+1]=k(8)*255;img.data[i+2]=k(4)*255
  }
  g.putImageData(img,0,0);return c
}
function initFoes(){
  for(const [k,make] of Object.entries(foeMakers))if(!art[k]){art[k]=make();art[k].src=art[k].toDataURL()}
  if(!art.frostwolf){art.frostwolf=tintFoe(art.wolf,200,.9,.1);art.direwolf=tintFoe(art.wolf,285,.9,-.14);art.icegolem=tintFoe(art.golem,195,1.1,.12)}
  for(const k of ['frostwolf','direwolf','icegolem'])art[k].src=art[k].toDataURL()
}
const oldInitTerrain=initTerrain
initTerrain=function(){oldInitTerrain();initFoes()}
// --- stats, rosters ----------------------------------------------------------
const foeStats={
  slime:{hp:36,spd:77,dmg:1,reach:69,cat:'blob'},wolf:{hp:42,spd:107,dmg:1,reach:69,cat:'walk'},bat:{hp:35,spd:77,dmg:.9,reach:69,cat:'fly'},golem:{hp:67,spd:77,dmg:1,reach:72,cat:'walk',heavy:1},
  boar:{hp:52,spd:92,dmg:1.1,reach:70,cat:'walk',charge:1},wasp:{hp:28,spd:118,dmg:.85,reach:66,cat:'fly'},spider:{hp:40,spd:98,dmg:.95,reach:69,cat:'walk',skitter:1},
  goblin:{hp:46,spd:90,dmg:1.05,reach:70,cat:'walk'},skeleton:{hp:55,spd:80,dmg:1.15,reach:72,cat:'walk'},wisp:{hp:30,spd:72,dmg:.9,reach:69,cat:'fly',caster:1},
  crab:{hp:62,spd:62,dmg:1.15,reach:68,cat:'walk',skitter:1},scorpion:{hp:44,spd:96,dmg:1,reach:70,cat:'walk',skitter:1},treant:{hp:95,spd:56,dmg:1.45,reach:90,cat:'walk',heavy:1},
  shroom:{hp:40,spd:68,dmg:.9,reach:66,cat:'blob'},yeti:{hp:88,spd:72,dmg:1.4,reach:82,cat:'walk',heavy:1},wraith:{hp:58,spd:100,dmg:1.2,reach:72,cat:'fly'},
  imp:{hp:36,spd:85,dmg:1,reach:69,cat:'fly',caster:1},frostwolf:{hp:46,spd:112,dmg:1.05,reach:69,cat:'walk'},direwolf:{hp:60,spd:115,dmg:1.2,reach:70,cat:'walk'},icegolem:{hp:80,spd:70,dmg:1.3,reach:74,cat:'walk',heavy:1}
}
const foeTables=[
  [['slime',1,6,4],['boar',3,30,3],['wolf',5,45,3],['spider',8,50,3],['shroom',6,35,2],['goblin',10,45,2],['treant',20,65,3],['wasp',12,40,1]],
  [['slime',1,5,4],['boar',2,24,3],['wasp',3,38,4],['goblin',7,40,2],['wolf',8,40,2],['shroom',4,25,1]],
  [['wolf',2,40,3],['boar',4,30,2],['spider',6,48,3],['wasp',6,35,2],['goblin',8,45,3],['scorpion',10,50,2],['treant',25,65,2]],
  [['frostwolf',2,45,4],['yeti',10,65,3],['wisp',4,45,2],['icegolem',14,65,2],['bat',8,30,1],['direwolf',35,65,2]],
  [['crab',1,45,4],['scorpion',6,55,3],['bat',4,30,1],['goblin',9,45,2],['wasp',8,30,1],['wraith',35,65,1]],
  [['wisp',1,40,4],['shroom',2,30,3],['boar',5,28,1],['bat',10,35,2],['spider',15,50,1],['imp',24,65,2],['treant',30,65,1]],
  [['bat',1,30,2],['skeleton',8,65,4],['wraith',18,65,4],['imp',12,65,3],['spider',5,45,2],['golem',15,65,2],['direwolf',25,65,2]]
]
function pickFoe(a,b,r,start,rand){
  const level=passages.level(a,b)
  if(start&&level<=3)return 'slime'
  const tbl=foeTables[r]||foeTables[0];const pool=tbl.filter(([k,lo,hi])=>level>=lo&&level<=hi)
  const list=pool.length?pool:tbl.slice(-1)
  let total=0;for(const e of list)total+=e[3]
  let roll=rand()*total
  for(const e of list){roll-=e[3];if(roll<=0)return e[0]}
  return list[0][0]
}
const casterShots={wisp:{range:250,keep:130,cd:2300,power:.85,el:'arcane',shape:'orb'},imp:{range:270,keep:150,cd:2000,power:1,el:'fire',shape:'fireball'}}
const foeSpeed=(e,now)=>{
  const s=foeStats[e.kind]?.spd||77
  if(foeStats[e.kind]?.charge&&((now+e.X*7)%3400)<650)return s*2
  return s
}
const foeReach=e=>(foeStats[e.kind]?.reach||69)*(e.miniboss!=null?1.15:1)
const foeDmg=e=>foeStats[e.kind]?.dmg||1
function foeCaster(e,r,now,dt){
  const c=casterShots[e.kind];if(!c||r>c.range)return false
  if(r<c.keep){const dx=e.x-p.x,dy=e.y-p.y,l=Math.hypot(dx,dy)||1;move(e,dx,dy,dt*74)}
  if(now>e.next&&terrainClear(p,e)){
    e.next=now+c.cd
    const from=view({x:e.x,y:e.y-30}),to=view({x:p.x,y:p.y-40})
    FX.add({k:'proj',a:from,b:to,el:c.el,shape:c.shape,dur:520,size:3,tail:6,dg:false})
    later.add(520,()=>{
      if(e.h<=0||dist(p,e)>c.range+80)return
      p.hp-=hurtAmount((9+(e.level-1)*2.15)*c.power,c.el);hurt=performance.now()+180
      FX.add({k:'burst',x:to.x,y:to.y,el:c.el,r:10,n:8,seed:0,dur:280,dg:false})
      if(p.hp<=0)beginDefeat(performance.now())
    })
  }
  return true
}
// --- animation ------------------------------------------------------------------
// Create the few stride and wing poses once on the native pixel grid. Keep
// the torso intact. Compress a foot toward its hip or fold the outer wing.
const poses=new WeakMap()
function foePose(img,step,flap){
  if(!step&&!flap)return img
  let cache=poses.get(img)
  if(!cache){cache=new Map();poses.set(img,cache)}
  const id=step||flap*2
  if(cache.has(id))return cache.get(id)
  const c=document.createElement('canvas'),w=c.width=img.width,h=c.height=img.height
  const g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  g.drawImage(img,0,0)
  if(step){
    const x=step>0?0:Math.floor(w/2),width=step>0?Math.floor(w/2):w-x
    const y=Math.round(h*.76)
    g.clearRect(x,y,width,h-y)
    g.drawImage(img,x,y,width,h-y,x,y,width,h-y-1)
  }else{
    const width=Math.floor(w*.3)
    for(const x of [0,w-width]){
      g.clearRect(x,0,width,h)
      g.drawImage(img,x,0,width,h,x,flap>0?0:2,width,h-2)
    }
  }
  cache.set(id,c)
  return c
}
function drawFoePose(img,x,y,h,flip,a){
  const m=ctx.getTransform(),scale=h*m.d/img.height
  const w=Math.max(1,Math.round(scale*img.width*a.sx))
  const height=Math.max(1,Math.round(scale*img.height*a.sy))
  const sprite=foePose(img,clamp(Math.round(a.legs),-1,1),Math.round(a.flap))
  // Snap once after projection. One full blit avoids cracks at fractional
  // zoom levels and keeps the outline continuous in both facing directions.
  const left=Math.round(m.a*x+m.e-w/2+(flip?-1:1)*a.lean*scale*.6)
  const top=Math.round(m.d*(y-a.lift)+m.f)-height
  ctx.save()
  ctx.setTransform(flip?-1:1,0,0,1,flip?left+w:left,top)
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(sprite,0,0,w,height)
  ctx.restore()
}
function drawFoe(o,now){
  if(o.family!=null)wilds.draw(o)
  const {x,y}=o,img=o.family!=null?wilds.sprite(o):art[o.kind]
  const big=o.miniboss!=null?1.6:1,h=img.height*tileUnit*big
  const st=foeStats[o.kind]||foeStats.slime,cat=st.cat
  const mv=Math.hypot(o.x-(o.px??o.x),o.y-(o.py??o.y));o.px=o.x;o.py=o.y;if(mv>.3)o.mvAt=now
  const moving=now-(o.mvAt||0)<200,seed=(o.X||x)*.013+(o.Y||y)*.007
  const a={lift:0,sx:1,sy:1,lean:0,legs:0,flap:0}
  if(cat==='blob'){
    const t=Math.sin(now/(moving?250:560)+seed*5),sq=Math.max(0,-t)
    a.lift=Math.max(0,t)*(moving?7:2);a.sx=1+.16*sq+(t>0?-.05*t:0);a.sy=1-.16*sq+(t>0?.07*t:0)
  }else if(cat==='fly'){
    const slow=o.kind==='wisp'||o.kind==='wraith'
    a.lift=26+Math.sin(now/(slow?430:140)+seed*3)*(slow?5:6)
    a.flap=slow?0:Math.sin(now/(o.kind==='wasp'?55:95)+seed)
    if(o.kind==='wisp'){const pls=Math.sin(now/260+seed);a.sx=1+.07*pls;a.sy=1-.07*pls}
    if(o.kind==='wraith'||o.kind==='imp')a.lean=Math.sin(now/600+seed)*1.5
    if(moving)a.lean+=1.5
  }else{
    const sp=st.heavy?150:st.skitter?80:110
    if(moving){
      const t=Math.sin(now/sp+seed*4);a.legs=t*(st.skitter?1.6:1);a.lift=Math.abs(t)*(st.heavy?1.4:2.2);a.lean=1.6;if(st.heavy)a.sx=1+Math.sin(now/sp*2)*.02
    }else{a.sy=1+Math.sin(now/720+seed*3)*.03;a.lean=Math.sin(now/1500+seed)*.6}
  }
  const since=now-(o.next-1100)
  if(since>=0&&since<240){const k=Math.sin(since/240*Math.PI);a.lean+=4*k;a.sx*=1+.1*k}
  if(o.kind==='treant')a.lean=(a.lean||0)+Math.sin(now/900+seed)*1.5
  groundShadow(x,y,h*.44*(1-Math.min(.4,a.lift/90)))
  if(!comfort.dim&&(now<o.hit||o.dot))glow(x,y-25,54,o.dot?(o.dot.poison?'#a728eb82':'#ff6736ba'):'#ffe4a2dc')
  const hitShake=!comfort.motion.matches&&now<o.hit?(Math.round(now/40)%2?1:-1)*1.6:0
  drawFoePose(img,x+hitShake,y,h,x>p.x,a)
  const top=y-h*a.sy-a.lift
  FX.status(o,x,top-4,h*.8,y-a.lift-h*.5,tileUnit,now)
  if(dist(o,p)<410){
    const w=o.miniboss!=null?88:59,color=o.dot?(o.dot.poison?'#dc92ff':'#ffa65a'):'#ff6553'
    ctx.fillStyle='#361729';ctx.fillRect(x-w/2-3,top-16,w+6,11)
    ctx.fillStyle=color;ctx.fillRect(x-w/2,top-13,w*o.h/o.max,5)
    signText(x,top-24,(o.family!=null?o.name+' · ':'')+'Lv '+o.level)
  }
  return true
}
