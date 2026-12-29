// Travel follows the valleys between the two long rivers. One forest
// can span both sides of a pass, so zones are distinct from biomes.
const passages=(()=>{
  const U=country.U,N=country.N,H=WORLD_H/U
  const zones=new Uint8Array(N*H),edges=[],entrances=[],bins=new Map()
  const order=[0,4,5,1,2,6,7,3]
  const caps=[5,10,15,28,37,45,56,60]
  const jobs=[
    ['Flood debris','Defeat the Sluice Hydra in Briarbrook Sewers and report to Father. His crew can then clear the south road.','The south road is clear. Find Marin in Mossport.'],
    ['Landslide','Bring the harbor bell back to Marin in Mossport. The quarry crew will clear the pass north of Briarbrook.','The quarry crew cleared the pass north of Briarbrook. Find Rowan in Emberleaf. I’ll send the woodcutters to Rosehaven.'],
    ['Broken bridge','Return the amber seed to Rowan in Emberleaf. The woodcutters need sound timber to rebuild the mill bridges.','The mill bridges are repaired. Cross east to find Elder Mira in Sunmill.'],
    ['The tangled oak','Marin sends the woodcutters once you return the bell to Mossport. Deliver Father’s letter, report home and finish Elder Mira’s trial in Sunmill. Her seal frees the oak’s roots.','The oak has released the road. Meet Captain Fern in Rosehaven.'],
    ['Frozen pass','Meet Captain Fern, clear Moonpetal Shrine and return to her. The shrine flame melts the ice above Rosehaven.','The mountain pass is open. Find Una in Frostwatch.'],
    ['Storm tide','Return the sunstone to Una in Frostwatch. Her beacon guides the bridge crew through the storm.','The coastal crossings are safe. Find Prince Dorian in Tidefall.'],
    ['Nightspire ward','Bring the tide key back to Prince Dorian in Tidefall to break the ward across the northern roads.','Nightspire is open. Reach level 60 to enter Demon Castle.']
  ]
  // One focal point per overland crossing, including the side trails.
  // The third coordinate is the destination district. Bridges use crossings.
  const sites=[
    [4800,13110,1],[1701,12868,1],[4141,7772,2],
    [15456,9830,4],[15843,12287,4],[15744,14125,4],[16132,15355,4],[16994,17830,4],
    [14115,4836,5],[11517,4010,5],[23576,9412,7],[25920,9600,7]
  ]
  const row=y=>clamp(Math.floor(y/U),0,H-1)
  const column=x=>clamp(Math.floor(x/U),0,N-1)
  const zone=o=>zones[row(o.y)*N+column(o.x)]
  const locked=o=>!!o&&zone(o)>p.passage
  const level=(x,y,base=trailLevel(x,y))=>Math.min(base,caps[zone({x,y})])
  const town=i=>towns[order[i]][2]
  const roadName=()=>town(p.passage+1)
  const cut=(a,b,c,d)=>a+(b-a)*clamp(c/d,0,1)
  function survey(){
    const rivers=[0,1].map(id=>waterways.reaches.filter(r=>r.id===id))
    for(let j=0;j<H;j++){
      const y=(j+.5)*U
      const [west,east]=rivers.map(list=>{
        const s=list.find(r=>r.y+r.dy>=y)||list.at(-1)
        return cut(s.x,s.x+s.dx,y-s.y,s.dy)
      })
      for(let i=0;i<N;i++){
        const x=(i+.5)*U
        const bend=144*Math.sin(x/550)+86*Math.sin(x/320)
        let z
        if(x<west){
          z=y<7640+bend?2:y>12960+bend?1:0
        }else if(x>east){
          z=y<9650+bend?7:6
        }else if(y<cut(3790,5690,x-11000,6200)+bend){
          z=5
        }else{
          z=x>15600+240*Math.sin(y/840)+Math.max(0,y-12600)*.24?4:3
        }
        zones[j*N+i]=z
      }
    }
    // Overlap each joint so diagonal steps, recoil and boats cannot slip
    // through. Keep these joints independent of the spacing of trees and stones.
    const rand=randomStream(1917)
    function edge(x,y,a,b,vertical){
      if(a===b)return
      const low=Math.min(a,b),high=Math.max(a,b)
      const w=vertical?38:U/2+2,h=vertical?U/2+2:38
      const block={x0:x-w,x1:x+w,y0:y-h,y1:y+h,terrain:true,kind:'passage'}
      const wet=waterways.bank(x,y)<10||shore(x,y)<0||relief.depth(x,y)<0
      const road=distanceTo(roads,x,y)<76
      const span=wet&&crossings.find(([u,v])=>Math.abs(x-u)<122&&Math.abs(y-v)<105)
      const o={x,y,low,high,wet,road,span,seed:rand(),block}
      edges.push(o)
      const k=cell(x,y)
      if(!bins.has(k))bins.set(k,[])
      bins.get(k).push(o)
    }
    for(let j=0;j<H;j++)for(let i=0;i<N;i++){
      const k=j*N+i,a=zones[k]
      if(i)edge(i*U,(j+.5)*U,zones[k-1],a,true)
      if(j)edge((i+.5)*U,j*U,zones[k-N],a,false)
    }
    for(const site of sites){
      const [x,y,high]=site
      let best=U,closest
      for(const e of edges){
        if(e.high!==high||!e.road)continue
        const d=Math.hypot(x-e.x,y-e.y)
        if(d<best){closest=e;best=d}
      }
      if(closest){closest.site=site;entrances.push(closest)}
    }
    dressBanks()
  }
  const active=o=>o.low<=p.passage&&p.passage<o.high
  const broken=(x,y)=>p&&locked({x:x-240,y})!==locked({x:x+240,y})
  function nearbyEdges(o,r,fn){
    for(let i=Math.floor((o.x-r)/CHUNK);i<=Math.floor((o.x+r)/CHUNK);i++)
      for(let j=Math.floor((o.y-r)/CHUNK);j<=Math.floor((o.y+r)/CHUNK);j++){
        const list=bins.get(chunkKey(i,j))
        if(list)for(const e of list)if(active(e))fn(e)
      }
  }
  function near(o,r=143){
    let best
    nearbyEdges(o,r,e=>{
      const d=dist(o,e)
      if(d<r){best=e;r=d}
    })
    return best
  }
  function sync(){
    for(let i=townBlocks.length-1;i>=0;i--)if(townBlocks[i].kind==='passage')townBlocks.splice(i,1)
    for(const e of edges)if(active(e))townBlocks.push(e.block)
    obstacles.clear();indexLand()
    groundCache.clear();relief.invalidate();cachedX=-1e5
    target=null
  }
  function load(){
    // Older adventures retain the furthest district actually reached,
    // including mid-run saves and camps, without awarding any quests.
    if(p.passage==null){
      const seen=[p,...p.visited.map(i=>at(towns[i])),...p.camps.map(i=>outposts[i]),
        ...dungeons.filter(d=>p.visits[d.id]||p.clears[d.id]||p.found?.[d.id]),
        ...grottos.filter(g=>p.hollows[g.id]?.won),...p.loot.map(i=>treasures[i]&&at(treasures[i])),
        ...errands.flatMap((t,i)=>p.side[i]?[at(t)]:[]),
        ...setPieces.filter(s=>p.sites?.[s.type])]
      p.passage=Math.max(p.q>=5?7:p.q>=3?4:p.q>=2?3:0,...seen.filter(Boolean).map(zone))
      if(p.q&&p.clears[0])p.passage=Math.max(1,p.passage)
      if(p.clears[10]&&p.q>=4)p.passage=Math.max(5,p.passage)
    }
    advance()
    sync()
  }
  function advance(){
    // The two boss reports are recorded only in conversation. The four
    // errands already distinguish holding the item (2) from returning it (3).
    const done=[p.southRoad,p.side[0]===3,p.side[1]===3,p.q>=3&&!p.promises[0],
      p.shrineFlame,p.side[2]===3,p.side[3]===3]
    while(done[p.passage])p.passage++
  }
  function report(i){
    const before=p.passage
    if(i===0&&p.q&&p.clears[0])p.southRoad=true
    if(i===2&&p.q>=4&&p.clears[10])p.shrineFlame=true
    advance()
    if(before===p.passage)return ''
    sync()
    spawnEnemies()
    return '<p><b>✦ '+town(p.passage)+' road open</b><br>'+jobs[p.passage-1][2]+'</p>'
  }
  function due(i){
    return i===0&&p.passage===0&&p.clears[0]||i===2&&p.passage===4&&p.q>=4&&p.clears[10]
  }
  function step(){
    const n=p.passage
    if(n===7||!p.q||n>3&&p.q<4)return null
    if(n===0)return p.clears[0]?[returnTo(0),npcAt(0)]:['Clear Briarbrook Sewers',gateStep(dungeons[0])]
    if(n===1||n===2||n===5||n===6){
      const i=order[n],j=i-4
      if(p.side[j]===1)return ['Recover the '+errands[j][3],at(errands[j])]
      return [p.side[j]===2?returnTo(i):'Find '+towns[i][3]+' · '+town(n),npcAt(i)]
    }
    if(n===4&&p.q===4)return p.clears[10]?[returnTo(2),npcAt(2)]:['Clear Moonpetal Shrine',gateStep(dungeons[10])]
    return null
  }
  function guide(){
    p.route=p.seek=p.track=p.expedition.tracking=-1
    resume()
  }
  function inspect(dest,region){
    if(p.passage>=7)return
    const [name,why]=jobs[p.passage]
    const route=region>p.passage+1?'<small>Later · '+town(region)+'</small><p>'+jobs[region-1][1]+'</p>':''
    const place=dest||roadName()
    const next=mainObjective()
    show(place+' · Road closed','<small>Next road · '+roadName()+' · '+name+'</small><p>'+why+'</p>'+
      '<p><b>'+next+'</b></p><button class="gold" onclick="passages.guide()">Track requirement</button><p></p>'+route)
  }
  function deny(o){
    if(!locked(o))return false
    inspect(town(zone(o)),zone(o))
    return true
  }
  function tap(point){
    const e=near(point,72)
    if(!e&&!locked(point))return false
    const z=e?.high??zone(point)
    inspect(town(z),z)
    return true
  }
  // A broken span has intact approaches, exposed ends and open water in
  // the middle. It is rebuilt by the same state change as its collision.
  function bridge(x,y,planks,box){
    planks(x-50,y-17,25,34,false,true)
    planks(x+25,y-17,25,34,false,true)
    for(const side of [-1,1]){
      for(const dy of [-15,13]){
        for(let k=0;k<7;k++){
          const drop=Math.floor(5*(k/6)**2)
          box(x+side*(25-k*3),y+dy+drop,4,2,'#64362c')
          box(x+side*(25-k*3),y+dy+drop,4,1,'#ffd18a')
        }
      }
      for(let i=0;i<4;i++){
        const a=x+side*18,b=y-11+i*6
        const w=[4,9,6,3][side>0?3-i:i]
        const start=side>0?a+6-w:a-6
        box(start,b,w+1,6,'#653e35');box(start+1,b,w-1,4,'#d78e49');box(start+1,b,w-1,1,'#ffd38b')
      }
    }
  }
  function ward([x,y],now){
    // The ward joins the two posts, on both the road and the broken bridge.
    const t=now/470
    const sy=y+Math.round(4*Math.sin(t))
    glow(x,sy,94,'#bb41ecb0')
    for(let k=0;k<12;k++){
      const a=x-66+k*12,b=sy+Math.round(5*Math.sin(k*.6+t))
      ctx.fillStyle='#572169';ctx.fillRect(a-3,b-4,15,10)
      ctx.fillStyle='#f2a1ff';ctx.fillRect(a,b,12,4)
    }
    for(let r=-10;r<=10;r++){
      const w=3*(10-Math.abs(r))+3
      ctx.fillStyle='#301a53';ctx.fillRect(x-w,sy+r*3,w*2,3)
      if(w>6){ctx.fillStyle='#eb8dfc';ctx.fillRect(x-w+6,sy+r*3,w*2-12,3)}
      if(w>12){ctx.fillStyle='#7131a7';ctx.fillRect(x-w+12,sy+r*3,w*2-24,3)}
    }
    sparkle(x,sy,15,'#fff3b0')
  }
  // Plant the edges once. A stand can straddle several collision segments,
  // but a river, an existing wood or a pond already has its own silhouette.
  function dressBanks(){
    const planted=[]
    for(const e of edges){
      const {x,y,high,seed,site}=e
      const rand=randomStream(groundHash(x,y,631))
      const add=(img,u,v,h)=>{
        const o={img,x:x+u,y:y+v,h,flip:rand()<.5}
        e.plants??=[]
        e.plants.push(o)
        return o
      }
      if(site){
        const [a,b]=site,u=a-x,v=b-y
        const place=(img,i,j,h)=>add(img,u+i,v+j,h)
        if(high===1){
          if(a===4800){
            place('reeds',-155,6,46);place('reeds',-255,25,34)
            place('rocks',125,-20,29);place('bush',135,-32,47)
            place('reeds',-111,-10,37);place('reeds',78,0,32)
          }
          place('rocks',-70,35,32);place('rocks',-43,46,19)
          place('rocks',71,-77,20)
        }else if(high===2){
          for(const [i,j,h] of [[21,-17,71],[-54,14,51],[14,39,46],[59,15,29],[-33,53,18],[-95,-7,24]])
            place('rocks',i,j,h)
        }else if(high===4){
          place('restoredOak',0,28,a===15456?224:176)
          place('bush',-52,33,37);place('flowers',64,31,37)
        }else if(high===5){
          place('crystal',-54,-24,48);place('crystal',63,34,32)
        }else{
          place('obsidian',-91,15,102);place('obsidian',86,13,71)
        }
      }
      if(site||e.wet||e.span||country.at(x,y)===1||terrainPools.some(q=>
        Math.abs(q.x-x)<q.w*tileUnit/2+30&&Math.abs(q.y-y)<q.h*tileUnit/2+26))continue
      if(sites.some(([a,b])=>Math.hypot(a-x,b-y)<137))continue
      const zone=region(x,y),snow=zone===3
      const tree=(woods[zone]||woods[7])[0]
      const crowded=(a,b,r)=>{
        let full=false
        nearby(a,b,r,r,o=>{if(o.h>68)full=true})
        return full||planted.some(o=>Math.hypot(o.x-a,o.y-b)<r)
      }
      // Offset the crowns in both axes, then tuck low plants between them.
      const a=Math.round(rand()*72-36),b=Math.round(rand()*68-17)
      const clear=(u,v)=>!overWater(u,v)&&!puddleAt(u,v)&&!country.landing(u,v)&&
        country.at(u,v)!==1&&!terrainPools.some(q=>q.pit&&Math.abs(q.x-u)<q.w*tileUnit/2&&Math.abs(q.y-v)<q.h*tileUnit/2)
      if(clear(x+a,y+b+10)&&distanceTo(roads,x+a,y+b)>80&&!crowded(x+a,y+b,82)&&seed>.24){
        const trunk=seed>.91&&zone===-1?'pine':tree
        planted.push(add(trunk,a,b+10,Math.round(115+rand()*64)))
      }
      if(snow&&seed<.6&&crowded(x,y,64))continue
      const shrub=snow||zone===6||zone===4?'rocks':'bush'
      if(!crowded(x,y,51)||seed<.35){
        const dx=Math.round(rand()*26-13),dy=Math.round(rand()*38-4)
        if(clear(x+dx,y+dy))add(shrub,dx,dy,Math.round(36+rand()*31))
        const side=rand()<.5?-1:1
        for(let i=0;i<2;i++){
          const u=side*(26+Math.round(rand()*23)),v=Math.round(rand()*43-5)
          if(clear(x+u,y+v)&&distanceTo(roads,x+u,y+v)>45)
            add(i||snow||rand()<.6?shrub:'rocks',u,v,Math.round(27+rand()*22))
        }
      }
    }
  }
  // Terrain details are painted into the same native-pixel chunks as paths
  // and riverbanks. Rebuilding the road clears the marks with its collision.
  function paint(box,outside,x0,y0,size){
    if(!p||p.passage===7)return
    // Ground cover fills the gaps between crowns. Use the same palette as
    // the meadow, forest floor or snow immediately under the planting.
    const ox=(x0+size/2)*tileUnit,oy=(y0+size/2)*tileUnit
    nearbyEdges({x:ox,y:oy},CHUNK,e=>{
      if(!e.plants||e.site)return
      const u=Math.round(e.x/tileUnit),v=Math.round(e.y/tileUnit)
      if(outside(u-42,v-42,84,84))return
      const zone=region(e.x,e.y),colors=regionColors[zone]||regionColors[7]
      const r=randomStream(groundHash(u,v,67))
      for(const o of e.plants){
        const x=Math.round(o.x/tileUnit),y=Math.round(o.y/tileUnit),w=Math.round(o.h/6)+5
        for(let i=-7;i<=5;i++){
          const a=Math.round(w*Math.sqrt(1-(i+1)**2/50)+r()*3)
          box(x-a,y+i,a*2,1,colors[3]+'39')
        }
        for(let i=0;i<7;i++){
          const a=x+Math.round(w*(2*r()-1)),b=y+Math.round(r()*13-5)
          box(a,b,3,1,colors[1]);box(a+1,b-1,1,1,colors[2])
        }
      }
    })
    for(const e of entrances){
      if(!active(e))continue
      const [x,y,high]=e.site
      const X=Math.round(x/tileUnit),Y=Math.round(y/tileUnit)
      if(outside(X-62,Y-42,124,84))continue
      const put=(i,j,w,h,c)=>box(X+i,Y+j,w,h,c)
      const rand=randomStream(groundHash(x,y,32))
      const disk=(x,y,w,h,c)=>{
        for(let i=-h;i<=h;i++){
          const a=Math.round(w*Math.sqrt(1-(i/(h+.3))**2))
          put(x-a,y+i,2*a+1,1,c)
        }
      }
      if(high===1){
        // Runoff from the little basin has cut a narrow, silty channel.
        const main=x===4800
        for(let i=main?-55:-37;i<=40;i++){
          const mid=Math.round((main?-.47:.31)*i+2*Math.sin(i*.17)-(main?Math.max(0,-i-19)*1.08:0))
          const w=Math.round(Math.min((40-i)*.48,(i+(main?56:37))*.68,12+2*Math.sin(i*.23)+rand()*2))
          if(w<2)continue
          const top=mid-w
          // Leave the banks open where the runoff joins the pond.
          if(main&&i<-42){
            put(i,top,1,2*w,'#63d2c1')
            put(i,top+1,1,2*w-2,'#40b7cf')
            continue
          }
          put(i,top-3,1,2*w+6,'#89533059')
          put(i,top-1,1,2*w+3,'#945331')
          put(i,top,1,2*w,'#e6a55e')
          put(i,top+2,1,2*w-3,'#87e0c3')
          if(w>4)put(i,top+3,1,2*w-6,'#40b7cf')
          if(w>6&&i%9<4)put(i,top+4,1,1,'#b2f9dd')
        }
        // Snapped branch and the ringed end of the fallen trunk.
        const bark='#532f2b',slope=main?-.51:.31
        const branch=(a,b,dx,dy,n)=>{
          for(let layer=0;layer<2;layer++)for(let k=0;k<n;k++){
            const i=a+Math.round(k*dx),j=b+Math.round(k*dy)
            if(!layer)put(i-2,j-2,5,5,bark)
            else{put(i-1,j-1,3,3,'#ae6031');put(i,j-1,1,1,'#f5b65f')}
          }
        }
        branch(4,-4,.35,-1,16);branch(7,-13,1,-.4,9)
        branch(-7,4,.63,1,10)
        for(let i=-29;i<=(main?23:30);i++){
          const j=Math.round(slope*i)-3
          put(i,j-5,1,15,'#3d252755');put(i,j-6,1,14,bark)
          put(i,j-5,1,10,'#87432c');put(i,j-4,1,5,'#ba6834')
          put(i,j-4,1,1,'#f5b65f')
          if((i+30)%9<6)put(i,j+2,1,1,'#61332a')
          if(i>14||i>-12&&i<0){
            put(i,j-6,1,2+Math.floor(rand()*3),'#548c32')
            put(i,j-6,1,1,'#aece4c')
          }
        }
        const tip=main?23:-29,v=Math.round(tip*slope)-3
        disk(tip,v,5,7,bark);disk(tip,v,4,5,'#ffd185');disk(tip,v,3,4,'#b96131')
        disk(tip,v,2,3,'#eda653');put(tip-1,v-1,2,2,'#b96131')
      }else if(high===5){
        // Scalloped wind drifts with a blue, fractured face and a snow lip.
        for(const [a,b,w,h] of [[-23,-12,17,12],[4,-1,22,19],[24,12,15,11],[-10,2,13,10]]){
          for(let i=-w;i<=w;i++){
            const r=Math.sqrt(1-(i/(w+.1))**2)
            const v=b+Math.round(r*h*.6),d=Math.ceil(r*h*1.5+rand()*1.5)
            put(a+i,v-d,1,d+4,'#6083af');put(a+i,v-d,1,d+2,'#89bddc')
            put(a+i,v-d,1,d,'#b1e3f9')
            if(i%6<2)put(a+i,v-d,1,d,'#c8efff')
            put(a+i,v-d-1,1,Math.ceil(d*.53)+1,'#ffffff')
            if(i%9<3)put(a+i,v+4,1,1,'#afd6ee')
          }
        }
      }else{
        const earth=high===7?'#54344e':high===4?'#5a6430':'#8b4836'
        disk(0,1,28,12,earth+'58')
        for(let k=0;k<57;k++){
          const a=Math.floor(rand()*74)-37,b=Math.floor((rand()-.5)*(47-Math.abs(a)*.72))
          const w=1+Math.floor(rand()*4)
          put(a,b,w,2,earth+'ad')
          put(a,b,w-1,1,high===4?'#b7d450':high===7?'#c583e4':'#f1af54')
        }
      }
    }
  }
  function collect(items,visible,now){
    if(p.passage===7)return
    nearbyEdges(p,Math.max(W*1.2,groundEnd,front)+470,e=>{
      if(!visible(e.x,e.y))return
      if(e.plants)items.push(...e.plants)
      const {x,y,high,seed,wet,span,site}=e
      if(site&&high===7){anchor(e);ward(site,now)}
      if(!wet)return
      anchor(e)
      const dark=high===7
      for(let i=0;i<14;i++){
        const t=(now/1140+seed+i*.37)%1
        const a=x+Math.round(28*Math.sin(i*17+seed*30+t*3))
        const b=y+Math.round(((t+i*.21)%1-.5)*98)
        if(!overWater(a,b))continue
        ctx.fillStyle=dark?(i%3?'#bf8cfa':'#fff0fc'):(i%3?'#8df7fa':'#ffffff')
        ctx.fillRect(a,b,4+Math.floor(12*(1-t)),3)
      }
      if(span){
        if(dark&&Math.abs(y-span[1])<=U/2&&Math.abs(x-span[0])<=U/2)ward(span,now)
      }else if(seed>.82&&waterways.bank(x,y)<-45){
        items.push({img:'rocks',x,y:y+10,h:32+seed*16,flip:true})
      }
    })
  }
  const label=e=>e.span&&e.high!==7?'Broken bridge':e.wet&&!e.span?'Rapids':jobs[e.high-1][0]
  function pin(i){
    return locked(at(towns[i]))?'<i aria-hidden="true">×</i>':''
  }
  function chart(g){
    g.fillStyle='#14132d69'
    for(let j=0;j<H;j++){
      for(let i=0;i<N;){
        if(zones[j*N+i]<=p.passage){i++;continue}
        const a=i++
        while(i<N&&zones[j*N+i]>p.passage)i++
        g.fillRect(a*U,j*U,(i-a)*U,U+4)
      }
    }
    for(const o of edges)if(active(o)){
      g.fillStyle=o.road?'#ffe1a0':'#4c3044'
      g.fillRect(o.x-52,o.y-52,104,104)
      if(o.road){g.fillStyle='#b44c40';g.fillRect(o.x-38,o.y-38,76,76)}
    }
  }
  return {survey,zone,locked,level,load,report,due,step,inspect,guide,deny,tap,near,broken,bridge,collect,paint,sites,label,pin,chart,order,roadName}
})()
