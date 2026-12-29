"""Exercise the south stair, gate discovery and the terrain beneath dungeon doors."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**', lambda r: r.fulfill(path=root/'Dawnvale.html', content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready', timeout=90000)
    js = page.evaluate
    js("""()=>{
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
      window.pick=(o,dy=0)=>{
        anchor(o)
        const pt=ctx.getTransform().transformPoint({x:o.x,y:o.y+dy})
        const xy=[pt.x*innerWidth/canvas.width,pt.y*innerHeight/canvas.height]
        check(document.elementFromPoint(...xy)===canvas,'HUD masks target '+xy)
        const hit=worldPoint(...xy)
        check(Math.abs(hit.x-o.x)<6 && Math.abs(projectedY(hit.x,hit.y)-projectedY(o.x,o.y)-dy)<6,
          'tap projection '+xy)
        return xy
      }
    }""")
    for overhead, width, height in [(True, 390, 844), (False, 960, 735)]:
        page.set_viewport_size({'width':width, 'height':height})
        xy = js("""top=>{
          begin(0);resume();p.q=1;enemies=[];changeCamera(top)
          const sewer=dungeons[0],step=gateStep(sewer)
          const townHeight=relief.z(p.x,p.y)
          check(townHeight-relief.z(step.x,step.y)>45,'town not raised')
          walkStep(p,0,11320-p.y)
          check(Math.abs(p.y-11320)<1&&relief.z(p.x,p.y)===townHeight,'south street obstructed')
          const blocked={x:sewer.x,y:p.y}
          walkStep(blocked,0,220)
          check(blocked.y<sewer.y,'walked down the sewer wall')
          check(!isFound(0),'sewer discovered from the town')
          draw(performance.now())
          return pick(sewer,-40)
        }""", overhead)
        page.touchscreen.tap(*xy)
        page.wait_for_function("!overlay.hidden && panel.querySelector('.gate-card')", timeout=10000)
        assert js("isFound(0)&&nearestGate()===dungeons[0]&&readSave().found[0]")
        page.get_by_role('button', name='Enter dungeon', exact=True).tap()
        xy = js("""()=>{
          check(delve?.d.id===0 && p.visits[0]===1,'sewer entry')
          leaveRun();save();title();start(readSave());enemies=[]
          const sewer=dungeons[0]
          check(isFound(0)&&nearestGate()===sewer&&dist(p,gateStep(sewer))<1,'saved exit')
          check(interaction()?.[0]==='Dungeon','gate prompt after reload')
          draw(performance.now())
          return pick({x:4500,y:11320})
        }""")
        page.touchscreen.tap(*xy)
        page.wait_for_function("!target && Math.hypot(p.x-4500,p.y-11320)<7", timeout=10000)
        assert js("relief.z(p.x,p.y)>45 && surface(p)==='land'")
        print('South stair, tap, discovery, sewer entry, exit, reload and climb passed', width, height, flush=True)
    print(js("""()=>{
      begin(0);p.passage=7;passages.load();resume();enemies=[];p.side.fill(3);relief.sync()
      let cliffs=0,doors=0
      const size=CHUNK/tileUnit,missing=new Set()
      for(const d of dungeons){
        const q=gateStep(d)
        check(dist(freePosition(q),q)<1&&!overWater(q.x,q.y),'obstructed landing '+d.name)
        Object.assign(p,q)
        discoverTick()
        check(nearestGate()===d&&interaction()?.[0]==='Dungeon','gate prompt '+d.name)
        if(d.id===19)continue // The castle has its own town wall.
        if(d.id!==16){ // Blackwake is a shipwreck at sea level.
          check(relief.z(d.x,d.y-134)-relief.z(q.x,q.y)>45,'flat cliff '+d.name)
          cliffs++
        }
        // Sample both sides of the sill in terrain itself, before drawing props.
        const sprite=art['gate'+d.id]
        const src=sprite.getContext('2d')
        for(const u of [-7,7]){
          const x=Math.round(d.x/tileUnit)+u,y=Math.round(projectedY(d.x,d.y)/tileUnit)-3
          const chunk=terrainChunk(Math.floor(x/size),Math.floor(y/size))
          const pixel=chunk.getContext('2d').getImageData(x%size,y%size,1,1).data
          const sill=src.getImageData(sprite.width/2+u,sprite.height-3,1,1).data
          if(sill[3]!==255||!pixel.every((c,i)=>c===sill[i]))missing.add(d.name)
        }
        doors++
      }
      check(!missing.size,'doors missing from terrain '+Array.from(missing).join(', '))
      return {cliffs,doors,landings:dungeons.length}
    }"""))
    assert not errors, errors
    browser.close()
