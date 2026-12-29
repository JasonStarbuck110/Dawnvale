"""Verify the native pointer images, click hotspots, menu and persistence."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
dest = Path(sys.argv[1]) if len(sys.argv)>1 else None
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    errors = []
    page = browser.new_page(viewport={'width':1280, 'height':840})
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.set_default_timeout(90000)
    js = page.evaluate

    def boot():
        page.goto('http://local.test/')
        page.wait_for_function('ready')
        js(r"""()=>{
          window.checkCursor=async (selector,kind,size)=>{
            const cursor=getComputedStyle(document.querySelector(selector)).cursor
            const match=cursor.match(/^url\("([^"]+)"\) (\d+) (\d+), (\w+)$/)
            if(!match||match[4]!==kind)throw Error(selector+' cursor '+cursor.slice(-40))
            const img=new Image()
            img.src=match[1]
            await img.decode()
            const canvas=document.createElement('canvas')
            const g=canvas.getContext('2d')
            g.drawImage(img,0,0)
            const x=Number(match[2]),y=Number(match[3])
            if(img.width!==size||img.height!==size||g.getImageData(x,y,1,1).data[3]!==255)
              throw Error('Invalid cursor size or hotspot')
            if(!kind.startsWith('grab')&&(x!==1||y!==1))throw Error('Misaligned point')
            return img.src
          }
        }""")

    def preview(name,selector,x,y):
        if not dest:
            return
        # Headless screenshots omit OS cursors. Stamp the actual computed
        # PNG at its declared hotspot for a preview, only during the test.
        js(r"""async ([selector,x,y])=>{
          const el=document.querySelector(selector)
          const [_,src,u,v]=getComputedStyle(el).cursor.match(/^url\("([^"]+)"\) (\d+) (\d+)/)
          const image=new Image()
          image.id='cursorPreview'
          image.src=src
          await image.decode()
          image.style='position:fixed;z-index:9999;left:'+(x-u)+'px;top:'+(y-v)+'px'
          document.body.append(image)
        }""",[selector,x,y])
        page.screenshot(path=dest/(name+'.png'),clip={'x':x-126,'y':y-75,'width':288,'height':192})
        js("document.querySelector('#cursorPreview').remove()")

    boot()
    normal=js("checkCursor('#cover','default',40)")
    action=js("checkCursor('#titleControls button','pointer',40)")
    assert action!=normal
    js("begin(2);resume();p.q=1;enemies=[];changeCamera(true);draw(performance.now())")
    assert js("checkCursor('#world','default',40)")==normal
    assert js("checkCursor('#status','pointer',40)")==action
    preview('town','#world',690,430)
    for overhead in [True,False]:
        js('top=>changeCamera(top)',overhead)
        js(r"""()=>{
          window.destination=worldPoint(655,485)
          window.addEventListener('pointerdown',()=>{
            if(!target||dist(target,window.destination)>0.1)throw Error('Missed target')
            window.matched=true
          },{once:true})
          window.matched=false
        }""")
        page.mouse.click(655,485)
        assert js('window.matched')
    page.keyboard.press('Escape')
    opts=page.locator('.cursor-options')
    assert opts.is_visible()
    if dest:
        page.locator('#panel').screenshot(path=dest/'options.png')
    opts.get_by_text('Large',exact=True).click()
    assert js("checkCursor('#world','default',60)")!=normal
    assert js("checkCursor('#status','pointer',60)")!=action
    assert js("localStorage.getItem('dawnvale.cursor')==='Large'")
    boot()
    assert js("checkCursor('#world','default',60)")!=normal
    page.get_by_role('button',name='Continue',exact=True).click()
    js("changeCamera(true);p.x=16460;p.y=2760;draw(performance.now())")
    preview('snow','#world',718,386)
    page.keyboard.press('m')
    assert js("checkCursor('.atlas-view','grab',60)")
    assert js("checkCursor('.atlas-pin','pointer',60)")
    view=page.locator('.atlas-view').bounding_box()
    page.mouse.move(view['x']+8,view['y']+14)
    page.mouse.down()
    assert js("checkCursor('.atlas-view','grabbing',60)")
    page.mouse.up()
    js("resume();p.run=generateRun(dungeons[0]);prepareRoom();draw(performance.now())")
    assert js('!!delve')
    assert js("checkCursor('#world','default',60)")
    preview('sewer','#world',682,435)
    js('pause()')
    assert opts.locator('[aria-pressed=true]').inner_text()=='Large'
    opts.get_by_text('System',exact=True).click()
    assert js("getComputedStyle(canvas).cursor==='auto'&&getComputedStyle($('status')).cursor==='pointer'")
    opts.get_by_text('Normal',exact=True).click()
    assert js("checkCursor('#world','default',40)")==normal
    assert not errors,errors
    print('Native cursor images, hotspots, both cameras, menu, size persistence, map drag and dungeon passed.')
    browser.close()
