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
  return {install,frame,host,trader,idle}
})()
