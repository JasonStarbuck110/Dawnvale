"""Check both directions of the regional gates and late-save calendar combinations."""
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
    print(js("""()=>{
      const check=(v,msg)=>{if(!v)throw Error(msg)}
      begin(0);resume();enemies=[]
      const spans=[
        [[4500,12360],[4860,13260],[3900,14400]],
        [[4500,9010],[4080,7820],[4740,7300]],
        [[8780,9510],[9210,9510]],
        [[15000,9830],[15870,9830]],
        [[12090,5940],[14730,4500]],
        [[21400,13380],[21840,13380]],
        [[24120,5550],[25920,9600],[26370,12660]]
      ]
      function testRoad(points,open,id){
        const a=at(points[0])
        let reached=true
        for(const v of points.slice(1)){
          const b=at(v)
          walkStep(a,b.x-a.x,b.y-a.y)
          if(dist(a,b)>.05){reached=false;break}
        }
        check(reached===open,'edge '+[id,open,a.x,a.y])
      }
      for(let i=0;i<7;i++){
        const span=spans[i]
        for(const open of [false,true]){
          p.passage=i+Number(open);passages.load()
          for(const line of [span,span.slice().reverse()]){
            if(!i&&!open){
              // The flood is a breath barrier, not a solid wall. Measure the
              // longest uninterrupted deep section on each winding route.
              for(const road of [line,[[2050,12360],[1260,13510],[1320,14950]]]){
                let longest=0,deep=0
                for(let j=1;j<road.length;j++){
                  const a=at(road[j-1]),b=at(road[j]),l=dist(a,b),n=Math.ceil(l/4)
                  for(let k=0;k<n;k++){
                    const x=a.x+(b.x-a.x)*k/n,y=a.y+(b.y-a.y)*k/n
                    deep=flood.deep(x,y)?deep+l/n:0
                    longest=Math.max(longest,deep)
                  }
                }
                check(longest>breathSeconds*swimSpeed,'short flood '+longest)
              }
              continue
            }
            testRoad(line,open,i)
            if(!i){
              const west=[[2050,12360],[1260,13510],[1320,14950]]
              testRoad(line===span?west:west.reverse(),open,'west ford')
            }
          }
        }
      }
      let wet=0,remaining=0
      for(const n of [0,1]){
        p.passage=n
        const layers=[]
        flood.chart({drawImage:(...args)=>layers.push(args)})
        check(layers.length===2-n,'chart ford')
        const [c,x,y,w,h]=layers[0],pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data
        for(let u=1;u<c.width;u+=3)for(let v=1;v<c.height;v+=3){
          const a=x+(u+.5)*w/c.width,b=y+(v+.5)*h/c.height
          if(!flood.wet(a,b))continue
          check(pixels[(u+c.width*v)*4+3]>0,'missing chart water')
          if(n)remaining++;else wet++
        }
      }
      check(remaining/wet>.85,'pond area')
      p.passage=7;p.q=5;p.side.fill(3);passages.load()
      p.townStories={0:3,4:4,5:4,1:4,2:5,6:4,7:4,3:5}
      for(const i of passages.order.slice(0,-1)){
        p.neighbors[i]={met:[2,2],done:true,choice:i%2,started:1,away:true,mail:true}
      }
      save();start(readSave());enemies=[]
      for(const i of passages.order.slice(0,7)){
        const a=neighbors.find(o=>o.i===i)
        const ids=dungeons.filter(d=>passages.zone(d)===passages.order.indexOf(i)).map(d=>d.id)
        for(let stage=0;stage<3;stage++){
          p.clears.fill(0)
          for(const id of ids.slice(0,stage))p.clears[id]=1
          if(i===5)p.side[1]=stage===2?3:0
          check(almanac.stage(i)===stage,'stage '+[i,stage,ids,almanac.stage(i)])
          for(let season=0;season<4;season++){
            Object.assign(p,{x:a.home.x,y:a.home.y+34})
            p.calendar.seconds=720*(season*3+12*(3*i+stage))+60
            resume();almanac.open();$('fairHere').click();$('joinFair').click()
            check(almanac.season()===season&&townStories.done(i),'festival '+[season,i])
            almanac.open();panel.querySelector('[data-wait="evening"]').click()
            almanac.tick(72);neighborhood.update(.04);draw(2100)
            const shop=doors.find(d=>d.kind==='shopfront'&&d.i===i)
            Object.assign(p,{x:shop.x,y:shop.y+42})
            check(interaction()?.[0]==='Enter','shop '+i)
            Object.assign(p,{x:npcAt(i).x,y:npcAt(i).y+48})
            check(interaction()?.[0]==='Talk','host '+i)
          }
        }
      }
      check(Object.keys(p.calendar.keepsakes).length===4,'keepsakes')
      p.clears.fill(1);p.side.fill(3);relief.sync()
      const points=[...dungeons.map(gateStep),...outposts,...monuments.sites.map(s=>s.step),
        ...ruins.map(at),...treasures.map(at)]
      for(const overhead of [true,false]){
        changeCamera(overhead)
        for(const [fn,n,selector] of [[mapPanel,8,'.atlas-pin'],[dungeonAtlas,20,'.atlas-gate'],
          [outpostAtlas,14,'.atlas-gate'],[landmarkAtlas,6,'.atlas-gate']]){
          fn();const pins=[...panel.querySelectorAll(selector)]
          check(pins.length===n&&pins.every(pin=>pin.getAttribute('aria-label')&&
            Number.isFinite(parseFloat(pin.style.left))&&Number.isFinite(parseFloat(pin.style.top))),'atlas '+n)
          resume()
        }
        for(const q of points){
          Object.assign(p,{x:q.x,y:q.y})
          draw(1250);anchor(p)
          const pt=ctx.getTransform().transformPoint({x:p.x,y:p.y})
          check(pt.x>0&&pt.x<canvas.width&&pt.y>0&&pt.y<canvas.height,'camera '+[q.x,q.y])
        }
      }
      return {retained:remaining/wet,festivals:84,views:points.length*2}
    }"""))
    assert not errors,errors
    browser.close()
