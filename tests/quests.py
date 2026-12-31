"""Run with Python Playwright and Chromium. Pass a directory for screenshots."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
import sys

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e:errors.append(e.stack))
    page.route('http://local.test/**', lambda r:r.fulfill(path=root/'Dawnvale.html', content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready')
    js = page.evaluate
    js("""()=>{
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
      window.visitGiver=i=>{
        const giver=npcAt(i)
        Object.assign(p,{x:giver.x,y:giver.y+56})
        const a=interaction()
        check(a?.[0]==='Talk'&&a[1]===i,'NPC '+i+' got '+a)
        interact()
      }
      begin(0);p.passage=7;passages.load();spawnEnemies();resume()
      visitGiver(0);resume()
      check(p.gold===8&&p.xp===0&&p.q===1,'letter assigned')
      visitGiver(1);resume()
      check(p.gold===8&&p.xp===0&&p.q===2&&goal()===npcAt(0),'letter delivered')
      visitGiver(0);resume()
      check(p.gold===11&&p.xp===40,'letter paid')
      for(const e of enemies.filter(e=>e.kind==='slime'&&e.miniboss==null).slice(0,4)){
        e.h=0;fieldKill(e,performance.now())
      }
      check(p.q===2&&p.k===4&&goal()===npcAt(1),'Mira return')
      let gold=p.gold
      visitGiver(2);resume()
      check(p.q===2&&p.gold===gold,'Fern cannot claim trial')
      visitGiver(1);resume()
      check(p.q===3&&p.gold===gold+3&&goal()===npcAt(2),'trial paid')
      const pots=p.pots
      visitGiver(2);resume()
      check(p.q===4&&p.gold===gold+3&&p.pots===pots,'castle assigned')
      p.l=60;p.run=generateRun(dungeons[19])
      p.run.current=p.run.rooms.findIndex(r=>r.tag==='B');prepareRoom()
      const boss=delve.room.foes.find(e=>e.role===3)
      boss.h=0;defeatFoe(boss)
      check(p.q===5&&!!p.promises[2],'final boss')
      leaveRun();gold=p.gold
      check(goal()===npcAt(2),'return to Fern')
      const old=p.pots
      visitGiver(2);resume()
      check(p.pots===old+3&&p.gold===gold+3&&!goal(),'Fern paid')
      visitGiver(2);resume();check(p.gold===gold+3,'no duplicate')
      const legacy=readSave();delete legacy.promises
      legacy.expedition.jobs[0]={count:6,done:true}
      start(legacy);visitGiver(0);resume();visitGiver(2);resume()
      check(p.gold===gold+3,'old paid quests stay paid')
    }""")
    print('Story, wrong NPC, ending and legacy saves passed',flush=True)
    js("""()=>{
      begin(1);p.passage=7;passages.load();spawnEnemies();resume();p.l=60;p.q=5;p.visited=[...expeditionTowns]
      for(let region=0;region<7;region++){
        const town=expeditionTowns[region],base=region*4
        const gold=p.gold,xp=p.xp
        for(let id=base;id<base+4;id++){
          const j=expeditionJobs[id]
          if(j.type==='dungeon')p.clears[j.id]=1
          acceptExpedition(id)
          if(j.type==='hunt')p.expedition.jobs[id].count=j.target
          if(j.type==='ruin')p.expedition.ruins.push(j.id)
          if(j.type==='boss')p.expedition.bosses.push(j.id)
          completeExpeditions()
          check(contractReady(id)&&goal()===npcAt(town)&&objective().includes(towns[town][3]),'route '+id)
          check(p.gold===gold&&p.xp===xp,'early payout '+id)
        }
        title();start(readSave())
        check(readyCount(region)===4,'ready after reload '+town)
        visitGiver(expeditionTowns[(region+1)%7]);resume()
        check(p.gold===gold&&p.xp===xp,'wrong town '+town)
        const amount=expeditionJobs.slice(base,base+4).reduce((n,j,i)=>n+p.expedition.jobs[base+i].prize.gold,0)
        visitGiver(town)
        check(p.gold===gold+amount&&readyCount(region)===0,'payout '+town)
        check(document.querySelector('.quest-float .gold').textContent==='+'+amount+' gold','receipt')
        resume();title();start(readSave());visitGiver(town);resume()
        check(p.gold===gold+amount,'already claimed '+town)
      }
      check(Object.values(p.expedition.jobs).every(r=>r.done),'all paid')
    }""")
    print('All 28 contracts, grouped payouts, reloads and return directions passed',flush=True)
    for i,(w,h) in enumerate([(390,844),(320,568),(667,375),(1366,768)]):
        page.set_viewport_size({'width':w,'height':h})
        js('i=>{begin(2);p.passage=7;passages.load();resume();p.visited.push(4+i);visitGiver(4+i)}',i)
        page.get_by_role('button',name='Accept errand').tap()
        js("""i=>{
          Object.assign(p,at(errands[i]));interact()
          check(p.side[i]===2&&goal()===npcAt(i+4)&&p.gold===8,'errand pickup '+i)
          const prior=p.sp;visitGiver(i+4)
          check(p.side[i]===3&&p.gold===20&&p.sp===prior+1,'errand payout '+[i,p.side,p.gold,p.sp,prior,p.l])
          const f=document.querySelector('.quest-float')
          check(stories.active()&&f.getAnimations()[0].playState==='paused','wait for the scene')
          $('skipScene').click()
          const a=f.getAnimations()[0]
          check(a.playState==='running','start receipt on return')
          a.pause();a.currentTime=350
        }""",i)
        if len(sys.argv)>1:
            page.screenshot(path=Path(sys.argv[1])/f'quest-{w}.png')
        js("""()=>{
          const f=document.querySelector('.quest-float'),a=f.getAnimations()[0],r=f.getBoundingClientRect()
          check(r.top>=0&&r.bottom<innerHeight*.33&&Math.abs(r.left+r.width/2-innerWidth/2)<1,'top center')
          check(f.scrollWidth<=innerWidth&&r.bottom<panel.getBoundingClientRect().top,'fit')
          a.currentTime=2400
          check(f.getBoundingClientRect().top<r.top&&Number(getComputedStyle(f).opacity)<.5,'rise and fade')
          a.finish()
        }""")
        page.wait_for_function("!document.querySelector('.quest-float')",timeout=3000)
    print('Four errands, touch UI, top center position, animation and cleanup passed')
    assert not errors, errors
