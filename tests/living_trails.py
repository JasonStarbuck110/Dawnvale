"""Check field notes, everyday conversations and eight dry walking routes in the packaged game."""
import base64, sys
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
    page.on('console',lambda msg:print(msg.text[:200],flush=True) if msg.type=='log' else None)
    page.set_default_timeout(120000)
    js("""()=>{
      window.check=(ok,text)=>{if(!ok)throw Error(text)}
      window.fresh=overhead=>{
        begin(2);resume();changeCamera(overhead)
        p.passage=7;p.q=4;p.side.fill(3);p.visited=passages.order.slice(0,7)
        passages.load();enemies=[]
      }
      window.marks=i=>{
        const a=[];townStories.collect(a,()=>true)
        return a.filter(o=>o.storyArt==='trail'&&o.i===i)
      }
      fresh(true)
    }""")
    if len(sys.argv)>1:
        picture=js("""()=>{
          const sheet=document.createElement('canvas'),g=sheet.getContext('2d')
          sheet.width=824;sheet.height=872
          g.imageSmoothingEnabled=false
          g.fillStyle='#19182d';g.fillRect(0,0,824,872)
          p.calendar.seconds=60
          passages.order.forEach((i,k)=>{
            const o=marks(i)[0]
            Object.assign(p,freePosition({x:o.x+60,y:o.y+85}))
            draw(2250);anchor(o)
            const pt=ctx.getTransform().transformPoint(o),s=pixelScale
            const x=8+408*(k%2),y=28+216*Math.floor(k/2)
            g.drawImage(canvas,Math.round(pt.x-200*s),Math.round(pt.y-106*s),
              Math.round(400*s),Math.round(180*s),x,y,400,180)
            g.fillStyle='#ffe39c';g.font='16px Dawnfont'
            g.fillText(towns[i][2],x+5,y-8)
          })
          return sheet.toDataURL()
        }""")
        (Path(sys.argv[1])/'clues.png').write_bytes(base64.b64decode(picture.split(',')[1]))
    print(js("""()=>{
      fresh(true)
      for(const [i,n,day,night] of [[0,2,'hare','fox'],[5,7,'deer','fox'],[1,1,'finch','owl'],
                                      [4,6,'fish','fish'],[2,5,'finch','moth']]){
        const mark=marks(i)[n]
        for(const [seconds,kind] of [[60,day],[480,night]]){
          Object.assign(p,{x:mark.x,y:mark.y})
          p.calendar.seconds=seconds
          wildlife.reset()
          let prev
          for(let k=0;k<35;k++){
            wildlife.update(.04)
            const actors=[]
            wildlife.collect(actors,()=>true)
            const o=actors.find(a=>a.wild===kind&&dist(a,mark)<260)
            check(o,'missing '+kind+' at '+[i,n,k])
            if(['hare','fox','deer'].includes(kind)){
              check(dist(o,freePosition(o))<1&&surface(o)==='land'&&(!prev||clearLine(prev,o)),'blocked '+[kind,o.x,o.y])
            }
            prev=o
          }
          draw(2300)
          check(p.calendar.sightings[kind],'off camera '+kind)
        }
      }
      return 'All seven wildlife sightings on the trails passed'
    }"""))
    for w,h,overhead in [(390,844,True),(844,390,False)]:
        page.set_viewport_size(dict(width=w,height=h))
        js('fresh('+str(overhead).lower()+')')
        for i in range(8):
            xy=js("""i=>{
              const o=marks(i)[0]
              target=null;resetTravel()
              Object.assign(p,freePosition({x:o.x-88,y:o.y+32}))
              draw(1000);anchor(o)
              const pt=ctx.getTransform().transformPoint({x:o.x,y:o.y-16})
              return [pt.x*innerWidth/canvas.width,pt.y*innerHeight/canvas.height]
            }""",i)
            page.touchscreen.tap(*xy)
            result=js("""i=>{
              for(let k=0;target&&k<120;k++)update(performance.now()+k*40,.04)
              const result=[!overlay.hidden&&!!$('openNotes'),!!(p.calendar.trails&(1<<i)),panel.querySelector('h1')?.textContent,interaction()?.[0]]
              resume()
              return result
            }""",i)
            assert result[:2]==[True,True], (w,i,result)
    page.set_viewport_size(dict(width=960,height=735))
    print(js("""()=>{
      begin(2);resume()
      check(!p.calendar.trails&&!marks(4).length&&marks(0).length,'new hero and road locks')
      const legacy=readSave()
      delete legacy.calendar.trails
      legacy.loot=[0]
      start(saveBook.parse(JSON.stringify(legacy)));resume()
      check(marks(0).length===1&&!townStories.clue(0),'previously opened chest')
      townStories.notes()
      check(panel.querySelectorAll('article').length===1&&panel.textContent.includes('Kit'),'old notes')
      resume();fresh(true)
      const ids=[0,1,30,15,20,9,11,29],people=['Kit','May','Lark','Mara','Bram','Perrin','Mina','Vela']
      const state=()=>JSON.stringify([p.l,p.xp,p.gold,p.passage,p.q,p.side,p.route,p.seek,p.track,p.loot,p.townStories])
      let count=0
      const walk=o=>{
        headFor({x:o.x,y:o.y})
        for(let n=0;target&&n<500;n++){
          update(performance.now()+n*40,.04)
          check(surface(p)==='land','wet '+[o.x,o.y])
        }
        check(!target&&dist(p,o)<1,'stuck '+[o.x,o.y])
      }
      for(const i of passages.order){
        target=null;resetTravel()
        Object.assign(p,freePosition({x:towns[i][0],y:towns[i][1]+108}))
        const id=ids[i],trail=marks(i),person=neighbors.find(o=>o.name===people[i])
        check(trail.length>=3&&townStories.clue(i),'missing trail '+i)
        if(i!==3)check(person&&townStories.account(person)===townStories.clue(i),'tip '+i)
        for(const o of trail){
          walk(o)
          check(interaction()?.[1]===o,'priority '+[i,o.n,interaction()?.[0]])
          const before=state()
          draw(2250);anchor(o)
          const v=ctx.getTransform().transformPoint({x:o.x,y:o.y-14})
          canvas.onpointerdown({clientX:v.x*innerWidth/canvas.width,clientY:v.y*innerHeight/canvas.height})
          check(!overlay.hidden&&$('openNotes'),'pointer priority '+[i,o.n])
          resume()
          interact()
          check(!overlay.hidden&&$('openNotes')&&panel.querySelector('img.trail-sketch'),'study '+i)
          if(!o.n){
            $('openNotes').click()
            check(panel.querySelectorAll('article').length===passages.order.indexOf(i)+1,'notes '+i)
          }
          resume()
          check(state()===before,'changed quests or rewards '+i)
          count++
        }
        walk(at(treasures[id]))
        interact()
        if(id>=25){
          check(inside?.cave.loot===id,'wrong cave '+i)
          // The combat and lamp puzzles have their own checks.
          Object.assign(inside,{lit:[true,true],bats:[],x:96,y:52})
          openCaveChest();clearRoom();resume()
        }
        check(p.loot.includes(id)&&!townStories.clue(i)&&marks(i).length===1,'retirement '+i)
        if(person){
          Object.assign(p,{x:person.x,y:person.y})
          neighborhood.chat(person)
          check($('localTip')?.textContent==='About your find','return visit '+i)
          $('localTip').click()
          check(panel.textContent.includes(townStories.account(person)),'missing reply '+i)
          resume()
        }
        console.log(towns[i][2]+' · '+trail.length+' marks, treasure '+id)
      }
      save()
      const hero=readSave()
      check(hero.calendar.trails===255,'save')
      start(saveBook.parse(JSON.stringify(hero)));resume()
      almanac.open();$('trailNotes').click()
      check(panel.querySelectorAll('article').length===8&&!panel.textContent.includes('Mara'),'reloaded notes')
      resume();p.townStories={3:5};p.q=5;townStories.notes()
      check(people.every(name=>panel.textContent.includes('— '+name)),'memories')
      hero.calendar.trails=256
      let rejected=false
      try{saveBook.parse(JSON.stringify(hero))}catch{rejected=true}
      check(rejected,'invalid trail flags')
      return count+' clues, eight finds and reload passed'
    }"""))
    page.set_viewport_size(dict(width=390,height=844))
    js('townStories.notes()')
    assert js('panel.scrollWidth<=panel.clientWidth+1')
    if len(sys.argv)>1:
        page.screenshot(path=Path(sys.argv[1])/'notes.png')
    assert not errors,errors
    browser.close()
