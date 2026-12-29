"""Check both approaches to Cloudperch and the south road into Frostwatch."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1280, 'height': 800})
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**', lambda r: r.fulfill(path=root/'Dawnvale.html', content_type='text/html'))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.goto('http://local.test/')
    page.wait_for_function('ready', polling=100, timeout=90000)
    print(page.evaluate("""()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg)}
      begin(2);p.passage=5;passages.load();resume();p.q=1;enemies=[]
      const s=setPieces.find(o=>o.type==='sky')
      const spot=(u,v)=>({x:s.x+u*tileUnit,y:s.y+v*tileUnit})
      function walk(a,b){
        Object.assign(p,a)
        const n=Math.ceil(dist(a,b)/5)
        for(let j=0;j<n;j++){
          walkStep(p,(b.x-a.x)/n,(b.y-a.y)/n)
          check(surface(p)==='land','Wet crossing '+[p.x,p.y])
        }
        check(dist(p,b)<.01,'Blocked route '+[p.x,p.y,b.x,b.y])
      }
      for(const v of [-6,0,6]){
        walk(spot(-222,v),spot(208,v))
        walk(spot(208,v),spot(-222,v))
      }
      walk(spot(-13,0),spot(-13,82))
      check(mapLocation(p)==='Cloudperch','Missing locality')
      siteBanner()
      check(p.sites.sky,'Missing discovery')
      for(const u of [-143,117]){
        const a=spot(u,0)
        check(waterways.bank(a.x,a.y)<0&&!overWater(a.x,a.y),'Missing bridge')
        check(surface(spot(u,33))==='swim','Missing lake')
      }
      const houses=doors.filter(d=>d.site===s.name)
      check(houses.length===3,'Missing island homes')
      p.hp=1
      for(const d of houses){
        const step={x:d.x,y:d.y+42}
        walk({x:d.x,y:s.y},step)
        check(interaction()?.[1]===d,'Door inaccessible '+d.kind)
        interact();draw(500)
        check(inside?.site===s.name&&inside.kind===d.kind,'Wrong house')
        inside.y=73;interact()
        check(document.body.textContent.includes(d.line),'Missing local dialogue')
        resume();leaveRoom()
        check(!inside&&dist(p,step)<1&&surface(p)==='land','Unsafe exit')
      }
      check(p.hp===stats()[1],'Inn failed to heal')
      Object.assign(p,spot(0,0));save();start(readSave())
      check(p.sites.sky&&dist(p,s)<1,'Lost discovery or moved on reload')
      const f=at(towns[6])
      check(!districts[6].objects.some(o=>['wall','tower'].includes(o.name)),'Wall remains')
      for(const side of [-1,1])walk({x:f.x,y:f.y+303},{x:f.x+side*435,y:f.y+303})
      walk({x:f.x,y:f.y+580},f)
      check(interaction()?.[0]==='Talk'&&interaction()[1]===6,'Una unreachable')
      draw(850)
      return 'Cloudperch crossings, water, pier, doors, rest, save and Frostwatch paths passed'
    }"""))
    assert not errors, errors
    browser.close()
