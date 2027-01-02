// Storage remains readable by the previous release. Companion keys contain raw, unmodified bytes.
const saveBook=(()=>{
  const slots=[mainSlot,trailSlot],names=['Storm &amp; Wilds','Exploration'],limit=1024*1024
  const raw=k=>localStorage.getItem(k)
  const expected=new Map(),checkpoint=new Map()
  let staged=null,testing=false
  function check(ok){if(!ok)throw Error('Unsupported save')}
  const int=(n,min=0,max=1e9)=>Number.isSafeInteger(n)&&n>=min&&n<=max
  const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
  const list=(a,n,max,min=0)=>Array.isArray(a)&&(n==null||a.length===n)&&a.every(v=>int(v,min,max))
  function safe(v,depth=0){
    check(depth<24)
    if(typeof v==='string')check(v.length<=2048&&!/[<"'`&\\]/.test(v))
    if(typeof v==='number')check(Number.isFinite(v)&&Math.abs(v)<1e15)
    if(!v||typeof v!=='object')return
    check(!Array.isArray(v)||v.length<=4096)
    for(const [k,value] of Object.entries(v)){
      check(!(k in Object.prototype)&&k!=='prototype'&&/^[\w. :>/-]{1,96}$/.test(k))
      safe(value,depth+1)
    }
  }
  function validate(h){
    safe(h)
    check(obj(h)&&(h.version===undefined||h.version===1||h.version===2))
    check(int(h.i,0,2)&&int(h.l,1,75)&&int(h.q,0,5)&&int(h.path??-1,-1,2))
    check(Number.isFinite(h.x)&&Number.isFinite(h.y)&&Number.isFinite(h.hp))
    for(const k of ['xp','gold','pots','pts','sp'])check(int(h[k]))
    check(list(h.s,3,9999)&&list(h.skills,4,999)&&list(h.gear,2,12))
    check(list(h.visited,null,7)&&h.visited.length&&int(h.home??0,0,7)&&int(h.passage??0,0,7))
    check(list(h.forms??[],null,2)&&int(h.form??0,0,2)&&list(h.loot??[],null,32))
    check(int(h.seek??-1,-1,19)&&int(h.track??-1,-1,3))
    for(const k of ['ward','infusion'])if(h[k]!=null)check(affinity.types.includes(h[k]))
    check(!h.guide||int(h.guide.step,0,5))
    check(list(h.camps??[],null,13)&&list(h.side??[],h.side?4:null,3))
    for(const a of [h.visits,h.clears])if(a!=null)check(list(a,20,1e9))
    if(typeof h.route==='string'){
      const match=/^after:(pay|ward|chest|boss):([0-9]{1,2})$/.exec(h.route)
      check(match?int(+match[2],0,{pay:7,ward:23,chest:32,boss:6}[match[1]]):monuments.sites.some(s=>s.id===h.route))
    }else check(int(h.route??-1,-9,13))
    if(h.calendar)check(Number.isFinite(h.calendar.seconds)&&h.calendar.seconds>=0&&obj(h.calendar.keepsakes)&&obj(h.calendar.sightings)&&int(h.calendar.trails??0,0,255))
    for(const [id,n] of Object.entries(h.neighbors||{}))check(int(+id,0,7)&&list(n.met,2,1e9)&&int(n.choice??0,0,1))
    for(const type of Object.keys(h.inspected||{}))check(affinity.types.includes(type))
    for(const [pair,cue] of Object.entries(h.matchups||{})){
      const types=pair.split('>')
      check(types.length===2&&types.every(t=>affinity.types.includes(t))&&['weak','resist'].includes(cue))
    }
    for(const [name,max] of [['hollows',7],['promises',7],['found',19]])for(const id in h[name]||{})check(int(+id,0,max))
    for(const k in h.abilityTimers?.remaining||{})check(skillKeys.includes(k))
    if(h.expedition)check(int(h.expedition.tracking??-1,-1,27))
    if(h.relics)check(int(h.relics.latest??-1,-1,19))
    if(h.namedWeapons!=null)check(Array.isArray(h.namedWeapons)&&h.namedWeapons.every(id=>typeof id==='string'&&namedWeapons[id]?.cls===h.i))
    if(h.weapon!=null)check(typeof h.weapon==='string'&&h.namedWeapons?.includes(h.weapon)&&namedWeapons[h.weapon]?.cls===h.i)
    if(h.hotbar!=null)check(Array.isArray(h.hotbar)&&h.hotbar.length===5&&h.hotbar.every(k=>k===null||skillKeys.includes(k)))
    if(h.bag!=null)check(list(h.bag.stock,6,1e9)&&h.bag.owned.length===2&&h.bag.owned.every(a=>list(a,null,12)))
    if(h.essence!=null)check(list(h.essence,7,1e9))
    if(h.sightings!=null)check(int(h.sightings,0,16383))
    if(h.relics!=null){
      const {trinkets:owned,slot3,cooldowns}=h.relics
      if(owned!=null){
        check(obj(owned))
        for(const [id,t] of Object.entries(owned))check(Object.hasOwn(trinkets.byId,id)&&int(t.rank,1,trinkets.byId[id].crafted?1:3))
      }
      if(slot3!=null)check(typeof slot3==='string'&&owned&&Object.hasOwn(owned,slot3))
      if(cooldowns!=null){
        check(obj(cooldowns))
        for(const [id,time] of Object.entries(cooldowns))check(Object.hasOwn(trinkets.byId,id)&&int(time,0,1e14))
      }
      check(obj(h.relics.items)&&list(h.relics.worn,2,19,-1))
      for(const [id,r] of Object.entries(h.relics.items))check(int(+id,0,19)&&list(r.rank,2,3)&&list(r.stock,4,1e9)&&(r.refined===undefined||int(r.refined,0,4))&&(r.radiant===undefined||typeof r.radiant==='boolean'))
    }
    for(const k of ['neighbors','calendar','hollows','promises','abilityTimers','found'])if(h[k]!=null)check(obj(h[k]))
    if(h.expedition)check(list(h.expedition.ruins,null,23)&&list(h.expedition.bosses,null,6)&&Object.keys(h.expedition.jobs).every(k=>int(+k,0,27)))
    function ground(items=[]){
      check(Array.isArray(items))
      for(const bag of items){
        check(Number.isFinite(bag.x)&&Number.isFinite(bag.y)&&Array.isArray(bag.packs))
        for(const pack of bag.packs){
          check(obj(pack))
          if(pack.essence!=null)check(int(pack.essence,0,6)&&int(pack.quantity,1,3))
          if(pack.trinket!=null)check(trinkets.items.some(t=>t.id===pack.trinket))
          if(pack.relic){
            check(int(pack.relic.id,0,19)&&Array.isArray(pack.relic.rolls))
            for(const [id,n] of pack.relic.rolls)check((int(id,0,3)||['ring','helm','radiant'].includes(id))&&int(n))
          }
          for(const [id,n] of Object.entries(pack.stock||{}))check(int(+id,0,5)&&int(n))
          if(pack.gear)check(int(pack.gear[0],0,12))
        }
      }
    }
    ground(h.ground)
    for(const cave of Object.values(h.hollows||{}))ground(cave.ground)
    const a=h.homestead
    if(a){
      check(obj(a)&&obj(a.visits)&&list(a.xp,3,1e9)&&list(a.catch,null,7)&&list(a.decor,null,2)&&list(a.forged,null,1))
      check([a.fish,a.herbs,a.wood].every(n=>int(n))&&list(a.homes,null,13)&&a.homes.every(i=>[0,4,8,12].includes(i)))
      check(list(a.medals,null,19)&&a.medals.every(i=>i===3||i===19)&&(a.wear===-1||a.forged.includes(a.wear)))
    }
    const run=h.run
    if(run){
      if(run.echo)check([3,19].includes(run.id)&&h.q===5)
      check(run.cave==null?int(run.id,0,19):int(run.cave,0,7)&&run.id===20+run.cave)
      check(Array.isArray(run.rooms)&&run.rooms.length<=128&&int(run.current,0,run.rooms.length-1))
      check(Number.isFinite(run.x)&&Number.isFinite(run.y)&&Array.isArray(run.recent))
      for(const row of run.recent)check(Array.isArray(row.drops))
      for(const r of run.rooms){
        ground(r.ground)
        check(['S','B','T','H','R','A','X','b','M'].includes(r.tag))
        check(Array.isArray(r.foes)&&Array.isArray(r.blocks)&&obj(r.exits))
        if(r.tag==='M'||r.kind==='merchant'){
          check(r.tag==='M'&&r.kind==='merchant'&&run.id<20)
          check(Array.isArray(r.offers)&&int(r.offers.length,1,3)&&list(r.bought,null,r.offers.length-1))
          for(const o of r.offers)check(obj(o)&&int(o.slot,0,1)&&int(o.rank,1,3)&&int(o.gold,1)&&int(o.mat,1))
        }
        for(const [dir,to] of Object.entries(r.exits))check(['N','E','W','S'].includes(dir)&&int(to,0,run.rooms.length-1))
        for(const f of r.foes){
          check(int(f.role,0,3)&&[f.x,f.y,f.h,f.max].every(Number.isFinite)&&f.max>0)
          if(f.aff)check(affinity.types.includes(f.aff))
          for(const k of ['stun','slow','shock','vuln'])if(f[k]!=null)check(Number.isFinite(f[k]))
        }
        for(const b of r.blocks)check([b.x,b.y,b.w,b.h].every(Number.isFinite))
      }
    }
    return h
  }
  function parse(bytes){
    check(bytes&&bytes.length<=limit)
    const data=JSON.parse(bytes)
    if(data.game!==undefined){check(data.game==='Dawnvale'&&data.format===1);return validate(data.hero)}
    return validate(data)
  }
  function read(k){try{return parse(raw(k))}catch{return null}}
  function remember(){
    staged=null
    for(const k of slots)try{expected.set(k,raw(k))}catch{expected.delete(k)}
    key=read(mainSlot)?mainSlot:read(trailSlot)?trailSlot:mainSlot
  }
  function write(){
    if(testing)return
    const old=raw(key),now=Date.now(),next=JSON.stringify(p)
    check(expected.has(key)&&expected.get(key)===old)
    if(old===next)return
    if(old&&(!checkpoint.has(key)||now-checkpoint.get(key)>60000)){
      parse(old)
      localStorage.setItem(key+'.auto',old)
      checkpoint.set(key,now)
    }
    localStorage.setItem(key,next)
    expected.set(key,next)
  }
  const label=h=>classes[h.i]+(h.cycle?' +':'')+' · Lv '+h.l+' · '+(h.run?'In dungeon':h.q===5?'Homecoming':'Chapter '+(h.q+1))
  const message=text=>show('Save journal','<p>'+text+'</p>',p?'saveBook.open()':'window.title()')
  function load(i){
    key=slots[i]
    try{
      check(expected.get(key)===raw(key))
      start(parse(raw(key)))
    }catch{title();message('Unable to load safely. Open Saves to download the original or restore a copy.')}
  }
  function download(i,suffix=''){
    try{
      const bytes=i<0?JSON.stringify(p):raw(slots[i]+suffix)
      check(bytes)
      let data=bytes
      try{data=JSON.stringify({game:'Dawnvale',format:1,hero:parse(bytes)})}catch{}
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
      a.download='Dawnvale-'+(i<0?'current':i+1)+suffix+'.json'
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    }catch{message('Unable to read this save.')}
  }
  function open(){
    staged=null
    if(p)return show('Save journal','<p>'+label(p)+'</p><button class="gold" onclick="saveBook.download(-1)">Export current hero</button><p>Restore files from Saves on the title screen. Each browser keeps its own local saves.</p>','pause()')
    let html='<small>Choose a slot to import a file. You can review it before saving.</small>'
    try{
      slots.forEach((k,i)=>{
        const h=read(k),bytes=raw(k)
        html+='<section class="slot"><b>'+names[i]+'</b><p>'+(h?label(h):bytes===null?'Empty':'Unreadable or newer save')+'</p>'
        if(h?.supper&&h.q===5)html+=raw(slots[1-i])===null?'<button onclick="saveBook.plus('+i+')">New Game Plus</button>':'<small>New Game Plus requires an empty second slot.</small>'
        if(bytes!==null)html+='<button onclick="saveBook.download('+i+')">Export</button>'
        html+='<button class="gold" onclick="this.nextElementSibling.click()">Import file</button><input hidden type="file" accept=".json,application/json" onchange="saveBook.file('+i+',this)">'
        for(const [suffix,name] of [['.prior','Before replacement'],['.auto','Autosave backup']]){
          if(raw(k+suffix)!==null&&!read(k+suffix))html+='<button data-copy="'+suffix+'" onclick="saveBook.download('+i+',this.dataset.copy)">Export '+name.toLowerCase()+'</button>'
          else if(read(k+suffix))html+='<button onclick="saveBook.preview('+i+',this.dataset.copy)" data-copy="'+suffix+'">'+name+'</button>'
        }
        html+='</section>'
      })
    }catch{html='<p>Browser storage unavailable. You can still export a temporary hero from the pause menu.</p>'}
    show('Save journal',html,'window.title()')
  }
  async function file(i,input){
    const f=input.files[0]
    if(!f)return
    try{
      check(f.size<=limit)
      const bytes=await f.text()
      if(input.isConnected&&!p)preview(i,null,bytes)
    }catch{message('File unavailable or over 1 MB. Your saves are unchanged.')}
  }
  function preview(i,suffix,bytes){
    try{
      const h=parse(suffix?raw(slots[i]+suffix):bytes)
      stage(i,{hero:h},label(h))
    }catch{message('Invalid or unsupported file. Update Dawnvale if the save is newer. Neither slot was changed.')}
  }
  function create(cls){
    const i=slots.indexOf(key)
    if(!expected.has(key))return begin(cls)
    try{for(const k of slots)check(expected.get(k)===raw(k))}
    catch{title();return message('Another tab changed the saves. Please check both slots before starting.')}
    if(!slots.some(k=>expected.get(k)!==null))return stage(i,{cls},classes[cls])
    show('Choose a save slot',slots.map((k,j)=>'<button class="wide" onclick="saveBook.stage('+j+',{cls:'+cls+'},classes['+cls+'])">'+names[j]+' · '+(read(k)?label(read(k)):expected.get(k)===null?'Empty':'Unreadable')+'</button>').join(''),'choose()')
  }
  function stage(i,action,description){
    const k=slots[i],old=expected.get(k)
    staged={...action,k,old}
    if(old===null&&action.cls!=null)return confirm()
    show('Review save','<p>'+description+'</p><p>Destination · '+names[i]+'</p><p>'+(old===null?'Empty slot':'Replace '+(read(k)?label(read(k)):'unreadable save')+'? The original will be kept as the previous copy.')+'</p><button class="gold" onclick="saveBook.confirm()">Confirm save</button><button onclick="window.title()">Cancel</button>','')
  }
  function plus(i){
    const h=read(slots[i]),k=slots[1-i]
    if(p||!h?.supper||h.q!==5||expected.get(k)!==null)return
    staged={k,old:null,cls:h.i,plus:{cycle:1,forms:h.forms||[0],form:h.form||0},source:slots[i]}
    show('New Game Plus','<p>'+classes[h.i]+' · '+names[1-i]+' · Empty slot</p><p>Keep your class and weapon styles. Restart at level 1 with fresh quests, gear and skills. Foes have 25% more health and incoming combat power rises 10%. Your original hero stays in '+names[i]+'.</p><button class="gold" onclick="saveBook.confirm()">Start new cycle</button><button onclick="window.title()">Cancel</button>','')
  }
  function confirm(){
    if(!staged||p)return
    const {k,old,hero,cls,plus,source}=staged
    staged=null
    try{
      key=k
      testing=true
      if(hero)start(JSON.parse(JSON.stringify(hero)))
      else{if(plus)check(raw(source)===expected.get(source));begin(cls,plus)}
      check(p&&raw(k)===old)
      const next=JSON.stringify(validate(p))
      check(next.length<=limit)
      if(old!==null)localStorage.setItem(k+'.prior',old)
      check(raw(k)===old)
      localStorage.setItem(k,next)
      expected.set(k,next);checkpoint.set(k,Date.now())
      if(hero)title()
    }catch{
      title();message('Could not save. Check available space, file contents and other tabs. The destination is unchanged.')
    }finally{testing=false}
  }
  function leave(){
    save()
    if(!saveFailed)return title()
    show('Save paused','<p>Check your storage or other open tabs. Export the current hero to keep this session.</p><button class="gold" onclick="saveBook.download(-1)">Export current hero</button><button onclick="window.title()">Leave without saving</button>','pause()')
  }
  return {leave,plus,remember,read,write,load,download,open,file,preview,create,stage,confirm,parse}
})()

const comfort=(()=>{
  const os=matchMedia('(prefers-reduced-motion: reduce)')
  const labels=['Readable text','High contrast','Reduce motion','Reduce flashes','Limit rendering to 30 FPS']
  let bits=0,last=-Infinity
  try{bits=Number(localStorage.getItem('dawnvale.display'))||0}catch{}
  const motion={get matches(){return !!(bits&4)||os.matches}}
  function apply(){
    document.body.classList.toggle('readable',!!(bits&1))
    document.body.classList.toggle('contrast',!!(bits&2))
    document.body.classList.toggle('still',motion.matches)
  }
  apply();os.addEventListener?.('change',apply)
  function open(){
    show('Display',labels.map((label,i)=>{
      const on=!!(bits&(1<<i))
      return '<button class="wide display" aria-pressed="'+on+'" onclick="comfort.toggle('+i+')">'+label+'<b>'+(i===2&&os.matches?'System':on?'On':'Off')+'</b></button>'
    }).join('')+'<small>Display choices apply to both heroes on this device. System reduced motion is always respected.</small>',p?'pause()':'window.title()')
  }
  function toggle(i){
    bits^=1<<i
    try{localStorage.setItem('dawnvale.display',bits)}catch{}
    apply();open();panel.querySelectorAll('.display')[i].focus()
  }
  return {open,toggle,motion,get contrast(){return !!(bits&2)},get dim(){return !!(bits&8)||motion.matches},paint(t){
    if(!(bits&16)){last=-Infinity;return true}
    // Keep fractional time on 75/90/144 Hz panels. Drop missed frames after a pause.
    const period=1000/30,elapsed=t-last
    if(elapsed<-.01||elapsed>=2*period){last=t;return true}
    if(elapsed+.01<period)return false
    last+=period
    return true
  }}
})()

// These are snapshots of the paused encounter. Read the same rules as combat
// without calling elementFactor, which would unlock matchup discoveries.
function fieldNotes(){
  if(inside||delve?.run.done)return ''
  const group=delve?living(delve.room):enemies.filter(e=>e.h>0&&dist(p,e)<410)
  if(!group.length)return ''
  const origin=delve?delve.run:p
  group.sort((a,b)=>dist(origin,a)-dist(origin,b))
  const skills=abilityList(),basic=basicElement()
  const percent=m=>m===1?'':(m>1?' +':' −')+Math.round(Math.abs(m-1)*100)+'%'
  const seconds=t=>Math.max(.1,t).toFixed(1)+'s'
  function warningFor(e){
    if(e.warning)return 'Ground strike · '+seconds(e.warning.remaining)+'<br>Leave the marked circle.'
    if(e.warn)return (e.warn.second?'Follow-up':'Wind-up')+' · '+seconds(e.warn.delay-e.warn.time)+'<br>'+wilds.advice(e)
    if(!delve)return ''
    const {signature,lockOn,events}=delve
    if(signature?.e===e)return trials.hint(delve)+' · '+seconds(signature.delay-signature.time)
    if(e.role===3&&lockOn?.aimed)return trials.hint(delve)+' · '+seconds(1.1-lockOn.time)
    const impact=events.reduce((next,fx)=>fx.e===e&&fx.type==='warning'&&fx.t>0?Math.min(next,fx.t):next,Infinity)
    return Number.isFinite(impact)?'Ground strike · '+seconds(impact)+'<br>Leave the marked ground.':''
  }
  function card(e){
    const type=foeAffinity(e),rule=affinity.table[type]||affinity.table.neutral
    const incoming=attackElement(e),boss=foeIsBoss(e)
    const amount=element=>percent(affinity.multiplier(type,element,boss))
    const name=delve?delve.d.foes[e.role]:e.name||({icegolem:'Ice golem',frostwolf:'Frost wolf',direwolf:'Dire wolf'})[e.kind]||elementName(e.kind)
    const portrait=delve?spriteTag(foeSprite(delve.d,e.role)):e.family!=null? spriteTag(wilds.sprite(e)):pic(e.kind)
    const match=!rule.weak?-1:p.hotbar.findIndex(key=>{
      const a=skills[key]
      return a?.open&&!['guard','heal','dodge','potion'].includes(a.type)&&affinity.normalize(a.el)===rule.weak
    })
    const timers=[]
    const add=(label,t)=>{if(t>0)timers.push(label+' '+seconds(t))}
    add('Stunned',e.stun);add('Slowed',e.slow);add('Shocked',e.shock);add('Exposed',e.vuln)
    if(e.dot)add(e.dot.poison?'Poison':'Burn',e.dot.wait+(e.dot.ticks-1)*.72)
    const effects=timers.length?'<div class="timers">'+timers.join(' · ')+'</div>':''
    const tell=warningFor(e)
    const warning=tell?'<div class="tell">'+tell+'</div>':''
    const extra=delve&&e.role===3?trials.guide(delve):''
    return '<article><header>'+portrait+'<div><b>'+name+'</b><br>'+elementName(type)+' · '+e.h+' / '+e.max+' HP</div></header>'+
      (rule.weak?'<div class="weak">▲ Weak to '+elementName(rule.weak)+amount(rule.weak)+'</div>'+
       '<div class="resist">▼ Resists '+elementName(rule.resist)+amount(rule.resist)+'</div>':'<div>No elemental weakness or resistance</div>')+
      '<div>Deals '+elementName(incoming)+(wardFactor(incoming)!==1?' · Ward'+percent(wardFactor(incoming)):'')+'</div>'+
      '<div class="loadout">Your basic · '+elementName(basic)+amount(basic)+
      (match>=0?'<br>Slot '+(match+1)+' · '+skills[p.hotbar[match]].name+amount(rule.weak):'')+'</div>'+
      effects+warning+(extra?'<div class="tactic">'+extra+'</div>':'')+'</article>'
  }
  const marked=group.some(e=>e.vuln>0||e.shock>0)
  return '<details class="foe-notes"><summary>Enemy strengths and effects · '+group.length+'</summary>'+
    group.map(card).join('')+'<div class="note-key">Percentages show elemental changes before defense.'+
    (marked?' Shocked or Exposed adds 25% to skill hits. The two bonuses do not stack.':'')+'</div></details>'
}
