// A seal is separate from the old chest flag. Returning heroes can solve
// previously looted grottos without collecting a second chest.
const vaults=[
  ['Wickwing','crystal','fan','Lantern sparks','echo','0213',0,0,'When the miners lost the trail, lantern moths lit the stones in order.'],
  ['Kilnback','ember','charge','Molten rush','link',9,1,3,'The old kiln shares its fire with the stones on either side.'],
  ['Glacier Fang','ice','ring','Ice halo','mirror','3102',2,4,'An ice wall remembers the last footstep first.'],
  ['Briar Horn','grove','leap','Bramble leap','link',5,3,1,'Each root drinks from the next. Wake only the shoots marked above.'],
  ['Riptide Shell','coast','pools','Rip current','echo','30213',4,2,'The tide singer left a five-note refrain in the rock.'],
  ['Silkpetal','petal','volley','Petal needles','mirror','12203',5,4,'The weaver reads her pattern from the far end of the loom.'],
  ['Eclipse Eye','veil','eclipse','Dark orbit','link',15,6,5,'Restore the four lights that once guided travelers through the mist.'],
  ['Mossbell','hive','nova','Spore bloom','echo','132012',7,3,'A six-beat call drew the first bees from the heart of the woods.']
].map(([name,theme,pattern,spell,type,code,id,material,lore])=>({name,theme,pattern,spell,type,code,id,material,lore}))
const runeNames=['Sun','Moon','Leaf','Star']
const sigilInks=['#ffce56','#73dcff','#9ae169','#fa9ac2']
const plateX=[42,78,114,150]
function hollow(g){return p.hollows[g.id]??={value:0,open:false,won:false}}
function approachLevel(g){return g.id===0?2:Math.max(3,passages.level(g.x,g.y))}
function directions(v){
  return v.type==='echo'?'Follow the symbols from left to right.':v.type==='mirror'?'Follow the symbols from right to left.':'Match the four lights above. Each press flips that tile and its immediate neighbors.'
}
function solution(v){return v.type==='mirror'?[...v.code].reverse().join(''):v.code}
function flipPlates(n){return (7<<n)>>1&15}
function nextPlate(v,s){
  if(v.type!=='link')return +solution(v)[s.value]
  for(let i=1;i<=15;i++){
    let result=s.value,first=-1
    for(let k=0;k<4;k++)if(i&(1<<k)){
      result^=flipPlates(k)
      if(first<0)first=k
    }
    if(result===v.code)return first
  }
}
function sealInfo(hint=false){
  const g=inside?.cave
  if(!g)return
  const v=vaults[g.id],s=hollow(g)
  if(s.open)return passageInfo()
  const sequence=v.type==='link'?runeNames.filter((_,i)=>v.code&(1<<i)).join(' + '):[...v.code].map(n=>runeNames[n]).join(' · ')
  show(g.name,'<p>'+v.lore+'</p>'+'<p><b>'+sequence+'</b></p><p>'+directions(v)+'</p>'+
    '<small>Tap a tile or stand on it and press E. Read the engraving at the chest again for a hint.</small>'+
    (hint?'<p><b>Try '+runeNames[nextPlate(v,s)]+' next.</b></p>':'')+
    '<p><button class="gold" onclick="resume()">Try it</button><button onclick="sealInfo(true)">Hint</button><button onclick="hollow(inside.cave).value=0;resume()">Reset</button></p>','')
}
function pressPlate(n){
  const g=inside.cave,s=hollow(g),v=vaults[g.id]
  if(s.open||!p.loot.includes(g.loot))return
  if(v.type==='link'){
    s.value^=flipPlates(n);s.open=s.value===v.code
  }else{
    const line=solution(v)
    if(n===+line[s.value])s.value++
    else {s.value=0;note('The lights fade · Start again')}
    s.open=s.value===line.length
  }
  inside.flash={at:performance.now(),n}
  save()
  if(s.open)note('A passage opens in the east wall')
}
function sealAction(){
  const {cave:g,x,y}=inside,s=hollow(g)
  if(y>=116&&Math.abs(x-96)<17)return ['Leave']
  const near=Math.hypot(x-96,y-52)<35
  if(!p.loot.includes(g.loot))return near?['Open']:null
  if(s.open&&Math.hypot(x-151,y-65)<22)return ['Passage']
  if(near&&y<83)return [s.open?'Passage':'Clue']
  if(!s.open){
    const k=plateX.findIndex(a=>Math.abs(a-x)<17&&Math.abs(y-96)<14)
    if(k>=0)return [runeNames[k],k]
  }
  return null
}
function useSeal(action){
  if(action[0]==='Open')return openCaveChest()
  if(action[0]==='Clue')return sealInfo()
  if(action[0]==='Passage')return passageInfo()
  if(Number.isInteger(action[1]))pressPlate(action[1])
}
function sealTap(x,y){
  const g=inside.cave
  if(!p.loot.includes(g.loot))return false
  if(hollow(g).open&&x>=130&&y<=80)inside.target={x:151,y:68,action:true}
  else if(!hollow(g).open&&y>=81&&y<109&&x>23&&x<169)
    inside.target={x:plateX[Math.floor((x-24)/36)],y:96,action:true}
  else if(y<62&&x>45&&x<147)inside.target={x:96,y:73,action:true}
  else return false
  return true
}
const glyphs=[
 ['...#...','.#...#.','..###..','#.###.#','..###..','.#...#.','...#...'],
 ['..###..','.##....','###....','###....','####..#','.#####.','..###..'],
 ['.....##','..#####','.###.##','.##.##.','.#.###.','..###..','.#.....'],
 ['...#...','..###..','#######','.#####.','..###..','.##.##.','.#...#.']
]
function drawGlyph(x,y,i,lit=true){
  const rows=glyphs[i]
  ctx.fillStyle=lit?sigilInks[i]:'#67637b'
  for(let j=0;j<7;j++)for(let k=0;k<7;k++)if(rows[j][k]==='#')ctx.fillRect(x+k-3,y+j-3,1,1)
}
function drawSeal(now){
  const g=inside.cave,s=hollow(g),v=vaults[g.id]
  if(!p.loot.includes(g.loot))return
  function block(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  if(s.open){
    glow(151,46,28,g.col+'70')
    block(135,33,32,28,'#17142a');block(139,28,24,33,'#17142a')
    for(let i=0;i<4;i++){
      block(135-i,55+i*3,32+i*2,3,'#29273d')
      block(135-i,55+i*3,32+i*2,1,g.col)
      for(const x of [135,162])block(x,34+i*5,5,4,'#8c7992')
    }
    for(let j=0;j<5;j++)block(147+j,39+j+Math.round(Math.sin(now/222)),9-2*j,1,g.col)
    runText(s.won?'Tunnel':'Passage',151,24,'#fff3b0',10)
    return
  }
  const linked=v.type==='link',count=linked?4:v.code.length
  block(96-7*count-3,9,14*count+6,19,'#17132c')
  block(96-7*count-2,10,14*count+4,1,'#ffdb87')
  for(let i=0;i<count;i++){
    const k=linked?i:+v.code[i],x=96-7*count+i*14+7
    const active=linked?v.code&(1<<i):v.type==='mirror'?i>=count-s.value:i<s.value
    drawGlyph(x,18,k,!linked||active)
    block(x-4,24,9,2,active?'#fff6ae':'#4b4662')
  }
  for(const [i,x] of plateX.entries()){
    const lit=linked?s.value&(1<<i):inside.flash?.n===i&&now-inside.flash.at<430
    const c=sigilInks[i]
    if(lit)glow(x,96,20,c+'cc')
    block(x-12,88,24,18,'#211a30');block(x-10,86,20,21,'#231b36')
    block(x-11,89,22,13,lit?'#fff0ba':'#a68a87')
    block(x-9,87,18,17,lit?c:'#78627a')
    block(x-8,89,16,12,lit?'#3e2a4c':'#28233c')
    drawGlyph(x,95,i)
    block(x-6,102,12,2,lit?'#fffdd4':'#4b3c59')
  }
  runText(linked?'Match the lights':v.type==='mirror'?'Right to left':'Left to right',96,78,'#fff1bf',10)
}

// Save the current trial as a single combat room. Its victory must never
// increment a dungeon clear, grant a sigil or satisfy a hunt contract.
function keeperData(g){
  const v=vaults[g.id]
  return {...v,id:20+g.id,cave:g.id,name:g.name,tint:g.col,foes:['','','',v.name],level:approachLevel(g)}
}
function tunnelEnd(g){
  const [x,y,w]=rangesOfHills.find(q=>q.gate===g)
  return {x:x+w*tileUnit/2,y:y-57}
}
function tunnelMarkers(now){
  for(const g of grottos){
    if(!p.hollows[g.id]?.won)continue
    const o=tunnelEnd(g)
    if(dist(p,o)>600)continue
    anchor(o)
    const x=o.x,y=o.y
    ellipse(x,y,52,20,'#19182a')
    ellipse(x,y,43,15,g.col)
    ellipse(x,y,36,11,'#251737')
    for(let j=0;j<3;j++)sparkle(x+20*Math.cos(j*2),y-((now*.035+17*j)%53),7,g.col)
    if(dist(o,p)<340)signText(x,y-64,g.name+' · Tunnel')
  }
}
function travelTunnel(g,north){
  if(delve||!p.hollows[g.id]?.won)return
  if(north?inside?.cave!==g:inside||dist(p,tunnelEnd(g))>93)return
  const dest=north?tunnelEnd(g):{x:g.x,y:g.y+44}
  if(passages.deny(dest))return
  clearRoom()
  Object.assign(p,freePosition(dest))
  backFacing=north;sideFacing=false;effects=[];sky=null;p.route=-1
  resume();note(g.name+' · '+(north?'North exit':'South exit'))
}
function passageInfo(){
  const g=inside?.cave
  if(!g||!hollow(g).open)return
  const d=keeperData(g)
  if(hollow(g).won)return show(g.name,'<p>'+d.foes[3]+' has lifted the seal. The tunnel leads to the north side of the ridge.</p><button class="gold" onclick="travelTunnel(inside.cave,true)">Travel north</button>')
  show('A hidden passage','<div class="gate-card"><img alt="" src="'+keeperArt(g.id).toDataURL()+'"><div><b>'+d.foes[3]+' · Lv '+d.level+'</b><br>'+d.spell+'</div></div>'+
    '<p>Defeat the keeper to open a permanent shortcut through the ridge. Watch for red circles and dodge the glowing shots.</p><small>Your chest and puzzle progress are safe if you retreat.</small><p><button class="gold" onclick="challengeKeeper()">Enter passage</button></p>')
}
function challengeKeeper(){
  const g=inside?.cave
  if(!g||delve||!hollow(g).open||hollow(g).won)return
  const d=keeperData(g),e=newFoe(d,3,160,95)
  e.h=e.max=Math.round(e.max*.68);e.level=d.level
  clearRoom()
  const room={index:0,seed:13642+g.id,kind:'boss',tag:'B',exits:{},blocks:[],foes:[e]}
  p.run={id:d.id,cave:g.id,rooms:[room],current:0,x:160,y:174,kills:0,keys:0,found:0,xp:0,recent:[]}
  prepareRoom();resume()
}
function keeperVictory(e){
  const {run,d}=delve,g=grottos[run.cave],state=hollow(g)
  if(state.won||run.done)return
  state.won=true;run.done=true;run.kills=1;delve.aim=null;delve.events=[]
  const mat=vaults[g.id].material,n=mat>=4?1:3
  const xp=p.l>=75?0:expeditionXP(d.level,.24),gold=5+Math.floor(d.level/5)
  run.xp=xp;reward(xp)
  putDrop(e,{stock:{[mat]:n},gold},2)
  save();afterBoss(keeperMenu)
}
function keeperMenu(){
  const {d,run}=delve
  const loot=run.done&&groundLoot().length>0
  const body=run.done?
    '<p>'+d.foes[3]+' has opened the tunnel.</p><b>'+run.xp+' XP</b>'+
      (loot?'<p><small>Walk near the loot here or at the exit.</small></p>':''):
    '<p>'+d.foes[3]+' · Lv '+d.level+' · '+d.spell+'</p><small>Dodge with the hotbar. Retreating resets the fight and keeps the seal open.</small>'
  const actions=run.done?
    (loot?'<button class="gold" onclick="resume()">Gather loot</button>':'')+
      '<button onclick="finishKeeper(true)">North exit</button><button onclick="finishKeeper(false)">Grotto</button>':
    '<button class="gold" onclick="resume()">Fight</button><button onclick="finishKeeper(false)">Retreat</button>'
  show(run.done?'Tunnel unlocked':d.name,body+fieldNotes()+'<div class="reward-actions">'+actions+'</div>'+
    '<div class="reward-actions secondary"><button onclick="saveBook.open()">Saves</button><button onclick="comfort.open()">Display</button><button onclick="sound.open()">Sound</button><button onclick="saveBook.leave()">Title screen</button></div>','')
}
function finishKeeper(north){
  if(delve?.run.cave==null)return
  const run=delve.run,g=grottos[run.cave]
  p.run=null;clearDelve()
  p.x=g.x;p.y=g.y+42
  if(north){
    const exit=tunnelEnd(g)
    leaveDrops(run,{x:exit.x+46,y:exit.y})
  }
  enterCave(g)
  if(north)travelTunnel(g,true)
  else{
    leaveDrops(run,{x:108,y:110})
    save()
  }
}
function grottoJournal(){
  if(delve)return
  const rows=[...grottos].sort((a,b)=>approachLevel(a)-approachLevel(b)).map(g=>{
    const state=hollow(g)
    const detail=state.won?'Tunnel open':state.open?'Keeper waiting':p.loot.includes(g.loot)?'Unsolved seal':'Find the arch'
    const zone=biomes[region(g.x,g.y)]?.[4]||'Briar Meadows'
    return '<button class="wide" onclick="trackGrotto('+g.id+')"><img alt="" src="'+keeperArt(g.id).toDataURL()+'"><span>'+g.name+' · Lv '+approachLevel(g)+'<small>'+zone+' · '+detail+'</small></span></button>'
  }).join('')
  show('Grotto trails','<p>Follow the arrow to the south face. Light both lanterns, defeat the guards and open the chest to reveal the seal. Defeat the keeper beyond it to open a tunnel.</p>'+rows,'journal()')
}
function trackGrotto(i){
  if(delve||!grottos[i]||passages.deny(grottos[i]))return
  if(inside)clearRoom()
  p.expedition.tracking=p.track=p.seek=-1
  p.route=-2-i
  resume()
}
function grottoHint(){
  if(!inside.lit.every(Boolean))return 'Light both lanterns'
  if(inside.bats?.length)return 'Hold Attack to fight the guards'
  if(!p.loot.includes(inside.cave.loot))return 'Open the chest'
  return hollow(inside.cave).open?'Enter the east passage':'Tap the chest for a rune clue'
}
