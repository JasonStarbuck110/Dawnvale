"""Check the paused combat inspector, warnings and field effect lifetime in the built game."""
from pathlib import Path
import shutil, sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    t=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    errors=[]
    t.on('pageerror',lambda e:errors.append(e.stack))
    t.add_init_script('window.requestAnimationFrame=()=>0')
    t.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    t.goto('http://local.test/')
    t.wait_for_function('ready',polling=100,timeout=60000)
    js=t.evaluate
    t.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    js("""()=>{
      window.ok=(v,msg)=>{if(!v)throw Error(msg)}
      begin(0);resume()
      p.q=5;p.l=68;p.side.fill(3);p.southRoad=true;passages.load();relief.sync();spawnEnemies()
      window.roster=enemies.slice()
      ok(roster.filter(e=>e.family!=null).length===35,'field spawn count')
      window.wild=i=>roster.find(e=>e.family===i&&e.elite)
      window.encounter=e=>{
        enemies=[e]
        Object.assign(p,{x:e.x,y:e.y})
        Object.assign(e,{next:0,h:e.max,warn:null})
      }
      window.openNotes=()=>{
        pause()
        const summary=panel.querySelector('.foe-notes summary')
        ok(summary,'no inspector')
        summary.click()
        return panel.querySelector('.foe-notes').textContent
      }
      window.widthCheck=()=>{
        const notes=panel.querySelector('.foe-notes')
        const summary=notes.querySelector('summary').getBoundingClientRect()
        ok(summary.height>=44,'small summary')
        ok(panel.scrollWidth<=panel.clientWidth+1,'overflow '+innerWidth)
        ok([...notes.querySelectorAll('article,header,div')].every(el=>el.scrollWidth<=el.clientWidth+1),'card overflow '+innerWidth)
      }
    }""")
    if len(sys.argv)>1:
        import base64
        t.set_viewport_size(dict(width=860,height=660))
        uri=js("""()=>{
          const sheet=document.createElement('canvas'),g=sheet.getContext('2d')
          sheet.width=940;sheet.height=960
          g.imageSmoothingEnabled=false
          g.fillStyle='#18182e';g.fillRect(0,0,940,960)
          changeCamera(true)
          for(let i=0;i<3;i++){
            const e=wild([0,2,5][i])
            for(let j=0;j<2;j++){
              encounter(e)
              p.x+=129;p.y+=24;p.calendar.seconds=i===2?475:90
              wilds.tick(e,dist(e,p),performance.now(),.62)
              ok(e.warn,e.name)
              draw(2250);anchor(e)
              const pt=ctx.getTransform().transformPoint(e),s=pixelScale
              const x=8+j*466,y=29+317*i
              g.drawImage(canvas,Math.round(pt.x-193*s),Math.round(pt.y-166*s),Math.round(458*s),Math.round(280*s),x,y,458,280)
              g.fillStyle='#ffdf92';g.font='16px Dawnfont'
              g.fillText(e.name+'   /   '+(comfort.contrast?'High contrast':'Standard'),x+3,y-8)
              comfort.toggle(1);resume()
            }
          }
          return sheet.toDataURL()
        }""")
        (Path(sys.argv[1])/'warnings.png').write_bytes(base64.b64decode(uri.split(',')[1]))
    t.set_viewport_size(dict(width=390,height=844))
    print(js("""()=>{
      for(const e of roster.filter(e=>e.family!=null)){
        encounter(e)
        wilds.tick(e,0,performance.now(),.04)
        const before=JSON.stringify([p.matchups,p.inspected,p.sightings,e.warn])
        const info=openNotes(),rule=affinity.table[e.aff]
        ok(info.includes(e.name)&&info.includes('Wind-up')&&info.includes(wilds.advice(e)),e.name+' warning')
        ok(info.includes(elementName(rule.weak)+' +25%')&&info.includes(elementName(e.aff)+' −20%'),e.name+' rates')
        ok(JSON.stringify([p.matchups,p.inspected,p.sightings,e.warn])===before,'inspection changed combat')
        widthCheck();resume()
      }
      for(const kind of Object.keys(foeStats)){
        const e={...wild(1),kind,name:null,family:null,aff:null,elite:false}
        encounter(e)
        const text=openNotes()
        ok(text.includes('Deals '+elementName(attackElement(e))),kind+' attack')
        widthCheck();resume()
      }
      const e=wild(0);encounter(e)
      Object.assign(p,{path:2,skills:[1,0,0,0],hotbar:['dodge','technique','path0',null,null],ward:'water',neutralBasic:true})
      Object.assign(e,{shock:1.31,vuln:.81})
      wilds.tick(e,0,performance.now(),.3)
      const info=openNotes()
      ok(info.includes('Slot 3')&&info.includes('Your basic · Neutral')&&info.includes('Ward −20%'),info)
      ok(info.includes('Shocked 1.3s')&&info.includes('Exposed 0.8s'),'timers')
      return 'Field enemies, rates, hotbar, ward and non-mutating inspection passed'
    }"""))
    def snap(name):
        if len(sys.argv)>1:
            t.screenshot(path=Path(sys.argv[1])/f'{name}.png')
    snap('field')
    for w,h in [(320,568),(390,844),(568,320),(844,390),(1280,720)]:
        t.set_viewport_size(dict(width=w,height=h))
        js('widthCheck()')
        js('()=>{comfort.toggle(0);comfort.toggle(1);openNotes();widthCheck();comfort.toggle(0);comfort.toggle(1);openNotes()}')
    t.set_viewport_size(dict(width=390,height=844))
    print(js("""()=>{
      resume()
      const e=wild(0),now=performance.now()
      e.next=now+20000;e.warn=null
      for(let k=1;k<=30;k++)update(now+k*50,.05)
      ok(!e.vuln&&!e.shock,'isolated timers')
      Object.assign(e,{h:0,dead:now-1,vuln:2,shock:1,slow:1,stun:1})
      update(now,.03)
      ok(e.h===e.max&&!e.vuln&&!e.shock&&!e.slow&&!e.stun,'respawn effects')
      e.next=0;wilds.tick(e,0,now,.05);p.x+=900
      update(now,.03);ok(!e.warn,'stale distant warning')
      const g=roster.find(o=>o.miniboss!=null)
      encounter(g)
      g.next=now+90000
      update(now,.02)
      ok(g.warning,'guardian windup')
      update(now+100,.1)
      const health=p.hp
      ok(openNotes().includes('Ground strike · 1.0s'),'guardian clock')
      resume();update(now+60000,.03)
      ok(g.warning&&p.hp===health,'instant hit after pause')
      for(let i=0;i<21;i++)update(now+60100+i*50,.05)
      ok(p.hp<health&&!g.warning&&g.castWait>3,'guardian impact and recovery')
      return 'Respawn, isolated status expiry, warning cancellation and paused guardian passed'
    }"""))
    assert not errors,errors
    print(js("""()=>{
      enemies=[]
      for(const g of grottos){
        p.run=null;clearDelve();resume()
        Object.assign(p,{x:g.x,y:g.y+42})
        enterCave(g);hollow(g).open=true;challengeKeeper()
        const e=delve.room.foes[0]
        castSpell(e,'pools',1)
        e.dot={poison:true,wait:.5,ticks:3,value:1}
        const info=openNotes()
        ok(info.includes(delve.d.foes[3])&&info.includes('Deals '+elementName(attackElement(e))),info)
        ok(info.includes('Ground strike · 0.9s')&&info.includes('Poison 1.9s'),'keeper timers')
        ok(info.includes('+15%')&&info.includes('−10%'),'keeper modifier')
        widthCheck()
        delve.run.done=true;keeperMenu()
        ok(!panel.querySelector('.foe-notes'),'completed keeper')
      }
      clearDelve();p.run=null
      return 'Eight keeper fights, incoming attacks, poison and retirements passed'
    }"""))
    print(js("""()=>{
      window.boss=i=>{
        clearDelve();resume()
        p.run=generateRun(dungeons[i])
        p.run.current=p.run.rooms.findIndex(r=>r.tag==='B')
        prepareRoom()
        const e=delve.room.foes.find(v=>v.role===3)
        e.turn=1;delve.sleep=false
        ok(trials.cast(delve,e,1),'start '+i)
        draw(1800)
        return e
      }
      for(const d of dungeons){
        const e=boss(d.id),text=openNotes()
        ok(text.includes(d.foes[3])&&text.includes(trials.hint(delve)),'attack '+d.id)
        ok(text.includes('Deals '+elementName(attackElement(e))),'attack element '+d.id)
        const rule=affinity.table[foeAffinity(e)]
        ok(rule.weak?text.includes('+15%')&&text.includes('−10%'):text.includes('No elemental weakness'),'boss '+d.id)
        widthCheck()
      }
      boss(0);pause()
      return 'Twenty dungeon bosses, cues, attack elements and matchup rates passed'
    }"""))
    t.locator('.foe-notes summary').tap()
    assert js("panel.querySelector('.foe-notes').open")
    snap('hydra')
    t.keyboard.press('Escape')
    assert js("overlay.hidden")
    t.set_viewport_size(dict(width=844,height=390))
    js("""()=>{
      comfort.toggle(0);comfort.toggle(1);comfort.toggle(2)
      openNotes();widthCheck()
      panel.querySelector('.foe-notes').scrollIntoView()
    }""")
    snap('contrast')
    js("""()=>{
      resume();clearDelve();p.run=null
      ok(!fieldNotes(),'empty field notes')
    }""")
    assert not errors,errors
    b.close()
