// Named weapons (roadmap ARM-02, ARM-03). A named weapon replaces the equipped style's power, delay, reach and pattern,
// so nothing multiplies twice. Stored in its own field, p.weapon, because p.form only accepts styles 0 to 2.
const namedWeapons={
  reed:{
    cls:0,name:'Reed Rod',art:3,
    desc:'Quick bolt that skips to a second nearby foe for half damage. Swift, light, and a little weaker in spells.',
    style:['Reed Rod','',.9,.9,0],
    skip:{share:.5,field:150,delve:48},
    // Early guaranteed recipe: Briarbrook Sewers salvage (dungeon 0), no random gate and no level gate.
    cost:{dungeon:0,mat0:3,mat1:3,gold:10}
  }
}
function namedWeapon(){
  const w=p&&p.weapon&&namedWeapons[p.weapon]
  return w&&w.cls===p.i?w:null
}
// The style row used for power, delay and reach: a named weapon if equipped, otherwise the chosen form.
function weaponStyle(){
  const w=namedWeapon()
  if(w)return w.style
  const f=p?(p.form||0):0
  return f&&weaponForms[p.i][f]?weaponForms[p.i][f]:null
}
const artForm=(cls=p.i)=>cls===p.i?(namedWeapon()?.art??(p.form||0)):(p.form||0)
function namedOwned(id){return (p.namedWeapons||[]).includes(id)}
function namedCanForge(id){
  const w=namedWeapons[id],r=p.relics?.items?.[w.cost.dungeon],have=r?.stock||[0,0]
  return have[0]>=w.cost.mat0&&have[1]>=w.cost.mat1&&p.gold>=w.cost.gold
}
function equipNamedWeapon(id){
  const w=namedWeapons[id];if(!w||w.cls!==p.i)return
  p.namedWeapons??=[]
  if(!namedOwned(id)){
    if(!namedCanForge(id))return
    const r=p.relics.items[w.cost.dungeon]
    r.stock[0]-=w.cost.mat0;r.stock[1]-=w.cost.mat1;p.gold-=w.cost.gold;p.namedWeapons.push(id)
  }
  p.weapon=p.weapon===id?null:id
  applyGear();save();weaponStylePanel()
}
function namedWeaponRows(){
  return Object.entries(namedWeapons).filter(([,w])=>w.cls===p.i).map(([id,w])=>{
    const owned=namedOwned(id),on=p.weapon===id,can=namedCanForge(id)
    const cost=w.cost.mat0+' '+ingredientName(w.cost.dungeon,0)+', '+w.cost.mat1+' '+ingredientName(w.cost.dungeon,1)+', '+w.cost.gold+' gold'
    return '<button class="wide weapon-row'+(on?' equipped':'')+'" '+(!owned&&!can?'disabled':'')+' onclick="equipNamedWeapon(\''+id+'\')">'+weaponArt.icon(p.i,w.art,p.gear[0])+'<span><b>'+w.name+'</b><small>'+w.desc+(owned?'':' \u00B7 '+cost)+'</small><em class="'+(on?'slot-tag':'')+'">'+(on?'Equipped \u00B7 tap to unequip':owned?'Equip':'Forge')+'</em></span></button>'
  }).join('')
}
