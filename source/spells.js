// ---------------------------------------------------------------------------
// Spells: every technique has its own damage, targeting, status effect and
// visual. Overworld and dungeon combat share the same code through scene().
// ---------------------------------------------------------------------------
const pathElements=['fire','water','storm','steel','holy','blade','arrow','nature','poison']
const classElements=['arcane','blade','arrow']
const pathEl=()=>p.path<0?classElements[p.i]:pathElements[pathId()]
// SP(name, description, cooldown, power, mode, element, options)
const SP=(name,desc,cd,amount,type,el,o={})=>({name,desc,cd,amount,type,el,...o})
const classSpells=[
  [SP('Arcane Burst','Blasts nearby foes outward and leaves them dazed.',7,1.8,'area','arcane',{at:'self',r:58,n:6,knock:16,slow:1.5,rune:1}),
   SP('Mana Ward','Reduces incoming damage for 4 seconds.',14,.45,'guard','arcane'),
   SP('Arcane Missiles','Five homing missiles seek out different foes.',9,.72,'barrage','arcane',{count:5,shape:'orb',size:3})],
  [SP('Whirlwind','Spin through foes in reach with a heavy cut.',7,2,'area','blade',{at:'self',r:50,n:8,knock:12,slashes:2}),
   SP('Iron Guard','Reduces incoming damage for 4 seconds.',14,.45,'guard','steel'),
   SP('Warcry','A shout that stuns nearby foes and leaves them exposed.',14,.9,'area','steel',{at:'self',r:76,n:8,stun:1.4,vuln:5})],
  [SP('Piercing Arrow','Pierces up to three foes in a line.',7,1.8,'line','arrow',{n:3,width:20}),
   SP('Stagger Shot','Hits a group and slows them to a crawl.',12,1.15,'area','arrow',{at:'focus',r:46,n:6,slow:3.5,vines:1}),
   SP('Rapid Fire','Six quick arrows at a single foe.',10,.52,'multi','arrow',{count:6,gap:75})]
]
const pathSpells=[
 // Fire
  [SP('Flame Lash','A whip of fire scorches foes in front of you.',7,1.65,'area','fire',{at:'self',cone:1,r:62,n:5,burn:1,span:1.9}),
   SP('Firestorm','Fire rains on a wide area and ignites everything.',12,2.25,'rain','fire',{r:50,n:6,burn:1,shape:'meteor',count:9}),
   SP('Solar Inferno','A sun-bright eruption that burns everything near you.',20,3.15,'area','fire',{at:'self',r:84,n:8,burn:1,pillars:1,knock:10}),
   SP('Fireball','One huge fireball that explodes on impact.',8,2.6,'strike','fire',{splash:34,splashK:.55,burn:1,shape:'fireball',size:5}),
   SP('Meteor','Calls a meteor that lands after a short delay and stuns.',18,4.2,'meteor','fire',{r:44,n:8,stun:.9,burn:1}),
   SP('Phoenix Surge','Flames burst out, scorch foes and heal you.',26,3.6,'area','fire',{at:'self',r:92,n:8,burn:1,healPct:.15,pillars:1,knock:12})],
 // Water
  [SP('Frost Wave','A freezing wave slows every foe it touches.',7,1.6,'area','ice',{at:'self',wave:1,r:72,n:6,slow:3.5,span:1.5}),
   SP('Healing Rain','Cool rain restores 25% of your health.',16,.25,'heal','water'),
   SP('Glacial Tide','A huge tide slams foes and slows them.',20,3.1,'area','water',{at:'self',wave:1,r:96,n:8,slow:4,span:2.4,knock:10}),
   SP('Ice Lance','A piercing lance that freezes whatever it hits.',6,2.4,'line','ice',{n:3,width:18,stun:.9,slow:3,shape:'shard'}),
   SP('Frost Nova','Ice erupts around you and freezes nearby foes.',15,2.2,'area','ice',{at:'self',r:78,n:8,stun:1.8,slow:4}),
   SP('Blizzard','A blizzard batters one area with icy shards.',26,4.5,'zone','ice',{r:62,n:8,pulses:5,gap:520,slow:3,cloud:1,per:.9})],
 // Storm
  [SP('Chain Spark','Lightning arcs between up to three foes and shocks them.',7,1.65,'chain','storm',{n:3,shock:4,fall:.9}),
   SP('Thunderclap','Lightning drops on a group, stunning and shocking it.',13,2,'sky','storm',{n:4,stun:1.6,shock:4,sky:240}),
   SP('Tempest','A thunderhead arcs lightning through up to six foes.',20,3.2,'chain','storm',{n:6,shock:5,fall:.95,cloud:1,sky:1,stun:.6}),
   SP('Ball Lightning','A crackling orb that zaps foes along its path.',9,2.4,'orb','storm',{pulses:3,shock:3}),
   SP('Static Field','Charges the air around you, pulsing shocks for three seconds.',16,3,'zone','storm',{at:'self',r:66,n:8,pulses:4,gap:700,shock:4,per:.75}),
   SP('Storm Call','Summons a storm that rains lightning on nearby foes.',28,5.5,'storm','storm',{count:9,gap:320,stun:.5,shock:4})],
 // Knight
  [SP('Shield Slam','Slam a nearby foe hard enough to stun it.',7,1.8,'area','steel',{at:'focus',r:26,n:1,stun:1.2,knock:12,rune:1}),
   SP('Bulwark','Reduces damage greatly for 5 seconds.',15,.65,'guard','steel'),
   SP('Citadel Strike','Heavy impact with a brief stun.',20,3.35,'area','earth',{at:'focus',r:50,n:6,stun:1.6,knock:14}),
   SP('Shockwave','A rolling shockwave that drives foes back.',9,2,'area','earth',{at:'self',cone:1,r:80,n:6,knock:20,stun:.6,span:1.4}),
   SP('Taunting Roar','A roar that stuns foes and makes them take more damage.',16,1.2,'area','steel',{at:'self',r:88,n:8,stun:1.5,vuln:6}),
   SP('Earthbreaker','The ground splits, hammering everything around you.',26,4.8,'area','earth',{at:'self',r:100,n:8,stun:1.8,knock:12,cracks:1})],
 // Paladin
  [SP('Radiant Sweep','A sweep of light that hurts foes and heals you.',8,1.65,'area','holy',{at:'self',cone:1,r:66,n:6,bless:.10,span:2.4}),
   SP('Lay on Hands','Restores 30% of your health.',17,.30,'heal','holy'),
   SP('Judgment','Pillars of holy light crash down and heal you.',20,3,'sky','holy',{n:6,bless:.10,pillar:1,sky:140}),
   SP('Holy Smite','A beam of holy light that stuns and mends you.',7,2.7,'sky','holy',{n:1,stun:.8,bless:.06,pillar:1}),
   SP('Consecration','Hallowed ground that burns foes and mends you.',17,3.2,'zone','holy',{at:'self',r:64,n:8,pulses:4,gap:650,bless:.03,per:.8}),
   SP('Divine Shield','Become nearly invulnerable and restore health.',30,.92,'guard','holy',{healPct:.2,dur:6000})],
 // Sword Saint
  [SP('Twin Cut','Two crescent cuts that strike two foes.',6,2,'chain','blade',{n:2,fall:1,slash:1}),
   SP('Blade Dance','A ring of spinning blades shreds nearby foes.',12,2.4,'area','blade',{at:'self',r:56,n:8,slashes:3}),
   SP('Final Form','A decisive cross-shaped cut around you.',20,3.5,'area','blade',{at:'self',r:72,n:8,slashes:2,big:1}),
   SP('Crescent Wave','A wave of cutting air that pierces up to four foes.',8,2.2,'line','blade',{n:4,width:22,shape:'crescent'}),
   SP('Flash Step','Dash through the nearest foes, cutting them down.',12,2.8,'dash','blade',{n:4,width:16,dist:110}),
   SP('Thousand Cuts','A blinding flurry of strikes on two foes.',24,.62,'multi','blade',{count:8,gap:70,targets:2,crit:.2})],
 // Sharpshooter
  [SP('True Shot','A powerful extended-range shot.',7,2.35,'strike','arrow',{shape:'arrow'}),
   SP('Pinning Arrow','Pins a foe in place and slows it.',12,2.15,'strike','arrow',{shape:'arrow',stun:1.0,slow:3,vines:1}),
   SP('Deadeye','A devastating shot that always crits.',19,4.15,'strike','arrow',{shape:'arrow',crit:1,size:6}),
   SP('Ricochet','An arrow that bounces between up to four foes.',8,2,'chain','arrow',{n:4,fall:.92,bounce:1}),
   SP('Mark Prey','Marks a foe so all damage on it increases.',14,1.5,'strike','arrow',{shape:'arrow',vuln:8,mark:1}),
   SP('Rail Shot','An enormous shot that pierces every foe in a line.',26,5.2,'line','steel',{n:6,width:22,shape:'arrow',long:1,crit:.3})],
 // Ranger
  [SP('Split Volley','Arrows hit up to three foes.',7,1.8,'barrage','arrow',{count:3,shape:'arrow',spread:1}),
   SP('Rain of Arrows','Arrows fall on a wide area.',12,2.2,'rain','arrow',{r:52,n:6,shape:'arrow',count:12}),
   SP('Skyfall','Arrows strike up to six foes from above.',20,3.3,'sky','arrow',{n:6,shape:'arrow',sky:120}),
   SP('Entangle','Roots snare nearby foes in place.',10,1.2,'area','nature',{at:'focus',r:52,n:6,stun:1.8,vines:1}),
   SP('Hunter’s Volley','Nine arrows find their own targets.',15,.62,'barrage','arrow',{count:9,shape:'arrow',gap:70}),
   SP('Arrow Storm','An arrow storm batters one area for several seconds.',28,5.6,'zone','arrow',{r:64,n:8,pulses:5,gap:480,rain:1,per:.9})],
 // Rogue
  [SP('Venom Dart','Poisons a target and nearby foes.',7,1.5,'area','poison',{at:'focus',r:34,n:4,poison:1,dart:1}),
   SP('Shadowstep','Dash away with a brief immunity window.',10,1,'dodge','shadow'),
   SP('Nightshade','Poisons a wide group.',20,3.1,'area','poison',{at:'self',r:84,n:8,poison:1,mist:1}),
   SP('Smoke Bomb','A cloud that slows and poisons, and covers your escape.',13,.8,'zone','shadow',{at:'focus',r:48,n:8,pulses:3,gap:700,poison:1,slow:2.5,cloud:1,evade:1400,per:.4}),
   SP('Backstab','Dash behind a foe for a vicious strike.',10,3.8,'dash','shadow',{n:1,width:20,dist:130,crit:.6,poison:1}),
   SP('Death Blossom','A bloom of venom blades that stacks poison.',26,5,'area','poison',{at:'self',r:92,n:8,poison:1,vuln:5,slashes:2,mist:1})]
]
const spellPath=[]
// Legacy tables used by guides keep their shape: [name, desc, cd, type, amount].
classActives.splice(0,classActives.length,...classSpells.map(c=>c.slice(0,2).map(s=>[s.name,s.desc,s.cd,s.type,s.amount])))
pathActives.splice(0,pathActives.length,...pathSpells.map(path=>path.slice(0,3).map(s=>[s.name,s.desc,s.cd,s.type,s.amount])))
skillKeys.splice(0,skillKeys.length,'dodge','technique','utility','technique2','path0','path1','path2','path3','path4','path5','potion')

