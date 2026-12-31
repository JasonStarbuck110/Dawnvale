"""Save paired snapshots of returning neighborhoods and exercise scenic and overhead touch."""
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
    import base64,sys
    def pictures():
        return js("""()=>{
          begin(2);resume();changeCamera(true)
          p.passage=7;p.q=5;p.side.fill(3);p.clears.fill(1);passages.load();enemies=[]
          const points=[
            [0,-3,-1,60],[4,-8.48,3.35,373],[5,5,.6,60],[1,-4.6,6.45,60],
            [2,6,2.58,60],[6,.04,12.85,480],[7,22.32,15.5,370],[3,2,2,60]]
          const sheets=[]
          for(let n=0;n<2;n++){
            const sheet=document.createElement('canvas')
            sheet.width=976;sheet.height=4*280
            const g=sheet.getContext('2d')
            g.imageSmoothingEnabled=false
            g.fillStyle='#19182d';g.fillRect(0,0,976,1120)
            for(const [row,[i,u,v,sec]] of points.slice(n*4,n*4+4).entries()){
              p.calendar.seconds=sec
              const x=towns[i][0]+u*lot,y=towns[i][1]+v*lot
              const focus={4:[-6.05,4.36],6:[0,13.8],7:[18.7,16.1],5:[2.4,.46],1:[-1.12,6.93]}
              const [a,b]=focus[i]||[u-2.83,v+1.66]
              Object.assign(p,freePosition({x:towns[i][0]+a*lot,y:towns[i][1]+b*lot}))
              for(let k=0;k<2;k++){
                p.townStories=k?{0:3,4:4,5:4,1:4,2:5,6:4,7:4,3:5}:{}
                draw(2250);anchor({x,y})
                const pt=ctx.getTransform().transformPoint({x,y})
                const a=8+484*k,b=30+280*row
                const scale=i===4?pixelScale*1.4:pixelScale
                g.drawImage(canvas,Math.round(pt.x-238*scale),Math.round(pt.y-144*scale),
                  Math.round(476*scale),Math.round(242*scale),a,b,476,242)
                g.fillStyle=k?'#ffe39c':'#f2f2ff';g.font='17px Dawnfont'
                g.fillText(towns[i][2]+(k?'   /   Return visit':'   /   Before'),a+5,b-9)
              }
            }
            sheets.push(sheet.toDataURL())
          }
          return sheets
        }""")
    if len(sys.argv)>1:
        for i,uri in enumerate(pictures()):
            (Path(sys.argv[1])/f'towns-{i+1}.png').write_bytes(base64.b64decode(uri.split(',')[1]))
    for w,h,overhead in [(390,844,True),(844,390,False)]:
        page.set_viewport_size(dict(width=w,height=h))
        xy=js("""overhead=>{
          begin(2);p.passage=7;p.q=5;p.visited=passages.order.slice(0,7)
          p.townStories={0:1};passages.load();enemies=[]
          Object.assign(p,{x:4450,y:13795})
          changeCamera(overhead)
          const o={x:4370,y:13759}
          draw(1000);anchor(o)
          const pt=ctx.getTransform().transformPoint({x:o.x,y:o.y-42})
          return [pt.x*innerWidth/canvas.width,pt.y*innerHeight/canvas.height]
        }""",overhead)
        page.touchscreen.tap(*xy)
        js("""()=>{for(let n=0;target&&n<80;n++)update(performance.now(),.04)}""")
        assert js('readSave().townStories[0]===2'),xy
        js('neighborhood.book()')
        assert js('panel.scrollWidth<=panel.clientWidth+1'),w
        page.locator('[data-errand="0"]').tap(timeout=4000)
        assert js("panel.textContent.includes('Report back to Kit')")
    assert not errors,errors
    print('Touch and journal layout passed')
    browser.close()
