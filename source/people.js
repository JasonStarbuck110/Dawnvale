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
    const {gold:G,leather:L,steel:M,linen:W,ocean:A,ruby:R,forest:F}=palette
    const cloak=['sunStaff','sword','bow','crystal','rapier','spear','scroll','gem'].includes(item)
    const apron=['grain','coins','basket','mug','flowers'].includes(item)
    const walk=pose===1||pose===2,blink=pose===3
    // Fill on integer coordinates. Generate only the outside contour at the end.
    const width=25,height=28,pixels=Array.from({length:height},()=>[])
    let dy=0
    function dot(x,y,c){pixels[y+dy][x]=c}
    function box(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(x+i,y+j,c)}
    function line(x,y,u,v,c){
      const n=Math.max(1,Math.abs(u-x),Math.abs(v-y))
      for(let j=0;j<=n;j++)dot(Math.round(x+(u-x)*j/n),Math.round(y+(v-y)*j/n),c)
    }
    function shape(x,y,rows,colors){
      rows.forEach((s,j)=>[...s].forEach((k,i)=>{if(k!=='.')dot(x+i,y+j,k==='x'?ink:colors[k])}))
    }
    function gem(x,y,col){
      box(x-1,y-1,3,3,G[1]);box(x,y-2,1,5,G[3]);box(x-2,y,5,1,G[3])
      dot(x,y-1,col[4]);dot(x,y,col[3]);dot(x,y+1,col[1]);dot(x-1,y,col[2])
    }
    // Boots, moving legs, back of cape and the carried pack.
    for(const side of [-1,1]){
      const up=walk&&side===(pose===1?1:-1)
      const x=side===1?13:8,y=up?25:26
      box(x,22,4,y-21,ink);box(x,23,3,y-23,L[2])
      box(x+(side<0?-1:0),y-1,5,2,L[1]);box(x,y-1,3,1,L[3]);dot(x,y-1,G[3])
      if(up)box(x,25,3,1,L[2])
    }
    if(cloak){
      for(let j=0;j<8;j++){
        const x=5-Math.floor(j/3),end=18+Math.floor(j/4)
        box(x,16+j,end-x+1,1,T[0]);box(x,16+j,3,1,T[2]);dot(x,16+j,T[3])
        dot(end,16+j,T[2])
      }
      line(3,23,6,22,G[3]);line(18,22,20,23,G[2]);dot(4,21,G[3])
    }
    dy=walk?-1:0
    if(item==='pack'){
      box(2,10,7,12,ink);box(3,12,5,9,L[2]);box(3,13,2,6,L[3])
      shape(1,8,['.xxxxxx.','x3443321','x2311120','.000000.'],T)
      box(4,9,1,4,L[2]);box(3,15,4,1,L[0]);box(4,15,2,2,G[3])
    }
    if(style==='waves'||style==='braid'||style==='sweep'){
      for(const x of [5,16]){
        box(x,8,4,10,H[0]);box(x,10,3,6,H[1]);line(x+1,12,x,16,H[2])
        if(style==='waves'){box(x-1,15,2,3,H[2]);dot(x-1,16,H[4])}
      }
    }
    // Sleeves, gloves and cloth panels. Light comes from the upper left.
    for(const side of [-1,1]){
      const x=side<0?4:16,y=16+(walk&&side===(pose===1?-1:1)?1:0)
      const sleeve=coatName==='steel'?M:apron?W:C
      shape(x,y,['.000.','03421','03221','01210','01110','xxxxx'],sleeve)
      box(x+1,y+4,3,1,G[2]);dot(x+1,y+4,G[4])
      box(x+1,y+5,3,2,beard?L[2]:S[2]);box(x+1,y+5,2,1,beard?L[3]:S[3])
    }
    shape(7,15,[
      '.000000000.','02333332210','01333332210','01233212210','01234212210',
      '01222211210','01233212210','02333212210','03222212210','00000000000'
    ],C)
    if(apron){
      shape(8,17,['..34443..','..34443..','.2344432.','.3333332.','134443332','134443332','122222221'],W)
    }else{
      line(8,17,11,19,C[4]);line(15,17,13,19,C[3]);box(12,17,1,6,C[0])
      box(8,22,8,1,G[2]);box(8,22,3,1,G[4]);dot(13,21,G[3]);dot(15,21,G[3])
      if(coatName==='steel'){
        shape(4,15,['.4443','44332','32221','01110'],M)
        shape(16,15,['.443.','43332','22221','01110'],M)
      }
    }
    box(8,19,9,2,L[0]);box(8,19,8,1,L[2]);box(11,19,3,2,G[3]);dot(12,19,L[1])
    if(['satchel','letter','bow','pack','rope'].includes(item)){
      line(15,16,8,20,ink);line(16,16,9,20,L[3])
      box(7,19,4,4,L[0]);box(7,19,4,2,L[3]);box(8,21,2,1,L[2]);dot(9,20,G[4])
    }
    shape(6,14,['0122222222210','0234443333221','.12233333221.','...01122210..'],T)
    dot(9,16,T[4]);dot(8,17,G[3]);dot(16,16,G[3])
    if(cloak||item==='satchel')gem(12,17,trimName==='ruby'?A:G)
    // Ears, temple shadows, eyes and hairline.
    dy=0
    shape(5,4,[
      '....0000000....','..01111111110..','.0122222222210.',
      '.0123333333210.','012333333333210','012333333333210',
      '123333333333321','123333333333321','121333333333121',
      '.1.233333332.1.','....2333332....','.....11211.....'
    ],S)
    const iris=trimName==='forest'?F:trimName==='ruby'?L:A
    for(const x of [8,14]){
      box(x,9,3,1,H[1])
      if(blink)box(x,11,3,1,ink)
      else{
        box(x,10,3,3,S[4]);box(x+(x===8?1:0),10,2,3,ink)
        dot(x+(x===8?1:0),12,iris[2]);dot(x+(x===8?1:0),10,'#fffdea')
      }
      box(x===8?7:16,13,2,1,S[2]);dot(x===8?6:18,11,S[2])
    }
    dot(12,12,S[2]);box(11,14,2,1,S[0])
    if(beard){
      if(beard==='beard'){
        shape(6,12,['01.........10','021.......120','.132.....231.','..123222321..','...0123210...','.....010.....'],H)
      }
      shape(8,13,['..121.11.','.23211221','11..00..1'],H)
      dot(12,13,S[2])
    }
    // Swept locks and variegated highlights. Bangs frame the brows.
    shape(5,2,[
      '.....23332.....','...234433321...','..24333322221..',
      '.3432233212221.','133223221112210','322332211011211',
      '22321021...0121','13210.1.....021','1210........011','120..........10','01...........00'
    ],H)
    if(item==='sunStaff'){
      // Mira's low half-moon spectacles and smile lines.
      for(const x of [7,13]){
        box(x,12,1,2,H[0]);box(x+4,12,1,2,H[0]);box(x+1,13,3,1,H[0])
        dot(x+1,12,W[4]);dot(x+3,12,A[3])
      }
      dot(12,12,G[1]);dot(10,14,S[1]);dot(13,14,S[1])
    }
    if(item==='sword'||item==='spear'){
      dot(10,9,S[3]);dot(14,9,S[3])
      line(8,8,10,9,H[0]);line(16,8,14,9,H[0])
    }
    if(style==='wild'){
      shape(3,1,['......32....3....','..3..23432132....','..23234433321332.','...243332221221..','.344332212211221.','33223211321111221','..122123210..1232','..212.210.....012','..10..0........01'],H)
      dot(20,5,H[3]);dot(4,10,H[1])
    }else if(style==='sweep'||style==='waves'){
      shape(5,2,['.....23332.....','...344433221...','..44333332221..','.3323332221221.','332344322101210','123332210...121','2332210......21','12100........01'],H)
      if(style==='waves')for(const x of [5,18]){box(x,9,2,5,H[2]);box(x,9,1,3,H[4]);dot(x,14,H[3])}
    }else if(style==='curls'){
      for(const [x,y] of [[5,6],[7,5],[10,4],[13,5],[16,5],[18,7]])shape(x,y,['.32.','4321','2210','.00.'],H)
    }else if(style==='braid'){
      for(const y of [12,15,18])shape(5,y,['.32.','4321','1210'],H)
      box(5,20,3,1,G[3])
    }
    // Hats and circlets break up the silhouette before the final ink pass.
    if(hat==='crown'||hat==='circlet'||hat==='diadem'){
      line(5,4,12,6,G[1]);line(19,4,12,6,G[1])
      line(5,3,12,5,G[3]);line(19,3,12,5,G[3])
      if(hat==='crown'){
        shape(5,1,['4......4......4','43.4..343..4.34','143333343333341','234444444444432','112222333222211'],G)
        box(6,4,13,1,G[2]);dot(7,4,R[2]);dot(17,4,R[2])
      }
      gem(12,5,hat==='crown'?R:A)
      if(hat==='diadem'){dot(6,13,G[3]);dot(18,13,G[3])}
    }else if(hat==='wing'||hat==='leaf'||hat==='feather'){
      const plume=hat==='wing'?W:hat==='leaf'?F:R
      if(hat==='feather'){
        shape(4,2,['......34443....','...34433333221.','..4333333222221','.3322222111121.','22221111111110.'],T)
        box(6,6,12,1,G[2])
      }
      shape(16,1,['.....4','...343','..3432','..321.','.33223','.2211.','11....'],plume)
      gem(18,7,hat==='wing'?R:G)
    }else if(hat==='snow'||hat==='hood'||hat==='veil'){
      const cloth=hat==='snow'?M:hat==='veil'?C:F
      shape(4,1,['......34443......','....343333322....','..343332222211...','.34332111122211..','.33210.....12211.','3321.........1211','321...........121','321...........121','32.............11','32.............21','21.............21','21.............21','21.............11','.1.............1.'],cloth)
      if(hat==='snow'){
        shape(4,3,['....444444444....','..4444434343444..','.44333...3333344.','343..........3343','33.............33'],M)
        shape(6,14,['44.4.....4.44','3444433444443','..333444333..'],M)
      }else gem(12,3,G)
    }else if(hat==='rose'||hat==='ribbon'){
      shape(14,3,['.33..33.','43333332','33244221','.221122.','..2..21.','..1...1.'],hat==='rose'?R:T)
      dot(17,5,G[4]);dot(18,5,G[3]);dot(20,4,F[3])
    }else if(hat==='helm'){
      shape(4,2,['.....344443......','...3443333322....','..343332222221...','.34333242222211..','.33222232222111..','32333334333333211','11111112111111110','23.............21','21.............21','21.............11'],M)
      gem(12,6,G);box(11,1,3,2,R[3])
    }else if(hat){
      const cloth=hat==='linen'?W:hat==='straw'?G:hat==='band'?R:hat==='sailor'?M:T
      shape(5,2,['.....34443.....','..3444333322...','.4333333322221.','333232222221111','221111111111110'],cloth)
      if(hat==='straw'||hat==='road'){
        box(6,5,13,2,T[1]);box(6,5,11,1,T[3])
        shape(2,6,['..34444444444443321..','344333333333332222211','011112222222222111100'],G)
        dot(17,5,G[4])
      }else if(hat==='sailor'){
        box(5,5,15,2,C[1]);box(6,6,13,1,G[3]);box(7,7,11,1,ink)
        gem(12,5,A)
      }else if(hat==='turban'){
        line(5,4,12,7,T[4]);line(12,6,19,3,T[3]);gem(12,6,R)
      }else if(hat==='band')shape(18,4,['2321','321.','.231','..21','...1'],R)
    }
    // Props sit ahead of the nearest sleeve and share the walking cadence.
    dy=pose===1?1:0
    if(item==='sunStaff'||item==='crystal'||item==='spear'||item==='pack'){
      const shaft=item==='spear'?M:item==='pack'?L:G
      box(21,9,2,17-dy,shaft[0]);box(21,9,1,16-dy,shaft[2])
      if(item==='pack'){
        shape(20,12,['.32','431','210'],L);box(21,10,2,3,G[3])
      }else if(item==='crystal'){
        shape(19,5,['..4..','.443.','34332','43221','32221','.221.','..1..'],A)
        line(19,10,21,12,M[4]);line(23,10,21,12,M[3])
        box(21,13,2,2,M[4])
      }else if(item==='spear')shape(20,4,['.4.','.43','342','342','332','121','.1.'],M)
      else{
        box(21,12,2,2,G[3])
        shape(19,5,['..4..','.434.','33.23','3...2','3...2','.323.','..2..'],G)
        gem(21,8,A);dot(21,8,'#eaffff');dot(21,6,A[3])
        for(const [x,y] of [[18,6],[21,4],[23,5],[19,11],[23,11]])dot(x,y,G[4])
      }
      box(19,20,3,2,S[2]);box(20,20,2,1,S[4])
    }else if(item==='sword'||item==='rapier'){
      line(15,20,21,24,ink);line(16,20,21,23,M[2]);line(17,20,21,22,M[4])
      line(15,22,19,18,G[3]);box(14,18,2,2,G[0]);dot(14,18,G[4]);dot(17,20,A[3])
    }else if(item==='bow'){
      shape(19,11,['.3..','.32.','..32','..32','...3','...2','...2','...2','...2','..32','..32','.32.','.3..'],L)
      line(20,12,20,22,W[3]);box(19,18,3,1,G[3]);box(18,19,3,2,L[3])
    }else if(item==='basket'||item==='flowers'){
      for(let i=0;i<3;i++){
        const x=15+i*3,y=17-i%2*2
        box(x,y,1,4,F[2]);dot(x-1,y+1,F[4])
        shape(x-1,y-1,['.4.','343','121'],i===1?G:item==='flowers'?palette.rose:R)
      }
      shape(14,19,['444444444','133232321','122323221','.1323211.','.0111110.'],L)
    }else if(item==='bell'||item==='mug'||item==='coins'){
      if(item==='mug'){
        shape(15,17,['34344..','2222211','313131.','313131.','2222211','00000..'],L)
        box(15,17,5,1,W[4]);box(16,16,3,1,W[4]);dot(18,18,W[4])
      }else if(item==='coins'){
        shape(14,17,['....342.','.34.111.','12143442','34321111','12134332','34321111'],G)
      }else{
        shape(15,16,['..443..','..101..','.34332.','.43222.','.43221.','3433321','0000000','...3...'],G)
      }
    }else if(item==='grain'){
      for(let i=0;i<3;i++){
        line(18,22,15+i*3,15,G[1])
        shape(14+i*3,13+i%2,['.4.','343','.32','232','.1.'],G)
      }
      box(17,19,4,2,R[2])
    }else if(item==='letter'||item==='scroll'){
      box(14,17,8,6,ink);box(15,18,6,4,W[4])
      line(15,18,18,20,W[2]);line(18,20,20,18,W[2]);box(17,20,2,2,R[2])
      if(item==='scroll')for(let j of [17,22])box(14,j,8,1,G[3])
    }else if(item==='rope'){
      shape(15,16,['.34332.','3211121','31...12','31...12','3211121','.33322.','..1.2..'],W)
    }else if(item==='gem')gem(18,19,A)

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
