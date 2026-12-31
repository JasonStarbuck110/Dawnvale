"""Audit interrupted story hand-ins against first victory, rematches and older saves.

Run with an optional output directory to keep synthetic transition saves.
The test moves directly to interaction points and supplies the finishing hits.
"""
from pathlib import Path
import json
import shutil
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1]) if sys.argv[1:] else None
if out:
    out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    page.add_init_script("window.requestAnimationFrame=()=>0")
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**', lambda r: r.fulfill(path=root/'Dawnvale.html', content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready', polling=100, timeout=90000)
    js = page.evaluate
    print(js("""()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg)}
      const reload=()=>start(readSave())
      const talk=i=>{
        resume()
        const g=npcAt(i)
        Object.assign(p,{x:g.x,y:g.y+56})
        interact()
        check(panel.querySelector('h1')?.textContent===towns[i][3],'giver '+i)
        return panel.textContent
      }
      const routing=i=>{
        check(mainObjective()===returnTo(i)&&goal()===npcAt(i),'routing '+[i,mainObjective()])
        journal()
        check(panel.textContent.includes(returnTo(i)),'journal '+i)
        resume()
      }
      const balance=()=>[p.gold,p.xp,p.pots,p.sp].join()
      const orders=xs=>xs.length?xs.flatMap(i=>orders(xs.filter(j=>j!==i)).map(o=>[i,...o])):[[]]
      draw=()=>{}
      begin(0);resume()
      const base=readSave()
      Object.assign(base,{l:60,xp:0,gold:0,pots:1,passage:7,visited:[...expeditionTowns],side:[3,3,3,3],southRoad:true})
      const promise=i=>({gold:i+1,xp:10+i,pots:i===2?3:0})
      function fixture(q,mask){
        const old=structuredClone(base)
        old.q=q;old.k=4
        if(!mask)delete old.promises
        for(let i=0;i<3;i++)if(mask&(1<<i))old.promises[i]=promise(i)
        return old
      }
      let reports=0
      // All subsets of historical receipts, even if earlier chapters
      // closed before the player could talk to the original giver.
      for(const q of [2,3,4,5]){
        for(let mask=0;mask<(q>=4?8:4);mask++){
          const people=[0,1,2].filter(i=>i===1&&q===2||(i!==2||q===5)&&mask&(1<<i))
          for(const order of orders(people)){
            const old=fixture(q,mask)
            if(q===5)old.passage=4
            if(q===2)old.passage=3
            start(old)
            let gold=0,xp=0,pots=1,chapter=q
            if(q===5)check(p.passage===7,'winner blocked')
            if(q===5&&mask&4)routing(2)
            for(const i of order){
              check(waitingAt(i),'no marker '+[q,mask,i])
              const text=talk(i)
              if(mask&(1<<i)){
                const r=promise(i);gold+=r.gold;xp+=r.xp;pots+=r.pots
                check(text.includes(storyNames[i]),'receipt '+[q,mask,i])
              }
              if(i===1&&chapter===2)chapter=3
              if(q>=4)check(!stories.active()||$('storyTitle').textContent==='A pocketful of crusts','stale scene')
              if(q===5&&i===0&&p.promises[2])check(text.includes('Captain Fern')&&!stories.welcome(),'early home')
              check(p.q===chapter&&!waitingAt(i),'chapter '+[q,mask,order,i])
              reload();talk(i);reload()
              check(p.gold===gold&&p.xp===xp&&p.pots===pots,'payment '+[q,mask,order,i])
            }
            if(q===2)check(p.q===3&&p.passage===4,'letter road')
            if(q===4)check(!!p.promises[2]===!!(mask&4),'Fern paid before boss')
            if(q===5)check(stories.welcome()&&mainObjective().includes('Father'),'missing supper')
            reports++
          }
        }
      }
      const missing=fixture(2,0)
      delete missing.k
      start(missing)
      check(!storyReady(1)&&objective().includes('0/4'),'missing counter')
      for(let n=0;n<4;n++)freeSlime()
      talk(1);check(p.q===3&&!p.gold,'legacy slimes')
      // A boss clear persisted before the follow-up contract write.
      const early=fixture(4,4)
      early.clears[10]=1
      early.expedition={jobs:{17:{count:0},18:{done:true},19:{prize:promise(0)}},tracking:17,ruins:[],bosses:[]}
      start(early)
      check(contractReady(17)&&!contractReady(18)&&goal()===npcAt(2),'lost ready job')
      const total=p.expedition.jobs[17].prize.gold+1
      reload();talk(2);reload()
      check(p.gold===total&&p.promises[2]&&!readyCount(4),'premature ending')
      window.audit={check,reload,talk,routing,balance,fixture}
      return reports+' report orders and legacy recovery passed'
    }"""),flush=True)
    print(js("""()=>{
      const {check,reload,talk,routing,balance,fixture}=window.audit
      const names=['Kit','Jory','Lark',null,'Bram','Perrin','Hal','Finn']
      const chat=i=>{
        const o=neighbors.find(n=>n.name===names[i])
        Object.assign(p,{x:o.x,y:o.y+38});neighborhood.chat(o)
        const btn=panel.querySelector('[data-local]:not([data-local="News from the reef"])')
        check(btn,'missing contact '+i);btn.click()
      }
      const actors=()=>{const a=[];townStories.collect(a,()=>true);return a.filter(o=>o.verb)}
      const use=o=>{
        Object.assign(p,{x:o.x,y:o.y})
        check(townStories.reach()===o,'out of reach '+[o.i,o.storyArt])
        townStories.use(o)
      }
      const fight=(first,interrupt)=>{
        resume();Object.assign(p,gateStep(dungeons[19]))
        gatePanel(19)
        check(stories.active()===first,'tower replay')
        if(first)$('skipScene').click()
        startRun(19)
        check(delve?.d.id===19,'castle locked')
        p.run.current=p.run.rooms.findIndex(r=>r.tag==='B');prepareRoom()
        const count=p.clears[19],boss=delve.room.foes.find(e=>e.role===3)
        boss.h=0;defeatFoe(boss)
        check(p.q===5&&p.clears[19]===count+1&&readSave().run.done,'boss clear')
        if(!interrupt){
          const finish=delve.victory;delete delve.victory;finish()
          check(stories.active()===first&&panel.textContent.includes('Gather loot'),'victory panel')
        }
        reload();leaveRun();reload()
        check(!stories.active()&&p.clears[19]===count+1&&!p.run,'interrupted ending')
      }
      const pay=()=>{
        routing(2)
        const g=p.gold,pots=p.pots
        const text=talk(2)
        check(text.includes(storyNames[2])&&text.includes('Briarbrook'),'missing Fern receipt')
        reload()
        check(!p.promises[2]&&p.gold===g+3&&p.pots===Math.min(POTION_CAP,pots+3),'Fern payment')
        const before=balance()
        check(talk(2).includes('footstep')||panel.textContent.includes('every step'),'Fern return')
        reload();check(before===balance(),'duplicate Fern receipt')
      }
      const supper=()=>{
        const before=balance()
        check(talk(0).includes('Knock three times'),'missing greeting')
        stories.home(true)
        check(stories.active()&&readSave().supper.knock,'home not saved')
        reload()
        check(!stories.active()&&!stories.welcome()&&before===balance(),'duplicate supper')
        check(talk(0).includes('Two cups')&&!stories.active(),'father repeat')
        resume()
      }
      const slots={}
      const stages=new Set()
      let routes=0
      // Interrupt every individual step and every pending local report.
      // Rotate the eight stories together, changing the order relative to
      // the castle, Fern's receipt and supper without deriving test counts
      // from the live journal.
      const lengths=[1,2,3,3,2,2,2,2]
      for(const phase of [0,1,2,3])for(const timing of [0,1,2]){
        const hero=fixture(4,4)
        hero.clears[10]=1;hero.shrineFlame=true
        if(phase===3){hero.l=75;hero.pots=POTION_CAP}
        start(hero)
        const all=actors()
        for(const [i,n] of lengths.entries()){
          if(i!==3){chat(i);$('localAccept').click()}
          const steps=all.filter(o=>o.i===i)
          check(steps.length===n,'steps '+i)
          const stop=Math.min(n,phase)
          for(const o of steps.slice(0,stop))use(o)
          stages.add([i,stop,timing].join())
        }
        const progress=JSON.stringify(p.townStories)
        save();reload()
        fight(true,timing===0)
        check(JSON.stringify(p.townStories)===progress,'lost local progress')
        check(talk(0).includes('Captain Fern')&&!stories.welcome(),'early meal')
        check(talk(1).includes('whistle'),'Mira return')
        resume()
        if(phase===0&&timing===0)slots.unpaid=readSave()
        if(timing>0)pay()
        if(timing===2)supper()
        if(phase===1){
          const debt=JSON.stringify(p.promises),home=JSON.stringify(p.supper),gold=p.gold
          fight(false,false)
          check(JSON.stringify(p.promises)===debt&&JSON.stringify(p.supper)===home&&p.gold===gold,'rematch changed ending')
        }
        const before=balance()
        for(const [i,n] of lengths.entries()){
          const steps=all.filter(o=>o.i===i)
          for(const o of steps.slice(phase)){
            neighborhood.book();panel.querySelector('[data-errand="'+i+'"]').click()
            check(panel.textContent.includes(o.hint),'wrong next step '+[i,o.verb])
            use(o)
          }
          neighborhood.book();panel.querySelector('[data-errand="'+i+'"]').click()
          if(i===3){
            check(panel.textContent.includes('Mara'),'survivor journal')
            use(actors().find(o=>o.storyArt==='mara'))
          }else{
            check(panel.textContent.includes('Report back to '+names[i]),'wrong contact '+i)
            chat(i)
            if(i===2)check(panel.textContent.includes('wedding party'),'recovery dialogue')
          }
          check(townStories.done(i)&&balance()===before,'local altered payout '+i)
        }
        reload()
        if(timing===0)pay()
        if(phase===0&&timing===0)slots.paid=readSave()
        if(timing!==2)supper()
        if(phase===0&&timing===0)slots.home=readSave()
        check(names.every((_,i)=>townStories.done(i))&&p.q===5&&p.supper,'ending')
        routes++
      }
      check(stages.size===75,'stage matrix')
      window.fixtures=slots
      return routes+' first victories, '+stages.size+' interruption cases and three rematch states passed'
    }"""),flush=True)
    if out:
        for name, data in js('fixtures').items():
            (out/(name+'.json')).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
    assert not errors, errors
    browser.close()
