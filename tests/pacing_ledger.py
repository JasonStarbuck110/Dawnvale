"""XP-02 transaction fixtures for a standalone build, not timed gameplay.

Run python3 tests/pacing_ledger.py [path/to/Dawnvale.html]. The test moves
directly to each event and supplies finishing blows. It observes the real
award, payment, save and reload paths. Output is one JSON record per event.
"""
import argparse
import json
from pathlib import Path
import shutil

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
LEDGER = r"""() => {
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  let seed=77
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  draw=()=>{} // Transactions are synchronous. No movement or rendering loop.
  const log=[]
  const total=s=>{
    let xp=s.xp
    for(let level=1;level<s.l;level++)xp+=xpGoal(level)
    return xp
  }
  const balance=s=>[s.l,s.xp,s.pts,s.sp]
  const pay=reward
  let entries=[]
  reward=function(xp,gold=0){
    const before=total(p)
    pay(xp,gold)
    check(total(p)===before+xp,'unreconciled award '+xp)
    entries.push(xp)
  }
  function event(name,act,n=1,loss=0){
    const before=total(p),from=balance(p)
    entries=[]
    act()
    const net=entries.reduce((a,b)=>a+b,0)-loss
    check(entries.length===n,name+' award count '+JSON.stringify(entries))
    check(total(p)-before===net,name+' net XP')
    const saved=readSave()
    check(balance(saved).join()===balance(p).join(),name+' save mismatch')
    log.push({name,from,to:balance(p),awards:[...entries],net})
    return net
  }
  function fresh(){
    begin(0);resume()
    pay(xpGoal());save()
    check(p.l===2&&p.xp===0,'fixture')
  }
  function reload(){
    const state=readSave()
    start(state)
  }
  function talk(i){
    Object.assign(p,{x:npcAt(i).x,y:npcAt(i).y+40})
    questConversation(i)
    resume()
  }
  function enterSewer(){
    Object.assign(p,gateStep(dungeons[0]))
    discoverTick()
    startRun(0)
    check(delve?.d.id===0,'sewer entrance')
  }
  function hydra(){
    enterSewer()
    p.run.current=p.run.rooms.findIndex(r=>r.tag==='B')
    prepareRoom()
    const boss=delve.room.foes.find(e=>e.role===3)
    boss.h=0
    defeatFoe(boss)
    check(p.run.done,'Hydra clear')
  }
  function collect(){
    const drop=flood.pending()
    check(drop?.packs,'unclaimed hook')
    Object.assign(p,{x:drop.x,y:drop.y})
    pickUpDrops()
    check(p.bag.ironHook==='bare','hook missing')
  }

  // Correlate the same level and role. A saved first victory must stay
  // cleared even if the player exits before picking up the quest item.
  fresh()
  event('Father assignment',()=>talk(0),0)
  const first=event('Hydra first, L2',hydra)
  check(first===p.run.xp&&p.clears[0]===1,'first clear ledger')
  event('Reload before pickup',()=>{reload();leaveRun();reload()},0)
  check(!p.bag.ironHook&&p.clears[0]===1,'early pickup')
  event('Hook pickup',collect,0)
  event('Bring hook to Father',()=>talk(0),0)
  check(p.bag.ironHook==='rigged'&&p.promises[0],'letter paid too early')
  fresh()
  p.clears[0]=1;p.visits[0]=1;p.bag.ironHook="bare";save()
  const repeat=event('Hydra repeat, L2',hydra)
  check(first>repeat&&repeat>=1&&repeat===p.run.xp&&!flood.pending(),'repeat clear')
  leaveRun()

  // Group the four real regional jobs. Complete the hunt with ordinary
  // enemies before taking other one-time rewards. Use actual board prizes.
  fresh()
  talk(0)
  const promisedLetter=p.promises[0].xp
  for(let i=0;i<4;i++){acceptExpedition(i);resume()}
  const jobs=p.expedition.jobs
  check([0,1,2,3].every(i=>jobs[i]),'Briarbrook eligibility')
  const patrol=enemies.filter(e=>e.miniboss==null&&expeditionRegion(e.X,e.Y)===0)
      .slice(0,expeditionJobs[0].target)
  for(const [i,e] of patrol.entries()){
    event('Patrol '+(i+1)+' enemy L'+e.level,()=>{
      e.h=0;fieldKill(e,performance.now())
    })
  }
  check(contractReady(0),'patrol should be ready')
  const camp=outposts.find(o=>o.name==='Willow Bend')
  Object.assign(p,{x:camp.x,y:camp.y})
  event('Willow Bend discovery',()=>updateCamps(0))
  event('Willow Bend repeat',()=>updateCamps(0),0)
  const ward=expeditionRuins[0]
  const solve=()=>{
    Object.assign(p,at(ruins[ward]))
    ruinPanel(ward)
    const order=[ward%3,(ward+1)%3,(ward+2)%3]
    for(const n of (ward%2?order.reverse():order))pressRuinRune(ward,n)
    resume()
  }
  event('Cairn',solve)
  event('Cairn repeat',solve,0)
  check(contractReady(2),'ward contract')
  const guardian=enemies.find(e=>e.miniboss===0)
  event('Briarback kill and guardian bonus',()=>{
    guardian.h=0;fieldKill(guardian,performance.now())
  },2)
  check(contractReady(3),'guardian contract')
  event('Sewer clear with jobs',hydra)
  leaveRun()
  const prizes=[0,1,2,3].map(i=>jobs[i].prize.xp)
  const owed=prizes.reduce((a,b)=>a+b)
  event('Reload before grouped payment',reload,0)
  check(!enemies.some(e=>e.miniboss===0)&&readyCount(0)===4,'guardian or job replay')
  check(prizes.every((xp,i)=>p.expedition.jobs[i].prize.xp===xp),'saved prize changed')
  event('Wrong giver',()=>talk(4),0)
  const awarded=event('Briarbrook grouped payment',()=>talk(0))
  log.at(-1).contractXP=prizes
  check(awarded===owed&&readyCount(0)===0,'contract bundle')
  check(document.querySelector('#questRewards .xp')?.textContent==='+'+owed+' XP','receipt')
  event('Reload and repeat payment',()=>{reload();talk(0)},0)
  check(p.promises[0].xp===promisedLetter,'letter still owed')

  // Simulate passage to the later towns to isolate discovery, promises and
  // errands. Restoring progress does not itself award XP.
  fresh();p.passage=7;passages.load();spawnEnemies();talk(0)
  Object.assign(p,at(towns[4]))
  event('Mossport discovery',()=>update(performance.now(),0))
  event('Mossport revisit',()=>update(performance.now(),0),0)
  event('Mira assignment',()=>talk(1),0)
  const letter=p.promises[0].xp,trial=p.promises[1].xp
  check(event('Letter payment',()=>talk(0))===letter,'letter amount')
  event('Free four slimes',()=>{for(let i=0;i<4;i++)freeSlime()},0)
  check(event('Trial payment',()=>talk(1))===trial,'trial amount')
  event('Errand assignment',()=>{talk(4);accept(0);resume()},0)
  event('Harbor bell',()=>{Object.assign(p,at(errands[0]));interact();resume()},0)
  check(p.side[0]===2,'errand incomplete')
  event('Errand payment',()=>talk(4))
  event('Errand replay',()=>{reload();talk(4)},0)
  const loss=Math.ceil(p.xp/10)
  event('Rescue',()=>{beginDefeat(performance.now());finishDefeat()},0,loss)
  event('Repeat rescue callback',finishDefeat,0)
  event('Reload after rescue',reload,0)

  fresh()
  const grotto=grottos[0]
  Object.assign(p,{x:grotto.x,y:grotto.y+42})
  enterCave(grotto)
  inside.bats=[{kind:'bat',x:inside.x,y:inside.y,h:1,max:1,next:0}]
  event('Grotto bat',()=>roomAttack(performance.now()))
  hollow(grotto).open=true
  challengeKeeper()
  check(p.run?.cave===0,'keeper entry')
  const keeper=delve.room.foes[0]
  const keeperXp=event('Keeper',()=>{keeper.h=0;defeatFoe(keeper)})
  check(keeperXp===p.run.xp&&hollow(grotto).won&&p.clears[0]===0,'keeper credited as boss')
  event('Keeper replay',()=>{keeperVictory(keeper);finishKeeper(false);challengeKeeper()},0)
  check(!delve&&hollow(grotto).won,'keeper respawn')
  for(const role of [0,1,2]){
    fresh()
    enterSewer()
    p.run.current=p.run.rooms.findIndex(r=>r.kind==='battle'&&r.foes.length)
    prepareRoom()
    const foe=delve.room.foes[0]
    Object.assign(foe,newFoe(dungeons[0],role,foe.x,foe.y))
    const xp=event('Sewer role '+role+' enemy L'+foe.level,()=>{
      foe.h=0;defeatFoe(foe)
    })
    check(xp>=1&&xp===p.run.xp&&!p.clears[0],'sewer role '+role)
    leaveRun()
  }
  return log
}"""


def run(path):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"), args=["--no-sandbox"])
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(e.stack))
        page.route("http://local.test/**", lambda r: r.fulfill(path=path, content_type="text/html"))
        page.add_init_script("window.requestAnimationFrame=()=>0")
        page.goto("http://local.test/")
        page.wait_for_function("ready", polling=100, timeout=120000)
        rows = page.evaluate(LEDGER)
        assert not errors, errors
        browser.close()
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("game", type=Path, nargs="?", default=ROOT / "Dawnvale.html")
    args = parser.parse_args()
    for row in run(args.game.resolve()):
        print(json.dumps(row))
