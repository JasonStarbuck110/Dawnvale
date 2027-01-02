"""Check movement phases, hotbar invalidation and small phone mixer layouts."""
from pathlib import Path
import shutil, sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    t=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    errors=[]
    t.on('pageerror',lambda e:errors.append(e.stack))
    t.add_init_script('window.requestAnimationFrame=()=>0')
    t.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    t.goto('http://local.test/')
    t.wait_for_function('ready',polling=100,timeout=60000)
    js=t.evaluate
    js("""()=>{
      const check=(v,msg)=>{if(!v)throw Error(msg)}
      begin(0);resume()
      comfort.toggle(4);resume()
      for(const hz of [30,60,75,90,120,144]){
        let paints=0
        for(let i=0;i<hz*10;i++)if(comfort.paint(i*1000/hz))paints++
        check(paints===300,'30 FPS cap at '+hz+' Hz drew '+paints)
      }
      check(comfort.paint(50000)&&!comfort.paint(50001),'no catch-up burst')
      comfort.toggle(4);resume()
      check(comfort.paint(50002)&&comfort.paint(50003),'uncapped')
      draw(performance.now())
      const cues=[],original=sound.fx
      sound.fx=name=>cues.push(name)
      let t=100
      const step=d=>{
        foley.step(p,p.x-d,p.y,t+=100)
        return foley.walkFrame()
      }
      check([5,8,31,31,31,31,0].map(step).join()==='0,1,2,3,0,1,0','stride phases')
      check(cues.length===3&&cues.every(k=>k.startsWith('step')),'foot contacts')
      const before=prints.length
      Object.assign(p,{x:9000,y:9750})
      t+=300;step(16)
      check(prints.length===before+1&&prints.at(-1).kind==='water','water contact')
      step(0)
      check(prints.length===before+1,'blocked feet')
      Object.assign(p,at(towns[0]))
      draw(t)
      check(prints.length===before+1,'teleport')
      draw(t+6000)
      check(!prints.length,'expired prints')
      sound.fx=original

      renderHotbar(t)
      const observer=new MutationObserver(()=>{})
      observer.observe(hud,{subtree:true,attributes:true,childList:true})
      for(let i=0;i<100;i++)renderHotbar(t++)
      check(!observer.takeRecords().length,'idle writes')
      observer.disconnect()
      p.l=4;renderHotbar(t)
      check(p.hotbar.includes('utility'),'level unlock')
      p.path=0;p.skills[0]=1;renderHotbar(t)
      check(p.hotbar.includes('path0'),'path unlock')
      p.hotbar[4]=null;p.barManual[4]=true;p.skills[2]=1;renderHotbar(t)
      check(p.hotbar[4]===null,'explicit empty')
      p.barManual[4]=false;renderHotbar(t)
      check(p.hotbar.includes('path1'),'restore automatic slot')
      activeSelected=2;renderHotbar(t)
      check($('hot2').getAttribute('aria-pressed')==='true','selection')
      abilityReady.dodge=t+4000;abilityReady.potion=t+2500;renderHotbar(t)
      check($('hotcd0').textContent==='4'&&pot.dataset.cooldown==='3','cooldown')
      renderHotbar(t+2000)
      check($('hotcd0').style.getPropertyValue('--cooldown-progress')==='50%','progress')
      renderHotbar(t+4000)
      check($('hotcd0').hidden&&!pot.dataset.cooldown&&!$('hot0').classList.contains('cooling'),'expiry')
      begin(2);resume();renderHotbar(t)
      check(!p.hotbar.includes('path0')&&!p.hotbar.includes('utility'),'different hero')
      changeCamera(true);draw(performance.now())
      sound.open()
    }""")
    t.emulate_media(reduced_motion='reduce')
    t.wait_for_function("comfort.motion.matches&&document.body.classList.contains('still')",polling=50)
    js("document.fonts.ready.then(()=>true)")
    for w,h in [(320,568),(390,844),(568,320),(844,390),(1024,700)]:
        t.set_viewport_size({'width':w,'height':h})
        for readable in (False,True):
            js("v=>document.body.classList.toggle('readable',v)",readable)
            checks=js("""()=>{
              const d=$('mixer'),r=d.getBoundingClientRect(),bad=[]
              if(d.scrollWidth>d.clientWidth||d.scrollHeight>d.clientHeight)bad.push(['scroll',d.scrollWidth,d.scrollHeight,d.clientHeight])
              for(const e of d.querySelectorAll('input,button,select')){
                const a=e.getBoundingClientRect()
                if(a.width<44||a.height<44||a.left<r.left||a.right>r.right||a.top<r.top||a.bottom>r.bottom)
                  bad.push([e.id||e.textContent,a.width,a.height])
              }
              return bad
            }""")
            if len(sys.argv)>1 and (w,readable) in [(320,False),(568,True)]:
                t.screenshot(path=Path(sys.argv[1])/f'mixer-{w}.png')
            assert not checks,(w,h,readable,checks)
    assert not errors,errors
    print('Walk cycle, footfalls, blocked movement, hotbar, cooldowns and ten mixer layouts passed')
    b.close()
