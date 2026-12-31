"""Travel locks, journal recommendations, first clears and gear advice."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390, 'height':844}, is_mobile=True, has_touch=True)
    page.set_default_timeout(90000)
    errors = []
    page.on('pageerror', lambda exc: errors.append(exc.stack))
    page.route('http://local.test/**', lambda r: r.fulfill(path=root / 'Dawnvale.html', content_type='text/html'))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.goto('http://local.test/')
    page.wait_for_function('ready', polling=100)
    js=page.evaluate
    js("""()=>{
      window.check=(condition,label)=>{if(!condition)throw Error(label)}
      begin(0);resume()
      check(trainingOptions().map(d=>d.id).join()==='0','starter')
      p.q=1;p.l=3;p.xp=160;p.clears[0]=p.visits[0]=1
      p.passage=1;p.southRoad=true;passages.load()
      check(trainingOptions().map(d=>d.id).join()==='1,0','Crypt plus repeat')
      journal()
    }""")
    for w,h in [(320,568),(844,390),(1366,768),(390,844)]:
        page.set_viewport_size(dict(width=w,height=h))
        assert js("panel.scrollWidth<=panel.clientWidth+1&&[...panel.querySelectorAll('[data-training]')].every(b=>b.clientHeight>=44)")
    if len(sys.argv)>1:
        page.screenshot(path=str(Path(sys.argv[1])/'training.png'))
    page.tap('[data-contract]')
    assert js("panel.classList.contains('expedition-panel')&&!p.expedition.jobs[1]&&p.xp===160")
    js("journal()")
    page.tap('[data-training="1"]')
    assert js("panel.querySelector('.atlas-pager strong').textContent==='Unknown ruin'")
    page.tap('.atlas-track')
    assert js("p.seek===1&&dist(goal(),dungeons[1])>300")
    js("journal()")
    page.tap('[data-training="0"]')
    page.tap('.atlas-return')
    assert js("dist(p,gateStep(dungeons[0]))===0")
    js("""()=>{
      p.l=7
      check(!trainingOptions().some(d=>d.id===6),'sealed Saltwind')
      dungeonAtlas(6)
      check(panel.querySelector('.atlas-track').textContent==='Requirements','errand gate')
      panel.querySelector('.atlas-track').click()
      check(panel.innerText.includes('harbor bell'),'errand hint')
      resume()
      p.side[0]=3;relief.sync();passages.load()
      check(trainingOptions()[0].id===6,'return to Marin')
      dungeonAtlas(19)
      panel.querySelector('.atlas-track').click()
      check(panel.innerText.includes('Road closed'),'road hint')
      resume()
      Object.assign(p,{q:4,passage:7,side:[3,3,3,3]})
      passages.load();relief.sync()
      for(let l=1;l<=75;l++){
        p.l=l
        const picks=trainingOptions()
        check(picks.length&&picks.every(d=>!dungeonLock(d)&&d.level<=l+(l<5?1:2)),'recommended '+l)
      }
      Object.assign(p,gateStep(dungeons[19]))
      p.l=59;startRun(19)
      check(!delve,'early castle entry')
      dungeonAtlas(19)
      panel.querySelector('.atlas-track').click()
      check(panel.innerText.includes('Requires level 60'),'castle level')
      resume()
      p.l=60;p.q=3;startRun(19)
      check(!delve,'early story')
      p.q=4;gatePanel(19)
      check(stories.active(),"first visit scene");$("skipScene").click()
      check(panel.innerText.includes('Craft gear'),'gear suggestion')
    }""")
    page.get_by_role('button',name='Craft gear').tap()
    assert js("panel.classList.contains('bag-panel')&&!!panel.querySelector('[data-bag^=make-]')")
    js("""()=>{
      resume();startRun(19)
      check(delve?.d.id===19,'legal castle access')
      for(const l of [1,2,3,4,5,14,15,16,60]){
        p.l=l
        const d=delve.d
        p.clears[d.id]=0
        const first=killXP(l+3,3)
        p.clears[d.id]=1
        const repeat=killXP(l+3,3)
        check(first>repeat&&repeat>0,'first clear bonus '+l)
        check(killXP(l-8)>=1&&killXP(l-8)<=killXP(l),'gap '+l)
        if(l<=3)check(openingRate()===.05,'opening')
        if(l>=15)check(openingRate()===1,'late')
      }
      p.l=75;check(!killXP(75),'level cap')
    }""")
    assert not errors,errors
    print('Journal, hidden search, fast travel, road and errand locks, castle, crafting and XP passed')
    browser.close()
