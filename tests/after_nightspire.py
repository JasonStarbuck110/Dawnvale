"""Victory journal, field pins, the blue post and level-cap economy.

Run with an optional output directory to capture the game at phone and desktop sizes.
Uses isolated synthetic saves and moves the hero to each interaction.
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
    page = browser.new_page(viewport={'width':390, 'height':844}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.add_init_script("window.requestAnimationFrame=()=>0")
    page.route('http://local.test/**', lambda r: r.fulfill(path=root/'Dawnvale.html', content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready', polling=100, timeout=90000)
    js = page.evaluate
    def load(name):
        js("data=>start(data)",json.loads((root/'docs/story/saves'/(name+'.json')).read_text()))
    js("""()=>{
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
      window.clickText=word=>{
        const b=[...panel.querySelectorAll('button')].find(b=>b.textContent.includes(word))
        check(b,'no button for '+word)
        b.click()
      }
      window.pins=which=>[...panel.querySelectorAll('button')].filter(b=>b.getAttribute('onclick')?.includes("pin('"+which+"'"))
      window.talkAtPost=i=>{Object.assign(p,{x:npcAt(i).x,y:npcAt(i).y+55});questConversation(i)}
      window.routeArt=()=>{
        const items=[]
        townStories.collect(items,()=>true)
        return items.filter(o=>['mailCart','parcels','loaves','wreath'].includes(o.storyArt))
      }
      begin(0);resume();journal()
      check(!panel.classList.contains('after')&&!routeArt().length,'before victory')
    }""")
    load('unpaid')
    js("journal()")
    js("document.fonts.ready")
    if out:
        page.screenshot(path=str(out/'journal.png'))
    js("""()=>{
      check(pins('pay').length===1&&routeArt().length===7,'victory')
      check(panel.textContent.includes('Unpaid rewards')&&!panel.textContent.includes('Choose how'),'before report')
      check(!document.querySelector('#panel img:not([src])'),'art')
      const gold=p.gold
      pins('pay')[0].click();check(goal()===npcAt(2)&&p.gold===gold,'pay pin')
      start(readSave());check(goal()===npcAt(2),'pin reload')
      talkAtPost(2);check(p.route===-1&&!p.promises[2]&&p.gold>gold,'collected')
      const paid=p.gold
      talkAtPost(2);check(p.gold===paid&&panel.textContent.includes('rose on the rim'),'Fern')
      journal();check(!pins('pay').length,'stale payout')
      clickText('Visit Father');check(goal()===npcAt(0),'home')
    }""")
    load('home')
    js("""()=>{
      check(p.supper&&p.q===5,'home')
      for(const [i,line] of ['sack of letters','baking bread','rose on the rim'].entries()){
        talkAtPost(i);check(panel.textContent.includes(line),'return '+i)
      }
      for(const [name,line] of [['Finn','mitten'],['Hal','fish'],['Jory','handprints'],['May','thirteenth']]){
        const o=neighbors.find(n=>n.name===name)
        resume();Object.assign(p,{x:o.x,y:o.y+35})
        neighborhood.chat(o)
        check($('bluePost'),'chat '+name);$('bluePost').click()
        check(panel.textContent.includes(line),name)
      }
      p.neighbors[6].reply=true
      const hal=neighbors.find(n=>n.name==='Hal');Object.assign(p,{x:hal.x,y:hal.y+35});neighborhood.chat(hal);$('bluePost').click()
      check(panel.textContent.includes('snowflake'),'reply')
      journal();clickText('The blue post');clickText('May and Jory')
      check(p.home===1,'visit')
      journal()
    }""")
    for w,h in [(320,568),(667,320),(390,844),(1280,720)]:
        page.set_viewport_size(dict(width=w,height=h))
        for key in ['', 'wild','chest','craft','post','dungeon']:
            js("key=>key?afterNightspire.list(key):journal()",key)
            assert js("""()=>panel.scrollWidth<=panel.clientWidth+1&&
                [...panel.querySelectorAll('button')].every(b=>b.getBoundingClientRect().height>=44)&&
                [...panel.querySelectorAll('img')].every(o=>o.getAttribute('src')!=='undefined')"""),(w,h,key)
    if out:
        page.set_viewport_size(dict(width=960,height=620))
        js("""()=>{
          resume();changeCamera(true);p.calendar.seconds=60
          Object.assign(p,{x:towns[3][0],y:towns[3][1]+12*lot})
          draw(2250)
        }""")
        page.wait_for_function("!document.querySelector('.quest-float')",polling=80,timeout=5000)
        page.screenshot(path=str(out/'blue-post.png'))
    js("""()=>{
      const realDraw=draw
      draw=()=>{}
      p.l=75;p.xp=0;p.gold=70;p.expedition={jobs:{},ruins:[],bosses:[],tracking:-1}
      p.loot=[];spawnEnemies()
      p.promises={0:{xp:10,gold:2},1:{xp:12,gold:3}}
      p.side[0]=2
      p.expedition.jobs[3]={prize:{xp:15,gold:6}}
      journal()
      check(pins('pay').length===3,'group by giver')
      clickText(returnTo(0));talkAtPost(0)
      check(p.gold===78&&p.xp===0&&p.promises[1]&&p.expedition.jobs[3].done,'grouped payment')
      journal();clickText(returnTo(1));talkAtPost(1);journal();clickText(returnTo(4));talkAtPost(4)
      check(!waitingAt(4)&&p.side[0]===3&&p.gold===93,'errand')
      journal();clickText('Guardian hunts')
      check(pins('boss').length===7&&pins('ward').length===24,'list')
      pins('boss')[0].click();journal();clickText('Stop tracking')
      check(!goal()&&p.route===-1,'cancel')
      for(let k=0;k<7;k++){
        afterNightspire.list('wild');pins('boss')[0].click()
        const e=goal()
        check(e.miniboss!=null&&e.h>0&&objective()===e.name,'hunt')
        e.h=0;fieldKill(e,performance.now())
        check(!goal()&&p.route===-1,'hunt retired')
      }
      for(let k=0;k<24;k++){
        afterNightspire.list('wild');pins('ward')[0].click()
        const i=ruinNames.indexOf(objective())
        check(dist(goal(),at(ruins[i]))===0,'ward pin')
        if(!k){mapPanel();check(panel.textContent.includes(ruinNames[i]),'map');resume()}
        Object.assign(p,goal());ruinPanel(i)
        const order=[i%3,(i+1)%3,(i+2)%3],gold=p.gold
        for(const n of i%2?order.reverse():order)pressRuinRune(i,n)
        check(panel.textContent.includes('gold')&&!panel.textContent.includes('XP')&&p.xp===0&&p.gold>gold,'cap')
        check(!goal()&&p.route===-1,'ward retired')
      }
      afterNightspire.list('wild')
      check(!pins('ward').length&&!pins('boss').length,'hunts complete')
      journal();clickText('Treasure ·')
      check(pins('chest').length===25,'outdoor chests')
      for(const g of grottos){
        afterNightspire.list('chest');clickText(g.name)
        check(goal()===g,'grotto '+g.id)
      }
      for(let i=0;i<25;i++){
        afterNightspire.pin('chest',i)
        check(dist(goal(),at(treasures[i]))===0,'treasure '+i)
        Object.assign(p,goal())
        if(interaction()?.[0]==='Open')interact()
        else throw Error('blocked chest '+i+' '+interaction()?.[0])
        check(p.loot.includes(i)&&!goal()&&p.route===-1,'chest retired '+i)
      }
      p.loot.push(...grottos.map(g=>g.loot))
      afterNightspire.list('chest')
      check(panel.textContent.includes('Every chest'),'treasure complete')
      journal();clickText('Dungeons ·')
      const unknown=dungeons.find(d=>!isFound(d.id)&&!dungeonLock(d))
      const b=[...panel.querySelectorAll('.wide')].find(b=>b.getAttribute('onclick')==='dungeonAtlas('+unknown.id+')')
      check(!b.textContent.includes(unknown.name),'spoiler')
      b.click();panel.querySelector('.atlas-track').click()
      check(p.seek===unknown.id&&dist(goal(),unknown)>300&&!objective().includes(unknown.name),'hidden')
      trackDungeon(-1)
      journal();clickText('Landmarks')
      check(!!panel.querySelector('.atlas-track'),'landmark')
      journal();clickText('Demon Castle')
      check(panel.textContent.includes('Demon Castle'),'rematch link')
      draw=realDraw
    }""")
    print('Blue post, payments, layout, hunts, wards, treasure and gate routes passed',flush=True)
    load('home')
    js("""()=>{
      p.l=75;p.xp=0;p.gold=100;p.pots=10;p.visits[0]=1
      p.bag.stock.fill(50)
      p.relics={items:{},worn:[-1,-1],latest:-1}
      takeRelics({id:0,rolls:[['ring',1],['helm',1],['radiant',1],[3,1]]})
      takeRelics({id:0,rolls:[['ring',1],['ring',1],['helm',1],['radiant',1]]})
      const r=p.relics.items[0]
      check(r.stock.join()==='0,0,2,3'&&r.rank.join()==='1,1','duplicate rolls')
      journal();clickText('Workshop');clickText('Briarbrook Sewers')
      panel.querySelector('[data-recipe="0"]').click()
      check(r.rank[0]===2&&!r.stock[2],'upgrade')
      afterNightspire.list('craft');clickText('Equipment')
      const before=gearPlans().length
      panel.querySelector('[data-bag="make-1"]').click()
      check(gearPlans().length===before-1,'gear crafted')
      afterNightspire.list('craft');clickText('Weapon styles');equipWeaponForm(1);equipWeaponForm(1)
      check(p.gold===88&&p.forms.includes(1),'one-time spend')
      resume();enterRoom(doors.find(d=>d.kind==='shopfront'&&d.i===0))
      inside.y=68;useRoom()
      const buy=i=>{panel.querySelector('[data-item="'+i+'"]').click();panel.querySelector('.receipt button').click()}
      buy(1)
      check(p.pots===13&&p.gold===66,'trio')
      const resin=p.bag.stock[0]
      buy(4)
      check(p.bag.stock[0]===resin+1&&p.gold===63,'material')
      start(readSave());check(p.gold===63&&p.xp===0&&p.relics.items[0].rank[0]===2,'save')
    }""")
    print('Duplicate materials, crafting, gold spending and reload passed')
    assert not errors, errors
    browser.close()
