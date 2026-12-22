()=>{
  const res={fail:[],ok:0}
  begin(0);resume()
  for(const g of grottos){
    Object.assign(p,{x:g.x,y:g.y+30});p.nooks=[];p.loot=p.loot.filter(i=>i!==g.loot)
    enterCave(g)
    if(!inside){res.fail.push(['enter',g.name]);continue}
    function walkTo(tx,ty){
      for(let i=0;i<2000;i++){inside.target={x:tx,y:ty};moveRoom(0,0,.05);if(Math.hypot(inside.x-tx,inside.y-ty)<2)return true;if(!inside.target&&Math.hypot(inside.x-tx,inside.y-ty)>=2)return false}
      return false
    }
    const nook=walkTo(grottoNook.x,grottoNook.y)
    const act=roomInteraction()
    const nookOk=nook&&act&&act[0]==='Search'
    if(nookOk){useRoom();if(!p.nooks.includes(g.loot))res.fail.push(['nookpay',g.name])}
    else res.fail.push(['nook',g.name,inside.x,inside.y,act])
    // The sealed chest must refuse until both lanterns are lit.
    inside.x=96;inside.y=60
    openCaveChest()
    if(p.loot.includes(g.loot))res.fail.push(['sealedOpened',g.name])
    for(const [n,l] of grottoLamps.entries()){
      if(!walkTo(l.x,l.y+2)){res.fail.push(['lamp',g.name,n]);continue}
      const a=roomInteraction()
      if(!(a&&a[0]==='Light'))res.fail.push(['lampAct',g.name,n,a])
      else useRoom()
    }
    if((inside.bats||[]).length!==2)res.fail.push(['bats',g.name,(inside.bats||[]).length])
    inside.x=96;inside.y=60
    openCaveChest()
    if(p.loot.includes(g.loot))res.fail.push(['batGuardOpened',g.name])
    // Bats must chase without entering rocks, then fall to ordinary attacks.
    inside.x=96;inside.y=124
    for(let i=0;i<400&&inside;i++){tickBats(.05);p.hp=stats()[1]}
    if(inside.bats.some(b=>!isFinite(b.x)||rockHit(b.x,b.y)))res.fail.push(['batPath',g.name])
    let t=1000
    for(let i=0;i<60&&inside.bats.length;i++){
      const b=inside.bats[0];inside.x=b.x;inside.y=Math.min(124,b.y+8);last=0;t+=2000
      roomAttack(t)
    }
    if(inside.bats.length)res.fail.push(['batsAlive',g.name])
    const chest=walkTo(96,52+14)
    inside.x=96;inside.y=60
    const a2=roomInteraction()
    if(!(a2&&a2[0]==='Open'))res.fail.push(['chest',g.name,a2])
    useRoom()
    if(!p.loot.includes(g.loot))res.fail.push(['chestpay',g.name])
    inside.x=96;inside.y=123
    const a3=roomInteraction()
    if(!(a3&&a3[0]==='Leave'))res.fail.push(['leave',g.name,a3])
    leaveRoom()
    if(inside)res.fail.push(['stillInside',g.name])
    res.ok++
  }
  return res
}

