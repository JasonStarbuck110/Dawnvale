"""Check NPC sprites and portraits in the standalone game. Optional cast sheet."""
import base64, shutil, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    page.goto('http://local.test/');page.wait_for_function('ready')
    js=page.evaluate
    print(js("""()=>{
      begin(0);resume()
      const check=(ok,msg)=>{if(!ok)throw Error(msg)}
      const givers=locals.filter((_,i)=>i!==3),citizens=neighbors.map(o=>o.imgName)
      const unique=new Set()
      const inspect=(c,name)=>{
        check(c.width===25&&c.height===28,name)
        const data=c.getContext('2d').getImageData(0,0,25,28).data
        const colors=new Set(new Uint32Array(data.buffer))
        check(colors.size>=8&&colors.size<=23&&colors.has(0),name+' palette '+colors.size)
        const url=c.toDataURL()
        check(!unique.has(url),name+' duplicate')
        unique.add(url)
        return url
      }
      for(const name of [...givers,...citizens]){
        check(art[name].src===inspect(art[name],name),'portrait '+name)
        inspect(people.frame(name,3),name+' blink')
        if(citizens.includes(name))for(const pose of [1,2])inspect(people.frame(name,pose),name+' walk')
      }
      check(art.fern!==art.jungleFern&&art.jungleFern.height<24,'Fern / fern collision')
      for(const t of traders){
        for(let pose=0;pose<3;pose++)inspect(people.trader(t,pose),t.name+' '+pose)
        Object.assign(p,{x:t.x,y:t.y+44});interact()
        check(panel.querySelector('.counter img')?.src===people.trader(t,0).toDataURL(),t.name+' portrait')
        resume()
      }
      for(const kind of Object.keys(roomHosts)){
        const door=doors.find(d=>d.kind===kind)
        enterRoom(door)
        inspect(inside.host,kind);draw(1000)
        leaveRoom()
      }
      for(const overhead of [true,false]){
        changeCamera(overhead)
        for(const o of neighbors){
          Object.assign(p,{x:o.x,y:o.y+36});draw(1850)
          check(interaction()?.[0]==='Chat',o.imgName)
          interact()
          check(panel.querySelector('.portrait')?.src===art[o.imgName].src,o.imgName+' portrait')
          resume()
        }
      }
      return unique.size+' distinct frames, all traders, hosts, neighbors and both cameras passed'
    }"""))
    page.emulate_media(reduced_motion='reduce')
    assert js("people.idle('father',3890)===art.father")
    assert not errors,errors
    if len(sys.argv)>1:
        data=js("""()=>{
          const sheet=document.createElement('canvas')
          sheet.width=1120;sheet.height=864
          const g=sheet.getContext('2d')
          g.imageSmoothingEnabled=false
          g.textAlign='center'
          function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
          function label(x,y,str,size,c){g.fillStyle=c;g.font=size+'px Dawnfont';g.fillText(str,x,y)}
          function star(x,y){
            for(let i=-5;i<=5;i++){
              let k=Math.max(0,4-Math.abs(i)*1.4|0)
              rect(x-k,y+i,k*2+1,1,'#ffce71')
            }
          }
          function row(y,title,names,sprites){
            for(const x of [34,676]){
              rect(x,y-8,410,2,'#5b4c56')
              rect(x,y-8,410,1,'#967554')
            }
            star(456,y-8);star(664,y-8)
            label(560,y,title,23,'#f8c974')
            sprites.forEach((c,i)=>{
              const x=Math.round(560+(i-(names.length-1)*.5)*1030/names.length)
              rect(x-38,y+126,76,8,'#101529');rect(x-29,y+123,58,14,'#101529')
              g.drawImage(c,x-50,y+20,100,112)
              label(x,y+164,names[i],names.length>7?18:21,'#fff3d5')
            })
          }
          rect(0,0,1120,864,'#171831')
          rect(6,6,1108,852,'#bd8655');rect(8,8,1104,848,'#ffdc8d')
          rect(10,10,1100,844,'#202441')
          for(const x of [11,1108])for(const y of [11,852])star(x,y)
          row(49,'DAWNVALE',towns.filter((_,i)=>i!==3).map(t=>t[3]),locals.filter((_,i)=>i!==3).map(n=>art[n]))
          row(252,'TOWNSFOLK',['Courier','Gleaner','Florist','Sailor','Weaver','Sentry','Jeweler'],neighbors.map(o=>art[o.imgName]))
          const roles=Object.keys(roomHosts)
          row(455,'TRADES',roles.map(k=>roomHosts[k][1]),roles.map(k=>people.host(k,doors.find(d=>d.kind===k).i)))
          const carts=traders.slice(0,8)
          row(658,'ROAD TRADERS',carts.map(t=>t.name),carts.map(t=>people.trader(t,0)))
          return sheet.toDataURL().split(',')[1]
        }""")
        (Path(sys.argv[1])/'Dawnvale-Cast.png').write_bytes(base64.b64decode(data))
    browser.close()
