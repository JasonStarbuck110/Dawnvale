// Town cast. One pixel grid serves the map, cutscenes, shops and dialogue.
// A common baseline at row 27 keeps feet planted through each step.
const people=(()=>{
  const palette={
    chestnut:'402239 713631 a44d2b d97635 ffb860', auburn:'55213a 96303c d34a31 f98245 ffca71',
    silver:'443862 78699a bdaed0 f1e4e0 fffade', frost:'2e3662 5774a4 91b5dc d9edfb fffde5',
    coal:'201b38 362543 533450 80536a c67a68', wheat:'6f3032 a95327 e28c35 ffd761 fff4aa',
    walnut:'321c31 52243a 7f3e3d b86843 ee9561',
    forest:'173142 16504a 298354 66b550 c9eb72', royal:'24204f 2e3481 395abe 599af3 b2e9ff',
    ruby:'4e183d 92203c c73139 f15938 ffa457', plum:'361d57 5e2e84 8843ae c975d6 ffaee6',
    ocean:'192e55 215488 268db4 45cdd3 adffea', amber:'733335 ad4c25 e58022 ffb634 ffe980',
    leather:'402136 682e30 99482e c86c32 f9ae54', steel:'24243e 495076 7387aa b6cee2 fffde6',
    rose:'591e42 992057 d84068 ff7c82 ffc398', linen:'684054 9c6360 c69471 f7d39a fff4ce',
    gold:'743432 b55725 ec9125 ffd354 fff6a4', jade:'153451 116364 159486 4ed798 c6f491'
  }
  for(const k in palette)palette[k]=palette[k].split(' ').map(h=>'#'+h)
  const skin=[
    ['#863d42','#d57452','#f9ab6b','#ffd598','#fff1be'],
    ['#682d3e','#a84d37','#d17443','#f3a565','#ffd393'],
    ['#542437','#843b36','#aa5541','#d17a4d','#ffa364'],
    ['#a74953','#de7a66','#ffae87','#ffdbab','#fff3d0']
  ]
  // Hair, coat, mantle, complexion, hairstyle, headwear, accessory, beard.
  const cast={
    father: ['chestnut','leather','ruby',0,'wild',null,'satchel','beard'],
    mira:   ['silver','plum','royal',3,'waves','diadem','sunStaff'],
    fern:   ['auburn','steel','ruby',0,'sweep','wing','sword'],
    trader: ['coal','ocean','amber',2,'curls','sailor','bell'],
    rowan:  ['auburn','forest','forest',0,'wild','leaf','bow'],
    una:    ['frost','royal','ocean',3,'waves','snow','crystal'],
    prince: ['wheat','royal','ruby',0,'sweep','crown','rapier'],
    courier:['walnut','ocean','jade',1,'sweep','feather','letter'],
    gleaner:['wheat','linen','amber',0,'braid','straw','grain'],
    florist:['coal','rose','forest',2,'braid','rose','flowers'],
    sailor: ['chestnut','royal','ruby',1,'curls','band','rope','beard'],
    weaver: ['auburn','forest','rose',3,'waves','ribbon','basket'],
    sentry: ['silver','steel','royal',1,'short','helm','spear','moustache'],
    jeweler:['coal','plum','jade',0,'sweep','diadem','gem'],
    shopfront:['walnut','ocean','jade',1,'curls','turban','coins','moustache'],
    inn:      ['auburn','ruby','rose',0,'braid','rose','mug'],
    cottage:  ['chestnut','forest','amber',0,'waves','straw','basket'],
    hut:      ['silver','jade','royal',1,'sweep','feather','scroll'],
    lodge:    ['walnut','forest','ocean',2,'short','hood','bow','beard'],
    mill:     ['wheat','leather','amber',0,'wild','linen','grain','moustache'],
    shrine:   ['silver','plum','plum',3,'waves','veil','bell'],
    palace:   ['silver','royal','royal',1,'sweep','circlet','scroll','beard']
  }
  const routes=['jade','ruby','royal','plum','forest','ocean','rose','amber']
  const hair=['walnut','auburn','coal','silver','chestnut','wheat','frost','coal']
  const cache=new Map(),ink='#271b36'
  function paint(spec,pose=0){
    const [hairName,coatName,trimName,skinId,style,hat,item,beard]=spec
    const H=palette[hairName],C=palette[coatName],T=palette[trimName],S=skin[skinId]
    const {gold:G,leather:L,steel:M,linen:W,forest:F,ruby:R}=palette
    const walk=pose===1||pose===2,blink=pose===3
    const width=25,height=28,pixels=Array.from({length:height},()=>Array(width))
    function box(x,y,w,h,c){
      for(let j=y;j<y+h;j++)pixels[j].fill(c,x,x+w)
    }
    function shape(x,y,rows,colors){
      rows.forEach((s,j)=>[...s].forEach((k,i)=>{
        if(k!=='.')pixels[y+j][x+i]=k==='x'?ink:colors[k]
      }))
    }
    // Keep the middle of the coat clear. A collar and a single clasp
    // separate the face from the broad blocks of colour below it.
    const apron=['grain','coins','basket','mug','flowers'].includes(item)
    const cloak=['sunStaff','sword','bow','crystal','rapier','spear','scroll','gem'].includes(item)
    const long=style==='waves'||style==='braid'||style==='sweep'
    if(cloak){
      box(5,16,15,8,T[1])
      box(4,20,17,4,T[1])
      box(4,23,3,1,T[2]);box(18,23,3,1,T[2])
    }
    if(item==='pack'){
      box(2,11,6,12,L[1]);box(2,12,5,9,L[3])
      box(2,16,4,1,L[1]);box(1,10,6,3,T[1]);box(1,10,6,2,T[3])
    }
    for(const side of [-1,1]){
      const foot=side===1?13:8,step=walk&&side===(pose===1?1:-1)
      box(foot,23,4,step?3:4,ink)
      box(foot,24,4,step?1:2,L[2])
      box(foot+(side<0?-1:1),step?25:26,4,1,L[1])
      const arm=side<0?5:17,top=walk&&side===(pose===2?1:-1)?15:16
      box(arm,top,3,6,C[1]);box(arm,top,3,4,C[2]);box(arm,top+5,3,2,S[3])
    }
    shape(7,15,[
      '.111111111.','12222222221','13222222221','13222222221','13222222221',
      '12222222221','12222222221','22222222221','11111111111'
    ],C)
    if(apron){
      box(9,17,7,6,W[3]);box(9,17,6,5,W[4])
    }else if(!['sunStaff','crystal','gem','bell'].includes(item)){
      box(8,20,9,2,L[1]);box(11,20,3,2,G[3])
    }
    if(coatName==='steel')for(const x of [5,16]){
      box(x,16,4,3,M[2]);box(x,16,4,1,M[4])
    }
    shape(6,14,['.22222222222.','2333333333322','.22222222221.','...1111111...'],T)
    if(cloak||item==='gem')box(11,16,3,2,G[3])
    if(item==='satchel'){
      for(let j=0;j<4;j++)box(14-j*2,17+j,3,1,L[3])
      box(6,20,5,4,L[1]);box(6,20,5,2,L[3])
    }

    // Broad locks with one sunlit patch, a clear cheek and two dark eyes.
    if(long)for(const x of [5,17]){
      box(x,8,3,style==='waves'?11:9,H[1]);box(x,10,2,6,H[2])
      if(style==='braid')box(x,16,3,2,T[2])
    }
    box(6,6,13,8,S[2]);box(7,7,11,7,S[3])
    box(8,14,9,1,S[2]);box(9,14,7,1,S[3])
    for(const x of [9,14]){
      if(blink)box(x,12,2,1,ink)
      else box(x,10,2,3,ink)
    }
    if(beard){
      if(beard==='beard')shape(6,12,['11.........11','111.......111','.22222222221.','..222222211..','...1111111...'],H)
      box(9,13,7,2,H[2]);box(11,14,3,1,H[1])
    }else box(11,14,2,1,S[1])
    shape(5,2,[
      '....2222222....','..22333322222..','.2233332222221.',
      '.2222222222221.','222222222222211','222222222222211',
      '2222111..221111','221.......1..11','21...........11','1.............1'
    ],H)
    if(style==='wild'){
      shape(4,1,['......22..2......','..22.2222222.....','..2222333322222..','..2233333222221..','.223332222222221.','22222222222222111','.222222122222211.','..22211.221..11..','..21....1.....1..'],H)
    }else if(style==='sweep'||style==='waves'){
      shape(5,3,['...233333222...','..23333222222..','.2333222222221.','222222222222211','222222221111111','22222211.......','22211..........','211............'],H)
    }else if(style==='curls'){
      box(5,7,3,5,H[1]);box(17,7,3,5,H[1]);box(11,7,3,2,H[2])
    }
    if(item==='sunStaff'){
      // Fine half-moon rims leave the eyes legible in the overhead view.
      for(const x of [8,13]){
        box(x,11,1,2,H[1]);box(x+3,11,1,2,H[1]);box(x,13,4,1,H[1])
      }
    }

    // Headwear identifies a profession even when the feet are obscured.
    if(hat==='crown'){
      shape(6,1,['3.....3.....3','33...333...33','3333333333333','3444433333333','2222222222222'],G)
      box(11,3,3,2,T[2])
    }else if(hat==='snow'||hat==='hood'||hat==='veil'){
      const hood=hat==='snow'?M:hat==='veil'?C:F
      shape(4,1,['......33333......','....333333333....','..3333333333333..','.333322222223333.','.3322.......2233.','332...........233','332...........233','32.............23'],hood)
      for(const x of [4,19])box(x,8,2,8,hood[3])
      if(hat==='snow'){
        box(6,4,13,2,M[4]);box(5,5,3,2,M[4]);box(17,5,3,2,M[4])
        box(6,15,13,2,M[4]);box(9,17,7,1,M[3])
      }
    }else if(hat==='wing'||hat==='leaf'||hat==='rose'||hat==='ribbon'){
      const trim=hat==='leaf'?F:hat==='wing'?W:T
      if(hat==='wing'||hat==='leaf')shape(16,2,['....4','..443','.443.','443..','32...'],trim)
      else shape(15,3,['.33.33.','3333333','2223222','.22.22.'],trim)
      box(16,6,2,2,G[3])
    }else if(hat==='diadem'||hat==='circlet'){
      if(item!=='sunStaff')box(6,5,13,1,G[3])
      box(11,4,3,3,G[3]);box(12,4,1,1,G[4])
    }else if(hat==='helm'){
      shape(5,2,['....3333333....','..33333333322..','.3333333333322.','333333333333222','333333333333222','111111111111111'],M)
      box(11,1,3,2,T[2]);box(11,6,3,2,G[3])
    }else if(hat){
      const cloth=hat==='linen'?W:hat==='straw'||hat==='road'?G:hat==='sailor'?M:hat==='band'?R:T
      shape(5,2,['....3333333....','..33333333333..','.3333333333322.','333333333332222','222222222222222'],cloth)
      if(hat==='straw'||hat==='road'){
        box(5,5,15,2,T[2]);box(2,7,21,2,G[3]);box(3,9,19,1,G[1])
      }else if(hat==='sailor'){
        box(5,5,15,2,C[1]);box(7,7,11,1,ink);box(11,5,3,2,G[3])
      }else if(hat==='feather')shape(16,1,['...44','..43.','.43..','43...'],W)
      else if(hat==='turban')box(11,5,3,2,G[3])
      else if(hat==='band')box(18,6,3,4,R[2])
    }
    const y=pose===1?18:19
    if(item==='sunStaff'||item==='spear'){
      box(21,10,2,16,ink);box(21,10,1,15,item==='spear'?M[2]:G[2])
      if(item==='spear')shape(20,5,['.4.','.43','342','342','221'],M)
      else shape(19,6,['..4..','.444.','44333','.333.','..2..'],G)
      box(19,y+1,3,2,S[3])
    }else if(item==='bow'){
      shape(19,12,['.2..','.32.','..32','..32','...2','...2','...2','...2','..32','..32','.32.','.2..'],L)
      box(20,13,1,10,W[3])
    }else if(item==='letter'||item==='scroll'){
      box(15,y,7,5,W[3]);box(15,y,7,4,W[4]);box(18,y+1,2,2,R[2])
    }else if(item==='bell'){
      shape(15,y-1,['..3..','.343.','.333.','33333','11111','..2..'],G)
    }else if(item==='basket'||item==='flowers'){
      box(14,y,8,4,L[2]);box(14,y,8,1,L[3])
      box(15,y-2,3,2,R[2]);box(18,y-2,3,2,item==='flowers'?W[4]:F[3])
    }else if(item==='sword'||item==='rapier'){
      box(16,19,4,1,G[3]);box(17,17,2,2,L[1]);box(17,20,2,5,M[3])
    }
    const canvas=document.createElement('canvas')
    canvas.width=width;canvas.height=height
    const g=canvas.getContext('2d')
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const row=pixels[y]
      const c=row[x]||((row[x-1]||row[x+1]||pixels[y-1]?.[x]||pixels[y+1]?.[x])&&ink)
      if(c){g.fillStyle=c;g.fillRect(x,y,1,1)}
    }
    return canvas
  }

  // ---- Richer cast: 31 x 36 pixels with lit, rounded forms -----------------
  // Light comes from the upper left. Every rounded part is a shaded blob with
  // five tones, so heads, sleeves and hair read as solid shapes.
  function paintRich(spec,pose=0){
    const [hairName,coatName,trimName,skinId,style,hat,item,beard]=spec
    const H=palette[hairName],C=palette[coatName],T=palette[trimName],S=skin[skinId]
    const {gold:G,leather:L,steel:M,linen:W,forest:F,ruby:R}=palette
    const walk=pose===1||pose===2,blink=pose===3
    const width=31,height=36,pixels=Array.from({length:height},()=>Array(width))
    const put=(x,y,c)=>{if(c&&x>=0&&y>=0&&x<width&&y<height)pixels[y][x]=c}
    const rect=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,c)}
    // Shaded ellipse. `lift` brightens or darkens the whole form by tones.
    function blob(cx,cy,rx,ry,ramp,lift=0,flat=false,maxY=99){
      for(let y=Math.floor(cy-ry);y<=Math.min(maxY,Math.ceil(cy+ry));y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){
        const u=(x-cx)/(rx+.35),v=(y-cy)/(ry+.35),r=u*u+v*v
        if(r>1)continue
        let tone=2+lift
        if(!flat){
          const d=-(u*.62+v*.78)
          tone+=d>.5?2:d>.12?1:d<-.62?-2:d<-.18?-1:0
          if(r>.86)tone-=1
        }
        put(x,y,ramp[Math.max(0,Math.min(4,Math.round(tone)))])
      }
    }
    // Shaded slab with a lit left edge and shadowed right edge.
    function slab(x,y,w,h,ramp,lift=0){
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
        let tone=2+lift
        if(i===0)tone+=1
        else if(i>=w-1)tone-=2
        else if(i>=w-2&&w>4)tone-=1
        if(j===0)tone+=1
        if(j>=h-1&&h>3)tone-=1
        put(x+i,y+j,ramp[Math.max(0,Math.min(4,tone))])
      }
    }
    const cx=15
    const bob=walk?(pose===1?1:0):0
    // --- silhouette type decides the shape of the whole body
    const cloak=['sunStaff','sword','bow','crystal','rapier','spear','scroll','gem'].includes(item)
    const apron=['grain','coins','basket','mug','flowers'].includes(item)
    const robe=['sunStaff','crystal','gem','bell'].includes(item)||hat==='veil'||hat==='snow'
    const armor=coatName==='steel'
    if(item==='pack'){blob(cx-9,23+bob,3.6,6.5,L,0);rect(cx-11,18+bob,5,2,T[3])}
    if(cloak){
      // a cape that flares behind the shoulders and breaks into a hem
      for(let j=0;j<15;j++){
        const w=9+Math.round(j*.55),x=cx-Math.floor(w/2)-1
        slab(x,18+j+bob,w+2,1,T,j<2?1:-1)
      }
      rect(cx-9,33,19,1,T[0])
    }
    // --- legs and boots
    if(!robe){
      for(const side of [-1,1]){
        const lead=walk&&side===(pose===1?1:-1),x=cx+side*3-(side<0?2:0)
        slab(x,28+bob,4,lead?3:4,C,-1)
        rect(x+(side<0?0:3),28+bob,1,lead?3:4,C[0])
        slab(x-(side<0?1:0)+(side>0?0:0),lead?31:32,5,3,L,0)
        put(x+(side<0?-1:4),33,L[3]);rect(x-(side<0?1:0),34,6,1,L[0])
      }
    }else{
      rect(cx-6,33,5,2,L[2]);rect(cx+2,33,5,2,L[2]);rect(cx-6,34,5,1,L[0]);rect(cx+2,34,5,1,L[0])
    }
    // --- torso: shoulders, a narrow waist and a hem, row by row
    const rows=robe?[11,12,12,11,10,9,9,10,11,12,13,14,15,16,16,17]:armor?[13,13,12,11,10,10,11,12,12,12]:[12,13,12,11,10,9,9,10,11,12]
    for(let j=0;j<rows.length;j++){
      const w=rows[j]+(j===rows.length-1&&!robe?0:0),x=cx-Math.floor(w/2),y=17+j+bob
      for(let i=0;i<w;i++){
        let tone=2
        if(i===0)tone=4;else if(i===1)tone=3
        else if(i>=w-1)tone=0;else if(i>=w-3)tone=1
        if(j===0)tone=Math.min(4,tone+1)
        if(robe&&i>2&&i<w-3&&(i+j)%5===0&&j>6)tone=1
        put(x+i,y,C[tone])
      }
    }
    // belt, buckle and the clean seam down the front
    const beltY=17+(robe?6:5)+bob
    if(!apron&&!['crystal','gem','bell'].includes(item)){
      for(let i=-4;i<=4;i++)put(cx+i,beltY,i<-1?L[3]:L[1]);rect(cx-1,beltY,3,2,G[3]);put(cx-1,beltY,G[4]);put(cx+1,beltY+1,G[1])
    }
    for(let j=1;j<(robe?14:9);j++)if(!(j>=5&&j<=7&&!apron))put(cx,17+j+bob,C[1])
    // neckline, collar and trim
    for(let i=-3;i<=3;i++)put(cx+i,16+bob,T[i<0?4:2]);rect(cx-2,17+bob,5,1,T[3]);put(cx,18+bob,T[1])
    if(cloak||item==='gem'){rect(cx-1,19+bob,3,2,G[3]);put(cx-1,19+bob,G[4]);put(cx+1,20+bob,G[0])}
    if(apron){
      for(let j=0;j<8;j++){const w=7+Math.floor(j/3);slab(cx-Math.floor(w/2),22+j+bob,w,1,W,j<1?2:0)}
      rect(cx-4,22+bob,9,1,W[4])
    }
    // pauldrons for armour, rounded and lit from the top left
    if(armor)for(const sx of [-1,1])blob(cx+sx*7,18+bob,3.2,2.6,M,1)
    // --- arms hang free of the torso, with a dark seam between
    for(const side of [-1,1]){
      const swing=walk&&side===(pose===1?-1:1)?-2:0
      const ax=cx+side*(rows[0]>>1)+(side<0?-2:1)
      for(let j=0;j<7;j++){
        const y=18+j+bob+(j>3?swing:0),x=ax+(j>4?side:0)
        for(let i=0;i<3;i++){
          const tone=i===(side<0?0:2)?(side<0?3:1):2
          put(x+i,y,C[tone])
        }
        put(x+(side<0?3:-1),y,C[0])
      }
      rect(ax+(side>0?0:0),24+bob+swing,3,1,T[2]);rect(ax+side,25+bob+swing,3,3,S[2]);put(ax+side,25+bob+swing,S[4]);put(ax+side+1,27+bob+swing,S[1])
    }
    // --- head
    const hy=10+bob
    const long=style==='waves'||style==='braid'||style==='sweep'
    if(long){blob(cx-6,hy+5,3.4,8,H,-1);blob(cx+6,hy+5,3.4,8,H,-2)}
    if(style!=='none')blob(cx,hy-2,8.7,7.6,H,-1)
    if(hat==='hood'||hat==='snow'||hat==='veil')blob(cx,hy-1,10.2,9,hat==='snow'?M:hat==='veil'?C:F,0)
    blob(cx-8,hy+1,1.6,2,S,-1);blob(cx+8,hy+1,1.6,2,S,-2)   // ears
    blob(cx,hy,8,7.2,S,0)
    // eyes: white, iris, highlight
    for(const side of [-1,1]){
      const ex=cx+side*3-1
      if(blink){rect(ex-1,hy+1,4,1,S[0]);continue}
      rect(ex-1,hy,4,3,'#fff6ea');rect(ex,hy,3,3,'#fff6ea')
      rect(ex+(side<0?0:1),hy,2,3,'#3b2a4e');put(ex+(side<0?0:1),hy,'#9a86c8')
      rect(ex-1,hy-2,4,1,H[0])
    }
    put(cx,hy+3,S[1]);put(cx,hy+4,S[1]);put(cx-1,hy+4,S[1])
    put(cx-1,hy+5,S[1]);put(cx,hy+6,'#b2574f');put(cx+1,hy+6,'#b2574f')
    put(cx-6,hy+4,S[4]);put(cx-5,hy+4,'#ff9d8e');put(cx+5,hy+4,'#ff9d8e')
    if(beard){
      if(beard==='beard'){blob(cx,hy+6,6,4.2,H,-1);rect(cx-2,hy+5,5,1,S[2]);rect(cx-1,hy+6,3,1,'#b2574f')}
      else{rect(cx-4,hy+4,9,2,H[2]);rect(cx-4,hy+4,9,1,H[3]);rect(cx-1,hy+4,3,1,H[1])}
    }
    // --- hair
    const hairTop=blob
    if(style!=='none'&&!['hood','snow','veil'].includes(hat)){
      hairTop(cx,hy-3.5,8.6,5.4,H,0,false,hy-2)
      if(style==='wild'){
        for(const [dx,dy,r] of [[-8,-4,2.2],[-4,-8,2.4],[1,-9,2.4],[6,-7,2.4],[9,-3,2]])blob(cx+dx,hy+dy,r,r,H,0,false,hy-2)
      }else if(style==='curls'){
        for(const [dx,dy] of [[-8,-1],[-6,-5],[-2,-8],[3,-8],[7,-5],[9,-1]])blob(cx+dx,hy+dy,2.4,2.4,H,0,false,hy)
      }else if(style==='braid'){
        for(let j=0;j<8;j++)blob(cx+8,hy+4+j*1.6,1.4,1.1,H,j%2?-1:0)
        rect(cx+7,hy+14,3,2,T[3])
      }else if(style==='short'){
        rect(cx-8,hy-1,2,3,H[1]);rect(cx+7,hy-1,2,3,H[0])
      }
      // fringe and a bright streak
      for(let i=-6;i<=6;i++){
        const f=Math.round(1.8+Math.abs(i)*.18+(i%3===0?1:0))
        for(let j=0;j<f;j++)put(cx+i,hy-3+j,H[Math.max(0,2-(i>2?1:0)+(j===0?1:0))])
      }
      for(let i=0;i<4;i++)put(cx-5+i,hy-8+i,H[4])
    }
    // --- headwear
    const hatBlob=(x,y,rx,ry,ramp,l=0)=>blob(x,y,rx,ry,ramp,l,false,hy-2)
    if(hat==='crown'){
      slab(cx-6,hy-8,13,3,G,0)
      for(const dx of [-6,-2,2,6]){put(cx+dx,hy-10,G[3]);put(cx+dx,hy-9,G[3])}
      put(cx-2,hy-10,G[4]);put(cx,hy-7,R[3]);put(cx+4,hy-7,'#7fe9ff')
    }else if(hat==='straw'||hat==='road'){
      hatBlob(cx,hy-4,13,3.4,G,0);hatBlob(cx,hy-7,6.5,4.2,G,1)
      rect(cx-6,hy-6,13,2,T[2]);rect(cx-6,hy-6,13,1,T[3])
    }else if(hat==='helm'){
      hatBlob(cx,hy-4,8.6,6,M,0);rect(cx-1,hy-11,3,5,T[2]);rect(cx-1,hy-11,1,5,T[3])
      rect(cx-8,hy-1,17,2,M[1]);rect(cx-1,hy-1,3,5,M[1])
    }else if(hat==='hood'||hat==='snow'||hat==='veil'){
      const hood=hat==='snow'?M:hat==='veil'?C:F
      if(hat==='snow'){rect(cx-9,hy-6,19,2,M[4]);rect(cx-9,hy+6,19,2,M[4])}
    }else if(hat==='diadem'||hat==='circlet'){
      rect(cx-6,hy-6,13,1,G[3]);rect(cx-2,hy-8,5,2,G[3]);put(cx,hy-8,G[4]);put(cx,hy-7,'#7fe9ff')
    }else if(hat==='turban'){
      hatBlob(cx,hy-5,9,5.6,T,0)
      for(let i=0;i<6;i++)put(cx-6+i*2,hy-8+(i%2),T[4])
      rect(cx-2,hy-6,4,3,G[3]);put(cx-1,hy-6,G[4])
    }else if(hat==='feather'||hat==='sailor'||hat==='band'||hat==='linen'){
      const cloth=hat==='linen'?W:hat==='sailor'?M:hat==='band'?R:T
      hatBlob(cx,hy-6,9,4.6,cloth,0);rect(cx-9,hy-4,19,2,cloth[1])
      if(hat==='feather'){for(let i=0;i<6;i++)put(cx+6+Math.floor(i*.6),hy-9-i,W[i%2?3:4])}
      if(hat==='sailor')rect(cx-1,hy-4,3,2,G[3])
    }else if(hat==='wing'||hat==='leaf'||hat==='rose'||hat==='ribbon'){
      const trim=hat==='leaf'?F:hat==='wing'?W:T
      if(hat==='wing'||hat==='leaf'){for(let i=0;i<6;i++){put(cx+6+i,hy-8-Math.floor(i*.7),trim[3]);put(cx+6+i,hy-7-Math.floor(i*.7),trim[2])}}
      else{blob(cx+6,hy-6,2.4,2,trim,0);blob(cx+9,hy-5,2.4,2,trim,0);rect(cx+7,hy-6,2,2,G[3])}
    }
    // --- held item
    const hy2=26+bob
    if(item==='sunStaff'||item==='spear'){
      rect(cx+10,hy2-18,2,28,item==='spear'?M[2]:G[1]);rect(cx+10,hy2-18,1,28,item==='spear'?M[3]:G[3])
      if(item==='spear'){for(let j=0;j<5;j++)rect(cx+10-(j<2?0:0),hy2-24+j,2,1,M[4-Math.min(j,2)]);put(cx+11,hy2-25,M[4])}
      else{blob(cx+11,hy2-22,3.6,3.6,G,1);blob(cx+11,hy2-22,1.8,1.8,W,2)}
      blob(cx+10,hy2+1,2,1.6,S,0)
    }else if(item==='bow'){
      for(let j=0;j<20;j++){const t=j/19,x=cx+11+Math.round(Math.sin(t*Math.PI)*3);put(x,hy2-10+j,L[3]);put(x+1,hy2-10+j,L[1])}
      rect(cx+11,hy2-9,1,18,W[3])
    }else if(item==='letter'||item==='scroll'){
      slab(cx+6,hy2-1,8,6,W,1);rect(cx+9,hy2+1,2,2,R[2])
    }else if(item==='bell'){blob(cx+9,hy2+1,3,3.2,G,1);rect(cx+8,hy2+3,3,1,G[1])}
    else if(item==='basket'||item==='flowers'){slab(cx+5,hy2+1,10,5,L,0);rect(cx+5,hy2+1,10,1,L[4]);blob(cx+8,hy2-1,2.4,2.2,R,0);blob(cx+12,hy2-1,2.4,2.2,item==='flowers'?W:F,1)}
    else if(item==='sword'||item==='rapier'){rect(cx+8,hy2-2,5,1,G[3]);rect(cx+10,hy2-1,1,3,L[1]);rect(cx+10,hy2+2,2,9,M[3]);rect(cx+10,hy2+2,1,9,M[4])}
    // --- outline pass: dark tinted ink around the silhouette
    const canvas=document.createElement('canvas')
    canvas.width=width;canvas.height=height
    const g=canvas.getContext('2d')
    const filled=(x,y)=>!!(pixels[y]&&pixels[y][x])
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      let c=pixels[y][x]
      if(!c){
        const near=[[-1,0],[1,0],[0,-1],[0,1]].map(([a,b])=>pixels[y+b]?.[x+a]).find(Boolean)
        if(near)c=ink
      }
      if(c){g.fillStyle=c;g.fillRect(x,y,1,1)}
    }
    return canvas
  }
  function frame(name,pose=0){
    const id=name+':'+pose
    if(!cache.has(id))cache.set(id,paint(cast[name],pose))
    return cache.get(id)
  }
  function install(){
    for(const name of [...locals,...neighbors.map(o=>o.imgName)]){
      if(!cast[name])continue
      const sprite=art[name]=frame(name)
      sprite.src=sprite.toDataURL()
    }
  }
  function host(kind,i){
    const spec=cast[kind].slice()
    if(i){
      spec[0]=hair[i];spec[3]=[0,1,3,0,2,0,1,2][i]
      if(kind==='shopfront'||kind==='inn')spec[2]=routes[i]
    }
    return paint(spec)
  }
  function trader(t,pose){
    const i=t.look,name='merchant'+i
    if(!cast[name]){
      cast[name]=[hair[i%8],routes[i%8],routes[(i+1+Math.floor(i/8))%8],Math.floor(i/2)%4,
        ['short','curls','sweep','braid'][i%4],['road','turban','feather','road'][i%4],
        'pack',i%3===0?'beard':i%3===1?'moustache':null]
    }
    return frame(name,pose)
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  function idle(name,now,offset=0){
    return !reduced.matches&&(now+offset*731)%3900>3750?frame(name,3):art[name]
  }
  return {install,frame,host,trader,idle,rich:(name,pose=0)=>paintRich(cast[name],pose)}
})()
