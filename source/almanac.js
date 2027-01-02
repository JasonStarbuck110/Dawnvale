// One saved clock. Dawn at 06:00 starts a new date, so an evening
// celebration continues past midnight. Menus and offline time never advance it.
const almanac=(()=>{
  const seasons=[
    {name:'Spring',color:'#ff98b2',fair:'First Bloom',gift:'Pressed blossom',action:'Toss the petals',
      prompt:'We save the first blossoms for the road. Toss a handful for someone you hope will come home.',
      memory:'A petal caught in my collar. I pressed it between the pages.'},
    {name:'Summer',color:'#5ee6d7',fair:'Firefly Night',gift:'Glowglass bead',action:'Open the lanterns',
      prompt:'The children have been keeping fireflies in little paper houses. Help us open the doors.',
      memory:'For a moment I couldn’t tell where the fireflies ended and the stars began.'},
    {name:'Autumn',color:'#ffad49',fair:'Harvest Supper',gift:'Braided wheat',action:'Share the first loaf',
      prompt:'Break the first loaf in half. Keep one piece and pass the other down the table.',
      memory:'A dozen hands passed the bread along. There was still a piece left for me.'},
    {name:'Winter',color:'#a9dfff',fair:'Starwake',gift:'Folded star',action:'Raise the stars',
      prompt:'We fold stars for friends on the road. Lift yours high so they know where to find us.',
      memory:'My paper star flew higher than the rooftops. I hope someone far away saw it.'}
  ]
  // Sites use the road district of the actual entrances. Each distinct
  // dungeon contributes once, regardless of the number of repeat clears.
  const changes={
    0:{spot:[-5.26,2.18],work:'garden',lines:['Clean water is flowing again. We’ve set out the first seedlings by the well.','The whole west bed is flowering. Your father picked the first bunch for the kitchen.']},
    4:{spot:[-8.95,-2.55],work:'fish',lines:['The fishing boats are coming in. Bram hung a fresh net beside the pier.','There’s enough catch for every family. A second boat is unloading at the docks.']},
    5:{spot:[2.24,2.1],work:'hives',lines:['The bees have found their way back to the oak. We’ve put out a hive.','The bees filled the first hive. We’ve started a second and put out the honey jars.']},
    1:{spot:[-9.85,1.95],work:'grain',lines:['We’ve filled the first grain sacks by the field.','The storeroom’s full, and the millers have flour to send downriver again.']},
    2:{spot:[5.72,2.47],work:'roses',lines:['A rose has taken on the chapel trellis. I’d almost given up on it.','The whole trellis is in bloom. Couples are coming up the hill to be married again.']},
    6:{spot:[9.78,-1.55],work:'forge',lines:['We’ve brought the bellows back to the smithy. You can hear the hammer from the gate.','Both furnaces are burning. Every watch post has a new iron stove.']},
    7:{spot:[6.53,2.51],work:'trade',lines:['The first shipment of dyes came in this morning. Look for the rolls of cloth.','The stalls have silk from the islands again. Even the palace has put in an order.']}
  }
  const pins=[],still=comfort.motion
  const T=tileUnit,dayLength=720
  const day=()=>Math.floor(p.calendar.seconds/dayLength)
  const hour=()=>(6+p.calendar.seconds/30)%24
  const season=()=>Math.floor(day()/3)%4
  const fair=()=>day()%3===0
  const today=()=>seasons[season()]
  const night=()=>hour()>=20||hour()<6
  const location=()=>towns.findIndex((t,i)=>i!==3&&dist(p,at(t))<620&&!passages.locked(at(t)))
  const place=(i,u,v)=>({i,x:towns[i][0]+u*lot,y:towns[i][1]+v*lot})
  let celebration=null
  function install(){
    for(const i of passages.order.slice(0,-1)){
      const c=changes[i],zone=passages.order.indexOf(i)
      c.gates=dungeons.filter(d=>passages.zone(d)===zone).map(d=>d.id)
      pins.push({...place(i,...c.spot),fair:'repair'})
      // Leave the north/south avenue open between the two festival poles.
      const [u,v]=[[0,-1.15],[0,-1.16],[0,-1.2],null,[0,-1.18],[0,-1.12],[0,-1.14],[0,3.98]][i]
      pins.push({...place(i,u,v),fair:'bunting'})
    }
    wildlife.install()
  }
  function load(){
    p.calendar??={seconds:60,keepsakes:{},sightings:{}}
    celebration=null
    wildlife.reset()
  }
  function stamp(){
    const h=Math.floor(hour()),m=Math.floor(hour()*6)%6
    return today().name+' '+(day()%3+1)+' · '+(h%12||12)+':'+m+'0 '+(h<12?'am':'pm')
  }
  function hud(){
    const el=$('dateHud')
    const hide=!!delve||!!inside
    if(el.hidden!==hide)el.hidden=hide
    if(!el.hidden)$text('dateHud',stamp()+(fair()?' · '+today().fair:''))
  }
  function tick(dt){
    const before=day()
    p.calendar.seconds+=dt
    if(day()!==before&&fair()&&!delve&&!inside)note(today().fair+' · Visit a town today')
    if(celebration&&(celebration.left-=dt)<=0)celebration=null
  }
  function visit(dt){wildlife.update(dt)}
  function stage(i){
    const c=changes[i]
    if(!c)return 0
    const n=c.gates.filter(id=>p.clears[id]).length
    if(!n)return 0
    // Emberleaf has just one local dungeon. Its honey harvest also
    // depends on the player bringing the guardian oak back to life.
    return c.gates.length===1?(p.side[1]===3?2:1):Math.min(2,n)
  }
  function resting(o){
    const h=hour()
    if(fair()&&h>=18&&h<23)return false
    if(o.imgName==='sentry')return h>=7&&h<12
    if(o.imgName==='baker'||o.imgName==='angler')return h>=19&&h<24||h<4
    return h>=21||h<6
  }
  function breakTime(o){
    const work=hour()<12?o.next===1:o.next===0
    return (work?5:1.8)+(o.i+o.slot)%3
  }
  function call(o){
    if(fair()&&hour()>=17&&hour()<23)return ['Petals ready?','Fireflies!','Come eat!','Stars up!'][season()]
    if(resting(o))return o.imgName==='sentry'?'Off duty.':'Sleep well.'
    if(hour()<9)return 'Morning!'
  }
  function story(o){
    const s=stage(o.i)
    // Let the host remember a shared moment on a later day. Recovery news
    // stays with the other neighbor and in the calendar.
    const host=Object.values(p.calendar.keepsakes).filter(k=>k.town===o.i&&k.slot===o.slot&&k.day<day())
      .sort((a,b)=>b.day-a.day)[0]
    if(host){
      const line=[
        'I found one of your petals in my boot on the way home. I tucked it into a letter for my sister.',
        'One of those fireflies followed me home. For three nights it slept on my windowsill.',
        'Remember the loaf we shared? I saved a little of the dough. Every batch since then has a bit of that supper in it.',
        'Your star caught on the chimney. I left it there. Now I can spot my roof all the way from the town gate.'
      ][Math.floor(host.day/3)%4]
      return '<br><br>'+line
    }
    if(s)return '<br><br>'+changes[o.i].lines[s-1]
    if(night()&&o.imgName==='sentry')return '<br><br>My turn to watch the pass. You get some sleep.'
    if(resting(o))return '<br><br>Just closing up. Stay a moment if you like.'
    return ''
  }
  function invite(o){
    if(!fair())return
    const button=document.createElement('button')
    button.textContent=today().fair
    button.onclick=()=>festival(o.i,o)
    panel.appendChild(button)
  }
  function festival(i,host){
    if(!fair()||delve||inside||!changes[i]||passages.locked(at(towns[i])))return
    if(!host&&location()!==i)return
    const f=today(),key=season(),done=p.calendar.lastFair===day()
    const neighbor=host||neighbors.find(o=>o.i===i)
    show(f.fair,pic(neighbor.imgName,'portrait')+'<small>'+neighbor.name+' · '+towns[i][2]+'</small><p>'+
      (done?f.memory:f.prompt)+'</p>'+(done?'<small>'+f.gift+' · Calendar</small>':'<button class="gold" id="joinFair">'+f.action+'</button>'))
    if(done)return
    $('joinFair').onclick=()=>{
      if(p.calendar.lastFair===day()||!fair()||key!==season())return
      p.calendar.lastFair=day()
      p.calendar.keepsakes[key]??={town:i,year:1+Math.floor(day()/12),day:day(),slot:neighbor.slot}
      celebration={i,key,x:p.x,y:p.y,left:7}
      resume();sound.fx('quest',1,0,.55);note(f.gift+' · Calendar')
    }
  }
  function tap(q){
    if(!fair())return false
    const s=pins.find(o=>o.fair==='bunting'&&Math.abs(o.x-q.x)<126&&
      Math.abs(projectedY(q.x,q.y)-projectedY(o.x,o.y)+88)<35)
    if(!s||passages.deny(s))return !!s
    if(location()===s.i)festival(s.i)
    else headFor(at(towns[s.i]),()=>festival(s.i))
    return true
  }
  function skip(mode){
    if(location()<0||delve||inside||downed||surface(p)!=='land')return
    let d=day()
    if(mode==='festival')d+=3-d%3
    else if(mode==='morning'||p.calendar.seconds%dayLength>=390)d++
    p.calendar.seconds=d*dayLength+(mode==='evening'?390:60)
    celebration=null
    resume()
    note(stamp()+(fair()?' · '+today().fair:''))
  }
  function open(){
    if(delve||downed)return
    const i=location(),t=today(),local=i>=0&&!inside&&surface(p)==='land'
    const weather=fair()?t.fair+' today':seasons[(season()+1)%4].fair+' in '+(3-day()%3)+(day()%3===2?' day':' days')
    const visit=local&&fair()?'<button class="gold" id="fairHere">'+(p.calendar.lastFair===day()?'Remember '+t.fair:'Join '+t.fair)+'</button>':''
    const s=stage(i),c=changes[i]
    const news=!c?'':`<div class="entry"><h2>${towns[i][2]}</h2><p>${s?c.lines[s-1]:'Clear a local dungeon to help the town rebuild.'}</p>
      <small>${c.gates.map(id=>(p.clears[id]?'✓ ':'')+(isFound(id)?dungeons[id].name:'Unknown ruin')).join(' · ')}
      ${c.gates.length===1?' · '+(p.side[1]===3?'✓ ':'')+'Restore the guardian oak':''}</small></div>`
    show('Calendar',`<div class="season-strip">${seasons.map((v,k)=>'<div class="'+(k===season()?'current':'')+'" style="--tone:'+v.color+'"><canvas width="26" height="21"></canvas>'+v.name+'</div>').join('')}</div>
      <h2>Year ${1+Math.floor(day()/12)} · ${stamp()}</h2>
      <p>${weather}</p>${visit}
      <p>${local?'Rest in town to pass time.':'Visit a town to rest or join a festival.'}</p>
      ${local?'<button data-wait="evening">Next dusk</button><button data-wait="morning">Next morning</button><button data-wait="festival">Next festival</button>':''}
      <div class="entry"><small>Each day lasts 12 minutes of play. Each season lasts three days. Towns celebrate on the first day.</small></div>
      <button id="memories">Keepsakes</button><button id="wildbook">Wildlife</button><button id="trailNotes">Field notes</button>${news}`)
    panel.classList.add('calendar')
    panel.querySelectorAll('canvas').forEach((el,k)=>badge(el.getContext('2d'),k))
    panel.querySelectorAll('[data-wait]').forEach(btn=>btn.onclick=()=>skip(btn.dataset.wait))
    if(visit)$('fairHere').onclick=()=>festival(i)
    $('memories').onclick=memories
    $('wildbook').onclick=wildlife.book
    $('trailNotes').onclick=()=>townStories.notes()
  }
  function memories(){
    show('Festival keepsakes',seasons.map((v,k)=>{
      const visit=p.calendar.keepsakes[k]
      const friend=visit&&neighbors.find(o=>o.i===visit.town&&o.slot===visit.slot)
      return '<div class="entry"><h2>'+v.fair+'</h2><small>'+v.name+' · '+(visit?v.gift+' · '+towns[visit.town][2]+(friend?' with '+friend.name:'')+' · Year '+visit.year:'Join the celebration on day one')+'</small>'+(visit?'<p>'+v.memory+'</p>':'')+'</div>'
    }).join(''),'almanac.open()')
    panel.classList.add('calendar')
  }

  // All art uses the same three-pixel world scale as the village sprites.
  const {round,sin,cos,abs}=Math
  const ink='#432537',bark='#934432',oak='#df8645',cream='#fff0ad',leaf='#438140',jade='#8ad75b'
  function rect(g,x,y,w,h,c){
    g.fillStyle=c;g.fillRect(round(x),round(y),w,h)
  }
  function dot(x,y,w,h,c){rect(ctx,x,y,w,h,c)}
  function flower(x,y,c){
    dot(x-3,y-1,7,3,ink);dot(x-1,y-3,3,7,ink)
    dot(x-2,y-1,5,3,c);dot(x-1,y-2,3,5,c);dot(x,y,2,2,'#ffd34a')
  }
  function badge(g,k){
    const b=(...args)=>rect(g,...args),c=seasons[k].color
    if(k===0){
      b(12,7,2,13,leaf);b(8,14,5,3,jade);b(14,13,4,2,jade)
      for(let j=0;j<5;j++){
        const x=10+5*cos(j*1.257),y=6+5*sin(j*1.257)
        b(x,y,6,6,'#a2405f');b(x,y,5,5,c);b(x+1,y,3,1,'#fff4ee')
      }
      b(11,7,5,5,'#f58a37');b(11,7,4,4,cream)
    }else if(k===1){
      b(9,1,8,5,oak);b(10,2,6,3,ink);b(6,5,14,12,'#277b89')
      b(7,6,12,10,c);b(10,6,5,10,'#fbffca')
      for(const y of [4,16]){b(5,y,16,3,bark);b(6,y,14,1,cream)}
    }else if(k===2){
      for(const j of [-1,0,1])for(let i=0;i<17;i++){
        const x=13+j*(2+i*.33)
        b(x,19-i,1,1,oak)
        if(i>=5&&i%3===2){b(x-2,18-i,4,3,c);b(x-2,18-i,2,1,cream)}
      }
      b(9,14,9,3,'#bd394b');b(12,14,3,2,'#ffbe40')
    }else for(let j=-9;j<=9;j++){
      const w=abs(j)<2?9:abs(j)<5?5:2
      b(13-w,j+10,2*w+1,1,c);b(12,j+10,2,1,cream)
      if(abs(j)<3)b(10,j+10,6,1,'#fff')
    }
  }
  function collect(items,visible){
    for(const o of pins){
      if(!visible(o.x,o.y))continue
      if(o.fair==='repair'?stage(o.i):fair())items.push(o)
    }
  }
  function bunting(t){
    const k=season(),color=today().color
    for(const x of [-35,35]){
      dot(x-4,-2,10,4,'#45273555')
      dot(x-2,-44,5,45,ink);dot(x-1,-43,3,43,bark);dot(x-1,-43,1,40,oak)
      for(const y of [-41,-36,-9,-4])dot(x-2,y,5,2,'#ffcd66')
      dot(x-3,-45,7,4,ink);dot(x-2,-46,5,4,color);dot(x-1,-46,2,2,cream)
      for(let j=0;j<14;j++){
        const u=x+round(sin(t*3+j*.43)*1.5)
        dot(u-3,-34+j,6,1,j%6===1?cream:color)
        dot(u+2,-34+j,1,1,bark)
      }
    }
    for(let x=-35;x<=35;x++){
      const y=-39+8*(1-(x/35)**2)
      dot(x,y,1,2,ink);dot(x,y,1,1,cream)
      if(x%10!==0)continue
      const v=y+3+sin(t*2+x)*.7
      if(k===0)flower(x,v+2,x%20?color:'#fff3f8')
      if(k===1){
        dot(x-3,v-1,7,9,ink);dot(x-2,v,5,6,x%20?color:'#ff934f')
        dot(x-1,v,2,6,cream);dot(x,v+7,1,3,oak)
        glow(x,v+2,8,color+'99')
      }
      if(k===2)for(let j=0;j<7;j++){
        const w=4-Math.floor(j/2)
        dot(x-w,v+j,w*2,1,j===0?cream:x%20?color:'#be3936')
      }
      if(k===3){
        dot(x-4,v+2,9,2,color);dot(x-1,v-1,2,8,color);dot(x-2,v+1,5,4,cream)
      }
    }
  }
  function repair(i,s,t){
    const c=changes[i].work
    const crate=(x,y)=>{
      dot(x-8,y-11,17,12,ink);dot(x-7,y-10,15,9,bark)
      for(let j=0;j<3;j++)dot(x-7,y-10+j*3,15,2,oak)
      for(const u of [-6,5])dot(x+u,y-10,2,9,'#753636')
    }
    if(c==='garden'||c==='roses'){
      if(c==='roses'){
        for(let x=-21;x<=21;x+=7)dot(x,-17,2,17,bark)
        for(const y of [-16,-11,-6])dot(-21,y,44,2,oak)
      }
      for(let j=-3;j<=3;j++){
        const x=j*6,y=c==='garden'?-5+j%2:-10+sin(j*5)*3
        dot(x-2,y,4,6,leaf);dot(x-3,y,3,2,jade);dot(x+1,y-1,3,2,'#b6ed74')
        if(s===2||c==='roses'&&!j)flower(x,y-2,j%2?'#ff7295':'#fff3be')
      }
    }else if(c==='fish'){
      for(const x of [-15,15]){dot(x,-17,3,17,ink);dot(x,-16,2,15,oak)}
      for(let x=-14;x<=16;x++){
        const y=-17+4*(1-(x/16)**2)
        dot(x,y,1,2,bark)
        for(let j=2;j<11;j++)if((j+x)%5===0||(j-x)%5===0)dot(x,y+j,1,1,cream)
      }
      if(s===2)for(const x of [-10,-1,9]){
        const y=-11+cos(x)*2
        dot(x-2,y,5,10,ink);dot(x-1,y,3,9,'#5ebcd0');dot(x-2,y+2,1,5,'#d1ffec')
        dot(x-1,y+2,1,1,ink);dot(x-2,y+9,5,2,'#429cba')
      }
    }else if(c==='forge'){
      for(let j=0;j<s;j++){
        const x=j*17-8
        dot(x-7,-11,15,12,ink)
        for(let r=0;r<3;r++)dot(x-6,-10+r*4,13,3,'#7c849a')
        dot(x-5,-8,11,9,'#812b3c');dot(x-4,-7,9,7,'#ff6d35')
        for(let n=0;n<3;n++)dot(x-3+3*n,-5+sin(n+t*7)*2,2,4,cream)
        glow(x,-4,16,'#ff942871')
        for(let n=0;n<4;n++)dot(x+sin(n*16+t)*5,-11-(t*12+n*7)%16,1,2,'#ffc44c')
      }
    }else if(c==='hives'){
      for(let j=0;j<s;j++){
        const x=j*17
        dot(x-7,-2,15,4,ink)
        for(let n=0;n<5;n++){
          const w=7-Math.floor(n*n*.25)
          dot(x-w,-6-3*n,2*w+1,4,bark);dot(x-w+1,-6-3*n,2*w-1,2,'#ffbe43')
        }
        dot(x-2,-7,5,5,ink)
        for(let n=0;n<3;n++){
          const u=x+cos(t*3+n*4)*10,y=-14+5*sin(t*5+n)
          dot(u,y,3,2,ink);dot(u+1,y,1,2,cream);dot(u,y-1,2,1,'#fff')
        }
      }
      if(s===2){dot(-15,-7,7,8,bark);dot(-14,-6,5,5,'#ffb326');dot(-15,-8,7,2,cream)}
    }else{
      for(let j=0;j<s;j++){
        const x=j*16
        crate(x,0)
        if(c==='grain'){
          dot(x-5,-20,11,10,bark);dot(x-4,-19,9,8,'#edb351');dot(x-3,-22,7,4,cream)
          dot(x-3,-17,2,4,cream);dot(x-3,-20,7,2,bark)
        }else{
          for(let r=0;r<3;r++){
            dot(x-7,-15-r*4,15,5,ink);dot(x-6,-14-r*4,13,3,['#39dfc9','#f280a1','#fdc453','#a4b4ff'][r+j])
            dot(x-5,-14-r*4,2,3,cream)
          }
        }
      }
    }
  }
  function draw(o,now){
    ctx.save()
    ctx.translate(round(o.x/T)*T,round(o.y/T)*T);ctx.scale(T,T)
    const t=still.matches?0:now/1000
    if(o.fair==='bunting'){
      if(abs(p.x-o.x)<117&&o.y-p.y>0&&o.y-p.y<132)ctx.globalAlpha*=.4
      bunting(t)
    }else repair(o.i,stage(o.i),t)
    ctx.restore()
  }
  // Tint the terrain and actors together, then relight windows, street
  // lanterns and the player's immediate surroundings. HUD stays full contrast.
  function light(items,now){
    const h=hour(),dark=clamp(Math.min(h>=12?h-17:7-h,3)/3,0,1)
    const sunset=Math.max(0,1-abs(h-18.45)*.68),sunrise=Math.max(0,1-abs(h-6.1)*.6)
    if(!dark&&!sunset&&!sunrise)return
    ctx.save();ctx.resetTransform()
    if(sunset||sunrise){
      ctx.globalAlpha=.24*sunset+.18*sunrise
      ctx.fillStyle=sunset?'#ff732c':'#ffc486'
      ctx.fillRect(0,0,canvas.width,canvas.height)
    }
    ctx.globalAlpha=dark*.53;ctx.fillStyle='#151547';ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.globalAlpha=1
    if(dark){
      for(const o of items){
        const lamp=o.img==='lantern',house=o.door&&o.img!=='keep'&&o.img!=='palace'
        if(o.storyArt==='watch'&&townStories.done(6)||o.storyArt==='signal'&&p.townStories?.[7]>=3){
          anchor(o)
          const tone=o.i===6?'#ffbe53a6':'#72ffff98'
          glow(o.x+8*T,o.y-16*T,102,tone)
          glow(o.x+8*T,o.y-16*T,22,'#fffde6c2')
          continue
        }
        if(!(lamp||house||o.fair==='bunting'))continue
        anchor(o)
        const a=ctx.globalAlpha
        ctx.globalAlpha*=dark
        if(lamp){
          const x=o.x+(o.flip?-13:13),y=o.y-o.h*.70
          glow(x,y,106,'#ffb842b5');glow(x,y,25,'#fffbcad6')
          ellipse(o.x,o.y,61,18,'#ffdb6330')
        }else if(house){
          for(const d of [-1,1]){
            const x=o.x+d*o.h*.31,y=o.y-o.h*.26
            glow(x,y,67,'#ffad3d86');glow(x,y,22,'#fff7b786')
          }
          glow(o.x,o.y-7,59,'#ff9c483b')
        }else for(const d of [-1,1])glow(o.x+d*110,o.y-119,66,'#ffc14da8')
        ctx.globalAlpha=a
      }
      anchor(p);ctx.globalAlpha=dark
      glow(p.x,p.y-28,188,'#ffd47b4a')
      glow(p.x,p.y-47,72,'#fff1bb32')
    }
    ctx.restore()
  }
  function sky(now){
    const t=still.matches?0:now/1000,k=season()
    if(fair()&&location()>=0){
      for(let j=0;j<25;j++){
        const x=p.x-W/2+(j*329+t*18)%W,y=p.y-focusY+(j*141+t*38)%H
        if(k===1||k===3)sparkle(x,y,4+3*sin(t*3+j),k===1?'#ffef77':'#ddfcff')
        else{ctx.fillStyle=k?'#ff9e36':'#ffbfd1';ctx.fillRect(x,y,7,5)}
      }
    }
    if(!celebration||dist(celebration,p)>1100)return
    const o=celebration
    anchor(o)
    const age=7-o.left,amount=still.matches?0:age
    for(let j=0;j<30;j++){
      const a=(amount*.25+j/30)%1,x=o.x+sin(j*49+amount*.9)*(65+a*312)
      const y=o.y-(o.key===0||o.key===2?sin(a*Math.PI)*198:320*a)-8
      if(o.key===1||o.key===3){
        glow(x,y,25,seasons[o.key].color+'68');sparkle(x,y,7+sin(t*3+j)*3,cream)
      }else{
        ctx.fillStyle=seasons[o.key].color;ctx.fillRect(x,y,9,6)
        ctx.fillStyle=cream;ctx.fillRect(x+4,y,4,3)
      }
    }
    anchor(p)
  }
  function souvenir(){
    const last=Object.keys(p.calendar.keepsakes).filter(k=>seasons[k])
      .sort((a,b)=>p.calendar.keepsakes[b].day-p.calendar.keepsakes[a].day)[0]
    if(last!=null)return 'You kept the '+seasons[last].gift.toLowerCase()+' from '+seasons[last].fair+'! Let’s put it on the mantel.'
  }
  return {souvenir,install,load,hud,open,tick,visit,collect,draw,light,sky,invite,call,story,resting,breakTime,night,season,stage,tap,hour,fair}
})()
