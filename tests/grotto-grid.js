()=>{
  begin(0);resume()
  const g=grottos[0];Object.assign(p,{x:g.x,y:g.y+30});enterCave(g)
  let tried=0,stuck=[]
  for(let sx=27;sx<=165;sx+=9)for(let sy=65;sy<=124;sy+=6){
    if(rockHit(sx,sy))continue
    for(const [tx,ty] of [[grottoNook.x,grottoNook.y],[96,70],[96,122],[grottoLamps[0].x,grottoLamps[0].y+2],[grottoLamps[1].x,grottoLamps[1].y+2]]){
      inside.x=sx;inside.y=sy;tried++
      let done=false
      for(let i=0;i<3000;i++){inside.target={x:tx,y:ty};moveRoom(0,0,.05);if(Math.hypot(inside.x-tx,inside.y-ty)<3||(inside.kind!=='grotto')){done=true;break}}
      if(!done)stuck.push([sx,sy,tx,ty])
      if(!inside){enterCave(g)}
    }
  }
  return {tried,stuck:stuck.length,sample:stuck.slice(0,5)}
}
