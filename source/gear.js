// ---------------------------------------------------------------------------
// Class-specific relic art and visible equipment on the hero sprite.
// ---------------------------------------------------------------------------
const hexRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const rgbHex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')
const tone=(h,m,add=0)=>rgbHex(hexRgb(h).map(v=>v*m+add))
const ramp=h=>({dk:tone(h,.42),sh:tone(h,.7),md:h,lt:tone(h,1.0,70),hi:tone(h,.5,150)})
const INK='#1b142c'
function relicCanvas(draw){
  const c=document.createElement('canvas');c.width=c.height=16
  const g=c.getContext('2d')
  const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
  const D=(cx,cy,r,col)=>{g.fillStyle=col;for(let y=-r;y<=r;y++){const h=Math.floor(Math.sqrt(r*r-y*y+.3));g.fillRect(cx-h,cy+y,h*2+1,1)}}
  const T=(x,y,rows,col)=>{
    g.fillStyle=col
    rows.forEach((n,i)=>{const [a,b]=Array.isArray(n)?n:[-n,n];g.fillRect(x+a,y+i,b-a+1,1)})
  }
  draw({R,D,T,g,set:col=>{g.fillStyle=col}})
  // Ink outline around every opaque pixel.
  const src=g.getImageData(0,0,16,16),out=g.createImageData(16,16)
  const at=(x,y)=>x<0||y<0||x>15||y>15?0:src.data[(y*16+x)*4+3]
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    const i=(y*16+x)*4
    if(at(x,y)){out.data.set(src.data.slice(i,i+4),i)}
    else if(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)){out.data.set([27,20,44,255],i)}
  }
  g.putImageData(out,0,0)
  return c
}
// Helm designs: four per class, chosen by dungeon so every set looks different.
const helmDesigns=[
  [ // Mage: pointed hats, circlets and cowls
    (k,g)=>{g.T(8,1,[[0,0],[-1,1],[-1,1],[-2,2],[-2,2],[-3,3],[-3,3]],k.md);g.T(8,1,[[0,0],[-1,0],[-1,0],[-2,-1],[-2,-1],[-3,-2],[-3,-2]],k.lt);g.R(5,8,7,2,k.dk);g.R(5,8,7,1,'#ffe991');g.R(1,10,14,2,k.sh);g.R(1,10,14,1,k.md);g.R(7,8,2,2,'#ffffff');g.R(11,3,1,1,k.lt)},
    (k,g)=>{g.R(3,8,10,3,k.md);g.R(3,8,10,1,k.lt);g.R(3,10,10,1,k.dk);g.R(7,3,2,6,'#ffe991');g.R(7,4,2,2,'#ffffff');g.R(5,6,1,3,k.lt);g.R(10,6,1,3,k.lt);g.R(8,10,1,1,'#ffffff')},
    (k,g)=>{g.D(8,8,6,k.md);g.D(8,9,3,'#1b142c');g.R(3,6,10,1,k.lt);g.R(5,3,6,1,k.lt);g.R(6,11,4,2,k.sh);g.R(7,3,2,1,'#ffe991')},
    (k,g)=>{g.T(8,0,[[0,0],[0,1],[-1,1],[-1,1],[-1,2],[-2,2],[-2,2],[-3,3]],k.md);g.T(8,0,[[0,0],[0,0],[-1,-1],[-1,-1],[-1,0],[-2,-1],[-2,-1],[-3,-2]],k.lt);g.R(4,8,8,2,k.dk);g.R(1,10,14,2,k.sh);g.R(1,10,14,1,k.md);g.D(8,6,1,'#ffffff');g.R(4,9,1,1,'#ffe991')}
  ],
  [ // Swordsman: plumed helm, horned helm, crowned great helm, visored helm
    (k,g)=>{g.D(8,9,5,'#98a9c3');g.R(3,9,10,4,'#98a9c3');g.R(4,6,6,2,'#cfd9e6');g.R(5,10,6,1,'#1b142c');g.R(7,10,2,3,'#1b142c');g.T(8,0,[[-1,1],[-2,2],[-2,2],[-1,2]],k.md);g.R(8,1,3,1,k.lt);g.R(3,12,10,1,'#6f7f9a')},
    (k,g)=>{g.D(8,9,5,'#98a9c3');g.R(3,9,10,3,'#98a9c3');g.R(4,6,6,2,'#cfd9e6');g.R(4,10,8,1,'#1b142c');g.R(1,6,2,3,'#f1e6c4');g.R(0,3,2,4,'#f1e6c4');g.R(13,6,2,3,'#f1e6c4');g.R(14,3,2,4,'#f1e6c4');g.R(3,11,10,1,k.md)},
    (k,g)=>{g.R(3,6,10,7,'#98a9c3');g.R(4,6,5,2,'#cfd9e6');g.R(3,3,2,4,k.md);g.R(7,2,2,5,k.lt);g.R(11,3,2,4,k.md);g.R(3,6,10,1,'#ffe991');g.R(5,10,6,1,'#1b142c');g.R(7,10,2,3,'#1b142c')},
    (k,g)=>{g.D(8,9,5,'#98a9c3');g.R(3,9,10,4,'#98a9c3');g.R(4,6,6,2,'#cfd9e6');g.R(7,2,2,5,k.md);g.R(7,2,2,1,k.lt);g.R(4,10,8,1,'#1b142c');g.R(7,9,2,4,'#1b142c');g.R(3,12,10,1,k.md)}
  ],
  [ // Archer: feathered cap, hood and feather, headband, leaf crown
    (k,g)=>{g.D(8,9,5,k.sh);g.R(3,9,10,3,k.sh);g.R(4,6,6,2,k.md);g.R(3,11,10,1,k.dk);g.T(11,0,[[0,1],[-1,2],[-2,2],[-3,1],[-3,0],[-4,0]],k.lt);g.R(9,6,2,1,'#ffe991')},
    (k,g)=>{g.D(8,8,6,k.sh);g.D(8,10,3,'#1b142c');g.R(4,4,5,2,k.md);g.R(2,12,12,2,k.dk);g.T(12,1,[[0,1],[-1,1],[-2,1],[-2,0]],k.lt)},
    (k,g)=>{g.R(2,7,12,3,k.md);g.R(2,7,12,1,k.lt);g.R(2,9,12,1,k.dk);g.R(11,9,3,4,k.sh);g.R(12,12,2,2,k.dk);g.T(5,0,[[0,1],[-1,1],[-1,1],[-1,0]],'#ffe991');g.R(6,3,1,4,k.lt)},
    (k,g)=>{for(let i=0;i<6;i++){g.R(2+i*2,9-Math.abs(i-2.5)*1.2|0,2,2,i%2?k.md:k.lt);g.R(2+i*2,11-Math.abs(i-2.5)*1.2|0,2,1,k.dk)};g.R(7,5,2,3,k.lt);g.D(8,5,1,'#ffe991')}
  ]
]
const ringDesigns=[
  [(k,g)=>{g.D(8,10,5,k.md);g.D(8,10,3,'#00000000');g.R(5,7,6,6,'#00000000');g.D(8,10,5,k.sh);g.D(8,10,3,'#00000000');g.R(6,4,4,4,k.lt);g.R(7,3,2,1,'#ffffff');g.R(7,5,2,2,'#ffffff');g.R(6,7,4,1,k.md)},
   (k,g)=>{g.D(8,10,5,k.sh);g.D(8,10,3,'#00000000');g.R(4,3,3,1,'#ffe991');g.R(9,2,3,1,'#ffe991');g.R(6,4,4,2,k.lt);g.R(7,2,2,2,'#ffffff');g.R(11,6,2,2,k.md)}],
  [(k,g)=>{g.D(8,10,5,'#d7d9e8');g.D(8,10,3,'#00000000');g.R(4,3,8,4,k.md);g.R(4,3,8,1,k.lt);g.R(7,4,2,2,'#ffffff');g.R(4,6,8,1,k.dk)},
   (k,g)=>{g.D(8,10,5,'#d7d9e8');g.D(8,10,3,'#00000000');g.R(3,6,2,3,k.lt);g.R(11,6,2,3,k.lt);g.R(7,2,2,5,k.md);g.R(7,2,2,1,k.lt);g.R(6,6,4,1,k.dk)}],
  [(k,g)=>{g.D(8,10,5,'#7a5a34');g.D(8,10,3,'#00000000');g.R(4,5,3,2,k.md);g.R(9,5,3,2,k.lt);g.R(7,3,2,3,k.md);g.R(7,3,2,1,'#ffffff');g.R(6,11,4,1,k.sh)},
   (k,g)=>{g.D(8,10,5,'#7a5a34');g.D(8,10,3,'#00000000');g.T(8,1,[[0,1],[-1,2],[-2,2],[-2,1],[-1,0]],k.lt);g.R(8,6,1,2,k.dk)}]
]
// Rings are painted solid first and the hole is cleared afterwards.
function paintRing(design,k){
  return relicCanvas(g=>{
    const clear=(cx,cy,r)=>{for(let y=-r;y<=r;y++){const h=Math.floor(Math.sqrt(r*r-y*y+.3));g.g.clearRect(cx-h,cy+y,h*2+1,1)}}
    const wrap={...g,D:(cx,cy,r,col)=>col==='#00000000'?clear(cx,cy,r):g.D(cx,cy,r,col)}
    design(k,wrap)
  })
}
const classRelicCache=new Map()
function classRelicIcon(color,slot,cls,id){
  const key=color+slot+cls+(id%4)
  if(!classRelicCache.has(key)){
    const k=ramp(color)
    const c=slot?relicCanvas(g=>helmDesigns[cls][id%4](k,g)):paintRing(ringDesigns[cls][id%2],k)
    classRelicCache.set(key,c)
  }
  return classRelicCache.get(key)
}
// ---------------------------------------------------------------------------
// Hero equipment. We recolour and decorate the original sprites rather than
// swap them, so every walking and attack pose shows the same gear.
// ---------------------------------------------------------------------------
const gearTiers=[null,
  ['#e4ebf5','#a8b6cc','#6c7a97','#ffffff'],      // Silver
  ['#ffd36a','#e39a3b','#9c5a24','#fff3c0'],      // Sunsteel
  ['#cba3ff','#8d5ed6','#563390','#ffe27a'],      // Royal
  ['#ffc6b0','#e98a78','#a24f55','#fff1d8'],      // Dawnsteel
  ['#ffd66b','#e8a02c','#935a14','#fff7c9'],      // Amber
  ['#d9f6ff','#79c9ef','#3b7db3','#ffffff'],      // Frost
  ['#b8e88a','#6aa84a','#3c6a38','#f3ffd0'],      // Thorn
  ['#a5b2ff','#5a68cf','#2f3a85','#ffe9a0'],      // Star
  ['#f1eaff','#bcaee8','#7a6aae','#ffffff'],      // Lunar
  ['#b58cf0','#6a3fb3','#38206b','#ff9bd0'],      // Eclipse
  ['#ffb35c','#f0553c','#9e2634','#fff0a8'],      // Phoenix
  ['#fff7d6','#ffd88a','#d8964a','#ffffff']       // Dawnforged
]
// Keep the original artwork for hero selection. Strip the baked-in starter
// weapons from copies before applying armour and composing the hand poses.
const heroBodies={}
let gearSignature=''
function clearStarter(g,id,side){
  if(id===0){
    g.clearRect(17,6,4,18)
    if(side)g.fillRect(16,10,1,3)
  }else if(id===1){
    g.clearRect(16,15,5,9)
    g.fillRect(15,15,1,6)
    if(side){
      g.clearRect(14,16,2,5)
      g.fillRect(14,16,1,5)
    }
  }else{
    g.clearRect(16,11,5,13)
    g.fillRect(15,11,1,10)
  }
}
// Colours used by the three base sprites (see Dawnvale art).
const heroHues={
  0:{hat:['5591fa','4257cc','243979'],body:['5591fa','4257cc','243979'],hatRows:9,bodyFrom:14,orb:['75edfe']},
  1:{hat:['aa572f','e88b3b','733938'],body:['5591fa','4257cc','243979','f34641','ab2850'],hatRows:8,bodyFrom:14,orb:[]},
  2:{hat:['57bd57','21835c','185057'],body:['57bd57','21835c','185057'],hatRows:12,bodyFrom:14,orb:[]}
}
const relicTierNames=[[1,'Crude'],[5,'Fine'],[12,'Superior'],[22,'Exquisite'],[34,'Masterwork'],[46,'Mythic'],[56,'Legendary']]
function relicTierIndex(id){const L=dungeons[id].level;let t=0;relicTierNames.forEach(([n],i)=>{if(L>=n)t=i});return t}
const relicTierName=id=>relicTierNames[relicTierIndex(id)][1]
const relicTierColor=id=>['#b9b3a8','#8fe08a','#7fc4ff','#c79bff','#ffcf5a','#ff8a5a','#ff5a7a'][relicTierIndex(id)]
function applyGear(){
  if(!p||!art[heroNames[p.i]])return
  const bag=p.relics||{items:{},worn:[-1,-1]}
  const sig=[p.i,p.gear[0],p.gear[1],p.form||0,p.weapon||'',p.path,bag.worn[1]].join(':')
  if(sig===gearSignature)return
  for(const face of ['','Right','Back'])for(const step of ['','0','1']){
    heroBodies[heroNames[p.i]+face+step]=heroBody(face,step,pathId())
  }
  gearSignature=sig
  for(const k of Object.keys(art))if(k.startsWith('motion'))delete art[k]
  $('avatar').innerHTML=heroPortrait()
}
function heroBody(face,step,discipline){
  const bag=p.relics
  const hues=heroHues[p.i],armor=gearTiers[p.gear[1]]
  const worn=bag.worn.map((id,s)=>id>=0&&bag.items[id]?.rank[s]?id:-1)
  const helmColor=worn[1]>=0?relicColorOf(worn[1]):null
  const n=heroNames[p.i]+face+step
  const base=art[n],c=document.createElement('canvas');c.width=base.width;c.height=base.height
  const g=c.getContext('2d');g.drawImage(base,0,0)
  g.fillStyle='#35223a'
  clearStarter(g,p.i,face==='Right')
  const img=g.getImageData(0,0,c.width,c.height),W=c.width
  const px=(x,y)=>(y*W+x)*4
  const set=(x,y,hex)=>{if(x<0||y<0||x>=W||y>=c.height)return;const o=px(x,y),v=hexRgb(hex);img.data[o]=v[0];img.data[o+1]=v[1];img.data[o+2]=v[2];img.data[o+3]=255}
  const hexAt=(x,y)=>{const o=px(x,y);return img.data[o+3]<40?null:((img.data[o]<<16)|(img.data[o+1]<<8)|img.data[o+2]).toString(16).padStart(6,'0')}
  const opaqueRow=y=>{let a=-1,b=-1;for(let x=0;x<W;x++)if(img.data[px(x,y)+3]>=40){if(a<0)a=x;b=x}return [a,b]}
  let top=0;while(top<c.height&&opaqueRow(top)[0]<0)top++
  // Headgear
  if(helmColor){
    const k=ramp(helmColor)
    const map=p.i===1?{e88b3b:'#cfd9e6',aa572f:'#98a9c3','733938':'#55637f'}:{[hues.hat[0]]:k.lt,[hues.hat[1]]:k.md,[hues.hat[2]]:k.sh}
    for(let y=0;y<=hues.hatRows;y++)for(let x=0;x<W;x++){const h=hexAt(x,y);if(h&&map[h])set(x,y,map[h])}
    const [a,b]=opaqueRow(top+3),cx=Math.round((a+b)/2)
    if(p.i===1){for(const [dx,dy,col] of [[-1,0,k.md],[0,0,k.lt],[1,0,k.md],[-1,1,k.md],[0,1,k.md],[1,1,k.sh]])set(cx+dx,Math.max(0,top-1)+dy,col);set(cx,Math.max(0,top-1),'#ffffff')}
    if(p.i===2){for(const [dx,dy] of [[3,1],[4,2],[4,3],[3,3]])set(cx+dx,top+dy,k.lt);set(cx+3,top+2,k.md)}
    if(p.i===0){
      for(let y=5;y<=7;y++){const row=[];for(let x=0;x<W;x++)if(hexAt(x,y)==='ffdb63')row.push(x);if(row.length){set(row[Math.floor(row.length/2)],y,'#ffffff');break}}
      set(cx,top+1,k.hi)
    }
  }
  // Armour plates and trim follow the vest grade.
  if(armor){
    const map={};hues.body.slice(0,3).forEach((h,i)=>map[h]=armor[i])
    for(let y=hues.bodyFrom;y<c.height-3;y++)for(let x=0;x<W;x++){const h=hexAt(x,y);if(h&&map[h])set(x,y,map[h])}
    const [a,b]=opaqueRow(hues.bodyFrom+1)
    for(const x of [a+1,a+2,b-2,b-1])for(const y of [hues.bodyFrom,hues.bodyFrom+1])set(x,y,y===hues.bodyFrom?armor[3]:armor[0])
    if(p.gear[1]>=3){const mid=Math.round((a+b)/2);set(mid,hues.bodyFrom+3,armor[3])}
  }
  dressHero(discipline,face==='Right',face==='Back',hexAt,set)
  g.putImageData(img,0,0)
  return c
}

