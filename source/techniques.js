// Class and path arts share targeting, damage, collision and cooldowns with the spell book.
const techniques=(()=>{
  const data=[
    ['Aether Needle','Pierce up to four enemies in a line.',7,1.6,'arcane'],
    ['Pommel Strike','Interrupt a nearby enemy and stun it.',6,1.35,'steel',{stun:1.6}],
    ['Rebound Shot','An arrow returns through the same lane.',8,1.28,'arrow'],
    ['Banked Coals','Spend a burn to detonate after half a second.',9,2.3,'fire'],
    ['Breakwater','Drive foes away from both sides of your wake.',10,1.65,'water',{slow:2}],
    ['Grounding Rod','Mark a conductor for five seconds. Your next Storm hit arcs to nearby foes.',10,1.3,'storm'],
    ['Countermarch','Block for one second. If struck, bash nearby enemies.',9,2.2,'steel',{stun:1}],
    ['Beacon Strike','A second strike heals you if the mark survives one second.',11,1.45,'holy'],
    ['Crosscut','Turn before the second cut for double follow-up damage.',7,1.45,'blade'],
    ['Draw Breath','Hold still for a half second to land a critical hit.',7,2,'arrow'],
    ['Crossing Volley','Two volleys converge on the first target.',10,1.2,'arrow'],
    ['Bitter Harvest','Consume poison for bonus damage per stack.',8,1.8,'poison']
  ]
  const icons=[
    ['needle','storm','Needle'],['pommel','silver','Bash'],['returning','aim','Return'],
    ['coals','fire','Coals'],['breaker','water','Wave'],['rod','storm','Rod'],
    ['counter','knight','Block'],['beacon','holy','Beacon'],['crosscut','blade','Cross'],
    ['steady','aim','Draw'],['crossing','ranger','Volley'],['harvest','rogue','Reap']
  ]
  const arts=data.map(([name,desc,cd,amount,el,extra],id)=>SP(name,desc,cd,amount,'mastery',el,{...extra,id}))
  const pos=o=>({x:o.x,y:o.y})
  const facing=()=>sideFacing?(left?1:2):(backFacing?3:4)
  let counter=null,rod=null,star=0,owner
  function block(){if(counter&&counter.hero===p&&counter.scene===delve)counter.hit=true}
  function live(c,e){return !inside&&!downed&&aliveScene(c)&&c.tok===(delve||p)&&(!e||e.h>0&&c.foes().includes(e)&&playerAttackClear(c.o,e))}
  function link(c,e,a){
    if(!rod||rod.scene!==c.tok||rod.time<performance.now()||affinity.normalize(a.el)!=='storm'||!live(c,rod.e))return
    const source=rod.e
    rod=null
    for(const o of within(c.foes(),source,62,c.u).filter(o=>o!==e&&playerAttackClear(source,o)).slice(0,3)){
      shotAt(a,bodyOf(source,c),bodyOf(o,c),150)
      later.add(150,()=>{if(live(c,o))impact(o,.9,{el:'storm'},{c,passive:true})})
    }
  }
  function line(from,to,width,range){
    const dx=to.x-from.x,dy=to.y-from.y,d=Math.hypot(dx,dy)||1
    return dangerZones.lane(from,{x:from.x+range*dx/d,y:from.y+range*dy/d},width)
  }
  function cast(a,c){
    const id=a.id,range=id===1?116:castRange(a),foes=foesNear(c,range)
    const e=(id===3?foes.find(f=>f.dot&&!f.dot.poison):id===11?foes.find(f=>f.dot?.poison):null)||foes[0]
    if(!e&&id!==6)return noTarget(a)
    if(id===3&&(!e.dot||e.dot.poison)){note('Burn a foe first');return false}
    if(id===11&&!e.dot?.poison){note('Poison a foe first');return false}
    beginCast(a,c,e)
    const from=pos(c.o),start=handOf(from,c),dir=facing()
    const after=(ms,fn)=>later.add(ms,()=>{if(live(c))fn()})
    const hit=(o,k=1,opt={})=>live(c,o)&&impact(o,k*a.amount,a,{c,...opt})
    const flash=(o,r)=>FX.add({k:'nova',...feetOf(o),r,el:a.el,dur:410,dg:c.dg,n:10})
    if(id===6){
      const guard=counter={hero:p,scene:delve,hit:false}
      guardUntil=performance.now()+1000;guardFactor=.7;guardFx(a,c,1000)
      after(1000,()=>{if(guard.hit){flash(c.o,43);for(const o of foesNear(c,135))hit(o)}if(counter===guard)counter=null})
      return true
    }
    const end=bodyOf(e,c),mark=pos(e),lane=line(from,mark,10*c.u,range*c.u/tileUnit)
    if(id===0||id===2){
      const tip=bodyOf({...e,x:lane.u,y:lane.v},c)
      shotAt(a,start,tip,260)
      const pass=()=>{for(const o of foesNear(c,range).filter(o=>dangerZones.contains(lane,o)).slice(0,4))hit(o)}
      after(160,pass)
      if(id===2)after(285,()=>{shotAt(a,tip,start,260);after(160,pass)})
    }else if(id===1||id===7||id===8){
      slashAt(a,c,start,end,34)
      hit(e)
      if(id!==1)after(id===7?1000:480,()=>{
        if(!live(c,e)||dist(c.o,e)>range*c.u/tileUnit)return
        slashAt(a,c,handOf(c.o,c),bodyOf(e,c),36)
        if(hit(e,id===8&&dir!==facing()?2:1)&&id===7)restore(Math.ceil(stats()[1]*.06))
      })
    }else if(id===3){
      e.dot=null;shotAt(a,start,end,500)
      after(500,()=>{flash(mark,34);for(const o of within(c.foes(),mark,34,c.u))hit(o)})
    }else if(id===4){
      flash(c.o,50)
      for(const o of foes)hit(o,1,{force:24,origin:from})
    }else if(id===5){
      shotAt(a,start,end,120);hit(e)
      rod={scene:c.tok,e,time:performance.now()+5000}
      flash(e,21)
    }else if(id===9){
      guardFx(a,c,500)
      after(500,()=>{if(live(c,e)){shotAt(a,handOf(c.o,c),bodyOf(e,c),150);impact(e,a.amount,dist(from,c.o)<4*c.u?{...a,crit:1}:a,{c})}})
    }else if(id===10){
      for(const side of [-1,1])after(side===1?230:0,()=>{
        for(let j=-1;j<=1;j++)shotAt(a,{x:start.x+side*24*c.u,y:start.y},{x:end.x+j*16*c.u,y:end.y},220)
        after(220,()=>{for(const o of within(c.foes(),mark,36,c.u,5))hit(o)})
      })
    }else{
      const n=e.dot.stacks;e.dot=null;shotAt(a,start,end,150);hit(e,1+.32*n)
    }
    return true
  }
  function volley(list,count,w){
    const c=scene(),first=list[0],a={el:basicElement()},from=pos(c.o),mark=pos(first)
    link(c,first,a)
    if(w?.burst){
      count=4
      list=[first,...within(c.foes(),first,34,c.u).filter(e=>e!==first&&playerAttackClear(first,e)&&playerAttackClear(from,e))]
    }
    if(w?.focus)count=1
    if(w?.breach||w?.sweep)count=3
    if(w?.lane){
      const lane=line(from,mark,w.lane*c.u/tileUnit,reach()*c.u/tileUnit)
      list=list.filter(o=>o===first||dangerZones.contains(lane,o));count=w.lane===18?3:4
    }
    if(owner!==p||!w?.star){star=0;owner=p}
    if((w?.star&&++star%3===0)||w?.thorn){
      const lane=line(from,mark,13*c.u/tileUnit,Math.max(dist(from,mark),reach()*c.u/tileUnit))
      const power=stats()[0]
      later.add(w.thorn?400:225,()=>{
        if(!live(c)||namedWeapon()!==w)return
        const target=w.thorn?first:within(c.foes(),mark,56,c.u).filter(o=>live(c,o)).sort((x,y)=>Number(x===first)-Number(y===first))[0]
        if(!target||!live(c,target)||w.thorn&&!dangerZones.contains(lane,target))return
        shotAt(a,w.thorn?handOf(from,c):feetOf(mark),bodyOf(target,c),130)
        impact(target,w.thorn ? .55 : .8,a,{c,noCrit:true,followUp:true,power})
      })
    }
    return {list,count}
  }
  return {arts,icons,cast,volley,link,block}
})()
skillKeys.push('classArt','pathArt')
spellModes.mastery=techniques.cast