// ---- scene helpers --------------------------------------------------------
function scene(){
  if(delve)return {dg:true,o:delve.run,u:1,tok:delve,foes:()=>living(delve.room)}
  return {dg:false,o:p,u:tileUnit,tok:p,foes:()=>enemies.filter(e=>e.h>0)}
}
// Spell visuals live in the same coordinate space as the entity they follow.
// In the scenic camera, far objects are squeezed toward the player.
function view(pt,feet=pt.y){
  if(delve||inside)return pt
  const dy=projectedY(pt.x,feet)-projectedY(p.x,p.y)
  const f=perspective(dy)
  return {x:p.x+(pt.x-p.x)*f,y:p.y+(dy+pt.y-feet)*f}
}
function bodyOf(e,c){
  if(c.dg)return view({x:e.x,y:e.y-(e.role===3?24:12)})
  const h=art[e.kind].height*tileUnit*(e.miniboss!=null?1.6:1),lift=e.kind==='bat'||e.kind==='wasp'||e.kind==='wisp'||e.kind==='wraith'||e.kind==='imp'?28:0
  return view({x:e.x,y:e.y-h*.5-lift},e.y)
}
function handOf(o,c){return view(c.dg?{x:o.x,y:o.y-14}:{x:o.x,y:o.y-46},o.y)}
function feetOf(e){return view({x:e.x,y:e.y})}
const spellColor={fire:'#ffb25a',ice:'#9fe8ff',water:'#8fe6ff',storm:'#d8bcff',arcane:'#c9d4ff',holy:'#fff0a8',blade:'#ffc2b8',steel:'#cfe6ff',earth:'#ead9a8',arrow:'#ffe2a6',nature:'#c8f59a',poison:'#c7f26a',shadow:'#cdb8ff'}
const later=(()=>{
  const q=[]
  function add(ms,fn){q.push({at:performance.now()+ms,fn,tok:delve||p})}
  function tick(now){
    for(let i=q.length-1;i>=0;i--){
      const j=q[i]
      if(j.tok!==(delve||p)){q.splice(i,1);continue}
      if(now>=j.at){
        q.splice(i,1)
        if(overlay.hidden)try{j.fn()}catch(e){console.error(e)}
        if(downed)return
      }
    }
  }
  function clear(){q.length=0}
  return {add,tick,clear}
})()
const oldUpdate=update
update=function(now,dt){later.tick(performance.now());if(!downed)oldUpdate(now,dt)}

