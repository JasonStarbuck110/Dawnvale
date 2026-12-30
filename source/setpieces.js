// ---------------------------------------------------------------------------
// Landscape set pieces: rope-bridge gorge, waterfall, giant forest, jungle and
// an island village. Placed deterministically in empty country.
// ---------------------------------------------------------------------------
const setPieces=[]
function sampleOk(x,y){
  if(x<900||y<900||x>WORLD_W-900||y>WORLD_H-900)return false
  if(region(x,y)<0||overWater(x,y)||shore(x,y)<420)return false
  if(distanceTo(roads,x,y)<260||waterways.clearance(x,y)<310)return false
  if(towns.some(t=>Math.hypot(x-t[0],y-t[1])<1500))return false
  if(gateCoords.some(g=>Math.hypot(x-g[0],y-g[1])<750))return false
  if(outposts.some(o=>Math.hypot(x-o.x,y-o.y)<650))return false
  if(ruins.some(r=>Math.hypot(x-r[0],y-r[1])<650))return false
  if(errands.some(r=>Math.hypot(x-r[0],y-r[1])<550))return false
  if(crossings.some(r=>Math.hypot(x-r[0],y-r[1])<550))return false
  if(x<13000&&y>7200&&y<13200)return false
  return true
}
function findSite(rx,ry,regions,seed){
  const rand=randomStream(seed)
  for(let pass=0;pass<2;pass++)for(let n=0;n<4000;n++){
    const x=900+rand()*(WORLD_W-1800),y=900+rand()*(WORLD_H-1800)
    if(pass===0&&!regions.includes(region(x,y)))continue
    if(setPieces.some(s=>Math.hypot(s.x-x,s.y-y)<2300))continue
    let ok=true
    for(let i=-1;i<=1&&ok;i++)for(let j=-1;j<=1&&ok;j++)if(!sampleOk(x+i*rx,y+j*ry))ok=false
    if(ok)return {x:Math.round(x/16)*16,y:Math.round(y/16)*16}
  }
  return null
}
// Overlap adjoining solid slabs. A zero-width seam is otherwise considered
// a valid place for freePosition to recover a save between obstacles.
const R4=(x0,y0,x1,y1)=>({x0:x0-.01,y0:y0-.01,x1:x1+.01,y1:y1+.01,pieceBlock:true})
const defs=[
  {type:'gorge',name:'Hollowrift Gorge',rx:420,ry:820,regions:[2,3,0],seed:41,blocks:(x,y)=>[R4(x-150,y-760,x+150,y-48),R4(x-150,y+48,x+150,y+760)]},
  {type:'falls',name:'Veilfall Pool',rx:480,ry:520,regions:[0,2,5],seed:77,blocks:(x,y)=>[
    R4(x-400,y-470,x+400,y-250),R4(x-190,y-250,x-90,y-130),R4(x-420,y-130,x+130,y+30),R4(x+270,y-130,x+420,y+30)]},
  {type:'giant',name:'The Elderwood',rx:720,ry:640,regions:[0,2],seed:113,blocks:()=>[]},
  {type:'jungle',name:'Verdant Tangle',rx:800,ry:650,regions:[4,5,1],seed:151,blocks:()=>[]},
  {type:'sky',name:'Cloudperch',rx:700,ry:360,regions:[3,5,2],seed:199,blocks:()=>[]}
]
try{
  for(const d of defs){
    const s=findSite(d.rx,d.ry,d.regions,d.seed)
    if(s)setPieces.push({...d,...s,list:d.blocks(s.x,s.y)})
  }
}catch(e){console.error('setpieces',e)}
// --- sprites ----------------------------------------------------------------
function makeGiant(){
  const c=foeCanvas(64,100,({R,E})=>{
    R(24,60,16,36,'#6b4a2e');R(18,86,10,12,'#5a3a22');R(36,86,10,12,'#5a3a22');R(28,90,8,9,'#4a2f1c')
    E(32,28,30,22,'#2f7a38');E(14,40,14,14,'#3a8a40');E(50,40,14,14,'#3a8a40');E(32,14,20,12,'#46a04a');E(32,44,24,10,'#2a6a32')
  },({R,E})=>{
    for(let i=0;i<46;i++){const x=6+((i*37)%52),y=6+((i*23)%44);R(x,y,3,2,i%3?'#6cc058':'#9be07a')}
    for(let i=0;i<9;i++)R(26+(i%3)*4,64+i*3,1,3,'#4a2f1c')
    R(30,66,3,3,'#ffd36a');R(25,74,2,2,'#e9a857')
  })
  c.src=c.toDataURL();return c
}
function makeFern(){
  const c=foeCanvas(22,16,({R,L})=>{for(const [x,y] of [[2,4],[6,1],[11,0],[16,1],[20,4]])L(11,15,x,y,'#3aa04a',2)},({R})=>{R(10,12,3,3,'#2a7a38')})
  c.src=c.toDataURL();return c
}
// Keep the original discovery key and placement seed for existing saves.
const cloudperch=setPieces.find(s=>s.type==='sky')
function buildCloudperch(s){
  const T=tileUnit,X=u=>s.x+u*T,Y=v=>s.y+v*T
  // Two coves, an island and a low finger of the eastern bank. Negative
  // distance is water, so swimming and the drawn shore share one contour.
  waterways.addLake(s,(dx,dy)=>{
    const u=dx/T,v=dy/T
    const oval=(x,y,w,h)=>(Math.hypot((u-x)/w,(v-y)/h)-1)*Math.min(w,h)
    const water=Math.min(oval(-112,2,89,87),oval(-21,-6,143,98),oval(86,13,99,91),oval(8,58,64,48))
    const land=Math.min(oval(-31,-6,69,76),oval(28,-12,64,60),oval(200,-8,60,55))
    return Math.max(water,-land)*T
  })
  const deck=(u,v,w,h,bridge=false)=>docks.push([X(u),Y(v),w,h,bridge])
  deck(-213,-15,125,30,true)
  deck(78,-15,75,30,true)
  deck(-25,52,24,34)
  const paths=[
    [[-231,3],[-211,0],[161,0],[190,6],[216,23]],
    [[-44,0],[-44,-29]],[[38,0],[38,-28]],[[182,6],[182,-18]],
    [[-4,0],[-12,24],[-13,60]],[[-12,24],[-43,41]]
  ]
  gateSegments.push(...segments(paths.map(line=>line.map(([u,v])=>[X(u),Y(v)]))))
  // Reuse the autumn district's foundations, shadows and interiors without
  // registering another fast travel town or adding doors to Emberleaf's map.
  const plan=s.plan={i:5,x:Math.round(s.x/T),y:Math.round(s.y/T),l:-15,r:15,t:-8,b:8,
    grid:new Map(),gates:[],lots:[],objects:[],grounds:[]}
  function place(name,u,v,half=0,depth=0,flip=false){
    const x=X(u),y=Y(v),o=prop(name,x,y,0,0,flip)
    o.inTown=true
    plan.objects.push({name,u,v})
    if(half)townBlocks.push(R4(x-half*T,y-depth*T,x+half*T,y+4))
    return o
  }
  function house(kind,u,v,line){
    const w=art[kind].width,h=w===64?39:50
    const o=place(kind,u,v,w/2-2,h)
    o.door={x:o.x,y:o.y,kind,i:plan.i,site:s.name,line}
    doors.push(o.door)
    plan.lots.push({kind,u,v,w,h,style:'plaza'})
  }
  house('hut',-44,-29,'I chart these coves from my little boat. When the lake is still, the clouds look close enough to touch.')
  house('inn',38,-28,'You can hear the planks creak from here when someone crosses the bridge. Come in and rest your feet.')
  house('cottage',182,-18,'I row the apples across to the inn every autumn. The cook always saves me the first slice of pie.')
  place('well',-43,34,12,15)
  place('boat',20,87)
  place('barrel',-47,54,6,7)
  for(const [u,v] of [[-78,-15],[68,-15],[-32,59]])place('lantern',u,v,3,7)
  for(const [u,v] of [[-185,-55],[-162,-69],[-2,-49],[173,-50],[211,-39],
                       [-192,67],[-169,84],[-78,36],[50,36],[196,54],[176,73]]){
    place('autumn',u,v,8,12,u<0)
  }
  for(const [u,v] of [[-62,46],[-71,41],[31,37],[195,23],[-181,75]])place('bush',u,v)
  for(const [u,v,w,h] of [[-72,16,10,8],[9,17,22,11],[-31,23,8,7],[156,18,17,9]]){
    plan.grounds.push({kind:'flowers',u,v,w,h,color:0})
  }
  for(const [u,v] of [[-188,-35],[-148,80],[-103,24],[-81,-57],[91,25],[142,-37],[159,72],[65,99]]){
    prop('reeds',X(u),Y(v),52,0,u<0)
  }
  for(const [u,v] of [[-155,-38],[-118,56],[-58,78],[105,-36],[124,67],[59,69]])waterways.add('pads',X(u),Y(v))
  for(const [u,v] of [[-123,-66],[-184,42],[84,50],[136,37]])waterways.add('rocks',X(u),Y(v))
  const rand=randomStream(s.seed)
  for(let i=0;i<140;i++){
    const x=X(rand()*400-200),y=Y(rand()*210-105)
    if(overWater(x,y)&&waterways.bank(x,y)<-30)riverSparkles.push([x,y,rand()*TAU])
  }
}
const lastInit2=initTerrain
initTerrain=function(){
  for(const s of setPieces)townBlocks.push(...s.list)
  lastInit2()
  art.giant=art.giant||makeGiant();art.jungleFern=makeFern()
  const rand=randomStream(6001)
  for(const s of setPieces){
    const at=(dx,dy)=>({x:s.x+dx,y:s.y+dy})
    if(s.type==='giant'){
      for(let i=0;i<15;i++){
        const a=rand()*6.283,r=120+rand()*520,q=at(Math.cos(a)*r,Math.sin(a)*r*.85)
        if(s.props?.some(o=>Math.hypot(o.x-q.x,o.y-q.y)<170))continue
        const o=prop('giant',q.x,q.y,0);(s.props=s.props||[]).push(o)
        townBlocks.push({x0:q.x-34,x1:q.x+34,y0:q.y-26,y1:q.y+4})
      }
      for(let i=0;i<22;i++){const a=rand()*6.283,r=rand()*700,q=at(Math.cos(a)*r,Math.sin(a)*r*.85);prop('bush',q.x,q.y,0)}
    }
    if(s.type==='jungle'){
      for(let i=0;i<34;i++){const a=rand()*6.283,r=rand()*740,q=at(Math.cos(a)*r,Math.sin(a)*r*.8);prop(i%3?'palm':'jungleFern',q.x,q.y,0)}
      for(let i=0;i<30;i++){const a=rand()*6.283,r=rand()*760,q=at(Math.cos(a)*r,Math.sin(a)*r*.8);prop('jungleFern',q.x,q.y,0)}
    }
    if(s.type==='falls'){
      for(let i=0;i<5;i++)prop('rocks',s.x-380+i*190+rand()*50,s.y-200+rand()*60,0)
      prop('reeds',s.x+330,s.y+60,0);prop('reeds',s.x-440,s.y+50,0)
    }
    if(s.type==='gorge'){
      for(const dy of [-110,110]){prop('fence',s.x-215,s.y+dy,0);prop('fence',s.x+215,s.y+dy,0)}
    }
    if(s===cloudperch)buildCloudperch(s)
  }
  monuments.build()
  indexLand()
}
// --- ground painting (chunk space: 1 px = tileUnit world units) -------------
function paintSetPieces(g,x0,y0,size){
  const W0=x0*tileUnit,H0=y0*tileUnit,W1=(x0+size)*tileUnit,H1=(y0+size)*tileUnit
  for(const s of setPieces){
    if(s.x+s.rx+80<W0||s.x-s.rx-80>W1||s.y+s.ry+80<H0||s.y-s.ry-80>H1)continue
    const P=(wx,wy,ww,hh,col)=>{g.fillStyle=col;g.fillRect(Math.round(wx/tileUnit),Math.round(wy/tileUnit),Math.max(1,Math.round(ww/tileUnit)),Math.max(1,Math.round(hh/tileUnit)))}
    const B=(a,b,c,d,col)=>P(a,b,c-a,d-b,col)
    const rnd=randomStream(s.seed*7+Math.floor(x0)*3+Math.floor(y0))
    const blob=(cx,cy,rx,ry,col,n)=>{for(let i=0;i<n;i++){const a=rnd()*6.283,r=Math.sqrt(rnd());P(cx+Math.cos(a)*r*rx,cy+Math.sin(a)*r*ry,tileUnit*(1+Math.floor(rnd()*3)),tileUnit*(1+Math.floor(rnd()*2)),col)}}
    const rope=(xa,ya,xb,yb)=>{const n=Math.max(1,Math.round(Math.hypot(xb-xa,yb-ya)/tileUnit));for(let i=0;i<=n;i++){const t=i/n;P(xa+(xb-xa)*t,ya+(yb-ya)*t+Math.sin(t*3.14)*tileUnit*2,tileUnit,tileUnit,'#5a3a22');}}
    const deckH=(xa,xb,y,hw)=>{ // horizontal plank deck
      B(xa,y-hw-tileUnit*2,xb,y+hw+tileUnit*2,'#3a2418')
      for(let x=xa;x<xb;x+=tileUnit*4){B(x,y-hw,Math.min(xb,x+tileUnit*3),y+hw,((x/tileUnit)|0)%8?'#c58a4a':'#b47a3e');B(x,y-hw,Math.min(xb,x+tileUnit*3),y-hw+tileUnit,'#f0c27a')}
      for(const e of [y-hw-tileUnit*2,y+hw+tileUnit]){B(xa,e,xb,e+tileUnit,'#6e4a2c');for(let x=xa;x<xb;x+=tileUnit*10)B(x,e-tileUnit*3,x+tileUnit*2,e+tileUnit,'#4a2f1c')}
    }
    if(s.type==='gorge'){
      const {x,y}=s
      // chasm walls and depths
      B(x-190,y-800,x+190,y+800,'#7a6350')
      B(x-168,y-790,x+168,y+790,'#56443a');B(x-150,y-776,x+150,y+776,'#2e2538')
      B(x-120,y-760,x+120,y+760,'#1f1a2e');B(x-60,y-750,x+60,y+750,'#141022')
      for(let k=0;k<70;k++){const yy=y-760+rnd()*1520;B(x-150+rnd()*40,yy,x-60+rnd()*60,yy+tileUnit,'#3a3050')}
      for(let k=0;k<26;k++){const yy=y-740+rnd()*1480,xx=x-110+rnd()*220;B(xx,yy,xx+tileUnit*6,yy+tileUnit*2,'#ffffff22')}
      for(let k=0;k<90;k++){const side=k%2?1:-1,yy=y-780+rnd()*1560;B(x+side*(150+rnd()*30),yy,x+side*(160+rnd()*30),yy+tileUnit*3,rnd()<.5?'#8c7058':'#6a5444')}
      B(x-154,y-770,x-146,y+770,'#a88a68');B(x+146,y-770,x+154,y+770,'#a88a68')
      // rope bridge
      deckH(x-210,x+210,y,28)
      for(let xx=x-206;xx<x+206;xx+=tileUnit*8){B(xx,y-34,xx+tileUnit,y+34,'#7a5030')}
      B(x-212,y-44,x-196,y+44,'#4a2f1c');B(x+196,y-44,x+212,y+44,'#4a2f1c')
    }
    if(s.type==='falls'){
      const {x,y}=s
      // cliff
      B(x-440,y-490,x+440,y-230,'#5c5564');B(x-430,y-480,x+430,y-250,'#7a7480')
      for(let k=0;k<220;k++){const xx=x-430+rnd()*860,yy=y-480+rnd()*230;B(xx,yy,xx+tileUnit*(2+rnd()*4),yy+tileUnit,rnd()<.5?'#948ea0':'#4e4858')}
      B(x-440,y-250,x+440,y-232,'#3a3445')
      for(let k=0;k<80;k++){const xx=x-430+rnd()*860;B(xx,y-250,xx+tileUnit*2,y-232,'#6aa84a')}
      // plunge pool and falls channel
      blob(x-20,y-50,420,92,'#2a8fb8',1);B(x-420,y-130,x+130,y+30,'#1f7aa6');B(x-400,y-122,x+112,y+22,'#2d9cc6');B(x-380,y-110,x+90,y+8,'#46b9d8')
      B(x+270,y-130,x+420,y+30,'#1f7aa6');B(x+280,y-122,x+410,y+22,'#2d9cc6');B(x+130,y-30,x+270,y+10,'#2d9cc6')
      B(x-190,y-250,x-90,y-130,'#46b9d8')
      for(let k=0;k<60;k++){const xx=x-185+rnd()*90,yy=y-480+rnd()*350;B(xx,yy,xx+tileUnit,yy+tileUnit*(5+rnd()*8),rnd()<.5?'#ffffff':'#bfeeff')}
      B(x-200,y-480,x-80,y-250,'#9fdcf0aa')
      for(let k=0;k<44;k++)B(x-230+rnd()*150,y-170+rnd()*90,x-220+rnd()*160,y-160+rnd()*90,'#ffffffcc')
      // wooden bridge across the pool front
      B(x+130,y-100,x+270,y+20,'#2d9cc6')
      deckH(x+120,x+280,y-30,20)
      B(x+120,y-62,x+280,y+2,'#00000000')
      for(let k=0;k<5;k++){B(x+150+k*26,y-58,x+160+k*26,y+0,k%2?'#c58a4a':'#b47a3e')}
    }
    if(s.type==='giant'||s.type==='jungle'){
      const col=s.type==='giant'?['#2a6a34','#347a3c','#1f5a2c']:['#1f7a4a','#2a8a54','#16603c']
      for(let k=0;k<900;k++){const a=rnd()*6.283,r=Math.sqrt(rnd());B(s.x+Math.cos(a)*r*s.rx,s.y+Math.sin(a)*r*s.ry*.9,s.x+Math.cos(a)*r*s.rx+tileUnit*(2+rnd()*5),s.y+Math.sin(a)*r*s.ry*.9+tileUnit*(1+rnd()*3),col[k%3])}
      for(let k=0;k<160;k++){const a=rnd()*6.283,r=Math.sqrt(rnd());const cx=s.x+Math.cos(a)*r*s.rx,cy=s.y+Math.sin(a)*r*s.ry*.9;B(cx,cy,cx+tileUnit,cy+tileUnit,s.type==='giant'?'#d9a64a':'#ff8fb0')}
    }
    if(s.plan)drawDistrict(g,s.plan,(x,y,w,h)=>x+w<x0||y+h<y0||x>x0+size||y>y0+size)
  }
}
// first-visit banner
function siteBanner(){
  if(!p||delve||inside)return
  p.sites=p.sites||{}
  monuments.discover()
  for(const s of setPieces)if(!p.sites[s.type]&&Math.hypot(p.x-s.x,p.y-s.y)<Math.max(s.rx,s.ry)+250){p.sites[s.type]=1;note('You discovered '+s.name)}
}
const preSite=update
update=function(now,dt){siteBanner();preSite(now,dt)}
