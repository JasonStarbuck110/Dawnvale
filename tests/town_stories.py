"""Exercise all eight regional stories using the built game and the normal navigation callbacks."""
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
    page.on('console',lambda msg:print(msg.text[:200],flush=True) if msg.type=='log' else None)
    page.set_default_timeout(120000)
    print(js("""()=>{
      const check=(test,msg)=>{if(!test)throw Error(msg)}
      const press=s=>{
        const b=panel.querySelector(s)
        check(b,s+' missing in '+panel.textContent.slice(0,180))
        b.click()
      }
      begin(1);resume();changeCamera(true)
      const old=readSave()
      delete old.townStories
      start(old);resume()
      const actors=()=>{let a=[];townStories.collect(a,()=>true);return a.filter(o=>o.storyArt!=='trail')}
      check(!actors().length&&!townStories.journal(),'closed road')
      const startAt=o=>{Object.assign(p,{x:o.x,y:o.y+38});target=null}
      const walk=()=>{
        for(let n=0;target&&n<1200;n++){
          update(performance.now()+n*40,.04)
          if(surface(p)==='swim')launchSkiff()
        }
        check(!target,'stuck '+[p.x,p.y,target?.x,target?.y])
      }
      const reload=()=>{
        save();start(readSave());resume();enemies=[]
      }
      p.camps=outposts.map((_,i)=>i);p.passage=7;p.q=4;p.side.fill(3);p.visited=passages.order.slice(0,7)
      passages.load();enemies=[]
      const marks=[]
      townStories.collect(marks,()=>true)
      const trails=marks.filter(o=>o.storyArt==='trail')
      check(new Set(trails.map(o=>o.i)).size===8,'clue count')
      for(const o of trails)check(surface(o)==='land'&&dist(o,freePosition(o))<1&&passages.zone(o)===passages.order.indexOf(o.i),'trail '+[o.i,o.x,o.y])
      const before=[p.l,p.xp,p.gold,p.sp,p.passage,p.q].join()
      const list=actors()
      for(const o of list){
        check(surface(o)==='land'&&dist(o,freePosition(o))<.01,'placement '+[o.i,o.storyArt,dist(o,freePosition(o))])
        startAt(o);draw(1300)
      }
      const givers=['Kit','Jory','Lark',null,'Bram','Perrin','Hal','Finn']
      for(const i of [7,0,4,6,5,2,1,3]){
        const steps=list.filter(o=>o.i===i)
        const giver=neighbors.find(o=>o.name===givers[i])
        if(i!==3){
          startAt(giver)
          neighborhood.chat(giver)
          press('[data-local]:not([data-local="News from the reef"])')
          press('#localAccept')
          check(readSave().townStories[i]===1,'accept '+i)
        }else startAt(steps[0])
        for(const [k,o] of steps.entries()){
          console.log('Walking to '+[i,k,o.storyArt])
          reload()
          const prev=p.townStories[i]||1
          if(k+1<steps.length)townStories.use(steps[k+1])
          check((p.townStories[i]||1)===prev,'skip')
          neighborhood.book();press('[data-errand="'+i+'"]')
          press('#towardLocal');walk()
          check(p.townStories[i]===k+2&&readSave().townStories[i]===k+2,'walk '+[i,k,p.x,p.y,p.townStories[i],surface(p)])
          townStories.use(o)
          check(p.townStories[i]===k+2,'duplicate')
        }
        if(i!==3){
          check(!townStories.done(i),'early completion')
          press('#towardLocal');walk()
          press('[data-local]:not([data-local="News from the reef"])')
          check(townStories.done(i),'report '+i)
        }else{
          check(!townStories.done(3)&&!actors().some(o=>o.storyArt==='mara'),'too early')
          check(before===[p.l,p.xp,p.gold,p.sp,p.passage,p.q].join(),'changed story or currency '+[before,p.l,p.xp,p.gold,p.sp,p.passage,p.q])
          p.q=5;p.clears[19]=1
          reload();startAt(actors().find(o=>o.storyArt==='mara'));interact()
          check(panel.textContent.includes('Mara'),'survivor')
        }
        reload();check(townStories.done(i),'lost progress '+i)
        for(const h of [60,390,510]){
          p.calendar.seconds=h;neighborhood.update(.04);draw(1450)
        }
      }
      check(neighborhood.home(0).includes('road'),'Father')
      check(actors().some(o=>o.storyArt==='shelf'),'post')
      check(!actors().some(o=>o.storyArt==='bread'||o.storyArt==='couple'),'schedule')
      p.calendar.seconds=60;p.clears[10]=1
      for(const key of ['bread','couple','patrol','bees','ship'])check(actors().some(o=>o.storyArt===key),key)
      const chat=name=>{
        const o=neighbors.find(n=>n.name===name)
        resume();startAt(o);neighborhood.chat(o)
      }
      chat('Hal');press('[data-local]');check(readSave().townStories.word,'news')
      chat('Finn');press('#sendWord');chat('Hal');press('#tellHal')
      check(readSave().neighbors[6].reply,'separate message')
      chat('Bram');press('.choice');chat('Oren');press('#finishTown');chat('Bram')
      check(panel.textContent.includes('red sails'),'sail memory')
      resume();p.gold=30;p.bag.food=[1,0,0,0,0,0]
      enterRoom(doors.find(d=>d.kind==='shopfront'&&d.i===1));inside.y=68;useRoom()
      press('[aria-label^="Amber honey"]');press('.receipt button')
      check(readSave().bag.food[6]===1&&p.bag.food[0]===1&&p.gold===25,'legacy food slots')
      resume();leaveRoom()
      begin(0);resume()
      check(!p.townStories&&!actors().length,'new hero')
      return 'All eight stories, return travel, saves, schedules, supplies and letters passed'
    }"""),flush=True)
    assert not errors,errors
    browser.close()
