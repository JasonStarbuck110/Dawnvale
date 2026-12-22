"""Run with Python Playwright. An optional directory receives preview frames."""
import base64
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e: errors.append(e.stack))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready')
    js=page.evaluate
    print(js("""()=>{
      begin(1);resume()
      const check=(ok,msg)=>{if(!ok)throw Error(msg)}
      const kinds=Object.keys(foeStats)
      let count=0
      canvas.width=170;canvas.height=170
      for(const flip of [true,false])for(const k of kinds)for(const z of [.24,.31,.43,.66,1]){
        const img=art[k]
        // Each scanline intersecting the body of the source should still have ink.
        for(const pose of [-1,0,1]){
          ctx.resetTransform();ctx.fillStyle='#000';ctx.fillRect(0,0,170,170)
          ctx.setTransform(z,0,0,z,85,155)
          const a={sx:1.03,sy:1+.14*pose,lean:2,lift:0,legs:foeStats[k].cat==='walk'?pose:0,flap:['wasp','imp','bat'].includes(k)?pose:0}
          drawFoePose(img,0,0,img.height*tileUnit,flip,a)
          const rows=ctx.getImageData(0,0,170,170).data
          const h=Math.round(img.height*tileUnit*z*a.sy)
          for(let y=155-Math.floor(.70*h);y<155-Math.floor(.30*h);y++){
            let ink=false
            for(let i=y*170*4;i<(y+1)*170*4;i+=4)if(rows[i]||rows[i+1]||rows[i+2]){ink=true;break}
            check(ink,'Gap '+[k,z,flip,pose,y])
          }
          count++
        }
      }
      resize()
      const q=rangesOfHills[0],x=q[0]+80*tileUnit,y=q[1]+(q[3]+34)*tileUnit
      const enemy=(d,kind='slime')=>({x:x+d,y,X:x+d,Y:y,h:500,max:500,level:1,next:0,kind})
      for(let i=0;i<3;i++){
        begin(i);resume();Object.assign(p,{x,y})
        const e=enemy(149);enemies=[e]
        attack()
        check(e.h<500&&recoil.has(e),'hit '+i)
        const before=e.x
        for(let n=0;n<8;n++)recoilStep(e,.016)
        check(e.x>before&&!recoil.has(e),'motion '+i)
      }
      begin(1);resume();Object.assign(p,{x,y})
      check(reach()===156,'blade')
      p.form=1;check(reach()===188,'greatsword')
      p.form=2;check(reach()===151,'rapier')
      p.form=0;enemies=[enemy(160)];attack();check(enemies[0].h===500,'out of range')
      const cliff={x,y:q[1]+(q[3]-3)*tileUnit,h:5}
      const top=cliff.y
      shove(cliff,{x,y:top-40},20);recoilStep(cliff,.15)
      check(cliff.y===top,'crossed cliff')
      const target=enemy(95,'goblin')
      impact(target,1,{knock:12},{c:scene(),origin:target})
      recoilStep(target,.2)
      check(target.x>x+95,'focused spell')
      for(const e of [enemy(60),enemy(80,'bat'),{...enemy(-60,'golem'),miniboss:0,name:'Guardian'}]){
        enemies=[e];e.h=1;last=0;attack()
        check(!e.h,'death')
      }
      const now=performance.now()
      check(activeFalls(p,now).length===3,'field effects')
      draw(now+90);draw(now+400)
      check(activeFalls(p,now+1000).length===3,'one second minimum')
      check(activeFalls(p,now+1200).length===1,'guardian duration')
      check(activeFalls(p,now+1500).length===0,'cleanup')
      return count+' scaled poses, reach, recoil, cliffs, field and guardian deaths passed'
    }"""),flush=True)
    js("""()=>{
      begin(1);resume()
      p.run=generateRun(dungeons[0])
      const room=p.run.rooms[p.run.current]
      room.blocks=[{x:193,y:80,w:30,h:40}]
      room.foes=[newFoe(dungeons[0],0,186,100)]
      Object.assign(p.run,{x:140,y:100});prepareRoom()
      const e=room.foes[0];attack();recoilStep(e,.2)
      if(e.h===e.max||e.x!==188)throw Error('wall collision '+e.x)
      e.h=1;last=0;attack()
      if(!activeFalls(delve,performance.now()).length)throw Error('normal dungeon death')
      draw(performance.now()+90)
    }""")
    # Walk the real boss defeat and prize handlers with an accelerated last hit.
    for i in [0,19,-1]:
        frames=js("""id=>{
          begin(1);resume();p.l=65;p.q=4
          if(id<0){
            const g=grottos[0]
            Object.assign(p,{x:g.x,y:g.y+42});p.loot.push(g.loot)
            enterCave(g);hollow(g).open=true;challengeKeeper()
          }else{
            p.run=generateRun(dungeons[id])
            p.run.current=p.run.rooms.findIndex(r=>r.tag==='B')
            prepareRoom()
          }
          const e=delve.room.foes.find(f=>f.role===3)
          const r=delve.run
          Object.assign(r,{x:e.x,y:e.y+44})
          e.h=1;last=0;attack()
          if(!r.done||!readSave().run.done||!delve.victory||!overlay.hidden)throw Error('reward timing')
          const fall=activeFalls(delve,performance.now()).find(f=>f.boss)
          return [.06,.37,.54,.76].map(t=>{
            draw(fall.start+t*fall.duration)
            return canvas.toDataURL().split(',')[1]
          })
        }""",i)
        if len(sys.argv)>1:
            for n,frame in enumerate(frames):
                (Path(sys.argv[1])/f'victory{i}-{n}.png').write_bytes(base64.b64decode(frame))
        page.wait_for_function('!overlay.hidden',timeout=5000)
        expected={0:'Dungeon cleared',19:'The dawn returns',-1:'Tunnel unlocked'}[i]
        assert js("panel.querySelector('h1').textContent")==expected
        assert js("p.clears.reduce((a,b)=>a+b,0)")==int(i>=0)
        assert js("p.q")==(5 if i==19 else 4)
        print(expected,'passed',flush=True)
    assert not errors,errors
