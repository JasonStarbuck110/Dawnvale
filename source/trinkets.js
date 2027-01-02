// Third worn slot: amulets, charms and insignia (roadmap REL-01, REL-04). Live effects and recipes are in heirlooms.js.
// Stored separately from the 40 legacy rings and headgear so old ids, ranks and drops stay readable.
const trinkets=(()=>{
  const types=['amulet','charm','insignia']
  const ranks=3
  // effect.values hold one number per rank. 'dir' says which way is better. Rounding is checked in tests/trinkets.js.
  const items=[
    {id:'amulet.sluice-locket',type:'amulet',name:'Sluice Locket',source:'Hydra scale',ward:'water',effect:{kind:'ward',what:'Water damage taken',values:[.78,.74,.70],dir:'down'}},
    {id:'amulet.coal-heart',type:'amulet',name:'Coal Heart',source:'Kiln fang',ward:'fire',effect:{kind:'ward',what:'Fire damage taken',values:[.78,.74,.70],dir:'down'}},
    {id:'amulet.tempest-eye',type:'amulet',name:'Tempest Eye',source:'Drake scale',ward:'storm',effect:{kind:'ward',what:'Storm damage taken',values:[.78,.74,.70],dir:'down'}},
    {id:'amulet.moon-pendant',type:'amulet',name:'Moon Pendant',source:'Moon petal',ward:'light',effect:{kind:'ward',what:'Light damage taken',values:[.78,.74,.70],dir:'down'}},
    {id:'charm.thorn-knot',type:'charm',name:'Thorn Knot',source:'Heartwood',effect:{kind:'rootCut',what:'Root and snare duration cut',values:[.30,.45,.60],dir:'up',cap:.75}},
    {id:'charm.clockwork-spring',type:'charm',name:'Clockwork Spring',source:'Brass heart',cooldown:6,effect:{kind:'evadeRefund',what:'Seconds off dodge recharge after a perfect evade',values:[.8,1.2,1.6],dir:'up',floor:1.5}},
    {id:'charm.lantern-knot',type:'charm',name:'Lantern Knot',source:'Soul ember',cooldown:8,effect:{kind:'interruptPulse',what:'Light pulse on interrupt, share of power',values:[.40,.60,.80],dir:'up'}},
    {id:'charm.corsair-knot',type:'charm',name:'Corsair Knot',source:'Blackwake seal',effect:{kind:'missRecovery',what:'Recovery cut after a miss',values:[.15,.22,.30],dir:'up',cap:.5}},
    {id:'insignia.brakka-crest',type:'insignia',name:"Brakka's Crest",source:'War tusk',cooldown:6,effect:{kind:'comboCooldown',what:'Next skill cooldown cut after a full combination',values:[.10,.15,.20],dir:'up'}},
    {id:'insignia.prism-seal',type:'insignia',name:'Prism Seal',source:'Royal jelly',cooldown:4,effect:{kind:'switchBonus',what:'First hit after changing damage type',values:[.10,.15,.20],dir:'up'}},
    {id:'insignia.jarl-mark',type:'insignia',name:"Jarl's Mark",source:"Jarl's ice",effect:{kind:'brace',what:'Knockback cut while guarding',values:[.40,.60,.80],dir:'up',cap:.9}},
    {id:'insignia.dusk-seal',type:'insignia',name:'Dusk Seal',source:'Night sapphire',cooldown:10,effect:{kind:'interruptGuard',what:'Damage cut for a short time after an interrupt',values:[.10,.15,.20],dir:'up',seconds:[1,1.5,2]}}
  ]
  // Ordinary crafted wards cover all seven elements so no player depends on a rare drop.
  const wardElements=['fire','water','storm','earth','nature','light','shadow']
  const craftedWards=wardElements.map(el=>({id:'ward.'+el,type:'amulet',name:el[0].toUpperCase()+el.slice(1)+' Ward',source:'Crafted',ward:el,crafted:true,weakFactor:1.10,effect:{kind:'ward',what:el+' damage taken',values:[.80,.80,.80],dir:'down'}}))
  const byId=Object.fromEntries(items.concat(craftedWards).map(i=>[i.id,i]))
  // Longest share of time an effect can keep a hero protected, as a fraction. Guards against permanent invulnerability.
  const uptime=i=>i.effect.seconds&&i.cooldown?Math.max(...i.effect.seconds)/i.cooldown:0
  // Save shape, separate from the legacy worn:[ring,helm]. Cooldowns are absolute timestamps so swapping or reloading never refreshes them.
  const defaults=()=>({trinkets:{},slot3:null,cooldowns:{}})
  const migrate=r=>{
    if(!r||typeof r!=='object')return r
    const d=defaults()
    for(const k of Object.keys(d))if(r[k]==null)r[k]=d[k]
    return r
  }
  return{types,ranks,items,craftedWards,wardElements,byId,uptime,defaults,migrate}
})()
if(typeof module!=='undefined')module.exports=trinkets
