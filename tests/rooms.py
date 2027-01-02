"""Exercise dungeon plans and physical routes. Pass an optional directory for a room sampler."""
from pathlib import Path
import shutil,sys,base64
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
    count,png=js("""()=>{
      begin(1);resume()
      const sample=document.createElement('canvas')
      sample.width=320*4;sample.height=224*4
      const g=sample.getContext('2d')
      const kinds=['sluice','switchback','viaduct','canals','tombs','rift','spikes','cavern','cloister','gallery','pillars','pit','bridges','treasury','seal','spring']
      let seen=new Set(),paths=0,count=0
      const roll=Math.random
      try{
        Math.random=randomStream(32824)
        for(let seed=0;seed<6;seed++)for(const d of dungeons){
          p.visits[d.id]=seed
          const run=generateRun(d),rooms=run.rooms.filter(r=>r.tag!=='M')
          const ok=(v,msg)=>{if(!v)throw Error(d.name+' #'+seed+' '+msg)}
          ok(rooms.length===d.total&&d.total>=12,'room count')
          ok(new Set(rooms.map(r=>r.layout)).size>=7,'too many repeats')
          if(d.id===0){
            const bend=rooms.find(r=>r.layout==='sluice'&&r.exits.N!=null)
            ok(bend&&bend.exits[seed%2?'E':'W']!=null,'missing sewer bend')
          }
          const reachable=new Set([run.current])
          for(const i of reachable)for(const j of Object.values(rooms[i].exits)){
            if(rooms[j].tag!=='B')reachable.add(j)
          }
          ok(reachable.size===rooms.length-1,'gated room '+rooms.filter(r=>!reachable.has(r.index)).map(r=>r.tag))
          for(const r of rooms){
            count++
            for(const [dir,to] of Object.entries(r.exits))ok(rooms[to].exits[opposite[dir]]===r.index,'non-reciprocal door')
            if(r.platform){
              for(let y=46;y<208;y+=4)for(let x=18;x<304;x+=4){
                const contains=([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h
                ok(r.platform.pads.some(contains)!==r.blocks.some(b=>contains([b.x,b.y,b.w,b.h])),'collision mask')
              }
            }
            const nav=navigationFor(roomBoxes(r),24,48,296,202)
            const doors=roomDirections(r).map(dir=>doorSpots[dir])
            ok(doors.length,'sealed room')
            const points=[...doors,...r.foes]
            if(r.tag==='A')points.push(...braziers)
            if(r.tag==='X'){
              ok(r.traps.length>=2,'dead-end trap')
              points.push(...r.traps)
            }
            if(['H','T'].includes(r.tag))points.push(centerSpot)
            for(const dir of Object.keys(r.exits)){
              const {x,y}=doorSpots[dir],[dx,dy]=steps[dir]
              points.push({x:x-20*dx,y:y-20*dy})
            }
            if(r.tag==='S')points.push({x:160,y:170})
            for(const pt of points)ok(dist(nav.freePosition(pt),pt)<.01,'obstructed '+r.index+' '+r.layout+' '+pt.x+' '+pt.y)
            for(const a of doors)for(const z of points){
              if(z===a)continue
              const path=nav.walkRoute(a,z)
              const pos={...a}
              for(const pt of path){
                ok(nav.clearLine(pos,pt),'wall crossed '+r.index+' '+r.layout+' '+JSON.stringify([pos,pt]))
                nav.walkStep(pos,pt.x-pos.x,pt.y-pos.y)
              }
              ok(dist(pos,z)<.1,'route '+r.index+' '+r.layout+' '+JSON.stringify([a,z,path,pos]))
              paths++
            }
            const idx=kinds.indexOf(r.layout)
            if(idx>=0&&!seen.has(idx)&&(idx!==0||r.exits.N!=null&&r.exits.W!=null)){
              seen.add(idx)
              g.drawImage(dungeonBackdrop(d,r),idx%4*320,Math.floor(idx/4)*224)
            }
          }
        }
      }finally{Math.random=roll}
      if(seen.size!==kinds.length)throw Error('missing layouts')
      return [[count,paths,dungeons.map(d=>d.total)],sample.toDataURL().split(',')[1]]
    }""")
    print('Rooms, routes, totals',count,flush=True)
    if len(sys.argv)>1:
        (Path(sys.argv[1])/'rooms.png').write_bytes(base64.b64decode(png))
    js("""()=>{
      p.run=generateRun(dungeons[1])
      p.run.current=p.run.rooms.findIndex(r=>r.tag==='A')
      prepareRoom();resume()
      if(!passageLock(Object.keys(delve.room.exits)[0]))throw Error('seal open')
    }""")
    for i in range(2):
        pt=js('i=>{const {ox,oy,w,h}=delveView(),{x,y}=braziers[i];return [(x+ox)*innerWidth/w,(y-12+oy)*innerHeight/h]}',i)
        t.touchscreen.tap(*pt)
        t.wait_for_function('n=>delve.room.lights===n',arg=[1,3][i],timeout=7000)
        js('title();start(readSave())')
    assert js("!passageLock(Object.keys(delve.room.exits)[0])")
    assert not errors,errors
    print('Seal hall, tap navigation and reload passed')
    js("""()=>{
      begin(1);resume()
      const check=(ok,msg)=>{if(!ok)throw Error(msg)}
      p.run=generateRun(dungeons[1])
      p.run.current=p.run.rooms.findIndex(r=>r.tag==='X')
      prepareRoom()
      const t=delve.room.traps[0],hp=p.hp
      Object.assign(p.run,{x:t.x,y:t.y})
      delve.shield=0;delve.clock=2.2-t.phase
      tickSpikeLane()
      check(p.hp===hp,'warning damage')
      delve.clock=2.9-t.phase;draw(performance.now());tickSpikeLane()
      check(p.hp<hp,'active spikes')
      const after=p.hp
      tickSpikeLane();check(after===p.hp,'repeated spike damage')
      save();title();start(readSave())
      check(delve.room.tag==='X'&&delve.room.traps.length>1,'saved traps')
      floorMap()
      check(panel.textContent.includes('rooms explored'),'map counter')
      resume()
      begin(1);resume()
      p.run=generateRun(dungeons[0])
      const bend=p.run.rooms.find(r=>r.layout==='sluice'&&r.exits.N!=null)
      bend.foes=[];p.run.current=bend.index
      Object.assign(p.run,{x:44,y:120})
      prepareRoom();resume()
      check(!delve.nav.clearLine(p.run,doorSpots.N),'shortcut over water')
      window.destination=bend.exits.N
    }""")
    point=js("""()=>{
      const {ox,oy,w,h}=delveView()
      return [(ox+160)*innerWidth/w,(oy+31)*innerHeight/h]
    }""")
    t.touchscreen.tap(*point)
    t.wait_for_function('p.run.current===destination',timeout=8000)
    assert not errors,errors
    print('Trap warnings, damage, floor counter and mobile sewer turn passed')
    # Pass the previous standalone HTML as the second argument to load real
    # in-progress saves in every dungeon, including the old five-room sewer.
    if len(sys.argv)>2:
        t.route('http://local.test/previous',lambda r:r.fulfill(path=Path(sys.argv[2]),content_type='text/html'))
        t.goto('http://local.test/previous');t.wait_for_function('ready')
        saves=js("""()=>{
          begin(2);resume();p.l=64;p.sp=4;choosePath(2);resume()
          p.gear[0]=6;p.bag.owned[0].push(6)
          return dungeons.map(d=>{
            p.run=generateRun(d)
            return JSON.stringify(p)
          })
        }""")
        t.goto('http://local.test/');t.wait_for_function('ready')
        js("""saves=>{
          for(const record of saves){
            const old=JSON.parse(record).run
            start(JSON.parse(record))
            if(delve.room.index!==old.current||old.rooms.length!==delve.run.rooms.length||
                delve.d.chests!==old.rooms.filter(r=>r.tag==='T').length||
                p.path!==2||p.gear[0]!==6)throw Error('legacy run '+old.id)
            floorMap();resume()
          }
        }""",saves)
        assert not errors,errors
        print('All 20 prior dungeon saves, floor maps, path and gear passed')
