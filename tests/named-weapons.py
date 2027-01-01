"""Named weapons: the Reed Rod replaces the style, skips to a second foe, forges from Sewer salvage and saves (roadmap ARM-02, ARM-03)."""
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/');page.wait_for_function('ready')
    print(page.evaluate("""()=>{
      begin(0);resume()
      const check=(ok,msg)=>{if(!ok)throw Error(msg)}
      const rand=Math.random;Math.random=()=>.5
      const foe=(o={})=>({x:p.x+40,y:p.y,h:1e6,max:1e6,level:1,kind:'wolf',...o})
      // Without a weapon: unchanged Mage stats, one target.
      p.path=-1;p.weapon=null;p.form=0
      const power0=stats()[0],delay0=attackDelay(),reach0=reach()
      const a=foe(),b=foe({x:p.x+90});const solo=combatHits([a,b]);check(solo.length===1,'mage hits one target by default')
      // Cannot forge without the salvage.
      initExploration&&0
      p.relics??={items:{},worn:[-1,-1],latest:-1};p.relics.items[0]={stock:[0,0,0,0],rank:[0,0],radiant:false}
      p.gold=50;equipNamedWeapon('reed');check(p.weapon!=='reed','needs materials')
      // Forge with three of each sewer material and 10 gold.
      p.relics.items[0].stock=[3,3,0,0];equipNamedWeapon('reed')
      check(p.weapon==='reed'&&p.gold===40&&p.relics.items[0].stock[0]===0&&p.relics.items[0].stock[1]===0,'forged and equipped')
      check(p.namedWeapons.includes('reed'),'owned')
      // Replaces style: power .9, delay .9, reach unchanged, and nothing multiplies twice.
      check(stats()[0]===Math.max(1,Math.round(power0*.9)),'power '+stats()[0]+' vs '+power0)
      check(attackDelay()===Math.round(delay0*.9),'delay');check(reach()===reach0,'reach')
      // Ember form plus Reed Rod must not stack: the named weapon alone decides.
      p.forms=[0,1];p.form=1;check(stats()[0]===Math.max(1,Math.round(oldStats()[0]*.9)),'no stacking with form');p.form=0
      // Skip: second foe in range takes half, third foe never; a foe out of range is not hit.
      const f1=foe(),f2=foe({x:p.x+100}),f3=foe({x:p.x+130}),far=foe({x:p.x+500})
      const hits=combatHits([f1,f2,f3]);check(hits.length===2,'two targets '+hits.length)
      check(Math.abs(hits[1][1]/hits[0][1]-.5)<.08,'second hit half '+hits[1][1]+'/'+hits[0][1])
      check(combatHits([f1,far]).length===1,'far foe not skipped to')
      // Another class does not get the weapon; switching back to a style clears it.
      p.i=1;check(weaponStyle()===null||weaponStyle()[2]!==.9,'class lock');p.i=0
      equipWeaponForm(0);check(p.weapon===null,'style clears weapon');equipNamedWeapon('reed');check(p.weapon==='reed','re-equip owned is free '+p.gold)
      check(p.gold===40,'no second charge')
      // Art renders and saves survive a reload of the hero object.
      const icon=weaponArt.sprite(0,3,0);check(icon.width===28,'art')
      const round=JSON.parse(JSON.stringify(p));check(round.weapon==='reed'&&round.namedWeapons[0]==='reed','saved')
      // The weapon panel lists the rod.
      weaponStylePanel();check(/Reed Rod/.test(document.body.innerText),'panel row')
      Math.random=rand
      return 'Reed Rod passed: forge, replace-not-stack, skip, class lock, save and panel'
    }"""))
    page.wait_for_timeout(300);page.screenshot(path='/tmp/reed-panel.png')
    print('errors',len(errors),errors[:1])
    browser.close()
