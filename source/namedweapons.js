// Named weapons (roadmap ARM-02, ARM-03). A named weapon replaces the equipped style's power, delay, reach and pattern,
// so nothing multiplies twice. Stored in its own field, p.weapon, because p.form only accepts styles 0 to 2.
const namedWeapons={
  eclipse:{cls:0,name:'Eclipse Scepter',art:6,style:['Eclipse Scepter','',.96,1.02,-32],
    desc:'Focus on one foe. Basic hits gain 20% against a weakness but never spread.',focus:true,
    cost:{dungeon:19,mat0:6,mat1:5,gold:48,core:2}},
  dawnedge:{cls:1,name:'Dawnedge',art:6,style:['Dawnedge','',1.08,1.13,-24],
    desc:'Short sweep. Strike up to three foes at full power with stronger knockback.',sweep:true,
    cost:{dungeon:19,mat0:5,mat1:6,gold:48,core:2}},
  horizon:{cls:2,name:'Horizon Bow',art:6,style:['Horizon Bow','',.90,1.05,44],
    desc:'Basic shots deal 80% up close, rising to 140% at maximum reach.',fade:{from:.25,start:.8,min:1.4},
    cost:{dungeon:19,mat0:6,mat1:6,gold:48,core:2}},
  furnace:{cls:0,name:'Furnace Staff',art:4,style:['Furnace Staff','',1.14,1.36,0],
    desc:'Slow orb. Burst for 55% damage on up to three nearby foes.',burst:true,cost:{dungeon:17,mat0:4,mat1:3,gold:22}},
  orrery:{cls:0,name:'Orrery Wand',art:5,style:['Orrery Wand','',.86,1,10],
    desc:'Every third hit releases a star within 56 steps of its target.',star:true,cost:{dungeon:15,mat0:5,mat1:4,gold:30,core:1}},
  breach:{cls:1,name:'Breach Blade',art:4,style:['Breach Blade','',1.19,1.38,6],
    desc:'Heavy cleave. Expose up to three targets for two seconds.',breach:true,cost:{dungeon:2,mat0:4,mat1:3,gold:22}},
  glaive:{cls:1,name:'Frostwatch Glaive',art:5,style:['Frostwatch Glaive','',1.17,1.16,99],
    desc:'Long thrust through three foes in line. Half damage at point blank.',lane:18,cost:{dungeon:12,mat0:5,mat1:4,gold:30,core:1}},
  thorn:{cls:2,name:'Thorn Bow',art:4,style:['Thorn Bow','',.89,1.1,0],
    desc:'A second arrow lands for 55% after 0.4s if the target stays in line.',thorn:true,cost:{dungeon:7,mat0:4,mat1:3,gold:22}},
  blackwake:{cls:2,name:'Blackwake Arbalest',art:5,style:['Blackwake Arbalest','',1.28,1.52,55],
    desc:'Slow bolt penetrates up to four foes in a narrow line.',lane:12,cost:{dungeon:16,mat0:5,mat1:4,gold:30,core:1}},
  reed:{
    cls:0,name:'Reed Rod',art:3,
    desc:'Quick bolt that skips to a second nearby foe for half damage. Swift, light, and a little weaker in spells.',
    style:['Reed Rod','',.9,.9,0],
    skip:{share:.5,field:150,delve:48},
    // Early guaranteed recipe: Briarbrook Sewers salvage (dungeon 0), no random gate and no level gate.
    cost:{dungeon:0,mat0:3,mat1:3,gold:10}
  },
  ferry:{
    cls:1,name:"Ferryman's Saber",art:3,
    desc:'A narrow sweep out and back for 120% damage, forward only. Nothing behind you is hit, so footwork matters.',
    style:["Ferryman's Saber",'',.9,1,14],
    cone:{min:.64,ret:1.2},
    // Saltwind Grotto salvage (dungeon 6): guaranteed recipe, no random gate.
    cost:{dungeon:6,mat0:3,mat1:3,gold:10}
  },
  willow:{
    cls:2,name:'Willow Bow',art:3,
    desc:'Fast arrows at full power up close. Past 40% of your reach they fade to 60% at the limit.',
    style:['Willow Bow','',1,.85,0],
    fade:{from:.4,min:.6},
    cost:{dungeon:0,mat0:3,mat1:3,gold:10}
  }
}
// Where an attack starts: the hero in the field, the run position in a dungeon.
const attackOrigin=()=>delve?delve.run:inside||p
// Forward unit vector from the facing flags the movement code keeps.
function facingVector(){
  if(typeof backFacing!=='undefined'&&backFacing)return[0,-1]
  if(typeof sideFacing!=='undefined'&&sideFacing)return[left?-1:1,0]
  return[0,1]
}
// Weapons with a forward cone drop everything outside it, so a swing at nothing in front simply misses.
function namedFilter(list){
  const w=namedWeapon()
  if(!w||!w.cone)return list
  const o=attackOrigin(),[fx,fy]=facingVector()
  return list.filter(e=>{const dx=e.x-o.x,dy=e.y-o.y,d=Math.hypot(dx,dy)||1;return(dx*fx+dy*fy)/d>=w.cone.min})
}
// Per-target damage scale: a returning sweep adds its second pass; a fading arrow loses power with distance.
function namedScale(e,mult=1){
  const w=namedWeapon()
  if(!w)return 1
  if(w.focus&&mult>1)return 1.2
  if(w.cone)return w.cone.ret
  if(w===namedWeapons.glaive&&dist(e,attackOrigin())<(delve||inside?13:42))return .5
  if(w.fade){
    const o=attackOrigin(),span=delve?reach()/tileUnit:inside?34+w.style[4]/tileUnit:reach(),t=Math.min(1,Math.max(0,(dist(o,e)/span-w.fade.from)/(1-w.fade.from)))
    const start=w.fade.start??1
    return start+(w.fade.min-start)*t
  }
  return 1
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
  return w.cls===p.i&&have[0]>=w.cost.mat0&&have[1]>=w.cost.mat1&&(have[3]||0)>=(w.cost.core||0)&&p.gold>=w.cost.gold
}
function equipNamedWeapon(id){
  const w=namedWeapons[id];if(!w||w.cls!==p.i)return
  p.namedWeapons??=[]
  if(!namedOwned(id)){
    if(!namedCanForge(id))return
    const r=p.relics.items[w.cost.dungeon]
    r.stock[0]-=w.cost.mat0;r.stock[1]-=w.cost.mat1;r.stock[3]-=w.cost.core||0;p.gold-=w.cost.gold;p.namedWeapons.push(id)
  }
  p.weapon=p.weapon===id?null:id
  applyGear();save();weaponStylePanel()
}
function weaponPreview(style){
  return stylePower(oldStats()[0],style)+' power · '+attackDelay(style)+' ms · '+(oldReach()+style[4])+' reach'
}
function namedWeaponRows(){
  return Object.entries(namedWeapons).filter(([,w])=>w.cls===p.i).sort((a,b)=>a[1].art-b[1].art).map(([id,w])=>{
    const owned=namedOwned(id),on=p.weapon===id,can=namedCanForge(id)
    const {dungeon,mat0,mat1,core,gold}=w.cost,stock=p.relics.items[dungeon]?.stock
    const parts=[mat0,mat1,0,core].map((n,i)=>n?ingredientName(dungeon,i)+' '+(stock?.[i]||0)+'/'+n:'').filter(Boolean)
    const cost=dungeons[dungeon].name+' · '+parts.join(' · ')+' · Gold '+p.gold+'/'+gold
    return '<button class="wide weapon-row'+(on?' equipped':'')+'" '+(!owned&&!can?'disabled':'')+' onclick="equipNamedWeapon(\''+id+'\')">'+weaponArt.icon(p.i,w.art,p.gear[0])+'<span><b>'+w.name+'</b><small>'+w.desc+'<br><strong class="weapon-stats">'+weaponPreview(w.style)+'</strong>'+(owned?'':'<br>'+cost)+'</small><em class="'+(on?'slot-tag':'')+'">'+(on?'Equipped \u00B7 tap to unequip':owned?'Equip':can?'Forge':'Materials needed')+'</em></span></button>'
  }).join('')
}
