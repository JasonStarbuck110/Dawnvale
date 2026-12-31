// Both crafting menus and the empty bottle use the same ingredient costs.
const resinCost=[[0,3]],dungeonCost=[[0,1],[1,1]]
function potionSources(){
  const sources=[]
  function add(id,stock,cost,name,image){
    const available=Math.min(...cost.map(([i,n])=>Math.floor(stock[i]/n)))
    if(!available)return
    const ingredients=cost.map(([i,n])=>n+' '+name(i)).join(' + ')
    sources.push({id,stock,cost,ingredients,image,available})
  }
  add(-1,p.bag.stock,resinCost,()=>'Slime resin',()=>pic('potion'))
  for(const [id,item] of Object.entries(p.relics.items)){
    add(+id,item.stock,dungeonCost,i=>ingredientName(+id,i),()=>spriteTag(materialSprite(+id,0)))
  }
  return sources
}
function potionAction(){
  if(!p||downed||delve?.victory||!overlay.hidden)return false
  if(p.pots)return drink()
  const sources=potionSources()
  const town=delve||inside?-1:nearbyTown(480)
  const door=doors.find(d=>d.kind==='shopfront'&&d.i===town)
  const trader=!delve&&!inside&&traders.find(t=>dist(p,t)<125)
  const card=(id,image,label,detail)=>'<button class="wide" data-supply="'+id+'">'+image+
    '<span>'+label+'<small>'+detail+'</small></span></button>'
  let rows=sources.map(s=>card(s.id,s.image(),
    'Brew 1 potion',s.ingredients+' · Can make '+s.available)).join('')
  if(p.bag.food?.some(n=>n>0))rows+=card('food',pic('bag'),'Use food','Open your inventory')
  if(door)rows+=card('shop',pic('coin'),'Walk to the shop',towns[town][2]+' · 8 gold each or 3 for 22')
  if(trader)rows+=card('trade',pic('coin'),'Visit trader',trader.name)
  const hint=sources.length?'Brew a potion, then use it to restore '+potionHeal()+' HP.':
    'Brew with 3 Slime resin or a pair of common ingredients from the same dungeon.'
  show('Out of potions','<p>'+hint+'</p>'+rows+
    (!door&&!trader?'<small>Town shops sell potions for 8 gold each or 3 for 22.</small>':''))
  for(const button of panel.querySelectorAll('[data-supply]')){
    button.onclick=()=>{
      if(overlay.hidden||!panel.contains(button)||!p||downed||delve?.victory)return
      const id=button.dataset.supply
      if(id==='food')return inventory()
      if(id==='trade')return shop(trader)
      if(id==='shop'){resume();visitBuilding(door);return}
      const source=sources.find(s=>s.id===Number(id))
      if(p.pots||!source||!source.cost.every(([i,n])=>source.stock[i]>=n))return
      for(const [i,n] of source.cost)source.stock[i]-=n
      gainPotions(1)
      resume()
      note('Potion brewed · +1')
    }
  }
  return false
}
