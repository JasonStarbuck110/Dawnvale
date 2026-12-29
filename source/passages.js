// Travel follows the valleys between the two long rivers. One forest
// can span both sides of a pass, so zones are distinct from biomes.
const passages=(()=>{
  const U=country.U,N=country.N,H=WORLD_H/U
  const zones=new Uint8Array(N*H),edges=[],bins=new Map()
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
    // through. The same short segments supply art, collision and inspection.
    const rand=randomStream(1917)
    function edge(x,y,a,b,vertical){
      if(a===b)return
      const low=Math.min(a,b),high=Math.max(a,b)
      const w=vertical?38:U/2+2,h=vertical?U/2+2:38
      const block={x0:x-w,x1:x+w,y0:y-h,y1:y+h,terrain:true,kind:'passage'}
      const wet=waterways.bank(x,y)<10||overWater(x,y)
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
          const drop=Math.floor(5*Math.sin(k*.48))
          box(x+side*(25-k*3),y+dy+drop,3,2,'#64362c')
          box(x+side*(25-k*3),y+dy+drop,3,1,'#ffd18a')
        }
      }
      for(let i=0;i<4;i++){
        const a=x+side*(21-2*(i%2)),b=y-11+i*6
        box(a-2,b,6,6,'#653e35');box(a-1,b,4,4,'#e9a853');box(a-1,b,4,1,'#ffd38b')
      }
    }
  }
  function ward(e,now){
    // A pulsing rune hangs between the two ruined bridge ends.
    const [x,y]=e.span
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
  function collect(items,visible,now){
    if(p.passage===7)return
    nearbyEdges(p,Math.max(W*1.2,groundEnd,front)+470,e=>{
      if(!visible(e.x,e.y))return
      const {x,y,high,road,seed,wet,span}=e
      const add=(img,dx,dy,h)=>items.push({img,x:x+dx,y:y+dy,h,flip:seed<.5})
      const shift=Math.round(seed*34-17)
      if(wet){
        // Foam follows the current even in the gap between the bridge ends.
        anchor(e)
        const dark=high===7
        for(let i=0;i<20;i++){
          const t=(now/1140+seed+i*.37)%1
          const a=x+Math.round(28*Math.sin(i*17+seed*30+t*3))
          const b=y+Math.round(((t+i*.21)%1-.5)*98)
          if(!overWater(a,b))continue
          ctx.fillStyle=dark?(i%3?'#bf8cfa':'#fff0fc'):(i%3?'#8df7fa':'#ffffff')
          ctx.fillRect(a,b,4+Math.floor(12*(1-t)),3)
        }
        if(span&&Math.abs(y-span[1])<80){
          if(dark&&Math.abs(y-span[1])<=U/2&&Math.abs(x-span[0])<=U/2)ward(e,now)
          return
        }
        if(dark)add('obsidian',shift,18,86+seed*52)
        else if(high===5)add('crystal',shift,25,72+seed*49)
        else if(seed>.56)add('rocks',shift,18,34+seed*33)
        return
      }
      if(road&&high===4){
        add('restoredOak',0,39,244)
      }else if(high===5){
        add('crystal',-12+shift,27,114+seed*62);add('crystal',33,44,65+seed*13)
      }else if(high===7){
        add('obsidian',shift,24,148+seed*48);add('crystal',29,41,59)
      }else if(road||high===6){
        add('rocks',-12+shift,15,83+seed*20);add('rocks',25,40,54+seed*16)
      }else{
        const tree=high===2?'autumn':high===4?'blossom':'oak'
        add(tree,shift,19,135+seed*35)
        if(seed>.45)add(seed<.8?'bush':'rocks',20,42,44+seed*10)
      }
    })
  }
  function signs(){
    const e=near(p,298)
    if(!e)return
    anchor(e)
    const name=e.high===7?'Dark ward':e.span?'Broken bridge':e.wet?'Rapids':e.high===4?'Tangled oak':e.high===5?'Ice wall':'Landslide'
    const below=p.y<e.y-38
    signText(e.x,e.y+(below?110:e.high===4&&e.road?-230:-155),name+' · '+town(e.high))
  }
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
  return {survey,zone,locked,level,load,report,due,step,inspect,guide,deny,tap,near,broken,bridge,collect,signs,pin,chart,order,roadName}
})()
