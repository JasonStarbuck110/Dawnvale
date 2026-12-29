"""Check the raster layers at stair lips, trailheads and sewer waterlines."""
from pathlib import Path
import base64
import shutil
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 960, 'height': 800}, has_touch=True, is_mobile=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.route('http://local.test/**', lambda r: r.fulfill(path=root/'Dawnvale.html', content_type='text/html'))
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.goto('http://local.test/')
    page.wait_for_function('ready', polling=100)
    result = page.evaluate("""()=>{
      begin(0);resume();changeCamera(true);p.q=1;enemies=[]
      const check=(ok,msg)=>{if(!ok)throw Error(msg)}
      const {N,U,grid,stairs}=country,P=U/tileUnit,size=CHUNK/tileUnit
      const artboard=(w,h)=>{
        const c=document.createElement('canvas');c.width=w;c.height=h
        const g=c.getContext('2d');g.imageSmoothingEnabled=false
        return g
      }
      function patch(x,y,w,h){
        const g=artboard(w,h),a=Math.round(x-w/2),b=Math.round(y-h/2)
        for(let i=Math.floor(a/size);i*size<a+w;i++)for(let j=Math.floor(b/size);j*size<b+h;j++)
          g.drawImage(terrainChunk(i,j),i*size-a,j*size-b)
        return g.canvas
      }
      let joints=0,corners=0
      for(const k of stairs){
        const x=(k%N+.5)*P,y=(Math.floor(k/N)+1)*P
        // Compare independently clipped rows with the full projected face.
        const render=(a,b)=>{
          const scan=[]
          for(let v=a;v<b;v+=size)country.contour(x,v,Math.min(size,b-v),(n,c)=>{
            if(n>=v&&n<Math.min(b,v+size))scan[n-a]=c
          })
          return scan
        }
        const full=render(y-55,y+16)
        const start=Math.floor((y-55)/size)*size
        const chunks=render(start,y+16).slice(y-55-start)
        check(JSON.stringify(full)===JSON.stringify(chunks),'clipped stairs '+k)
        check(full.filter(c=>c==='#ffe59c').length===5,'incomplete tread '+k)
        check(full[55-36]&&full[55+5],'missing landing '+k)
      }
      for(let k=N;k<grid.length-N;k++){
        if(grid[k]!==2||grid[k+N]===2||grid[k-N]!==2)continue
        for(const side of [-1,1]){
          if(grid[k+side]===2)continue
          const x=(k%N)*P+(side===1?P-1:0),y=(Math.floor(k/N)+1)*P
          const ink=new Set()
          country.contour(x,y-60,70,(v,c)=>{if(c)ink.add(v)})
          for(let v=y-39;v<y-6;v++)check(ink.has(v),'open corner '+[k,v])
          corners++
        }
      }
      // The last ridge tile is a vertical face. Only the tiles above it
      // meet the upper rim. Test both hands of rear and front inside turns.
      const top=k=>grid[k]===2&&grid[k+N]===2
      const turns=[0,0,0,0]
      for(let k=N;k<grid.length-N;k++){
        if(!top(k))continue
        for(const side of [-1,1])for(const dy of [-N,N]){
          if(!top(k+side)||!top(k+dy)||top(k+side+dy))continue
          const X=(k%N)*P+(side===1?P-1:0)
          const Y=Math.floor(k/N)*P+(dy>0?P-1:0)
          const index=(side===1?1:0)+(dy>0?2:0)
          turns[index]++
          for(let r=0;r<7;r++){
            const x=X-side*r
            const ink=new Map()
            country.contour(x,Y-10,21,(v,c)=>ink.set(v,c))
            // The corner connects the full horizontal and vertical
            // bands. A four-pixel square at its heart must also be solid.
            for(let h=0;h<7;h++){
              if(r&&h&&(r>3||h>3))continue
              const v=Y-Math.sign(dy)*h
              check(ink.get(v),'open inside corner '+[k,side,dy,r,h])
            }
          }
        }
      }
      check(turns.every(n=>n>0),'missing inside corner orientations')
      const exits=artboard(4*150,5*100)
      for(const d of districts)for(const gate of d.gates){
        const {x,y,dx,dy}=gate
        const tile=patch(x,y,150,100)
        exits.drawImage(tile,joints%4*150,Math.floor(joints/4)*100)
        for(let i=0;i<42;i++)for(let n=-6;n<=6;n++){
          const X=x+i*dx+n*dy,Y=y+i*dy+n*dx
          const edge=approachDistance([gate],X,Y,Math.abs(n)-10)
          check(edge<0,'gap in street '+d.i)
        }
        joints++
      }
      check(joints===19&&districts.every(d=>d.gates.length>=2),'missing exits')
      const ridge=artboard(3*200,3*130)
      const examples=[]
      for(let k=N;k<grid.length-N;k++){
        if(grid[k]!==2||grid[k-N]===2||grid[k+N]!==2)continue
        if(grid[k-1]===2&&grid[k-1-N]===2&&examples.length<5)examples.push(k)
      }
      examples.push(...Array.from(stairs).filter((_,i)=>i%20===0))
      examples.forEach((k,i)=>ridge.drawImage(patch((k%N+.5)*P,(Math.floor(k/N)+.5)*P,200,130),i%3*200,Math.floor(i/3)*130))
      Math.random=randomStream(48)
      const d=dungeons[0],run=p.run=generateRun(d)
      const samples=artboard(640,448)
      let flooded=0
      for(const layout of ['bridges','canals','viaduct','sluice']){
        run.current=run.rooms.findIndex(r=>r.layout===layout)
        check(run.current>=0,'missing room '+layout)
        prepareRoom()
        const s=delve
        s.sleep=false
        const layer=t=>{
          s.clock=t;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,320,224)
          dungeonTraits.paint(s)
          return ctx.getImageData(0,0,320,224).data
        }
        // The main canvas is opaque. Test blue against the cleared black layer.
        const wet=layer(5),blue=(x,y)=>wet[(320*y+x)*4+2]
        for(let x=16;x<304;x++)check(blue(x,174)>0,'dry gap '+[layout,x])
        if(s.room.platform){
          check(blue(0,180)&&blue(319,180)&&blue(5,223),'platform boundary')
        }else check(!blue(15,180)&&!blue(304,180)&&!blue(23,208),'wet wall')
        check(!layer(7).some((c,i)=>i%4===2&&c),'wet after drain '+layout)
        for(const b of s.room.blocks.filter(b=>['void','pool','pit'].includes(b.type))){
          const q={x:b.x+b.w/2,y:b.y+b.h/2}
          check(dist(s.nav.freePosition(q),q)>0,'walkable gap')
        }
        s.clock=4.35;draw(performance.now())
        const {ox,oy}=delveView()
        samples.drawImage(canvas,ox,oy,320,224,flooded%2*320,Math.floor(flooded/2)*224,320,224)
        flooded++
      }
      return {counts:{stairs:stairs.size,corners,turns,joints,flooded},
        images:[exits,ridge,samples].map(g=>g.canvas.toDataURL())}
    }""")
    print(result['counts'])
    if len(sys.argv)>1:
        for name,url in zip(['exits','corners','surge'],result['images']):
            (Path(sys.argv[1])/(name+'.png')).write_bytes(base64.b64decode(url.split(',')[1]))
    assert not errors, errors
    browser.close()
