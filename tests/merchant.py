"""Secret merchant room: appearance rate, hidden door, trade, saves."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**', lambda r: r.fulfill(path=root/'Dawnvale.html', content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready')
    out = page.evaluate("""()=>{
      const check=(ok,m)=>{if(!ok)throw Error(m)}
      begin(1);resume()
      // Appearance rate over many runs of every dungeon
      let runs=0,withRoom=0,bad=0
      for(let k=0;k<400;k++){
        const d=dungeons[k%20];const run=generateRun(d);runs++
        const m=run.rooms.filter(r=>r.tag==='M')
        if(m.length){
          withRoom++
          const room=m[0],host=run.rooms[Object.values(room.exits)[0]]
          const open=Object.values(host.exits).includes(room.index)
          const cells=new Set(run.rooms.map(r=>r.gx+','+r.gy))
          if(m.length!==1||open||Object.keys(room.exits).length!==1||cells.size!==run.rooms.length||!host.hidden||room.gx<0||room.gy<0||!room.offers.length)bad++
          for(const o of room.offers)if(o.rank<1||o.rank>3||o.gold<=0||o.mat<1)bad++
        }
      }
      check(bad===0,'structure '+bad)
      // Walk one: find, open the wall, trade
      let run
      do run=generateRun(dungeons[0]);while(!run.rooms.some(r=>r.tag==='M'))
      const room=run.rooms.find(r=>r.tag==='M'),host=run.rooms[Object.values(room.exits)[0]]
      host.foes=[];const dir=Object.keys(host.hidden)[0]
      p.run=run;run.current=host.index;prepareRoom();resume()
      const d=dungeons[0]
      // Not offered until stood at the wall, then found
      Object.assign(run,{x:doorSpots[dir].x,y:doorSpots[dir].y})
      check(runInteraction()?.[0]==='Search wall','search prompt')
      useRun()
      check(host.exits[dir]===room.index&&room.found&&!host.hidden,'wall opened')
      usePassage(dir)
      check(delve.room===room&&room.seen,'entered merchant room')
      Object.assign(run,{x:centerSpot.x,y:centerSpot.y})
      check(runInteraction()?.[1]==='trade','trade prompt')
      // Poor: buy disabled. Rich: buy sets the rank.
      p.relics.items[0]??={stock:[0,0,0,0],rank:[0,0],radiant:false}
      const r=p.relics.items[0];r.stock[2]=0;p.gold=0
      room.offers=[{slot:0,rank:3,gold:300,mat:4},{slot:1,rank:1,gold:50,mat:1}]
      merchant.open()
      check([...document.querySelectorAll('button')].filter(b=>b.textContent==='Buy'&&!b.disabled).length===0,'disabled when poor')
      merchant.buy(0);check(r.rank[0]===0&&p.gold===0,'no free buy')
      p.gold=1000;r.stock[2]=5
      merchant.buy(0)
      check(r.rank[0]===3&&p.gold===700&&r.stock[2]===1,'strong ring bought')
      merchant.buy(0);check(p.gold===700,'no double buy')
      merchant.buy(1);check(r.rank[1]===1&&p.gold===650&&r.stock[2]===0,'crude headgear bought')
      // Saved and reloaded run keeps the room
      const saved=saveBook.parse(JSON.stringify(p)).run
      const invalidTrade=JSON.parse(JSON.stringify(p))
      invalidTrade.run.rooms[room.index].offers[0].gold=-10
      let rejected=false
      try{saveBook.parse(JSON.stringify(invalidTrade))}catch{rejected=true}
      check(rejected,'negative price accepted')
      check(saved.rooms.some(x=>x.tag==='M'&&x.found&&x.bought.length===2),'saved')
      return [withRoom,runs]
    }""")
    rate = out[0] / out[1]
    assert 0.08 < rate < 0.3, out
    assert not errors, errors
    print(f'Merchant passed: {out[0]} of {out[1]} runs had the room, door, trade and save checks')
