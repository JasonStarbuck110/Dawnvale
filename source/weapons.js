// Pixel coordinates are relative to the hand. The same drawings serve the
// movement sheets, each phase of an attack, and the equipment menus.
const weaponArt=(()=>{
  const ink='#302036',gold='#fbb34e',shine='#fff4af'
  const palettes=[
    ['#ffe896','#c07846','#783942','#74eaff'], // Travel
    ['#f8ffff','#accee7','#657ca8','#57e4ff'],
    ['#fff7b7','#ffbe41','#c56124','#ff6733'],
    ['#edccff','#ab72ff','#603496','#ffda57'],
    ['#fff1dc','#ff918a','#b24366','#fffd91'],
    ['#ffe288','#f78421','#a24218','#fffcc1'],
    ['#ecffff','#60e3ff','#2a78ca','#bfffff'],
    ['#dafa80','#65c559','#206753','#fb5983'],
    ['#c1daff','#6972f4','#353789','#ffea77'],
    ['#fff8ff','#d9baff','#8368ce','#82faff'],
    ['#f498fa','#833db3','#342356','#ff589e'],
    ['#ffef93','#ff5325','#ac2146','#fff7a6'],
    ['#ffffff','#ffde71','#d57830','#51f6ff']
  ]
  // Distances along the weapon, in sprite pixels, from grip to tip.
  const bladeLength=[12,16,13,14,15,18,13],shaftLength=[10,11,7,12,11,9,10],bowSpan=[8,11,6,9,10,8,11]
  function paint(g,cls,form,tier,x,y,dx,dy,stage=-1){
    const [light,mid,dark,jewel]=palettes[tier]
    const n=Math.hypot(dx,dy),a=dx/n,b=dy/n
    const pos=(u,v)=>[Math.round(x+u*a-v*b),Math.round(y+u*b+v*a)]
    const pixels=[]
    const dot=(color,u,v)=>pixels.push([color,...pos(u,v)])
    function stroke(color,u,v,end,side){
      const [x0,y0]=pos(u,v),[x1,y1]=pos(end,side)
      const count=Math.max(1,Math.abs(x1-x0),Math.abs(y1-y0))
      for(let j=0;j<=count;j++)pixels.push([color,Math.round(x0+(x1-x0)*j/count),Math.round(y0+(y1-y0)*j/count)])
    }
    function gem(u,v,color){
      dot(dark,u-1,v);dot(gold,u,v-1);dot(gold,u,v+1);dot(shine,u+1,v);dot(color,u,v)
    }
    let tip
    if(cls===1){
      const length=bladeLength[form],heavy=form===1,thin=form===2,saber=form===3
      tip=pos(length,0)
      stroke('#8f4735',-3,0,3,0)
      dot(gold,-3,0)
      if(saber){dot('#3b7fa8',-2,0);dot('#3b7fa8',0,0);dot('#d8b868',1,0)}
      // Sample the blade in screen space to keep diagonal edges solid.
      const half=heavy?2.35:thin ? .66 : saber?1.05:1.36
      const metal=saber?['#eafcff','#8fd0d6','#3f7f8f']:tier?[light,mid,dark]:['#fffbe1','#bbcfdf','#7786aa']
      for(let i=-length;i<=length;i++)for(let j=-length;j<=length;j++){
        const u=i*a+j*b,v=-i*b+j*a
        if(u<2.5||u>length+.4||Math.abs(v)>Math.min(half,.48+(length-u)*.63))continue
        const edge=v<-.32*half||u>length-1
        const color=thin?(u<6?mid:light):edge?metal[0]:v>half*.57?metal[2]:metal[1]
        pixels.push([color,x+i,y+j])
      }
      if(heavy)stroke(dark,4,0,10,0)
      if(tier>=3)stroke(jewel,4,0,heavy?8:5,0)
      const spread=heavy?4:thin?2:3
      for(const s of [-1,1]){
        stroke(gold,2,0,2,s*spread)
        if(tier>=2||heavy)stroke(light,2,s*(spread-1),3,s*spread)
        if([3,8,11,12].includes(tier))stroke(mid,3,s*spread,5,s*(spread+1))
        if([6,7,10].includes(tier))stroke(mid,4,s,6,s*3)
      }
      if(thin){
        stroke(gold,2,2,0,3);stroke(shine,0,3,-2,2);stroke(gold,-2,2,-2,0)
      }
      gem(2,0,jewel)
    }else if(cls===0){
      const len=shaftLength[form],wand=form===2,ember=form===1,reed=form===3
      const end=wand?-2:-5
      tip=pos(len,0)
      stroke(reed?'#3f6a2b':tier?dark:'#924436',end,0,len,0)
      if(!wand)stroke(reed?'#8fc45a':tier?mid:'#e7a153',end,1,len-2,1)
      dot(gold,end,0);dot(shine,2,0);dot(gold,len-3,0)
      const fire=['...h...','...mf..','.f.mmf.','.mmmff.','mmfwwfm','dmfwfmd','.dgggd.','..dgd..']
      const ice=['..w..','.wcw.','.wccd','hwccd','.hcd.','..g..']
      const heads=[
        ['..h..','.hwc.','gcceg','.ggg.','..d..'], // orb
        ['..w..','.hwc.','hmced','.ged.','..g..'], // diamond
        ['...w...','.h.m.h.','..gmg..','hmwcwmg','..ggg..','.m.g.m.','...g...'], // sun
        ['...g...','g..h..g','gmhwcmg','.mccem.','.ggggg.','..dgd..'], // crown
        ['..h.h..','.hmhmh.','hmwcwmd','.mmcem.','..gdg..','...g...'], // bloom
        ['..hh..','.hwcm.','hmcced','hmcced','.gmmd.','..gg..'], // amber
        ice,
        ['.h...h.','.mh.hm.','..mcm..','hmwcwmd','.dmcmd.','..ggg..'], // leaves
        ['...h...','...h...','..hcm..','hhcwcmm','..mcm..','...m...','...g...'],
        ['..hh...','.hm....','hm..c..','hm...w.','hm....h','.hmmmh.','..ggg..'],
        ['..mmm..','.hdddm.','hdccced','hdcwced','mdccced','.mdddm.','..ggg..'],
        fire,
        ['...w...','h..c..h','gmwcwmg','.gmcmg.','hgggggh','..dgd..','...g...']
      ]
      const plume=['..y..','.yRy.','rRRRr','.rRr.','..r..','..d..']
      const head=reed?plume:ember?fire:wand?ice:heads[tier]
      const colors={h:light,m:mid,d:dark,c:wand?'#58eaff':jewel,e:tier?mid:'#3898eb',w:'#ffffff',g:gold,f:'#ff6336',r:'#4f8a36',R:'#9dd96a',y:'#e9dc8a'}
      const [tx,ty]=tip
      head.forEach((row,j)=>[...row].forEach((k,i)=>{
        if(colors[k])pixels.push([colors[k],tx+i-(row.length>>1),ty+j-(head.length>>1)])
      }))
      if(tier>=3){
        dot(light,len-3,-1);dot(mid,len-3,1)
        if(ember||wand)dot(jewel,len-4,0)
      }
    }else{
      const long=form===1,short=form===2,willow=form===3,pulled=stage===1
      const [bd,bm,bl]=willow?['#3d5a2a','#6f9c45','#b5de7c']:[dark,mid,light]
      const span=bowSpan[form]-(pulled?1:0)
      const bend=(long?5:short?2:3)+(pulled?2:0)
      const recurve=!form?2:0
      const string=stage===2?-bend+recurve:pulled?-13:stage===0?-6:-bend+recurve
      tip=pos(string,0)
      for(const s of [-1,1]){
        const limb=s*(span-2)
        stroke('#fff0ba',string,0,-bend+recurve,s*span)
        stroke(bd,0,0,-1,s*3)
        stroke(bm,-1,s*3,-bend,limb)
        stroke(bl,0,s*2,1-bend,limb)
        stroke(bm,-bend,limb,-bend+recurve,s*span)
        if(willow)dot('#dff5a0',-bend,limb>>1)
        dot(gold,-bend+recurve,s*span)
        if(tier>=2)dot(jewel,0,s*3)
        if([3,6,8,9,12].includes(tier))stroke(light,-1,s*3,1,s*5)
        if([4,7,10,11,12].includes(tier))stroke(mid,-bend,limb,2-bend,s*(span+1))
      }
      stroke(gold,0,-1,0,1)
    }
    if(form===6){
      // Eclipse halo, sunblade flanges and swept twin limbs.
      for(const s of [-1,1]){
        if(cls===0){
          stroke('#ffac46',6,0,9,s*5);stroke(shine,9,s*5,12,s*4)
          dot('#fff8e2',14,0);gem(10,0,'#b176ff')
        }else if(cls===1){
          stroke('#cf4e42',3,0,6,s*3);stroke(shine,6,s*3,11,s)
          stroke(gold,2,s*2,0,s*4);gem(4,0,'#fff5ba')
        }else{
          stroke('#8442ae',-3,s*3,1,s*7);stroke('#ffa947',1,s*7,-3,s*11)
          dot(shine,1,s*7);gem(0,0,'#ff756c')
        }
      }
    }else if(form>=4){
      const late=form===5,accent=(late?['#ffe577','#98efff','#78dcfa']:['#ff6939','#ffad47','#9eef71'])[cls]
      if(cls===0){
        const l=shaftLength[form]
        for(const s of [-1,1]){stroke(accent,l-3,0,l-1,4*s);stroke(gold,l-1,4*s,l+2,late?0:4*s)}
        gem(l,0,late?'#9876ff':'#ff3d12')
      }else if(cls===1){
        if(late){stroke('#ab6640',-5,0,12,0);stroke(accent,12,1,16,3);stroke(light,16,3,18,0)}
        else for(const s of [-1,1]){stroke(mid,4,s*2,12,s*2);stroke(accent,7,s,13,s)}
        gem(4,0,accent)
      }else if(late){
        stroke(dark,-6,1,9,1);stroke(gold,-6,0,8,0);stroke(accent,5,-5,5,5);gem(1,0,accent)
      }else for(const s of [-1,1]){stroke(accent,-2,s*5,2,s*8);dot('#fb6481',-1,s*5)}
    }
    // Outline the joined silhouette once, including the thin bowstring.
    g.fillStyle=ink
    for(const [,u,v] of pixels){g.fillRect(u-1,v,3,1);g.fillRect(u,v-1,1,3)}
    for(const [c,u,v] of pixels){g.fillStyle=c;g.fillRect(u,v,1,1)}
    return tip
  }
  const icons=new Map()
  function sprite(cls,form,tier){
    const key=[cls,form,tier].join(':')
    if(!icons.has(key)){
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=28
      const g=canvas.getContext('2d')
      if(cls===2)paint(g,cls,form,tier,16,14,1,0)
      else paint(g,cls,form,tier,9,18,1,-1)
      icons.set(key,canvas)
    }
    return icons.get(key)
  }
  const icon=(...args)=>spriteTag(sprite(...args))
  return {paint,icon,sprite}
})()
