// Sound follows the attack, collapse and walking events, never the render
// loop. Keep short secondary cues quieter than the initial cast.
const foley=(()=>{
  const elements={
    fire:'castFire',ice:'castIce',water:'castWater',storm:'castStorm',arcane:'castArcane',
    blade:'castBlade',holy:'castHoly',steel:'castSteel',earth:'castEarth',arrow:'castArrow',
    nature:'castNature',poison:'castPoison',shadow:'castShadow'
  }
  function attack(){
    const w=namedWeapon()
    if(w){
      const cue={reed:'castWater',furnace:'castFire',orrery:'castArcane',ferry:'castBlade',breach:'castSteel',glaive:'castIce',willow:'arrow',thorn:'castNature',blackwake:'castArrow'}
      sound.fx(cue[p.weapon],1/w.style[3],0,.43)
      return
    }
    if(p.path<0)return sound.fx(['bolt','sword','arrow'][p.i])
    const id=pathId(),tier=attackTier()
    const cue=id===1&&tier===2?'castIce':id===7?'castArrow':elements[pathEl()]
    sound.fx(cue,1.24-.08*tier,0,.39)
    if(id===7)sound.fx('arrow',1.18,.07,.32)
    if(id===8)sound.fx('castArrow',1.25,0,.31)
  }
  function cast(a){
    const rate=a.cd>=20 ? .87 : a.cd<=8 ? 1.08 : 1
    if(a.type==='heal'){
      if(a.el==='water')sound.fx('castWater',1.1,0,.34)
      return sound.fx('castHeal',1,.06,.68)
    }
    if(a.type==='guard'){
      if(a.el==='steel')sound.fx('castSteel',.86,0,.44)
      return sound.fx('castWard',a.el==='holy'?1.3:1,.04,.55)
    }
    if(a.type==='dodge')return sound.fx(a.name==='Shadowstep'?'castShadow':'castDodge',1,0,.46)
    if(a.type==='sky'&&a.el==='storm')sound.fx('castThunder',.95,.13,.46)
    if(a.el==='blade'||a.shape==='arrow')sound.fx(a.el==='blade'?'sword':'arrow',rate,0,.34)
    sound.fx(elements[a.el]||'spell',rate,0,.6)
  }
  // Repeated cues are fired by the spell's own callbacks so an interrupted
  // attack can't keep firing arrows or lightning after the player leaves.
  function pulse(a,i){
    if(i>0&&i%2===0)sound.fx(elements[a.el],1.18-i*.025,0,.29)
  }

  // The physical death animation also identifies a creature's sound family.
  // A few dungeon sprites share animations across very different creatures.
  const calls={
    'Wharf Rat':'fallRat','Gilt Rat':'fallRat','Goblin Slinger':'fallGoblin',
    'Goblin Captain':'fallGoblin','Warchief Brakka':'fallGoblin',
    'Dune Scarab':'fallSpider','Sand Viper':'fallScorpion','Bone Guard':'fallSkeleton',
    'Lunar Moth':'fallBat','Moon Hare':'fallRat','Frost Bear':'fallYeti',
    'Snow Owl':'fallBat','Petal Fox':'fallWolf','Thunder Roc':'fallBat',
    'Hellfire Bat':'fallBat','Gearmite':'castSteel','Bolt Drone':'castStorm',
    'King Slime':'fallKing','Demon Lord':'fallDemon'
  }
  let lastFall=-Infinity,voices=0
  function death(e,family,boss,rare,now){
    // A boss can take all of its minions down in one frame.
    if(now<lastFall||now-lastFall>130){lastFall=now;voices=0}
    if(!boss&&voices>=2)return
    voices=boss?2:voices+1
    const foe=delve?.d.foes[e.role]
    const name=calls[foe]||'fall'+family[0].toUpperCase()+family.slice(1)
    const pitch=boss ? .82 : rare ? .9 : e.role===1 ? 1.12 : 1
    sound.fx(effectRanges[name]?name:'fall',pitch,0,boss ? .75 : .47)
    if(boss)sound.fx('fallBoss',foe==='Demon Lord' ? .74 : 1,.39,.52)
  }

  function floor(){
    if(inside)return inside.cave?'Stone':'Wood'
    if(delve){
      const theme=delve.d.theme
      if((theme==='sewer'||theme==='slime')&&dungeonTraits.speed(delve)<1)return 'Splash'
      return ({ice:'Snow',grove:'Grass',petal:'Grass',pirate:'Wood',fort:'Wood',sand:'Dirt',coast:'Dirt'})[theme]||'Stone'
    }
    const {x,y}=p
    if(crossings.some(([u,v])=>Math.abs(x-u)<160&&Math.abs(y-v)<52)||
       docks.some(([u,v,w,h])=>x>=u&&x<u+w*tileUnit&&y>=v&&y<v+h*tileUnit))return 'Wood'
    if(surface(p)!=='land'||puddleAt(x,y))return 'Splash'
    if(onStreet(p))return 'Stone'
    if(distanceTo(roads,x,y)<85)return 'Dirt'
    const zone=region(x,y)
    return zone===3?'Snow':zone===4?'Dirt':'Grass'
  }
  let area,travelled=0,lastMove=-Infinity,lastStep=-Infinity,right=false,phase=0
  function step(actor,x,y,now){
    const d=Math.hypot(actor.x-x,actor.y-y)
    if(d<.001||downed||!overlay.hidden||document.hidden||(!delve&&!inside&&p.voyage?.boat)){
      phase=0;area=null
      return
    }
    const here=delve||inside||p
    // A full walk cycle covers two strides. Start close to the first footfall.
    const stride=delve?22:inside?15:62
    if(here!==area||now<lastMove||now-lastMove>200){
      if(now<lastMove)lastStep=-Infinity
      area=here;travelled=stride*.8;phase=0
    }
    lastMove=now
    travelled+=d
    const contact=travelled>=stride
    if(contact){
      if(Math.floor(travelled/stride)%2)right=!right
      travelled%=stride
    }
    if(!contact){
      if(phase&&travelled>=stride*.5)phase=right?2:0
      return
    }
    phase=travelled<stride*.5?(right?1:3):(right?2:0)
    const material=floor()
    if(!inside&&!delve)trackPrint(x,y,now,right,material)
    if(now-lastStep<180)return
    lastStep=now
    const cue=material==='Grass'&&right?'stepGrass2':'step'+material
    sound.fx(cue,right?1.045:.96,0,material==='Splash' ? .23 : .145)
  }
  let lastMatch=-Infinity
  function matchup(mark){
    const now=performance.now()
    if(!mark||now-lastMatch<320)return
    lastMatch=now
    if(mark===elementMarks.weak)sound.fx('castSteel',1.55,.04,.17)
    if(mark===elementMarks.resist)sound.fx('castWard',.68,.03,.18)
  }
  function walkFrame(){return area===(delve||inside||p)?phase:0}
  return {attack,cast,pulse,death,step,walkFrame,matchup}
})()
