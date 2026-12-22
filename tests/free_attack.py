"""Run against the built HTML to check basic attacks with and without targets."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**', lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready')
    js = page.evaluate
    js("""()=>{
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
      window.field=cls=>{
        begin(cls);resume();enemies=[]
        if(!overhead)changeCamera(true)
        const q=rangesOfHills[0]
        Object.assign(p,{x:q[0]+80*tileUnit,y:q[1]+(q[3]+34)*tileUnit})
      }
      window.miss=()=>{
        last=0;FX.clear()
        const hp=p.hp,combo=p.combo,xp=p.xp,now=performance.now()
        attack()
        check(strikeUntil>=now+300&&last>=now+attackDelay(),'animation and cooldown')
        check(p.hp===hp&&p.xp===xp&&p.combo===combo,'no rewards or on-hit effects')
        check(FX.list.length===1&&!FX.pops.length,'one visual and no damage text')
        const fx=FX.list[0],until=last
        attack()
        check(last===until&&FX.list.length===1,'cooldown')
        draw(now+110)
        return fx
      }
      for(let cls=0;cls<3;cls++){
        field(cls)
        p.hp=1
        for(let path=-1;path<=2;path++){
          p.path=path;p.skills=[3,3,3,3]
          const enemy={kind:'slime',x:p.x+reach()+1,y:p.y,h:500,level:1}
          enemies=[enemy]
          faceVector(-1,0)
          const fx=miss()
          const shape=[['orb','fireball','shard','bolt'],['slash','slash','slash','slash'],['arrow','arrow','arrow','dart']][cls][path+1]
          check((fx.shape||fx.k)===shape,'weapon '+cls+' '+path)
          check(cls===1?Math.cos(fx.ang)<-.99:(fx.b||fx.pts[1]).x<p.x,'face left')
          check(enemy.h===500&&!enemy.dot&&!enemy.stun&&!recoil.has(enemy),'distant foe')
          enemy.x=p.x+50;last=0;attack()
          check(enemy.h<500&&sideFacing&&!left,'auto-aim '+cls+' '+path)
        }
        p.path=-1;enemies=[];faceVector(0,-1)
        const f=miss()
        check(cls===1?Math.sin(f.ang)<-.99:f.b.y<f.a.y,'face north')
        p.run=generateRun(dungeons[0]);prepareRoom()
        delve.room.foes=[];delve.room.blocks=[{x:155,y:90,w:6,h:50}]
        Object.assign(p.run,{x:134,y:120});prepareRoom()
        check(miss().dg&&!delve.sleep,'empty dungeon')
        const e=newFoe(delve.d,0,170,120),hp=e.h
        delve.room.foes=[e];faceVector(1,0)
        const blocked=miss()
        check(e.h===hp&&(cls===1?blocked.r<27:blocked.b.x<=155),'wall')
        delve.victory=()=>{};last=0;attack();check(!last,'victory lock')
        clearDelve();p.run=null
        const g=grottos[0];p.x=g.x;p.y=g.y+42;enterCave(g)
        const shot=miss()
        check(shot.room===inside,'grotto animation')
        leaveRoom()
      }
      field(2);FX.clear();last=0;faceVector(1,0)
    }""")
    print('Classes, all nine paths, range, auto-aim, cooldown, empty rooms, walls and grottos passed',flush=True)
    page.keyboard.press('Space')
    assert js('last>0&&FX.list[0].shape==="arrow"')
    js('last=0;FX.clear()')
    page.keyboard.down('w')
    page.keyboard.down('Space')
    page.wait_for_function('FX.list.some(f=>f.b?.y<f.a.y)', timeout=2000)
    first=js('last')
    page.wait_for_function('t=>last>t',arg=first,timeout=2500)
    page.keyboard.up('Space')
    page.keyboard.up('w')
    js("""()=>{
      pause();last=0;attack();check(!last,'paused')
      resume();enterRoom({kind:'inn',x:p.x,y:p.y,i:0})
      inside.y=68;last=0;FX.clear();draw(performance.now())
    }""")
    for width,height in [(320,568),(667,375),(390,844)]:
        page.set_viewport_size({'width':width,'height':height})
        assert js("""[hit,talk].every(button=>{
          const r=button.getBoundingClientRect()
          return button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })"""),(width,height,'indoor actions')
    page.locator('#hit').tap()
    assert js('last>0&&overlay.hidden&&inside.kind==="inn"')
    js("leaveRoom();field(0);FX.clear();last=0")
    page.locator('#hit').tap()
    assert js('last>0&&FX.list[0].shape==="orb"')
    assert not errors,errors
    print('Space tap, hold, movement, pause, indoor buttons and mobile touch passed')
