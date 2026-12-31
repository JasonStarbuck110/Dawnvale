"""Accelerated story integration. Pass a directory for captures and a test save."""
import json, shutil, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1]) if sys.argv[1:] else None
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True,has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready')
    js = page.evaluate
    js("""()=>{
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
      window.visit=i=>{
        resume()
        const giver=npcAt(i)
        Object.assign(p,{x:giver.x,y:giver.y+56})
        questConversation(i)
      }
      window.errand=j=>{
        visit(j+4);accept(j)
        Object.assign(p,at(errands[j]));interact()
        check(p.side[j]===2,'pick up '+j)
        visit(j+4)
        check(p.side[j]===3,'return '+j)
      }
      window.scene=(title,skip=false)=>{
        check(stories.active()&&$('storyTitle').textContent===title,'expected '+title+' found '+$('storyTitle').textContent)
        const text=[]
        while(stories.active()){
          check(text.length<8,'never finished '+title)
          const box=$('storyScene')
          check(box.scrollWidth<=box.clientWidth+1&&box.scrollHeight<=box.clientHeight+1,'overflow '+title+' '+text.length+' '+box.scrollHeight+'/'+box.clientHeight)
          check(musicCatalog[stories.music()],'missing theme '+title)
          text.push($('storyLine').textContent)
          $(skip?'skipScene':'nextScene').click()
        }
        check(!panel.hidden&&!overlay.hidden,'missing panel '+title)
        return text.join(' ')
      }
      window.archives=()=>{
        stories.memories()
        const snapshot=JSON.stringify(p),stored=localStorage.getItem(key)
        const buttons=panel.querySelectorAll('button.wide')
        for(const btn of buttons){
          btn.click()
          scene(btn.querySelector('span').firstChild.textContent)
        }
        check(JSON.stringify(p)===snapshot&&localStorage.getItem(key)===stored,'replay mutated progress')
        return buttons.length
      }
    }""")
    def capture(name):
        if out:
            page.locator('#storyScene').screenshot(path=out/(name+'.png'))
    for i,(w,h) in enumerate([(390,844),(667,320),(1280,720)]):
        page.set_viewport_size({'width':w,'height':h})
        page.emulate_media(reduced_motion='reduce' if i!=1 else 'no-preference')
        js("""i=>{
          begin(i);window.watch=title=>scene(title,i===1)
          visit(0);watch('A letter at sunrise')
          p.bag.ironHook='bare';visit(0);resume()
          Object.assign(p,{x:4778,y:12885});flood.pull()
          flood.draining(performance.now()+2500)
          watch('Dry feet')
          errand(0);watch('Three strokes')
          errand(1);watch('Under the bark')
          visit(1);watch('The sun mark')
          if(i!==1){visit(0);watch('At the kitchen door')}
          for(let j=0;j<4;j++)freeSlime()
          visit(1);watch('Four little voices')
          if(i===1){
            check(p.passage===3,'road opened before letter return')
            visit(4);visit(0);watch('At the kitchen door')
          }
          check(p.passage===4,'Rosehaven road')
          if(i===2)p.clears[10]=1
          visit(2)
        }""",i)
        if not i:
            page.keyboard.press('ArrowRight')
            page.keyboard.press('ArrowRight')
            capture('fountain')
        js("""i=>{
          watch('The silent fountain')
          if(i!==2){
            check(!p.shrineFlame&&p.passage===4,'premature flame')
            resume();draw(performance.now())
            p.clears[10]=1;visit(2)
          }
          check(!stories.active()&&p.shrineFlame&&p.passage===5,'flame')
          errand(2);watch('Through the snow')
          errand(3);watch('The last crossing')
          if(i!==1){
            visit(0);watch('A pocketful of crusts')
            visit(0);check(!stories.active(),'repeat farewell')
          }
          resume();Object.assign(p,gateStep(dungeons[19]))
          p.l=59;gatePanel(19);check(!stories.active()&&panel.textContent.includes('Requires level 60'),'early tower')
          p.l=60;gatePanel(19);watch('The last morning')
          gatePanel(19);check(!stories.active(),'repeat gate')
          startRun(19);check(delve?.d.id===19,'enter')
          p.run.current=p.run.rooms.findIndex(r=>r.tag==='B');prepareRoom()
          const boss=delve.room.foes.find(e=>e.role===3)
          boss.h=0;defeatFoe(boss)
          check(readSave().q===5&&p.promises[2]&&p.clears[19]===1,'victory')
          const finish=delve.victory;delve.victory=null;finish()
        }""",i)
        if i==2:
            page.keyboard.press('ArrowRight')
            page.keyboard.press('ArrowRight')
            capture('echo')
        js("""i=>{
          watch('The answer')
          check(panel.textContent.includes('Gather loot'),'missing loot')
          if(i===1)start(readSave())
          leaveRun();visit(0)
          check(!stories.welcome()&&goal()===npcAt(2),'premature homecoming')
          const gold=p.gold
          visit(2);visit(2)
          check(p.gold===gold+3&&!p.promises[2]&&mainObjective().includes('Father'),'Fern payment')
          journal();panel.querySelector('button.wide[onclick*="trackHome"]').click()
          check(goal()===npcAt(0),'journal route home')
          if(i!==1){
            p.neighbors[0]={met:[1,1],done:true,choice:1}
            p.calendar.keepsakes[1]={town:0,slot:0,day:3,year:1}
          }
          visit(0)
          panel.querySelectorAll('button[onclick^="stories.home"]')[i%2].click()
          check(!!readSave().supper&&!goal(),'homecoming not saved')
        }""",i)
        if not i:
            page.tap('#nextScene');page.tap('#nextScene')
            capture('supper')
        js("""i=>{
          const words=watch('A light in the kitchen')
          check(panel.textContent.includes('Keep exploring'),'credits')
          if(i!==1)check(words.includes('lake blue')&&words.includes('Firefly Night')&&words.toLowerCase().includes(classes[i].toLowerCase()),'personalization '+words)
          resume();start(readSave());visit(0)
          check(!stories.active()&&!stories.welcome(),'homecoming repeated')
          check(archives()===(i===1?13:14),'archive length')
          p.calendar.keepsakes={};p.neighbors={}
          stories.play('supper')
          const replay=scene('A light in the kitchen')
          check(replay.includes(i===1?'two cups':'Firefly Night'),'lost original ending')
        }""",i)
        if out and not i:
            (out/'post-victory.json').write_text(json.dumps(js('readSave()'),indent=2)+'\n')
        assert not errors,errors
        print(w,h,'passed',flush=True)
    browser.close()
