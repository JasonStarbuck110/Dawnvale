"""Matched early encounters. Optional build path and --json for per-attempt evidence.

This is an accelerated diagnostic. It jumps to the test locations and simulates
the game clock and player decisions. No damage, attack timing, health or
cooldown formulas are replaced. It is not a physical or human playtest.
"""
import argparse
import csv
import hashlib
import json
from pathlib import Path
import shutil
from statistics import median

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
PILOT = r"""({seeds, sites, roster, expanded, tier, compare, arrivals}) => {
  // Skip the renderer, storage and sound. Drive the same update and cast
  // functions as gameplay with a monotonic clock advancing in 40 ms steps.
  let now = 100000
  performance.now = () => now
  draw = save = sound.fx = () => {}
  function check(ok,msg){ if(!ok)throw Error(msg) }
  function arbitrate(e,hero,rec,active){
    const unit=delve?1:tileUnit
    const distance=dist(hero,e)/unit, dx=e.x-hero.x, dy=e.y-hero.y
    const clear=playerAttackClear(hero,e)
    const desired=Math.min((reach()/tileUnit)*.85,74)
    const shot=delve?.events.some(v=>v.hostile&&v.t>0&&v.type==='shot'&&dist(v,hero)<38)
    const signature=delve?.signature
    const marked=delve?.lockOn?.aimed&&dangerZones.contains(delve.lockOn.aimed,hero)||
      signature?.waves[signature.part].some(z=>dangerZones.contains(z,hero))||e.warning&&dist(e.warning,hero)<90 ||
      delve?.events.some(v=>v.type==='warning'&&v.t>0&&dist(v,hero)<v.r+2)
    const danger=shot||marked||distance<29
    if(danger&&rec.cue===null)rec.cue=now
    if(!danger)rec.cue=null
    if(!active)return
    let vx=0,vy=0
    if(danger&&now-rec.cue>=200){
      // Strafe after a 200 ms delay. Dodge when the skill is available.
      const side=delve&&hero.x>220?-1:1
      vx=side*(-dy);vy=side*dx
      jx=vx;jy=vy
      if(now>=(abilityReady.dodge||0)&&castAbility('dodge'))rec.dodges++
    }else if(distance>desired+7||!clear){
      const step=delve&&!clear?delve.nav.walkRoute(hero,e)[0]:e
      if(step){vx=step.x-hero.x;vy=step.y-hero.y}
    }else if(distance<desired-6&&!danger){
      vx=-dx;vy=-dy
    }
    jx=vx;jy=vy
    if(active===2&&clear){
      for(const key of (roster&&(expanded||rec.site.echo)?['path1','path2','technique','path0']:['technique','path0'])){
        if(!e.h||delve?.victory)break
        if(now>=(abilityReady[key]||0)&&castAbility(key))rec.skills++
      }
    }
  }
  function fixture(site,cls,seed){
    now+=100000
    later.clear();FX.clear();resetTouch()
    begin(cls);resume()
    if(typeof site==='object'){
      const {id,level}=site, d=dungeons[id]
      // A late story save fixture. Use the real entrance, never skip the
      // castle level requirement. No relics, upgrade materials or quest SP.
      Object.assign(p,{q:4,southRoad:true,shrineFlame:true,side:[3,3,3,3]})
      passages.load();relief.sync()
      while(p.l<level)reward(xpGoal())
      while(p.pts){p.s[p.pts%3===1?2:0]++;p.pts--}
      if(level>=2){choosePath(0);resume()}
      for(let more=true;more;){
        more=false
        for(const i of [3,2,0,1])while(canLearn(i)){learn(i);resume();more=true}
      }
      if(site.gear||level>=5){
        const grade=site.echo?9:tier
        p.gear=site.gear?.slice()||[grade,grade]
        p.bag.owned.forEach((owned,i)=>{if(!owned.includes(p.gear[i]))owned.push(p.gear[i])})
        applyGear()
      }
      if(compare||arrivals)p.neutralBasic=true
      if(site.echo){p.q=5;p.supper=true;p.clears[id]=1;passages.load()}
      Object.assign(p,gateStep(d))
      discoverTick()
      Math.random=randomStream(seed)
      if(site.echo)homestead.echo(id);else startRun(id)
      check(delve?.d.id===id&&p.l===level&&!!delve.run.echo===!!site.echo,'entrance '+id+' level '+level)
      clearDelve()
      const run=p.run,room=run.rooms.find(r=>r.kind==='boss')
      run.current=room.index
      const door=doorSpots[Object.keys(room.exits)[0]]
      run.x=door.x;run.y=door.y
      prepareRoom()
      p.hp=stats()[1];p.pots=site.potions??3
      return room.foes
    }
    if(site!=='meadow'&&site!=='entry'){
      reward(xpGoal())
      p.s=[2,0,1];p.pts=0
      choosePath(0);resume()
    }
    p.xp=70
    p.hp=stats()[1]
    p.pots=3
    Math.random=randomStream(seed)
    if(site==='mixed'||site==='hydra'||site==='entry'){
      // Use the real level-one entrance. Jump to the boss only for this
      // isolated stress test, without XP or upgrades from the rooms.
      if(site==='entry'){
        Object.assign(p,gateStep(dungeons[0]))
        discoverTick()
        startRun(0)
        check(delve?.d.id===0&&p.l===1&&p.path<0,'starter access')
        clearDelve()
      }else p.run=generateRun(dungeons[0])
      const run=p.run
      const room=run.rooms.find(r=>site!=='mixed'?r.kind==='boss':
        r.foes.some(e=>e.role===1)&&r.foes.some(e=>e.role===0))
      check(room,'no '+site+' room')
      run.current=room.index
      prepareRoom()
      const foe=room.foes[0]
      // Keep the fixture visible and in normal attack range for every tactic.
      const offset=Math.min(74,runRange()*.86)
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8
        const q=delve.nav.freePosition({x:foe.x+Math.sin(a)*offset,y:foe.y+Math.cos(a)*offset})
        if(dist(q,foe)>offset*.8&&delve.nav.clearAttack(q,foe)){
          Object.assign(run,q);break
        }
      }
      check(inRunReach(foe,runRange()),'starting range')
      return room.foes
    }
    const foe=site==='guardian'?enemies.find(e=>e.miniboss===0):
      enemies.filter(e=>e.kind==='slime'&&e.miniboss==null).sort((a,b)=>dist(p,a)-dist(p,b))[0]
    check(foe,'no '+site)
    enemies=[foe]
    const offset=Math.min(205,reach()*.86)
    let ok=false
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8
      const q=freePosition({x:foe.x+Math.sin(a)*offset,y:foe.y+Math.cos(a)*offset})
      if(dist(q,foe)<offset*.8||dist(q,foe)>=reach()||!clearLine(q,foe)||overWater(q.x,q.y))continue
      Object.assign(p,{x:q.x,y:q.y})
      if(nearbyTown()<0&&!nearestGate()&&campNear(p,260)<0){ok=true;break}
    }
    check(ok,'field starting range')
    return enemies
  }
  function trial(site,cls,seed,tactic){
    const foes=fixture(site,cls,seed),hero=delve?.run||p,started=now
    const rec={site,cls,seed,tactic,heroLevel:p.l,enemy:foes.map(e=>[e.name||e.kind||e.role,e.level,e.h,e.x,e.y]),
      runSeed:delve?.run.seed,x:hero.x,y:hero.y,hp:p.hp,
      damage:0,hits:0,dodges:0,skills:0,potions:0,potionHeal:0,levelHeal:0,
      cue:null,hitsAfterCue:0,resetMs:0,xpLost:0}
    if(typeof site==='object')Object.assign(rec,{gear:p.gear.slice(),ranks:p.skills.slice(),stats:stats(),zone:passages.zone(delve.d)})
    let hp=p.hp
    Object.defineProperty(p,'hp',{enumerable:true,configurable:true,get:()=>hp,set:n=>{
      const diff=Math.max(0,n)-Math.max(0,hp)
      if(diff<0){rec.hits++;rec.damage-=diff;rec.firstHit??=now-started;if(rec.cue!==null)rec.hitsAfterCue++}
      else if(diff>0)rec.levelHeal+=diff
      hp=n
    }})
    keys[' ']=1
    while(now-started<(roster?90000:30000)&&!downed&&foes.some(e=>e.h>0)){
      check(overlay.hidden,'menu in trial')
      const foe=foes.filter(e=>e.h>0).sort((a,b)=>dist(hero,a)-dist(hero,b))[0]
      if(p.hp<=stats()[1]-potionHeal()&&p.pots&&canHeal()){
        const before=p.hp
        if(drink()){
          rec.potions++;rec.potionHeal+=p.hp-before;rec.levelHeal-=p.hp-before
        }
      }
      arbitrate(foe,hero,rec,tactic)
      now+=40
      update(now,.04)
      check(!delve||delve.run===hero,'room transition')
      if(delve?.events.some(v=>v.hostile))rec.firstCast??=now-started
    }
    if(roster){
      rec.turns=foes[0].turn
      rec.bossRemaining=foes[0].h
      rec.paid=delve.run.xp
      if(!foes[0].h)check(delve.run.done&&p.clears[site.id]===(site.echo?2:1),'boss victory')
    }
    rec.endHp=p.hp
    rec.ms=now-started
    rec.outcome=downed?'death':foes.some(e=>e.h>0)?'timeout':'win'
    delete rec.cue
    check(rec.hp+rec.potionHeal+rec.levelHeal-rec.damage===p.hp,'healing ledger')
    if(downed){
      const xp=p.xp
      Object.defineProperty(p,'hp',{value:0,writable:true})
      now+=defeatDuration
      update(now,.04)
      check(!downed&&p.hp>0,'rescue')
      rec.resetMs=defeatDuration
      rec.xpLost=xp-p.xp
      check(rec.xpLost===Math.ceil(xp/10),'rescue penalty')
    }
    return rec
  }
  const rows=[]
  if(arrivals){
    for(const site of sites){
      const d=dungeons.find(d=>d.name===site.name)
      site.id=d.id;site.recommended=d.level
      rows.push(trial(site,site.cls,77,2))
    }
    return rows
  }
  if(roster){
    for(const {id} of frontier){
      if(expanded&&id!==19)continue
      const {name,level}=dungeons[id]
      for(const l of [level,...(!compare&&level>1&&id!==19?[level-1]:[])])sites.push({id,name,level:l,recommended:level})
    }
  }
  if(compare)for(const id of [3,19])sites.push({id,name:id===3?'Glass King':'Eclipse Warden',level:70,echo:true})
  for(const site of sites)for(let cls=0;cls<3;cls++)for(const seed of seeds){
    const group=(compare?[0,2]:roster?[2]:[0,1,2]).map(t=>trial(site,cls,seed,t))
    const signature=r=>JSON.stringify([r.enemy,r.x,r.y,r.hp,r.runSeed])
    check(group.every(r=>signature(r)===signature(group[0])),'unmatched fixture')
    rows.push(...group)
  }
  return rows
}"""


