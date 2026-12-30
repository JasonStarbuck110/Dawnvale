"""Exercise road unlocks, collision, old saves and touch controls in the built game."""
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
    js("""()=>{
      begin(0);resume()
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
      window.visit=i=>{
        Object.assign(p,{x:npcAt(i).x,y:npcAt(i).y+48})
        check(interaction()?.[0]==='Talk','Talk '+i)
        interact();resume()
      }
      window.beat=id=>{
        const d=dungeons[id]
        Object.assign(p,gateStep(d));discoverTick();startRun(id)
        check(delve?.d.id===id,'Enter '+id)
        clearDelve();p.run.current=p.run.rooms.findIndex(r=>r.tag==='B')
        prepareRoom()
        const boss=delve.room.foes.find(e=>e.role===3)
        boss.h=0;defeatFoe(boss);leaveRun()
        check(p.clears[id]===1,'Clear '+id)
      }
      window.errand=j=>{
        const n=p.passage
        check(goal()===npcAt(j+4),'Guide to giver '+j+' '+objective())
        visit(j+4);accept(j)
        Object.assign(p,at(errands[j]));interact()
        check(p.side[j]===2&&p.passage===n&&goal()===npcAt(j+4),'Return '+j)
        visit(j+4)
        check(p.side[j]===3&&p.passage===n+1,'Open '+j)
      }
      window.verify=n=>{
        check(p.passage===n,'Expected '+n+' got '+p.passage)
        save();start(readSave())
        check(p.passage===n,'Reload '+n)
        check(enemies.every(e=>!passages.locked(e)&&e.level<=[5,10,15,28,37,45,56,60][n]),'Enemy band '+n)
        check(goal()&&!passages.locked(goal()),'Goal in locked district '+n+' '+objective())
        for(const [j,i] of passages.order.entries()){
          const o=at(towns[i])
          check(passages.locked(o)===(j>n),'Town order '+i)
          if(j>n)check(!walkRoute(p,o).length,'Tap bypass '+i)
        }
        for(const [x,y,high] of passages.sites){
          const here={x,y},e=passages.near(here,80)
          if(high===1){
            check(flood.deep(x,y)===(n===0)&&!e,'Unexpected ford wall or depth')
            continue
          }
          if(n===high-1){
            check(e?.high===high,'Missing barrier '+[x,y])
            check(e.site?.[0]===x&&e.plants?.length,'Missing site artwork '+[x,y])
            for(const t of traders)check(dist(t.home,here)>385,'Trader on barrier '+t.name)
          }
          if(n>=high)check(!e,'Stale barrier '+[x,y])
        }
        // Flood from home, treating the unboatable deep flood separately.
        // The measured swim range is checked below.
        const step=24,w=WORLD_W/step,h=WORLD_H/step
        const grid=new Int8Array(w*h),queue=new Int32Array(w*h)
        for(const b of townBlocks)for(let j=Math.max(0,Math.floor(b.y0/step));j<=Math.min(h-1,Math.floor(b.y1/step));j++)
          grid.fill(-1,Math.max(0,Math.floor(b.x0/step))+j*w,Math.min(w,Math.floor(b.x1/step)+1)+j*w)
        if(!n)for(let y=12000;y<14100;y+=step)for(let x=960;x<5800;x+=step){
          if(flood.deep(x+12,y+12))grid[y/step*w+x/step]=-1
        }
        const index=o=>Math.floor(o.x/step)+w*Math.floor(o.y/step)
        const a=index({x:4500,y:10758})
        let count=1;queue[0]=a;grid[a]=1
        for(let i=0;i<count;i++){
          const k=queue[i]
          if(passages.locked({x:(k%w+.5)*step,y:(Math.floor(k/w)+.5)*step}))throw Error('Leak '+[n,k%w*step,Math.floor(k/w)*step])
          for(const m of [k-1,k+1,k-w,k+w]){
            if(grid[m]||m%w<3||m%w>=w-3||m<w*3||m>=w*(h-3))continue
            queue[count++]=m;grid[m]=1
          }
        }
        const reachable=(o,name,r=4)=>{
          if(passages.locked(o))return
          const k=index(o)
          for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(grid[k+i+w*j]>0)return
          throw Error('Stranded '+[n,name])
        }
        for(const [i,t] of towns.entries())if(i!==3)reachable(npcAt(i),t[2])
        for(const t of errands)reachable(at(t),t[2])
        for(const d of dungeons)if(!relief.locked(d.id))reachable(gateStep(d),d.name)
        for(const g of grottos)reachable({x:g.x,y:g.y+42},g.name)
        for(const o of outposts)reachable(o,o.name,6)
        for(const [x,y] of crossings){
          if(passages.locked({x:x-240,y}))continue
          const o={x:x-175,y}
          walkStep(o,350,0)
          if(passages.broken(x,y))check(o.x<x+100&&overWater(x,y),'Bridge bypass '+x)
          else check(o.x===x+175&&!overWater(x,y),'Bridge repair '+x)
        }
        return [n,objective(),count,enemies.length]
      }
    }""")
    print(js("verify(0)"), flush=True)
    js("""()=>{
      // Follow all connected footholds from the north, including wading
      // along the trees. Allow diagonal swims. Each shallow resets breath.
      function crossing(left,right,top,bottom){
        const step=8,w=(right-left)/step,h=(bottom-top)/step
        const depth=new Uint8Array(w*h),cost=new Float64Array(w*h).fill(Infinity)
        const queue=[]
        for(let j=0;j<h;j++)for(let i=0;i<w;i++){
          const k=i+j*w,x=left+i*step,y=top+j*step
          depth[k]=flood.deep(x,y)?1:0
        }
        for(const b of townBlocks){
          if(b.x1<=left||b.x0>=right||b.y1<=top||b.y0>=bottom)continue
          for(let j=Math.max(0,Math.floor((b.y0-top)/step)+1);j<h&&top+j*step<b.y1;j++)
            for(let i=Math.max(0,Math.floor((b.x0-left)/step)+1);i<w&&left+i*step<b.x1;i++)
              depth[j*w+i]=2
        }
        for(let i=0;i<w;i++)if(!depth[i]){cost[i]=0;queue.push(i)}
        const maxSwim=breathSeconds*swimSpeed+step*4
        for(let n=0;n<queue.length;n++){
          const k=queue[n],x=k%w,y=Math.floor(k/w)
          if(y===h-1)throw Error('Swimmable crossing at '+(left+x*step))
          for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
            const m=k+j*w+i
            if(x+i<0||x+i>=w||m<0||m>=cost.length||depth[m]===2)continue
            const d=depth[m]?cost[k]+step*(i&&j?Math.SQRT2:1):0
            if(d>maxSwim||d>=cost[m])continue
            cost[m]=d;queue.push(m)
          }
        }
      }
      crossing(3312,5328,12752,13952)
      crossing(1088,2016,12480,13664)
      const now=performance.now()
      const east={x:4840,y:12830}
      walkStep(east,320,0)
      check(east.x===5160,'Blocked right bank')
      for(const [x,y,dx] of [[4778,12847,0],[5070,12865,0],[1880,12500,-.575]]){
        Object.assign(p,{x,y});resetTravel();travelTick(now,0);keys.s=1;keys.a=-dx
        for(let i=0;i<96;i++)update(now+25*i,.025)
        check(surface(p)==='swim'&&p.y>y+280&&p.voyage.remaining<3,'Swim into flood '+x)
        launchSkiff();check(!p.voyage.boat&&!castAbility('dodge'),'Boat or dash bypass')
        const back={...p.bank}
        for(let i=96;i<260&&keys.s;i++)update(now+25*i,.025)
        check(!p.voyage&&surface(p)==='land'&&dist(p,back)<1,'Flood rescue '+x)
      }
      Object.assign(p,{x:4778,y:12885})
      travelTick(now,0)
      check(flood.tap({x:4778,y:13370})&&target,'Tap to swim')
      for(let i=0;i<88;i++)update(now+25*i,.025)
      check(surface(p)==='swim'&&p.y>13110,'Tap crossed old barrier')
      const air=p.voyage.remaining
      save();start(readSave())
      check(p.voyage.remaining===air,'Reload reset breath')
      travelTick(now,4)
      check(surface(p)==='land'&&!p.voyage,'Reload rescue')
      Object.assign(p,{x:4778,y:12885})
      refreshHUD()
      check(interaction()?.[0]==='Inspect'&&$('locality').textContent==='Beaver dam','Mossport label')
      check(flood.wet(4780,13110)&&flood.wet(1700,12870),'Missing flood')
      interact();check(panel.textContent.includes('rain')&&!panel.textContent.includes('Pull with'),'Dam before quest');resume()
      visit(0);check(p.passage===0&&goal().y===gateStep(dungeons[0]).y,'Sewer task')
      Object.assign(p,{x:8870,y:9510});draw(300)
    }""")
    page.touchscreen.tap(*js("""()=>{const {dx,dy}=gridOrigin()
      return [(9000*pixelScale+dx)*innerWidth/canvas.width,(projectedY(9000,9510)*pixelScale+dy)*innerHeight/canvas.height]}"""))
    page.get_by_role('button',name='Track requirement').tap()
    js("""()=>{
      check(overlay.hidden&&objective().includes('Sewers'),'Tracking')
      p.voyage={boat:true,remaining:4}
      const bank={x:8800,y:9780}
      walkStep(bank,480,0);check(bank.x<9200,'Boat bypass')
      p.voyage=null
      beat(0)
      save();start(readSave())
      check(!p.passage&&!p.bag.ironHook&&goal()===flood.pending(),'Unclaimed hook after reload')
      visit(0);check(!p.passage&&!p.bag.ironHook,'Early hand-in')
      const bag=flood.pending()
      check(dropSprites(bag).includes(flood.icon()),'Hook art missing')
      p.x=bag.x;p.y=bag.y;pickUpDrops()
      check(p.bag.ironHook==='bare'&&goal()===npcAt(0),'Father report')
      inventory();check(panel.textContent.includes('Iron Hook'),'Missing tool');resume()
      Object.assign(p,{x:4778,y:12885});flood.pull();check(!p.passage,'No rope')
      visit(0);save();start(readSave())
      check(!p.passage&&p.bag.ironHook==='rigged'&&objective().includes('beaver dam'),'Dam objective')
      flood.pull();check(!p.passage,'Remote pull')
      Object.assign(p,{x:4650,y:12740})
      check(!flood.nearDam()&&flood.tap(flood.dam)&&target,'Tap dam from uphill')
      const startTime=performance.now()
      for(let i=0;i<90&&target;i++)update(startTime+i*25,.025)
      check(!target&&panel.textContent.includes('Pull with the hook'),'Approach dam from road')
      resume()
      check(flood.nearDam()&&interaction()[1]===flood.dam,'Dam unreachable')
      // Record the trees actually drawn, including partly visible crowns,
      // and compare their footprints before and after the quest advances.
      window.bankScene=t=>{
        const trees=[],render=scenery
        scenery=(o,now)=>{
          if(o.img==='oak'||o.img==='pine')trees.push([o.img,o.x,o.y])
          render(o,now)
        }
        try{draw(t)}finally{scenery=render}
        const blocks=townBlocks.filter(b=>b.kind==='wood'&&flood.basin(b.x0,b.y0))
        return JSON.stringify([trees.sort(),blocks.map(b=>[b.x0,b.y0,b.x1,b.y1]).sort()])
      }
      window.wetBank=bankScene(940)
      interact()
    }""")
    page.get_by_role('button',name='Pull with the hook').tap()
    js("""()=>{
      check(p.passage===1&&!p.bag.ironHook&&readSave().southRoad,'Open south road')
      const now=performance.now()
      for(const t of [0,540,880,1320,1970,2400]){
        flood.draining(now+t)
        check(bankScene(now+t)===wetBank,'Tree or collision changed while draining at '+t)
      }
      const bankSave=readSave()
      Object.assign(p,at(towns[0]));draw(now+2500)
      start(bankSave)
      check(bankScene(now+2600)===wetBank,'Trees changed on return to the dam')
      check(!flood.wet(4780,13110)&&!flood.wet(1700,12870),'Flood persists')
      // The western ford empties, but the original lake remains on both
      // sides of the winding road. Sample the actual painted centerline.
      for(const [x,y] of [[4040,13440],[3700,13440],[4500,13440],[5150,13350],[4850,13670]]){
        check(flood.wet(x,y)&&!flood.deep(x,y),'Missing pond at '+[x,y])
      }
      for(let j=1;j<mossportRoad.length;j++){
        const [a,b]=mossportRoad[j-1],[c,d]=mossportRoad[j]
        for(let y=Math.max(b,12750);y<=Math.min(d,13970);y+=4){
          const x=a+(c-a)*(y-b)/(d-b)
          for(const offset of [-48,0,48]){
            check(surface({x:x+offset,y})==='land','Submerged trail at '+[x+offset,y])
          }
        }
      }
      let total=0,remaining=0
      const original=p.passage
      for(let y=12680;y<13970;y+=12)for(let x=3220;x<5480;x+=12){
        p.passage=0
        const wasWet=flood.wet(x,y)
        p.passage=original
        if(wasWet)total++
        if(flood.wet(x,y)){
          check(wasWet,'Water spread beyond old shore')
          remaining++
        }
      }
      check(remaining>total*.85,'Too little of the original pond remains')
      const pool={x:4040,y:13440};Object.assign(p,pool);p.hp=p.hp||1
      check(surface(p)==='wade','Pond is not wadeable: '+surface(p))
      travelTick(performance.now(),.04)
      check(!p.voyage&&mapLocation(p)==='Beaver Pond','Stale flood state')
      Object.assign(p,at(towns[0]))
      const road={x:4775,y:13005}
      walkStep(road,75,230);check(road.y===13235,'Mossport road blocked')
      const pack={stock:{},pots:0};bossSalvage(dungeons[0],pack)
      check(!pack.ironHook,'Repeat tool')
    }""")
    for n, action in enumerate([
        'errand(0)', 'errand(1)',
        '''visit(1);check(goal()===npcAt(0),'Letter home')
           for(let i=0;i<4;i++)freeSlime()
           visit(1);check(p.passage===3&&goal()===npcAt(0),'Missing letter report')
           visit(0);check(goal()===npcAt(2),'Road to Fern')''',
        '''visit(2);beat(10);check(p.passage===4&&goal()===npcAt(2),'Fern report');visit(2)''',
        'errand(2)', 'errand(3)'], 1):
        print(js(f'verify({n})'),flush=True)
        js('()=>{'+action+'}')
    print(js('verify(7)'),flush=True)
    js("""()=>{
      Object.assign(p,gateStep(dungeons[19]));p.l=59;startRun(19)
      check(!delve,'Castle level')
      p.l=60;startRun(19);check(delve?.d.id===19,'Castle blocked');leaveRun()
      const old=readSave();delete old.passage
      old.q=1;old.side.fill(0);old.visits.fill(0);old.clears.fill(0)
      old.visited=[0,6];old.found={};old.loot=[];old.sites={};Object.assign(old,at(towns[0]))
      start(old);check(p.passage===5,'Old hero lost Frostwatch')
      begin(1);resume();check(!p.passage&&passages.locked(at(towns[6])),'Fresh hero inherited travel')
      p.q=1;p.clears[0]=1;save()
      start(readSave())
      check(p.bag.ironHook==='bare'&&!p.passage,'Prior release Hydra clear')
      begin(1);resume()
      mapPanel()
    }""")
    page.get_by_role('button',name='Rosehaven',exact=True).tap()
    page.get_by_role('button',name='Requirements',exact=True).tap()
    assert js("panel.textContent.includes('Mira')&&panel.textContent.includes('Sewers')")
    assert not errors, errors
    print('Travel, reports, castle, old and new heroes and touch controls passed')
    browser.close()
