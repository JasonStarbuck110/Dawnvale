"""Visit all seven neighborhoods, walk to the other resident and check the trip home."""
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
      begin(1);resume();changeCamera(true)
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
      check(neighbors.length===14,'cast')
      const old=readSave()
      delete old.neighbors
      start(old)
      check(Object.keys(p.neighbors).length===0,'legacy save')
      p.passage=7;passages.load();enemies=[];p.visited=passages.order.slice(0,-1)
      const statsBefore=[p.gold,p.l,p.q,p.xp,p.sp].join()
      const walk=()=>{
        for(let j=0;target&&j<200;j++)update(performance.now()+j*40,.04)
      }
      let actors=[]
      neighborhood.collect(actors,()=>true)
      check(actors.length===7,'pets')
      for(const o of [...neighbors,...actors]){
        o.path.forEach((from,k)=>{
          const to=o.path[(k+1)%o.path.length]
          check(clearLine(from,to),'blocked lane '+o.i)
          for(let j=0;j<=100;j++)check(surface({x:from.x+(to.x-from.x)*j/100,y:from.y+(to.y-from.y)*j/100})==='land','wet lane '+o.i)
        })
      }
      for(const i of passages.order.slice(0,-1)){
        const [a,b]=neighbors.filter(o=>o.i===i)
        const first=i%2?a:b
        Object.assign(p,{x:first.x,y:first.y+35});interact()
        check(panel.querySelectorAll('.choice').length===2,'ask '+i+' '+panel.textContent.slice(0,80))
        panel.querySelectorAll('.choice')[i%2].click()
        check(!readSave().neighbors[i].done,'unfinished project')
        $('visitFriend').click();walk()
        check(!overlay.hidden&&$('finishTown'),'partner '+i+' '+JSON.stringify([p.x,p.y,target?.x,target?.y]))
        $('finishTown').click()
        check(readSave().neighbors[i].done&&p.neighbors[i].choice===i%2,'finish '+i)
        $('seeTown').click();walk()
        check(!target&&dist(p,at(towns[i]))<620&&surface(p)==='land','view '+i+' '+[p.x,p.y,surface(p)])
        const r=p.neighbors[i]
        check(!r.mail,'no immediate letter')
        Object.assign(p,at(towns[i===0?4:0]));neighborhood.update(.05)
        Object.assign(p,at(towns[i]));neighborhood.update(.05)
        check(r.mail&&!r.read,'mail '+i)
        journal();panel.querySelector('[onclick="neighborhood.book()"]').click()
        panel.querySelector('[data-town="'+i+'"]').click()
        check(readSave().neighbors[i].read&&panel.textContent.includes('—'),'read '+i)
        resume()
        const pet=actors.find(o=>o.i===i)
        Object.assign(p,{x:pet.x,y:pet.y-15})
        check(neighborhood.tap(pet)&&pet.heart>0,'pet '+i+[pet.x,pet.y,surface(p),dist(p,freePosition(p)),clearLine(p,pet)])
        draw(performance.now())
      }
      check(statsBefore===[p.gold,p.l,p.q,p.xp,p.sp].join(),'unexpected rewards')
      start(readSave())
      check(Object.values(p.neighbors).every(r=>r.read&&r.done&&r.pet),'saved projects')
      Object.assign(p,at(towns[6]))
      const hal=neighbors.find(o=>o.imgName==='sentry')
      Object.assign(p,hal.home);neighborhood.chat(hal)
      check(panel.textContent.includes('Finn'),'family memory')
      const finn=neighbors.find(o=>o.imgName==='diver')
      resume();Object.assign(p,finn.home);neighborhood.chat(finn);$('sendWord').click()
      check(readSave().neighbors[7].sent,'message saved')
      resume();Object.assign(p,hal.home);neighborhood.chat(hal);$('tellHal').click()
      check(readSave().neighbors[6].reply,'Hal received the message')
      resume();Object.assign(p,finn.home);neighborhood.chat(finn)
      check(panel.textContent.includes('mittens'),'reaction to message')
      begin(2);resume()
      check(!Object.keys(p.neighbors).length,'new hero')
      return 'Both conversation orders, all seven projects, saved letters, family memories, pets and routes passed'
    }"""),flush=True)
    for w,h in [(390,844),(844,390)]:
        page.set_viewport_size({'width':w,'height':h})
        js("""()=>{
          begin(0);resume();const n=neighbors[0]
          Object.assign(p,{x:n.x,y:n.y+36});interact()
          check(panel.scrollWidth<=panel.clientWidth+1,'dialogue width')
        }""")
        page.locator('.choice').last.tap()
        assert js('p.neighbors[0].choice===1')
        page.locator('#visitFriend').tap()
        js('()=>{for(let j=0;target&&j<100;j++)update(performance.now(),.04)}')
        page.locator('#finishTown').tap(timeout=3000)
        assert js('p.neighbors[0].done')
    assert not errors,errors
    print('Touch choices and visits passed in portrait and landscape')
    browser.close()
