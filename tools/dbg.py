import sys;sys.path.insert(0,'/home/claude/work/tools')
from fxprobe import open_game
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b,page,errors=open_game(pw)
    page.evaluate("begin(0);resume()")
    print(page.evaluate("""()=>{const s=setPieces[0];const i=Math.floor(s.x/CHUNK),j=Math.floor(s.y/CHUNK),size=CHUNK*pixelScale;
      const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');
      let err=null;try{paintSetPieces(g,i*size,j*size,size)}catch(e){err=String(e)}
      const px=Math.round(s.x*pixelScale-i*size),py=Math.round(s.y*pixelScale-j*size);
      return [err,s.type,i*size,j*size,Array.from(g.getImageData(px,py,1,1).data),Array.from(g.getImageData(px-20,py,1,1).data)]}"""))
    b.close()
