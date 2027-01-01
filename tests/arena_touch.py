"""Fight bosses via browser touch events at a portrait viewport. No keyboard or direct combat calls."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready',polling=100,timeout=60000)
    js = page.evaluate
    js('document.fonts.ready')
    js("""()=>{
      window.time=1e5
      performance.now=()=>window.time
      sound.fx=()=>{}
      window.setupFight=(id,cls)=>{
        const d=dungeons[id]
        window.time+=1e5
        later.clear();FX.clear();resetTouch()
        begin(cls);resume()
        Object.assign(p,{q:4,southRoad:true,shrineFlame:true,side:[3,3,3,3]})
        passages.load();relief.sync()
        while(p.l<d.level)reward(xpGoal())
        while(p.pts){p.s[p.pts%3===1?2:0]++;p.pts--}
        if(p.l>=2){choosePath(0);resume()}
        for(let more=true;more;){
          more=false
          for(const i of [3,2,0,1])while(canLearn(i)){learn(i);resume();more=true}
        }
        if(p.l>=5){
          p.gear=[1,1]
          for(const owned of p.bag.owned)owned.push(1)
          applyGear()
        }
        p.neutralBasic=true
        Math.random=randomStream(77)
        Object.assign(p,gateStep(d))
        discoverTick();startRun(id)
        if(!delve||delve.d.id!==id)throw Error('locked '+id)
        clearDelve()
        const run=p.run,room=run.rooms.find(r=>r.kind==='boss')
        run.current=room.index
        Object.assign(run,doorSpots[Object.keys(room.exits)[0]])
        prepareRoom();p.hp=stats()[1];p.pots=3
        draw(window.time)
        window.time+=1500
        draw(window.time)
        const label=hit.querySelector('.caption')
        const pill=pot.querySelector('.caption').getBoundingClientRect()
        const box=label.getBoundingClientRect()
        if(box.left<pill.right||box.left+label.scrollWidth>innerWidth)throw Error('overlapping labels '+label.textContent)
      }
      window.screenPoint=o=>{
        const {w,h,ox,oy}=delveView()
        return [(ox+o.x)*innerWidth/w,(oy+o.y)*innerHeight/h]
      }
      window.decision=()=>{
        const s=delve,hero=s.run,b=s.room.foes[0],q=s.signature
        if(!overlay.hidden)throw Error('unexpected menu '+panel.innerText.slice(0,90))
        const taps=[]
        const tap=button=>{
          const r=button.getBoundingClientRect()
          if(!r.width)throw Error('hidden button '+button.id)
          taps.push([r.x+r.width/2,r.y+r.height/2])
        }
        if(p.pots&&p.hp<=stats()[1]-potionHeal()&&canHeal())tap(pot)
        const zones=q?.waves[q.part]||(s.lockOn?.aimed?[s.lockOn.aimed]:[])
        const target=q?.seal||q?.facet||(q?.refuge&&q.part?q.refuge:null)
        const incoming=s.events.some(v=>v.type==='shot'&&v.t>0&&dist(hero,v)<48)
        const danger=zones.some(z=>dangerZones.contains(z,hero))
        if((incoming||danger)&&time>=(abilityReady.dodge||0))tap($('hot0'))
        if(target&&dist(hero,target)>9)taps.push(screenPoint(target))
        else if(danger||dungeonTraits.danger(s,hero,.48)){
          const safe=trials.escape(s,zones,1)
          if(safe)taps.push(screenPoint(safe))
        }else if(!s.aim?.foe&&!s.aim?.path.length){
          taps.push(screenPoint({x:b.x,y:b.y-13}))
        }
        if(dist(hero,b)<runRange()+16&&!incoming){
          for(let i=1;i<5;i++){
            const key=p.hotbar[i]
            if(key&&time>=(abilityReady[key]||0)&&abilityList()[key]?.open)tap($('hot'+i))
          }
        }
        return taps
      }
      window.stepFight=()=>{
        for(let j=0;j<8&&!downed&&!delve.victory;j++){
          window.time+=40;update(time,.04)
        }
        draw(time)
        return [!!delve.victory,!!downed,p.hp,delve.room.foes[0].h,delve.run.done]
      }
    }""")
    for width,height in [(320,568),(390,844),(844,390),(1280,720)]:
        page.set_viewport_size({'width':width,'height':height})
        js("""()=>{
          for(let cls=0;cls<3;cls++){
            setupFight(2,cls)
            for(let path=-1;path<3;path++)for(let tier=1;tier<=3;tier++){
              p.path=path
              p.skills=[1,1,tier>1?1:0,tier>2?1:0]
              syncAttack()
              const label=hit.querySelector('.caption'),a=label.getBoundingClientRect()
              const pill=pot.querySelector('.caption').getBoundingClientRect()
              if(a.width&&(a.left<pill.right||a.left+label.scrollWidth>innerWidth||a.bottom>innerHeight))
                throw Error('caption at '+innerWidth+' '+label.textContent+' '+[a.left,pill.right,a.left+label.scrollWidth,a.bottom])
            }
          }
        }""")
    print('Attack labels passed across twelve class and viewport combinations')
    page.set_viewport_size({'width':390,'height':844})
    if '--screens' in sys.argv:
        for i,name in [(9,'bell'),(14,'shade'),(10,'petals'),(15,'stars'),(8,'prism'),(12,'axe'),(18,'silk')]:
            js("""i=>{
              setupFight(i,2)
              const s=delve,e=s.room.foes[0]
              Object.assign(s.run,{x:142,y:161});e.turn=1
              trials.cast(s,e,1)
              if(i===9||i===14)trials.tick(s,1.1,time)
              trials.tick(s,.51,time);draw(time)
            }""",i)
            page.screenshot(path=root/'docs'/'arena'/(name+'.png'))
    failures=[]
    for site in ([] if '--labels' in sys.argv else range(20) if '--all' in sys.argv else [0,2,3,19]):
        for cls in range(3):
            js('([i,c])=>setupFight(i,c)',[site,cls])
            n=0
            for turn in range(188):
                for x,y in js('decision()'):
                    page.touchscreen.tap(x,y)
                    n+=1
                win,dead,hp,left,done=js('stepFight()')
                if win or dead:
                    break
            print(site,cls,n,'win' if win and done else 'loss',hp,left,flush=True)
            if not (win and done):
                failures.append((site,cls))
            if dead:
                js('()=>{downed=null;resetTouch()}')
    assert not errors,errors[:2]
    assert not failures,failures
    browser.close()
