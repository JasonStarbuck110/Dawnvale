"""Exercise the real pointer handlers with Chromium's emulated touchscreen."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**', lambda r: r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready')
    js = page.evaluate
    js("""()=>{
      begin(1);resume();enemies=[]
      window.pad=()=>{
        const r=stick.getBoundingClientRect()
        return [r.left+r.width/2,r.top+r.height/2,r.width/2]
      }
      window.released=()=>joystick===null&&jx===0&&jy===0&&!stick.firstElementChild.style.transform
      window.blocked=[]
      document.addEventListener('touchmove',e=>{
        if(e.target===stick&&e.cancelable)blocked.push(e.defaultPrevented)
      },{passive:false})
    }""")
    screen = page.context.new_cdp_session(page)
    def touch(kind,*points):
        screen.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':[
            {'x':round(x),'y':round(y),'id':i+1} for i,(x,y) in enumerate(points)]})

    for w,h in [(320,568),(390,844),(568,320),(667,375),(844,390),(768,1024)]:
        page.set_viewport_size({'width':w,'height':h})
        x,y,r = js('pad()')
        # Start outside the artwork, cross the rim and reverse direction.
        touch('Start',(x,y-r-15))
        assert js('jy<-.98&&target===null'), (w,h,'extended hit area')
        touch('Move',(x,y-r-35))
        js("stick.releasePointerCapture(joystick.id)")
        touch('Move',(x+2*r,y))
        assert js('jx>.98&&Math.abs(jy)<.02'),(w,h,'lost capture')
        js("window.dispatchEvent(new Event('resize'))")
        assert js('jx>.98'),(w,h,'browser resize')
        touch('Move',(x,y))
        assert js('joystick!==null&&!jx&&!jy'),(w,h,'neutral')
        touch('Move',(3,y))
        assert js('jx<-.98&&scrollX===0&&scrollY===0'),(w,h,'left edge')
        touch('End')
        assert js('released()'),(w,h,'released')
        assert js("""[hit,pot,...document.querySelectorAll('#hotbar button')].every(b=>{
          const r=b.getBoundingClientRect()
          return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })"""),(w,h,'buttons unobstructed')
    assert js("blocked.length>0&&blocked.every(Boolean)")
    print('Six viewports, extended touch start, drag, capture loss, resize and release passed',flush=True)

    page.set_viewport_size({'width':390,'height':844})
    x,y,r = js('pad()')
    move=(x+r+10,y)
    attack=js('()=>{const r=hit.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')
    touch('Start',move)
    touch('Start',move,attack)
    assert js('finger!==null&&jx>.98'), 'simultaneous attack'
    touch('Move',(x,y-2*r),attack)
    assert js('finger!==null&&jy<-.98'), 'steer while attacking'
    touch('End')
    assert js('finger===null&&released()'), 'release both fingers'
    touch('Start',move)
    page.set_viewport_size({'width':390,'height':804})
    page.wait_for_function('innerHeight===804')
    assert js('jx>.98'), 'viewport height change'
    touch('Cancel')
    assert js('released()'), 'cancel'
    page.set_viewport_size({'width':390,'height':844})
    touch('Start',move)
    js('pause()')
    assert js('released()&&!overlay.hidden'), 'pause'
    touch('End')
    js('resume()')
    touch('Start',move)
    js("window.dispatchEvent(new Event('blur'))")
    assert js('released()'), 'blur'
    touch('End')
    print('Two-finger attack, cancellation, pause and blur passed',flush=True)

    # Suppress the capture notification to reproduce browsers that miss it.
    # Releasing outside the button must still end the attack.
    js("""()=>{
      window.blockCapture=e=>e.stopImmediatePropagation()
      window.addEventListener('lostpointercapture',blockCapture,true)
      window.free=()=>finger===null&&!hit.classList.contains('held')
      window.noRepeat=()=>{
        if(!free())return false
        last=0
        update(performance.now(),0)
        return last===0
      }
      last=0
    }""")
    touch('Start',attack)
    assert js('last>0&&!free()')
    first=js('last')
    page.wait_for_function('t=>last>t',arg=first,timeout=3000)
    touch('Move',(200,350))
    touch('End')
    assert js('noRepeat()'),'off-button release without capture notification'
    touch('Start',attack)
    touch('Cancel')
    assert js('noRepeat()'),'cancel attack'
    js("window.removeEventListener('lostpointercapture',blockCapture,true)")
    # Simulate a mobile browser delivering only touchend. Lifting the
    # attack finger must leave movement intact, and vice versa.
    touch('Start',move)
    touch('Start',move,attack)
    js("""()=>{
      window.endWith=target=>window.dispatchEvent(new TouchEvent('touchend',{
        touches:[new Touch({identifier:8,target})]
      }))
      endWith(hit)
    }""")
    assert js('!free()'),'steering release preserves attack'
    js('endWith(stick)')
    assert js('noRepeat()&&jx>.98'),'attack release preserves movement'
    touch('End')
    # Releasing a different finger should leave a held attack alone.
    touch('Start',attack)
    js("document.dispatchEvent(new PointerEvent('pointerup',{pointerId:9999}))")
    assert js('!free()')
    touch('End')
    assert js('noRepeat()')
    touch('Start',attack)
    js("window.dispatchEvent(new Event('blur'))")
    assert js('noRepeat()')
    touch('End')
    print('Held attack, off-button release, cancellation, unrelated pointer and blur passed',flush=True)

    # A held movement or attack key may repeat after a menu or focus change.
    for key in ('Space','d'):
        page.keyboard.down(key)
        page.keyboard.press('Escape')
        assert js('!overlay.hidden')
        page.keyboard.press('Escape')
        page.keyboard.down(key)
        assert js("!keys[' ']&&!keys.d&&noRepeat()"),'auto-repeat after pause'
        page.keyboard.up(key)
        page.keyboard.down(key)
        assert js("!!(keys[' ']||keys.d)"),'fresh press after pause'
        page.keyboard.up(key)
    for event in ('orientationchange','pagehide'):
        touch('Start',move)
        touch('Start',move,attack)
        assert js('finger!==null&&jx>.98'),event
        js("event=>window.dispatchEvent(new Event(event))",event)
        assert js('noRepeat()&&released()'),event
        touch('End')
    # A second finger casts a skill without stealing steering.
    js('''()=>{
      window.casts=0
      const cast=useHotSlot
      useHotSlot=i=>{casts++;return cast(i)}
    }''')
    touch('Start',move)
    slot=js("()=>{const r=$('hot0').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
    js('abilityReady.dodge=0')
    touch('Start',move,slot)
    screen.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[{'x':round(slot[0]),'y':round(slot[1]),'id':2}]})
    assert js('jx>.98&&joystick!==null'),'steering survives skill release'
    touch('End')
    assert js('released()&&abilityReady.dodge>0&&casts===1'),'dodge cast during movement'
    touch('Start',slot)
    touch('Cancel')
    touch('Start',slot)
    touch('Move',(190,420))
    touch('End')
    assert js('casts===1'),'cancel or release outside slot'
    page.locator('#hot0').tap()
    assert js('casts===2'),'single tap casts once'
    page.locator('#hot0').press('Enter')
    assert js('casts===3'),'keyboard activation'
    print('Key repeat, rotation, page hide and steering during Dodge passed',flush=True)

    js("""()=>{
      p.run=generateRun(dungeons[0]);prepareRoom();resume()
      const e=newFoe(delve.d,0,163,120)
      e.h=e.max=10000
      delve.room.foes=[e]
      Object.assign(p.run,{x:150,y:120})
      window.selectFoe=()=>{
        delve.aim={foe:e,path:[]}
        delve.sleep=false
        last=0;update(performance.now(),0)
        if(!last)throw Error('tap-to-attack should work')
      }
      selectFoe()
    }""")
    page.locator('#hit').tap()
    assert js('!delve.aim&&noRepeat()'),'manual attack takes over from a tapped target'
    js('selectFoe()')
    page.keyboard.press('Space')
    assert js('!delve.aim&&noRepeat()'),'keyboard release ends manual attack'
    js('leaveRun()')

    page.set_viewport_size({'width':1366,'height':768})
    page.mouse.move(*js('()=>{const r=hit.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}'))
    # No implicit capture on mouse. Test a release over the world canvas.
    js('hit.setPointerCapture=undefined')
    page.mouse.down()
    assert js('!free()&&last>0')
    page.mouse.move(200,350)
    page.mouse.up()
    assert js('noRepeat()'),'mouse release'
    js('delete hit.setPointerCapture')
    page.set_viewport_size({'width':390,'height':844})
    print('Dungeon targeting, Space and mouse release passed',flush=True)

    js("""()=>{
      p.run=generateRun(dungeons[0]);prepareRoom();resume()
      delve.room.foes=[];delve.rest=0
      Object.assign(delve.run,{x:286,y:120})
      window.entry=delve.room.exits.E
    }""")
    x,y,r = js('pad()')
    touch('Start',(x,y))
    touch('Move',(x+r*2,y))
    page.wait_for_function('p.run.current===entry&&p.run.x>51',timeout=5000)
    assert js('jx>.98&&joystick!==null'), 'walking through dungeon door'
    touch('End')
    assert js('released()')
    assert not errors,errors
    print('Continuous movement across a dungeon doorway passed')
