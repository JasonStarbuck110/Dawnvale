()=>{
  begin(0);resume()
  const g=grottos[0];Object.assign(p,{x:g.x,y:g.y+30});p.loot=p.loot.filter(i=>i!==g.loot);enterCave(g)
  inside.lit=[true,true];spawnBat(0)
  const full=stats()[1]
  inside.bats[0].x=inside.x;inside.bats[0].y=inside.y;inside.bats[0].next=0
  p.hp=1
  for(let i=0;i<5&&inside;i++)tickBats(.05)
  if(!downed)throw Error('Fatal hit did not start the cave defeat animation')
  update(downed.start+defeatDuration-1,.01)
  if(!inside||p.hp>0)throw Error('Cave rescue before animation finished')
  update(downed.start+defeatDuration,.01)
  return {left:!inside,hp:p.hp,full}
}