// ---- damage and status application ------------------------------------------
function critChance(a){
  let c=.07+(a.crit||0)
  const id=pathId();if(id===6||id===8)c+=.08
  return Math.min(1,c)
}
function impact(e,raw,a,opt={}){
  const c=opt.c||scene(),now=performance.now()
  if(!e.h||e.h<=0)return 0
  const primary=!opt.followUp&&!opt.passive
  if(primary)techniques.link(c,e,a)
  if(primary&&c.dg&&a.type)trials.skill(e)
  const gap=Math.max(0,(c.dg?delve.d.level:e.level)-p.l)
  let d=(opt.power??stats()[0])*raw/(1+.10*gap)*(.92+Math.random()*.16)
  let crit=a.crit>=1||Math.random()<critChance(a)
  if(opt.noCrit)crit=false
  if(crit)d*=1.7
  const marked=Math.max(e.vuln||0,e.shock||0)>0
  if(marked)d*=1.25
  const ef=elementFactor(e,a.el);d*=ef.mult*(opt.followUp?trials.followUp(e):primary?heirlooms.strike(a.el):1)
  foley.matchup(ef.mark)
  d=Math.max(1,Math.round(d))
  e.h=Math.max(0,e.h-d)
  if(c.dg)e.flash=.22;else e.hit=now+230
  const boss=e.role===3||e.miniboss!=null
  if(a.stun)e.stun=Math.max(e.stun||0,boss?Math.min(.55,a.stun*.35):a.stun)
  if(a.stun)heirlooms.interrupt(e)
  if(a.slow)e.slow=Math.max(e.slow||0,boss?a.slow*.6:a.slow)
  if(a.vuln)e.vuln=Math.max(e.vuln||0,a.vuln)
  if(a.shock)e.shock=Math.max(e.shock||0,a.shock)
  if(a.burn)applyBurn(e,Math.max(1,Math.round(d*.15)),5,.45)
  if(a.poison){
    const stacks=Math.min(4,1+(e.dot?.poison?e.dot.stacks:0))
    e.dot={stacks,poison:true,wait:.45,ticks:6,value:Math.max(1,Math.round(d*.1*stacks))}
  }
  const col=crit?'#fff3a0':marked?'#ffe6a8':spellColor[a.el]||'#fffacd'
  const body=bodyOf(e,c)
  FX.popup(body.x,body.y-(c.dg?12:28)*(c.dg?1:1),d+ef.mark,col,{crit,delay:opt.delay||0,big:raw>=3})
  if(!e.h){
    if(c.dg)defeatFoe(e);else fieldKill(e,now)
  }else shove(e,opt.origin||c.o,opt.force??a.knock??(a.pulses||a.count||a.waves?2:5))
  return d
}
function aliveScene(c){return overlay.hidden&&(!c.dg||delve===c.tok&&!delve.run.done)}

// ---- targeting ------------------------------------------------------------------
function foesNear(c,range,clear=playerAttackClear){
  const from=c.o
  const all=c.foes().filter(e=>dist(from,e)<range/(c.dg?tileUnit:1)+(c.dg&&e.role===3?14:0)&&clear(from,e))
  all.sort((a,b)=>dist(a,from)-dist(b,from))
  const aimed=delve?.aim?.foe
  if(aimed&&all.includes(aimed)){all.splice(all.indexOf(aimed),1);all.unshift(aimed)}
  return all
}
function castRange(a){
  const extra=a.type==='line'||a.type==='strike'||a.type==='chain'||a.type==='barrage'||a.type==='multi'?130:a.type==='sky'||a.type==='rain'||a.type==='meteor'||a.type==='zone'?90:60
  return reach()+extra
}
function within(list,center,r,u,n){
  return list.filter(e=>dist(e,center)<r*u).slice(0,n||99)
}

