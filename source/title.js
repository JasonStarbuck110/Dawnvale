// All coordinates are in the original title paintings' pixel grids. The
// transparent layer shares the picture's cropping rules, even on tablets.
const animateTitle=(()=>{
  const scene=$('titleScene'),portrait=matchMedia('(orientation:portrait)')
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  let last=-Infinity,tall,ctx,gold,river
  function prepare(){
    tall=portrait.matches
    const artboard=tall?art.portrait:art.cover
    const w=scene.width=artboard.width,h=scene.height=artboard.height
    ctx=scene.getContext('2d')
    // Sample the artwork once to confine reflections to water and lettering.
    const mask=document.createElement('canvas')
    mask.width=w;mask.height=h
    const pen=mask.getContext('2d',{willReadFrequently:true})
    pen.drawImage(artboard,0,0)
    const pixels=pen.getImageData(0,0,w,h).data
    gold=Array.from({length:w},()=>[])
    river=[]
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=4*(x+y*w),r=pixels[i],g=pixels[i+1],b=pixels[i+2]
      if(y>(tall?70:26)&&y<(tall?132:125)&&x>(tall?14:91)&&x<(tall?256:507)
        &&r>205&&g>124&&b<g*.75)gold[x].push(y)
      const water=tall?x>158&&y>241&&y<310:x>455&&y>200&&y<282
      if(water&&b>211&&g>153&&r<107&&b>g+10)river.push([x,y])
    }
  }
  function dot(x,y,color,w=1,h=1){
    ctx.fillStyle=color
    ctx.fillRect(Math.round(x),Math.round(y),w,h)
  }
  function glow(x,y,r,color){
    const light=ctx.createRadialGradient(x,y,0,x,y,r)
    light.addColorStop(0,color);light.addColorStop(1,color+'00')
    ctx.fillStyle=light
    ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  function star(x,y,power){
    if(power<=0)return
    const n=Math.ceil(3*power)
    ctx.globalAlpha=power
    glow(x,y,n*2+2,'#ffda4c')
    dot(x-n,y,'#fff6bb',n*2+1)
    dot(x,y-n,'#fff6bb',1,n*2+1)
    dot(x,y,'white')
    ctx.globalAlpha=1
  }
  function mill(t){
    // Hillside, pitched roof and stone tower behind the turning sails.
    ctx.save()
    ctx.translate(tall?39:61,tall?219:166)
    if(tall)ctx.scale(.72,.72)
    for(let i=-15;i<=14;i++){
      const y=i+1
      if(Math.abs(i)<2)continue
      for(let k of [-1,1]){
        const x=k*Math.abs(i)
        dot(x-4,y-1,i<0?'#0264a3':'#0573a8',9,3)
        if(i<0&&i>-13&&i<-9)dot(x-4,y-1,'#148fa8',9)
        if(i>1&&i<6)dot(x-4,y,'#169597',8)
      }
    }
    for(let i=0;i<9;i++){
      dot(-3-i,-4+i,'#19293f',6+i*2)
      dot(-2-i,-4+i,'#753641',4+i*2)
    }
    for(let i=0;i<12;i++){
      const n=6+Math.floor(i/4)
      dot(-n,5+i,'#3e3e59',2*n)
      dot(-n+1,5+i,'#a19699',n-2)
      dot(-2,5+i,'#fff1c5',n+1)
    }
    dot(1,9,'#463543',2,4)
    for(let k=0;k<4;k++){
      const a=t*.55+Math.PI*(.25+k/2)
      const co=Math.cos(a),si=Math.sin(a)
      for(let edge of [true,false]){
        for(let i=1;i<=17;i++){
          const n=i<5?0:i<11?1:2
          for(let j=-n;j<=n;j++){
            const x=i*co-j*si,y=i*si+j*co
            if(edge)dot(x-1,y-1,'#3c3043',4,4)
            else dot(x,y,i<4?'#ae5827':j===-n?'#e29957':i%5?'#fff2bc':'#edc284',2,2)
          }
        }
      }
    }
    dot(-1,-1,'#873e23',4,4);dot(0,-1,'#ffba4b',2,2)
    ctx.restore()
  }
  function sky(t,w){
    const x=tall?141:312,y=tall?82:50
    ctx.globalAlpha=.40+.15*Math.sin(1.6*t)
    glow(x,y,38,'#fffacd')
    ctx.globalAlpha=1
    // A ragged skein, alternating quick wing beats with longer glides.
    for(let i=0;i<5;i++){
      const j=(t%23)/23
      const u=w*(.79-j*.68)+i*8
      const v=(tall?172:140)+Math.sin(i*2.4+t*.9)*2-2*Math.abs(i-2)
      const wing=Math.sin(t*11+i*2)>0?1:-1
      ctx.globalAlpha=Math.min(1,j*10,(1-j)*10)*.94
      dot(u,v,'#faffff',2)
      for(let k of [-1,1]){
        dot(u+2*k,v-wing,'#faffff',2)
        if(i===0||i===3)dot(u+3*k,v-wing*2,'#faffff',2)
      }
    }
    ctx.globalAlpha=1
    // A narrow glint passes across the raised gold faces.
    const start=Math.floor((t%8)*w*.46-w*.2)
    for(let x=Math.max(0,start-34);x<Math.min(w,start+24);x++){
      for(const y of gold[x]){
        const a=1-Math.abs(x-start+(y-80)*.36)/14
        if(a>0){ctx.globalAlpha=a*.78;dot(x,y,'#fffbe6')}
      }
    }
    ctx.globalAlpha=1
    const gems=tall?[[39,79],[94,98],[182,104],[225,77]]:[[119,36],[196,49],[309,111],[428,43],[471,85]]
    gems.forEach(([x,y],i)=>star(x,y,Math.max(0,Math.cos(t*1.65-i*2.08))**10))
  }
  function stream(t){
    for(let i=0;i<river.length;i+=29){
      const [x,y]=river[i],wave=Math.sin(t*4+i*1.74)
      if(wave<.72)continue
      ctx.globalAlpha=(wave-.72)*3
      dot(x,y,'#edffff',wave>.92?3:1)
    }
    const falls=tall?[[250,220,12],[239,256,15]]:[[581,174,16],[562,234,25],[504,171,17]]
    for(const [x,y,h] of falls)for(let i=0;i<7;i++){
      const v=(t*1.6+i*.277)%1
      ctx.globalAlpha=Math.sin(Math.PI*v)*.88
      dot(x+(i%5)-v*5,y+v*h,'#ecffff',1,3)
    }
    ctx.globalAlpha=1
  }
  function meadow(t,w,h){
    const ground=tall?378:278
    for(let i=0;i<46;i++){
      const s=i*17.3
      const x=w*((i*.618)%1)+Math.sin(s+t*.63)*10
      const y=ground+(h-ground)*((i*.71)%1)-10+8*Math.sin(t*.87+s*.43)
      const a=Math.max(0,Math.sin(s+t*(1.1+.3*Math.sin(i))))**2
      if(!a)continue
      ctx.globalAlpha=a
      glow(x,y,5,'#d2ef29')
      dot(x,y,'#ffff90',i%3?1:2)
    }
    // Wind carries tumbling petals from the canopy toward the heroes.
    for(let i=0;i<13;i++){
      const phase=(t/(8+i%5)+i*.618)%1
      const bend=Math.sin(i*45+t*1.7)
      const x=(i%2?w:0)+(i%2?-1:1)*(w*(.02+.33*phase)+bend*13+Math.sin(i*12)*34)
      const y=(ground+35)*phase+6*Math.cos(i+t)
      ctx.globalAlpha=Math.min(1,phase*10,(1-phase)*9)
      const pink=i%3===0
      dot(x,y,pink?'#c53b59':'#466721',3,2)
      dot(x+bend,y-1,pink?'#ffb7b3':'#ffe15a',2+Math.round(bend),2)
      dot(x+1,y-1,pink?'#fff8e5':'#fff8aa')
    }
    ctx.globalAlpha=1
    const x=tall?95:229,y=tall?289:159
    ctx.globalAlpha=.7+.3*Math.sin(t*3)
    glow(x,y,12,'#59feff')
    ctx.globalAlpha=1
    star(x,y,Math.max(0,Math.sin(t*2.6)))
    star(tall?154:346,tall?343:238,Math.max(0,Math.sin(t*1.7))**6)
  }
  return now=>{
    if(still.matches){scene.hidden=true;return}
    if(document.hidden||now-last<1000/24)return
    last=now
    if(tall!==portrait.matches)prepare()
    scene.hidden=false
    const w=scene.width,h=scene.height,t=now/1000
    ctx.clearRect(0,0,w,h)
    sky(t,w);mill(t);stream(t);meadow(t,w,h)
  }
})()
