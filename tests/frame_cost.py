"""Repeatable CPU and DOM work samples in a local standalone build. No network fetches."""
from pathlib import Path
import json, shutil, sys, time
from playwright.sync_api import sync_playwright

game=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'Dawnvale.html'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.route('http://local.test/**',lambda r:r.fulfill(path=game,content_type='text/html'))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    start=time.perf_counter()
    page.goto('http://local.test/',timeout=120000)
    page.wait_for_function('ready',polling=100,timeout=120000)
    print(b.version, 'ready_ms',round(1000*(time.perf_counter()-start)),flush=True)
    js=page.evaluate
    js("""()=>{
      begin(0);resume();changeCamera(true)
      Object.assign(p,{path:2,l:65,skills:[3,3,3,3],passage:7,q:4})
      p.side.fill(3);passages.load();spawnEnemies()
      window.samples=(label,fn,n)=>{
        for(let i=0;i<10;i++)fn(i)
        const observer=new MutationObserver(()=>{})
        observer.observe(hud,{attributes:true,childList:true,subtree:true})
        const times=[]
        for(let j=0;j<n;j++){
          const start=performance.now()
          fn(j)
          times.push(performance.now()-start)
        }
        const sorted=times.sort((a,b)=>a-b)
        const round=x=>Math.round(x*1000)/1000
        const changes=observer.takeRecords().length
        observer.disconnect()
        return {label,n,mean:round(times.reduce((a,b)=>a+b,0)/n),p50:round(sorted[n>>1]),p95:round(sorted[Math.floor(n*.95)]),max:round(sorted[n-1]),hudWrites:changes}
      }
    }""")
    def sample(code):
        print(json.dumps(js('()=>{'+code+'}')),flush=True)
    sample("return samples('idle hotbar',()=>renderHotbar(),3000)")
    sample("return samples('full HUD',()=>refreshHUD(),500)")
    sample("return samples('Briarbrook',i=>{update(4000+i*16,.016);draw(4000+i*16)},100)")
    sample("""Object.assign(p,{x:towns[6][0],y:towns[6][1]+108})
      return samples('Frostwatch snow',i=>{update(6000+i*16,.016);draw(6000+i*16)},100)""")
    sample("""p.run=generateRun(dungeons[19]);p.run.current=p.run.rooms.findIndex(r=>r.tag==='B')
      prepareRoom();const e=delve.room.foes.find(f=>f.role===3);e.turn=1
      castSpell(e,'ring',1);e.turn=1;trials.cast(delve,e,1)
      return samples('Demon Lord volley draw',i=>draw(8000+i*16),100)""")
    assert not errors,errors
    b.close()
