"""XP-04. Run with --baseline old/Dawnvale.html for a cross-release test."""
import argparse
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

FIXTURES = r"""()=>{
  draw=()=>{}
  const samples=[]
  for(const [cls,slot] of [[0,mainSlot],[2,trailSlot]]){
    key=slot
    begin(cls);resume()
    reward(xpGoal(1)+xpGoal(2)+xpGoal(3)+xpGoal(4)+117)
    choosePath(0);resume()
    p.bag.owned[0].push(1);p.gear[0]=1
    p.relics.items[0]={rank:[3,1],stock:[4,3,2,1],radiant:true}
    p.relics.worn=[0,0]
    p.hotbar=['path0','technique','utility','dodge','potion']
    p.barManual=Array(5).fill(true)
    p.gold=30+cls
    p.passage=7;passages.load()
    Object.assign(p,at(towns[0]));questConversation(0);resume()
    Object.assign(p,at(towns[1]));questConversation(1);resume()
    p.clears[0]=1
    acceptExpedition(1);resume()
    if(!contractReady(1)||!p.promises[0]||!p.promises[1])throw Error('missing fixture promises')
    save()
    const loaded=readSave()
    begin(cls);resume()
    Object.assign(p,gateStep(dungeons[0]));discoverTick();startRun(0)
    p.run.current=p.run.rooms.findIndex(r=>r.tag==='B')
    prepareRoom();save()
    const before=readSave()
    const boss=delve.room.foes.find(e=>e.role===3)
    boss.h=0;defeatFoe(boss)
    samples.push({slot,loaded,before,after:readSave()})
  }
  return samples
}"""

CHECKS = r"""samples=>{
  draw=()=>{}
  const outcomes=[]
  const check=(ok,msg)=>{if(!ok)throw Error(key+' · '+msg)}
  const progress=o=>JSON.stringify([o.i,o.path,o.skills,o.pts,o.sp,o.gear,o.bag,o.relics,
    o.hotbar,o.barManual,o.q,o.passage,o.clears,o.gold,o.pots,o.promises,o.expedition,o.l])
  const earned=o=>Array.from({length:o.l-1},(_,i)=>xpGoal(i+1)).reduce((a,b)=>a+b,0)+o.xp
  const talk=i=>{Object.assign(p,at(towns[i]));questConversation(i);resume()}
  const reload=()=>start(readSave())
  for(const {slot,loaded,before,after} of samples){
    key=slot
    const other=slot===mainSlot?trailSlot:mainSlot
    const untouched=localStorage.getItem(other)
    const original=progress(loaded)
    start(structuredClone(loaded));reload()
    choosePath(1)
    check(progress(p)===original&&p.xp===117,'loadout, permanent path, progress or pending prize changed')
    const pending=p.promises[0].xp+p.expedition.jobs[1].prize.xp
    const account=earned(p)
    talk(4)
    Object.assign(p,{x:outposts[1].x,y:outposts[1].y})
    campPanel(1);resume();questConversation(0)
    check(earned(p)===account&&contractReady(1)&&p.promises[0],'wrong giver, outpost or remote payment')
    talk(0);reload();talk(0)
    check(earned(p)===account+pending&&!contractReady(1)&&!p.promises[0],'grouped payment repeated or changed')
    const legacy=structuredClone(loaded)
    delete legacy.promises
    legacy.expedition.jobs[1].done=true
    start(legacy);talk(0);reload()
    check(earned(p)===account,'legacy promise recreated')
    for(const xp of [0,1,117]){
      start(structuredClone(loaded))
      p.xp=xp;save()
      const held=progress(p)
      beginDefeat(performance.now());finishDefeat();finishDefeat();reload()
      check(p.xp===(xp===117?105:0)&&progress(p)===held,'rescue '+xp)
    }

    // Check every transition at the threshold and one point below it.
    begin(loaded.i);resume()
    let sp=0
    for(let l=1;l<75;l++){
      const n=xpGoal(l)
      check(n===180+45*(l-1)+2*(l-1)**2&&(l===1||n>xpGoal(l-1)),'threshold '+l)
      const awards=[1,l,l+1,l+4,l+20].map(enemy=>killXP(enemy))
      check(awards.every((v,i)=>v>=1&&(!i||v>=awards[i-1]))&&awards[3]===awards[4],'field gap '+l+' '+awards)
      p.hp=1;reward(n-1)
      check(p.l===l&&p.xp===n-1&&p.hp===1,'early level '+l)
      reward(1)
      if(l+1<=59&&(l+1)%3===2)sp++
      check(p.l===l+1&&!p.xp&&p.hp===stats()[1]&&p.pts===l*3&&p.sp===sp,'rollover '+l)
      check(levelFlashes.has(p)&&$('toast').textContent.includes('Level '+(l+1)),'level notification '+l)
    }
    p.l=74;p.xp=xpGoal(74)-1;p.pts-=3
    const gold=p.gold
    reward(25,3);reward(11,5);save();reload()
    check(p.l===75&&!p.xp&&!killXP(75)&&p.gold===gold+8&&p.pts===222&&p.sp===20,'cap and overflow')
    begin(loaded.i);resume()
    payQuestRewards([{name:'A',xp:xpGoal(1),sp:1},{name:'B',xp:xpGoal(2)+12}])
    check(p.l===3&&p.xp===12&&p.sp===2&&p.pts===6,'multi-level claim and separate quest skill')
    start(before)
    p.l=5
    check(p.run.id===0&&!p.run.done&&!p.clears[0],'pending boss')
    for(const role of [0,1,2,3]){
      const awards=[1,5,6,9,20].map(enemy=>killXP(enemy,role))
      check(awards.every((v,i)=>v>=1&&(!i||v>=awards[i-1]))&&awards[3]===awards[4],'dungeon gap '+role)
    }
    start(after)
    const cleared=earned(p)
    check(p.clears[0]===1&&p.run.done&&flood.pending()&&!p.bag.ironHook,'old victory')
    reload();leaveRun();reload()
    const bag=flood.pending()
    check(bag?.packs&&!p.bag.ironHook&&earned(p)===cleared,'exit stash')
    Object.assign(p,{x:bag.x,y:bag.y})
    pickUpDrops();save();reload()
    const taken=progress(p)
    pickUpDrops();reload()
    check(!flood.pending()&&p.bag.ironHook==='bare'&&progress(p)===taken&&earned(p)===cleared&&p.clears[0]===1,'duplicate pickup or first XP')
    check(localStorage.getItem(other)===untouched,'cross-slot write')
    outcomes.push({slot,pending,transitions:74,discardedXP:24+11,oldClearXP:cleared})
  }
  return outcomes
}"""

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', type=Path, nargs='?', default=ROOT/'Dawnvale.html')
    parser.add_argument('--baseline', type=Path)
    args = parser.parse_args()
    original = (args.baseline or args.game).resolve()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
        page = browser.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(e.stack))
        page.add_init_script('window.requestAnimationFrame=()=>0')
        def load(path):
            page.unroute('http://local.test/**')
            page.route('http://local.test/**', lambda route: route.fulfill(path=path, content_type='text/html'))
            page.goto('http://local.test/')
            page.wait_for_function('ready', polling=100, timeout=120000)
        load(original)
        fixtures = page.evaluate(FIXTURES)
        if original != args.game.resolve():
            load(args.game.resolve())
        print(page.evaluate(CHECKS, fixtures))
        assert not errors, errors
        browser.close()
