import re,sys
src='/home/claude/work/zip/Dawnvale.html'
dst='/home/claude/work/build/Dawnvale.html'
s=open(src,encoding='utf-8').read()
core=open('/home/claude/work/geo/range.js').read()
world=open('/home/claude/work/geo/range-world.js').read()
def once(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:80])
    s=s.replace(old,new,1)

# 1. modules before makeScenery
once("function makeScenery(){\n","// ---- Geography-first mountain mountains: shape, geometry, placement, drawing ----\n"+core+"\n"+world+"\nfunction makeScenery(){\n")

# 2. stage 2 call, after the protected footprints and the clear() test exist
once("  // Siblings may overlap to make a copse.","  // Stage 2: geography. Major landforms claim their ground before any scenery.\n  layMountains({clear,reserve})\n  // Siblings may overlap to make a copse.")

# 3. collision blocks and caches in initTerrain
once("  for(const [x,y,w,h] of terraces){\n    const t=tileUnit, gap=12, mid=w/2;","  townBlocks.push(...rangeBlocks());\n  for(const [x,y,w,h] of terraces){\n    const t=tileUnit, gap=12, mid=w/2;")
once("  upper.filter((_,i)=>i%5===0).forEach(([x,y,w,h])=>treasures.push([x+w*tileUnit/2,y+h*tileUnit/2]));\n}",
"""  // Exactly nine elevated caches keep IDs 16-24 stable across world versions. They
  // are spread across the knolls; summits of the new mountains fill any shortfall.
  const spots=[]
  for(let k=0;k<9&&upper.length;k++){const [x,y,w,h]=upper[Math.floor(k*upper.length/9)];spots.push([x+w*tileUnit/2,y+h*tileUnit/2])}
  for(const pt of rangeSummitPoints()){if(spots.length>=9)break;spots.push(pt)}
  treasures.push(...spots)
  terrainRects=townBlocks.filter(r=>r.terrain);terrainGrid=boxGrid();terrainGrid.sync(terrainRects)
}
let terrainRects=[],terrainGrid=null""")

# 4. drawing
once("  for(const district of districts)drawDistrict(g,district,outside)","  for(const rg of mountains)paintRange(g,rg,box,x0,y0,size)\n  for(const district of districts)drawDistrict(g,district,outside)")

# 5. elevation + terrainClear
once("level=Math.max(level,tier);}\n  return level;\n}","level=Math.max(level,tier);}\n  return Math.max(level,rangeElevation(x,y));\n}")
once("  for(const r of townBlocks){\n    if(!r.terrain)continue;\n    let lo=0,hi=1;",
"  const list=terrainGrid?terrainGrid.near(Math.min(a.x,b.x),Math.min(a.y,b.y),Math.max(a.x,b.x),Math.max(a.y,b.y)):townBlocks;\n  for(const r of list){\n    if(!r.terrain)continue;\n    let lo=0,hi=1;")

# 6. navigation: use a spatial grid once the world has thousands of walls
once("  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)\n\n  // A saved position may lie",
"""  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
  // Large wall sets (the overworld) are queried through a grid; small ones directly.
  let grid=null
  const pool=(a,z)=>{
    if(boxSet.length<600)return boxSet
    if(!grid)grid=boxGrid()
    grid.sync(boxSet)
    return grid.near(Math.min(a.x,z.x),Math.min(a.y,z.y),Math.max(a.x,z.x),Math.max(a.y,z.y))
  }

  // A saved position may lie""")
once("    if(!boxSet.some(b=>inside(p,b)))return p\n    const columns","    if(!pool(p,p).some(b=>inside(p,b)))return p\n    const columns")
once("    const hit=firstHit(start,end,boxSet)\n    if(hit){","    const hit=firstHit(start,end,pool(start,end))\n    if(hit){")
once("      const stop=firstHit(hit,end,boxSet)\n      if(stop){end.x=stop.x;end.y=stop.y}","      const stop=firstHit(hit,end,pool(hit,end))\n      if(stop){end.x=stop.x;end.y=stop.y}")
once("        const hit=firstHit(a,b,boxSet)\n        if(hit&&!known.has(hit.box))","        const hit=firstHit(a,b,pool(a,b))\n        if(hit&&!known.has(hit.box))")
open(dst,'w',encoding='utf-8').write(s)
print('patched',len(s))
