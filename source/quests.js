// New story assignments record their promised rewards. Older saves already
// received payment on assignment, so absent promises must never be recreated.
const storyNames=['A letter at sunrise','Trial of the sun','The last dawn']
function returnTo(i){return 'Return to '+towns[i][3]+' · '+towns[i][2]}
function storyReady(i){
  if(i===0)return p.q>=2&&!!p.promises[0]
  if(i===1)return p.q===2?p.k>=4:p.q>2&&!!p.promises[1]
  return i===2&&p.q===5&&!!p.promises[2]
}
function storyGiver(){
  if(storyReady(2))return 2
  if(storyReady(1))return 1
  if(storyReady(0))return 0
  return -1
}
function freeSlime(){
  if(p.q!==2||p.k>=4)return
  if(++p.k===4)note(returnTo(1))
  save()
}
// Story hand-ins bridge the gap to the Crypt even without optional jobs.
function storyXP(level,share){
  return Math.round(xpGoal(level)*share*Math.max(.15,openingRate()))
}
function contractPrize(j){
  const xp=expeditionXP(j.level,j.type==='hunt' ? .85 : j.type==='dungeon' ? .80 : 1.05)
  return {xp,gold:6+Math.floor(j.level/4)}
}
function contractReady(id){
  const job=p.expedition.jobs[id]
  return !!job?.prize&&!job.done
}
function giverFor(id){return expeditionTowns[expeditionJobs[id].region]}
function readyCount(region){
  if(region<0)return 0
  let n=0
  for(let id=4*region;id<4*region+4;id++)if(contractReady(id))n++
  return n
}
function waitingAt(i){
  return storyReady(i)||(i>=4&&p.side[i-4]===2)||readyCount(expeditionTowns.indexOf(i))>0
}
// Lock in the scaled payout when the objective is met. This also handles
// previously cleared dungeons, wards and guardians accepted from the journal.
function completeExpeditions(){
  reconcileContracts()
  save()
}
// A reload may land between recording a boss clear and marking its job ready.
// Preserve the amount on every existing receipt, including older saves.
function reconcileContracts(announce=true){
  ensureExpedition()
  expeditionJobs.forEach((j,id)=>{
    const job=p.expedition.jobs[id]
    if(!job||job.done||job.prize||questCount(j,id)<j.target)return
    job.prize=contractPrize(j)
    if(announce&&p.expedition.tracking===id)note(returnTo(giverFor(id)))
  })
}
function turnInJobs(i,prizes){
  const region=expeditionTowns.indexOf(i)
  if(region<0)return
  for(let id=4*region;id<4*region+4;id++){
    if(!contractReady(id))continue
    const job=p.expedition.jobs[id]
    prizes.push({name:expeditionJobs[id].title,...job.prize})
    job.done=true
    if(p.expedition.tracking===id)p.expedition.tracking=-1
  }
}
function questConversation(i){
  // Only the nearby outdoor quest giver can settle work. Boards, journal,
  // outposts, and fast travel never call the payment path.
  if(inside||delve||!npcAt(i)||dist(p,npcAt(i))>=165)return
  let cutscene
  const firstFlame=!p.shrineFlame
  const prizes=[]
  let speech=p.q===5?'You brought the light home.':'We’ll keep a bed for you. Come back whenever you need to rest.'
  let button=''
  if(i>=4){
    const j=i-4,job=errands[j]
    speech=p.side[j]===3?[
      'My brother rings back twice now, even in clear weather.',
      'The bridges are holding. Come listen to the roots when it rains.',
      'All the bridge crews made it home by beacon light.',
      'The tide gates are holding. I’ve given the key to the harbor keeper.'
    ][j]:p.side[j]<2?job[4]:job[5]
    if(p.side[j]===0)button='<button class="gold" onclick="accept('+j+')">Accept errand</button>'
    if(p.side[j]===2){
      // Older heroes can finish bypassed errands after beating the castle.
      // Keep the earlier road dialogue in Memories for those heroes.
      if(p.q<5)cutscene=['bell','oak','beacon','key'][j]
      p.side[j]=3
      relief.sync()
      speech+=' '+relief.seals[j][3]
      if(p.track===j)p.track=-1
      prizes.push({name:job[2],xp:storyXP(p.l,.85),gold:12,sp:1})
    }
  }else if(storyReady(i)){
    if(p.promises[i]){
      prizes.push({name:storyNames[i],...p.promises[i]})
      delete p.promises[i]
    }
    // A late payment must never move a hero back to an earlier chapter.
    if(i===0&&p.q<=3){
      cutscene='promise'
      speech='Mira recognized the mark? Then the old tales are true. I’m proud of you, son.'
      if(p.q===2)speech+=p.k>=4?' Report back to Mira in Sunmill.':
        ' You’ve freed '+p.k+' of the four slimes. Return to Mira when all four are safe.'
    }
    if(i===1&&p.q===2){
      cutscene='trial'
      p.q=3
      speech='Four little spirits set free. Take my seal to Captain Fern in Rosehaven. She knows the road to Nightspire.'
    }else if(i===1){
      speech='I still hear the little bell you freed. I put your reward aside for you.'
    }
    if(i===2)speech='The watchfires are out. For the first time in years, we can see the stars over Nightspire. You brought us the dawn. Your father’s waiting in Briarbrook.'
  }else if(p.q===[0,1,3][i]){
    const text=[
      'Take my letter to Elder Mira in Sunmill. She can open the seal and explain your mark. The south road is flooded, and only the Iron Hook from the Sluice Hydra in Briarbrook Sewers can clear the dam. Bring it to me and I will rig it.',
      'The sun has chosen you to face the Demon Lord. '+(p.promises[0]?'Tell Father I recognized the mark. ':'')+'Break the spell on four wild slimes, then return to me here in Sunmill.',
      'Recover the flame from Moonpetal Shrine northwest of here, then report back to open the frozen pass. At level 60 your mark can break the seal at Nightspire. Return to me when the Demon Lord falls.'
    ]
    p.promises[i]={xp:i===0?40:storyXP(Math.min(p.l,i===1?15:35),.65),gold:3,pots:i===2?3:0}
    p.q++
    cutscene=['letter','sun','well'][i]
    speech=text[i]
    if(i<2)tutorialEvent(i?'mira':'father')
  }else if(i===0&&p.q===1)speech=flood.hint()
  else if(i===1&&p.q===2)speech='You’ve freed '+p.k+' of the four slimes. Come back when the others are safe.'
  else if(i===2&&p.q===4)speech='Return here when the Demon Lord falls. I’ll keep watch until then.'

  if(i===0&&!cutscene&&p.q===4&&p.passage===7&&!p.farewell){
    p.farewell=true
    cutscene='farewell'
    speech='I’ll keep the kettle on. Reach level 60 before you go into Demon Castle.'
  }
  if(p.q===5&&i===0){
    if(p.promises[2])speech='I heard the bells all the way from Rosehaven. Go tell Captain Fern you’re safe. I’ll set the table.'
    else{
      button=stories.welcome()
      speech=button?'Father has left the kitchen door open. How will you let him know you’re home?':'Two cups and a plate of crusts. Kit brought a sack of letters from Nightspire. Sit with me and we’ll open them together.'
    }
  }
  if(p.q===5&&i===1)speech='I woke up to the mill whistle today. Your mother used to whistle that tune all the way to the fields. May’s gran has us baking bread for the blue post now.'
  if(p.q===5&&i===2&&!prizes.length)speech='I took the long way round the fountain this morning. I could hear every step. We put a rose on the rim for each family that made it home.'
  const opening=passages.report(i)
  if(i===1&&p.q===3)speech=p.promises[0]?'Take my seal. Tell Father what the letter means before you travel to Rosehaven.':
    'Take my seal to Captain Fern in Rosehaven. She knows the road to Nightspire.'
  if(i===0&&p.q===1&&p.passage)speech='Take my letter to Elder Mira in Sunmill. Come home once she’s read it.'
  if(i===0&&p.q===1&&!p.passage&&p.bag.ironHook==='bare'){
    p.bag.ironHook='rigged'
    speech='That’s the hook! I’ve knotted a rope through the eye. Take it south to the flooded road. Stand by the reeds at the water’s edge and pull the branches loose. Give the beaver room to swim away.'
  }
  if(i===2&&firstFlame&&p.shrineFlame&&p.q===4)speech='Listen! The fountain is singing again. I’ll send the shrine flame to the pass. When the Demon Lord falls, return to me here in Rosehaven.'
  if(i===2&&p.q===4&&p.passage===4&&!p.shrineFlame)speech='Defeat Lady Kitsura at Moonpetal Shrine northwest of town and bring its flame back to me.'
  if(i===2&&p.q===4&&p.passage===7&&!p.promises[2])speech='The road to Nightspire is open. Reach level 60 to enter Demon Castle.'
  turnInJobs(i,prizes)
  afterNightspire.finish('pay',i)
  const receipt=payQuestRewards(prizes)
  const region=expeditionTowns.indexOf(i)
  if(region>=0)button+='<button onclick="expeditionPanel('+region+')">Regional jobs</button>'
  const news=neighborhood.home(i)
  if(news&&!cutscene&&!opening&&!receipt)speech+='<br><br>'+news
  if(i===0&&!p.visits[0])button+='<button onclick="dungeonAtlas(0)">Sewer map</button>'
  p.hp=stats()[1]
  save()
  show(towns[i][3],pic(locals[i],'portrait')+'<p>'+speech+'</p>'+opening+receipt+'<small>Health restored</small><p>'+button+'</p>')
  if(receipt)panel.classList.add('turn-in')
  if(cutscene)stories.play(cutscene)
}
function payQuestRewards(prizes){
  if(!prizes.length)return ''
  const total=k=>prizes.reduce((n,r)=>n+(r[k]||0),0)
  const gold=total('gold'),sp=total('sp'),pots=gainPotions(total('pots'))
  const xp=p.l>=75?0:total('xp')
  sound.fx('quest')
  reward(xp,gold)
  p.sp+=sp
  const parts=[]
  if(xp)parts.push(['xp','+'+xp+' XP'])
  if(gold)parts.push(['gold','+'+gold+' gold'])
  if(sp)parts.push(['sp','+'+sp+' skill point'])
  if(pots)parts.push(['pots','+'+pots+' potion'+(pots===1?'':'s')])
  const row=document.createElement('div')
  row.className='quest-float'
  for(const [kind,label] of parts){
    const span=document.createElement('span')
    span.className=kind
    span.textContent=label
    row.appendChild(span)
  }
  // DOM animation stays visible while dialogue pauses the combat canvas.
  row.addEventListener('animationend',()=>row.remove(),{once:true})
  $('questRewards').replaceChildren(row)
  return '<div class="quest-receipt"><small>'+prizes.map(r=>r.name).join(' · ')+'</small><b>'+
    parts.map(a=>a[1]).join(' · ')+'</b>'+(pots<total('pots')?'<small>Potion pouch full</small>':'')+'</div>'
}
