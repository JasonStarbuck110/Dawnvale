"""Refining rare material is capped so the top ring rank needs a rare drop."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**', lambda r: r.fulfill(path=root/'Dawnvale.html', content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready')
    result = page.evaluate("""()=>{
      begin(1);resume()
      const id=6
      p.relics.items[id]=p.relics.items[id]||{rank:[0,0],stock:[0,0,0,0]}
      const r=p.relics.items[id]
      r.rank=[0,0];r.stock=[400,400,0,0];delete r.refined
      const refineButton=()=>[...document.querySelectorAll('[data-recipe]')].find(b=>b.closest('.relic-row').innerText.includes('Refine')||b.textContent==='Refine')
      const out=[]
      relicBag(true,id)
      let clicks=0
      for(let i=0;i<8;i++){const b=refineButton();if(!b||b.disabled)break;b.click();clicks++}
      out.push(clicks,r.stock[2],r.refined,!!refineButton())
      // Drops still add rare material and the third rank can then be bought
      r.stock[2]+=3;r.rank=[2,0]
      relicBag(true,id)
      const up=[...document.querySelectorAll('[data-recipe]')].find(b=>b.textContent==='Upgrade')
      out.push(!!up&&!up.disabled)
      // Spare cores exchange for one Moonstone
      r.stock[3]=3;const m0=p.bag.stock[4]
      relicBag(true,id)
      const ex=[...document.querySelectorAll('[data-recipe]')].find(b=>b.textContent==='Exchange')
      ex.click()
      out.push(r.stock[3]===0&&p.bag.stock[4]===m0+1)
      return out}""")
    assert result[0] == 4 and result[1] == 4 and result[2] == 4 and result[3] is False, result
    assert result[4] is True, result
    assert result[5] is True, result
    assert not errors, errors
    print('Ring refining cap passed: four refinings, button removed, drops still fund rank 3, spare cores buy Moonstone')
