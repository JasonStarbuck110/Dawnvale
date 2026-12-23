"""Verify gameplay cue selection independently of browser autoplay policy."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**', lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready')
    print(page.evaluate("""()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg)}
      const events=[],real=sound.fx
      sound.fx=(name,...args)=>{
        check(effectRanges[name],'missing '+name)
        events.push(name)
      }
      const take=()=>events.splice(0)
      const expected=['castFire','castWater','castStorm','castSteel','castHoly','castBlade','castArrow','castArrow','castPoison']
      for(let cls=0;cls<3;cls++){
        begin(cls);resume();enemies=[]
        for(let path=-1;path<3;path++){
          p.path=path;p.skills=[3,3,3,3];last=0;take()
          attack()
          const cue=path<0?['bolt','sword','arrow'][cls]:expected[cls*3+path]
          check(take()[0]===cue,'attack '+cue)
          attack();check(!take().length,'attack cooldown')
        }
      }
      const all=[...classSpells.flat(),...pathSpells.flat()]
      for(const a of all){
        foley.cast(a)
        check(take().length,a.name)
      }
      begin(0);resume();enemies=[]
      const q=rangesOfHills[0]
      Object.assign(p,{x:q[0]+80*tileUnit,y:q[1]+(q[3]+34)*tileUnit,l:60,path:0,skills:[3,3,3,3]})
      take()
      check(!castAbility('path3')&&!take().length,'no target')
      check(castAbility('utility')&&take().includes('castWard'),'Mana Ward')
      check(!castAbility('utility')&&!take().length,'spell cooldown')
      enemies=[{kind:'slime',x:p.x+10,y:p.y,h:5000,level:1}]
      check(castAbility('path4')&&take().join()==='castFire','Meteor cast')
      later.tick(performance.now()+900)
      check(take().includes('castBlast'),'Meteor impact')
      let now=performance.now()
      const families=new Set()
      for(const kind of Object.keys(foeStats)){
        startFall({kind,x:p.x,y:p.y},now+=250)
        families.add(take()[0])
      }
      check(families.size===20&&!families.has('fall'),'distinct field deaths')
      now+=250
      for(const kind of ['bat','slime','goblin'])startFall({kind,x:p.x,y:p.y},now)
      check(take().length===2,'crowd limit')
      for(const d of dungeons){
        p.run=generateRun(d);prepareRoom();take()
        for(let role=0;role<4;role++){
          startFall(newFoe(d,role,160,100),now+=250)
          const cues=take(),foe=d.foes[role]
          check(cues.length===(role===3?2:1)&&!cues.includes('fall'),foe)
          check(cues.includes('fallBoss')===(role===3),foe)
          if(foe==='King Slime')check(cues[0]==='fallKing',foe)
          if(foe==='Demon Lord')check(cues[0]==='fallDemon',foe)
        }
      }
      clearDelve();p.run=null;take()
      const walk=(x,y,dist=16)=>{
        Object.assign(p,{x,y})
        foley.step(p,x-dist,y,now+=300)
        return take().join()
      }
      check(!walk(9000,9510,0),'idle')
      check(walk(9000,9510)==='stepWood','bridge')
      check(walk(9000,9750)==='stepSplash','water')
      p.voyage={boat:true};check(!walk(9000,9750),'boat');p.voyage=null
      check(walk(15750,1770)==='stepSnow','snow')
      const floors=new Set()
      for(let x=1500;x<9000;x+=83)floors.add(walk(x,10650))
      for(const name of ['stepGrass','stepGrass2','stepDirt','stepStone'])
        check(floors.has(name),name+' missing in '+[...floors])
      enterRoom(doors.find(d=>d.i===0))
      inside.x=27;take()
      moveRoom(-1,0,.05);check(!take().length,'blocked against wall')
      moveRoom(1,0,.05);check(take().join()==='stepWood','wood floor')
      for(let i=0;i<10;i++)moveRoom(1,0,.05)
      check(!take().length,'step rate limit')
      sound.fx=real
      return 'Passed all paths, '+all.length+' abilities, delayed impact, 100 enemy deaths and movement'
    }"""))
    assert not errors,errors
    browser.close()
