// Elemental affinity rules (roadmap EL-01 .. EL-03, EL-07). Pure functions, no game state.
// Not yet included in tools/build.py: the rules stay frozen until the pacing work (XP-01, XP-02) settles.
const affinity=(()=>{
  const types=['fire','water','storm','earth','nature','light','shadow','neutral']
  // target affinity -> {weak: element that deals bonus damage, resist: element it shrugs off}
  const table={
    fire:{weak:'water',resist:'fire'},
    water:{weak:'storm',resist:'water'},
    storm:{weak:'earth',resist:'storm'},
    earth:{weak:'nature',resist:'earth'},
    nature:{weak:'fire',resist:'nature'},
    light:{weak:'shadow',resist:'light'},
    shadow:{weak:'light',resist:'shadow'},
    neutral:{weak:null,resist:null}
  }
  const rates={normal:{weak:1.25,resist:.8},boss:{weak:1.15,resist:.9}}
  // Old and visual-only tags fold into the eight types. Unknown tags are neutral (safe fallback).
  const alias={ice:'water',poison:'nature',holy:'light',arcane:'neutral',steel:'neutral',blade:'neutral',arrow:'neutral'}
  const exempt=new Set(['heal','guard','dodge','move','puzzle','cost','scripted'])
  const normalize=tag=>{
    tag=String(tag||'neutral').toLowerCase()
    if(types.includes(tag))return tag
    return alias[tag]||'neutral'
  }
  const isExempt=tag=>exempt.has(String(tag||'').toLowerCase())
  // One factor per target per hit. Used both ways: a foe's affinity against the hero's hit, and a hero's ward against a foe's hit.
  function multiplier(targetAffinity,hitElement,boss=false){
    const t=table[normalize(targetAffinity)],h=normalize(hitElement),r=rates[boss?'boss':'normal']
    if(h==='neutral'||!t.weak&&!t.resist)return 1
    if(h===t.weak)return r.weak
    if(h===t.resist)return r.resist
    return 1
  }
  const cue=m=>m>1?'weak':m<1?'resist':null
  // Apply once, after crit and vulnerability, before rounding. Damage ticks derived from the result inherit it and are not modified again.
  function resolve(damage,targetAffinity,hitElement,opts={}){
    if(isExempt(hitElement)||!(damage>0))return{damage,mult:1,cue:null}
    const mult=multiplier(targetAffinity,hitElement,!!opts.boss)
    return{damage:Math.max(1,Math.round(damage*mult)),mult,cue:cue(mult)}
  }
  // Affinity of each foe, derived from kind or dungeon id so a saved room reloads unchanged.
  const foeKind={slime:'water',wolf:'neutral',bat:'shadow',golem:'earth',boar:'nature',wasp:'nature',spider:'nature',goblin:'neutral',skeleton:'shadow',wisp:'light',crab:'water',scorpion:'earth',treant:'nature',shroom:'nature',yeti:'water',wraith:'shadow',imp:'fire',frostwolf:'water',direwolf:'shadow',icegolem:'water'}
  // Dungeon id -> [role 0, role 1, role 2, boss] target affinities.
  const dungeon=[
    ['neutral','water','neutral','water'],['shadow','light','shadow','shadow'],['neutral','neutral','neutral','neutral'],['water','water','water','water'],
    ['earth','fire','fire','fire'],['nature','nature','nature','nature'],['water','water','water','water'],['nature','nature','nature','nature'],
    ['earth','light','earth','earth'],['water','light','water','light'],['nature','light','light','light'],['neutral','storm','neutral','earth'],
    ['water','water','water','water'],['storm','storm','storm','storm'],['earth','nature','earth','fire'],['neutral','light','neutral','light'],
    ['neutral','fire','shadow','water'],['neutral','fire','fire','fire'],['shadow','shadow','shadow','shadow'],['shadow','fire','shadow','shadow']
  ]
  // Boss attack element where it differs from the boss's own affinity.
  // King Slime (3) rotates affinity per 06-dungeons DG-18; water until that mechanic exists.
  const bossAttack={3:'neutral',15:'neutral',16:'neutral',19:'neutral'}
  // Overworld attackers whose own strike carries an element. Everything else strikes neutral.
  const foeAttack={wasp:'nature',spider:'nature',scorpion:'nature',shroom:'nature',imp:'fire'}
  const guardian=['nature','water','earth','nature','light','water','water']
  const keeper=['light','fire','water','nature','water','nature','shadow','nature']
  const keeperAttack={5:'light'}
  const of=(role,d)=>{const row=dungeon[d];return row?row[Math.min(3,Math.max(0,role))]:'neutral'}
  return{types,table,rates,normalize,isExempt,multiplier,cue,resolve,foeKind,dungeon,bossAttack,foeAttack,guardian,keeper,keeperAttack,of}
})()
if(typeof module!=='undefined')module.exports=affinity
