"""Exercise the same terrain in free movement, combat, the atlas and touch projection."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1344, 'height': 960}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**', lambda r: r.fulfill(path=root/'Dawnvale.html', content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready')
    js = page.evaluate
    result = js("""()=>{
      begin(0);p.passage=7;passages.load();resume();enemies=[];p.q=1;changeCamera(true)
      const {grid,stairs,U,N}=country,fail=[]
      const counts=[0,0,0,0]
      let faces=0, samples=0
      for(let i=0;i<grid.length;i++){
        const kind=grid[i],x=(i%N+.5)*U,y=(Math.floor(i/N)+.5)*U
        counts[kind]++
        if(kind===1&&dist({x,y},freePosition({x,y}))<1)fail.push(['tree',x,y])
        if(kind===3&&!overWater(x,y))fail.push(['dry',x,y])
        if(kind!==2)continue
        for(const [dx,dy] of [[-43,-30],[0,9],[41,26]]){
          const v=projectedY(x+dx,y+dy)
          if(Math.abs(relief.inverse(x+dx,v)-y-dy)>.01)fail.push(['pick',x,y])
          samples++
        }
        if(grid[i+N])continue
        const top={x,y:y-32},foot={x,y:y+110},o={...top}
        if(stairs.has(i)){
          if(elevationAt(x,top.y)!==1||elevationAt(x,foot.y)!==0||
             relief.z(x,top.y)-relief.z(x,foot.y)<40||playerAttackClear(top,foot))fail.push(['tier',x,y])
          walkStep(o,0,142)
          if(dist(o,foot)>.01)fail.push(['down',x,y])
          walkStep(o,0,-142)
          if(dist(o,top)>.01)fail.push(['up',x,y])
        }else{
          walkStep(o,0,142)
          if(o.y>=y+48)fail.push(['wall',x,y])
          faces++
        }
      }
      const sky=setPieces.find(o=>o.type==='sky')
      const a=freePosition({x:sky.x-448,y:sky.y+200}),b={x:sky.x-685,y:sky.y+400}
      const path=walkRoute(a,b)
      while(path.advance)path.advance()
      for(const v of path)walkStep(a,v.x-a.x,v.y-a.y)
      if(dist(a,b)>.01)fail.push(['Cloudperch recovery',a,b])
      return {counts,faces,samples,stairs:stairs.size,fail:fail.slice(0,25)}
    }""")
    print(result, flush=True)
    js("mapPanel()")
    assert js("document.querySelector('.atlas-view canvas').width===2160")
    if len(sys.argv) > 1:
        dest = Path(sys.argv[1])
        page.locator('.atlas-view').screenshot(path=dest/'atlas.png')
    page.get_by_role('button', name='Zoom in').tap()
    assert js("parseFloat(document.querySelector('.atlas-field').style.width)>100")
    js("resume()")
    assert not errors, errors
    assert all(n > 4000 for n in result['counts'])
    assert result['stairs'] > 40 and result['faces'] > 300
    assert not result['fail']
    browser.close()
