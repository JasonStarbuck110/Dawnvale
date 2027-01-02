// Game side of the elemental rules in affinity.js: who is what, and the one affinity step per hit.
// Affinities are derived from kind, dungeon id, guardian or keeper id, so a saved room reloads unchanged.
const basicElements=['fire','water','storm','neutral','light','neutral','neutral','neutral','nature']
// A free neutral basic option always wins (EL-05). Ranger, Knight and Sword Saint basics are neutral by default.
function basicElement(){
  if(p.neutralBasic)return 'neutral'
  if(p.infusion)return p.infusion
  if(p.path<0)return 'neutral'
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
  else if(target!=='neutral')inspectFoe(target)
  return{mult:m,mark:cue?elementMarks[cue]:''}
}
// First time the hero hits a foe of an affinity, name it and its counter once (EL-06, a safe lesson with the first slimes).
function inspectFoe(target){
  p.inspected=p.inspected||{}
  if(p.inspected[target])return
  p.inspected[target]=1
  const w=affinity.table[target].weak
  note(elementName(target)+' foe'+(w?' · weak to '+elementName(w):'')+' · Gear > Elements')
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
  if(e?.family!=null||e?.rotating)return e.aff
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
const wardFactor=el=>heirlooms.wardFactor(el)

// Equipment-style choices (EL-04, EL-05): an offensive infusion for basic attacks and a defensive ward, chosen independently.
const wardChoices=[null,'fire','water','storm','earth','nature','light','shadow']
const basicChoices=['path','neutral','fire','water','storm','earth','nature','light','shadow']
const elementName=s=>s?s[0].toUpperCase()+s.slice(1):'None'
function basicChoice(){return p.neutralBasic?'neutral':p.infusion||'path'}
function cycleWard(){if(heirlooms.worn()?.ward)return heirlooms.open();p.ward=wardChoices[(wardChoices.indexOf(p.ward||null)+1)%wardChoices.length];hero();save()}
function cycleBasic(){
  const next=basicChoices[(basicChoices.indexOf(basicChoice())+1)%basicChoices.length]
  p.neutralBasic=next==='neutral';p.infusion=next==='path'||next==='neutral'?null:next
  hero();save()
}
function chooseElement(defense){
  if(defense&&heirlooms.worn()?.ward)return heirlooms.open()
  const list=defense?wardChoices:basicChoices,selected=defense?p.ward:basicChoice()
  const rows=list.map((el,i)=>{
    const t=affinity.table[el],label=el==='path'?'Path · '+elementName(basicElementFor(true)):elementName(el)
    const text=defense?(el?'Resist '+el+' (−20%) · Weak to '+t.weak+' (+25%)':'Remove your ward. No strengths or weaknesses.'):
      el==='path'?'Follow the chosen path.':el==='neutral'?'Always neutral. No strengths or weaknesses.':
      'Strong against '+Object.keys(affinity.table).find(k=>affinity.table[k].weak===el)+' · Resisted by '+el
    return '<button class="wide element-choice" onclick="setElement('+defense+','+i+')" '+(el==selected?'disabled':'')+'><span>'+label+'</span><small>'+text+'</small></button>'
  }).join('')
  show(defense?'Defensive ward':'Basic infusion',rows,'hero()')
}
function setElement(defense,i){
  const list=defense?wardChoices:basicChoices
  if(!Number.isInteger(i)||i<0||i>=list.length)return
  if(defense){
    if(heirlooms.worn()?.ward)return
    p.ward=list[i]
  }else{
    p.neutralBasic=list[i]==='neutral'
    p.infusion=i>1?list[i]:null
  }
  save();hero()
}
function elementsPanel(){
  const w=heirlooms.ward(),t=affinity.table
  const ward=w&&t[w].weak?'Resists '+elementName(w)+' −'+Math.round(100*(1-wardFactor(w)))+'% · Weak to '+elementName(t[w].weak)+' +'+Math.round(100*(wardFactor(t[w].weak)-1))+'%':'No ward \u00B7 neutral defense'
  const b=basicChoice(),basicLabel=b==='path'?'Path ('+elementName(basicElementFor(true))+')':elementName(b)
  const seen=Object.keys(p.matchups||{}).map(k=>{const [x,y]=k.split('>');return elementName(y)+(p.matchups[k]==='weak'?' \u25B2 ':' \u25BC ')+elementName(x)})
  return '<h2>Elements</h2><p><button onclick="chooseElement(true)">'+(heirlooms.worn()?.ward?'Amulet':'Ward')+' \u00B7 '+(w?elementName(w):'None')+'</button><button onclick="chooseElement(false)">Basic \u00B7 '+basicLabel+'</button></p><small>'+ward+'<br>Foes show \u25B2 weak or \u25BC resist after a hit.'+(seen.length?'<br>Seen: '+seen.join(', '):'')+'</small>'
}
function basicElementFor(pathOnly){
  const saved=[p.neutralBasic,p.infusion];if(pathOnly){p.neutralBasic=false;p.infusion=null}
  const el=basicElement();[p.neutralBasic,p.infusion]=saved;return el
}

// Journal page: every pairing is listed, but only matchups the hero has actually seen are spelled out (EL-06).
function matchupJournal(){
  if(delve)return
  const seen=p.matchups||{}
  const rows=affinity.types.filter(x=>x!=='neutral').map(x=>{
    const w=affinity.table[x].weak,r=affinity.table[x].resist
    const weak=seen[x+'>'+w]==='weak',res=seen[x+'>'+r]==='resist'
    return '<p><b>'+elementName(x)+'</b> foes<br><small>'+(weak?'\u25B2 Take extra from '+elementName(w):'\u25B2 Weakness not found yet')+'<br>'+(res?'\u25BC Shrug off '+elementName(r):'\u25BC Resistance not found yet')+'</small></p>'
  }).join('')
  show('Matchups','<p>Hit a foe with the element it is weak to for extra damage. Neutral attacks always work, and every path has a free neutral basic attack in the Gear panel.</p>'+rows,'journal()')
}