// ---- visuals for each spell ---------------------------------------------------------
function shotAt(a,from,to,dur,hitFx=true,seed,t0=performance.now()){
  const c=scene(),el=a.el
  const shape=a.shape||(el==='fire'?'fireball':el==='ice'||el==='water'?'shard':el==='poison'||el==='shadow'?'dart':el==='arrow'||el==='nature'?'arrow':el==='blade'?'shard':'orb')
  FX.add({k:'proj',a:from,b:to,el,shape,dur,t0,arc:shape==='fireball'?6:shape==='arrow'?3:0,size:a.size||(shape==='fireball'?4:3),dg:c.dg,tail:7,seed})
  if(hitFx)FX.add({k:'burst',x:to.x,y:to.y,el,dur:320,t0:t0+dur,r:a.splash?a.splash*.6:11,dg:c.dg,n:9})
}
function slashAt(a,c,from,toward,r,n=1,big=false){
  const ang=Math.atan2(toward.y-from.y,toward.x-from.x)
  FX.add({k:'slash',x:from.x,y:from.y+(c.dg?3:8),ang,r,span:big?5.6:a.span||2.6,el:a.el,dur:300,n,dg:c.dg})
}
function guardFx(a,c,ms){
  const o=c.o
  FX.add({k:'ward',follow:()=>handOf(o,c),dy:c.dg?14:34,r:c.dg?20:24,el:a.el,dur:ms,dg:c.dg})
}

