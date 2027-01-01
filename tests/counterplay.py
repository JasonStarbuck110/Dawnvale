"""Exercise boss counters, warnings, save boundaries and single payouts."""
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
    t.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    js("""()=>{
      begin(0);resume()
      window.payout=()=>JSON.stringify(p)
      window.ok=(value,msg)=>{if(!value)throw Error(msg)}
      window.arena=i=>{
        clearDelve()
        p.run=generateRun(dungeons[i])
        p.run.current=p.run.rooms.findIndex(r=>r.tag==='B')
        Object.assign(p.run,{x:160,y:157})
        prepareRoom()
        const s=delve,e=s.room.foes.find(v=>v.role===3)
        s.sleep=false;s.shield=10
        e.turn=1
        return {s,e}
      }
      window.advance=(s,dt)=>{trials.tick(s,dt,performance.now());s.clock+=dt}
      window.startCast=(s,e)=>ok(trials.cast(s,e,1),'start '+s.d.id)
    }""")
    # Native browser touch events on the game canvas, with the simulation
    # stepped between taps so that the checks do not depend on machine speed.
    js('document.fonts.ready')
    for site, name in [(5,'honey'),(3,'crown'),(17,'hammer'),(2,'brakka')]:
        target=js("""i=>{
          const {s,e}=arena(i)
          for(let j=0;j<3;j++)trials.basic(e)
          startCast(s,e);advance(s,.43);draw(performance.now())
          const {ox,oy,w,h}=delveView(),o=s.signature.seal||{x:220,y:157}
          return [(o.x+ox)*innerWidth/w,(o.y+oy)*innerHeight/h]
        }""",site)
        if '--screens' in sys.argv:
            t.screenshot(path=root/'docs'/'counterplay'/(name+'.png'))
        t.touchscreen.tap(*target)
        js("""i=>{
          ok(delve.aim?.path.length,'tap route '+i)
          const now=performance.now()
          for(let j=0;j<22;j++)updateDelve(0,0,.025,now+j*25)
          ok(!delve.guard.hits,'touch guard '+i)
          if(i===5)ok(!delve.signature&&delve.room.foes[0].vuln,'tap seal')
        }""",site)
    print('Touch movement broke four guards and interrupted the swarm')
    print(js("""()=>{
      let checks=0
      for(const d of dungeons){
        const {s,e}=arena(d.id)
        for(const [x,y] of [[160,157],[32,58],[288,58],[32,192],[288,192]]){
          for(const n of [0,1]){
            const p={x,y}
            for(const wave of trials.plan(d.id,e,p,n)){
              let safe=false
              for(let dx=-60;dx<=60&&!safe;dx+=5)for(let dy=-60;dy<=60;dy+=5){
                const o=s.nav.freePosition({x:x+dx,y:y+dy})
                if(dist(p,o)<=60&&s.nav.clearLine(p,o)&&!wave.some(z=>dangerZones.contains(z,o))){
                  safe=true;break
                }
              }
              ok(safe,'no nearby exit '+d.name+' '+x+','+y)
              checks++
            }
          }
        }
        ok(fieldNotes().includes(d.foes[3]),'notes')
        startCast(s,e);drawDelve(performance.now())
      }
      return checks+' isolated wave escape checks'
    }"""))
    print(js("""()=>{
      const {s,e}=arena(2)
      const basic=()=>trials.basic(e)
      ok([basic(),basic(),basic(),basic()].join()=== '1,1,1,0.42','guard')
      ok(fieldNotes().includes('42%'),'explanation')
      s.run.x+=21;ok(basic()===.42,'tiny step')
      s.run.x++;ok(basic()===1,'step')
      basic();basic();trials.skill(e)
      ok(basic()===1&&!s.guard.hits,'skill')
      const pad=s.feature.sites[0]
      Object.assign(s.run,{x:pad.x,y:pad.y})
      dungeonTraits.update(s,.02,0)
      Object.assign(e,{x:pad.x,y:pad.y})
      s.run.x+=40;s.clock+=1.4
      dungeonTraits.update(s,.02,0)
      ok(e.stun&&s.guard.openUntil>s.clock,'fuse')
      const a=arena(7)
      for(let j=0;j<20;j++){a.s.clock+=.2;dungeonTraits.update(a.s,.2,0)}
      ok(!a.s.feature.marks.length,'idle roots')
      const pos={x:a.s.run.x,y:a.s.run.y}
      a.s.run.x+=32;dungeonTraits.update(a.s,.02,0)
      Object.assign(a.e,pos)
      a.s.clock+=.6;dungeonTraits.update(a.s,.02,0)
      ok(a.e.stun>0,'snare')
      a.e.stun=0;a.s.clock+=.1;dungeonTraits.update(a.s,.02,0)
      ok(!a.e.stun,'snare spent')
      return 'guard, plate and one-use roots'
    }"""))
    print(js("""()=>{
      for(const i of [0,5,17,19]){
        const {s,e}=arena(i)
        startCast(s,e)
        s.run.x+=50
        if(i===5){
          Object.assign(s.run,s.signature.seal)
          advance(s,.02)
          ok(!s.signature&&e.vuln,'seal')
          continue
        }
        advance(s,1.09)
        const second=s.signature.waves[1]
        if(i===0)ok(dangerZones.contains(second[0],s.run),'jet retarget')
        if(i===19)ok(second.every(z=>!dangerZones.contains(z,{x:160,y:157})),'safe lane')
        advance(s,.82)
        if(i===17)ok(e.stun&&e.vuln,'hammer')
        if(i===19)ok(e.casting>=1.4&&e.vuln,'recovery')
      }
      return 'jet, seal, hammer and volley'
    }"""))
    print(js("""()=>{
      const {s,e}=arena(3)
      e.h=Math.floor(e.max/2)
      startCast(s,e)
      ok(s.signature.next==='fire'&&!e.rotating,'early swap')
      trials.interrupt(e)
      ok(!e.phase&&!e.rotating&&s.room.foes.length===1,'cancel')
      for(const [j,element] of ['water','storm','nature'].entries()){
        e.turn=4+3*j;startCast(s,e);advance(s,1.1)
        ok(e.aff===element&&e.phase&&s.room.foes.length===3,'split '+element)
        advance(s,.84)
      }
      const loaded=saveBook.parse(JSON.stringify(p))
      p=loaded;prepareRoom()
      const king=delve.room.foes.find(v=>v.role===3)
      ok(!delve.signature&&!delve.guard&&king.phase,'reload')
      king.turn=13;startCast(delve,king);advance(delve,1.1)
      ok(delve.room.foes.length===3,'reload split')
      king.h=0;defeatFoe(king)
      const paid=payout()
      defeatFoe(king)
      ok(delve.run.done&&!delve.signature&&paid===payout(),'duplicate payment')
      return 'crown preview, cancellation, capped split, reload and single payout'
    }"""))
    print(js("""()=>{
      for(const d of dungeons){
        for(const finish of [false,true]){
          begin(1);resume();p.l=60;p.q=4;p.side.fill(3);relief.sync()
          const {s,e}=arena(d.id)
          e.h=Math.floor(e.max/2)
          startCast(s,e)
          if(finish)advance(s,1.09)
          s.events.push({hostile:true,t:3,type:'warning',x:160,y:150,r:20})
          const before=performance.now()
          e.h=0;defeatFoe(e)
          ok(!s.events.length&&!s.signature&&!s.lockOn&&s.finaleAt-before>=1000,'cleanup '+d.id)
          const reward=payout()
          defeatFoe(e)
          ok(payout()===reward,'mutated '+d.id)
          ok(p.clears[d.id]===1&&s.run.xp>0,'reward '+[d.id,p.clears[d.id],s.run.xp,p.l,finish])
          const saved=readSave()
          ok(saved.run.done&&saved.run.xp===s.run.xp,'saved victory '+d.id)
          title();start(saved);resume()
          ok(!living(delve.room).length&&!delve.signature,'dead on reload '+d.id)
          ok(groundLoot().length===1&&groundLoot()[0].grade===2,'cache '+d.id)
          leaveRun();update(performance.now(),0)
          ok(!groundLoot().length&&p.relics.items[d.id].rank[1]===1,'collect '+d.id)
        }
      }
      return '40 boss finish, animation timing, repeat callback, reload and loot checks'
    }"""))
    assert not errors,errors
    b.close()
