"""Exercise the built game's attack and movement rules on opposite banks."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':960,'height':902}, has_touch=True, is_mobile=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**', lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready')
    js = page.evaluate
    js("""()=>{
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
      window.sewer=(cls,layout,x,y,u,v)=>{
        begin(cls);resume()
        p.l=8;p.skills=[1,0,0,0]
        if(cls===0)p.path=2
        p.run=generateRun(dungeons[0])
        const room=p.run.rooms.find(r=>r.layout===layout&&(layout!=='sluice'||r.exits.N!=null))
        Object.assign(p.run,{current:room.index,x,y})
        const e=newFoe(dungeons[0],0,u,v)
        e.max=e.h=1000
        room.foes=[e]
        prepareRoom();resume();FX.clear()
        check(p.run.x===x&&p.run.y===y&&dist(e,delve.nav.freePosition(e))<.01,'banks')
        check(!delve.nav.clearLine(p.run,e)&&!lootReachable(p.run,e),'physical gap')
        return e
      }
      for(const cls of [0,1,2]){
        const e=sewer(cls,'canals',124,140,76,140)
        attack()
        check(e.h<e.max,'canal attack '+cls)
        const o={x:124,y:140}
        delve.nav.walkStep(o,-48,0)
        check(o.x===120,'walking through canal')
        o.y=105
        delve.nav.walkStep(o,-48,0)
        check(o.x===72,'bridge closed')
      }
      const rat=sewer(0,'canals',124,140,76,140)
      check(castAbility('path0'),'Chain Spark')
      later.tick(performance.now()+500)
      check(rat.h<rat.max&&rat.shock,'Chain Spark impact')
      const foe=sewer(2,'pit',160,81,160,165)
      attack();check(foe.h<foe.max,'arrow over central pit')
      const hp=foe.h
      check(castAbility('technique'),'Piercing Arrow')
      later.tick(performance.now()+500)
      check(foe.h<hp,'Piercing Arrow impact')
      const bend=sewer(0,'sluice',114,120,160,74)
      attack();check(bend.h<bend.max,'diagonal over raised walkway gap')
      const distant=sewer(0,'canals',161,140,50,140)
      attack();check(distant.h===distant.max,'range extension')
      delve.room.foes=[]
      FX.clear();last=0;faceVector(-1,0);attack()
      check(FX.list[0].pts[1].x<86,'free attack clipped at canal')
      for(const type of ['wall','post','tomb',undefined]){
        const e=sewer(0,'canals',137,140,76,140)
        delve.room.blocks.push({type,x:124,y:121,w:6,h:35})
        prepareRoom();attack()
        check(e.h===e.max&&!castAbility('path0'),'solid cover '+type)
      }
      const target=sewer(1,'canals',124,140,76,140)
      p.path=2;p.l=40
      check(!castAbility('path4')&&p.run.x===124,'Flash Step crossing')
      keys.a=1;evade(performance.now());keys.a=0
      check(p.run.x===120,'dodge crossing')
      begin(0);resume()
      const pit=terrainPools.find(q=>q.pit&&q.h<44)
      Object.assign(p,{x:pit.x,y:pit.y-pit.h*tileUnit/2-8})
      const slime={x:p.x,y:pit.y+pit.h*tileUnit/2+8,kind:'slime',level:1,h:1000}
      enemies=[slime]
      check(!terrainClear(p,slime)&&!lootReachable(p,slime),'overworld pit')
      attack();check(slime.h<1000,'overworld shot')
    }""")
    print('All classes, gap types, spell damage, range, cover, dodge, dash and loot passed')
    for width,height in [(960,902),(390,844)]:
        page.set_viewport_size({'width':width,'height':height})
        point=js("""()=>{
          const e=sewer(0,'canals',163,109,241,109)
          e.stun=10
          save();title();start(readSave());resume()
          draw(performance.now())
          const {ox,oy,w,h}=delveView()
          return [(ox+e.x)*innerWidth/w,(oy+e.y-10)*innerHeight/h]
        }""")
        page.touchscreen.tap(*point)
        page.wait_for_function('delve.room.foes[0].h<1000',timeout=3000)
        page.wait_for_function('!recoil.has(delve.room.foes[0])',timeout=3000)
        js("""()=>{
          const e=delve.room.foes[0]
          check(!inRunReach(e,runRange()),'recoil did not push target out of range')
          update(performance.now(),.04)
          check(p.run.x===163&&p.run.y===109&&delve.aim?.path.length===0,'chased across bridge')
          const {ox,oy,w,h}=delveView()
          pointInRun((ox+e.x)*innerWidth/w,(oy+e.y-10)*innerHeight/h)
          update(performance.now(),.04)
          check(delve.aim?.path.length>0,'explicit pursuit')
        }""")
        print('Tap attack from opposite bank after reload',width,height)
    assert not errors,errors
    browser.close()
