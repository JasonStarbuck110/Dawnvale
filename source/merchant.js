// A hidden room that sometimes joins a regular dungeon run. The host room has
// a cracked wall, and behind it a merchant sells one dungeon's ring or
// headgear at a chosen rank for gold plus that dungeon's rare material.
const merchant=(()=>{
  const chance=.2,grade=['Crude','Sturdy','Strong'],mult=[1,2.5,5],rare=[1,2,4]
  const free=(rooms,plan,r,dir)=>{
    const [a,b]=steps[dir],gx=r.gx+a,gy=r.gy+b
    return gx>=0&&gy>=0&&!rooms.some(o=>o.gx===gx&&o.gy===gy)
  }
  // Called after rooms are furnished. Returns the added room or null.
  function attach(d,rooms,rand,force=false){
    if(!force&&rand()>=chance)return null
    const hosts=rooms.filter(r=>r.tag==='b'&&Object.keys(steps).some(k=>r.exits[k]==null&&free(rooms,null,r,k)))
    if(!hosts.length)return null
    const host=hosts[Math.floor(rand()*hosts.length)]
    const dirs=Object.keys(steps).filter(k=>host.exits[k]==null&&free(rooms,null,host,k))
    const dir=dirs[Math.floor(rand()*dirs.length)]
    const [a,b]=steps[dir]
    const room={gx:host.gx+a,gy:host.gy+b,index:rooms.length,kind:'merchant',tag:'M',seed:Math.floor(rand()*1e8),
      exits:{[opposite[dir]]:host.index},blocks:[],foes:[],seen:false,used:false,found:false,offers:offers(d,rand),bought:[]}
    rooms.push(room)
    host.hidden={[dir]:room.index}
    return room
  }
  function offers(d,rand){
    // Two or three pieces. Strong ones are rare, and a ring and headgear may each appear.
    const out=[],n=2+(rand()<.4?1:0)
    for(let i=0;i<n;i++){
      const roll=rand(),rank=roll<.55?1:roll<.9?2:3,slot=i===0?0:i===1?1:(rand()<.5?0:1)
      if(out.some(o=>o.slot===slot&&o.rank===rank))continue
      out.push({slot,rank,gold:Math.round((18+d.level*3)*mult[rank-1]),mat:rare[rank-1]})
    }
    return out
  }
  const owned=(id,o)=>(p.relics.items[id]?.rank[o.slot]||0)>=o.rank
  function search(dir){
    const {room,run}=delve,to=room.hidden?.[dir]
    if(to==null)return
    room.exits[dir]=to
    run.rooms[to].found=true
    delete room.hidden
    sound.fx('chest')
    note('The wall gives way')
    save()
  }
  function open(){
    const {room,d}=delve
    const id=d.id
    if(room.kind!=='merchant')return
    const r=p.relics.items[id]??={stock:[0,0,0,0],rank:[0,0],radiant:false}
    const rows=room.offers.map((o,i)=>{
      const name=relicTitle(id,o.slot),values=relicBonus(id,o.slot,o.rank)
      const have=room.bought.includes(i)||owned(id,o)
      const can=!have&&p.gold>=o.gold&&(r?.stock[2]||0)>=o.mat
      const current=r.rank[o.slot]
      const before=current&&current<o.rank?relicEffect(relicBonus(id,o.slot))+' → ':''
      return '<div class="relic-row">'+relicIcon(id,o.slot)+'<div><b>'+name+'</b><small>'+grade[o.rank-1]+' · Rank '+o.rank+'<br>'+before+relicEffect(values)+compareRelic(id,o.slot,values)+'</small>'+
        '<small>'+o.gold+' gold + '+o.mat+' '+relicCatalog[id].materials[2]+' ('+(r?.stock[2]||0)+' held)</small></div>'+
        '<button '+(can?'':'disabled')+' onclick="merchant.buy('+i+')">'+(have?'Owned':'Buy')+'</button></div>'
    }).join('')
    show('Hooded merchant','<p>“Rare goods, for those who find the door.”</p><div class="relic-scroll">'+rows+'</div><small>Gold '+p.gold+'</small>')
  }
  function buy(i){
    const {room,d}=delve,o=room?.offers?.[i]
    if(room.kind!=='merchant'||!o||room.bought.includes(i))return
    const bag=p.relics
    const r=bag.items[d.id]??={stock:[0,0,0,0],rank:[0,0],radiant:false}
    if(owned(d.id,o)||p.gold<o.gold||r.stock[2]<o.mat)return open()
    const before=stats()[1]
    p.gold-=o.gold;r.stock[2]-=o.mat
    r.rank[o.slot]=o.rank
    bag.latest=d.id
    room.bought.push(i)
    applyGear()
    if(stats()[1]<before)p.hp=Math.min(p.hp,stats()[1])
    save()
    sound.fx('coin')
    open()
  }
  return {attach,offers,search,open,buy,grade}
})()
if(typeof module!=='undefined')module.exports=merchant
