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
      sample.width=960;sample.height=224*3
      const g=sample.getContext('2d')
      const kinds=['passage','bridges','pit','seal','barricade','gallery','pillars','spring','treasury']
      let seen=new Set(),paths=0,count=0
      const roll=Math.random
      try{
        Math.random=randomStream(32824)
        for(let seed=0;seed<6;seed++)for(const d of dungeons){
          p.visits[d.id]=seed
          const run=generateRun(d),rooms=run.rooms
          const ok=(v,msg)=>{if(!v)throw Error(d.name+' #'+seed+' '+msg)}
          ok(rooms.length===d.total&&d.total>=8,'room count')
          const reachable=new Set([run.current])
          for(const i of reachable)for(const j of Object.values(rooms[i].exits)){
            if(rooms[j].tag!=='B')reachable.add(j)
          }
          ok(reachable.size===rooms.length-1,'gated room '+rooms.filter(r=>!reachable.has(r.index)).map(r=>r.tag))
          for(const r of rooms){
            count++
            const nav=navigationFor(roomBoxes(r),24,48,296,202)
            const doors=roomDirections(r).map(dir=>doorSpots[dir])
            ok(doors.length,'sealed room')
            const points=[...doors,...r.foes]
            if(r.tag==='A')points.push(...braziers)
            if(['H','T'].includes(r.tag))points.push(centerSpot)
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
              g.drawImage(dungeonBackdrop(d,r),idx%3*320,Math.floor(idx/3)*224)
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
