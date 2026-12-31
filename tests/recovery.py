"""Mage cooldowns, burn and poison payouts, and the empty potion shortcuts."""
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    page.set_default_timeout(120000)
    errors = []
    page.on('pageerror', lambda exc: errors.append(exc.stack))
    page.route('http://local.test/**', lambda r: r.fulfill(path=root / 'Dawnvale.html', content_type='text/html'))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.goto('http://local.test/')
    page.wait_for_function('ready', polling=100)
    js = page.evaluate
    js("""()=>{
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
      begin(0);resume()
      reward(xpGoal());choosePath(0);resume()
      const q=rangesOfHills[0],x=q[0]+80*tileUnit,y=q[1]+(q[3]+34)*tileUnit
      Object.assign(p,{x,y})
      const e={x:x+210,y,X:x+210,Y:y,h:300,max:300,next:0,kind:'slime',level:2}
      enemies=[e]
      check(playerAttackClear(p,e)&&dist(p,e)<reach(),'visible in bolt range')
      check(!castAbility('technique')&&!abilityReady.technique,'wasted burst')
      e.x=x+70
      check(castAbility('technique')&&!castAbility('technique'),'burst reuse')
      later.tick(performance.now()+500)
      check(e.h<300&&e.slow>0,'burst missed')
      check(castAbility('path0'),'Flame Lash')
      later.tick(performance.now()+500)
      const saved={...e.dot}
      check(saved.ticks===5&&saved.value>2,'spell did not burn')
      combatHits([e])
      check(JSON.stringify(e.dot)===JSON.stringify(saved),'basic attack weakened spell')
      tickStatus(e,.31,performance.now())
      applyBurn(e,saved.value+1,5,.45)
      check(e.dot.wait<.15&&e.dot.value===saved.value+1,'upgrade postponed tick')
      for(let i=0;i<5;i++){
        combatHits([e])
        tickStatus(e,.72,performance.now())
      }
      check(!e.dot,'weak hits prolonged strong burn')
      for(const poison of [false,true]){
        begin(poison?2:0);resume()
        reward(xpGoal());choosePath(poison?2:0);resume()
        const mob=enemies.find(o=>o.miniboss==null)
        combatHits([mob])
        check(mob.dot.poison===poison,'wrong status')
        mob.dot.wait=0;mob.h=1
        const expected=killXP(mob.level)
        update(performance.now(),.04);update(performance.now()+100,.04)
        check(mob.h===0&&p.xp===expected&&readSave().xp===expected,'field status XP')
        p.run=generateRun(dungeons[0])
        const room=p.run.rooms.find(r=>r.kind==='battle'&&r.foes.length)
        p.run.current=room.index;prepareRoom();resume()
        const target=room.foes[0],amount=killXP(target.level,target.role)
        combatHits([target]);target.dot.wait=0;target.h=1
        runFoes(.04,performance.now());runFoes(.04,performance.now()+100)
        check(!target.h&&p.run.kills===1&&p.run.xp===amount&&p.xp===expected+amount,'dungeon status XP')
        const state=readSave()
        start(state)
        check(p.run.kills===1&&p.xp===expected+amount,'reload status kill')
      }
      window.emptyBag=()=>{
        begin(0);resume()
        p.pots=0;p.hp=6;p.bag.stock[0]=3
        takeRelics({id:0,rolls:[[0,2],[1,1]]})
        p.bag.food=[1,0,0,0,0,0]
        draw(performance.now())
      }
      emptyBag()
    }""")
    page.tap('#pot')
    assert js("!overlay.hidden&&panel.querySelectorAll('[data-supply]').length===4")
    for width, height in [(320, 568), (844, 390), (1366, 768), (390, 844)]:
        page.set_viewport_size(dict(width=width, height=height))
        assert js("panel.scrollWidth<=panel.clientWidth+1&&[...panel.querySelectorAll('[data-supply]')].every(b=>b.clientHeight>=42)")
    if len(sys.argv)>1:
        page.screenshot(path=str(Path(sys.argv[1])/'refill.png'))
    js("window.firstRecipe=panel.querySelector('[data-supply=\"0\"]')")
    page.tap('[data-supply="0"]')
    js("""()=>{
      firstRecipe.click()
      check(overlay.hidden&&p.pots===1&&p.hp===6&&p.bag.stock[0]===3,'brew duplicate or auto-use')
      check(readSave().relics.items[0].stock.join()==='1,0,0,0','ingredient cost')
      check(drink()&&p.hp===38,'drink')
      const cd=abilityReady.potion
      check(!castAbility('potion')&&!overlay.hidden,'empty hotbar shortcut')
      panel.querySelector('[data-supply="-1"]').click()
      check(p.pots===1&&p.bag.stock[0]===0&&abilityReady.potion===cd&&!drink(),'shared cooldown')
      emptyBag()
    }""")
    page.keyboard.press('q')
    page.tap('[data-supply="food"]')
    assert js("panel.classList.contains('bag-panel')&&p.bag.food[0]===1")
    js("""()=>{
      resume()
      const gold=p.gold
      const trader=traders[0]
      Object.assign(p,{x:trader.x,y:trader.y})
      potionAction()
      panel.querySelector('[data-supply="trade"]').click()
      check(panel.classList.contains('market')&&panel.innerText.includes(trader.name)&&p.gold===gold,'local trader')
      resume()
      p.x+=140
      potionAction()
      check(!panel.querySelector('[data-supply="trade"]'),'remote trader')
      resume()
      for(const door of doors.filter(d=>d.kind==='shopfront')){
        begin(0);resume();p.passage=7;passages.load()
        Object.assign(p,at(towns[door.i]));p.y+=108;p.pots=0
        enemies=[]
        potionAction()
        panel.querySelector('[data-supply="shop"]').click()
        for(let step=0;step<500&&!inside;step++)update(performance.now()+50*step,.05)
        check(inside?.kind==='shopfront'&&inside.i===door.i&&p.gold===gold,'shop walk '+door.i)
      }
      begin(0);resume();p.pots=0
      p.run=generateRun(dungeons[0]);prepareRoom();resume()
      potionAction()
      check(!panel.querySelector('[data-supply]')&&panel.innerText.includes('Slime resin'),'no remote shop')
      resume()
      beginDefeat(performance.now())
      potionAction()
      check(overlay.hidden,'supplies on defeat')
    }""")
    assert not errors, errors
    browser.close()
    print('Mage casts, field and dungeon status kills, refill, touch, hotbar and shop walks passed')
