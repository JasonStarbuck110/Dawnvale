import sys,json,time,pathlib
from playwright.sync_api import sync_playwright
HTML=pathlib.Path('/home/claude/work/out/Dawnvale.html')
CHROME='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'
def open_game(pw,w=390,h=700,cls=0,mobile=True):
    b=pw.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':w,'height':h},is_mobile=mobile,has_touch=mobile,device_scale_factor=2 if mobile else 1)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)[:400]))
    page.on('console',lambda m:errors.append('console:'+m.text[:300]) if m.type=='error' else None)
    page.route('http://local.test/**',lambda r:r.fulfill(path=str(HTML),content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('typeof ready!=="undefined" && ready',timeout=90000)
    return b,page,errors
