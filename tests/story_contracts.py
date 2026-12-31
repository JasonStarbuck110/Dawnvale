"""Exercise regional completion orders, including pre-accepted and prior clears."""
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page()
    page.add_init_script("window.requestAnimationFrame=()=>0")
    errors = []
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html', content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready',polling=100,timeout=90000)
    print(page.evaluate("""()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg)}
      const talk=i=>{
        const giver=npcAt(i)
        Object.assign(p,{x:giver.x,y:giver.y+56})
        questConversation(i)
      }
      const kill=e=>{e.h=0;fieldKill(e,performance.now())}
      const orderings=ids=>ids.length?ids.flatMap(n=>orderings(ids.filter(x=>x!==n)).map(a=>[n,...a])):[[]]
      draw=()=>{}
      for(const prior of [false,true]){
        begin(0);resume()
        Object.assign(p,{q:5,l:60,passage:7,visited:[...expeditionTowns]})
        passages.load();spawnEnemies()
        for(const [region,town] of expeditionTowns.entries()){
          const base=region*4
          for(let id=base;id<base+4;id++){
            const j=expeditionJobs[id]
            check(giverFor(id)===town,'giver '+id)
            const early=prior&&j.type!=='hunt'
            if(!early){acceptExpedition(id);resume();check(!contractReady(id),'early '+id)}
            if(j.type==='boss'){
              const boss=enemies.find(e=>e.miniboss===j.id)
              check(boss&&boss.name===j.title&&(early||goal()===boss),'guardian '+id)
              kill(boss)
            }else if(j.type==='hunt'){
              for(let n=0;n<j.target;n++){
                const foe=goal()
                check(foe?.h>0&&foe.miniboss==null&&expeditionRegion(foe.X,foe.Y)===region,'patrol '+id+' '+n)
                kill(foe)
              }
            }else if(j.type==='ruin'){
              const ward=j.id
              check(early||dist(goal(),at(ruins[ward]))===0,'ruin '+id)
              Object.assign(p,at(ruins[ward]));ruinPanel(ward)
              const order=[ward%3,(ward+1)%3,(ward+2)%3]
              for(const n of (ward%2?order.reverse():order))pressRuinRune(ward,n)
              resume()
            }else{
              check(early||goal()===dungeons[j.id],'gate '+id)
              p.clears[j.id]=1;completeExpeditions()
            }
            if(early){
              check(!contractReady(id),'unaccepted '+id)
              acceptExpedition(id);resume()
            }
            check(contractReady(id)&&goal()===npcAt(town)&&objective()===returnTo(town),'route '+id)
            expeditionPanel(region)
            const row=panel.querySelectorAll('.expedition-job')[id-base]
            const prize=p.expedition.jobs[id].prize
            check(row.textContent.includes(j.title)&&row.textContent.includes(returnTo(town))&&
              row.textContent.includes(prize.gold+' gold')&&row.textContent.includes(prize.xp+' XP'),'journal '+id)
            resume()
          }
          const gold=p.gold
          const expected=Object.values(p.expedition.jobs).filter(j=>!j.done).reduce((sum,j)=>sum+j.prize.gold,0)
          talk(expeditionTowns[(region+1)%7])
          check(p.gold===gold&&readyCount(region)===4,'wrong region '+region)
          talk(town)
          check(p.gold===gold+expected&&!readyCount(region),'wrong sum '+region)
          for(let i=0;i<4;i++)check(panel.querySelector('.quest-receipt').textContent.includes(expeditionJobs[base+i].title),'receipt '+(base+i))
          resume()
        }
        start(readSave());resume()
        check(!enemies.some(e=>e.miniboss!=null),'guardian respawn')
        const gold=p.gold
        for(const i of expeditionTowns)talk(i)
        check(gold===p.gold,'duplicate')
      }
      // Exhaust the four independent job orders in each region. Use synthetic
      // completions here, after testing the field and ward handlers above.
      let cases=0
      for(const [r,town] of expeditionTowns.entries()){
        for(const order of orderings([0,1,2,3])){
          const base=4*r
          p.expedition={jobs:{},ruins:[],bosses:[],tracking:-1}
          p.clears[expeditionDungeons[r]]=0
          for(const offset of order)p.expedition.jobs[base+offset]={count:0,done:false}
          const gold=p.gold
          let total=0
          for(const [n,offset] of order.entries()){
            const id=base+offset,j=expeditionJobs[id]
            if(j.type==='boss')p.expedition.bosses.push(j.id)
            if(j.type==='dungeon')p.clears[j.id]=1
            if(j.type==='ruin')p.expedition.ruins.push(j.id)
            if(j.type==='hunt')p.expedition.jobs[id].count=j.target
            completeExpeditions()
            check(readyCount(r)===n+1&&gold===p.gold,'premature payment '+id)
            total+=p.expedition.jobs[id].prize.gold
          }
          talk(town);talk(town)
          check(gold+total===p.gold&&readyCount(r)===0,'settlement '+town+' '+order)
          cases++
        }
      }
      // All seven outdoor givers can owe both a story or road payout and
      // any subset of four job prizes. Verify a single itemized receipt.
      let grouped=0
      for(const [r,town] of expeditionTowns.entries()){
        for(let mask=0;mask<16;mask++){
          const story=town<3
          const name=story?storyNames[town]:errands[town-4][2]
          const jobs={}
          Object.assign(p,{q:story?[2,2,5][town]:4,k:4,side:[0,0,0,0],
            passage:7,promises:{},gold:0,xp:0,l:60,sp:0,pots:0,
            expedition:{jobs,ruins:[],bosses:[],tracking:-1}})
          if(story)p.promises[town]={gold:3,xp:12,pots:town===2?3:0}
          else p.side[town-4]=2
          let gold=story?3:12,xp=story?12:storyXP(60,.85)
          for(let i=0;i<4;i++)if(mask&(1<<i)){
            const id=4*r+i
            const prize={gold:i+5,xp:i+3}
            jobs[id]={count:expeditionJobs[id].target,prize}
            gold+=prize.gold;xp+=prize.xp
          }
          talk(town)
          const receipt=panel.querySelector('.quest-receipt').textContent
          check(receipt.includes(name)&&!waitingAt(town),'missing report '+[town,mask])
          for(let i=0;i<4;i++)check(receipt.includes(expeditionJobs[4*r+i].title)===!!(mask&(1<<i)),'group '+[town,mask,i])
          const stored=readSave()
          talk(town)
          for(const record of [stored,p])check(record.gold===gold&&record.xp===xp&&record.sp===(story?0:1)&&
            record.pots===(town===2?3:0),'mixed payment '+[town,mask])
          grouped++
        }
      }
      const old=readSave()
      old.q=5;delete old.promises;delete old.supper;delete old.farewell
      start(old)
      const gold=p.gold
      talk(2);talk(0)
      check(stories.welcome()&&p.gold===gold,'old winner paid twice')
      for(let i=0;i<4;i++){
        p.side[i]=2;talk(i+4)
        check(!stories.active()&&p.side[i]===3,'late errand '+i)
      }
      check(p.gold===gold+48,'late payout')
      // An early winner from before road flags may still have every errand
      // outstanding. Vary the last four hand-ins across a saved, mixed board.
      const fixture=readSave()
      delete fixture.passage
      delete fixture.townStories
      delete fixture.supper
      delete fixture.promises
      fixture.side=[2,2,2,2]
      fixture.track=-1
      fixture.expedition={jobs:{},bosses:[0,1,2,3,4,5,6],ruins:[],tracking:-1}
      for(let r=0;r<7;r++)fixture.expedition.jobs[4*r+3]={prize:{gold:5,xp:3},done:false}
      const contacts=['Kit','Jory','Lark',null,'Bram','Perrin','Hal','Finn']
      const chat=i=>{
        const giver=neighbors.find(n=>n.name===contacts[i])
        Object.assign(p,{x:giver.x,y:giver.y+38})
        neighborhood.chat(giver)
        const button=panel.querySelector('[data-local]:not([data-local="News from the reef"])')
        check(button,'missing local contact '+i)
        button.click()
      }
      let returns=0
      for(const order of orderings([4,5,6,7])){
        start(structuredClone(fixture))
        check(p.passage===7,'old winner lost roads')
        const steps=[]
        townStories.collect(steps,()=>true)
        const tasks=steps.filter(o=>o.verb&&o.storyArt!=='trail')
        const original=p.gold
        const itinerary=[order[0],1,order[1],3,order[2],2,order[3],0]
        for(const i of itinerary){
          if(i!==3){
            chat(i);$('localAccept').click()
            check(!townStories.done(i)&&p.townStories[i]===1,'accept local '+i)
          }
          for(const step of tasks.filter(o=>o.i===i)){
            Object.assign(p,{x:step.x,y:step.y})
            check(townStories.reach()===step,'field '+[i,step.storyArt,surface(p),p.townStories[i]])
            townStories.use(step)
          }
        }
        start(readSave())
        for(const i of itinerary.reverse()){
          if(i===3){
            const final=[]
            townStories.collect(final,()=>true)
            const survivor=final.find(o=>o.storyArt==='mara')
            check(survivor,'Mara missing')
            Object.assign(p,{x:survivor.x,y:survivor.y})
            townStories.use(survivor)
            check(townStories.done(3),'last watch')
            continue
          }
          const before=p.gold
          const report=()=>{
            check(townStories.journal().includes('Report back to '+contacts[i]),'local journal '+i)
            chat(i)
            check(townStories.done(i),'local hand-in '+i)
          }
          if(returns%2===0)report()
          const job=4*expeditionTowns.indexOf(i)+3
          trackExpedition(job)
          check(goal()===npcAt(i)&&objective()===returnTo(i),'mixed tracking '+i)
          talk(i)
          check(!stories.active()&&panel.textContent.includes(expeditionJobs[job].title),'mixed receipt '+i)
          if(i>=4)check(panel.textContent.includes(errands[i-4][2]),'late errand receipt '+i)
          if(i===0&&returns%3===0){stories.home(true);check(!!p.supper,'home before local')}
          if(returns%2===1)report()
          check(p.gold===before+5+(i>=4?12:0),'mixed sum '+i)
          start(readSave())
          check(townStories.done(i)&&!waitingAt(i),'lost mixed hand-in '+i)
        }
        if(!p.supper){talk(0);stories.home(false)}
        check(p.supper&&p.q===5&&p.gold===original+83&&p.side.every(n=>n===3),'return order '+order)
        returns++
      }
      return returns+' delayed cross-town routes, '+grouped+' mixed receipts, old winners, '+cases+' contract orders, all seven guardians and wards before and after acceptance, reloads and receipts passed'
    }"""))
    assert not errors,errors
    browser.close()
