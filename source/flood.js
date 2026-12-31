// The south road and the western ford are two low spots in the same floodplain.
// Depth is measured in art pixels. The shoreline, wading and ripples all sample
// the same field. The underlying path and pond survive the flood unchanged.
const flood=(()=>{
  const dam={x:4896,y:12941,high:1},bank={x:4778,y:12885}
  const pools=[
    {x:4360,y:13330,w:712,h:416,shore:bank},
    {x:1630,y:13060,w:448,h:364,shore:{x:1910,y:12488}}
  ]
  const T=tileUnit
  // Both banks of the main pool remain after the old raised road emerges.
  // The western ford empties completely.
  const drained=174
  let release=null,hook
  function pending(){
    const hasHook=b=>b.packs.some(pack=>pack.ironHook)
    return p.ground?.find(hasHook)||p.run?.rooms?.find(room=>room.ground?.some(hasHook))
  }
  function load(){
    release=null
    // A hero between killing the Hydra and speaking to Father in the last
    // release had no hook in the loot roll. Honor that completed fight.
    if(!p.passage&&!p.southRoad&&p.clears[0]&&!p.bag.ironHook&&!pending())p.bag.ironHook='bare'
  }
  function step(){
    if(p.bag.ironHook==='rigged')return ['Open the beaver dam',bank]
    if(p.bag.ironHook)return [returnTo(0),npcAt(0)]
    const drop=pending()
    if(drop)return ['Collect the Iron Hook',drop.packs?drop:gateStep(dungeons[0])]
    return ['Briarbrook Sewers · Iron Hook',gateStep(dungeons[0])]
  }
  function hint(){
    if(p.bag.ironHook==='rigged')return 'Follow the south road to the beaver dam. Use the hook to pull out the branches.'
    if(p.bag.ironHook)return 'Bring the Iron Hook to Father in Briarbrook. He can fit a rope to it.'
    if(pending())return 'Collect the Iron Hook from the Hydra’s spoils. If you left the sewers, look just outside the entrance.'
    return 'Defeat the Sluice Hydra in Briarbrook Sewers and bring its Iron Hook back to Father.'
  }
  const toolName=()=>p.bag.ironHook==='rigged'?'Iron Hook & Rope':'Iron Hook'
  function icon(){
    if(hook)return hook
    hook=document.createElement('canvas')
    hook.width=hook.height=16
    const g=hook.getContext('2d')
    const rows=[
      '         ###','        #yyb#','       #yb#yb#','       #y##yb#',
      '       #bbby#','      #ws###','     #wsd#','    #wsd#',
      '   #wsd#   #','  #wsd#   ##','  #ws#   #sd#','  #ws#  #wwd#',
      '  #ws####sd#','   #wssssd#','    #dddd#','     ####'
    ]
    const colors={'#':'#302036',y:'#ffe28d',b:'#c06a2e',w:'#f5ffff',s:'#a4d5e3',d:'#567498'}
    rows.forEach((row,y)=>[...row].forEach((v,x)=>{
      if(colors[v]){g.fillStyle=colors[v];g.fillRect(x,y,1,1)}
    }))
    return hook
  }
  const nearDam=()=>!p.passage&&dist(p,dam)<180&&!deep(p.x,p.y)
  const canPull=()=>nearDam()&&p.q&&p.bag.ironHook==='rigged'&&!inside&&!delve&&!downed
  function inspect(){
    if(!nearDam())return
    const action=canPull()?'<button class="gold" onclick="flood.pull()">Pull with the hook</button>':
      '<button class="gold" onclick="passages.guide()">Track requirement</button>'
    show('Beaver dam','<p>Last night’s rain filled the pond. Sticks and wet leaves have sealed its outlet, flooding both roads to Mossport. The crossing is too wide to swim and the current is too strong for a boat.</p>'+
      '<div class="gate-card">'+spriteTag(icon())+'<div><b>'+toolName()+'</b><br><small>'+
      (canPull()?'The rope is secure. One good pull should free the jam.':!p.q?'Ask Father in Briarbrook about the flooded road.':hint())+'</small></div></div><p>'+action+'</p>')
  }
  function tap(o){
    if(p.passage)return false
    if(dist(o,dam)<97){
      if(nearDam())inspect()
      else headFor(bank,inspect)
      return true
    }
    if(wet(o.x,o.y)){headFor(o);return true}
    return false
  }
  function pull(){
    if(!canPull())return
    p.southRoad=true
    delete p.bag.ironHook
    p.route=p.seek=p.track=p.expedition.tracking=-1
    passages.load()
    spawnEnemies()
    resetTravel()
    release={start:performance.now(),from:{x:p.x,y:p.y}}
    sound.fx('stepWood',.65)
    sound.fx('castWater',.78,.32,.46)
    resume()
  }
  function draining(now){
    if(!release)return false
    if(now-release.start<2250)return true
    release=null
    sound.fx('quest')
    show('The south road is clear','<p>The post is moving again. Find Marin in Mossport.</p><button class="gold" onclick="resume()">Continue</button>','')
    stories.play('post')
    return true
  }
  function basin(x,y,pad=0){
    return pools.find(q=>Math.abs(x-q.x)<q.w*T/2+pad&&Math.abs(y-q.y)<q.h*T/2+pad)
  }
  function roadX(y){
    const j=y<mossportRoad[2][1]?1:2
    const [a,b]=mossportRoad[j],[c,d]=mossportRoad[j+1]
    return a+(c-a)*(y-b)/(d-b)
  }
  function prepare(q){
    if(q.field)return
    const {w,h}=q
    q.field=new Int16Array(w*h)
    const west=q===pools[1]
    const road=west?null:segments([mossportRoad])
    if(!west)q.settled=new Int16Array(w*h)
    // The main flood runs from the wooded west bank to the foot of the
    // escarpment. The narrower western inlet bends with the old ford.
    // Calculate water height at each shore, not distance to the trees.
    // Otherwise swimmers can recover their breath along a submerged trunk.
    for(let i=0;i<w;i++){
      const x=q.x+(i-w/2)*T
      const bend=22*Math.sin(x/103)+13*Math.sin(x/49)+5*Math.cos(x/16)
      const north=west?12587+bend:12850+bend+84*Math.exp(-(((x-4800)/147)**2))-98*Math.exp(-(((x-3890)/145)**2))
      const south=west?13559+bend:13845+bend+42*Math.sin(x/241)
      for(let j=0;j<h;j++){
        const y=q.y+(j-h/2)*T,kind=country.at(x,y)
        const k=j*w+i
        if(kind===2){
          q.field[k]=-1000
          if(!west)q.settled[k]=-1000
          continue
        }
        const wave=23*Math.sin(y/87)+9*Math.sin(y/25)+4*Math.cos(y/9)
        const left=west?1470-(y-12500)*.58+wave:3180+(y-12800)*.53+wave
        const right=west?2190-(y-12500)*.56+wave:5460+wave
        const ripple=5*Math.sin(x/17+y/20)+3*Math.cos(y/6-x/11)+2*Math.sin(x/5+y/8)
        let d=Math.min(x-left,right-x,y-north,south-y)+ripple
        if(!west){
          // A narrow spillway leads back to the dam between two grassy banks.
          const outlet=12948+18*Math.sin((x-4910)/52)
          const width=28+Math.max(0,Math.abs(x-dam.x)-32)*.26
          const neck=Math.min(x-4750,width-Math.abs(y-outlet),
            65-Math.hypot(Math.max(0,x-5010),(y-outlet)*.6))
          const headland=12854+215*Math.exp(-(((x-4965)/142)**2))
          d=Math.min(d,y-headland+ripple)
          d=Math.max(d,neck+ripple*.45)
          d=Math.max(d,54-Math.hypot((x-4820)*.7,y-12975))
        }
        const grain=(groundHash(i,j,57)%13-6)*.09
        q.field[k]=Math.round(10*(d/T+grain))
        if(!west){
          // Use the same polyline as the path painter, including the elbow.
          // Leave a grassy verge with small inlets, never less than 18 pixels
          // from the center. Lower the outer waterline only a few pixels.
          const verge=24+3*Math.sin(y/53)+2*Math.cos(x/31)+ripple*.13
          const edge=closestLine(road,x,y)-Math.max(18,verge)
          q.settled[k]=Math.min(q.field[k]-28,Math.round(10*(edge+grain)))
        }
      }
    }
    q.canvas=document.createElement('canvas')
    q.canvas.width=w;q.canvas.height=h
  }
  function depth(q,x,y,level=0){
    prepare(q)
    const i=Math.floor((x-q.x)/T)+q.w/2,j=Math.floor((y-q.y)/T)+q.h/2
    return waterDepth(q,j*q.w+i,level)
  }
  function waterDepth(q,i,level){
    const d=q.field[i]/10-level
    return q.settled&&level?Math.max(d,q.settled[i]/10):d
  }
  function wet(x,y){
    if(!p)return false
    const q=basin(x,y)
    return !!q&&(!p.passage?depth(q,x,y)>0:q===pools[0]&&depth(q,x,y,drained)>0)
  }
  function height(x,y){
    const q=basin(x,y)
    return q?depth(q,x,y):-1000
  }
  function deep(x,y){
    return !p.passage&&height(x,y)>=10
  }
  // Finalize the meadow once after the seeded landscape is complete. Skipping
  // rolls during planting would reshuffle the woods elsewhere in older saves.
  // Forest cells still form the banks. The open bed has only flat ground marks,
  // so a moving waterline reveals them pixel by pixel.
  function layOutMeadow(){
    const removed=new Set()
    const wild=new Set(['oak','pine','bush','flowers','rocks'])
    for(const q of pools){
      nearby(q.x,q.y,q.w*T/2,q.h*T/2,o=>{
        if(!wild.has(o.img)||o.inTown||country.at(o.x,o.y))return
        if(height(o.x,o.y)>0||dist(o,dam)<85)removed.add(o)
      })
    }
    for(const o of removed){
      const group=cells.get(cell(o.x,o.y))
      group.splice(group.indexOf(o),1)
    }
    for(let i=townBlocks.length-1;i>=0;i--){
      if(removed.has(townBlocks[i].plant))townBlocks.splice(i,1)
    }
    // The pond replaces any small wading pool it covers.
    for(let i=terrainPools.length-1;i>=0;i--){
      const q=terrainPools[i]
      if(basin(q.x,q.y)!==pools[0]||height(q.x,q.y)<0)continue
      if(q.pit){
        const k=townBlocks.findIndex(b=>b.pit&&b.terrain&&Math.abs(b.x0-(q.x-q.w*T/2))<1&&Math.abs(b.y0-(q.y-q.h*T/2))<1)
        if(k>=0)townBlocks.splice(k,1)
      }
      terrainPools.splice(i,1)
    }
    // Shoreline reeds belong to the landscape even when the road is open.
    for(const y of [13035,13192,13217,13408,13568,13590,13760]){
      const mid=roadX(y)
      const side=Math.sin(y*.042)>0?1:-1
      for(let n=16;n<40;n++){
        const x=Math.round(mid+side*T*n)
        if(depth(pools[0],x,y,drained)<.3)continue
        prop('reeds',x,y,35+y%11,0,y%2===0)
        break
      }
    }
    for(const [x,y,h] of [[4660,12885,42],[4679,12896,36],[4985,12903,39],
      [5071,12953,45],[4323,12831,43],[4348,12839,37],
      [1785,12586,40],[1759,12592,34],[1916,12604,42]]){
      prop('reeds',x,y,h,0,x%2===0)
    }
  }
  function chart(g){
    for(const q of pools){
      if(p.passage&&q===pools[1])continue
      g.drawImage(water(q,p.passage?drained:0),q.x-q.w*T/2,q.y-q.h*T/2,q.w*T,q.h*T)
    }
  }
  function colors(){
    return ['#629a4b','#985b37','#edffbb','#82e4d7','#55cdda','#3baddb','#3796d1','#347fc5'].map(shade)
  }
  // One pixel of water. The flood canvas and the pond layer share this, so
  // the last frame of the drain and the settled pond match exactly.
  function waterPixel(d,x,y,a,b,west,palette){
    const r=groundHash(x>>2,y>>1,76)%23
    const k=d<-1?0:d<0?1:d<1?2:d<3?3:d<6?4:d<10?5:d<25?6:7
    const gap=(west?Math.abs(a-2050+(b-12360)*790/1150):Math.abs(a-roadX(b)))+(r-6)*.85
    const color=palette[k>3&&r===1?k-1:k]
    const alpha=gap<54&&k>2&&d<20?Math.min(255,97+d*8+(gap>42?24:0)):255
    return (color&0xffffff)|(alpha<<24)
  }
  function water(q,level){
    prepare(q)
    if(q.level===level)return q.canvas
    q.level=level
    const g=q.canvas.getContext('2d'),im=g.createImageData(q.w,q.h)
    const data=new Uint32Array(im.data.buffer)
    const west=q===pools[1]
    const palette=colors()
    for(let i=0;i<data.length;i++){
      const x=i%q.w,y=Math.floor(i/q.w)
      const a=q.x+T*(x-q.w/2),b=q.y+T*(y-q.h/2)
      const d=waterDepth(q,i,level)
      if(d<-2)continue
      data[i]=waterPixel(d,x,y,a,b,west,palette)
    }
    g.putImageData(im,0,0)
    return q.canvas
  }
  function drawPool(q,level,now){
    const layer=water(q,level)
    const x=q.x-q.w*T/2,y=q.y-q.h*T/2
    if(overhead){
      anchor(q)
      ctx.drawImage(layer,x,y,q.w*T,q.h*T)
    }else{
      for(let j=0;j<q.h;j++){
        const v=y+j*T
        anchor({x:q.x,y:v})
        ctx.drawImage(layer,0,j,q.w,1,x,v,q.w*T,T+1)
      }
    }
    for(let i=0;i<q.w*q.h/360;i++){
      const t=(now/1900+i*.381)%1
      const a=x+T*(groundHash(i,3,17)%(q.w-14)+t*9),b=y+T*(groundHash(i,2,76)%q.h)
      if(Math.abs(a-p.x)>W||Math.abs(b-p.y)>Math.max(groundEnd,front)+80||depth(q,a,b,level)<3)continue
      anchor({x:a,y:b})
      const w=Math.round(5*Math.sin(t*Math.PI))
      ctx.fillStyle=i%3?'#7ae8f3':'#eafffc'
      ctx.fillRect(a,b,T*w,T)
      if(i%9===0)sparkle(a,b,2*w,'#efffff')
    }
  }
  function drawDam(t,now){
    anchor(dam)
    const {x,y}=dam
    const box=(a,b,w,h,c)=>{
      ctx.fillStyle=c
      ctx.fillRect(x+Math.round(a)*T,y+Math.round(b)*T,w*T,h*T)
    }
    const wood='#542e29'
    // Crosswise sticks, forked ends and pockets of packed mud.
    for(let j=-6;j<22;j++){
      const w=7+Math.round(2*Math.cos(j*.4))
      if(j<12&&j>-4&&t>.18)continue
      box(-w-j*.29,j,w*2,1,'#45312c')
      box(-w-j*.29+1,j,w*2-2,1,j%3?'#815133':'#ad6436')
    }
    const stick=(a,b,l,s,r)=>{
      const moving=b>-8&&b<10
      const drift=moving?clamp((t-.07-r*.09)*2.4,0,1):0
      if(drift===1)return
      a+=drift*(31+r*10);b+=drift*(r*12+1)
      for(let pass=0;pass<2;pass++)for(let j=0;j<l;j++){
        const u=a+s*j+Math.sin(j*.27+r*12)*.8,v=b+j
        if(!pass)box(u-2,v-1,5,3,wood)
        else{
          box(u-1,v,3,1,r>.45?'#a0542b':'#bf7637')
          if(j%7!==3)box(u-1,v,1,1,'#eaac54')
        }
      }
      box(a-1,b-1,3,2,'#ffcf78');box(a,b,1,1,'#a66435')
    }
    for(const [i,s] of [[-6,-.3],[2,-.5],[7,-.3],[-9,.3],[6,-.64]])stick(i,-10,12,s,.4)
    for(const [i,s] of [[-10,.28],[0,-.61],[6,-.69],[3,.23],[-4,-.28]])stick(i,10,13,s,.75)
    stick(-7,-6,19,.55,.4);stick(8,-5,17,-.96,.8);stick(0,-5,19,-.25,.1)
    for(let i=0;i<12;i++){
      const k=i*2-4
      if(k<12&&t>.18)continue
      box(-8-k*.27,k,3,2,'#668f39');box(-8-k*.27,k,2,1,'#bfdd57')
    }
    if(!t){
      // A beaver paddles near the dark side of the dam, with a flat tail,
      // a cream muzzle and a little wake. It dives as the jam breaks.
      const a=-36+Math.sin(now/960)*5,b=10+Math.sin(now/370)
      const wash='#9befe8'
      box(a-12,b+1,22,2,wash);box(a-4,b+4,9,1,wash)
      box(a-12,b-2,10,4,'#46303a');box(a-11,b-1,6,2,'#795147')
      box(a-7,b-4,13,6,wood);box(a-5,b-6,10,6,wood)
      box(a-5,b-4,10,5,'#a3542a');box(a-3,b-5,9,2,'#d6863e')
      box(a,b-8,4,4,wood);box(a+2,b-7,6,7,wood)
      box(a+1,b-6,6,5,'#c07632');box(a+5,b-4,5,4,wood)
      box(a+5,b-3,4,3,'#ffd18a');box(a+8,b-4,2,2,'#332136')
      box(a+4,b-6,2,3,'#332136');box(a+4,b-6,1,1,'#fffce4')
      box(a+7,b,2,2,'#fff7d2');box(a-8,b+1,13,1,'#69ccd8')
    }
    if(t>0&&t<.27){
      const a=(release.from.x-x)/T,b=(release.from.y-y-48)/T
      for(let j=0;j<65;j++){
        const u=a*j/64,v=b*j/64+Math.sin(j*Math.PI/64)*(4-t*15)
        box(u,v,1,2,wood);box(u,v,1,1,'#ffd184')
      }
    }
    if(t>.18&&t<.77){
      for(let i=0;i<24;i++){
        const a=(now/12+i*5.7)%33
        box(a,1+Math.sin(i*3+a*.28)*5,2+i%4,1,i%2?'#9cecff':'#ffffff')
      }
    }
    if(!release&&p.bag.ironHook==='rigged')alertIcon(x,y-66,now,'!')
  }
  function draw(now){
    const t=release?clamp((now-release.start)/2250,0,1):p.passage?1:0
    ctx.save()
    for(const q of pools){
      if(t===1&&q===pools[1])continue
      if(Math.abs(q.x-p.x)>W*1.2+q.w*T/2||Math.abs(q.y-p.y)>Math.max(groundEnd,front)+q.h*T/2)continue
      const level=Math.floor(drained*clamp((t-.16)/.84,0,1)**1.4)
      drawPool(q,level,now)
      if(q===pools[0]&&t<.55)drawDam(t,now)
    }
    ctx.restore()
  }
  return {dam,step,load,icon,hint,toolName,pending,nearDam,inspect,tap,pull,basin,wet,deep,layOutMeadow,chart,draining,draw}
})()
