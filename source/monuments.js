// Scenery at road scale. All footprints, paving and animated details share
// one local pixel grid. The anchor is at the front of the solid masonry.
const monuments=(()=>{
  const T=tileUnit, {round,abs,sin,cos,PI,sqrt}=Math
  const sites=[
    {id:'mill',area:'Briar Meadows',name:'Briar Mill',x:2695,y:12282,verb:'Turn',fx:'castWater',
      hint:'The millrace runs south to Mossport.',art:mill,base:[[-29,-18,25,1],[25,-10,46,1]],width:45,height:69},
    {id:'dial',area:'Willow Lake',name:'Willow Orrery',x:5440,y:11310,verb:'Align',fx:'castArcane',
      hint:'The morning star rises over Willow Lake.',art:orrery,island:true,base:[[-15,-11,15,2]],width:19,height:45},
    {id:'bell',area:'Bell Hill',name:'Wayfarer Bell',x:3900,y:14836,verb:'Ring',fx:'quest',
      hint:'The ferry bell echoes south to Mossport.',art:belfry,arch:true,base:[[-34,-12,-17,2],[17,-12,34,2]],width:36,height:77},
    {id:'petal',area:'Warden Hill',name:'Petal Gate',x:18600,y:9750,verb:'Wish',fx:'castNature',
      hint:'The wind carries your wish to Rosehaven.',art:gate,arch:true,base:[[-33,-10,-19,2],[19,-10,33,2]],width:45,height:60},
    {id:'wolf',area:'Frostfang Pass',name:'Rimefang Spring',x:16990,y:2650,verb:'Listen',fx:'castIce',
      hint:'You hear water running beneath Frostfang Pass.',art:spring,base:[[-35,-21,35,4]],width:35,height:54},
    {id:'light',area:'Glasswater',name:'Glasswater Light',x:24648,y:16335,verb:'Light',fx:'castFire',
      hint:'A signal for the boats of Tidefall.',art:beacon,island:true,base:[[-17,-16,17,2]],width:20,height:86}
  ]
  for(const s of sites){
    s.monument=true
    s.step={x:s.x,y:s.y+T*(s.island?12:17)}
  }
  function build(){
    for(const s of sites)for(const [l,t,r,b] of s.base)
      townBlocks.push({x0:s.x+l*T,x1:s.x+r*T,y0:s.y+t*T,y1:s.y+b*T,terrain:true,kind:'monument'})
  }
  const islands=sites.filter(s=>s.island)
  // Elliptical quays overlap the last planks of the two T piers.
  function deck(x,y){
    for(const s of islands){
      if(abs(x-s.x)>36*T||abs(y-s.y)>23*T)continue
      if(((x-s.x)/(36*T))**2+((y-s.y)/(23*T))**2<=1)return true
    }
    return false
  }
  const near=o=>sites.find(s=>dist(s,o)<285)
  const reach=o=>sites.find(s=>dist(s.step,o)<90)
  // Named routes coexist with numeric camp and grotto routes.
  const tracked=()=>typeof p.route==='string'?sites.find(s=>s.id===p.route):null
  function track(i){
    if(delve||i>=0&&passages.deny(sites[i]))return
    clearRoom()
    p.route=sites[i]?.id??-1;p.seek=-1
    resume()
    note(i<0?'Quest tracking resumed':'Follow the arrow to '+sites[i].name)
  }
  function discover(){
    if(tracked()&&reach(p)===tracked())p.route=-1
    const s=near(p)
    if(s&&!p.sites[s.id]&&!passages.locked(s)){
      p.sites[s.id]=1
      note('You discovered '+s.name)
    }
  }
  function use(s){
    if(reach(p)!==s||passages.deny(s))return
    const t=performance.now()
    if(t-s.start<700)return
    s.start=t
    sound.fx(s.fx,s.arch ? .78 : 1,0,.68)
    note(s.hint)
  }
  function tap(point){
    for(const s of sites){
      const x=abs(point.x-s.x)/T,y=(projectedY(point.x,point.y)-projectedY(s.x,s.y))/T
      if(x>s.width||y>3||y<-s.height||s.arch&&x<16&&y>-25)continue
      if(reach(p)===s)use(s)
      else headFor(s.step,()=>use(s))
      return true
    }
    return false
  }
  function collect(items,visible){
    for(const s of sites)if(visible(s.x,s.y))items.push(s)
  }

  // Pixel primitives. Build at native resolution, including in the tilted view.
  const ink='#37283b',cream='#fff1b4',gold='#f6b640',rust='#ae5b2c',teal='#25757b'
  const stone=[ink,'#534458','#837080','#bba198','#e7ceb0','#fff2c9']
  const wood=[ink,'#633138','#984534','#c76c3b','#ec9950','#ffcc7b']
  const blue=[ink,'#34345a','#385184','#4479a1','#5fa8bf','#a5e4dd']
  const snow=[ink,'#373b67','#516594','#819ec9','#b7dbfa','#f8ffff']
  let g
  function box(x,y,w,h,c){
    g.fillStyle=c;g.fillRect(round(x),round(y),w,h)
  }
  function oval(x,y,w,h,c){
    for(let i=-h;i<=h;i++){
      const k=round(w*sqrt(1-(i/(h+.4))**2))
      box(x-k,y+i,2*k+1,1,c)
    }
  }
  function line(x,y,u,v,c,n=1){
    const len=Math.ceil(Math.max(abs(u-x),abs(v-y),1))
    for(let i=0;i<=len;i++)box(x+(u-x)*i/len,y+(v-y)*i/len,n,n,c)
  }
  function block(x,y,w,h,pal=stone){
    box(x,y,w,h,pal[0]);box(x+1,y+1,w-2,h-2,pal[2])
    box(x+1,y+1,w-3,h-3,pal[3]);box(x+1,y+1,w-3,1,pal[5]);box(x+1,y+2,1,h-3,pal[4])
    box(x+w-2,y+2,1,h-3,pal[1])
  }
  function gem(x,y,r,c){
    for(let j=-r;j<=r;j++){
      const w=r-abs(j)
      box(x-w,y+j,w*2+1,1,ink)
      if(w)box(x-w+1,y+j,w*2-1,1,c)
      if(w>1)box(x-w+1,y+j,w-1,1,'#fff7c8')
    }
  }
  function glint(x,y,n){
    box(x-n,y,n*2+1,1,cream);box(x,y-n,1,n*2+1,'#fff')
  }
  function halo(x,y,r,color){
    const v=g.createRadialGradient(x,y,0,x,y,r)
    v.addColorStop(0,color+'b0');v.addColorStop(1,color+'00')
    g.fillStyle=v;g.fillRect(x-r,y-r,2*r,2*r)
  }
  function tendril(x,y,n,flowers=false){
    for(let j=0;j<n;j++){
      const u=x+round(sin(j*.55)),v=y+j,d=j%2?-1:1
      box(u,v,1,2,'#31533e')
      if(j%3)continue
      box(u+d-1,v,4,3,flowers?'#883552':'#225337')
      box(u+d,v,3,2,flowers?'#fb8196':'#60ae41')
      box(u+d,v,2,1,flowers?'#ffdaa9':'#bde351')
    }
  }
  function quay(){
    for(const [y,w,h,c] of [[8,38,24,'#21467e88'],[6,36,23,ink],[5,35,23,stone[1]],[3,35,23,stone[2]]])oval(0,y,w,h,c)
    for(let j=-6;j<=6;j++){
      const x=round(36*sin(j*.24)),y=round(23*cos(j*.24))
      box(x,y,1,6,stone[1]);box(x+1,y,1,4,stone[3]);box(x-2,y+6,5,1,'#7fe2df')
    }
    for(const [w,h,c] of [[36,23,ink],[35,22,stone[4]],[33,20,stone[2]],[31,18,stone[3]],[25,14,stone[2]],[23,13,'#776378']])oval(0,0,w,h,c)
    for(let i=0;i<24;i++){
      const a=i*PI/12
      line(cos(a)*25,sin(a)*14,cos(a)*35,sin(a)*22,stone[2])
      if(!(i%3))gem(cos(a)*29,sin(a)*17,2,gold)
    }
  }
  function paint(context,x0,y0,size){
    g=context
    for(const s of sites){
      const x=round(s.x/T),y=round(s.y/T)
      if(x<x0-70||x>x0+size+70||y<y0-70||y>y0+size+70)continue
      g.save();g.translate(x,y)
      if(s.island)quay()
      else{
        const icy=s.id==='wolf',pal=icy?snow:stone,rng=randomStream(s.x)
        // Worn flags merge back into the dirt on either side of the threshold.
        for(let j=-6;j<=6;j++)for(let i=-4;i<=4;i++){
          if(rng()<(abs(j)/7)**2+abs(i)/12||!s.arch&&j<0)continue
          const u=i*8-4+(j%2)*3,v=j*5
          g.globalAlpha=.85-abs(j)*.08
          box(u,v,7,5,pal[2]);box(u,v,7,4,pal[3]);box(u+1,v,5,1,pal[4])
        }
        g.globalAlpha=1
      }
      if(s.arch)box(-25,-10,52,12,'#4a273330')
      for(const [l,t,r,b] of s.base)oval((l+r)/2+2,(b+t)/2+3,round((r-l)/2)+4,round((b-t)/2)+3,'#24183157')
      g.restore()
    }
  }
  function draw(s,now){
    const age=now-s.start,active=age>=0&&age<4200,frame=Math.floor(now/75)
    if(!s.image){
      s.image=document.createElement('canvas')
      s.image.width=184;s.image.height=144
    }
    if(frame!==s.frame||active!==s.active){
      s.frame=frame;s.active=active
      g=s.image.getContext('2d');g.setTransform(1,0,0,1,92,104)
      g.clearRect(-92,-104,184,144)
      s.art(frame*.075,active?sin(PI*age/4200):0)
    }
    ctx.save()
    const u=(p.x-s.x)/T,v=(p.y-s.y)/T
    if(abs(u)<s.width+4&&v<0&&v>-(s.height-5)&&(!s.arch||v<-9))ctx.globalAlpha*=.46
    ctx.drawImage(s.image,round(s.x/T-92)*T,round(s.y/T-104)*T,184*T,144*T)
    ctx.restore()
  }
  function pin(s){
    if(!s.pin){
      s.pin=document.createElement('canvas')
      s.pin.width=112;s.pin.height=112
      g=s.pin.getContext('2d');g.translate(56,round((112+s.height)/2)-5)
      if(s.island)quay()
      s.art(0,0)
    }
    return s.pin
  }

  function roof(x,y,r,h,pal,sweep=0){
    for(let j=0;j<=h;j++){
      const w=round(r*(.27+.73*j/h))
      for(let i=-w;i<=w;i++){
        const lift=round(sweep*(abs(i)/r)**3)
        const edge=abs(i)===w||j===h||!j,hip=round(w*.64)
        const light=i<-hip?1:i>hip?-1:0
        const tone=j%5===4?2:j%5===0?4:3
        box(x+i,y+j-lift,1,2,pal[edge?0:abs(i)===hip?5:Math.min(5,tone+light-((i+100+Math.floor(j/5)*2)%5===0?1:0))])
      }
    }
    for(let i=-r;i<=r;i++){
      const a=y+h-round(sweep*(abs(i)/r)**3)
      box(i+x,a,1,4,ink);box(i+x,a+1,1,1,gold);box(i+x,a+2,1,1,rust)
    }
    block(x-round(.27*r)-1,y-2,round(.27*r)*2+3,5,wood)
  }
  function windowPane(x,y){
    block(x-6,y-8,13,16,wood)
    box(x-4,y-6,9,11,ink)
    for(const i of [-3,1])for(const j of [-5,0]){
      box(x+i,y+j,3,4,gold);box(x+i,y+j,3,2,cream)
    }
    block(x-7,y+5,15,4,wood)
  }
  function mill(t,power){
    // Stone millrace leading up from the river. The buckets dip into the foam.
    oval(34,0,17,6,'#17366199')
    for(let j=0;j<2;j++)for(let i=0;i<4;i++)block(-29+i*14,-11+j*6,15,7)
    block(-28,-41,55,33,wood)
    box(-26,-39,50,27,'#ffe0a1')
    for(let x=-27;x<=23;x+=16)block(x,-38,5,30,wood)
    line(-24,-32,-10,-16,wood[1],3);line(7,-16,22,-34,wood[1],3)
    box(-26,-37,51,8,'#853e3866')
    windowPane(-17,-20);windowPane(15,-20)
    block(-9,-24,17,22,wood)
    for(let i=-6;i<=4;i+=3)box(i,-21,2,17,wood[1])
    box(-6,-15,12,2,wood[3]);box(3,-13,2,2,gold)
    block(-11,-4,21,5);block(-13,0,25,4)
    block(-22,-61,11,21);block(-24,-64,15,6)
    roof(-1,-58,35,25,blue)
    block(-8,-46,15,13,wood);windowPane(-1,-40)
    for(let i=0;i<12;i++)box(-1-i,-54+i,2*i+1,3,i<9?wood[1]:ink)
    gem(-1,-47,4,gold)
    for(let i=0;i<5;i++){
      const a=(t*.3+i*.2)%1
      g.globalAlpha=(1-a)*.56
      oval(-17+a*13,-65-a*25,round(3+a*5),round(2+a*3),'#fff3df')
    }
    g.globalAlpha=1
    tendril(-31,-30,16);tendril(-27,-30,9)
    block(16,-26,21,7,wood)
    const x=34,y=-16
    for(let j=4;j>=0;j-=4){
      oval(x+j,y,18,18,ink);oval(x+j,y,17,17,wood[j?1:3]);oval(x+j,y,15,15,ink)
    }
    oval(x,y,13,13,'#47323f')
    for(let i=0;i<10;i++){
      const a=t*.7-power*1.6+PI*i/5,u=cos(a),v=sin(a)
      line(x-1,y-1,x+u*15-1,y+v*15-1,wood[2],3)
      line(x-1,y-1,x+u*14-1,y+v*14-1,wood[4])
      block(x+u*18-2,y+v*18-2,7,5,wood)
    }
    for(const [r,c] of [[6,ink],[5,rust],[4,gold],[2,ink],[1,stone[4]]])oval(x,y,r,r,c)
    for(let j=0;j<16;j++){
      const d=(j/16+t*1.6)%1
      box(x+sin(j*17)*12+d*4,2+d*12-(5+power*19)*sin(PI*d),2+j%4,1+j%2,j%3?'#c6fffa':'#68dfef')
    }
  }
  function orrery(t,power){
    for(const dir of [-1,1]){
      block(dir*16-3,-10,7,10);gem(dir*16,-12,4,gold)
    }
    for(let j=0;j<3;j++)block(-15+j*3,-4-j*4,31-j*6,6,j===1?blue:stone)
    block(-5,-20,11,9,wood)
    const y=-29
    for(let k=0;k<3;k++){
      const a=t*.52+k*PI/3+power*2,w=21-k*2,h=k===0?19:7
      for(const outline of [true,false])for(let i=0;i<96;i++){
        const u=w*cos(PI*i/48),v=h*sin(PI*i/48)
        const x=u*cos(a)+v*sin(a),b=y+v*cos(a)-u*sin(a)
        if(outline){box(x-1,b-1,3,3,ink);continue}
        box(x,b,1,1,b>y?gold:cream)
        if(i%24===0)gem(x,b,2+k,k?gold:'#3ee2e7')
      }
    }
    halo(0,y,16+power*23,'#49ebff')
    for(const [r,c] of [[8,ink],[7,'#1261ba'],[6,'#22cbee'],[4,'#8bffff']])oval(0,y,r,r,c)
    glint(-2,y-2,3)
    for(let j=0;j<10;j++){
      const a=t*.45+j*2.4
      glint(cos(a)*(26+power*37),y+sin(a)*(23+power*22),round((sin(j+t*3)+1)*(1+power)))
    }
  }
  function towerFoot(x,h){
    for(let j=0;j<h;j+=6){
      block(x-6,-j-9,13,7)
      box(x+(j%12?-3:2),-j-8,1,5,stone[2])
    }
    block(x-8,-h-4,17,6);block(x-8,-9,17,6)
    block(x-9,-4,19,6)
  }
  function belfry(t,power){
    for(const x of [-25,25]){
      towerFoot(x,39)
      for(let j=0;j<8;j++)box(x-Math.sign(x)*j,-42-j,13,6,stone[1])
    }
    block(-32,-57,65,14)
    for(let j=-2;j<=2;j++)block(j*12-6,-53,13,9)
    block(-32,-48,65,6,wood)
    roof(0,-72,39,22,blue)
    gem(0,-75,6,gold)
    for(const x of [-33,-29,-22,18,30,34])tendril(x,-47,10+abs(x*7%15))
    for(const x of [-25,25]){
      block(x-4,-30,9,14,blue);gem(x,-23,4,gold)
      tendril(x-6,-9,8)
    }
    const dx=round(sin(t*8)*9*power)
    line(0,-44,dx,-28,ink,3);line(0,-43,dx,-28,gold)
    oval(dx,-22,3,4,ink);oval(dx,-22,2,3,rust)
    for(let j=0;j<16;j++){
      const w=[2,4,6,7,7,7,7,7,8,8,8,9,10,11,11,10][j],x=round(dx*(.6+j/40)),y=j-38
      box(x-w,y,w*2+1,1,ink)
      if(j===15||!j)continue
      box(x-w+1,y,w*2-1,1,j%9===3?rust:gold);box(x+w-4,y,4,1,rust)
      box(x-w+2,y,2,1,cream)
      if(j===4||j===13)box(x-w+1,y,w*2-2,1,cream)
    }
    if(power)for(let k=0;k<3;k++)for(const d of [-1,1]){
      const r=14+((t*23+k*9)%27)
      for(let j=-8;j<=8;j++)box(dx+d*(r-j*j*.06),-29+j,1,1,cream)
    }
  }
  function gate(t,power){
    const red=[ink,'#722536','#a22c41','#dd4443','#fa7642','#ffc17e']
    for(const x of [-26,26]){
      block(x-5,-42,11,40,red)
      block(x-7,-7,15,9);block(x-6,-11,13,6,wood)
      block(x-7,-37,15,6,wood)
      gem(x,-21,4,gold)
    }
    block(-37,-39,75,7,red);block(-39,-45,79,7,wood)
    roof(0,-55,46,15,[ink,'#402042','#643458','#934261','#c46973','#ffc87e'],7)
    for(const d of [-1,1]){
      gem(d*45,-49,4,gold)
      for(let j=0;j<27;j++){
        const y=-34+round(sin(j/27*PI)*6)
        box(d*j,y,1,2,rust);box(d*j,y,1,1,cream)
        if(j%6===1)tendril(d*j,y,3+j%5,true)
      }
      const x=d*38+round(sin(t*2)*1.5)
      line(d*38,-41,x,-31,ink,2)
      box(x-1,-23,3,10,rust)
      oval(x,-26,6,8,ink);oval(x,-26,5,6,'#ed4541')
      oval(x,-26,3,6,'#ffac44');box(x-1,-30,2,9,cream)
      halo(x,-26,12+power*22,'#ffb649')
    }
    block(-6,-45,13,14,red);gem(0,-38,6,gold)
    for(let i=0;i<13+power*39;i++){
      const a=(t*.3+i*.173)%1
      const x=sin(i*9.2)*43+cos(t*3+i)*7-a*10
      box(x,-48+61*a,3,2,'#f67097');box(x+1,-49+61*a,2,2,'#ffdfcf')
    }
  }

  function spring(t,power){
    // Two flows join beneath the carved wolf muzzle.
    for(let j=0;j<4;j++){
      const w=34-j*5
      block(-w,-24-j*7,w*2+1,12,snow)
      box(1-w,-24-j*7,w*2-1,3,snow[5])
    }
    for(const d of [-1,1]){
      for(let k=0;k<3;k++){
        const x=d*(21+6*k),h=[20,29,14][k]
        for(let j=0;j<h;j++){
          const w=Math.min(5,round((h-j)*.43))
          box(x-w,-16-j,w*2+1,1,snow[1])
          if(w>0)box(x-w+1,-16-j,w*2-1,1,'#318bcd')
          if(w>1)box(x-w+1,-16-j,w-1,1,'#67e6ff')
          if(w>2)box(x-w+1,-16-j,1,1,snow[5])
        }
      }
      for(let i=0;i<19;i++){
        const w=round(i*.42),x=d*(18-i*.15)
        box(x-w,-62+i,w*2+1,1,snow[1])
        if(w>0)box(x-w+1,-62+i,w*2-1,1,snow[4])
        if(w>2)box(x-w+3,-62+i,w*2-5,1,snow[2])
      }
    }
    for(const [y,w,h,c] of [[-36,20,15,ink],[-36,19,14,snow[2]],[-39,17,11,snow[4]],[-41,14,9,snow[5]]])oval(0,y,w,h,c)
    for(const d of [-1,1]){
      line(d*15-1,-40,d*6-1,-36,snow[2],4)
      line(d*14-1,-39,d*7-1,-35,ink,3)
      box(d*10-2,-36,4,2,'#24dcef')
      line(d*15,-32,d*6,-25,snow[3],3)
      if(power)halo(d*10,-36,14*power,'#66ebff')
    }
    gem(0,-44,5,'#2293d9')
    oval(0,-26,10,7,snow[1]);oval(0,-25,7,6,ink)
    oval(0,-30,9,4,snow[5]);oval(0,-31,5,3,snow[1]);box(-3,-33,5,1,snow[3])
    for(const [y,w,h,c] of [[-3,37,11,ink],[-5,36,11,snow[2]],[-8,36,11,snow[5]],[-8,33,9,snow[2]],[-7,32,8,'#3064ad'],[-6,29,6,'#2abdd8']])oval(0,y,w,h,c)
    for(let j=0;j<17;j++){
      const w=round(3+j*.17+power*4)
      box(-w,-25+j,2*w+1,1,'#297bcd')
      box(1-w,-25+j,w+2,1,'#61e7ff')
      box(1-w,-25+j,1,1,'#e4ffff')
      box(w-2,-25+j,2,1,(j-Math.floor(t*30))%7?'#4acaff':'#e1ffff')
    }
    for(let j=0;j<20;j++){
      const a=(t*1.4+j*.33)%1
      box(sin(j*17)*a*(18+power*15),-7+cos(j)*4-sin(a*PI)*(3+power*8),4,2,'#dbffff')
    }
  }
  function beacon(t,power){
    const red=[ink,'#6b2b3d','#b43d42','#df5140','#ff8648','#ffd87a']
    for(let j=0;j<10;j++){
      const w=17-Math.floor(j*.8),c=j>1&&Math.floor(j/2)%2?red:stone
      block(-w,-6-j*5,w*2+1,7,c)
      box(2-w,-5-j*5,w+2,4,c[4]);box(2-w,-5-j*5,3,4,c[5])
      box(2-w+j*7%(w*2-6),-5-j*5,1,4,c[2])
    }
    block(-19,-5,39,7);block(-7,-15,15,17,wood)
    box(-5,-13,11,13,wood[1]);box(1,-8,2,2,gold)
    block(-10,-2,21,5);block(-12,2,25,4)
    windowPane(0,-35)
    block(-18,-56,37,6,blue)
    block(-12,-73,25,18,wood);box(-10,-71,21,15,'#784639')
    for(let j=-16;j<17;j+=4)box(j,-61,2,6,ink)
    box(-17,-61,35,2,ink)
    roof(0,-83,17,12,red);gem(0,-88,4,gold)
    const d=cos(t*1.5)
    for(let j=0;j<75;j++){
      const l=round((4+j*.15)*abs(d))
      g.globalAlpha=(1-j/75)*(.3+power*.55)
      box(Math.sign(d)*j,-65-l+sin(t*1.5)*j*.24,1,l*2+1,cream)
    }
    g.globalAlpha=1
    oval(0,-65,6,6,gold);oval(0,-65,4,5,cream)
    halo(0,-65,23+power*35,'#ffc934')
    glint(0,-65,4+round(power*4))
    for(let j=0;j<4;j++){
      g.globalAlpha=.45+.22*cos(j+t*2)
      box(d*24+sin(j+t*4)*5,31+j*2,8,1,cream)
    }
    g.globalAlpha=1
  }
  return {sites,build,deck,paint,draw,collect,near,reach,use,discover,tap,pin,track,tracked}
})()
