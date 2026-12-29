"""Verify physical slopes, projection, quest barriers and touch on the built world."""
from pathlib import Path
import shutil, sys
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':960,'height':735},has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready')
    js=page.evaluate
    print(js("""()=>{
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
      begin(0);p.passage=7;passages.load();resume();enemies=[]
      let count=0
      for(const s of relief.landforms){
        for(let x=s.l+7;x<s.r;x+=37)for(let y=s.t;y<s.b;y+=23){
          const v=projectedY(x,y)
          check(Math.abs(relief.inverse(x,v)-y)<.01,'height projection '+[s.name,x,y])
          count++
        }
      }
      for(const o of relief.steps){
        const a={x:o.x,y:o.y-95},b={x:o.x,y:o.y+95}
        check(relief.z(a.x,a.y)-relief.z(b.x,b.y)>45,'flat stair '+JSON.stringify(o))
        walkStep(a,0,190)
        check(dist(a,b)<.01,'step blocked '+JSON.stringify(o))
        walkStep(a,0,-190)
        check(a.y===o.y-95,'return blocked '+JSON.stringify(o))
      }
      for(const trail of relief.shorePaths){
        const o=at(trail[0])
        for(const xy of trail.slice(1)){
          const end=at(xy)
          for(let k=0;k<=12;k++)check(!overWater(o.x+(end.x-o.x)*k/12,o.y+(end.y-o.y)*k/12),'wet approach '+xy)
          walkStep(o,end.x-o.x,end.y-o.y)
          check(dist(o,end)<.01,'shore path obstructed '+xy)
        }
      }
      for(const o of relief.lakes){
        const a={x:o.x,y:o.y-o.h-35}
        for(let j=0;j<o.h+70;j+=10){
          walkStep(a,0,10)
          check(surface(a)==='land','wet pier '+o.name)
        }
        check(a.y>=o.y+35,'blocked pier '+o.name)
        check(overWater(o.x,o.y+o.h*.64),'missing lake '+o.name)
      }
      const a={x:5740,y:10650},b={x:5740,y:10840}
      check(!playerAttackClear(a,b),'shot through a cliff')
      const traveler={...a}
      walkStep(traveler,0,190)
      check(traveler.y<10770,'walked over lip')
      const path=walkRoute(a,b)
      while(path.advance)path.advance()
      check(path.length>1,'expected detour')
      for(const pt of path)walkStep(a,pt.x-a.x,pt.y-a.y)
      check(dist(a,b)<.01,'unreachable via steps')
      return {samples:count,stairs:relief.steps.length,lakes:relief.lakes.length,detour:path.length}
    }"""),flush=True)
    for i in range(4):
        js("""i=>{
          const {d}=relief.barriers[i]
          Object.assign(p,{x:d.x,y:d.y+160});enemies=[]
          discoverTick();startRun(d.id)
          check(!delve&&relief.locked(d.id),'premature entry')
          interact()
        }""",i)
        page.get_by_role('button',name='Track errand').tap()
        js("""i=>{
          const n=npcAt(i+4)
          check(goal()===n,'wrong guide')
          Object.assign(p,{x:n.x,y:n.y+50});interact()
        }""",i)
        page.get_by_role('button',name='Accept errand').tap()
        js("""i=>{
          const {d,block}=relief.barriers[i],n=npcAt(i+4)
          Object.assign(p,at(errands[i]));interact()
          check(relief.locked(d.id)&&townBlocks.includes(block),'opened before turn-in')
          Object.assign(p,{x:n.x,y:n.y+50});interact();resume()
          check(!relief.locked(d.id)&&!townBlocks.includes(block),'blocked after turn-in')
          Object.assign(p,{x:d.x,y:d.y+160});walkStep(p,0,-114)
          check(nearestGate()===d,'door blocked '+d.name)
          startRun(d.id);check(delve?.d.id===d.id,'entry failed');leaveRun()
          save();title();start(readSave());resume()
          check(!townBlocks.includes(block),'relocked after reload')
        }""",i)
    print('All four errand gates, actual entry and reload passed',flush=True)
    js("""()=>{
      p.side.fill(0)
      save();title();start(readSave());resume()
      check(relief.barriers.every(({block})=>!townBlocks.includes(block)),'existing visits lost')
      begin(0);resume();enemies=[]
      check(relief.barriers.every(({block})=>townBlocks.includes(block)),'new game inherited open gates')
    }""")
    for top,w,h in [(True,390,844),(False,960,735)]:
        page.set_viewport_size({'width':w,'height':h})
        xy=js("""top=>{
          changeCamera(top)
          Object.assign(p,{x:5960,y:top?10650:10836});draw(performance.now())
          const o={x:5960,y:top?10836:10650}
          anchor(o)
          const pt=ctx.getTransform().transformPoint(o)
          const xy=[pt.x*innerWidth/canvas.width,pt.y*innerHeight/canvas.height]
          check(document.elementFromPoint(...xy)===canvas,'UI covers stair '+xy)
          check(dist(worldPoint(...xy),o)<7,'projection on stair')
          return xy
        }""",top)
        page.touchscreen.tap(*xy)
        page.wait_for_function('!target && Math.hypot(p.x-5960,p.y-(overhead?10836:10650))<7',timeout=6000)
        print('Tap crossed Briar Ridge stairs',w,h,flush=True)
    if len(sys.argv)>1:
        dest=Path(sys.argv[1])
        for name,x,y in [('ridge',5770,10650),('lake',5640,11258),('snow',16950,2760),('scenic',5760,10650)]:
            js("""([x,y,top])=>{
              begin(0);changeCamera(top);p.q=1
              Object.assign(p,{x,y});draw(performance.now())
            }""",[x,y,name!='scenic'])
            page.screenshot(path=dest/(name+'.png'))
    assert not errors,errors
    browser.close()