// Three cloth tones and a trim color per discipline. Keep faces and hands
// untouched, and let equipped helms and vests retain their own metal colors.
const pathCloth=[
  ['#ff9944','#cf3d2a','#80203d','#fff697'],
  ['#8affff','#199dda','#294fa4','#ebfdff'],
  ['#dc9eff','#8250db','#412775','#ffe76c'],
  ['#ceeeff','#4f7ec4','#263571','#63bfff'],
  ['#fff8e3','#e4ae47','#935528','#ffffbf'],
  ['#ffdfc6','#b83756','#561e43','#ff663c'],
  ['#ffd971','#c37136','#723842','#ffe8b1'],
  ['#b4ef65','#359669','#124957','#a9ffed'],
  ['#b591ec','#5b407e','#2e254c','#baff59']
]
function pathOutfit(id){
  if(id<0)return {}
  const [hi,mid,lo,trim]=pathCloth[id]
  if(id<3)return {A:hi,a:mid,B:lo,g:trim}
  if(id<6)return {A:hi,a:mid,B:lo,r:trim,d:mid}
  return {G:hi,J:mid,T:lo,g:trim}
}
function dressHero(id,side,back,get,set){
  if(id<0)return
  const [hi,mid,lo,trim]=pathCloth[id]
  const dyes={'5591fa':hi,'4257cc':mid,'243979':lo,'57bd57':hi,'21835c':mid,'185057':lo,
    'f34641':trim,'ab2850':mid}
  if(id<3||id>5)dyes.ffdb63=trim
  for(let y=0;y<22;y++)for(let x=0;x<18;x++){
    const c=dyes[get(x,y)]
    if(c)set(x,y,c)
  }
  // Flame, wave, bolt, plumed visor, winged coronet, headband and hoods.
  const marks=[
    ['..t..','.tht.','tmwh.','.tt..'],
    ['...hh','..hwh','.hwtt','..hh.'],
    ['..ttt','.ttt.','tttt.','..t..','.t...'],
    ['..xx..','.xtthx','xthmx.','xmmx..','.xx...'],
    ['t...t...t','ht.hwh.th','.ttttttt.','..hhthh..'],
    ['x..x..','htthtx','.xthtx','...xx.'],
    ['....x','...xh','..xht','.xhtx','xhtx.','ttx..'],
    ['...x..','..xtxx','.xtthx','xtthx.','.xxx..'],
    ['..t..','.tht.','..t..']
  ]
  const colors={t:trim,x:'#35223a',h:hi,m:mid,w:'#ffffff',l:lo}
  function stamp(x,y,rows){
    rows.forEach((row,j)=>[...row].forEach((k,i)=>{if(colors[k])set(x+i,y+j,colors[k])}))
  }
  if(id===3||id===4){
    for(let y=1;y<=8;y++)for(let x=2;x<=17;x++){
      const c=get(x,y)
      if(c&&c!=='35223a')set(x,y,y===7?lo:x<8?hi:mid)
    }
    if(!back)stamp(side?6:4,7,[id===3?'hhhhmmtmmmmm':'ttttthwhtttt','xxxxxxxxxxxx'])
  }
  if(id===5){
    stamp(4,7,['ttttttttttttt','mmmmmmmmmmmmm'])
    stamp(1,8,marks[id])
  }else if(id===8){
    if(!back)stamp(side?11:6,11,[side?'mmmlmx':'mmmmmmmmm',side?'llllx':'lllllllll'])
    stamp(side?7:8,4,marks[id])
  }else stamp(id<3?5:id===3?7:id===4?6:2,id===4?4:id<3?2:0,marks[id])
}
