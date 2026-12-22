"""Equipment, path commitment, RPG stat and animation checks in Chromium."""
from pathlib import Path
import shutil, sys, base64
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    t=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[]
    t.on('pageerror',lambda e:errors.append(e.stack))
    t.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    t.goto('http://local.test/');t.wait_for_function('ready')
    js=t.evaluate
    js("""()=>{
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
      window.look=()=>heroMotionFrame('',4).toDataURL()
      begin(1);resume()
      const before=stats()[0]
      p.relics.latest=0;p.relics.items[0]={rank:[1,0],stock:[0,0,5,0],radiant:false}
      window.basePower=before;relicBag()
    }""")
    t.locator('[data-equip="0,0"]').tap()
    assert js('stats()[0]-basePower')==1
    t.locator('[data-forge="0"]').tap()
    for n in [2,3]:
        t.locator('[data-recipe="0"]').tap()
        assert js('stats()[0]-basePower')==n
    js("""()=>{
      title();start(readSave());check(stats()[0]-basePower===3,'ring save')
      for(const d of dungeons)for(let slot=0;slot<2;slot++){
        p.relics.items[d.id]={rank:[1,1]}
        let last=0
        for(let i=1;i<=3;i++){
          const sum=relicBonus(d.id,slot,i).reduce((a,b)=>a+b,0)
          check(sum>last,'flat upgrade '+[d.id,slot,i]);last=sum
        }
      }
      begin(0);resume();const before=look()
      reward(xpGoal());check(p.l===2&&levelFlashes.has(p),'level up')
      const now=performance.now()
      draw(now);draw(now+540)
      const lit=canvas.toDataURL()
      draw(now+1600);check(!levelFlashes.has(p),'level cleanup')
      draw(now+540);check(lit!==canvas.toDataURL(),'visible level effect')
      window.original=before;tree()
    }""")
    t.locator('.path-card').first.tap()
    assert js("p.path===-1&&panel.innerText.includes('permanent')")
    t.get_by_role('button',name='Back',exact=True).tap()
    t.locator('.path-card').nth(1).tap()
    preview=js("panel.querySelector('img.portrait').src")
    t.get_by_role('button',name='Choose Water',exact=True).tap()
    assert js("document.querySelector('#avatar img').src")==preview
    js("""()=>{
      const chosen=look()
      check(chosen!==original&&p.path===1&&p.skills[0]===1,'chosen appearance')
      title();start(readSave());p.sp=5;choosePath(2)
      check(p.path===1&&look()===chosen&&typeof resetPath==='undefined','permanent')
      p.l=60;p.bag.owned[0].push(3);p.forms=[0,1,2];inventory('gear')
      window.beforeEquip=look()
    }""")
    t.locator('[data-bag="equip-0-3"]').tap()
    assert js('look()!==beforeEquip&&p.gear[0]===3')
    js('beforeEquip=look();weaponStylePanel()')
    t.locator('.weapon-row').nth(2).tap()
    assert js('look()!==beforeEquip&&p.form===2')
    js('beforeEquip=look();title();start(readSave());check(beforeEquip===look(),"equipment reload")')
    print('Whisker Ring +1/+2/+3, all relic upgrades, path confirmation, level effect and equipping passed',flush=True)
    result=js("""()=>{
      const sheet=document.createElement('canvas')
      sheet.width=1080;sheet.height=3*138
      const g=sheet.getContext('2d')
      g.imageSmoothingEnabled=false
      const appearances=new Set(),heads=new Set()
      let frames=0
      for(let i=0;i<3;i++){
        begin(i);resume();p.forms=[0,1,2]
        for(let form=0;form<3;form++){
          p.path=form;p.form=form;p.gear[0]=[6,11,8][form];applyGear()
          heads.add(look())
          const cell=i*3+form
          g.fillStyle=cell%2?'#293657':'#212d4c'
          g.fillRect(cell*120,0,120,sheet.height)
          for(const [j,[face,stage]] of [['',4],['Right',1],['Back',6]].entries()){
            g.drawImage(heroMotionFrame(face,stage),cell*120-30,j*138-13,183,162)
          }
          p.path=-1
          for(let tier=0;tier<=12;tier++){
            p.gear[0]=tier;applyGear();appearances.add(look())
            for(const face of ['','Right','Back'])for(let stage=0;stage<7;stage++){
              const c=heroMotionFrame(face,stage)
              const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data
              check(data.some((v,k)=>k%4===3&&v>0),'empty pose')
              frames++
            }
          }
        }
      }
      check(appearances.size===117,'distinct combinations '+appearances.size)
      check(heads.size===9,'path appearances')
      begin(0);resume()
      const shapes=new Set(),now=performance.now()
      for(const kind of Object.keys(foeStats)){
        startFall({kind,x:p.x,y:p.y},now)
        const f=activeFalls(p,now).at(-1)
        shapes.add(f.particle);check(f.duration>=1000,kind)
        for(const t of [.1,.4,.85])drawFall(f,now+f.duration*t)
      }
      check(shapes.size===20,'field effects')
      for(const d of dungeons){
        p.run=generateRun(d);prepareRoom()
        for(let role=0;role<4;role++){
          startFall(newFoe(d,role,160,100),now)
          const f=activeFalls(delve,now).at(-1)
          check(f.duration>=1000&&f.particle,d.foes[role])
          drawFall(f,now+f.duration*.58)
        }
      }
      return [frames,sheet.toDataURL().split(',')[1]]
    }""")
    print(result[0],'poses, 117 weapon combinations, nine paths, 20 overworld and 80 dungeon deaths passed')
    if len(sys.argv)>1:
        (Path(sys.argv[1])/'heroes.png').write_bytes(base64.b64decode(result[1]))
    assert not errors,errors