// ---- the casting modes ------------------------------------------------------------------
const spellModes={
  guard(a,c){
    const now=performance.now(),dur=a.dur||(a.amount>.5?5000:4000)
    guardUntil=now+dur;guardFactor=a.amount
    if(delve)delve.sleep=false
    if(a.healPct)restore(Math.ceil(stats()[1]*a.healPct))
    guardFx(a,c,dur);note(a.name+' · Guarded');return true
  },
  heal(a,c){
    if(p.hp>=stats()[1]){note('Full health');return false}
    restore(Math.ceil(stats()[1]*a.amount))
    FX.add({k:'heal',follow:()=>({x:c.o.x,y:c.o.y-(c.dg?4:8)}),el:a.el,dur:1500,dg:c.dg})
    if(a.el==='water')FX.add({k:'rain',x:c.o.x,y:c.o.y,r:c.dg?24:20,el:'water',dur:1500,dg:c.dg})
    note(a.name+' · Health restored');return true
  },
  dodge(a,c){evade(performance.now());FX.add({k:'trail',a:handOf(c.o,c),b:handOf(c.o,c),el:a.el,dur:420,dg:c.dg});note(a.name);return true},
  strike(a,c){
    const foes=foesNear(c,castRange(a));if(!foes.length)return noTarget(a)
    const e=foes[0],from=handOf(c.o,c),to=bodyOf(e,c),dur=clamp(dist(from,to)*(c.dg?1:1/tileUnit)*7,140,420)
    beginCast(a,c,e)
    if(a.el==='storm')FX.add({k:'bolt',pts:[from,to],el:'storm',gap:0,life:260,dg:c.dg})
    else if(a.el==='holy'){FX.add({k:'pillar',x:feetOf(e).x,y:feetOf(e).y,h:c.dg?70:90,r:6,el:'holy',dur:520,dg:c.dg,t0:performance.now()+60})}
    else shotAt(a,from,to,dur)
    if(a.mark)FX.add({k:'mark',follow:()=>bodyOf(e,c),el:'arrow',dur:Math.min(1800,a.vuln*180),dg:c.dg,t0:performance.now()+dur})
    if(a.vines)FX.add({k:'vines',follow:()=>feetOf(e),el:'nature',dur:900,dg:c.dg,t0:performance.now()+dur})
    const delay=a.el==='holy'?120:dur
    later.add(delay,()=>{
      if(!aliveScene(c))return
      impact(e,a.amount,a,{c})
      if(a.splash)sound.fx('castBlast',1.18,0,.4)
      if(a.splash)for(const o of within(c.foes(),e,a.splash,c.u))if(o!==e)impact(o,a.amount*a.splashK,a,{c,noCrit:true})
      if(a.splash)FX.add({k:'nova',x:to.x,y:to.y,r:a.splash,el:a.el,dur:420,dg:c.dg,n:10})
      if(a.bless)restore(Math.ceil(stats()[1]*a.bless))
    })
    return true
  },
  multi(a,c){
    const foes=foesNear(c,castRange(a));if(!foes.length)return noTarget(a)
    const targets=foes.slice(0,a.targets||1),from=handOf(c.o,c)
    beginCast(a,c,targets[0])
    for(let i=0;i<a.count;i++)later.add(i*(a.gap||80),()=>{
      if(!aliveScene(c))return
      const e=targets[i%targets.length];if(!e.h)return
      foley.pulse(a,i)
      const to=bodyOf(e,c)
      if(a.el==='blade'){
        const jitter={x:to.x+(Math.random()-.5)*18*c.u,y:to.y+(Math.random()-.5)*14*c.u}
        FX.add({k:'slash',x:jitter.x,y:jitter.y,ang:Math.random()*TAU,r:c.dg?9:10,span:2.4,el:'blade',dur:180,dg:c.dg})
      }else shotAt(a,handOf(c.o,c),{x:to.x+(Math.random()-.5)*8*c.u,y:to.y+(Math.random()-.5)*8*c.u},110+i*3,false,i)
      later.add(a.el==='blade'?0:100,()=>{if(aliveScene(c))impact(e,a.amount,a,{c,noCrit:false})})
    })
    return true
  },
  chain(a,c){
    const foes=foesNear(c,castRange(a));if(!foes.length)return noTarget(a)
    const chosen=[foes[0]],pool=foes.slice(1)
    while(chosen.length<(a.n||3)){
      const last=chosen.at(-1);let best=null,bd=Infinity
      for(const e of pool)if(!chosen.includes(e)){const d=dist(e,last);if(d<bd&&d<150*c.u/(c.dg?1:1)){best=e;bd=d}}
      if(!best)break;chosen.push(best)
    }
    beginCast(a,c,chosen[0])
    const pts=[handOf(c.o,c),...chosen.map(e=>bodyOf(e,c))]
    if(a.el==='storm'){
      FX.add({k:'bolt',pts,el:'storm',gap:75,life:300,dg:c.dg,fat:a.sky?4:3,amp:1.1})
      if(a.cloud)FX.add({k:'cloud',x:feetOf(chosen[0]).x,y:feetOf(chosen[0]).y,r:c.dg?30:34,el:'storm',high:1,dur:1100,dg:c.dg})
      if(a.sky)chosen.forEach((e,i)=>FX.add({k:'strike',x:feetOf(e).x,y:feetOf(e).y-(c.dg?6:10),h:c.dg?100:120,el:'storm',dur:420,dg:c.dg,t0:performance.now()+i*75+60,r:11}))
    }else if(a.el==='blade'){
      chosen.forEach((e,i)=>{const b=bodyOf(e,c);slashAt(a,c,{x:b.x,y:b.y},{x:b.x+(i%2?-1:1)*20,y:b.y-6},c.dg?14:15,2)})
    }else{
      const start=performance.now()
      for(let i=0;i<pts.length-1;i++)shotAt(a,pts[i],pts[i+1],150,false,undefined,start+i*130)
    }
    chosen.forEach((e,i)=>later.add(i*(a.el==='storm'?75:a.el==='blade'?90:130)+(a.el==='arrow'?150:50),()=>{
      if(!aliveScene(c))return
      impact(e,a.amount*Math.pow(a.fall||.9,i),a,{c,delay:0})
      const b=bodyOf(e,c);FX.add({k:'burst',x:b.x,y:b.y,el:a.el,dur:300,r:10,dg:c.dg,n:8})
    }))
    return true
  },
  line(a,c){
    const range=castRange(a),foes=foesNear(c,range);if(!foes.length)return noTarget(a)
    const o=c.o,first=foes[0],ang=Math.atan2(first.y-o.y,first.x-o.x),dx=Math.cos(ang),dy=Math.sin(ang)
    const reachLen=range/(c.dg?tileUnit:1)
    const hits=foes.filter(e=>{
      const rx=e.x-o.x,ry=e.y-o.y,along=rx*dx+ry*dy,side=Math.abs(rx*dy-ry*dx)
      return along>0&&along<reachLen&&side<(a.width||20)*c.u*(c.dg?1:1)
    }).slice(0,a.n||3)
    beginCast(a,c,first)
    const from=handOf(o,c),len=a.long?reachLen*1.1:Math.min(reachLen,dist(o,hits.at(-1))+24*c.u)
    const end=view({x:o.x+dx*len,y:o.y+dy*len-(c.dg?12:46)})
    if(a.shape==='crescent'){
      FX.add({k:'slash',x:from.x,y:from.y,ang,r:c.dg?18:20,span:2.4,el:a.el,dur:260,n:2,dg:c.dg})
      FX.add({k:'proj',a:from,b:end,el:a.el,shape:'shard',dur:300,tail:10,size:4,dg:c.dg,seed:1})
    }else FX.add({k:'proj',a:from,b:end,el:a.el,shape:a.shape||(a.el==='ice'?'shard':'arrow'),dur:a.long?220:260,tail:10,size:a.size||4,dg:c.dg,seed:2})
    hits.forEach((e,i)=>{
      const t=dist(o,e)/Math.max(1,len)*(a.long?220:260)
      later.add(t,()=>{
        if(!aliveScene(c))return
        impact(e,a.amount*Math.pow(.92,i),a,{c})
        const b=bodyOf(e,c);FX.add({k:'burst',x:b.x,y:b.y,el:a.el,dur:300,r:11,dg:c.dg,n:9})
      })
    })
    return true
  },
  area(a,c){
    const range=castRange(a),foes=foesNear(c,range)
    const focus=foes[0]
    if(a.at==='focus'&&!focus)return noTarget(a)
    if(a.at==='self'&&!focus&&!['Solar Inferno','Phoenix Surge','Nightshade','Death Blossom'].includes(a.name)&&a.cone)return noTarget(a)
    const o=c.o,center=a.at==='focus'?focus:o
    let hits=within(foes.length?c.foes().filter(e=>playerAttackClear(o,e)):[],center,a.r,c.u,0)
    if(a.cone&&focus){
      const ang=Math.atan2(focus.y-o.y,focus.x-o.x)
      hits=hits.filter(e=>{const q=Math.atan2(e.y-o.y,e.x-o.x);let d=Math.abs(q-ang);if(d>Math.PI)d=TAU-d;return d<(a.span||1.8)/2})
    }
    hits.sort((x,y)=>dist(x,center)-dist(y,center));hits=hits.slice(0,a.n||6)
    // The targeting search can extend beyond the actual blast radius.
    // Never spend an offensive cooldown on an empty circle.
    if(!hits.length&&!(focus&&a.at==='self'&&(a.healPct||a.bless)))return noTarget(a)
    beginCast(a,c,focus||hits[0])
    const fromHand=handOf(o,c),cp=a.at==='focus'?feetOf(focus):view({x:o.x,y:o.y-(c.dg?4:10)})
    const aim=focus?Math.atan2(focus.y-o.y,focus.x-o.x):0
    if(a.wave)FX.add({k:'wave',x:fromHand.x,y:fromHand.y+(c.dg?10:26),ang:aim,r:a.r,span:a.span||1.6,el:a.el,dur:520,dg:c.dg})
    else if(a.cone)slashAt(a,c,{x:fromHand.x,y:fromHand.y},{x:fromHand.x+Math.cos(aim)*30,y:fromHand.y+Math.sin(aim)*30},a.r*.62,a.el==='fire'?2:1)
    else if(a.slashes)slashAt(a,c,fromHand,{x:fromHand.x+1,y:fromHand.y},a.r*.55,a.slashes,a.big)
    if(!a.wave&&!(a.cone&&a.el!=='fire'))FX.add({k:'nova',x:cp.x,y:cp.y,r:a.r,el:a.el,dur:a.big||a.r>80?640:480,dg:c.dg,n:a.r>70?14:10,rune:a.rune})
    if(a.dart){const to=bodyOf(focus,c);shotAt(a,fromHand,to,150,false)}
    if(a.pillars)hits.slice(0,4).forEach((e,i)=>FX.add({k:'pillar',x:feetOf(e).x,y:feetOf(e).y,h:c.dg?60:80,r:5,el:a.el==='fire'?'fire':a.el,dur:520,dg:c.dg,t0:performance.now()+60+i*70}))
    if(a.cracks)for(let i=0;i<5;i++)FX.add({k:'burst',x:cp.x+Math.cos(i*1.256)*a.r*.5*c.u,y:cp.y+Math.sin(i*1.256)*a.r*.4*c.u,r:14,el:'earth',n:8,dur:520,dg:c.dg,t0:performance.now()+i*50})
    if(a.mist)FX.add({k:'cloud',x:cp.x,y:cp.y,r:a.r*.55,el:'poison',dur:900,dg:c.dg})
    if(a.vines&&focus)FX.add({k:'vines',follow:()=>feetOf(focus),el:'nature',dur:900,dg:c.dg})
    if(a.bless||a.healPct){
      restore(Math.ceil(stats()[1]*(a.bless||0)*(a.cone||a.at==='self'?1:0)));
      if(a.healPct){restore(Math.ceil(stats()[1]*a.healPct));FX.add({k:'heal',follow:()=>({x:o.x,y:o.y-4}),el:'holy',dur:1200,dg:c.dg})}
    }
    hits.forEach((e,i)=>later.add(80+i*35,()=>{
      if(!aliveScene(c))return
      impact(e,a.amount,a,{c,origin:center})
      const b=bodyOf(e,c);FX.add({k:'burst',x:b.x,y:b.y,el:a.el,dur:300,r:10,dg:c.dg,n:8})
    }))
    return true
  },
  sky(a,c){
    const foes=foesNear(c,castRange(a));if(!foes.length)return noTarget(a)
    const hits=foes.slice(0,a.n||4)
    beginCast(a,c,hits[0])
    hits.forEach((e,i)=>{
      const f=feetOf(e),delay=60+i*(a.sky>10?(a.sky||110):60)
      if(a.el==='storm')FX.add({k:'strike',x:f.x,y:f.y-(c.dg?4:8),h:c.dg?110:130,el:'storm',dur:520,dg:c.dg,t0:performance.now()+delay,r:a.n>2?14:11})
      else if(a.el==='holy')FX.add({k:'pillar',x:f.x,y:f.y,h:c.dg?72:100,r:7,el:'holy',dur:620,dg:c.dg,t0:performance.now()+delay})
      else FX.add({k:'drop',x:f.x,y:f.y-(c.dg?10:26),h:c.dg?80:110,sway:-8,shape:a.shape||'arrow',el:a.el,dur:260,dg:c.dg,t0:performance.now()+delay})
      later.add(delay+(a.el==='arrow'?250:210),()=>{
        if(!aliveScene(c))return
        impact(e,a.amount*(i?.9:1),a,{c})
        if(a.bless)restore(Math.ceil(stats()[1]*a.bless/Math.max(1,hits.length)))
        const b=bodyOf(e,c);FX.add({k:'nova',x:f.x,y:f.y,r:a.n>2?15:12,el:a.el,dur:340,dg:c.dg,n:8})
      })
    })
    if(a.n>3&&a.el==='storm')FX.add({k:'cloud',x:handOf(c.o,c).x,y:handOf(c.o,c).y+(c.dg?10:30),r:c.dg?28:30,el:'storm',high:1,dur:900,dg:c.dg})
    return true
  },
  rain(a,c){
    const foes=foesNear(c,castRange(a));if(!foes.length)return noTarget(a)
    const focus=foes[0],center=feetOf(focus),hits=within(foes,focus,a.r,c.u,a.n)
    beginCast(a,c,focus)
    FX.add({k:'rain',x:center.x,y:center.y,r:a.r*(a.el==='fire'?.9:1),el:a.el==='fire'?'fire':a.el,dur:1100,dg:c.dg})
    for(let i=0;i<(a.count||9);i++){
      const ang=Math.random()*TAU,rr=Math.sqrt(Math.random())*a.r*c.u,delay=80+i*(900/(a.count||9))
      const pt={x:center.x+Math.cos(ang)*rr,y:center.y+Math.sin(ang)*rr*.8}
      FX.add({k:'drop',x:pt.x,y:pt.y,h:c.dg?90:120,sway:a.shape==='meteor'?-14:-4,shape:a.shape||'arrow',el:a.el,dur:a.shape==='meteor'?420:240,dg:c.dg,t0:performance.now()+delay})
      FX.add({k:'burst',x:pt.x,y:pt.y,el:a.el,r:a.shape==='meteor'?13:7,n:8,dur:300,dg:c.dg,t0:performance.now()+delay+(a.shape==='meteor'?400:240)})
    }
    const waves=3
    for(let w=0;w<waves;w++)later.add(260+w*300,()=>{
      if(!aliveScene(c))return
      foley.pulse(a,w)
      for(const e of hits)if(e.h)impact(e,a.amount/waves,a,{c,delay:0,noCrit:w>0})
    })
    return true
  },
  zone(a,c){
    const foes=foesNear(c,castRange(a))
    const focus=foes[0]
    if(a.at!=='self'&&!focus)return noTarget(a)
    const o=c.o,anchorPt=a.at==='self'?o:{x:focus.x,y:focus.y}
    const cp=view({x:anchorPt.x,y:anchorPt.y})
    beginCast(a,c,focus||null)
    const dur=a.pulses*a.gap+300
    if(a.cloud)FX.add({k:'cloud',x:cp.x,y:cp.y,r:a.r*.7,el:a.el==='ice'?'ice':a.el,high:a.el==='ice'?1:0,dur,dg:c.dg})
    if(a.rain)FX.add({k:'rain',x:cp.x,y:cp.y,r:a.r,el:'arrow',dur,dg:c.dg})
    for(let i=0;i<a.pulses;i++)later.add(i*a.gap,()=>{
      if(!aliveScene(c))return
      foley.pulse(a,i)
      const center=a.at==='self'?c.o:anchorPt,pc=view({x:center.x,y:center.y-(c.dg?4:10)})
      if(a.el==='storm')FX.add({k:'nova',x:pc.x,y:pc.y,r:a.r,el:'storm',dur:420,dg:c.dg,n:12})
      else if(a.el==='holy')FX.add({k:'nova',x:pc.x,y:pc.y,r:a.r,el:'holy',dur:480,dg:c.dg,n:12})
      else if(a.el==='ice'){for(let j=0;j<3;j++){const ang=Math.random()*TAU,rr=Math.random()*a.r*c.u;FX.add({k:'drop',x:pc.x+Math.cos(ang)*rr,y:pc.y+Math.sin(ang)*rr*.8,h:c.dg?70:90,sway:-6,shape:'shard',el:'ice',dur:200,dg:c.dg})}}
      else if(a.rain){for(let j=0;j<4;j++){const ang=Math.random()*TAU,rr=Math.random()*a.r*c.u;FX.add({k:'drop',x:pc.x+Math.cos(ang)*rr,y:pc.y+Math.sin(ang)*rr*.8,h:c.dg?70:100,sway:-4,shape:'arrow',el:'arrow',dur:200,dg:c.dg})}}
      else FX.add({k:'nova',x:pc.x,y:pc.y,r:a.r*.8,el:a.el,dur:420,dg:c.dg,n:9})
      const inside=within(c.foes(),center,a.r,c.u,a.n)
      for(const e of inside){
        impact(e,a.amount*(a.per||1),a,{c,noCrit:i>0})
        if(a.bless)restore(Math.ceil(stats()[1]*a.bless))
      }
    })
    if(a.evade)dodgeUntil=Math.max(dodgeUntil,performance.now()+a.evade)
    return true
  },
  storm(a,c){
    const foes=foesNear(c,castRange(a)+40);if(!foes.length)return noTarget(a)
    beginCast(a,c,foes[0])
    const hp=handOf(c.o,c)
    FX.add({k:'cloud',x:hp.x,y:hp.y+(c.dg?8:26),r:c.dg?34:38,el:'storm',high:1,dur:a.count*a.gap+700,dg:c.dg})
    for(let i=0;i<a.count;i++)later.add(260+i*a.gap,()=>{
      if(!aliveScene(c))return
      const live=foesNear(c,castRange(a)+40);if(!live.length)return
      const e=live[Math.floor(Math.random()*live.length)],f=feetOf(e)
      foley.pulse(a,i)
      FX.add({k:'strike',x:f.x,y:f.y-(c.dg?4:8),h:c.dg?120:140,el:'storm',dur:480,dg:c.dg,r:13})
      later.add(110,()=>{if(aliveScene(c)){impact(e,a.amount/a.count*1.6,a,{c});FX.add({k:'nova',x:f.x,y:f.y,r:13,el:'storm',dur:320,dg:c.dg,n:8})}})
    })
    return true
  },
  orb(a,c){
    const foes=foesNear(c,castRange(a));if(!foes.length)return noTarget(a)
    const e=foes[0],from=handOf(c.o,c),to=bodyOf(e,c)
    beginCast(a,c,e)
    const zap=foes.slice(0,4).map(x=>bodyOf(x,c)),dur=720
    FX.add({k:'proj',a:from,b:to,el:'storm',shape:'orb',dur,size:5,tail:9,zap,dg:c.dg,seed:3})
    for(let i=0;i<a.pulses;i++)later.add(260+i*210,()=>{
      if(!aliveScene(c))return
      const t=(260+i*210)/dur,pos={x:c.o.x+(e.x-c.o.x)*Math.min(1,t),y:c.o.y+(e.y-c.o.y)*Math.min(1,t)}
      for(const f of within(c.foes(),pos,52,c.u,3))impact(f,a.amount/a.pulses,a,{c,noCrit:i>0})
    })
    later.add(dur,()=>{FX.add({k:'nova',x:to.x,y:to.y,r:20,el:'storm',dur:420,dg:c.dg,n:12});FX.add({k:'burst',x:to.x,y:to.y,el:'storm',r:18,dur:380,dg:c.dg,n:12})})
    return true
  },
  meteor(a,c){
    const foes=foesNear(c,castRange(a));if(!foes.length)return noTarget(a)
    const focus=foes[0],f=feetOf(focus)
    beginCast(a,c,focus)
    FX.add({k:'mark',x:f.x,y:f.y,el:'fire',dur:800,dg:c.dg})
    FX.add({k:'drop',x:f.x,y:f.y,h:c.dg?150:190,sway:-22,shape:'meteor',el:'fire',dur:780,dg:c.dg,t0:performance.now()+60})
    later.add(840,()=>{
      if(!aliveScene(c))return
      sound.fx('castBlast',.8,0,.68)
      FX.add({k:'nova',x:f.x,y:f.y,r:a.r+10,el:'fire',dur:640,dg:c.dg,n:14})
      FX.add({k:'pillar',x:f.x,y:f.y,h:c.dg?50:70,r:8,el:'fire',dur:480,dg:c.dg})
      FX.add({k:'burst',x:f.x,y:f.y,el:'fire',r:26,n:16,dur:520,dg:c.dg})
      for(const e of within(c.foes(),focus,a.r,c.u,a.n)){impact(e,a.amount,a,{c,origin:focus,force:10})}
    })
    return true
  },
  barrage(a,c){
    const foes=foesNear(c,castRange(a));if(!foes.length)return noTarget(a)
    beginCast(a,c,foes[0])
    for(let i=0;i<a.count;i++)later.add(i*(a.gap||90),()=>{
      if(!aliveScene(c))return
      const live=foesNear(c,castRange(a));if(!live.length)return
      const e=a.spread?live[i%Math.min(3,live.length)]:live[Math.floor(Math.random()*live.length)],to=bodyOf(e,c),from=handOf(c.o,c)
      foley.pulse(a,i)
      const side=(i%2?-1:1)*(a.spread?6:0)*c.u
      const dur=a.el==='arcane'?260:200
      FX.add({k:'proj',a:{x:from.x+side,y:from.y},b:to,el:a.el,shape:a.shape,dur,arc:a.el==='arcane'?(i%2?-14:14):a.spread?(i%2?-6:6):4,size:a.size||3,tail:6,dg:c.dg,seed:i})
      later.add(dur,()=>{if(aliveScene(c)){impact(e,a.amount,a,{c});FX.add({k:'burst',x:to.x,y:to.y,el:a.el,r:9,dur:260,dg:c.dg,n:7})}})
    })
    return true
  },
  dash(a,c){
    // A dash needs a path for the hero as well as a target.
    const foes=foesNear(c,castRange(a),c.dg?delve.nav.clearLine:terrainClear)
    if(!foes.length)return noTarget(a)
    const o=c.o,first=foes[0],ang=Math.atan2(first.y-o.y,first.x-o.x),dx=Math.cos(ang),dy=Math.sin(ang)
    beginCast(a,c,first)
    const from=handOf(o,c),total=Math.min((a.dist||110)*c.u,dist(o,first)+(a.name==='Backstab'?34*c.u:44*c.u))
    const sx=o.x,sy=o.y,path=[]
    // Walk the dash in small steps so walls and cliffs still stop it.
    for(let i=0;i<14;i++){
      const a1=dx*total/14,b1=dy*total/14
      if(c.dg)delve.nav.walkStep(o,a1,b1)
      else if(!dashStep(o,a1,b1))break
    }
    const moved=Math.hypot(o.x-sx,o.y-sy)
    const hits=c.foes().filter(e=>{
      const rx=e.x-sx,ry=e.y-sy,along=rx*dx+ry*dy,side=Math.abs(rx*dy-ry*dx)
      return along>-8*c.u&&along<moved+30*c.u&&side<(a.width||18)*c.u
    }).slice(0,a.n||3)
    FX.add({k:'trail',a:view({x:sx,y:sy}),b:view({x:o.x,y:o.y}),el:a.el,dur:520,dg:c.dg})
    for(const e of hits){const b=bodyOf(e,c);FX.add({k:'slash',x:b.x,y:b.y,ang:ang+Math.random()-.5,r:c.dg?11:12,span:2.8,el:a.el==='shadow'?'shadow':'blade',dur:240,n:2,dg:c.dg,t0:performance.now()+80})}
    hits.forEach((e,i)=>later.add(90+i*60,()=>{if(aliveScene(c)){impact(e,a.amount,a,{c});FX.add({k:'burst',x:bodyOf(e,c).x,y:bodyOf(e,c).y,el:a.el,r:12,dur:300,dg:c.dg,n:9})}}))
    if(a.name==='Flash Step')dodgeUntil=Math.max(dodgeUntil,performance.now()+520)
    return true
  }
}
function noTarget(a){note('Move closer to cast '+a.name);return false}
function beginCast(a,c,focus){
  const now=performance.now()
  if(c.dg)delve.sleep=false
  strikeUntil=now+300
  if(focus)faceVector(focus.x-c.o.x,focus.y-c.o.y)
}
const originalCast=castAbility
castAbility=function(key){
  if(!p||downed||inside||!overlay.hidden||delve?.victory)return false
  ensureArsenal()
  const a=abilityList()[key],now=performance.now()
  if(!a?.open)return false
  if(a.type==='potion'&&!p.pots)return potionAction()
  if(now<(abilityReady[key]||0)){note(a.name+' · '+Math.ceil((abilityReady[key]-now)/1000)+'s');return false}
  if(a.type==='potion'){if(!p.pots||p.hp>=stats()[1]){note(p.pots?'Full health':'No potions');return false}if(!drink())return false}
  else{
    if(!delve&&(a.type==='dodge'||a.type==='dash')&&flood.wet(p.x,p.y)){
      note('Return to shore first')
      return false
    }
    const fn=spellModes[a.type]
    if(!fn)return false
    const c=scene()
    if(!fn(a,c))return false
    foley.cast(a)
    if(a.type!=='guard'&&a.type!=='heal'&&a.type!=='dodge'&&overlay.hidden)note(a.name)
  }
  abilityReady[key]=now+a.cd*1000*heirlooms.cooldown(key);save();return true
}

