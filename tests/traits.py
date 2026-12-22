"""Exercise all twenty dungeon rules in the built game. Optional output folder for a sampler."""
from pathlib import Path
import base64, shutil, sys
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    t=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[]
    t.on('pageerror',lambda e:errors.append(e.stack))
    t.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    t.goto('http://local.test/');t.wait_for_function('ready')
    js=t.evaluate
    png=js("""()=>{
      const old=Math.random
      Math.random=randomStream(123456)
      begin(1);resume();p.l=60;p.q=4
      const sample=document.createElement('canvas')
      sample.width=1280;sample.height=1120
      const g=sample.getContext('2d')
      for(const d of dungeons){
        const check=(v,msg)=>{if(!v)throw Error(d.name+' '+msg)}
        const run=p.run=generateRun(d)
        run.current=run.rooms.findIndex(r=>r.tag==='S')
        prepareRoom()
        const state=delve,f=state.feature,room=state.room,now=performance.now()
        const max=p.hp=stats()[1]
        check(f&&f.key===d.theme,'missing rule')
        const site=f.sites[0],move=q=>Object.assign(run,{x:q.x,y:q.y})
        const tick=(clock,dt=.03)=>{
          state.clock=clock
          dungeonTraits.update(state,dt,now)
          draw(now)
          check(dist(run,state.nav.freePosition(run))<.01,'wall crossing')
        }
        const capture=()=>{
          draw(now)
          const {ox,oy}=delveView()
          g.drawImage(canvas,ox,oy,320,224,d.id%4*320,Math.floor(d.id/4)*224,320,224)
        }
        check(state.sleep,'entry')
        dungeonTraits.update(state,.03,now)
        check(!room.spent&&!f.marks.length&&p.hp===max,'sleep')
        state.sleep=false;state.shield=0
        move(site)
        const foe=room.foes[0]
        switch(d.theme){
          case 'sewer':
            move({x:160,y:180});tick(.2);check(dungeonTraits.speed(state)===1,'dry')
            tick(5);check(dungeonTraits.speed(state)<1,'flood');capture()
            tick(7);check(dungeonTraits.speed(state)===1,'drain');break
          case 'crypt':
            tick(1.6);tick(2.8);check(p.hp===max,'warning')
            tick(3.2);check(p.hp<max&&dist(site,run)>17,'fall');capture()
            tick(5.7);check(!f.marks.length,'repair');break
          case 'fort':
          case 'forge':
            Object.assign(foe,{x:run.x,y:run.y})
            tick(1.6);tick(2.6);check(p.hp===max&&!foe.stun,'fuse')
            move(f.sites[1]);capture();move(site)
            tick(d.theme==='fort'?3:3.3)
            check(p.hp<max&&foe.stun>1,'impact')
            break
          case 'slime':
            tick(.2);check(dungeonTraits.speed(state)<.6,'sticky')
            foe.h=0;defeatFoe(foe);check(f.marks.length===1,'slime trail');capture()
            tick(6);check(!f.marks.length,'trail cleanup');break
          case 'ember':
            tick(1.6);check(p.hp===max,'warm up')
            tick(3);check(p.hp<max,'jet');capture();break
          case 'hive':
          case 'star':
          case 'petal':{
            capture()
            if(d.theme!=='hive'){
              abilityReady={};tick(.05)
              check(!room.spent,'wasted blessing')
            }
            p.hp=max-10
            abilityReady={dodge:now+6000,potion:now+1000}
            tick(.2)
            check(room.spent===1,'pickup')
            if(d.theme==='hive')check(state.shield===3,'guard')
            if(d.theme==='star')check(abilityReady.dodge===now+2000&&abilityReady.potion===now+1000,'time')
            if(d.theme==='petal')check(p.hp>max-10,'heal')
            const stored=readSave()
            check(stored.run.rooms[run.current].spent===1,'spent save')
            title();start(stored)
            const before=p.hp
            delve.sleep=false;delve.shield=0
            dungeonTraits.update(delve,.02,now)
            check(delve.room.spent===1&&p.hp===before&&!delve.shield,'no double payout')
            continue
          }
          case 'coast':{
            const near=state.nav.freePosition({x:site.x+20,y:site.y})
            move(near);const r=dist(run,site)
            tick(2);check(dist(run,site)<r,'current');capture();break
          }
          case 'grove':
            Object.assign(foe,{x:run.x,y:run.y});tick(1.6)
            move(f.sites[1]);tick(3.2)
            check(foe.stun&&p.hp===max,'thorn snare');capture();break
          case 'crystal':
            tick(1.6);tick(2.5);check(p.hp===max,'beam warning');capture()
            tick(3.3);check(p.hp<max,'beam');break
          case 'abbey':
            tick(1.6);tick(3.2);capture();tick(4.2);check(p.hp===max,'refuge')
            tick(10);move(f.sites[1]);tick(12.6);check(p.hp<max,'outside refuge');break
          case 'clock':
            move(f.track[0]);tick(0);check(p.hp===max,'saw grace')
            move(f.track[1]);tick(Math.PI/1.65);check(p.hp<max,'saw');tick(3.1);capture();break
          case 'ice':
            tick(.1);walking=true;run.x+=2;tick(.13);walking=false
            const x=run.x;tick(.16);check(run.x>x,'glide');capture()
            state.aim={path:[site]};tick(.19);check(!f.glide,'tap brake');break
          case 'sky':
            tick(.1);run.x+=f.wind*2;tick(.2);check(dungeonTraits.speed(state)>1,'tailwind');capture()
            tick(.9);check(dungeonTraits.speed(state)===1,'expiry');break
          case 'sand':
            walking=false;tick(.1,2);check(dungeonTraits.speed(state)<.6,'sink');capture()
            walking=true;tick(1,1);check(dungeonTraits.speed(state)===1,'escape');walking=false;break
          case 'pirate':
            move({x:160,y:170});tick(1.6);tick(3);check(p.hp===max,'warning');capture()
            tick(4.45);check(p.hp<max,'broadside');break
          case 'veil':
            move({x:160,y:170});capture();move(site);check(runInteraction()?.[1]==='blink','blink action');useRun()
            check(dist(run,f.sites[1])<.1&&dungeonTraits.portal(run,17)===-1,'gate destination')
            tick(3.1);check(dungeonTraits.portal(run,17)===1,'gate cooldown');break
          case 'demon':
            move({x:160,y:170});tick(.5);check(p.hp===max,'lava grace')
            tick(5);check(p.hp<max,'lava');capture()
            move({x:160,y:80});tick(7);check(p.hp>0,'lava recedes');break
          default:throw Error('untested dungeon')
        }
        for(const e of room.foes)e.h=0
        const hp=p.hp
        tick(9)
        check(p.hp===hp&&dungeonTraits.speed(state)===1&&!dungeonTraits.hint(state),'cleared')
        if(d.theme==='veil')check(dungeonTraits.portal(run,17)>=0,'cleared portal')
      }
      Math.random=old
      return sample.toDataURL().split(',')[1]
    }""")
    if len(sys.argv)>1:
        (Path(sys.argv[1])/'traits.png').write_bytes(base64.b64decode(png))
    print('All 20 dungeon traits, telegraphs, movement, safe pickups and saves passed',flush=True)
    js("""()=>{
      begin(1);resume();p.l=60;p.q=4
      const run=p.run=generateRun(dungeons[19])
      run.current=run.rooms.findIndex(r=>r.tag==='B')
      prepareRoom()
      const boss=delve.room.foes[0],now=performance.now()
      const {feature}=delve
      Object.assign(run,{x:160,y:174})
      delve.sleep=false;delve.shield=0;delve.clock=2
      const hp=p.hp
      dungeonTraits.update(delve,.03,now)
      if(feature.rush||hp!==p.hp)throw Error('early lava')
      boss.h=Math.floor(boss.max*.5)
      for(let i=0;i<10;i++){
        delve.clock+=.05
        dungeonTraits.update(delve,.05,now)
      }
      if(!(feature.rush>.2&&p.hp<hp))throw Error('Demon Lord tide')
      const after=p.hp
      run.done=true;delve.shield=0;delve.clock=5
      dungeonTraits.update(delve,.05,now)
      if(after!==p.hp)throw Error('lava after victory')
    }""")
    print('Demon Lord half-health tide and victory protection passed',flush=True)
    pt=js("""()=>{
      begin(1);resume();p.run=generateRun(dungeons[18]);prepareRoom()
      const [a,b]=delve.feature.sites
      window.exitMarker=b
      Object.assign(p.run,{x:a.x,y:a.y})
      for(const e of delve.room.foes){e.x=160;e.y=120;e.stun=60}
      draw(performance.now())
      const {ox,oy,w,h}=delveView()
      return [(a.x+ox)*innerWidth/w,(a.y+oy)*innerHeight/h]
    }""")
    t.touchscreen.tap(*pt)
    t.wait_for_function('dist(p.run,exitMarker)<1',timeout=3500)
    js("""()=>{
      runPause()
      if(!panel.textContent.includes('Mirror gates'))throw Error('pause tip')
      window.freeze=delve.clock
    }""")
    t.wait_for_timeout(250)
    assert js("freeze===delve.clock")
    print(js("""()=>{
      resume()
      let tested=0
      const old=Math.random
      Math.random=randomStream(75198)
      for(const d of dungeons)for(let i=0;i<4;i++){
        p.visits[d.id]=i
        const run=generateRun(d)
        for(const room of run.rooms){
          const nav=navigationFor(roomBoxes(room),24,48,296,202)
          const s={room,d,run,nav}
          dungeonTraits.setup(s)
          const f=s.feature
          if(!f){
            if(['S','b'].includes(room.tag))throw Error(d.name+' inactive '+room.layout)
            continue
          }
          if(['H','T','A','X'].includes(room.tag))throw Error('unsafe room')
          if(d.theme==='clock'&&!nav.clearLine(...f.track))throw Error('saw crosses wall')
          for(const site of f.sites){
            if(dist(site,nav.freePosition(site))>.01)throw Error('blocked site')
            if(roomDirections(room).some(dir=>dist(doorSpots[dir],site)<=42))throw Error('door overlap')
          }
          tested++
        }
      }
      Math.random=old
      return tested+' combat rooms passed placement and route checks'
    }"""))
    assert not errors,errors
    print('Touch portal and paused clock passed')