def checkpoints():
    """Replay the first recorded visit per class, route and boss in the campaign ledger."""
    first = {}
    with (ROOT/'docs/pacing/campaign.csv').open() as stream:
        for row in csv.DictReader(stream):
            if row['build'] != 'final' or row['event'] != 'boss':
                continue
            cls = ['Mage','Swordsman','Archer'].index(row['class'])
            route, name = row['route'], row['location']
            first.setdefault((cls,route,name),dict(cls=cls,route=route,name=name,level=int(row['level']),
                gear=[int(row['weapon']),int(row['armor'])],potions=int(row['potions_left'])))
    assert len(first)==120
    return list(first.values())


def run(game, sites, roster=False, expanded=False, tier=1, compare=False, arrivals=False):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 960, 'height': 735})
        errors = []
        page.on('pageerror', lambda e: errors.append(e.stack))
        page.route('http://local.test/**', lambda r: r.fulfill(path=game, content_type='text/html'))
        page.add_init_script('window.requestAnimationFrame=()=>0')
        page.goto('http://local.test/')
        page.wait_for_function('ready', polling=100, timeout=120000)
        rows = page.evaluate(PILOT, dict(seeds=[77, 281, 991], sites=sites, roster=roster, expanded=expanded, tier=tier, compare=compare, arrivals=arrivals))
        assert len(rows) == (120 if arrivals else 22 * 18 if compare else 9 if expanded else 38 * 9 if roster else 27 * len(sites))
        assert not errors, errors
        browser.close()
    return rows


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', nargs='?', type=Path, default=ROOT / 'Dawnvale.html')
    parser.add_argument('--json', type=Path, help='write per-attempt results')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--arrivals', action='store_true', help='first boss checkpoints from six campaigns, neutral basics')
    mode.add_argument('--entry', action='store_true', help='also fight the Hydra at level one with starter gear')
    mode.add_argument('--roster', action='store_true', help='all 20 bosses at recommended and legal lower levels')
    mode.add_argument('--compare', action='store_true', help='neutral basics held vs active play at level, including both Echo bosses')
    mode.add_argument('--castle', action='store_true', help='use both later path skills against the Demon Lord')
    parser.add_argument('--tier', type=int, default=1, choices=range(1,13), help='castle gear grade, from Silver (1) to Dawnforged (12)')
    args = parser.parse_args()
    if args.tier!=1 and not args.castle:
        parser.error('only the level 60 castle fixture accepts --tier')
    if args.castle or args.compare:
        args.roster = True
    sites = ['hydra', 'mixed', 'meadow', 'guardian']
    if args.entry:
        sites.append('entry')
    if args.arrivals:
        sites = checkpoints()
    rows = run(args.game.resolve(), [] if args.roster else sites, args.roster or args.arrivals,
               args.castle, args.tier, args.compare, args.arrivals)
    digest = hashlib.sha256(args.game.read_bytes()).hexdigest()
    if args.json:
        args.json.write_text(json.dumps({'sha256': digest, 'attempts': rows}, indent=2, allow_nan=False))
    print('Accelerated fixtures', digest)
    if args.arrivals:
        print('Arrival wins',sum(r['outcome']=='win' for r in rows),'of',len(rows))
        for r in rows:
            if r['outcome']!='win':
                print(r['site'],r['outcome'],r['bossRemaining'])
        raise SystemExit
    if args.compare:
        for i in range(0,len(rows),18):
            group=rows[i:i+18]
            print(group[0]['site']['name'],*(sum(r['outcome']=='win' for r in group if r['tactic']==j) for j in (0,2)))
        raise SystemExit
    if args.roster:
        for i in range(0,len(rows),9):
            group = rows[i:i+9]
            print(group[0]['site']['name'], group[0]['heroLevel'],
                  'wins', sum(r['outcome']=='win' for r in group),
                  'median ms',median(r['ms'] for r in group))
        raise SystemExit
    print('Scene/class | Hold | Evade | Adapt (wins/3, median damage, median ms, total potions)')
    for site in sites:
        for cls, name in enumerate(('Mage', 'Swordsman', 'Archer')):
            line = [site+' '+name]
            for tactic in (0, 1, 2):
                batch = [r for r in rows if (r['site'], r['cls'], r['tactic']) == (site, cls, tactic)]
                line.append(', '.join(map(str, (sum(r['outcome']=='win' for r in batch),
                     median(r['damage'] for r in batch), median(r['ms'] for r in batch),
                     sum(r['potions'] for r in batch)))))
            print(' | '.join(line))
