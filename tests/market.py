"""Exercise the real town counters, road traders and touch controls in Chromium."""
from pathlib import Path
import shutil, sys
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready')
    page.set_default_timeout(5000)
    js=page.evaluate
    tap=lambda selector:page.locator(selector).tap()
    def card(i):
        tap(f'.ware[data-item="{i}"]')
    trade='.receipt button'
    js("""()=>{
      begin(1);resume()
      window.check=(condition,msg)=>{if(!condition)throw Error(msg)}
      window.counter=i=>{
        if(inside)leaveRoom()
        enterRoom(doors.find(d=>d.kind==='shopfront'&&d.i===i))
        inside.y=68
        draw(performance.now())
        useRoom()
      }
      window.cart=i=>{
        if(inside)leaveRoom()
        const vendor=traders[i]
        Object.assign(p,{x:vendor.x,y:vendor.y+45})
        draw(performance.now())
        interact()
      }
      window.press=selector=>panel.querySelector(selector).click()
      window.buy=i=>{press('[data-item="'+i+'"]');press('.receipt button')}
      window.stock=()=>[...panel.querySelectorAll('.ware-name')].map(e=>e.textContent)
      window.locked=()=>panel.querySelector('.receipt button').disabled
      p.gold=49
      counter(0)
    }""")
    js('document.fonts.ready')
    for w,h in [(320,568),(360,640),(390,844),(480,320),(568,320),(667,375),(844,390),(768,1024),(1366,768)]:
        page.set_viewport_size(dict(width=w,height=h))
        js("""()=>{
          check(panel.scrollWidth<=panel.clientWidth+1&&panel.scrollHeight<=panel.clientHeight+1,'window '+innerWidth)
          const grid=panel.querySelector('.shelves')
          check(grid.scrollWidth<=grid.clientWidth+1,'horizontal overflow')
          const cards=[...grid.children].map(e=>e.getBoundingClientRect())
          check(cards.length===10&&cards.every(r=>Math.abs(r.width-r.height)<1),'squares')
          check(!cards.some((r,i)=>cards.slice(i+1).some(s=>s.left<r.right&&s.top<r.bottom)),'overlap')
          check(panel.querySelector('.receipt').getBoundingClientRect().bottom<=innerHeight,'payment visible')
        }""")
        card(9)
        assert js('locked() && p.gold===49')
        card(0)
    if len(sys.argv)>1:
        page.set_viewport_size(dict(width=390,height=844))
        js('cart(0)')
        card(3)
        page.screenshot(path=str(Path(sys.argv[1])/'market-phone.png'))
        page.set_viewport_size(dict(width=1366,height=768))
        card(0)
        page.wait_for_timeout(200)
        page.screenshot(path=str(Path(sys.argv[1])/'market.png'))
        js('counter(0)')
    page.set_viewport_size(dict(width=390,height=844))
    card(2)
    assert js('!p.bag.food && p.gold===49')
    tap(trade)
    assert js('p.bag.food[0]===1&&p.gold===46&&readSave().bag.food[0]===1')
    js('p.hp=1')
    tap('[data-tab=inventory]')
    tap('[data-bag=eat-0]')
    assert js('p.hp===11&&!p.bag.food[0]&&!drink()&&p.pots===3')
    js('resume();useRoom()')
    card(1)
    tap(trade)
    assert js('p.gold===24&&p.pots===6')
    card(4)
    tap(trade)
    tap('[data-tab=sell]')
    tap(trade)
    assert js("p.gold===22&&!p.bag.stock[0]&&!!panel.querySelector('.bare')")
    tap('[data-tab=back]')
    assert js('overlay.hidden')
    print('Touch purchases, food, selling, save and nine viewport sizes passed')
    print(js("""()=>{
      p.gold=300;p.pots=22
      shop();buy(1)
      check(locked()&&p.pots===22&&p.gold===300,'bundle overflow')
      buy(0);buy(0);buy(0)
      check(locked()&&p.pots===24&&p.gold===284,'potion capacity')
      buy(6);buy(8)
      check(locked()&&p.gold===284&&!p.bag.owned[0].includes(1),'level and visit gates')
      p.visits[0]=1
      shop();buy(6)
      check(p.gold===277&&p.relics.items[0].stock[0]===1,'relic purchase')
      press('[data-tab=sell]');press('.receipt button')
      check(p.gold===278&&!p.relics.items[0].stock[0],'relic sale')
      p.l=5;shop();buy(8);buy(8)
      check(p.gold===188&&locked()&&p.gear[0]===1,'single equip')
      p.gear[1]=2;p.bag.owned[1].push(2);buy(9)
      check(p.gold===103&&p.gear[1]===2,'no downgrade')
      p.gold=0;shop();buy(3)
      check(locked()&&!p.bag.food[1],'no overdraft')
      p.gold=500;shop()
      for(let i=0;i<6;i++)buy(3)
      check(locked()&&p.gold===480&&p.bag.food[1]===5,'food limit')
      const catalogs=new Set(),townIds=doors.filter(d=>d.kind==='shopfront').map(d=>d.i)
      const inspect=()=>{
        const names=stock()
        check(names.length===10&&new Set(names).size===10,'complete shop')
        check(names[8]==='Silver blade'&&names[9]==='Silver vest','gear cap')
        const key=names.sort().join(',')
        check(!catalogs.has(key),'duplicate stock '+panel.querySelector('h1').innerText)
        catalogs.add(key)
      }
      for(const i of townIds){counter(i);inspect()}
      for(let i=0;i<traders.length;i++){cart(i);inspect()}
      for(const d of dungeons)takeRelics({id:d.id,rolls:[[0,1],[1,2],[2,3],[3,1]]})
      press('[data-tab=sell]')
      check(stock().length===80,'all dungeon stacks')
      const list=panel.querySelector('.shelves')
      list.scrollTop=list.scrollHeight
      const gold=p.gold
      buy(79)
      check(p.gold===gold+5&&stock().length===79&&locked(),'depleted stack')
      check(panel.querySelector('.shelves').scrollTop>0,'scroll retained')
      press('[data-tab=buy]')
      const before=p.gold
      p.x+=200;buy(4)
      check(p.gold===before&&overlay.hidden,'out of reach')
      shop({name:'Pretend trader',x:p.x,y:p.y})
      check(overlay.hidden,'NPC guard')
      return {towns:townIds.length,traders:traders.length,distinct:catalogs.size}
    }"""))
    assert not errors,errors
