// CLI test harness. Use fresh heroes, legal routes and the game's own combat,
// timing, rewards, rescue and movement. No rendering, manual play or wall clock.
()=>{
  let clock=0
  performance.now=()=>clock
  draw=save=sound.fx=()=>{}
  const give=reward
  let events,source
  const xpForKill=killXP
  killXP=(level,role=0)=>{
    source=[level,role,delve?p.clears[delve.d.id]:null]
    return xpForKill(level,role)
  }
  reward=(xp,gold=0)=>{
    const before=p.l,bar=p.xp
    give(xp,gold)
    events.push([clock,xp,before,bar,p.l,p.xp,delve?.d.id??-1,delve?.room.tag??'',p.passage,new Error().stack.split('\n')[2].trim().split(' ')[1],source])
    source=null
  }
  window.runOpening=([cls,route,seed,minutes,brew,campaign,lead=2])=>{
    // Lowercase routes repeat the same inputs but restock after a rescue.
    const restock=route===route.toLowerCase(),caseId=route
    route=route.toUpperCase()
    let state=seed
    Math.random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
    clock=0
    events=[];source=null
    const brews=[],checks=[],runs=[],milestones=[],losses=[]
    localStorage.clear();target=null;strikeUntil=0;later.clear();FX.clear();resetTouch();begin(cls);resume()
    let shopping=false,lastCorner=null,cornerTime=0,deaths=0,stuck='',action='',prev='',since=0,passed=0
    let drinks=0,lastRoad=-1,lastGear='',done=false
    const chart=[]
    function mark(kind,id){
      const entry={sec:clock/1000,kind,id,level:p.l,xp:p.xp,need:xpGoal()-p.xp,
        drinks,pots:p.pots,gear:p.gear.slice(),gold:p.gold,deaths,
        clears:p.clears.reduce((a,b)=>a+b,0)}
      if(kind==='enter')entry.attempt=p.visits[id]
      if(kind==='clear')entry.attempt=p.clears[id]
      chart.push(entry)
      console.log(cls,route,kind,id,p.l,p.xp,entry.sec,entry.gear.join('/'),p.pots,deaths)
    }
    function outfit(){
      // Use the real bag actions. Prioritize the best craftable tier.
      inventory('craft')
      for(let n=0;n<2;n++){
        const option=[...panel.querySelectorAll('[data-bag^="make-"]:enabled')].filter(b=>b.dataset.bag!=='make-0').at(-1)
        if(!option)break
        option.click()
      }
      inventory('gear')
      for(const slot of [0,1]){
        const button=panel.querySelector('[data-bag^="equip-'+slot+'-"]:enabled')
        if(button&&+button.dataset.bag.split('-')[2]>p.gear[slot])button.click()
      }
      resume()
    }
    function waypoint(dest){
      const known=[...p.visited.filter(i=>i!==3).map(i=>({at:at(towns[i]),go:()=>travel(i)})),
        ...dungeons.filter(d=>p.visits[d.id]).map(d=>({at:d,go:()=>returnToGate(d.id)}))]
      known.sort((a,b)=>dist(a.at,dest)-dist(b.at,dest))
      if(dist(p,dest)>dist(known[0].at,dest)+900)known[0].go()
    }
    function practice(goal){
      const available=frontier.map(g=>dungeons[g.id]).filter(d=>!passages.locked(d)&&!relief.locked(d.id)&&d.id!==19)
      const legal=available.filter(d=>d.level<=p.l+(p.l>=5?lead:1))
      const d=legal.find(d=>!p.clears[d.id])||legal.at(-1)
      if(!d||p.l>=goal&&p.clears[d.id])return false
      if(!target)waypoint(d)
      enter(d.id)
      return true
    }
    const step=50,end=minutes*60000
    function tick(){
      clock+=step
      if(downed){
        const old=p.xp
        update(clock,step/1000)
        if(!downed){since=clock;deaths++;shopping=restock&&p.pots<3&&p.gold>=22;losses.push([clock,old-p.xp])}
      }else if(!flood.draining(clock)&&!delve?.victory){
        almanac.tick(step/1000)
        update(clock,step/1000)
      }
      if(clock%500===0)FX.clear()
      if(clock%300000===0)checks.push([clock/60000,p.l,p.xp,p.gold,p.pots,deaths,p.passage,p.clears[0]])
    }
    function train(){
      if(p.pts){
        while(p.pts){p.s[p.pts%3===1?2:0]++;p.pts--}
      }
      if(p.l>=2&&p.path<0){choosePath(0);resume()}
      for(const i of [3,2,0,1])while(canLearn(i)){learn(i);resume()}
    }
    function fight(){
      const origin=delve?.run||p
      const foes=delve?living(delve.room):enemies.filter(e=>e.h>0&&dist(e,p)<reach())
      const foe=foes.sort((a,b)=>dist(a,origin)-dist(b,origin))[0]
      if(!foe)return
      if(delve){
        delve.sleep=false
        if(campaign&&delve.aim?.holdBank&&!inRunReach(foe,runRange())&&clock%1000===0)delve.aim=null
        if(delve.aim?.foe!==foe)delve.aim={foe,path:[]}
        if(!inRunReach(foe,runRange()))return
      }else attack()
      if(campaign&&delve&&clock>=(abilityReady.dodge||0)&&delve.events.some(e=>e.type==='warning'&&e.t<.35&&e.t>0&&dist(e,origin)<e.r))castAbility('dodge')
      for(const k of (campaign?['path1','path2','path0','technique','utility']:['path0','technique','utility'])){
        if(campaign&&!p.hotbar.includes(k))continue
        if(k==='utility'&&p.l<4||k==='path0'&&p.path<0)continue
        if(clock>=(abilityReady[k]||0)&&castAbility(k))break
      }
    }
    function moveRoom(to,fn){
      delve.sleep=false
      const {x,y}=delve.run
      if(!lastCorner||dist(lastCorner,delve.run)>1){
        lastCorner={x,y};cornerTime=clock
      }else if(clock-cornerTime>=500){
        // At a grazing corner, take a step away from the wall, then retap.
        const next=delve.aim?.path?.[0]
        if(next){
          const sign=clock-cornerTime<1000?1:-1
          if(Math.abs(next.x-x)>Math.abs(next.y-y))jy=sign*(y<120?-1:1)
          else jx=sign*(x<160?-1:1)
          return
        }
      }
      if(!delve.aim?.path?.length||delve.aim.foe){
        const path=delve.nav.walkRoute(delve.run,to)
        if(!path.length&&dist(delve.run,to)<3)fn()
        else delve.aim={path,action:fn}
      }
    }
    function dungeon(){
      const {room,run,d}=delve
      action='room '+run.id+'/'+room.index+' '+room.tag
      if(campaign&&room.kind==='boss'&&chart.at(-1)?.kind!=='boss')mark('boss',run.id)
      if(run.done){
        if(clock>=delve.finaleAt){
          if(campaign)mark('clear',run.id)
          delete delve.victory;leaveRun()
        }
        return
      }
      if(living(room).length){fight();return}
      if(sealedHall(room)){
        const i=room.lights&1?1:0
        return moveRoom({x:braziers[i].x,y:136},()=>lightBrazier(i))
      }
      if(!room.used&&['T','H'].includes(room.tag))return moveRoom({x:160,y:141},useRun)
      const queue=[[run.current,null]],seen=new Set()
      for(const [id,first] of queue){
        if(seen.has(id))continue
        seen.add(id)
        const r=run.rooms[id]
        if(!r.seen)return moveRoom(doorSpots[first],()=>usePassage(first))
        for(const [dir,next] of Object.entries(r.exits)){
          if(run.rooms[next].kind!=='boss'||run.keys>=d.sigils)queue.push([next,first||dir])
        }
      }
      throw Error('No reachable room '+action)
    }
    function walk(to,label,range,fn){
      action=label
      if(dist(p,to)<range){target=null;fn();return}
      if(!target||dist(target,to)>48)headFor(to)
    }
    const talk=i=>walk(npcAt(i),'talk '+i,120,()=>{questConversation(i);resume()})
    function enter(id){
      walk(gateStep(dungeons[id]),'enter '+id,40,()=>{
        if(nearestGate()?.id===id){
          startRun(id)
          if(campaign&&delve)mark('enter',id)
          if(delve)runs.push([clock,id,p.l,p.run.seed])
        }
      })
    }
    const hunt=()=> {
      const mob=enemies.filter(e=>e.h>0&&e.miniboss==null&&!passages.locked(e)&&dist(e,at(towns[0]))<2700)
        .sort((a,b)=>dist(a,p)-dist(b,p))[0]
      if(mob)walk(mob,'patrol '+Math.round(mob.X),30,()=>{})
      else action='patrol wait'
    }
    function resupply(){
      if(inside){
        if(!inside.target){
          if(roomInteraction()?.[0]==='Shop'){
            useRoom()
            for(let count=0;count<3&&p.gold>=22;count++){
              panel.querySelector('[data-item="1"]').click()
              panel.querySelector('.receipt button').click()
            }
            resume()
            inside.target={x:96,y:122,action:true}
            shopping=false
          }else inside.target={x:96,y:76}
        }
        return
      }
      const door=doors.find(d=>d.kind==='shopfront'&&d.i===p.home)
      walk({x:door.x,y:door.y+42},'restock '+door.i,16,()=>enterRoom(door))
    }
    function field(){
      if(clock%150===0)fight()
      if(campaign&&surface(p)==='swim'&&!flood.wet(p.x,p.y))launchSkiff()
      if(!p.q)return talk(0)
      if(route==='F'){
        if(action.startsWith('patrol ')&&clock-since>10000){travel(0);since=clock}
        return hunt()
      }
      if(route==='B')return enter(0)
      if(route==='C'&&!passed){
        if(!p.expedition.jobs[0]){
          for(let i=0;i<4;i++){acceptExpedition(i);resume()}
        }
        if(!p.camps.includes(1))return walk(outposts[1],'outpost',130,()=>{})
        const i=expeditionRuins[0],ward=at(ruins[i])
        if(!p.expedition.ruins.includes(i))return walk(ward,'ward',110,()=>{
          ruinPanel(i)
          for(let j=0;j<3;j++)pressRuinRune(i,(i+j)%3)
          resume()
        })
        // Take the sewer clear before attempting the harder guardian.
        if(!p.clears[0])return enter(0)
        const boss=enemies.find(e=>e.h>0&&e.miniboss===0)
        if(boss){
          if(boss.warning&&dist(p,boss.warning)<90&&clock>=(abilityReady.dodge||0))castAbility('dodge')
          return walk(boss,'guardian',Math.min(150,reach()*.8),()=>{})
        }
        if(!p.expedition.jobs[0].prize&&!p.expedition.jobs[0].done)return hunt()
        passed=1
      }
      if(!p.passage){
        if(p.bag.ironHook==='rigged')return walk({x:4778,y:12885},'dam',30,()=>flood.pull())
        if(p.bag.ironHook)return talk(0)
        const drop=flood.pending()
        if(drop)return walk(drop,'hook',10,()=>pickUpDrops())
        return enter(0)
      }
      if(campaign){
        if(!target&&p.q===5&&p.promises[2])waypoint(npcAt(2))
        if(!target&&p.passage===4&&p.clears[10])waypoint(npcAt(2))
        if(!target&&p.passage===7&&p.l>=60&&p.q===4)waypoint(dungeons[19])
        if(p.q===5){
          if(p.promises[2])return talk(2)
          done=true;mark('end',19);return
        }
        const gearKey=[p.l,runs.length,deaths].join('-')
        if(p.l>=5&&gearKey!==lastGear){lastGear=gearKey;outfit()}
        if(p.passage===4&&p.q===4&&!p.clears[10]&&practice(34))return
        if(p.passage===7&&practice(60))return
      }
      if([1,2,5,6].includes(p.passage)){
        const i=passages.order[p.passage],j=i-4
        if(!p.side[j]&&i===5&&p.y>12900){travel(0);return}
        if(!p.side[j])return walk(npcAt(i),'accept '+i,98,()=>{questConversation(i);accept(j)})
        if(p.side[j]===1)return walk(at(errands[j]),'errand '+i,100,interact)
        return talk(i)
      }
      if(p.passage===3){
        if(p.q===1||p.k===4&&p.q===2)return talk(1)
        if(p.promises[0])return talk(0)
        return walk(goal(),'slimes',30,()=>{})
      }
      if(p.passage===4){
        // Follow the journal's local training advice before taking on the Shrine.
        if(p.q===4&&p.l<dungeons[10].level){
          if(p.x>10500)travel(0)
          return enter(1)
        }
        if(p.q<4||p.clears[10])return talk(2)
        return enter(10)
      }
      return enter(p.l>=60?19:16)
    }
    while(clock<end&&!done){
      if(campaign&&lastRoad!==p.passage){lastRoad=p.passage;mark("road",lastRoad)}
      if(!overlay.hidden)resume()
      if(!downed&&!delve?.victory&&!flood.draining(clock)){
        if(p.pts||p.path<0&&p.l>=2||p.sp&&clock%1000===0)train()
        if(p.hp<stats()[1]*.48&&clock>=(abilityReady.potion||0)){
          if(brew&&!p.pots&&!inside&&clock%250===0&&potionSources().length){
            potionAction()
            const recipe=panel.querySelector('[data-supply]')
            recipe.click()
            if(p.pots!==1||!overlay.hidden)throw Error('Failed to brew')
            brews.push([clock,recipe.dataset.supply])
          }
          if(p.pots&&drink())drinks++
        }
        if(delve)dungeon()
        else if(shopping||inside)resupply()
        else field()
      }else if(delve?.victory)dungeon()
      if(prev!==action){
        if(!action.startsWith('room'))milestones.push([clock,action,p.l])
        prev=action;since=clock
      }
      if(clock-since>(campaign?150000:55000)){
        stuck=[clock,action,p.x,p.y,p.run?.x,p.run?.y,delve?.room.foes.map(e=>e.h),p.q,target?.path?.slice(0,3),delve?.aim?.path?.slice(0,3),delve?.room.exits]
        break
      }
      tick();jx=jy=0
    }
    const net=events.reduce((n,e)=>n+e[1],0)-losses.reduce((n,e)=>n+e[1],0)
    const saved=p.xp+Array.from({length:p.l-1},(_,i)=>xpGoal(i+1)).reduce((a,b)=>a+b,0)
    if(net!==saved)throw Error('Unexplained XP '+net+' vs '+saved)
    return {...(campaign?{done,chart}:{}),cls,route:caseId,seed,checks,events,runs,brews,losses,milestones,end:stuck||action}
  }
}
