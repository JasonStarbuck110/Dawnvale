from pathlib import Path
from playwright.sync_api import sync_playwright
import json,shutil
root=Path(__file__).resolve().parents[1]
exe=shutil.which('chromium')
ROUTES="""()=>{begin(0);resume();let worst=0,sum=0,n=0,over=0,slices=0
 for(let k=0;k<300;k++){const a={x:1500+((k*7919)%25000),y:1500+((k*104729)%16000)},ang=k*2.399,d=800+(k%5)*500
  const b={x:a.x+Math.cos(ang)*d,y:a.y+Math.sin(ang)*d};let t=performance.now(),path=walkRoute(a,b),e=performance.now()-t
  while(path.advance){
    if(++slices>3000)throw Error('Routing did not finish')
    t=performance.now();path.advance();e=Math.max(e,performance.now()-t)
  }
  if(!path.length)throw Error('Empty path')
  worst=Math.max(worst,e);sum+=e;n++;if(e>100)over++}
 return {routes:n,slices,avgMs:sum/n,worstMs:worst,over100:over}}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=exe,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
 page.goto('http://local.test/');page.wait_for_function('ready')
 rooms=page.evaluate((root/'tests/grotto-rooms.js').read_text())
 grid=page.evaluate((root/'tests/grotto-grid.js').read_text())
 routes=page.evaluate(ROUTES)
 flee=page.evaluate((root/'tests/grotto-flee.js').read_text())
 print(json.dumps({'rooms':rooms,'grid':{k:grid[k] for k in ('tried','stuck')},'routes':routes,'flee':flee}))
 assert not errors,errors
 assert not rooms['fail'] and rooms['ok']==8
 assert grid['stuck']==0
 assert flee['left'] and flee['hp']==flee['full']
 assert routes['over100']==0 and routes['avgMs']<5
 print('Grotto and route checks passed')
