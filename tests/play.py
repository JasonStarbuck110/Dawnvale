"""Run against the offline HTML and optionally a Mountain Passes HTML file."""
from pathlib import Path
import sys, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 page=b.new_page(is_mobile=True,has_touch=True,viewport={'width':390,'height':844})
 errors=[]
 page.on('pageerror',lambda e:errors.append(e.stack))
 source=root/'Dawnvale.html'
 page.route('http://local.test/**',lambda r:r.fulfill(path=source,content_type='text/html'))
 def boot():
  page.goto('http://local.test/',timeout=90000);page.wait_for_function('ready',timeout=90000)
 js=page.evaluate
 if sys.argv[1:]:
  source=Path(sys.argv[1])
  boot()
  js("""begin(2);resume();p.l=8;p.q=2;p.gold=79;p.visited=[0,1];p.loot=[0,2,16,19,24];p.path=1;p.skills=[3,2,0,0];p.bag.stock[0]=7;p.hotbar=['technique','dodge',null,null,null];p.barManual=[true,true,true,true,true];p.gear=[1,1];p.bag.owned=[[0,1],[0,1]];save()""")
  old=js("readSave()")
  source=root/'Dawnvale.html'
  boot()
  page.get_by_role('button',name='Continue',exact=True).tap()
  new=js('p')
  for k in ['q','l','i','path','loot','gear','visited','bag','skills','gold','hotbar','expedition','relics']:
   assert old[k]==new[k],(k,old[k],new[k])
  print('Previous release save passed')
 else:boot()
 js('begin(0);resume();pause()')
 assert not page.locator('.cursor-options').is_visible()
 page.get_by_role('button',name='Back',exact=True).tap()
 assert js('overlay.hidden')
 page.set_default_timeout(5500)
 for i,(w,h) in enumerate([(390,844),(844,390),(320,568),(667,375),(768,1024),(1366,768)]):
  page.set_viewport_size({'width':w,'height':h})
  js('begin(1);p.passage=7;passages.load();resume()')
  x,y=js("""id=>{
    const g=grottos[id];p.x=g.x;p.y=g.y+82;resume()
    const {dx,dy}=gridOrigin()
    const x=(g.x*pixelScale+dx)*innerWidth/canvas.width,y=((projectedY(g.x,g.y)-31)*pixelScale+dy)*innerHeight/canvas.height
    return [x,y]
  }""",i)
  page.touchscreen.tap(x,y)
  page.wait_for_function("inside?.kind==='grotto'")
  js('inside.lit=[true,true]') # Lamp combat is exercised in grotto-rooms.js
  x,y=js("()=>{const {ox,oy,w,h}=roomView();return [(96+ox)*innerWidth/w,(45+oy)*innerHeight/h]}")
  page.touchscreen.tap(x,y)
  page.wait_for_function('p.loot.length===1')
  page.get_by_role('button',name='Back',exact=True).tap()
  page.get_by_role('button',name='Leave',exact=True).tap()
  assert js('!inside && p.loot[0]===25+'+str(i))
  js('mapPanel()')
  assert js("!$('hotbar').getClientRects().length")
  js('resume()')
  print('Touch, reward, return, map',w,h)
 print(js('''()=>{
 const q=rangesOfHills[0],[x,y,w,h]=q
 const location={x:x+80*tileUnit,y:y+(h+20)*tileUnit}
 for(let cls=0;cls<3;cls++) {
   begin(cls);resume();Object.assign(p,location)
   const monster={...enemies[0],x:p.x,y:p.y-92,h:500,max:500}
   enemies=[monster]
   attack();castAbility('technique')
   if(monster.h!==500)throw Error('cross tier damage')
   keys.w=1;evade(performance.now());keys.w=0
   if(elevationAt(p.x,p.y)!==0)throw Error('dodge crossed wall')
   Object.assign(p,location);monster.y=p.y+55;last=0;attack()
   if(monster.h>=500)throw Error('level ground attack')
 }
 return 'Three classes passed blocked attacks, dodge collision and level ground hits'
 }'''))
 assert not errors,errors
