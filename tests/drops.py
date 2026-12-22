"""Chromium integration checks. Pass an existing directory for screenshots."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e:errors.append(e.stack))
    page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready')
    js = page.evaluate
    def shot(name):
        if len(sys.argv)>1:
            page.screenshot(path=Path(sys.argv[1])/f'drop-{name}.png')
    js("""()=>{
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
      window.bagState=()=>JSON.stringify([p.gold,p.pots,p.bag,p.relics])
      window.fixedLoot=fn=>{const old=Math.random;try{Math.random=()=>0;fn()}finally{Math.random=old}}
      window.setField=()=>{
        begin(1);resume();if(!overhead)changeCamera(true)
        const q=rangesOfHills[0]
        Object.assign(p,{x:q[0]+80*tileUnit,y:q[1]+(q[3]+34)*tileUnit})
        enemies=[]
      }
      window.killAt=(dx,kind='slime',level=1,extra={})=>{
        const e={x:p.x+dx,y:p.y,X:p.x+dx,Y:p.y,h:1,max:1,level,next:0,kind,...extra}
        enemies=[e];last=0;attack();check(!e.h,'field kill')
      }
      setField()
      const initial=bagState()
      fixedLoot(()=>killAt(126,'wolf',10))
      check(p.xp>0&&initial===bagState()&&groundLoot().length===1,'delayed goods')
      interact()
      check(initial===bagState(),'distant pickup')
      const saved=JSON.stringify(groundLoot())
      title();start(readSave());enemies=[]
      check(saved===JSON.stringify(groundLoot())&&initial===bagState(),'persist exact roll')
    }""")
    shot('field')
    coords=js("""()=>{
      const b=groundLoot()[0],{dx,dy}=gridOrigin()
      return [(b.x*pixelScale+dx)*innerWidth/canvas.width,((b.y-30)*pixelScale+dy)*innerHeight/canvas.height]
    }""")
    page.touchscreen.tap(*coords)
    page.wait_for_function("groundLoot().length===0",timeout=5000)
    js("""()=>{
      check(p.gold===10&&p.pots===4&&p.bag.stock[1]===1&&p.bag.owned[0].includes(2),'tap collected gear')
      const paid=bagState()
      title();start(readSave());enemies=[];interact()
      check(paid===bagState()&&!groundLoot().length,'no double award')
      setField();p.pots=24
      fixedLoot(()=>killAt(61,'goblin',11,{miniboss:0,name:'Guardian'}))
      check(p.gold===8&&p.bag.stock[4]===0&&p.expedition.bosses.includes(0),'guardian')
      draw(performance.now())
    }""")
    page.get_by_role('button',name='Pick up',exact=True).tap()
    js("""()=>{
      check(p.gold===21&&p.bag.stock[4]===3&&p.pots===24,'guardian contents')
      check(groundLoot().length===1&&groundLoot()[0].potionsOnly&&!dropReady(groundLoot()[0]),'potion held')
      p.pots=23
    }""")
    page.keyboard.press('e')
    assert js('p.gold===21&&p.pots===24&&!groundLoot().length')
    print('World drops, save, tap-to-walk, touch button, gear, guardian, pouch capacity and E passed',flush=True)
    js("""()=>{
      window.startBoss=id=>{
        begin(1);resume();p.l=60;p.q=4
        p.run=generateRun(dungeons[id])
        p.run.current=p.run.rooms.findIndex(r=>r.tag==='B')
        prepareRoom()
        const e=delve.room.foes.find(f=>f.role===3)
        Object.assign(p.run,{x:e.x,y:e.y+55})
        return e
      }
      const e=startBoss(0),before=bagState()
      fixedLoot(()=>{e.h=0;defeatFoe(e)})
      check(before===bagState()&&p.clears[0]===1&&groundLoot()[0].grade===2,'boss deferred')
    }""")
    page.get_by_role('button',name='Gather loot').tap()
    shot('boss')
    point=js("""()=>{
      const {ox,oy,w,h}=delveView(),{x,y}=groundLoot()[0]
      return [(x+ox)*innerWidth/w,(y-9+oy)*innerHeight/h]
    }""")
    page.touchscreen.tap(*point)
    page.wait_for_function('!groundLoot().length',timeout=5000)
    js("""()=>{
      const r=p.relics.items[0]
      check(p.gold===28&&p.pots===6&&r.radiant&&r.rank[1]===1&&r.stock[3]===1,'first clear gear')
      check(p.bag.stock.slice(0,3).join()==='2,2,5','first clear salvage')
      const after=bagState();title();start(readSave())
      check(groundLoot().length===0&&bagState()===after,'boss reload')
      leaveRun();check(!groundLoot().length,'collected loot stays collected')
      for(const d of dungeons){
        const e=startBoss(d.id),before=bagState()
        e.h=0;defeatFoe(e)
        check(before===bagState()&&readSave().run.rooms[p.run.current].ground.length===1,'save '+d.id)
        leaveRun()
        check(before===bagState()&&groundLoot().some(dropReady),'at gate '+d.id)
        interact();check(!groundLoot().length&&p.relics.items[d.id].rank[1]===1,'item '+d.id)
      }
    }""")
    print('Boss victory panel, tap, first-clear cache, reloading and all 20 gate recoveries passed',flush=True)
    js("""()=>{
      begin(0);resume();p.run=generateRun(dungeons[0]);prepareRoom()
      delve.room.blocks=[{x:155,y:90,w:6,h:50}]
      Object.assign(p.run,{x:149,y:120});prepareRoom()
      putDrop({x:167,y:120},{gold:2});pickUpDrops()
      check(p.gold===8&&groundLoot().length===1,'wall blocks pickup')
      delve.room.blocks=[];prepareRoom();pickUpDrops()
      check(p.gold===10&&groundLoot().length===0,'within reach')
      const r=p.run,room=delve.room
      const before=bagState()
      for(const [j,role] of [0,1,2,2].entries()){
        const e=newFoe(delve.d,role,130+10*j,120);e.h=0
        fixedLoot(()=>defeatFoe(e))
      }
      check(before===bagState()&&room.ground.length===4,'normal and rare')
      r.current=(r.current+1)%r.rooms.length;prepareRoom();check(!groundLoot().length,'other room')
      r.current=room.index;prepareRoom()
      Object.assign(r,{x:145,y:120});interact()
      const items=p.relics.items[0]
      check(items.rank[0]===1&&items.stock.join()==='1,1,3,0','duplicate ring converted')
      check(!groundLoot().length,'multi pickup')
      begin(1);resume();const g=grottos[0];p.x=g.x;p.y=g.y+42;enterCave(g)
      Object.assign(inside,{x:42,y:74});spawnBat(0);inside.bats[0].h=1;roomAttack(performance.now())
      check(!p.bag.stock[2]&&groundLoot().length===1,'bat delayed')
      interact();check(p.bag.stock[2]===1&&!groundLoot().length,'bat pickup')
      p.loot.push(g.loot);hollow(g).open=true;challengeKeeper()
      const e=delve.room.foes[0],initial=bagState()
      e.h=0;defeatFoe(e)
      check(hollow(g).won&&initial===bagState(),'keeper delayed')
      title();start(readSave())
      check(groundLoot().length===1&&initial===bagState(),'keeper reload')
      Object.assign(p.run,{x:e.x,y:e.y+10});interact()
      check(p.gold===13&&p.bag.stock[0]===3&&!groundLoot().length,'keeper drop')
      finishKeeper(false)
      const g2=grottos[1];clearRoom();Object.assign(p,{x:g2.x,y:g2.y+42})
      p.loot.push(g2.loot);enterCave(g2);hollow(g2).open=true;challengeKeeper()
      const foe=delve.room.foes[0];foe.h=0;defeatFoe(foe);finishKeeper(false)
      check(inside.cave===g2&&p.gold===13&&interaction()?.[0]==='Pick up','south exit recovery')
      interact();check(p.gold>13&&groundLoot().length===0,'south exit loot')
    }""")
    print('Ordinary and rare dungeon rolls, room isolation, grouped pickups, grotto and keeper passed')
    assert not errors,errors
