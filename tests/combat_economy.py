"""Run on the built file. Pass a directory to export balancing tables and mobile previews."""
from pathlib import Path
import shutil, csv, sys, base64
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
    out=Path(sys.argv[1]) if len(sys.argv)>1 else None
    def table(name,rows):
        print(name,len(rows)-1,flush=True)
        if out:
            with (out/(name+'.csv')).open('w',newline='') as f:
                csv.writer(f,lineterminator='\n').writerows(rows)
    def shot(name):
        if out:
            t.screenshot(path=str(out/(name+'.png')))
    run("""
      window.ok=(v,m)=>{if(!v)throw Error(m)}
      begin(0);resume()
      for(const aff of affinity.types)for(const el of affinity.types){
        const {weak,resist}=affinity.table[aff]
        for(const role of [0,3]){
          const expected=el===weak?(role?1.15:1.25):el===resist?(role?.9:.8):1
          ok(elementFactor({aff,role},el).mult===expected,[aff,el,role])
          if(!role){p.ward=aff;ok(wardFactor(el)===expected,'free '+[aff,el])}
        }
      }
      p.ward='light';p.essence=Array(7).fill(2)
      const icons=new Set()
      for(const [i,item] of heirlooms.all.entries()){
        icons.add(heirlooms.icon(i).toDataURL())
        if(item.crafted){
          heirlooms.forge(i);heirlooms.equip(i)
          const weak=affinity.table[item.ward].weak
          for(const el of affinity.types)ok(wardFactor(el)===(el===weak?1.1:el===item.ward?.8:1),'crafted '+[item.id,el])
          ok(elementsPanel().includes('+10%'),'counter preview')
          heirlooms.equip(i);ok(wardFactor('shadow')===1.25,'ward restored')
        }else{
          const id=heirlooms.sites[i],bag={packs:[{trinket:item.id}]}
          ok(dropSprites(bag)[0]===heirlooms.icon(i),'first icon')
          heirlooms.collect(bag.packs[0],[])
          ok(dropSprites(bag)[0]===materialSprite(id,3),'duplicate icon')
          putDrop(p,bag.packs[0]);pickUpDrops()
          ok(p.relics.items[id].stock[3]===1,'core '+id)
        }
      }
      ok(icons.size===19,'unique trinkets')
      const dusk=heirlooms.all.findIndex(x=>x.id==='insignia.dusk-seal')
      heirlooms.equip(dusk);heirlooms.interrupt({warn:true})
      const until=p.relics.cooldowns['insignia.dusk-seal']
      ok(until>Date.now()&&heirlooms.defense()===.9,'guard')
      heirlooms.equip(dusk);ok(heirlooms.defense()===1,'remove')
      heirlooms.equip(dusk);heirlooms.interrupt({warn:true})
      ok(p.relics.cooldowns['insignia.dusk-seal']===until,'swap bypass')
      ok(saveBook.parse(JSON.stringify(p)).relics.cooldowns['insignia.dusk-seal']===until,'cooldown save')
      return 'Live affinity matrix, crafted wards, 19 icons, duplicate previews and cooldown persistence'
    """)
    def sheet(name,script):
        encoded=js(script)
        if out:
            (out/(name+'.png')).write_bytes(base64.b64decode(encoded.split(',')[1]))
    sheet('artificer',"""()=>{
      const image=document.createElement('canvas')
      image.width=640;image.height=192
      const g=image.getContext('2d');g.imageSmoothingEnabled=false
      g.fillStyle='#292d49';g.fillRect(0,0,640,192)
      for(let i=0;i<19;i++){
        const icon=heirlooms.icon(i)
        if(i>=12){
          const pixels=icon.getContext('2d').getImageData(0,0,16,16).data
          const hex=wilds.colors[wilds.elements.indexOf(heirlooms.all[i].ward)]
          ok(Array.from({length:256},(_,j)=>rgbHex(Array.from(pixels.slice(j*4,j*4+3)))).includes(hex),'ward color '+i)
        }
        g.drawImage(icon,i%10*64,Math.floor(i/10)*64,64,64)
      }
      for(let i=0;i<7;i++)g.drawImage(heirlooms.icon(i,true),i*64,128,64,64)
      return image.toDataURL()
    }""")
    sheet('poses',"""()=>{
      const image=document.createElement('canvas')
      image.width=61*7*3;image.height=54*9*3
      const g=image.getContext('2d');g.imageSmoothingEnabled=false
      for(let i=0;i<3;i++){
        begin(i);resume();p.weapon=['eclipse','dawnedge','horizon'][i]
        p.namedWeapons=[p.weapon];p.gear=[12,12];applyGear()
        for(const [j,face] of ['','Right','Back'].entries())for(let k=0;k<7;k++){
          const x=k*183,y=(i*3+j)*162
          g.fillStyle=(k+j+i)%2?'#303751':'#20243c';g.fillRect(x,y,183,162)
          g.drawImage(heroMotionFrame(face,k),x,y,183,162)
        }
      }
      return image.toDataURL()
    }""")
    table('relics',js("""()=>{
      begin(1);resume();p.hp=5
      const rows=[['Dungeon','Item','Rank','Power','HP','Defense']]
      const button=n=>panel.querySelector('[data-recipe="'+n+'"]')
      for(const {id,name} of dungeons){
        takeRelics({id,rolls:[['helm',1],[3,8],[2,7]]})
        const r=p.relics.items[id]
        relicBag(true,id)
        for(const slot of [0,1]){
          let last=[0,0,0]
          for(let rank=1;rank<=3;rank++){
            if(!slot||rank>1)button(slot).click()
            const now=relicBonus(id,slot)
            ok(r.rank[slot]===rank&&now.some((v,i)=>v>last[i])&&now.every((v,i)=>v>=last[i]),'rank '+[id,slot,rank])
            if(!id&&!slot)ok(now[0]===rank,'Whisker')
            last=now
            rows.push([name,relicTitle(id,slot),rank,...now])
          }
        }
        ok(button(5).disabled&&r.stock[3]===3&&!r.stock[2],'cost')
        const before=relicBonus(id,1)
        takeRelics({id,rolls:[['helm',1]]});relicBag(true,id)
        const awaken=button(5)
        ok(awaken&&!awaken.disabled&&awaken.closest('.relic-row').innerText.includes('4/4'),'preview')
        awaken.click();awaken.click()
        const after=relicBonus(id,1)
        ok(!button(5)&&!r.stock[3]&&r.radiant&&after[0]>before[0]&&after[1]>before[1],'awaken '+id)
        rows.push([name,relicTitle(id,1),3,...after])
        takeRelics({id,rolls:[['radiant',1],['helm',1],['ring',1]]})
        ok(r.stock[3]===3&&r.stock[2]===1,'duplicate')
      }
      ok(p.hp===5,'no free healing')
      const copy=saveBook.parse(JSON.stringify(p))
      copy.relics.items[0].refined=5
      let rejected=false
      try{saveBook.parse(JSON.stringify(copy))}catch{rejected=true}
      ok(rejected,'bad refine count')
      return rows
    }"""))
    table('loot',js("""()=>{
      const old=Math.random,rows=[['Dungeon','Drop','Samples','Mean','Median','P90']]
      Math.random=randomStream(121901)
      try{
        for(const d of dungeons)for(const [source,key,chance] of [[2,'ring',.35],[4,'ring',.08],[3,'radiant',.15]]){
          const counts=[]
          for(let i=0;i<2000;i++){
            let n=0
            do{
              ok(++n<500,'missing '+key)
              const rolls=rollLoot(d,source).relic.rolls
              if(source===3)ok([3,'helm'].every(k=>rolls.some(([v])=>v===k)),'boss guarantee')
              if(rolls.some(([v])=>v===key))break
            }while(true)
            counts.push(n)
          }
          counts.sort((a,b)=>a-b)
          const mean=counts.reduce((a,b)=>a+b)/counts.length
          ok(Math.abs(mean*chance-1)<.12,'drop distribution')
          rows.push([d.name,['','','Rare ring','Boss radiant','Vault ring'][source],counts.length,mean.toFixed(3),counts[999],counts[1799]])
        }
      }finally{Math.random=old}
      return rows
    }"""))
    table('weapons',js("""()=>{
      const rows=[['Class','Path','Level','Weapon tier','Style','Power','Power without skills','Delay ms','Field reach','Close 1','Close 4','Far 1','Weak 1']]
      let now=300000
      const real=Math.random,clock=performance.now
      performance.now=()=>now
      try{
        for(let i=0;i<3;i++){
          begin(i);resume()
          const id=['eclipse','dawnedge','horizon'][i],w=namedWeapons[id],{mat0,mat1,gold,core}=w.cost
          const stock=[mat0,mat1,0,core-1]
          p.gold=gold;p.relics.items[19]={stock,rank:[0,1]}
          equipNamedWeapon(id);ok(!namedOwned(id)&&p.gold===gold,'missing core')
          stock[3]++;p.gold--;equipNamedWeapon(id);ok(!namedOwned(id)&&stock[3]===2,'missing gold')
          p.gold++;equipNamedWeapon(id)
          ok(!p.gold&&stock.every(v=>!v)&&namedWeapon()===w,'exact cost')
          ok(saveBook.parse(JSON.stringify(p)).weapon===id,'save')
          equipNamedWeapon(id);ok(!namedWeapon(),'unequip')
          equipNamedWeapon(id);ok(namedWeapon()===w&&!p.gold,'free re-equip')
          resume()
          p.forms=[0,1,2];p.namedWeapons=Object.keys(namedWeapons).filter(k=>namedWeapons[k].cls===i)
          ok(p.namedWeapons.length===4,'class recipe count')
          const icons=new Set()
          for(const art of [0,1,2,3,4,5,6])icons.add(weaponArt.sprite(i,art,12).toDataURL())
          ok(icons.size===7,'weapon icons')
          for(const level of [60,75])for(const tier of [0,12])for(const path of [0,1,2]){
            p.l=level;p.gear[0]=tier;p.path=path;p.s=Array(3).fill(level-1);p.infusion='fire'
            for(const k of [0,1,2,...p.namedWeapons]){
              p.weapon=typeof k==='string'?k:null;p.form=p.weapon?0:k
              const style=weaponStyle()||weaponForms[i][0]
              p.skills=[0,0,0,0]
              const bare=stats()[0]
              p.skills=[6,6,6,6]
              const power=stats()[0],ms=attackDelay(),range=reach()
              ok(weaponPreview(style)===power+' power · '+ms+' ms · '+range+' reach','style preview')
              const simulate=(n,far,weak)=>{
                Math.random=randomStream(51627);later.clear();FX.clear()
                p.combo=0
                const start=now+=35000
                // Targets stay alive and stationary. Include delayed hits, exclude status ticks.
                const hp=1e7
                const targets=enemies=Array.from({length:n},(_,j)=>({x:p.x+(far?range-1:22)+j*6,y:p.y,aff:weak?'nature':'neutral',kind:'wolf',level,h:hp,max:hp}))
                faceVector(1,0)
                for(let t=0;t<30000;t+=ms){
                  now=start+t;later.tick(now)
                  for(const [e,d] of combatHits(targets))e.h-=d
                }
                later.tick(start+29999)
                return targets.reduce((a,e)=>a+hp-e.h,0)
              }
              const damage=[simulate(1,false,false),simulate(4,false,false),simulate(1,true,false),simulate(1,false,true)]
              ok(damage.every(v=>v>0),'no damage '+style[0])
              if(k==='horizon')ok(damage[2]>damage[0]*1.6,'distance')
              if(k==='dawnedge')ok(damage[1]===3*damage[0],'sweep')
              if(k==='eclipse')ok(damage[3]>damage[0]*1.45&&damage[1]===damage[0],'focus')
              rows.push([classes[i],disciplines[i][path][0],level,tier,style[0],power,bare,ms,range,...damage])
            }
          }
          later.clear();FX.clear()
        }
      }finally{Math.random=real;performance.now=clock}
      return rows
    }"""))
    run("""
      for(const i of [0,1,2]){
        begin(i);resume();p.path=1;p.skills=[6,6,6,6];p.l=60;p.hp=10
        p.run=generateRun(dungeons[2]);p.run.current=p.run.rooms.findIndex(r=>r.tag==='B')
        Object.assign(p.run,{x:160,y:157});prepareRoom()
        const e=delve.room.foes.find(v=>v.role===3)
        Object.assign(e,{x:160,y:129,h:20000,aff:'neutral'})
        for(let k=0;k<3;k++)combatHits([e])
        ok(p.hp===(i===2?10:22),'normal healing')
        const hp=p.hp
        combatHits([e]);ok(p.hp===hp&&trials.followUp(e)===.42,'guarded sustain')
        heirlooms.collect({trinket:'insignia.prism-seal'},[])
        heirlooms.strike('water');p.relics.slot3='insignia.prism-seal'
        const a={el:'fire'},opt={noCrit:true,followUp:true}
        const dmg=impact(e,1,a,opt)
        ok(dmg<=Math.round(stats()[0]*.42*1.08)&&delve.guard.hits===3,'follow-up guard')
        ok(heirlooms.strike('fire')===1.1,'passive consumed switch')
        delve.run.x+=23
        ok(trials.followUp(e)===1&&delve.guard.hits===0,'move opens guard')
        combatHits([e]);ok(p.hp===hp+(i===2?0:4),'healing restored')
        clearDelve()
      }
      return 'Shield, Water, Paladin, movement and Prism Seal'
    """)
    table('gear',js("""()=>{
      const rows=[['Class','Style','Tier','Item','Power change','Defense change','Resin','Hide','Wing','Ore','Moonstone','Crystal']]
      for(let i=0;i<3;i++){
        begin(i);resume();p.l=60;p.forms=[0,1,2];p.form=1;p.bag.stock.fill(500)
        for(let tier=1;tier<=12;tier++)for(let slot=0;slot<2;slot++){
          const stock=[...p.bag.stock],stats0=stats()
          inventory('craft')
          const btn=panel.querySelector('[data-bag=make-1]'),preview=btn.closest('.bag-row').innerText
          ok(!btn.disabled&&preview.includes(gear(slot,tier)),'ready')
          btn.click();btn.click()
          const used=stock.map((v,k)=>v-p.bag.stock[k])
          ok(p.bag.owned[slot].filter(t=>t===tier).length===1,'single craft')
          const cost=used.reduce((a,b)=>a+b)
          if(tier>=4)ok(cost>=rows.at(-2).slice(-6).reduce((a,b)=>a+b),'decreasing cost')
          inventory('gear');panel.querySelector('[data-bag=equip-'+slot+'-'+tier+']').click()
          const delta=stats().map((v,k)=>v-stats0[k])
          ok(preview.includes('+'+(slot?delta[2]+' defense':delta[0]+' power')+' vs worn'),'gear compare')
          rows.push([classes[i],weaponStyle()[0],tier,gear(slot,tier),delta[0],delta[2],...used])
        }
      }
      return rows
    }"""))
    table('markets',js("""()=>{
      begin(1);resume()
      p.gold=999;p.l=60;p.visits.fill(1)
      p.bag.stock.fill(1)
      for(const d of dungeons)takeRelics({id:d.id,rolls:[[0,1],[1,1],[2,1],[3,1]]})
      const rows=[['Region','Location','Stall','Item','Buy','Sell']],prices=new Map()
      const cards=()=>[...panel.querySelectorAll('.ware')].map(e=>[e.querySelector('.ware-name').textContent,Number(e.querySelector('.price').textContent)])
      const inspect=(location,point)=>{
        const stall=panel.querySelector('.sign span').textContent,goods=cards()
        if(!prices.size){
          panel.querySelector('[data-tab=sell]').click()
          for(const [item,price] of cards())prices.set(item,price)
          ok(prices.size===86,'salvage price count '+prices.size)
        }
        for(const [item,buy] of goods){
          const sell=prices.get(item)||0
          ok(buy>sell&&buy>0,'resale '+item)
          rows.push([biomes[region(point.x,point.y)]?.[4]||'Briar Meadows',location,stall,item,buy,sell||''])
        }
        resume()
      }
      for(const d of doors.filter(d=>d.kind==='shopfront')){
        enterRoom(d);inside.y=68;draw(performance.now());useRoom()
        inspect(towns[d.i][2],{x:towns[d.i][0],y:towns[d.i][1]});leaveRoom()
      }
      for(const [i,v] of traders.entries()){
        Object.assign(p,{x:v.x,y:v.y+45});draw(performance.now());interact()
        inspect(v.name+' #'+(i+1),v)
      }
      ok(rows.length===351,'merchant count')
      return rows
    }"""))
    run("""
      begin(0);resume();p.l=60;p.path=0;p.s=[59,59,59];p.skills=[6,6,6,6];p.gold=62
      p.bag.stock.fill(5);p.gear=[10,8];p.bag.owned=[[0,10],[0,8]]
      takeRelics({id:19,rolls:[[0,7],[1,5],[3,2],['helm',1]]})
      applyGear();draw(performance.now());weaponStylePanel()
      window.fit=()=>ok(panel.scrollWidth<=panel.clientWidth+1,'overflow '+innerWidth)
      fit();panel.querySelectorAll('.weapon-row')[6].scrollIntoView({block:'center'})
      return 'Preview'
    """)
    shot('weapons')
    js("relicBag(true,19);fit()")
    shot('relics')
    js("p.essence=Array(7).fill(2);heirlooms.open();fit();panel.querySelectorAll('article')[12].scrollIntoView({block:'center'})")
    shot('wards')
    for w,h in [(320,568),(568,320),(1280,720)]:
        t.set_viewport_size(dict(width=w,height=h))
        js('weaponStylePanel();fit();relicBag(true,19);fit();heirlooms.open();fit()')
    assert not errors,errors[:3]
    print('Layout and runtime checks passed')
