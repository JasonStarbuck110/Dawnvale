"""Check river rendering boundaries, travel modes and dry approaches."""
from pathlib import Path
import base64
import shutil
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1056, 'height': 792}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**', lambda r: r.fulfill(path=root/'Dawnvale.html', content_type='text/html'))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.goto('http://local.test/')
    page.wait_for_function('ready', polling=100, timeout=90000)
    js = page.evaluate
    print(js("""()=>{
      begin(0);p.passage=7;passages.load();resume();changeCamera(true);p.q=1;enemies=[];p.voyage=null
      const check=(ok,msg)=>{if(!ok)throw Error(msg)}
      const {bank,reaches,islands}=waterways,all={links:reaches,bars:islands}
      let samples=0,road=0
      const water=[0,0,0],depths=new Set()
      for(const {id,x,y,radius} of reaches){
        if(id>=3)continue
        if(overWater(x,y))water[id]++
        // Compare chunk lookup with the entire river network at the nearest seam.
        const seam=Math.round(x/CHUNK)*CHUNK
        for(const a of [seam-1,seam,seam+1,x+radius,x-radius]){
          const d=bank(a,y,all)
          if(d>32)continue
          check(Math.abs(d-bank(a,y))<.001,'River seam '+[a,y])
          samples++
        }
      }
      check(samples>500&&water.every(n=>n>100),'Missing river')
      for(const [x,y] of islands)check(!overWater(x,y),'Submerged island '+[x,y])
      for(const [x,y] of crossings){
        for(let i=-164;i<=164;i+=4)check(!overWater(x+i,y),'Wet bridge '+[x+i,y])
        for(const dy of [-85,85])check(overWater(x,y+dy),'Dry channel '+[x,y+dy])
      }
      for(const {x,y,dx,dy} of [...trailSegments,...segments(gateTrails)]){
        const n=Math.ceil(Math.hypot(dx,dy)/7)
        for(let j=0;j<=n;j++){
          const a=x+dx*j/n,b=y+dy*j/n
          check(!overWater(a,b),'Flooded road '+[a,b])
          road++
        }
      }
      const sites=[...outposts,...traders,...expeditionBosses].map(o=>[o.x,o.y])
      for(const [x,y] of [...ruins,...treasures,...errands,...sites])
        check(!overWater(x,y),'Flooded destination '+[x,y])
      for(const [x,y,w,h] of docks){
        for(let a=0;a<w;a+=4)for(let b=0;b<h;b+=4)
          check(!overWater(x+a*tileUnit,y+b*tileUnit),'Wet pier '+[x,y])
      }
      check(overWater(4130,11490)&&surface(gateStep(dungeons[0]))==='land','Sewer outfall')
      for(let x=9000;x<=9190;x+=3){
        const y=9750,d=bank(x,y),mode=surface({x,y})
        check(mode===(d>=0?'land':d>-33?'wade':'swim'),'Water depth '+[x,y])
        depths.add(mode)
      }
      check(depths.size===3,'Missing shallows')
      p.voyage={boat:true,remaining:4}
      check(surface({x:9000,y:9750})==='boat','Boat travel')
      p.voyage=null
      return {samples,water,road,bridges:crossings.length,piers:docks.length,islands:islands.length}
    }"""))
    if len(sys.argv)>1:
        out = Path(sys.argv[1])
        out.mkdir(exist_ok=True, parents=True)
        for name,x,y in [('outfall',4500,11264),('blackwake',22440,17850),('bend',3210,11864),
                         ('isle',8580,8180),('east',21122,3370),('bridge',9000,9510)]:
            data = js("""([x,y])=>{
                p.found=Array(20).fill(1);Object.assign(p,{x,y})
                p.voyage=overWater(x,y)?{boat:true,remaining:4}:null
                draw(1200);return canvas.toDataURL()
            }""",[x,y])
            (out/(name+'.png')).write_bytes(base64.b64decode(data.split(',')[1]))
    assert not errors, errors
    browser.close()
