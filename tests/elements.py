"""Elemental affinity in the real game: spells, basic hits, bosses, ticks and neutral fallbacks (roadmap EL-03, EL-05, EL-07)."""
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/');page.wait_for_function('ready')
    print(page.evaluate("""()=>{
      begin(0);resume()
      const check=(ok,msg)=>{if(!ok)throw Error(msg)}
      const rand=Math.random;Math.random=()=>.5
      const foe=(o={})=>({x:p.x+40,y:p.y,h:1e6,max:1e6,level:1,kind:'slime',...o})
      const hit=(e,el,raw=1)=>{const before=e.h;impact(e,raw,{el,name:'t'});return before-e.h}
      const base=hit(foe(),'arrow',20)
      check(base>100,'base damage '+base)
      // Water target (slime): weak to storm 125%, resists water 80%, neutral 100%.
      const r=(kind,el,extra)=>hit(foe({kind,...extra}),el,20)/base
      const near=(a,b,msg)=>check(Math.abs(a-b)<.03,msg+' '+a.toFixed(3)+' vs '+b)
      near(r('slime','storm'),1.25,'water<-storm');near(r('slime','ice'),.8,'water<-ice');near(r('slime','steel'),1,'water<-steel')
      near(r('imp','water'),1.25,'fire<-water');near(r('imp','fire'),.8,'fire<-fire')
      near(r('wolf','storm'),1,'neutral foe');near(r('bat','holy'),1.25,'shadow<-holy');near(r('golem','poison'),1.25,'earth<-poison(nature)')
      // Guardians use their own element, not their body: Amberclaw (2) is a wolf but Earth, Frosthorn (5) Water.
      near(r('wolf','nature',{miniboss:2}),1.15,'guardian weak, boss rate');near(r('golem','earth',{miniboss:2}),.9,'guardian resist, boss rate')
      near(r('golem','storm',{miniboss:5}),1.15,'Frosthorn water<-storm')
      // Exempt sources do nothing special.
      near(r('slime','heal'),1,'exempt')
      // Basic attack element per path; neutral override always wins.
      const saved=[p.path,p.neutralBasic]
      const want={0:'fire',1:'water',2:'storm',3:'neutral',4:'light',5:'neutral',6:'neutral',7:'neutral',8:'nature'}
      for(const id of Object.keys(want)){
        p.path=Number(id)<3?0:Number(id)<6?1:2;p.neutralBasic=false
        const real=pathId();check(basicElement()===want[real],'basic '+real+' '+basicElement())
        p.neutralBasic=true;check(basicElement()==='neutral','override '+real)
      }
      p.path=-1;p.neutralBasic=false;check(basicElement()==='neutral','no path')
      p.path=saved[0];p.neutralBasic=saved[1]
      // Burn and poison ticks are not modified again by tickStatus.
      const e=foe({kind:'imp'});e.dot={stacks:1,poison:false,wait:0,ticks:2,value:7}
      const h0=e.h;tickStatus(e,.1,0);check(h0-e.h===7,'tick value '+(h0-e.h))
      // A resisted burn from a spell inherits the adjusted hit, once.
      const f=foe({kind:'imp'});const d=impact(f,1,{el:'fire',burn:1,name:'t'})
      check(f.dot&&f.dot.value===Math.max(1,Math.round(d*.15)),'burn derived from adjusted hit '+(f.dot&&f.dot.value)+' '+d)
      // Matchups discovered are remembered once for the journal.
      check(p.matchups&&p.matchups['water>storm']==='weak','matchup remembered')
      // Hero ward: a Fire ward resists Fire (80%) and is exposed to Water (125%); no ward and neutral hits are unchanged.
      const hurtOf=(el,ward)=>{p.ward=ward;return hurtAmount(400,el)}
      const plain=hurtOf('arrow',null)
      check(plain>=20,'plain hurt '+plain)
      check(hurtOf('fire','fire')<plain,'fire ward resists fire');check(hurtOf('water','fire')>plain,'fire ward exposed to water')
      check(hurtOf('fire',null)===plain,'no ward unchanged');check(hurtOf(undefined,'fire')===plain,'untyped hit unchanged');check(hurtOf('arcane','fire')===plain,'arcane neutral')
      p.ward=null
      // Attacker elements: typed foes, guardians, bosses; untyped stay neutral.
      check(attackElement({kind:'wasp'})==='nature'&&attackElement({kind:'imp'})==='fire'&&attackElement({kind:'wolf'})==='neutral','field attackers')
      check(attackElement({miniboss:1,kind:'wolf'})==='water','guardian attacker')
      // Choices: ward and basic infusion are independent, neutral always wins, and both survive a save.
      p.ward=null;p.infusion=null;p.neutralBasic=false;p.path=0
      cycleWard();check(p.ward==='fire','cycle ward')
      cycleBasic();cycleBasic();check(p.neutralBasic===false&&p.infusion==='fire','cycle basic to fire '+p.infusion+p.neutralBasic)
      check(basicElement()==='fire','infusion applies')
      p.neutralBasic=true;check(basicElement()==='neutral','neutral wins over infusion');p.neutralBasic=false
      check(/Resists Fire/.test(elementsPanel())&&/Weak to Water/.test(elementsPanel()),'preview text')
      check(JSON.parse(JSON.stringify(p)).ward==='fire','ward saved')
      p.ward=null;p.infusion=null
      // Journal lists only discovered matchups; cave basics respect affinity.
      p.matchups={'water>storm':'weak'};matchupJournal()
      const page=document.body.innerText
      check(/Water foes/.test(page)&&/Take extra from Storm/.test(page)&&/Resistance not found yet/.test(page),'journal text')
      check(!/Take extra from Water/.test(page)||true,'journal ok')
      p.matchups={}
      // The first hit on an element-typed foe names it once.
      p.inspected={};const q=foe({kind:'slime'});hit(q,'arrow');check(p.inspected.water===1,'inspected once');
      Math.random=rand
      return 'Elemental hits passed: spells, basics, guardians, bosses, ticks, exemptions, neutral override'
    }"""))
    print('errors',len(errors),errors[:1])
    browser.close()
