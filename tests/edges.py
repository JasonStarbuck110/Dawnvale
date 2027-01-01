"""Render each road transition beside its closest exposed forest corner, in both cameras."""
from pathlib import Path
import shutil, sys, base64
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
    t=b.new_page(viewport={'width':768,'height':576})
    t.add_init_script('window.requestAnimationFrame=()=>0')
    t.route('http://local.test/**',lambda r:r.fulfill(path=root/'Dawnvale.html',content_type='text/html'))
    t.goto('http://local.test/')
    t.wait_for_function('ready',polling=100,timeout=90000)
    files=t.evaluate("""()=>{
      begin(2);resume();p.passage=7;p.q=5;p.clears.fill(1);passages.load();enemies=[]
      const {grid,N,U}=country,points=[],corners=[]
      for(let k=N;k<grid.length-N;k++){
        if(grid[k]!==1)continue
        for(const a of [-1,1])for(const b of [-N,N]){
          if(!grid[k+a]&&!grid[k+b]&&!grid[k+a+b])corners.push({x:(k%N+.5+a)*U,y:(Math.floor(k/N)+.5+b/N)*U})
        }
      }
      for(const d of districts)for(const g of d.gates){
        const point={x:g.x*tileUnit,y:g.y*tileUnit}
        corners.sort((a,b)=>dist(a,point)-dist(b,point))
        points.push(point,corners.shift())
      }
      if(points.length!==38)throw Error('missing road transition')
      return [true,false].map(view=>{
        changeCamera(view)
        const sheet=document.createElement('canvas')
        sheet.width=6*256;sheet.height=7*192
        const c=sheet.getContext('2d')
        points.forEach((point,i)=>{
          Object.assign(p,freePosition(point));draw(2250)
          c.drawImage(canvas,i%6*256,Math.floor(i/6)*192,255,191)
        })
        return sheet.toDataURL().split(',')[1]
      })
    }""")
    for name,encoded in zip(['overhead','scenic'],files):
        (Path(sys.argv[1])/('edges-'+name+'.png')).write_bytes(base64.b64decode(encoded))
    b.close()
    print('19 exits + 19 forest corners in each camera')
