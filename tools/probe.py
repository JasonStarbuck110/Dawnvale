import sys,json,time,pathlib
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).read_text()
js=sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1000,'height':700})
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)[:400]));page.on('console',lambda m:errors.append('console:'+m.text[:300]) if m.type=='error' else None)
    t=time.time()
    page.set_content(html)
    try:
        page.wait_for_function('typeof ready!=="undefined" && ready',timeout=int(sys.argv[3])*1000 if len(sys.argv)>3 else 60000)
    except Exception as e:
        print('NOT READY',errors[:5]);b.close();sys.exit(1)
    print('load s',round(time.time()-t,1))
    print(json.dumps(page.evaluate(js),indent=1)[:6000]);print('errors',errors)
    b.close()
