// Wildlife shares the scenery depth sort, never the combat or navigation lists.
const wildlife=(()=>{
  const species={
    hare:['Meadow hare','Check the verge east of Briarbrook in daylight, near the scattered letters.'],
    deer:['Copper deer','Watch the amber flowers north of Emberleaf in daylight.'],
    finch:['Sun finch','Look for flocks feeding on spilled grain near Sunmill by day.'],
    fox:['Brush fox','At night, look where the hares feed east of Briarbrook.'],
    owl:['Moon owl','Watch the fields of Sunmill after dark.'],
    fish:['Silver trout','Watch for ripples off the north bank by Mossport’s blue floats.'],
    moth:['Lantern moth','Small lights drift over the bell roses near Rosehaven after dark.']
  }
  const groups=[],active=[],still=comfort.motion
  const {round,sin,cos,abs}=Math
  let lastX,lastY
  function install(){
    // Sample both verges. Ground animals need a clear, nearly level
    // stretch where they can bolt away from an approaching hero.
    const random=randomStream(63892)
    let n=0
    for(const road of roads)for(let j=1;j<road.length;j++){
      const [x,y]=road[j-1],[u,v]=road[j],length=Math.hypot(u-x,v-y)
      if(length<210)continue
      const dx=(u-x)/length,dy=(v-y)/length
      for(let a=165;a<length;a+=485+random()*215){
        const d=(random()<.5?-1:1)*(126+random()*55)
        const o={x:x+a*dx-dy*d,y:y+a*dy+dx*d}
        if(currentDistrict(o)>=0||towns.some(t=>dist(o,at(t))<590))continue
        const id=n++,seed=random()*6.28
        const end={x:o.x-dy*d*.37+dx*102,y:o.y+dx*d*.37+dy*102}
        const dry=clearLine(o,end)&&[0,.25,.5,.75,1].every(k=>{
          const px=o.x+(end.x-o.x)*k,py=o.y+(end.y-o.y)*k
          return !overWater(px,py)&&abs(relief.z(px,py)-relief.z(o.x,o.y))<22
        })
        if(dry&&id%3!==2){
          const z=region(o.x,o.y)
          const wild=z===2||z===5||id%3===1?'deer':'hare'
          groups.push({...o,dx:end.x-o.x,dy:end.y-o.y,seed,day:wild,night:'fox'})
        }else{
          groups.push({...o,dx:160,dy:54,seed,day:'finch',night:id%2?'owl':'moth',air:true})
        }
      }
    }
    // Quiet stretches alongside the mail, honey, grain, net and rose trails.
    // These habitats stay after the player finds the treasure.
    groups.push(
      {x:5016,y:10658,dx:86,dy:0,seed:1.2,day:'hare',night:'fox'},
      {x:6648,y:3018,dx:0,dy:-100,seed:3.3,day:'deer',night:'fox'},
      {x:11950,y:8592,dx:79,dy:22,seed:4.3,day:'finch',night:'owl',air:true},
      {x:5210,y:16794,dx:-90,dy:12,seed:.7,day:'fish',night:'fish'},
      {x:18124,y:10254,dx:48,dy:34,seed:3.5,day:'finch',night:'moth',air:true}
    )
    groups.push({x:4150,y:13360,dx:98,dy:44,seed:1.1,day:'fish',night:'fish'})
    for(const lake of relief.lakes)for(const dir of [-1,1]){
      const x=lake.x+dir*lake.w*.55,y=lake.y-lake.h*.33
      groups.push({x,y,dx:dir*45,dy:58,seed:random()*6.28,day:'fish',night:'fish'})
    }
  }
  function reset(){
    lastX=lastY=Infinity
    active.length=0
    for(const o of groups)o.item=o.wild=null
  }
  function update(dt){
    if(abs(p.x-lastX)+abs(p.y-lastY)>345){
      lastX=p.x;lastY=p.y;active.length=0
      for(const o of groups)if(abs(o.x-p.x)<3900&&abs(o.y-p.y)<3400)active.push(o)
    }
    const dark=almanac.night()
    for(const o of active){
      const wild=dark?o.night:o.day
      if(o.wild!==wild){
        o.wild=wild;o.flight=0;o.u=0;o.item=null;o.left=false
      }
      if(abs(o.x-p.x)>2200||abs(o.y-p.y)>2400)continue
      const space=dist(p,o)
      if(!still.matches){
        o.flight=clamp(o.flight+dt*(space<218?1.5:-.38),0,1)
        o.u+=dt
      }
      const a=o.u+o.seed,flight=o.flight
      const run=wild==='fish'? .5+.46*sin(a):o.air? .5+.65*sin(a*.63)+flight:.14+.14*sin(a)+flight*.68
      const x=o.x+o.dx*run,y=o.y+o.dy*run
      o.hide=!o.air&&(wild==='fish'?!overWater(x,y):overWater(x,y))
      if(o.item&&abs(x-o.item.x)>.01)o.left=x<o.item.x
      o.item={wild,x,y,left:o.left,a,flight}
    }
  }
  function collect(items,visible){
    for(const o of active)if(!o.hide&&o.item&&visible(o.item.x,o.item.y))items.push(o.item)
  }
  const edge='#422743',white='#fff0d2',gold='#ffb542'
  function b(x,y,w,h,c){
    ctx.fillStyle=c;ctx.fillRect(round(x),round(y),w,h)
  }
  function body(x,y,w,h,c){
    b(x+1,y,w-2,h,edge);b(x,y+1,w,h-2,edge);b(x+1,y+1,w-2,h-2,c)
  }
  function animal(o){
    const fast=o.flight>.02&&o.flight<.99
    const walk=fast?round(2*sin(o.a*19)):0
    const hop=o.wild==='hare'
    const fox=o.wild==='fox'
    const fur=hop?'#e1b281':fox?'#e5682c':'#c1793e'
    ctx.translate(0,hop&&fast?-abs(walk)*2:0)
    if(fox){
      const y=round(sin(o.a*4))
      for(let j=0;j<9;j++){
        const v=-6-j*.7+y
        b(-7-j,v,2,6,edge);b(-7-j,v+1,2,4,j>=6?white:fur)
      }
    }else body(hop?-8:-10,hop?-6:-13,5,5,white)
    const h=hop?7:fox?10:16,w=hop?6:9
    for(const j of [-1,1]){
      b(j*(w-2)+j*walk,-h+5,3,h-4,edge)
      b(j*(w-2)+j*walk+1,-h+6,1,h-6,fur)
    }
    body(-w,-h,2*w,hop?7:9,fur)
    b(-w+3,-h+1,w-2,1,hop?white:'#ffbf74')
    b(-2,-h+6,w,2,white)
    if(!fox&&!hop){
      for(const x of [-6,-2,2])b(x,-h+3,2,1,white)
      body(4,-22,6,11,fur)
    }
    ctx.translate(w-1,hop?-10:fox?-14:-24)
    if(!hop&&!fox){
      for(const x of [-3,3]){
        b(x,-6,1,8,edge);b(x-2,-5,3,1,edge);b(x-2,-7,1,3,edge)
      }
    }
    for(const x of [-3,2]){
      const k=hop?8:4
      b(x,-k+1,3,k,edge);b(x+1,-k+2,1,k-1,hop?'#fb9999':fur)
    }
    body(-4,0,10,8,fur);b(1,4,5,3,white);b(5,4,2,2,edge);b(2,2,1,2,edge)
  }
  function draw(o){
    const T=tileUnit,{wild,a}=o
    const bird=wild==='owl'||wild==='finch'
    const air=bird||wild==='moth'
    const hop=air?round(22+6*sin(a*2)+o.flight*19):0
    if(wild!=='fish'&&wild!=='moth')groundShadow(o.x,o.y,bird?14:wild==='deer'?28:19)
    ctx.save();ctx.translate(round(o.x/T)*T,round(o.y/T)*T);ctx.scale(o.left?-T:T,T)
    if(wild==='fish'){
      const k=Math.max(0,sin(a*2.4))**4
      b(-7,0,12,1,'#b1ffff');b(1,2,7,1,'#89ecfa')
      if(k>.02){
        body(-3,-4-k*10,8,5,'#59d6d9');b(-6,-4-k*10,4,4,'#325183')
        b(-1,-2-k*10,4,2,white);b(2,-3-k*10,1,1,edge)
        for(let j=-1;j<=1;j+=2)b(6*j,-k*6,2,2,'#d3ffff')
      }
    }else if(wild==='moth'){
      for(let j=0;j<6;j++){
        const x=sin(a*1.7+j*4)*13,y=-hop+sin(a*2+j)*10
        glow(x,y,8,'#fff46787');b(x,y,2,2,'#feff98')
      }
    }else if(bird){
      const owl=wild==='owl'
      for(let j=0;j<(owl?1:3);j++){
        ctx.save();ctx.translate(-j*13,-hop+(j===1?-9:0))
        const flap=sin(a*(owl?6:12)+j)
        if(owl){
          body(-5,-7,11,12,'#ab837f');body(-5,-9,11,8,white)
          for(const x of [-3,2]){b(x,-6,3,3,edge);b(x,-6,1,1,gold)}
          b(0,-3,2,2,gold)
        }else{
          body(-4,-4,9,6,'#faaf46');b(5,-2,2,1,edge);b(2,-3,1,1,edge)
        }
        for(const side of [-1,1])for(let k=0;k<(owl?10:6);k++){
          const x=side*(k+(owl?5:1)),y=round(k*flap)-3
          b(x,y,1,owl?6:4,edge);b(x,y+1,1,owl?4:2,owl?'#dac2aa':'#578dbb')
        }
        ctx.restore()
      }
    }else animal(o)
    ctx.restore()
    // Only record animals whose sprites actually enter the camera frame.
    if(!p.calendar.sightings[wild]){
      const pt=ctx.getTransform().transformPoint({x:o.x,y:o.y-hop*T})
      if(pt.x>0&&pt.x<canvas.width&&pt.y>0&&pt.y<canvas.height)
        p.calendar.sightings[wild]=mapLocation(o)
    }
  }
  function book(){
    const pages=Object.entries(species).map(([id,[name,tip]])=>{
      const seen=p.calendar.sightings[id]
      return '<div class="entry"><h2>'+name+'</h2><small>'+(seen?'First seen · '+seen:tip)+'</small></div>'
    })
    show('Wildlife · '+Object.keys(p.calendar.sightings).length+' / '+pages.length,pages.join(''),'almanac.open()')
    panel.classList.add('calendar')
  }
  return {install,reset,update,collect,draw,book}
})()
