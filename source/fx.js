// ---------------------------------------------------------------------------
// Spell effects engine. Every effect is drawn on the art-pixel grid: u is the
// size of one art pixel in the current scene (3.2 map units outdoors, 1 inside
// a dungeon), so bolts, rings and sparks stay crisp at every zoom.
// ---------------------------------------------------------------------------
const FX=(()=>{
  const list=[],pops=[]
  const palettes={
    arcane:['#3a2a78','#8d6dff','#c9d4ff','#ffffff'],
    storm:['#3b2a6b','#a97bff','#e6d4ff','#ffffff'],
    fire:['#7a1f2b','#ff6b2e','#ffcf5a','#fff4c2'],
    ice:['#1f3b78','#4aa8ff','#a6f0ff','#ffffff'],
    water:['#16507a','#3ec6e8','#b5f6f2','#ffffff'],
    holy:['#8a5a1a','#ffcf4f','#fff0a8','#ffffff'],
    blade:['#6b2a40','#ff7a7a','#ffd9c9','#ffffff'],
    nature:['#2c5a3a','#79d977','#d4f7a1','#ffffff'],
    arrow:['#6a4a28','#ffbd71','#ffe9b8','#ffffff'],
    poison:['#3d2160','#9f5cff','#b8ec5a','#f1ffd0'],
    steel:['#23324f','#6aa6e8','#cfe6ff','#ffffff'],
    earth:['#4a3b2a','#b89363','#ead9a8','#fff4d6'],
    shadow:['#1c1233','#6a4aa8','#b69cf0','#f0e6ff']
  }
  const hash=s=>{s=Math.sin(s*127.1+311.7)*43758.5453;return s-Math.floor(s)}
  const S=(v,u)=>Math.round(v/u)*u
  const pal=el=>palettes[el]||palettes.arcane
  // --- pixel primitives (sizes in art pixels) ---------------------------
  function R(x,y,w,h,c,u){ctx.fillStyle=c;ctx.fillRect(S(x,u),S(y,u),w*u,h*u)}
  function Pt(x,y,c,u,n=1){const o=-Math.floor(n/2)*u;ctx.fillStyle=c;ctx.fillRect(S(x,u)+o,S(y,u)+o,n*u,n*u)}
  function Ln(x0,y0,x1,y1,w,c,u){
    ctx.fillStyle=c
    const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/u)),o=-Math.floor(w/2)*u
    for(let i=0;i<=n;i++)ctx.fillRect(S(x0+(x1-x0)*i/n,u)+o,S(y0+(y1-y0)*i/n,u)+o,w*u,w*u)
  }
  function Disc(x,y,r,c,u){
    ctx.fillStyle=c
    const cx=S(x,u),cy=S(y,u)
    for(let j=-r;j<=r;j++){const h=Math.floor(Math.sqrt(r*r-j*j+.25));ctx.fillRect(cx-h*u,cy+j*u,(h*2+1)*u,u)}
  }
  function Ring(x,y,r,c,u,th=1,a0=0,a1=TAU,gap=0){
    ctx.fillStyle=c
    const n=Math.max(8,Math.ceil((a1-a0)*r*1.3)),o=-Math.floor(th/2)*u
    for(let i=0;i<n;i++){
      if(gap&&i%gap===0)continue
      const a=a0+(a1-a0)*i/n
      ctx.fillRect(S(x+Math.cos(a)*r*u,u)+o,S(y+Math.sin(a)*r*u*.82,u)+o,th*u,th*u)
    }
  }
  function Poly(pts,w,c,u){for(let i=1;i<pts.length;i++)Ln(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],w,c,u)}
  function zig(a,b,u,seed,amp=1){
    const len=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(2,Math.round(len/(8*u)))
    const nx=-(b.y-a.y)/(len||1),ny=(b.x-a.x)/(len||1),pts=[[a.x,a.y]]
    for(let i=1;i<n;i++){
      const t=i/n,off=(hash(seed+i*3.7)-.5)*11*u*amp*(1-Math.abs(t-.5)*.5)
      pts.push([a.x+(b.x-a.x)*t+nx*off,a.y+(b.y-a.y)*t+ny*off])
    }
    pts.push([b.x,b.y]);return pts
  }
  function spark(x,y,r,c,u){R(x-r*u,y,2*r+1,1,c,u);R(x,y-r*u,1,2*r+1,c,u);R(x-r*u,y,2*r+1,1,c,u)}
  function star(x,y,r,c,u){Ln(x-r*u,y,x+r*u,y,1,c,u);Ln(x,y-r*u,x,y+r*u,1,c,u);Pt(x,y,'#ffffff',u)}
  function soft(x,y,r,col){
    const g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
  }
  const ease=t=>1-(1-t)*(1-t)
  // --- effect renderers ---------------------------------------------------
  const draw={
    // A jagged bolt that jumps from point to point along f.pts.
    bolt(f,a,age,u){
      const c=pal(f.el)
      for(let i=0;i+1<f.pts.length;i++){
        const ag=age-i*f.gap
        if(ag<0||ag>f.life)continue
        const k=ag/f.life,v=Math.floor(ag/50)%3
        const A=f.pts[i],B=f.pts[i+1],path=zig(A,B,u,f.seed+i*7+v*13,f.amp||1)
        ctx.globalAlpha=Math.min(1,(1-k)*1.3)*.4;soft((A.x+B.x)/2,(A.y+B.y)/2,Math.hypot(B.x-A.x,B.y-A.y)*.35+6*u,c[1]+'aa')
        ctx.globalAlpha=Math.min(1,(1-k)*1.6)
        Poly(path,f.fat||3,c[0],u);Poly(path,2,c[1],u);Poly(path,1,c[3],u)
        // Side forks make the arc read as electricity rather than a line.
        for(let j=1;j<path.length-1;j++)if(hash(f.seed+i*11+j*5+v)>.62){
          const side=hash(f.seed+j*9+v)>.5?1:-1,dx=(B.y-A.y),dy=-(B.x-A.x),l=Math.hypot(dx,dy)||1
          Poly([path[j],[path[j][0]+dx/l*side*10*u+ (B.x-A.x)/l*4*u,path[j][1]+dy/l*side*10*u+(B.y-A.y)/l*4*u]],1,c[2],u)
        }
        if(ag<90){ctx.globalAlpha=1-ag/90;Disc(B.x,B.y,3,c[1],u);Disc(B.x,B.y,2,c[3],u)}
        ctx.globalAlpha=1
      }
    },
    // A bolt from the sky onto a target.
    strike(f,a,age,u){
      const ag=age;if(ag<0)return
      const c=pal(f.el),k=ag/f.dur,x=f.x,y=f.y,top=y-f.h*u
      const v=Math.floor(ag/45)%3
      if(k<.55){
        const path=zig({x:x+(hash(f.seed)-.5)*12*u,y:top},{x,y},u,f.seed+v*5,1.3)
        ctx.globalAlpha=1-k*.9
        Poly(path,4,c[0],u);Poly(path,2,c[1],u);Poly(path,1,c[3],u)
        for(let j=2;j<path.length-1;j+=2)if(hash(f.seed+j+v)>.45)Poly([path[j],[path[j][0]+(hash(j+f.seed)>.5?1:-1)*11*u,path[j][1]+8*u]],1,c[2],u)
      }
      const flash=Math.max(0,1-ag/260)
      if(!comfort.dim&&flash>0){ctx.globalAlpha=flash*.8;soft(x,y,34*u,c[2]+'cc')}
      ctx.globalAlpha=Math.max(0,1-k)
      Ring(x,y,Math.round(6+ease(Math.min(1,k*1.6))*(f.r||13)),c[1],u,1)
      for(let j=0;j<6;j++){
        const aa=j*TAU/6+f.seed,rr=3+ease(Math.min(1,k*2))*(f.r||12)
        spark(x+Math.cos(aa)*rr*u,y+Math.sin(aa)*rr*u*.8,1,c[2],u)
      }
      ctx.globalAlpha=1
    },
    // An expanding ring with element-specific decoration.
    nova(f,a,age,u){
      const c=pal(f.el),k=a,r=Math.round(3+ease(k)*f.r),fade=Math.max(0,1-k*k)
      ctx.globalAlpha=fade*.35;soft(f.x,f.y,(r+5)*u,c[1]+'99')
      ctx.globalAlpha=fade*.18;Disc(f.x,f.y,Math.max(1,r-1),c[0],u)
      ctx.globalAlpha=fade
      Ring(f.x,f.y,r,c[0],u,3);Ring(f.x,f.y,r,c[1],u,2);Ring(f.x,f.y,r,c[3],u,1,0,TAU,f.el==='fire'?3:0)
      const n=f.n||10
      for(let j=0;j<n;j++){
        const ang=j*TAU/n+f.seed,x=f.x+Math.cos(ang)*r*u,y=f.y+Math.sin(ang)*r*u*.82
        if(f.el==='ice'||f.el==='water'){
          const h=Math.round(3+3*Math.sin(k*Math.PI)); Ln(x,y,x+Math.cos(ang)*h*u,y+Math.sin(ang)*h*u*.82-h*u*.6,2,c[2],u);Pt(x,y-h*u*.8,c[3],u)
        }else if(f.el==='fire'){
          const h=Math.round(4*(1-k)+2+hash(j+f.seed+Math.floor(age/70))*3);Ln(x,y,x+(hash(j)-.5)*3*u,y-h*u,2,j%2?c[2]:c[1],u);Pt(x,y-h*u,c[3],u)
        }else if(f.el==='holy'){
          Ln(x,y,x+Math.cos(ang)*5*u,y+Math.sin(ang)*5*u*.8,1,c[2],u);star(x+Math.cos(ang)*7*u,y+Math.sin(ang)*7*u*.8,1,c[3],u)
        }else if(f.el==='storm'){
          if(j%2===0){const q=zig({x,y},{x:f.x+Math.cos(ang+.35)*(r+4)*u,y:f.y+Math.sin(ang+.35)*(r+4)*u*.82},u,f.seed+j+Math.floor(age/60),.6);Poly(q,1,c[3],u)}
        }else if(f.el==='poison'){
          Disc(x,y-Math.floor(k*6)*u,1+(j%2),j%2?c[2]:c[1],u)
        }else if(f.el==='earth'||f.el==='steel'){
          if(j%2===0)Ln(x,y,f.x+Math.cos(ang)*(r*.55)*u,f.y+Math.sin(ang)*r*.55*u*.82,1,c[2],u)
        }else{
          Pt(x,y,c[3],u,2)
        }
      }
      if(f.rune&&k<.7){
        ctx.globalAlpha=(.7-k)/.7;Ring(f.x,f.y,Math.max(2,r-6),c[2],u,1,k*6,k*6+TAU*.8,2)
      }
      ctx.globalAlpha=1
    },
    // A projectile that flies from a to b and leaves a trail.
    proj(f,a,age,u){
      const c=pal(f.el),t=Math.min(1,age/f.dur),e=f.ease?t*t:t
      const x=f.a.x+(f.b.x-f.a.x)*e,y=f.a.y+(f.b.y-f.a.y)*e-Math.sin(e*Math.PI)*(f.arc||0)*u
      const ang=Math.atan2(f.b.y-f.a.y,f.b.x-f.a.x)
      for(let i=1;i<=(f.tail||7);i++){
        const te=Math.max(0,e-i*.045),tx=f.a.x+(f.b.x-f.a.x)*te,ty=f.a.y+(f.b.y-f.a.y)*te-Math.sin(te*Math.PI)*(f.arc||0)*u
        ctx.globalAlpha=(1-i/(f.tail||7))*.8
        const j=(hash(f.seed+i+Math.floor(age/40))-.5)*2*u
        if(f.shape==='fireball'||f.shape==='meteor')Disc(tx+j,ty+j-(f.shape==='meteor'?i*u*.4:0),Math.max(1,Math.round((f.size||4)*(1-i/9))),i%2?c[1]:c[2],u)
        else if(f.shape==='shard')Pt(tx,ty,i%2?c[1]:c[2],u,2)
        else if(f.shape==='arrow'||f.shape==='dart')Pt(tx,ty,c[2],u)
        else Disc(tx+j,ty+j,Math.max(1,Math.round(2.4*(1-i/9))),i%2?c[1]:c[2],u)
      }
      ctx.globalAlpha=1
      const s=f.size||4
      if(f.shape==='fireball'||f.shape==='meteor'){soft(x,y,(s+7)*u,c[1]+'aa');Disc(x,y,s,c[0],u);Disc(x,y,s-1,c[1],u);Disc(x,y,Math.max(1,s-2),c[2],u);Pt(x,y,c[3],u,2)}
      else if(f.shape==='orb'){soft(x,y,(s+8)*u,c[1]+'99');Disc(x,y,s,c[0],u);Disc(x,y,s-1,c[1],u);Disc(x,y,Math.max(1,s-2),c[2],u);Pt(x,y,c[3],u,2);star(x,y,s+2,c[3],u)}
      else if(f.shape==='shard'){
        const dx=Math.cos(ang),dy=Math.sin(ang)
        Ln(x-dx*7*u,y-dy*7*u,x+dx*6*u,y+dy*6*u,3,c[0],u);Ln(x-dx*6*u,y-dy*6*u,x+dx*6*u,y+dy*6*u,2,c[1],u);Ln(x-dx*3*u,y-dy*3*u,x+dx*7*u,y+dy*7*u,1,c[3],u)
      }else if(f.shape==='arrow'){
        const dx=Math.cos(ang),dy=Math.sin(ang)
        Ln(x-dx*9*u,y-dy*9*u,x+dx*5*u,y+dy*5*u,1,c[0],u);Ln(x-dx*8*u,y-dy*8*u,x+dx*4*u,y+dy*4*u,1,c[1],u)
        Ln(x+dx*3*u,y+dy*3*u,x+dx*7*u,y+dy*7*u,2,c[3],u);Pt(x-dx*9*u,y-dy*9*u,c[2],u,2)
      }else if(f.shape==='dart'){
        const dx=Math.cos(ang),dy=Math.sin(ang)
        Ln(x-dx*5*u,y-dy*5*u,x+dx*4*u,y+dy*4*u,1,c[0],u);Pt(x+dx*4*u,y+dy*4*u,c[2],u,2);Pt(x-dx*5*u,y-dy*5*u,c[1],u)
      }else Disc(x,y,3,c[1],u)
      if(f.zap&&Math.floor(age/90)!==Math.floor((age-16)/90)){
        for(const z of f.zap)if(hash(z.x+age)>.1)FX.add({k:'bolt',pts:[{x,y},z],el:'storm',gap:0,life:150,seed:Math.floor(age),dg:f.dg,amp:.8,fat:2})
      }
    },
    // A falling projectile that lands at x,y (meteors, arrows, ice).
    drop(f,a,age,u){
      const t=Math.min(1,age/f.dur);if(t>=1)return
      const c=pal(f.el),x=f.x+f.sway*u*(1-t),y=f.y-f.h*u*(1-t*t)
      const px=f.x+f.sway*u*(1-Math.max(0,t-.08)),py=f.y-f.h*u*(1-Math.max(0,t-.08)**2)
      if(f.shape==='meteor'){
        for(let i=1;i<9;i++){ctx.globalAlpha=1-i/9;Disc(x+f.sway*u*i*.25,y-i*u*3.2,Math.max(1,6-i*.6|0),i%2?c[1]:c[2],u)}
        ctx.globalAlpha=1;soft(x,y,16*u,c[1]+'99');Disc(x,y,6,c[0],u);Disc(x,y,5,c[1],u);Disc(x,y,3,c[2],u);Pt(x,y,c[3],u,2)
      }else if(f.shape==='arrow'){
        Ln(px,py,x,y,1,c[0],u);Ln(px-(x-px)*.2,py-(y-py)*.2,x,y,1,c[1],u);Pt(x,y+u,c[3],u,2)
        Ln(x,y-9*u,x,y,1,c[1],u)
      }else{
        Ln(x,y-8*u,x,y,2,c[1],u);Pt(x,y,c[3],u,2);Pt(x,y-8*u,c[2],u)
      }
      ctx.globalAlpha=1
    },
    // Crescent cut that sweeps around the caster.
    slash(f,a,age,u){
      const c=pal(f.el),t=Math.min(1,age/f.dur),n=f.n||1
      for(let s=0;s<n;s++){
        const off=s*.28,tt=clamp((t-off)/(1-off*(n-1)),0,1);if(tt<=0)continue
        const sweep=f.span*ease(tt),start=f.ang-f.span/2+(s%2?f.span*.15:0)
        const samples=Math.max(14,Math.ceil(f.r*sweep/2))
        for(let i=0;i<samples;i++){
          const q=i/samples,aa=start+sweep*q*(s%2?-1:1)+(s%2?sweep:0)
          const rr=f.r*(1-.1*Math.abs(q-.5)*2)
          ctx.globalAlpha=Math.max(0,(1-tt))*(.35+.65*q)
          const x=f.x+Math.cos(aa)*rr*u,y=f.y+Math.sin(aa)*rr*u*.82
          Pt(x,y,c[0],u,4);Pt(x,y,c[1],u,3);Pt(x,y,q>.68?c[3]:c[2],u,2)
        }
        ctx.globalAlpha=1
      }
    },
    // A wall of water or wind driven outward from the caster.
    wave(f,a,age,u){
      const c=pal(f.el),t=Math.min(1,age/f.dur),e=ease(t)
      for(let row=0;row<3;row++){
        const r=Math.round(8+e*f.r-row*7);if(r<4)continue
        ctx.globalAlpha=Math.max(0,1-t)*(1-row*.22)
        for(let i=0;i<22;i++){
          const q=i/21-.5,aa=f.ang+q*f.span,w=Math.sin(i*1.7+age/90+row)*1.6
          const x=f.x+Math.cos(aa)*(r+w)*u,y=f.y+Math.sin(aa)*(r+w)*u*.82
          Pt(x,y,row?c[1]:c[2],u,2)
          if(row===0&&i%3===0)Pt(x,y-2*u,c[3],u)
        }
      }
      ctx.globalAlpha=1
    },
    pillar(f,a,age,u){
      const c=pal(f.el),k=a;if(k>=1)return
      const w=Math.round((f.r||7)*Math.sin(Math.min(1,k*1.6)*Math.PI*.5)*(1-Math.max(0,k-.6)/.4)),h=f.h||90
      ctx.globalAlpha=.55*(1-k*.6);soft(f.x,f.y-h*u*.4,(w+10)*u,c[1]+'88')
      ctx.globalAlpha=1-Math.max(0,k-.6)*2
      R(f.x-w*u,f.y-h*u,w*2+1,h,c[1],u);R(f.x-Math.max(0,w-2)*u,f.y-h*u,Math.max(1,(w-2)*2+1),h,c[2],u);R(f.x-u,f.y-h*u,3,h,c[3],u)
      Ring(f.x,f.y,Math.round(w+6*k*4),c[1],u,1)
      for(let i=0;i<7;i++){const q=(i/7+age/700)%1;spark(f.x+Math.sin(i*5+f.seed)*w*u,f.y-q*h*u,1,c[3],u)}
      ctx.globalAlpha=1
    },
    // Lingering cloud, fog, or thunderhead.
    cloud(f,a,age,u){
      const c=pal(f.el),life=Math.min(1,age/180)*(1-Math.max(0,a-.8)/.2),y0=f.y-(f.high?70*u:0)
      ctx.globalAlpha=life*(f.high?.85:.45)
      for(let i=0;i<14;i++){
        const aa=i*TAU/14+f.seed+age/(f.high?2600:1800),rr=f.r*(.35+.65*hash(i+f.seed))
        const x=f.x+Math.cos(aa)*rr*u,y=y0+Math.sin(aa)*rr*u*.55
        Disc(x,y,Math.round(f.r*.28+hash(i*3+f.seed)*5),i%3?c[0]:c[1],u)
      }
      ctx.globalAlpha=life*(f.high?.9:.28)
      for(let i=0;i<8;i++){
        const aa=i*TAU/8+f.seed*2-age/2200,rr=f.r*.55*hash(i*7+f.seed)
        Disc(f.x+Math.cos(aa)*rr*u,y0+Math.sin(aa)*rr*u*.5-u*2,Math.round(f.r*.2+3),c[1],u)
      }
      if(f.high&&hash(Math.floor(age/110)+f.seed)>.55){
        ctx.globalAlpha=life;const sx=f.x+(hash(Math.floor(age/110)+f.seed*3)-.5)*f.r*1.4*u
        Poly(zig({x:sx,y:y0+6*u},{x:sx+(hash(age)-.5)*20*u,y:y0+30*u},u,Math.floor(age/55)),1,c[3],u)
      }
      ctx.globalAlpha=1
    },
    // Shield bubble that follows the caster.
    ward(f,a,age,u){
      const o=f.follow?f.follow():f,c=pal(f.el),fade=Math.min(1,age/160)*(1-Math.max(0,age-(f.dur-380))/380)
      if(fade<=0)return
      const x=o.x,y=o.y+(f.dy||0)*u,r=f.r
      ctx.globalAlpha=fade*.22;Disc(x,y,r,c[1],u)
      ctx.globalAlpha=fade*.6;soft(x,y,(r+5)*u,c[1]+'88')
      ctx.globalAlpha=fade
      Ring(x,y,r,c[2],u,1);Ring(x,y,r-1,c[1],u,1,age/260,age/260+TAU*.7,3)
      for(let i=0;i<6;i++){
        const aa=i*TAU/6+age/520;Pt(x+Math.cos(aa)*r*u,y+Math.sin(aa)*r*u*.82,c[3],u,2)
      }
      ctx.globalAlpha=1
    },
    heal(f,a,age,u){
      const o=f.follow?f.follow():f,c=pal(f.el)
      for(let i=0;i<9;i++){
        const q=(age/900+i/9)%1,x=o.x+Math.sin(i*2.3+age/380)*13*u,y=o.y-q*40*u
        ctx.globalAlpha=Math.sin(q*Math.PI)*(1-Math.max(0,a-.8)/.2)
        if(i%3===0){R(x-u,y-2*u,1,5,c[2],u);R(x-2*u,y,5,1,c[2],u);Pt(x,y,c[3],u)}else Pt(x,y,c[i%2?2:1],u,2)
      }
      ctx.globalAlpha=Math.max(0,1-a)*.5;soft(o.x,o.y-8*u,24*u,c[1]+'99');ctx.globalAlpha=1
    },
    rain(f,a,age,u){
      const c=pal(f.el),life=Math.min(1,age/150)*(1-Math.max(0,a-.85)/.15)
      ctx.globalAlpha=life*.14;Disc(f.x,f.y,Math.round(f.r),c[1],u)
      ctx.globalAlpha=life
      Ring(f.x,f.y,Math.round(f.r),c[1],u,1,age/500,age/500+TAU*.85,4)
      for(let i=0;i<18;i++){
        const q=(age/330+hash(i+f.seed))%1,aa=hash(i*3+f.seed)*TAU,rr=Math.sqrt(hash(i*5+f.seed))*f.r
        const x=f.x+Math.cos(aa)*rr*u,y=f.y+Math.sin(aa)*rr*u*.8
        Ln(x,y-q*46*u+0,x,y-q*46*u-6*u,1,i%3?c[2]:c[3],u)
        if(q>.94)Ring(x,y,2,c[2],u,1)
      }
      ctx.globalAlpha=1
    },
    burst(f,a,age,u){
      const c=pal(f.el),n=f.n||10
      ctx.globalAlpha=Math.max(0,1-a)
      for(let i=0;i<n;i++){
        const aa=i*TAU/n+f.seed,rr=(2+ease(a)*(f.r||12))
        const x=f.x+Math.cos(aa)*rr*u,y=f.y+Math.sin(aa)*rr*u*.8
        Pt(x,y,i%2?c[2]:c[3],u,i%3?1:2)
      }
      ctx.globalAlpha=Math.max(0,1-a*1.6)*.7;soft(f.x,f.y,(f.r||12)*u*.9,c[1]+'aa');ctx.globalAlpha=1
    },
    trail(f,a,age,u){
      const c=pal(f.el);ctx.globalAlpha=Math.max(0,1-a)
      for(let i=0;i<7;i++){
        const q=i/6,x=f.a.x+(f.b.x-f.a.x)*q,y=f.a.y+(f.b.y-f.a.y)*q
        ctx.globalAlpha=Math.max(0,1-a-q*.3)*.7;Disc(x,y-4*u,Math.round(5-q*2),c[q>.5?1:0],u)
      }
      Ln(f.a.x,f.a.y-5*u,f.b.x,f.b.y-5*u,1,c[3],u);ctx.globalAlpha=1
    },
    // Mark over a target: crosshair, curse sigil, root vines.
    mark(f,a,age,u){
      const c=pal(f.el),o=f.follow?f.follow():f;if(!o)return
      ctx.globalAlpha=Math.max(0,1-Math.max(0,a-.8)/.2)
      const r=Math.round(9-Math.min(4,age/60)+Math.sin(age/90))
      Ring(o.x,o.y,r,c[1],u,1);Ln(o.x-(r+3)*u,o.y,o.x-(r-3)*u,o.y,1,c[3],u);Ln(o.x+(r-3)*u,o.y,o.x+(r+3)*u,o.y,1,c[3],u)
      Ln(o.x,o.y-(r+3)*u,o.x,o.y-(r-3)*u,1,c[3],u);Ln(o.x,o.y+(r-3)*u,o.x,o.y+(r+3)*u,1,c[3],u)
      ctx.globalAlpha=1
    },
    vines(f,a,age,u){
      const o=f.follow?f.follow():f;if(!o)return;const c=pal(f.el),g=Math.min(1,age/220)
      ctx.globalAlpha=Math.max(0,1-Math.max(0,a-.85)/.15)
      for(let i=0;i<5;i++){
        const aa=i*TAU/5+.4,h=Math.round(16*g)
        let px=o.x+Math.cos(aa)*8*u,py=o.y+Math.sin(aa)*4*u
        for(let j=1;j<=h;j+=2){
          const nx=o.x+Math.cos(aa+j*.16)*(8-j*.2)*u,ny=o.y+Math.sin(aa)*4*u-j*u
          Ln(px,py,nx,ny,2,c[0],u);Ln(px,py,nx,ny,1,c[j%4?1:2],u);px=nx;py=ny
        }
      }
      ctx.globalAlpha=1
    }
  }
  function add(f){
    f.t0=f.t0||performance.now();f.seed=f.seed??Math.random()*100
    f.dur=f.dur||(f.life?f.life+(f.pts?f.pts.length*f.gap:0):500)
    list.push(f);return f
  }
  function popup(x,y,txt,col,opt={}){pops.push({x,y,txt:String(txt),col,t0:performance.now()+(opt.delay||0),crit:!!opt.crit,dg:!!delve,big:opt.big})}
  function render(now,dg,room=null){
    const u=dg||room?1:tileUnit
    for(let i=list.length-1;i>=0;i--)if(now>list[i].t0+list[i].dur+80)list.splice(i,1)
    for(const f of list){
      if(!!f.dg!==dg||(f.room??null)!==room||now<f.t0)continue
      const age=now-f.t0,a=Math.min(1,age/f.dur)
      ctx.save();(draw[f.k]||(()=>{}))(f,a,age,u);ctx.restore();ctx.globalAlpha=1
    }
  }
  function renderPops(now,dg){
    for(let i=pops.length-1;i>=0;i--)if(now>pops[i].t0+900)pops.splice(i,1)
    for(const q of pops){
      if(q.dg!==dg||now<q.t0)continue
      const k=(now-q.t0)/900,rise=Math.sin(Math.min(1,k*1.4)*Math.PI*.5)*(q.crit?34:26)
      const pos=ctx.getTransform().transformPoint({x:q.x,y:q.y})
      ctx.save();ctx.setTransform(1,0,0,1,Math.round(pos.x),Math.round(pos.y-rise*(dg?1:1)))
      ctx.globalAlpha=k>.7?1-(k-.7)/.3:1
      const size=q.crit?15:q.big?13:11
      ctx.font=size+'px Dawnfont, monospace';ctx.lineJoin='round';ctx.lineWidth=3
      const left=-Math.round(ctx.measureText(q.txt).width/2)
      ctx.strokeStyle='#241033';ctx.strokeText(q.txt,left,0)
      ctx.fillStyle=q.col;ctx.fillText(q.txt,left,0)
      if(q.crit){ctx.fillStyle='#ffffff';ctx.fillText(q.txt,left,-1)}
      ctx.restore()
    }
  }
  // --- status markers drawn on top of each foe ------------------------------
  function status(e,x,top,w,mid,u,now){
    if(e.stun>0){
      for(let i=0;i<3;i++){
        const aa=now/230+i*TAU/3,sx=x+Math.cos(aa)*8*u,sy=top-2*u+Math.sin(aa)*2.5*u
        star(sx,sy,1,'#ffe66b',u);Pt(sx,sy,'#fff7c2',u)
      }
    }
    if(e.slow>0){
      ctx.globalAlpha=.28;Disc(x,mid,Math.round(w/2/u+1),'#7fd4ff',u);ctx.globalAlpha=1
      for(let i=0;i<4;i++){const q=(now/800+i/4)%1;Pt(x+Math.sin(i*4+now/500)*w*.45,mid+w*.25-q*w*.5,'#d9f7ff',u)}
      Ln(x-w*.35,mid+w*.45,x-w*.25,mid+w*.15,2,'#b8efff',u);Ln(x+w*.35,mid+w*.45,x+w*.25,mid+w*.15,2,'#b8efff',u)
    }
    if(e.dot){
      const poison=e.dot.poison
      for(let i=0;i<4;i++){
        const q=(now/620+i/4)%1,fx=x+Math.sin(i*5+now/300)*w*.35,fy=mid+w*.2-q*w*.9
        ctx.globalAlpha=1-q*.8
        if(poison){Disc(fx,fy,1+(i%2),i%2?'#b8ec5a':'#9f5cff',u)}
        else{Pt(fx,fy,i%2?'#ffcf5a':'#ff6b2e',u,2);Pt(fx,fy-u*2,'#fff4c2',u)}
      }
      ctx.globalAlpha=1
    }
    if(e.shock>0){
      for(let i=0;i<3;i++){
        const seed=Math.floor(now/70)+i*17,a0=hash(seed)*TAU
        const p0={x:x+Math.cos(a0)*w*.5,y:mid+Math.sin(a0)*w*.45},p1={x:x+Math.cos(a0+1.4)*w*.5,y:mid+Math.sin(a0+1.4)*w*.45}
        Poly(zig(p0,p1,u,seed,.7),1,i%2?'#e6d4ff':'#a97bff',u)
      }
    }
    if(e.vuln>0){
      const r=6;Ring(x,top-6*u,r,'#ff6a6a',u,1);Ln(x-9*u,top-6*u,x-4*u,top-6*u,1,'#ffd2d2',u);Ln(x+4*u,top-6*u,x+9*u,top-6*u,1,'#ffd2d2',u)
    }
  }
  function clear(){list.length=0;pops.length=0}
  return {add,render,renderPops,popup,status,clear,list,pops,palettes,pal,hash,zig,Poly,Ln,Pt,Disc,Ring,R,star,soft}
})()
