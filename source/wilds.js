// The warning geometry doubles as the hit test, in world or room coordinates.
const dangerZones=(()=>{
  function lane(a,b,r){return {x:a.x,y:a.y,u:b.x,v:b.y,r}}
  function circle(a,r,inner=0){return {x:a.x,y:a.y,r,inner}}
  function contains(z,o){
    if(z.u==null)return dist(z,o)<=z.r&&dist(z,o)>=z.inner
    const dx=z.u-z.x,dy=z.v-z.y,t=clamp(((o.x-z.x)*dx+(o.y-z.y)*dy)/(dx*dx+dy*dy||1),0,1)
    return Math.hypot(o.x-z.x-t*dx,o.y-z.y-t*dy)<=z.r
  }
  function paint(z,t,col,scale=1,outlineOnly=false){
    const high=comfort.contrast,progress=clamp(t,0,1)
    ctx.save()
    ctx.lineCap='round'
    const stroke=(color,width)=>{
      ctx.strokeStyle=color;ctx.lineWidth=width*scale;ctx.stroke()
    }
    // Keep the actual danger boundary fixed. The thin inner stroke shows
    // time to impact even when the ground matches the attack color.
    ctx.beginPath()
    if(z.u!=null){
      const angle=Math.atan2(z.v-z.y,z.u-z.x)
      ctx.arc(z.x,z.y,z.r,angle+Math.PI/2,angle+Math.PI*1.5)
      ctx.arc(z.u,z.v,z.r,angle-Math.PI/2,angle+Math.PI/2)
      ctx.closePath()
    }else{
      ctx.arc(z.x,z.y,z.r,0,Math.PI*2)
      if(z.inner){
        ctx.moveTo(z.x+z.inner,z.y)
        ctx.arc(z.x,z.y,z.inner,0,Math.PI*2,true)
      }
    }
    if(!outlineOnly){
      ctx.globalAlpha=high?.55:.38;ctx.fillStyle=col;ctx.fill()
    }
    ctx.globalAlpha=high?1:.88
    stroke('#32142e',high?3:2)
    stroke(high?'#fffa92':'#ff8170',high?1.6:.92)
    ctx.beginPath()
    if(z.u!=null){
      ctx.moveTo(z.x,z.y)
      ctx.lineTo(z.x+(z.u-z.x)*progress,z.y+(z.v-z.y)*progress)
    }else{
      ctx.arc(z.x,z.y,z.inner+(z.r-z.inner)*progress,0,Math.PI*2)
    }
    stroke('#401835',high?3:2)
    stroke('#fffbd8',high?1.5:1)
    ctx.restore()
  }
  return {lane,circle,contains,paint}
})()
const wilds=(()=>{
  const kinds=['crab','imp','shroom','golem','wasp','wisp','wraith']
  const elements=['water','fire','nature','earth','storm','light','shadow']
  const colors=['#62e4ff','#ff7947','#a0e65b','#dc9956','#ae88ff','#ffdf67','#b988e4']
  const materials=['Wake fin','Fired scale','Hooked burr','Split flint','Charged quill','Mirror dust','Cold wick']
  const names=[['Reed skater','Undertow skater'],['Coal newt','Kilnback'],['Burrling','Bramble shepherd'],['Flint ram','Fault ram'],['Spark kite','Forktail'],['Mirror moth','Dawnwing'],['Wick thief','Hollow wick']]
  const habitats=['Mossport','Emberleaf','Sunmill','Crystal Mine','Skyfall Spire','Rosehaven','Whisper Crypt']
  const responses=[
    ['Step sideways out of the wake.','Step across the wake, then dodge the return rush.'],
    ['Move off the burning line.','Leave the line and the vent around the newt.'],
    ['Step out of the seed circle before it roots you.','Move clear of both seed circles or stun the shepherd.'],
    ['Sidestep the charge, then strike.','Avoid the charge and the crossing ridge.'],
    ['Move outside both lightning circles.','Move outside both circles and the line between them.'],
    ['Move behind the fan of rays.','Get behind the fan, then move again when it turns.'],
    ['Leave the shadow pool before the wick jumps.','Leave the first shadow and watch where the second lands.']
  ]
  const advice=e=>responses[e.family][e.elite&&!e.warn?.second?1:0]
  const cache=[]
  function sprite(e){
    const i=e.family,k=2*i+Number(e.elite)
    return cache[k]??=foeCanvas(20,21,({R,E,T,L})=>{
      const c=ramp(colors[i])
      for(const s of [-1,1]){
        const f=(x,y,u,v,w=1)=>L(9+s*x,y,9+s*u,v,c.sh,w)
        if(i===0){for(let j=0;j<3;j++){f(3,11,8,8+j*4,2);f(8,8+j*4,9,10+j*4)}}
        if(i===1){f(2,13,7,17,2);T(9+s*5,4,[0,1,2,2],c.md)}
        if(i===2)for(let j=0;j<4;j++)f(3,11,7,j*3+6,2)
        if(i===3){E(9+s*6,9,4,5,c.md);E(9+s*6,9,2,3,c.dk);R(8+s*6,9,2,2,c.lt)}
        if(i===4||i===5){E(9+s*6,9,3,5,c.lt);E(9+s*6,15,2,3,c.md);f(4,11,7,7,1)}
        if(i===6)T(9+s*3,13,[2,2,1,1,0,0],c.md)
      }
      if(i===1)L(10,15,17,11,c.sh,3)
      E(9,12,i===5?4:6,5,c.sh);E(9,10,5,4,c.md)
      if(i===2)E(9,9,7,3,c.md)
      if(i===6)T(9,2,[0,1,1,2,3,4],c.md)
      R(5,10,9,3,INK);R(6,10,2,2,c.hi);R(11,10,2,2,c.hi)
      R(7,7,3,1,c.hi)
      if(e.elite){R(6,4,7,2,'#f49b37');for(const x of [6,9,12])R(x,2,1,3,'#fff286');R(9,4,1,1,'#e33c59')}
    })
  }
  function spawn(){
    const origins=[at(towns[4]),at(towns[5]),at(towns[1]),gateStep(dungeons[8]),gateStep(dungeons[13]),at(towns[2]),gateStep(dungeons[1])]
    origins.forEach((o,i)=>{
      if(passages.locked(o))return
      let n=0
      for(let j=0;j<100&&n<5;j++){
        const angle=(j+i)*2.4,r=(i===3||i===4||i===6?245:630)+j*7
        const a=freePosition({x:o.x+Math.cos(angle)*r,y:o.y+Math.sin(angle)*r})
        if(passages.locked(a)||passages.near(a,150)||overWater(a.x,a.y)||currentDistrict(a)>=0||campNear(a,260)>=0||enemies.some(e=>dist(a,e)<165))continue
        const level=passages.level(a.x,a.y),elite=n===4
        const h=Math.round((elite?81:49)*(1+.39*(level-1)+.007*(level-1)**2)*enemyScale)
        enemies.push({...a,X:a.x,Y:a.y,h,max:h,level,family:i,elite,aff:elements[i],kind:kinds[i],name:names[i][+elite],next:0,hit:0})
        n++
      }
    })
  }
  const {lane,circle,paint,contains}=dangerZones
  function aim(e){
    const i=e.family,a=Math.atan2(p.y-e.y,p.x-e.x),ray=(t,r)=>({x:e.x+Math.cos(a+t)*r,y:e.y+Math.sin(a+t)*r})
    const dest=ray(0,Math.min(210,dist(e,p)+32)),zones=[lane(e,dest,24)]
    if(i===1&&e.elite)zones.push(circle(e,76))
    if(i===2)return e.elite?[circle(p,50),circle(ray(0,dist(e,p)/2),50)]:[circle(p,50)]
    if(i===3&&e.elite)zones.push(lane(ray(-.65,140),ray(.65,140),22))
    if(i===4)return [circle(e,48),circle(p,48),...(e.elite?zones:[])]
    if(i===5)return [-.44,0,.44].map(t=>lane(e,ray(t,194),16))
    if(i===6)return [circle(p,63)]
    return zones
  }
  function tick(e,r,now,dt){
    const i=e.family
    p.sightings=(p.sightings||0)|(1<<(i*2+Number(e.elite)))
    if(!e.warn){
      if(now<e.next)return
      if(r>164||!terrainClear(p,e))return pursueTerrain(e,p,dt*(e.slow>0?34:84),now)
      sound.fx(['castWater','castFire','castNature','castEarth','castStorm','castHoly','castShadow'][i],e.elite?.8:1.15,0,.28)
      e.warn={zones:aim(e),time:0,delay:.94}
    }
    const w=e.warn
    w.time+=dt
    if(w.time<w.delay)return
    const hit=w.zones.some(z=>contains(z,p))&&terrainClear(p,e)
    if(hit){
      const d=hurtAmount((10+(e.level-1)*2.15)*(e.elite?1.22:1),e.aff)
      p.hp=Math.max(0,p.hp-d);hurt=now+200
      if(d&&i===2)heirlooms.snare()
      if(d&&i===3)heirlooms.push(e)
      if(!p.hp){e.warn=null;return beginDefeat(now)}
    }
    if([0,3,6].includes(i)){
      const z=w.zones[0],x=z.u??z.x,y=z.v??z.y
      if(terrainClear(e,{x,y})&&!passages.locked({x,y})&&currentDistrict({x,y})<0&&!overWater(x,y))walkStep(e,x-e.x,y-e.y)
    }
    if(e.elite&&!w.second&&[0,5,6].includes(i))e.warn={zones:aim(e),time:0,delay:.77,second:true}
    else{e.warn=null;e.next=now+1300;e.vuln=1}
  }
  function draw(e,outlineOnly=false){
    if(!e.warn)return
    for(const z of e.warn.zones)paint(z,e.warn.time/e.warn.delay,colors[e.family],tileUnit,outlineOnly)
  }
  function guide(){
    const rows=names.map(([a,b],i)=>{
      const seen=n=>(p.sightings||0)&(1<<(i*2+n))
      return '<article>'+spriteTag(sprite({family:i,elite:!!seen(1)}))+'<b>'+a+' · '+habitats[i]+'</b><small>'+elementName(elements[i])+' · '+materials[i]+' × '+(p.essence?.[i]||0)+'<br>'+(seen(0)||seen(1)?responses[i][0]+' Weak to '+elementName(affinity.table[elements[i]].weak)+' · Resists '+elementName(elements[i])+'.':'Look for tracks outside the settlement or entrance.')+'<br>Rare · '+(seen(1)?b+'<br>'+responses[i][1]:'Unknown')+'</small></article>'
    }).join('')
    show('Field guide','<button onclick="heirlooms.open()">Artificer</button><button onclick="resume()">Done</button><div class="journey">'+rows+'</div>')
  }
  return {spawn,sprite,tick,draw,colors,elements,materials,habitats,guide,advice}
})()
