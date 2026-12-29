// Conservative 24-unit raster. No visited cell even touches a collision
// rectangle. Short exact legs link narrow destinations to this component.
()=>{
  const report={},fail=[]
  function test(k,v,id){if(v)report[k]=(report[k]||0)+1;else fail.push([k,id])}
  begin(0);resume()
  p.passage=7;passages.load();spawnEnemies()
  // Verify the closed approach before surveying the fully opened landscape.
  for(const {d,i} of relief.barriers){
    const a={x:d.x,y:d.y+160}
    Object.assign(p,a)
    test('inspect',interaction()?.[0]==='Inspect',d.name)
    walkStep(a,0,-120)
    test('blocked',a.y>=d.y+132&&relief.locked(d.id),d.name)
    p.side[i]=3
  }
  relief.sync()
  Object.assign(p,at(towns[0]));p.y+=108
  const step=24,w=WORLD_W/step,h=WORLD_H/step
  const cells=new Int32Array(w*h),queue=new Int32Array(w*h)
  for(const b of townBlocks){
    for(let j=Math.floor(b.y0/step);j<=Math.floor(b.y1/step);j++)
      cells.fill(-1,Math.floor(b.x0/step)+j*w,Math.floor(b.x1/step)+1+j*w)
  }
  const pt=n=>({x:(n%w+.5)*step,y:(Math.floor(n/w)+.5)*step})
  const id=o=>Math.floor(o.x/step)+Math.floor(o.y/step)*w
  const origin={x:p.x,y:p.y},root=id(origin)
  let count=1
  queue[0]=root;cells[root]=root
  for(let i=0;i<count;i++){
    const n=queue[i]
    for(const u of [n-w,n+w,n-1,n+1]){
      if(cells[u]||u%w<3||u%w>=w-3||u<w*3||u>=w*(h-3))continue
      cells[u]=n;queue[count++]=u
    }
  }
  function walk(a,b){
    let o={...a}
    const path=walkRoute(a,b)
    for(let i=0;path.advance&&i<200;i++)path.advance()
    if(path.advance)return false
    for(const m of path)walkStep(o,m.x-o.x,m.y-o.y)
    return dist(o,b)<.01
  }
  function reachable(o){
    if(dist(freePosition(o),o)>.01)return false
    let near=Infinity,goal
    const c=id(o)
    for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){
      const n=c+i+j*w
      if(cells[n]<=0)continue
      const d=dist(o,pt(n))
      if(d<near){near=d;goal=n}
    }
    if(!goal)return false
    // Trace the raster path back to the start using the real collision solver.
    let a=pt(goal)
    for(let n=goal;n!==root;){
      n=cells[n];const b=pt(n)
      walkStep(a,b.x-a.x,b.y-a.y)
      if(dist(a,b)>.01)return false
    }
    return walk(origin,a)&&walk(pt(goal),o)&&walk(o,pt(goal))
  }
  for(const k of country.stairs){
    const {U,N}=country,a={x:(k%N+.5)*U,y:(Math.floor(k/N)+1)*U+46}
    test('plateauApproaches',reachable(a),a)
  }
  for(const d of dungeons){
    const o=gateStep(d);Object.assign(p,o)
    const hiddenBefore=!isFound(d.id);test('gates are hidden until discovered',d.id===19||hiddenBefore&&nearestGate()!==d,d.name)
    p.found=p.found||{};p.found[d.id]=1
    test('gates',reachable(o)&&nearestGate()===d,d.name)
    delete p.found[d.id]
  }
  for(const [i,t] of towns.entries())if(i!==3)test('towns',reachable({x:t[0],y:t[1]+108}),i)
  for(const [i,g] of outposts.entries()){
    const o={x:g.x,y:g.y+54};Object.assign(p,o)
    test('outposts',reachable(o)&&interaction()?.[0]==='Camp',i)
  }
  for(const [i,r] of ruins.entries()){
    const o=at(r);Object.assign(p,o)
    test('wards',reachable(o)&&ruinAt()===i,i)
  }
  for(const [i,r] of treasures.entries()){
    const o=at(r);Object.assign(p,o)
    const ok=reachable(o)
    if(i<25){
      const gold=p.gold;interact()
      test('chests',ok&&p.loot.includes(i)&&p.gold>gold,i)
    }else{
      interact()
      test('entrances',ok&&inside?.cave?.loot===i,i)
      if(!inside)continue
      const before=p.gold
      inside.lit=[true,true]
      inside.target={x:96,y:76,action:true}
      for(let n=0;n<16;n++)moveRoom(0,0,.04)
      test('grottoRewards',p.gold>before&&p.loot.includes(i),i)
      const gold=p.gold;resume();leaveRoom()
      title();start(readSave())
      interact()
      if(inside){inside.y=76;useRoom()}
      test('reload',inside?.cave?.loot===i&&p.gold===gold&&p.loot.includes(i),i)
      leaveRoom()
    }
  }
  for(const e of enemies)test('enemySpawns',dist(e,freePosition(e))<.01,e.name||[e.x,e.y])
  for(const [i,q] of terraces.entries()){
    const [x,y,a,b,tier]=q,t=tileUnit
    for(const u of q.stairs){
      const bottom={x:x+u*t,y:y+(b+20)*t},top={x:bottom.x,y:y+(b-7)*t}
      test('stairs',walk(bottom,top)&&walk(top,bottom)&&elevationAt(top.x,top.y)===tier&&!terrainClear(bottom,top),i)
      if(q.rear&&u===a/2){
        const other={x:top.x,y:y-7*t}
        test('passes',walk(bottom,other)&&walk(other,bottom),i)
      }
    }
  }
  for(const line of roads.concat(gateTrails))for(let j=1;j<line.length;j++){
    const a=at(line[j-1]),b=at(line[j])
    const traveler={...a}
    walkStep(traveler,b.x-a.x,b.y-a.y)
    test('roads',terrainClear(a,b)&&dist(traveler,b)<.01,[a,b])
    const n=Math.ceil(dist(a,b)/26)
    for(let k=0;k<=n;k++){
      if(relief.depth(a.x+(b.x-a.x)*k/n,a.y+(b.y-a.y)*k/n)<40){
        test('wet road',false,[a,b]);break
      }
    }
  }
  return {report,fail,loot:p.loot,counts:{hills:terraces.length,ranges:rangesOfHills.length,pits:terrainPools.filter(q=>q.pit).length,pools:terrainPools.length},cells:count}
}
