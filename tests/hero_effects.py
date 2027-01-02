"""Combat, respawn and floating text checks on the standalone build."""
from pathlib import Path
import base64, shutil, sys
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/')
    page.wait_for_function('ready')
    js=page.evaluate
    js('document.fonts.ready')
    js("""()=>{
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)}
      window.field=(id=1,kind='slime')=>{
        begin(id);resume()
        const q=rangesOfHills[0],x=q[0]+80*tileUnit,y=q[1]+(q[3]+34)*tileUnit
        Object.assign(p,{x,y,hp:1})
        enemies=[{x:x+38,y:y+8,X:x+38,Y:y+8,h:100,max:100,level:1,next:0,kind}]
        save()
      }
      window.checkLevel=()=>{
        const rows=[],text=ctx.fillText,now=performance.now()
        ctx.fillText=function(label,x,y,...rest){
          if(label==='Level Up'&&this.fillStyle==='#ffdf48')rows.push([x,y,this.globalAlpha])
          return text.call(this,label,x,y,...rest)
        }
        show('Waiting','','')
        reward(xpGoal());draw(now)
        check(!rows.length&&levelFlashes.get(p).start==null,'hidden by dialogue')
        resume()
        const startTime=levelFlashes.get(p).start
        draw(startTime+560);draw(startTime+1120)
        check(rows.length===3&&rows[0][1]>rows[1][1]&&rows[2][2]<.5,'gold rise and fade '+JSON.stringify(rows))
        draw(startTime+1300)
        check(rows.length===3&&!levelFlashes.has(p),'cleanup')
        ctx.fillText=text
      }
      field()
      Object.assign(p,{l:5,xp:117,pts:4,sp:2})
      save()
      const now=performance.now()
      let late=false
      later.add(600,()=>late=true)
      update(now,0)
      check(downed&&p.hp===0&&hud.inert&&overlay.hidden,'melee hit')
      const {x,y,gold,pots}=p
      putDrop({x,y},{gold:2})
      const before=readSave()
      update(now+1000,.05);draw(now+1000)
      check(downed&&x===p.x&&y===p.y&&!late&&gold===p.gold,'wait without pickup')
      attack();interact();save()
      check(!drink()&&!castAbility('potion')&&p.pots===pots&&!strikeUntil&&overlay.hidden,'input')
      check(readSave().hp===before.hp&&before.hp>0,'no zero-health autosave')
      update(now+defeatDuration,.01)
      check(!downed&&!hud.inert&&p.hp===stats()[1]&&nearbyTown()===p.home&&readSave().hp===p.hp,'town rescue')
      check(p.xp===105&&readSave().xp===105&&$('toast').textContent.includes('−12 XP'),'rounded penalty')
      check(p.l===5&&p.pts===4&&p.sp===2&&p.gold===gold&&p.pots===pots,'level, points and items kept')
      finishDefeat()
      update(now+2000,0);check(!late&&p.xp===105,'old callback or double charge')
      checkLevel()
      changeCamera(false);checkLevel();changeCamera(true)
      field(0,'imp');p.xp=1
      update(performance.now(),0)
      later.tick(performance.now()+700)
      check(downed&&p.hp===0,'ranged hit')
      window.onpagehide()
      check(!downed&&readSave().hp===stats()[1]&&nearbyTown()===p.home,'page exit')
      check(p.xp===0&&p.l===1&&readSave().xp===0,'one XP on page exit')
      field(2)
      Object.assign(enemies[0],{miniboss:0,next:Infinity,warning:{...dangerZones.circle(p,88),remaining:0}})
      update(performance.now(),0)
      check(downed&&p.hp===0,'guardian')
      finishDefeat()
      check(p.xp===0&&!$('toast').textContent.includes('−'),'empty XP bar')
      const cave=grottos[0]
      Object.assign(p,{x:cave.x,y:cave.y+42})
      enterCave(cave);checkLevel()
      p.xp=50;p.hp=1;inside.bats=[{kind:'bat',x:inside.x,y:inside.y,next:0}]
      update(performance.now(),0)
      check(downed&&inside,'bat defeat')
      update(downed.start+defeatDuration,.01)
      check(!inside&&p.hp===stats()[1]&&dist(p,cave)<60,'cave exit')
      check(p.xp===45&&readSave().xp===45,'cave penalty')
      p.run=generateRun(dungeons[0]);prepareRoom();checkLevel()
      p.xp=100
      p.hp=1;delve.shield=0;delve.sleep=false
      const run=p.run,clock=delve.clock
      delve.events.push({type:'shot',x:run.x,y:run.y,dx:0,dy:0,t:1,damage:100})
      runFoes(.016,performance.now())
      check(downed&&!delve.events.length,'fatal dungeon projectile')
      update(downed.start+1000,.04)
      check(downed&&delve&&clock===delve.clock&&run===p.run,'dungeon freeze')
      update(downed.start+defeatDuration,.01)
      check(!downed&&!delve&&!p.run&&!readSave().run&&p.hp===stats()[1]&&nearbyTown()===p.home,'dungeon rescue')
      check(p.xp===90&&readSave().xp===90&&$('toast').textContent.includes('−10 XP'),'dungeon penalty')
      p.run=generateRun(dungeons[0]);prepareRoom();leaveRun()
      check(p.xp===90&&readSave().xp===90,'voluntary exit')
    }""")
    print('Death penalties, voluntary exit, melee, projectile, guardian, grotto, dungeon, saves and level text passed',flush=True)
    png=js("""()=>{
      const strip=document.createElement('canvas'),g=strip.getContext('2d')
      strip.width=6*104*2;strip.height=3*100*2
      g.imageSmoothingEnabled=false;g.scale(2,2)
      for(let i=0;i<3;i++){
        field(i)
        if(i===1){p.run=generateRun(dungeons[0]);prepareRoom();Object.assign(p.run,{x:160,y:145})}
        if(i===2)changeCamera(false)
        const now=performance.now()
        function shot(fx,n){
          g.drawImage(canvas,fx.x-52,fx.y-78,104,100,n*104,i*100,104,100)
        }
        enemies=[]
        if(delve)delve.room.foes=[]
        reward(xpGoal());draw(now);draw(now+450)
        shot(levelFlashes.get(p),0)
        beginDefeat(now)
        const frames=new Set()
        for(const [n,dt] of [90,395,600,980,1230].entries()){
          draw(now+dt);shot(downed,n+1);frames.add(canvas.toDataURL())
        }
        check(frames.size===5,'death frames')
        finishDefeat()
      }
      return strip.toDataURL()
    }""")
    if len(sys.argv)>1:
        (Path(sys.argv[1])/'hero-effects.png').write_bytes(base64.b64decode(png.split(',')[1]))
    js('field();update(performance.now(),0)')
    page.keyboard.press('Escape')
    page.keyboard.press('q')
    page.touchscreen.tap(200,330)
    assert js('!!downed && !target && !p.hp && overlay.hidden')
    page.wait_for_function('!downed && !hud.inert && p.hp===stats()[1]',timeout=4000)
    assert not errors,errors
    print('Three classes, keyboard and touch lock, automatic live respawn passed')
