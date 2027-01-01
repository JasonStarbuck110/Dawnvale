"""Verify the adventure catalog, progression, floor drops, techniques and encounter patterns."""
from pathlib import Path
import shutil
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
    def run(body):
        print(js('()=>{'+body+'}'), flush=True)
    run("""
      window.ok=(v,msg)=>{if(!v)throw Error(msg)}
      begin(0);resume()
      ok(!enemies.some(e=>e.family!=null&&passages.locked(e)),'closed habitat')
      ok(!abilityList().classArt.open,'early unlock')
      takeRelics({id:0,rolls:[[3,1]]})
      ok(heirlooms.recipe(0).can,'guaranteed early forge')
      heirlooms.forge(0);resume()
      putDrop(p,{trinket:trinkets.items[8].id})
      const hero=saveBook.parse(JSON.stringify(p))
      ok(hero.ground.some(b=>b.packs.some(k=>k.trinket)),'ground loot save')
      pickUpDrops()
      ok(p.relics.trinkets[trinkets.items[8].id].rank===1,'rare pickup')
      saveBook.parse(JSON.stringify(p))
      setElement(true,1);setElement(false,3)
      ok(p.ward==='fire'&&basicElement()==='water','independent choices')
      setElement(true,0);setElement(false,1)
      ok(wardFactor('water')===1&&basicElement()==='neutral','remove ward')
      resume()
      p.q=5;p.l=68;p.side.fill(3);p.southRoad=true;passages.load();relief.sync();spawnEnemies()
      return wilds.elements.map((el,i)=>enemies.filter(e=>e.family===i).length)
    """)
    run("""
      for(let i=0;i<7;i++){
        const group=enemies.filter(e=>e.family===i)
        ok(group.length===5&&group[4].elite,'missing family '+i)
        for(const e of [group[0],group[4]]){
          Object.assign(p,{x:e.x,y:e.y})
          wilds.tick(e,0,performance.now(),.05)
          ok(e.warn&&e.aff===attackElement(e),'warning '+e.name)
          drawFoe(e,performance.now())
          p.hp=stats()[1]
          wilds.tick(e,0,performance.now(),1)
          ok(p.hp<stats()[1],'strike '+e.name)
          e.h=0;fieldKill(e,performance.now());pickUpDrops()
        }
        ok(p.essence[i]===4,'material '+i)
      }
      wilds.guide();ok(panel.querySelectorAll('article').length===7,'guide')
      resume();saveBook.parse(JSON.stringify(p))
      return 'All 14 field foes, damage, drops, sightings and field guide'
    """)
    run("""
      p.essence.fill(100);p.gold=900
      for(const d of dungeons)p.relics.items[d.id]={stock:[50,50,50,50],rank:[0,0]}
      for(const [i,t] of heirlooms.all.entries()){
        const n=t.crafted?1:3
        for(let j=0;j<n;j++)heirlooms.forge(i)
        ok(!heirlooms.recipe(i).can,'rank cap')
        heirlooms.equip(i)
        ok(heirlooms.worn()===t&&heirlooms.value(t.effect.kind)===t.effect.values[n-1],t.name)
        if(t.ward)ok(wardFactor(t.ward)===t.effect.values[n-1],t.name+' ward')
        if(!t.crafted){
          const r=p.relics.items[heirlooms.sites[i]],was=r.stock[3]
          heirlooms.collect({trinket:t.id},[])
          ok(r.stock[3]===was+1,t.name+' duplicate')
        }
      }
      const snap=JSON.stringify(p)
      saveBook.parse(snap)
      for(const mutate of [h=>h.relics.slot3='made.up',h=>h.essence[0]=-1,h=>h.relics.trinkets['ward.water'].rank=3]){
        const h=JSON.parse(snap);mutate(h)
        let rejected=false
        try{saveBook.parse(JSON.stringify(h))}catch{rejected=true}
        ok(rejected,'corrupt save accepted')
      }
      ok(panel.scrollWidth<=panel.clientWidth+2,'mobile workshop overflow')
      return '19 crafted items, upgrade caps, duplicate cores, save validation, mobile layout'
    """)
    run("""
      let t=100000;performance.now=()=>t
      ok(new Set(techniques.icons.map(i=>arsenalSprite(i[0],i[1]))).size===12,'distinct icons')
      window.assignArt=key=>{
        hotbarPanel(4);assignAbility(4,key);resume()
        ok(p.hotbar[4]===key,'manual slot')
        renderHotbar(t)
      }
      for(let cls=0;cls<3;cls++){
        p.i=cls;p.namedWeapons=[];p.weapon=null;p.path=-1
        const enemy=x=>({kind:'wolf',x:p.x+x,y:p.y,level:1,h:5000,max:5000,hit:0,next:0})
        for(const [id,w] of Object.entries(namedWeapons)){
          if(w.cls!==cls)continue
          equipNamedWeapon(id);resume()
          ok(namedWeapon()===w,id+' forge')
          const foes=enemies=[enemy(6),enemy(12),enemy(20),enemy(28)]
          faceVector(1,0)
          const hits=combatHits(foes)
          if(w.burst||w.lane||w.breach)ok(hits.length===(w.burst||id==='blackwake'?4:3),id+' spread')
          if(w.star){combatHits(foes);combatHits(foes)}
          t+=700;later.tick(t)
          if(w.thorn||w.star)ok(foes.some(f=>f.h<f.max),id+' follow-up')
          saveBook.parse(JSON.stringify(p))
        }
        for(let path=-1;path<3;path++){
          p.path=path;t+=18000
          const key=path<0?'classArt':'pathArt',a=abilityList()[key]
          const e=enemy(6);enemies=[e]
          e.dot={poison:a.id===11,stacks:3,ticks:4,value:3,wait:.2}
          assignArt(key)
          ok(a.open&&abilitySpec(key)&&castAbility(key),'cast '+a.name)
          ok(!castAbility(key),'cooldown '+a.name)
          if(a.id===6)hurtAmount(100,'earth')
          for(let j=0;j<18;j++){t+=100;later.tick(t)}
          ok(e.h<e.max,'damage '+a.name)
        }
      }
      saveBook.parse(JSON.stringify(p))
      return 'Nine weapon recipes and all twelve new techniques'
    """)
    run("""
      let n=0
      for(const d of dungeons){
        p.run=generateRun(d)
        const r=p.run.rooms.find(r=>r.kind==='boss')
        p.run.current=r.index;prepareRoom()
        const e=r.foes.find(f=>f.role===3)
        for(const turn of [1,4,7,10]){
          e.turn=turn
          ok(trials.cast(delve,e,100)&&trials.hint(delve),d.name)
          for(let step=0;step<5&&delve.signature;step++){
            trials.paint(delve);delve.shield=10;trials.tick(delve,2,performance.now())
          }
          ok(!delve.signature,d.name+' stuck')
          n++
        }
        e.turn=1;trials.cast(delve,e,1);heirlooms.interrupt(e)
        ok(!delve.signature,'stun '+d.name)
      }
      return n+' boss special sequences and 20 interrupts'
    """)
    run("""
      clearDelve();p.run=null
      const rows=[]
      const equip=i=>{p.relics.slot3=trinkets.items[i].id;p.relics.cooldowns={}}
      for(let cls=0;cls<3;cls++){
        p.i=cls;p.weapon=null;p.namedWeapons=[]
        equip(4);heirlooms.snare();ok(heirlooms.speed()<1,'snare')
        equip(5);dodgeUntil=performance.now()+560;abilityReady.dodge=performance.now()+4000
        heirlooms.evade();heirlooms.evade()
        ok(abilityReady.dodge===performance.now()+2400,'evade refund once')
        const e={x:p.x+8,y:p.y,h:500,max:500,level:1,kind:'imp',warn:{}}
        enemies=[e]
        equip(6);heirlooms.interrupt(e);later.tick(performance.now()+100)
        ok(e.h<500&&!e.warn,'lantern')
        equip(7);beginStrike(performance.now(),p,null,60)
        ok(last-performance.now()<attackDelay(),'miss recovery')
        equip(8);for(let j=0;j<3;j++)heirlooms.strike('fire',true)
        ok(heirlooms.cooldown('classArt')===.8&&heirlooms.cooldown('classArt')===1,'combo')
        equip(9);ok(heirlooms.strike('water')===1.2&&heirlooms.strike('storm')===1,'prism')
        equip(10);guardUntil=performance.now()+500;const old=p.x
        heirlooms.push(e);ok(Math.abs(p.x-old)<=10,'brace')
        equip(11);e.warn={};heirlooms.interrupt(e);ok(heirlooms.defense()===.8,'dusk')
        saveBook.parse(JSON.stringify(p))
      }
      return 'Trigger and cooldown checks with three classes'
    """)
    run("""
      const rng=Math.random;Math.random=randomStream(4362)
      const samples=[]
      for(const d of dungeons)for(let j=0;j<2000;j++){
        const pack=rollLoot(d,3);heirlooms.roll(d,pack)
        const eligible=heirlooms.sites.includes(d.id)
        ok(eligible||!pack.trinket,'wrong boss')
        ok(pack.relic.rolls.some(([id])=>id===3),'guaranteed core')
        if(eligible){
          let runs=1
          while(!pack.trinket&&runs<500){runs++;heirlooms.roll(d,pack)}
          ok(heirlooms.sites[trinkets.items.indexOf(trinkets.byId[pack.trinket])]===d.id,'wrong item')
          samples.push(runs)
        }
      }
      Math.random=rng;samples.sort((a,b)=>a-b)
      const mean=samples.reduce((a,b)=>a+b)/samples.length
      ok(mean>9.5&&mean<10.5,'distribution')
      return {n:samples.length,mean,median:samples[samples.length/2],p90:samples[Math.floor(samples.length*.9)]}
    """)
    assert not errors,errors
    b.close()
