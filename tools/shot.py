import sys,json,time,pathlib,base64
from playwright.sync_api import sync_playwright
html=pathlib.Path(sys.argv[1]).read_text()
out=sys.argv[2]
js=sys.argv[3]   # JS expression returning [x,y,w,h] in tile (pixel) coords
scale=int(sys.argv[4]) if len(sys.argv)>4 else 2
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1000,'height':700})
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)[:300]))
    page.set_content(html)
    page.wait_for_function('typeof ready!=="undefined" && ready',timeout=90000)
    data=page.evaluate('''([sel,scale])=>{
      const [X,Y,W,H]=eval(sel)
      const size=CHUNK*pixelScale
      const c=document.createElement('canvas');c.width=W*scale;c.height=H*scale
      const g=c.getContext('2d');g.imageSmoothingEnabled=false
      for(let j=Math.floor(Y/size);j<=Math.floor((Y+H)/size);j++)for(let i=Math.floor(X/size);i<=Math.floor((X+W)/size);i++){
        const t=terrainChunk(i,j)
        g.drawImage(t,(i*size-X)*scale,(j*size-Y)*scale,size*scale,size*scale)
      }
      // props
      for(const [k,list] of cells){for(const o of list){const im=art[o.img];if(!im||!im.width)continue
        const px=o.x/tileUnit,py=o.y/tileUnit
        if(px<X-60||px>X+W+60||py<Y-60||py>Y+H+60)continue
        g.drawImage(im,(px-im.width/2-X)*scale,(py-im.height-Y)*scale,im.width*scale,im.height*scale)}}
      return c.toDataURL('image/png')
    }''',[js,scale])
    pathlib.Path(out).write_bytes(base64.b64decode(data.split(',')[1]))
    print('saved',out,errors)
    b.close()
