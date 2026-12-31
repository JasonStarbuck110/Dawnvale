// Game side of the elemental rules in affinity.js: who is what, and the one affinity step per hit.
// Affinities are derived from kind, dungeon id, guardian or keeper id, so a saved room reloads unchanged.
const basicElements=['fire','water','storm','neutral','light','neutral','neutral','neutral','nature']
// A free neutral basic option always wins (EL-05). Ranger, Knight and Sword Saint basics are neutral by default.
function basicElement(){
  if(p.neutralBasic||p.path<0)return 'neutral'
  return basicElements[pathId()]||'neutral'
}
function foeAffinity(e){
  if(e.aff)return e.aff
  if(e.miniboss!=null)return affinity.guardian[e.miniboss]||'neutral'
  if(typeof delve!=='undefined'&&delve&&e.role!=null){
    const d=delve.d
    if(d.cave!=null)return e.role===3?affinity.keeper[d.cave]:'neutral'
    return affinity.of(e.role,d.id)
  }
  return affinity.foeKind[e.kind]||'neutral'
}
const foeIsBoss=e=>e.role===3||e.miniboss!=null
const elementMarks={weak:'\u25B2',resist:'\u25BC'}
// One factor per target per hit. Exempt and unknown tags return 1. Cue is a symbol so it never relies on color alone.
function elementFactor(e,el){
  if(!el||affinity.isExempt(el))return{mult:1,mark:''}
  const target=foeAffinity(e),m=affinity.multiplier(target,el,foeIsBoss(e)),cue=affinity.cue(m)
  if(cue)discoverMatchup(target,affinity.normalize(el),cue)
  return{mult:m,mark:cue?elementMarks[cue]:''}
}
// First time a matchup is seen, say so once and remember it (journal entry, EL-06).
function discoverMatchup(target,el,cue){
  const key=target+'>'+el
  p.matchups=p.matchups||{}
  if(p.matchups[key])return
  p.matchups[key]=cue
  const name=s=>s[0].toUpperCase()+s.slice(1)
  note((cue==='weak'?'Weak: ':'Resists: ')+name(target)+' foes '+(cue==='weak'?'take extra from ':'shrug off ')+name(el))
}

// Element of what a foe strikes with (neutral unless typed). Guardians and keepers use their own element.
function attackElement(e){
  if(!e)return 'neutral'
  if(e.miniboss!=null)return affinity.guardian[e.miniboss]||'neutral'
  if(typeof delve!=='undefined'&&delve&&e.role!=null){
    const d=delve.d
    if(d.cave!=null)return e.role===3?(affinity.keeperAttack[d.cave]||affinity.keeper[d.cave]):'neutral'
    if(e.role===3)return affinity.bossAttack[d.id]||affinity.of(3,d.id)
    return affinity.of(e.role,d.id)
  }
  return affinity.foeAttack[e.kind]||'neutral'
}
// The hero's ward grants resistance to its element and exposes its counter. No ward means neutral defense.
const wardFactor=el=>el?affinity.multiplier(p.ward||'neutral',el,false):1
