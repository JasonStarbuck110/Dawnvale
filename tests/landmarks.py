"""Play through every landmark in the built game with both cameras and touch."""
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
    js("""()=>{
      begin(2);resume();changeCamera(true)
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
      landmarkAtlas(2)
      check(panel.querySelector('.atlas-track').textContent==='Requirements','closed area')
      resume()
      check(monuments.sites.length===6,'landmark count')
      check(monuments.sites.slice(0,2).every(s=>!passages.locked(s)),'starter sites')
      p.passage=7;p.q=1;passages.load();enemies=[]
      for(const [i,s] of monuments.sites.entries()){
        const {x,y,step}=s
        landmarkAtlas(i)
        panel.querySelector('.atlas-track').click()
        check(goal()===step&&objective()===s.name,'compass '+s.id)
        save();check(readSave().route===s.id,'save route')
        Object.assign(p,step)
        siteBanner()
        check(p.sites[s.id]&&p.route===-1,'discovery '+s.id)
        check(mapLocation(p)===s.name&&surface(p)==='land','surface '+s.id)
        check(dist(p,freePosition(step))<1,'approach '+s.id)
        for(const [l,t,r,b] of s.base){
          const center={x:x+(l+r)*tileUnit/2,y:y+(t+b)*tileUnit/2}
          check(!clearLine(step,center),'solid base '+s.id)
        }
        if(s.arch)check(clearLine({x,y:y-130},{x,y:y+100}),'arch '+s.id)
        if(s.island){
          const dir=i===1?1:-1
          for(let u=0;u<200;u++)check(!overWater(x+dir*u,step.y),'pier gap '+s.id)
          check(overWater(x-dir*125,y),'water beyond pier')
        }
        check(interaction()?.[0]===s.verb,'interaction '+s.id)
        interact()
        check(s.start>0,'activation '+s.id)
        for(const top of [false,true]){
          changeCamera(top)
          draw(s.start+1800)
          check(s.active,'effect '+s.id)
          draw(s.start+4800)
          check(!s.active,'cooldown '+s.id)
        }
      }
      save()
      check(monuments.sites.every(s=>readSave().sites[s.id]),'save discovery')
      for(const open of [mapPanel,dungeonAtlas,outpostAtlas,landmarkAtlas])open()
    }""")
    for w,h in [(360,800),(844,390),(960,735)]:
        page.set_viewport_size({'width':w,'height':h})
        js("""()=>{
          landmarkAtlas(0)
          const tabs=panel.querySelector('.atlas-tabs')
          check(tabs.scrollWidth<=tabs.clientWidth+1,'overflow '+innerWidth+' '+tabs.scrollWidth+' '+tabs.clientWidth)
          check(panel.querySelector('.atlas-rank').textContent.startsWith('6 of 6'),'map count')
        }""")
        page.locator('[aria-label="Next landmark"]').tap()
        assert js("panel.querySelector('.atlas-caption').textContent")== 'Willow Orrery'
    for i in range(6):
        xy=js("""i=>{
          resume();changeCamera(true)
          const s=monuments.sites[i]
          Object.assign(p,s.step);s.start=-Infinity
          draw(performance.now())
          anchor(s)
          const pt=ctx.getTransform().transformPoint({x:s.x,y:s.y-(s.arch?109:47)})
          return [pt.x*innerWidth/canvas.width,pt.y*innerHeight/canvas.height]
        }""",i)
        page.touchscreen.tap(*xy)
        assert js('i=>monuments.sites[i].start>0',i),i
    assert not errors,errors
    print('All six landmarks passed collision, discovery, tracking, saves, camera and mobile checks.')
    browser.close()
