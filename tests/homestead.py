"""Exercise optional systems from a completed fixture and a fresh hero in an isolated origin."""
from pathlib import Path
import shutil,sys,base64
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
    js("""file=>{
      window.ok=(value,msg)=>{if(!value)throw Error(msg)}
      localStorage.setItem(mainSlot,file);title();saveBook.open()
      ok(panel.textContent.includes('New Game Plus'),'cycle missing')
      saveBook.plus(0);title()
      ok(!readSave(trailSlot),'cycle cancel')
      saveBook.plus(0);saveBook.confirm()
      ok(p.cycle===1&&p.q===0&&p.l===1&&p.i===0&&key===trailSlot&&localStorage.getItem(mainSlot)===file,'cycle start')
      const hp=newFoe(dungeons[0],3,0,0).h
      ok(enemies.length&&enemies.every(e=>Number.isFinite(e.max)),'cycle foe')
      title();saveBook.open();ok(!panel.querySelector('[onclick*=plus]'),'occupied slot')
      loadHero(0)
      ok(p.q===5&&newFoe(dungeons[0],3,0,0).h<hp,'cycle reset')
      for(let i=0;i<6;i++){
        tutorialStart();p.guide.step=i;tutorialTick()
        ok(!$('lesson').hidden,'lesson '+i)
        $('lesson').querySelectorAll('button')[i===5?0:1].click()
        ok(!p.guide,'skip '+i)
      }
      let found=false
      for(let x=2300;x<6500&&!found;x+=39)for(let y=10000;y<13700&&!found;y+=39){
        p.x=x;p.y=y
        if(!passages.locked(p)&&homestead.canFish()&&dist(freePosition(p),p)<1&&interaction()?.[0]==='Fish')found=true
      }
      ok(found,'no bank')
      interact()
    }""",(root/'docs/story/saves/home.json').read_text())
    t.wait_for_function("document.getElementById('float')?.dataset.bite",polling=80,timeout=4500)
    t.get_by_text('Reel in',exact=True).tap()
    print('Cycle, tutorial and fishing passed',flush=True)
    js("""()=>{
      ok(p.homestead.fish===1,'fish')
      p.side.fill(3);p.l=72;p.clears.fill(1);relief.sync();passages.load()
      window.visit=i=>{Object.assign(p,outposts[i]);p.y+=50;campPanel(i);homestead.work(i)}
      for(const i of [0,4,8,12]){
        visit(i)
        ok(panel.textContent.includes('Gather herbs'),'workshop '+i)
        for(let j=0;j<3;j++){
          p.calendar.seconds+=95
          const n=p.homestead.wood
          homestead.work(i,'gather');homestead.work(i,'gather')
          ok(p.homestead.wood===n+2,'regrowth')
        }
        homestead.work(i,'build')
        ok(homestead.settled(i)&&homestead.name(i)!==outposts[i].name,'village '+i)
        resume();draw(1100)
      }
      const n=p.pots;homestead.work(12,'cook');homestead.work(12,'brew');ok(p.pots===n+2,'kitchen')
      p.homestead.wood=24
      const door=doors.find(d=>d.i===0&&d.kind==='cottage'&&d.y>=towns[0][1]-300)
      ok(door,'no ground floor')
      enterRoom(door)
      for(let i=0;i<3;i++)homestead.home(i)
      ok(p.homestead.decor.length===3,'furniture')
      resume();draw(1200);leaveRoom()
      title();loadHero(0);ok(p?.homestead?.homes.length===4,'settlement reload')
    }""")
    print('Four settlements, gathering, workshop, cooking, brews, home and reload passed',flush=True)
    for dungeon in [3,19]:
        js("""id=>{
          Object.assign(p,gateStep(dungeons[id]));discoverTick();gatePanel(id)
          ok(panel.textContent.includes('Enter Echo'),'gate '+id+' '+panel.textContent.slice(0,100))
          homestead.echo(id)
          ok(delve?.run.echo&&delve.d.chests===2&&delve.d.sigils===2,'echo')
          const {run}=delve
          const reach=new Set([run.current])
          for(const i of reach)for(const next of Object.values(run.rooms[i].exits)){
            if(run.rooms[next].tag!=='B')reach.add(next)
          }
          ok(reach.size===run.rooms.length-1,'unreachable vault')
          for(const r of run.rooms){
            const nav=navigationFor(roomBoxes(r),24,48,296,202)
            const points=roomDirections(r).map(dir=>doorSpots[dir])
            if(r.tag==='T')points.push(centerSpot)
            if(r.tag==='A')points.push(...braziers)
            for(const a of points)for(const z of points){
              const pos={...a}
              for(const pt of nav.walkRoute(a,z))nav.walkStep(pos,pt.x-pos.x,pt.y-pos.y)
              ok(dist(pos,z)<.2,'wall '+r.index+' '+r.layout)
            }
          }
          run.current=run.rooms.findIndex(r=>r.tag==='H')
          prepareRoom();run.keys=2
          ok(passageLock('N').includes('vault'),'locked')
          for(const r of run.rooms.filter(r=>r.tag==='T')){
            run.current=r.index;Object.assign(run,centerSpot);prepareRoom();useRun();resume()
          }
          ok(run.found===2,'vaults')
          run.current=run.rooms.findIndex(r=>r.tag==='B');prepareRoom()
          save();title();loadHero(0)
          ok(delve?.run.echo&&delve.run.found===2,'challenge reload')
          const e=delve.room.foes[0]
          ok(e.level===70,'advertised level')
          pause();ok(panel.textContent.includes('Weak to'),'combat notes');resume()
          for(let i=0;i<4;i++){e.timer=0;runFoes(.01,1000+i*30)}
          ok(e.turn===4&&delve.events.length>3,'patterns')
          e.h=0;defeatFoe(e)
          ok(p.homestead.medals.includes(id),'trophy')
          leaveRun();visit(0)
          const j=Number(id===19),base=stats()
          homestead.work(0,'forge',j);homestead.work(0,'wear',j)
          ok(p.homestead.wear===j&&stats()[j?0:1]>base[j?0:1],'forge')
          homestead.work(0,'wear',-1)
          ok(String(stats())===String(base),'remove')
          resume();save();title();loadHero(0);ok(p.homestead.forged.includes(j),'persist')
        }""",dungeon)
        print('Echo',dungeon,'vault locks, routes, boss patterns, trophy and set passed',flush=True)
    assert not errors,errors
    b.close()
