"""Check the calendar, town recovery, routines and wildlife in the built game."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 960, 'height': 735}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**', lambda r: r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.goto('http://local.test/')
    page.wait_for_function('ready', polling=100, timeout=90000)
    js = page.evaluate
    print(js("""()=>{
      begin(2);resume();changeCamera(true)
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
      const old=readSave()
      delete old.calendar
      start(old)
      check(p.calendar.seconds===60,'Old save should start on festival morning')
      p.passage=7;passages.load();enemies=[]
      const wait=mode=>panel.querySelector('[data-wait="'+mode+'"]').click()
      const statsBefore=[p.gold,p.l,p.q,p.xp,p.sp].join()
      for(let n=0;n<4;n++){
        check(almanac.season()===n,'Season '+n)
        Object.assign(p,at(towns[passages.order[n]]))
        almanac.open()
        const before=p.calendar.seconds
        frame(performance.now()+42)
        check(before===p.calendar.seconds,'Menu clock')
        $('fairHere').click()
        $('joinFair').click()
        check(readSave().calendar.keepsakes[n].town===passages.order[n],'Keepsake '+n)
        almanac.open();$('fairHere').click()
        check(!$('joinFair'),'Duplicate festival')
        resume();almanac.open();wait('evening')
        almanac.tick(60)
        check(almanac.night(),'Evening')
        draw(1800)
        almanac.open();wait('morning')
        almanac.open()
        check(!$('fairHere')&&!almanac.night(),'Morning after festival')
        const k=p.calendar.keepsakes[n]
        const host=neighbors.find(o=>o.i===k.town&&o.slot===k.slot)
        check(almanac.story(host).includes(['petals','fireflies','loaf','star'][n]),'Neighbor memory '+n)
        wait('festival')
      }
      check(p.calendar.seconds===12*720+60,'Year length')
      check(statsBefore===[p.gold,p.l,p.q,p.xp,p.sp].join(),'Stats changed')
      start(readSave())
      check(Object.keys(p.calendar.keepsakes).length===4,'Reload year')
      almanac.open();$('memories').click()
      check(panel.textContent.includes('Year 1'),'Memories')
      resume()
      for(const [i,ids] of [[0,[0,1]],[4,[6,9]],[5,[4]],[1,[5,7]],[2,[2,10]],[6,[8,12]],[7,[14,16]]]){
        Object.assign(p,at(towns[i]))
        check(almanac.stage(i)===0,'Initial '+i)
        p.clears[ids[0]]=8
        check(almanac.stage(i)===1,'One distinct dungeon '+i)
        if(i===5)p.side[1]=3
        else p.clears[ids[1]]=1
        check(almanac.stage(i)===2,'Recovery '+i)
        draw(200)
      }
      Object.assign(p,{x:4500,y:10820})
      const courier=neighbors.find(o=>o.imgName==='courier')
      const hal=neighbors.find(o=>o.imgName==='sentry')
      p.calendar.seconds=720+60
      check(almanac.resting(hal)&&!almanac.resting(courier),'Morning shift')
      for(let j=0;j<44;j++)neighborhood.update(.05)
      check(dist(courier,courier.home)>5,'Courier does not work')
      almanac.tick(14*30)
      check(!almanac.resting(hal)&&almanac.resting(courier),'Night shift')
      for(let j=0;j<450;j++)neighborhood.update(.05)
      check(dist(courier,courier.home)<1&&!courier.walking,'Return home')
      Object.assign(p,{x:4560,y:12100})
      almanac.open()
      check(!panel.querySelector('[data-wait]'),'Rest outside town')
      resume()
      const seen=new Map()
      for(const time of [60,480]){
        p.calendar.seconds=time
        for(const t of towns){
          Object.assign(p,at(t));wildlife.update(.05)
          const actors=[]
          wildlife.collect(actors,()=>true)
          for(const o of actors)if(!seen.has(o.wild))seen.set(o.wild,o)
        }
      }
      check(seen.size===7,'Species '+[...seen.keys()])
      for(const o of seen.values()){
        Object.assign(p,{x:o.x,y:o.y});anchor(o);wildlife.draw(o)
      }
      save()
      check(Object.keys(readSave().calendar.sightings).length===7,'Sighting record')
      begin(0);resume()
      check(!Object.keys(p.calendar.sightings).length&&!Object.keys(p.calendar.keepsakes).length,'New hero')
      return 'Clock, four festivals, keepsakes, seven towns, working hours, seven species and saves passed'
    }"""),flush=True)
    for w,h in [(390,844),(844,390)]:
        page.set_viewport_size({'width':w,'height':h})
        js('begin(0);resume();pause()')
        page.locator('#panel button[onclick="almanac.open()"]').tap(timeout=4000)
        assert js('panel.scrollWidth<=panel.clientWidth+1')
        page.locator('#fairHere').tap(timeout=4000)
        page.locator('#joinFair').tap(timeout=4000)
        assert js('p.calendar.lastFair===0')
        js('almanac.open()')
        page.locator('[data-wait="festival"]').tap(timeout=4000)
        assert js('almanac.season()===1')
    assert not errors,errors
    print('Touch calendar passed in portrait and landscape')
    browser.close()
