"""Sample repeated town travel in a standalone Chromium session, without real saves."""
from pathlib import Path
import json, shutil, sys
from playwright.sync_api import sync_playwright

game=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'Dawnvale.html'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.route('http://local.test/**',lambda r:r.fulfill(path=game,content_type='text/html'))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.goto('http://local.test/',timeout=120000)
    page.wait_for_function('ready',polling=100,timeout=120000)
    session=page.context.new_cdp_session(page)
    js=page.evaluate
    js("""()=>{
      begin(0);resume();changeCamera(true)
      Object.assign(p,{l:65,passage:7,q:5,visited:[0,1,2,4,5,6,7]})
      p.side.fill(3);passages.load();relief.sync();spawnEnemies()
      window.visit=id=>{
        const start=performance.now()
        travel(id)
        if(nearbyTown()!==id)throw Error('Travel failed '+id)
        draw(start)
        const elapsed=performance.now()-start
        return {ms:elapsed,tiles:groundCache.size}
      }
    }""")
    print(b.version,flush=True)
    def heap():
        return round(session.send('Runtime.getHeapUsage')['usedSize']/1048576,2)
    for lap in range(6):
        times=[]
        for town in [1,2,4,5,6,7,0]:
            sample=js('i=>visit(i)',town)
            times.append(sample['ms'])
            assert sample['tiles']<=32
        before=heap()
        session.send('HeapProfiler.collectGarbage')
        print(json.dumps(dict(lap=lap+1,ms=[round(x,1) for x in times],beforeMiB=before,
            retainedMiB=heap(),nodes=session.send('Memory.getDOMCounters')['nodes'])),flush=True)
    assert not errors,errors
    b.close()