// ---- abilities list, hotbar and sprites -------------------------------------------------
abilityList=function(){
  const list={dodge:{name:'Dodge',desc:'Dash in your movement direction, or away from a foe. Briefly avoid damage.',cd:4,type:'dodge',amount:1,open:true,el:'shadow'},
    potion:{name:'Health potion',desc:'Use one potion from your inventory.',cd:2.5,type:'potion',amount:1,open:true}}
  const add=(key,s,open,level)=>{list[key]={...s,open,level}}
  add('classArt',techniques.arts[p.i],p.l>=8,8)
  if(p.path>=0)add('pathArt',techniques.arts[3+pathId()],p.l>=22,22)
  const cls=classSpells[p.i]
  add('technique',cls[0],true,1);add('utility',cls[1],p.l>=4,4);add('technique2',cls[2],p.l>=10,10)
  if(p.path>=0){
    const f=pathSpells[pathId()]
    add('path0',f[0],p.skills[0]>0,2);add('path1',f[1],p.skills[2]>0,16);add('path2',f[2],p.skills[3]>0,40)
    add('path3',f[3],p.l>=10,10);add('path4',f[4],p.l>=28,28);add('path5',f[5],p.l>=52,52)
  }
  return list
}
const newSpriteSpecs=[
  [['fireball','fire','Fireball'],['meteor','fire','Meteor'],['phoenix','fire','Phoenix']],
  [['lance','water','Lance'],['frostnova','water','Nova'],['blizzard','water','Snow']],
  [['orb','storm','Orb'],['field','storm','Field'],['stormcall','storm','Call']],
  [['shockwave','knight','Wave'],['roar','knight','Roar'],['quake','stone','Quake']],
  [['smite','holy','Smite'],['consecrate','holy','Hallow'],['aegis','holy','Aegis']],
  [['crescent','blade','Crescent'],['flash','blade','Flash'],['cuts','blade','Cuts']],
  [['ricochet','aim','Bounce'],['mark','aim','Mark'],['rail','silver','Rail']],
  [['vines','ranger','Snare'],['hunt','ranger','Hunt'],['arrowstorm','ranger','Storm']],
  [['smoke','rogue','Smoke'],['backstab','rogue','Stab'],['blossom','rogue','Bloom']]
]
const classSpriteExtra=[['missiles','storm','Bolts'],['warcry','silver','Cry'],['rapid','ranger','Rapid']]
const originalSpec=abilitySpec
abilitySpec=function(key){
  if(key==='classArt'||key==='pathArt'&&p.path>=0){
    return techniques.icons[key==='classArt'?p.i:3+pathId()]
  }
  if(key==='technique2')return classSpriteExtra[p.i]
  if(p.path>=0&&/^path[345]$/.test(key||''))return newSpriteSpecs[pathId()][Number(key.at(-1))-3]
  return originalSpec(key)
}
