import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 t=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 errors=[]
 t.on('pageerror',lambda e:errors.append(e.stack))
 t.route('http://local.test/**',lambda r:r.fulfill(path=Path(__file__).resolve().parents[1]/'Dawnvale.html',content_type='text/html'))
 t.goto('http://local.test/');t.wait_for_function('ready')
 print(t.evaluate("""()=>{
 // Exercise every region's tunnels and ordinary boating with the roads open.
 begin(0);p.passage=7;passages.load();resume()
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 for(const g of grottos){
  p.x=g.x;p.y=g.y+42;enterCave(g);inside.lit=[true,true];inside.y=75;useRoom();resume()
  const v=vaults[g.id],s=hollow(g)
  for(let j=0;j<8&&!s.open;j++){inside.x=plateX[nextPlate(v,s)];inside.y=96;useRoom()}
  check(s.open,'seal '+g.id)
  inside.x=151;inside.y=68;useRoom();challengeKeeper()
  check(delve?.run.cave===g.id,'keeper')
  draw(performance.now());save();title();start(readSave())
  const e=delve.room.foes[0]
  castSpell(e,delve.d.pattern,1);draw(performance.now())
  e.h=1;delve.run.y=130;last=0;attack()
  check(hollow(g).won,'victory '+g.id)
  const gold=p.gold
  finishKeeper(true);check(dist(p,tunnelEnd(g))<1,'exit')
  check(p.gold===gold&&groundLoot().some(dropReady),'keeper loot '+g.id)
  update(performance.now(),0);check(p.gold>gold&&interaction()?.[0]==='Tunnel','tunnel accessible '+g.id)
  interact();check(dist(p,g)<55,'return')
 }
 const q=rangesOfHills[0]
 p.x=q[0]+80*tileUnit;p.y=q[1]+(q[3]-3)*tileUnit
 let hp=p.hp
 tryLedge(100,.5,0,1)
 check(p.hp<hp&&elevationAt(p.x,p.y)===0,'drop')
 const pit=townBlocks.find(b=>b.pit)
 p.x=pit.x0;p.y=(pit.y0+pit.y1)/2;hp=p.hp
 tryLedge(800,.5,1,0)
 check(p.hp<hp&&p.x<pit.x0,'pit')
 p.x=8800;p.y=9750;travelTick(1500,.01);p.x=9000;travelTick(1550,.2)
 check(surface(p)==='swim','swim');travelTick(1600,4)
 check(p.x===8800,'rescue');p.x=9000;launchSkiff();check(surface(p)==='boat','boat')
 return '8 puzzles, keeper saves, finishing hits and tunnels passed. Drop, pit, swim, rescue and boat passed.'
 }"""))
 assert not errors,errors
