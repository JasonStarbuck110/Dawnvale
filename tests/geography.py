from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args=['--no-sandbox'])
 page=b.new_page(is_mobile=True,has_touch=True,viewport={'width':390,'height':844})
 errors=[]
 page.on('pageerror',lambda e:errors.append(e.stack))
 page.on('console',lambda e:print(e.text[:220]) if e.type=='error' else None)
 page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
 page.goto('http://local.test/')
 page.wait_for_function('ready')
 result=page.evaluate((root/'tests/routes.js').read_text())
 print(json.dumps(result))
 assert not errors,errors
 assert not result['fail']
 assert result['loot']==list(range(33))
 print('All checks passed')
