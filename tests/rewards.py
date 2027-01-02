"""Check the keeper and dungeon actions with and without loot on touch and desktop."""
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1102, 'height': 796}, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**', lambda r: r.fulfill(path=root/'Dawnvale.html', content_type='text/html'))
    page.goto('http://local.test/', timeout=90000)
    page.wait_for_function('ready', timeout=90000)
    js = page.evaluate
    js('document.fonts.ready')
    js("""()=>{
      begin(0);resume()
      const g=grottos[0]
      p.x=g.x;p.y=g.y+42;enterCave(g)
      hollow(g).open=true
      challengeKeeper();keeperMenu()
      window.layout=names=>{
        const check=(ok,msg)=>{if(!ok)throw Error(innerWidth+'px '+msg)}
        const rows=[...panel.querySelectorAll('.reward-actions')]
        const buttons=rows.flatMap(r=>[...r.querySelectorAll('button')])
        check(buttons.map(b=>b.textContent).join('|')===names,'wrong controls '+panel.textContent)
        check(panel.scrollWidth<=panel.clientWidth,'horizontal panel scroll')
        for(const b of buttons){
          const rect=b.getBoundingClientRect(),r=document.createRange()
          r.selectNodeContents(b)
          check(rect.height>=44&&rect.width>=44,'small tap target')
          check(rect.left>=0&&rect.right<=innerWidth,'off screen')
          check(r.getClientRects().length===1&&b.scrollWidth<=b.clientWidth,'label overflow '+b.textContent)
        }
        const box=b=>b.getBoundingClientRect()
        for(const row of rows){
          const a=[...row.children].map(box)
          const stacked=a.length===3&&row.firstElementChild.classList.contains('gold')
          if(stacked)check(a[0].bottom<a[1].top&&a[0].width>a[1].width,'primary row')
          for(let i=stacked?2:1;i<a.length;i+=2){
            check(a[i].top===a[i-1].top&&a[i].left>=a[i-1].right+10,'wrapping or overlap')
            if(i>=3)check(a[i-1].top>=a[i-3].bottom+10,'secondary rows overlap')
          }
        }
        if(rows.length>1)check(box(rows[0]).bottom<box(rows[1]).top,'secondary row')
        for(const text of panel.querySelectorAll('p,small'))
          check(box(text).bottom<=box(rows[0]).top,'text next to controls')
      }
      layout('Fight|Retreat|Saves|Display|Sound|Title screen')
    }""")
    page.get_by_role('button', name='Fight', exact=True).press('Enter')
    assert js('overlay.hidden')
    js("""()=>{
      const e=delve.room.foes[0]
      e.h=1;delve.run.y=130;last=0;attack()
    }""")
    page.get_by_role('button', name='Gather loot').wait_for(timeout=10000)

    def check_viewports(labels, name):
        for width, height in [(1917, 876), (1534, 701), (1102, 796), (844, 390), (568, 320), (541, 720), (540, 720), (320, 568), (390, 844)]:
            page.set_viewport_size({'width': width, 'height': height})
            js('layout', labels)
            if len(sys.argv)>1 and width in [1534, 1102, 320, 390, 568]:
                page.screenshot(path=Path(sys.argv[1])/f'{name}-{width}.png')

    check_viewports('Gather loot|North exit|Grotto|Saves|Display|Sound|Title screen', 'keeper')
    page.get_by_role('button', name='Gather loot').tap()
    assert js('overlay.hidden')
    js('groundLoot().length=0;keeperMenu()')
    check_viewports('North exit|Grotto|Saves|Display|Sound|Title screen', 'empty')
    page.get_by_role('button', name='North exit').tap()
    assert js('!delve&&dist(p,tunnelEnd(grottos[0]))<1')
    js("""()=>{
      p.run=generateRun(dungeons[0])
      p.run.current=p.run.rooms.findIndex(r=>r.tag==='B')
      prepareRoom()
      const e=delve.room.foes.find(f=>f.role===3)
      e.h=0;defeatFoe(e)
    }""")
    page.get_by_role('button', name='Gather loot').wait_for(timeout=10000)
    check_viewports('Gather loot|Return outside|Relics', 'boss')
    page.get_by_role('button', name='Return outside').tap()
    assert js('!delve&&!p.run')
    assert not errors, errors
    print('Keeper and boss rewards passed at nine viewport sizes, including keyboard and touch actions.')
    browser.close()
