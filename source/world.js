// ---------------------------------------------------------------------------
// Living world: swaying trees and plants, and footprints that match the ground.
// ---------------------------------------------------------------------------
const swayNames=new Set(['oak','blossom','fir','pine','autumn','palm','haunted','obsidian','bush','reeds','flowers','wheat','restoredOak','guardian'])
const swayAmount={bush:.7,reeds:1.3,flowers:1.0,wheat:1.1,palm:1.5,pine:.85,fir:.85}
const plainStamp=stampImage
stampImage=function(name,x,y,h,flip=false){
  if(!swayNames.has(name)||!art[name]||document.hidden)return plainStamp(name,x,y,h,flip)
  const now=performance.now(),k=swayAmount[name]??1
  const gust=Math.sin(now/3100+x*.0021)*.6+.4
  const lean=(Math.sin(now/(name==='reeds'||name==='wheat'?650:1050)+x*.017+y*.011)*gust*1.15)*k
  // Shared strip boundaries keep swaying foliage free of transparent seams.
  const img=art[name],m=ctx.getTransform(),scale=h*m.d/img.height
  const width=Math.round(scale*img.width),height=Math.round(scale*img.height)
  const left=Math.round(m.a*x+m.e-width/2),top=Math.round(m.d*y+m.f)-height
  ctx.save()
  ctx.imageSmoothingEnabled=false
  for(let row=0;row<img.height;row+=2){
    const end=Math.min(row+2,img.height),dy=Math.round(row*height/img.height)
    const dh=Math.round(end*height/img.height)-dy
    if(!dh)continue
    const dx=Math.round(lean*(1-row/img.height)**2*scale*1.2)*(flip?-1:1)
    ctx.setTransform(flip?-1:1,0,0,1,left+dx+(flip?width:0),top+dy)
    ctx.drawImage(img,0,row,img.width,end-row,0,0,width,dh)
  }
  ctx.restore()
}
// --- footprints ---------------------------------------------------------------
const prints=[]
let lastPrint=null,printSide=1
function groundKind(x,y){
  if(overWater(x,y))return 'water'
  if(typeof onStreet==='function'&&onStreet({x,y}))return null
  if(region(x,y)===3)return 'snow'
  if(distanceTo(roads,x,y)<60)return 'dust'
  return 'grass'
}
function trackPrints(now){
  if(!p||inside||delve)return
  if(!lastPrint)lastPrint={x:p.x,y:p.y}
  const d=Math.hypot(p.x-lastPrint.x,p.y-lastPrint.y)
  if(d>(overWater(p.x,p.y)?26:19)){
    const a=Math.atan2(p.y-lastPrint.y,p.x-lastPrint.x),kind=groundKind(p.x,p.y)
    printSide=-printSide
    if(kind)prints.push({x:p.x-Math.cos(a)*6-Math.sin(a)*5*printSide,y:p.y-Math.sin(a)*6+Math.cos(a)*3*printSide,a,kind,t:now,s:printSide})
    lastPrint={x:p.x,y:p.y}
    if(prints.length>46)prints.shift()
  }
}
function drawPrints(now){
  if(!prints.length||inside||delve)return
  const px=tileUnit
  for(const f of prints){
    const age=(now-f.t)/(f.kind==='water'?1500:f.kind==='snow'?5200:3200)
    if(age>=1)continue
    const pt=view({x:f.x,y:f.y}),fade=1-age
    ctx.save();ctx.globalAlpha=Math.min(1,fade*(f.kind==='dust'?.5:1.15))
    if(f.kind==='water'){
      const r=(4+age*16),sq=overhead?.55:.4
      ctx.strokeStyle='#eafcff';ctx.lineWidth=px*.8
      for(let i=0;i<2;i++){const rr=r*(1-i*.45);if(rr<1)continue;ctx.beginPath();ctx.ellipse(pt.x,pt.y-2,rr*1.3,rr*sq,0,0,7);ctx.stroke()}
    }else{
      const col=f.kind==='snow'?'#8fb2d6':f.kind==='dust'?'#9a7c52':'#3f7a2a'
      const lite=f.kind==='snow'?'#ffffff':f.kind==='dust'?'#c8aa78':'#a6dd6a'
      const sw=overhead?1:.7
      const bx=Math.round(pt.x/px)*px,by=Math.round(pt.y/px)*px
      ctx.fillStyle=col;ctx.fillRect(bx-px,by-px*1.5*sw,px*2,px*3*sw)
      ctx.fillRect(bx-px,by+px*2*sw,px*2,px*sw)
      ctx.fillStyle=lite;ctx.fillRect(bx-px,by-px*2.5*sw,px*2,px*sw*.9)
      if(f.kind==='grass'){ctx.fillStyle=lite;ctx.fillRect(bx-px*2,by-px*2*sw,px,px);ctx.fillRect(bx+px,by-px*2*sw,px,px)}
    }
    ctx.restore()
  }
}
const baseDrawCharacter=drawCharacter
drawCharacter=function(o,now){
  if(o===p){trackPrints(now);drawPrints(now)}
  baseDrawCharacter(o,now)
}
// --- hidden dungeons ------------------------------------------------------------
function isFound(id){
  if(id===19||!p)return true
  return !!(p.found&&p.found[id])||p.visits[id]>0||(p.clears[id]||0)>0
}
function rumorPoint(id){
  const d=dungeons[id],rand=randomStream(8800+id)
  const a=rand()*6.283,r=380+rand()*260
  return {x:d.x+Math.cos(a)*r,y:d.y+Math.sin(a)*r}
}
function makeHidden(d){
  const z=region(d.x,d.y)
  const pal=z===3?{rock:'#aac4dc',rock2:'#d7e8f5',leaf:'#dff0fa',leaf2:'#b8d6ea',vine:'#9ec4de'}
    :z===6?{rock:'#4c4458',rock2:'#6a5f7a',leaf:'#5a3d52',leaf2:'#76506a',vine:'#6a3a50'}
    :(z===1||z===2||z===4)?{rock:'#b79b6c',rock2:'#d4ba86',leaf:'#a8a640',leaf2:'#c8c25a',vine:'#8f9a3a'}
    :{rock:'#7a8278',rock2:'#9aa392',leaf:'#4c9a3c',leaf2:'#6cc058',vine:'#3f8a34'}
  const rand=randomStream(9100+d.id)
  const c=foeCanvas(80,64,({R,E})=>{
    E(40,48,34,15,pal.rock);E(26,40,18,14,pal.rock2);E(56,38,20,16,pal.rock);E(40,30,22,14,pal.rock2)
  },({R,E,L})=>{
    // the mouth: a dark crack half hidden behind growth
    E(40,50,9,11,'#1a1530');R(31,50,19,10,'#1a1530');E(40,43,5,4,'#2a2347')
    for(let i=0;i<5;i++){const x=30+i*5+Math.floor(rand()*3);L(x,38+Math.floor(rand()*4),x+Math.floor(rand()*3)-1,48+Math.floor(rand()*9),i%2?pal.vine:pal.leaf,1)}
    for(const [x,y,rx,ry] of [[24,56,8,5],[58,57,9,5],[34,58,6,4],[47,58,6,4],[40,36,10,5]]){E(x,y,rx,ry,pal.leaf);E(x-1,y-1,Math.max(2,rx-3),Math.max(1,ry-2),pal.leaf2)}
    for(let i=0;i<7;i++)R(18+Math.floor(rand()*44),52+Math.floor(rand()*10),1,1,pal.leaf2)
  })
  c.src=c.toDataURL();return c
}
const lastInit=initTerrain
initTerrain=function(){lastInit();for(const d of dungeons)if(d.id!==19&&!art['hid'+d.id])art['hid'+d.id]=makeHidden(d)}
function hiddenHint(d,now){
  const r=dist(p,d)
  if(r>440)return
  const k=1-r/440
  for(let i=0;i<2;i++){
    const phase=(i/2+now/3100)%1
    sparkle(d.x+Math.sin(phase*4+i*5)*30,d.y-14-phase*40,Math.sin(phase*Math.PI)*6*k+1,'#fff3b0')
  }
}
function discoverTick(){
  if(!p||delve||inside)return
  for(const d of dungeons){
    if(isFound(d.id))continue
    if(Math.abs(p.x-d.x)<175&&p.y>d.y-60&&p.y<d.y+190&&dist(p,{x:d.x,y:d.y+50})<190){
      p.found=p.found||{};p.found[d.id]=1
      note('You found a hidden entrance: '+d.name)
      const pt=view({x:d.x,y:d.y-40})
      FX.add({k:'burst',x:pt.x,y:pt.y,el:'holy',r:30,n:16,seed:0,dur:800,dg:false})
      save()
    }
  }
}
const preDiscoverUpdate=update
update=function(now,dt){discoverTick();preDiscoverUpdate(now,dt)}
function syncGates(){
  for(const d of dungeons)if(d.prop&&d.id!==19)d.prop.img=isFound(d.id)?'gate'+d.id:'hid'+d.id
}
setInterval(syncGates,250)
