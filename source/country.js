// The survey grid is shared by the ground, elevation, collision and the atlas.
// The outlines below are in hundreds of world units, ordered from back to
// front. Cuts open valleys across the contours, even away from a main road.
const country=(()=>{
  const U=96,N=WORLD_W/U,H=WORLD_H/U,P=U/tileUnit
  const wood=1,ridge=2,water=3
  const grid=new Uint8Array(N*H),stairs=new Set(),heights=new Set(),bays=new Set()
  const {floor,ceil,round,min,max,abs}=Math
  const index=(x,y)=>floor(x/U)+N*floor(y/U)
  const at=(x,y)=>x<0||y<0||x>=WORLD_W||y>=WORLD_H?0:grid[index(x,y)]
  const outlines=[
    // Amber forest surrounds a chain of broken glades and an upland lake.
    [wood, 0,8, 66,9, 88,28, 88,60, 71,76, 56,69, 37,85, 18,78, 0,81],
    [0, 9,40, 23,34, 34,34, 34,46, 38,50, 50,44, 58,51, 42,59, 27,53, 26,41, 19,40, 12,46],
    [0, 59,27, 62,22, 73,22, 72,27],
    [0, 63,36, 71,23, 75,24, 68,37, 77,49, 73,61, 65,63, 65,57, 71,55, 72,49],
    [ridge, 0,0, 92,0, 84,18, 56,24, 35,21, 21,33, 12,30, 9,48, 0,52],
    [ridge, 20,55, 33,55, 41,64, 55,65, 50,72, 27,74, 17,67],
    [water, 31,21, 48,21, 53,29, 44,32, 42,41, 34,41, 35,32, 28,29],
    // The north wall runs past the ice fields into the black headlands.
    [ridge, 87,0, 288,0, 288,78, 275,76, 269,58, 252,50, 238,57, 211,56, 207,37, 192,39, 180,56, 155,48, 144,40, 133,53, 99,51, 105,33, 92,25],
    [0, 107,17, 128,10, 150,10, 148,16, 136,17, 136,25, 120,25],
    [0, 171,28, 177,12, 184,8, 180,26, 190,31, 187,37, 176,34],
    [0, 235,8, 268,9, 274,28, 267,37, 264,21, 256,15, 245,15, 243,30, 235,28],
    [wood, 103,38, 117,41, 135,36, 137,48, 121,54, 117,65, 104,62],
    [wood, 140,23, 151,19, 156,32, 151,42, 137,39],
    [wood, 205,29, 231,22, 241,35, 234,45, 248,52, 236,61, 219,51, 213,37],
    [water, 193,0, 201,0, 205,16, 200,21, 204,28, 197,32, 191,27, 194,22, 186,18],
    // High western bank, the cut through Briar Wood, then the mill country.
    [ridge, 0,87, 19,88, 32,96, 31,110, 21,120, 7,116, 0,131],
    [wood, 22,94, 36,96, 43,102, 44,119, 30,129, 17,119, 23,111, 30,109, 32,101],
    [wood, 45,72, 57,68, 74,74, 87,62, 96,47, 108,53, 107,75, 91,90, 86,110, 73,120, 61,116, 59,102, 45,103],
    [ridge, 52,77, 64,76, 70,82, 80,83, 77,92, 71,93, 68,101, 55,103, 53,94, 59,90, 58,83, 51,83],
    [0, 43,89, 54,88, 54,85, 66,85, 67,90, 57,93, 55,97, 49,97],
    [0, 65,105, 72,98, 80,95, 75,102, 71,109, 74,114, 68,116],
    [ridge, 88,77, 98,63, 112,67, 112,74, 96,81, 94,92, 85,94],
    [wood, 83,103, 103,91, 118,94, 121,109, 105,114, 100,121, 90,116],
    [ridge, 120,47, 152,45, 169,50, 162,60, 145,58, 135,69, 126,71],
    [wood, 135,56, 161,55, 166,69, 159,79, 151,79, 154,69, 141,67, 130,80, 126,76],
    [ridge, 130,86, 151,87, 161,94, 165,102, 154,109, 135,102, 125,108, 121,99],
    // Rosehaven basin, lilies and a forest of islands below the citadel.
    [water, 158,48, 175,46, 184,53, 182,63, 194,68, 194,78, 187,79, 183,71, 173,71, 171,64, 157,64],
    [wood, 156,74, 170,66, 184,74, 183,90, 176,95, 179,104, 164,102, 170,86, 164,80, 158,87],
    [ridge, 185,42, 199,44, 208,56, 220,54, 225,68, 208,74, 199,85, 192,85, 198,65, 185,60],
    [wood, 204,76, 219,64, 239,72, 241,90, 224,99, 213,110, 193,106, 192,97, 208,91],
    [0, 191,95, 214,86, 215,79, 220,81, 218,92, 197,101],
    [ridge, 232,58, 251,54, 266,64, 259,81, 260,90, 277,82, 288,86, 288,120, 271,118, 259,102, 246,105, 242,87],
    [wood, 253,38, 272,42, 277,63, 269,76, 256,69, 259,56, 246,54],
    // South coast. Two deep inlets, a ring of bluffs and wooded promontories.
    [water, 0,122, 10,130, 9,143, 15,153, 28,159, 28,171, 39,178, 38,192, 0,192],
    [wood, 9,126, 27,126, 39,137, 37,145, 23,149, 28,157, 20,156, 9,145],
    [ridge, 43,115, 55,117, 64,126, 67,135, 57,139, 50,127, 42,127],
    [wood, 46,138, 61,131, 76,141, 76,154, 59,156, 55,146, 44,149],
    [water, 46,192, 45,174, 50,167, 60,169, 66,181, 72,184, 74,192],
    [ridge, 69,118, 87,122, 94,129, 101,129, 102,139, 89,145, 77,139, 73,131],
    [wood, 70,162, 79,151, 100,152, 119,161, 113,180, 87,192, 78,182],
    [wood, 98,119, 117,109, 143,107, 160,112, 170,123, 162,134, 150,136, 153,145, 146,163, 126,168, 120,151, 125,138, 106,139],
    [0, 119,138, 138,135, 141,128, 145,128, 145,140, 137,145, 136,153, 129,153, 131,143, 120,144],
    [ridge, 108,165, 129,158, 152,162, 162,156, 173,168, 155,181, 141,177, 131,186, 115,177],
    [ridge, 157,123, 170,117, 188,120, 199,133, 180,132, 169,139, 161,137],
    [water, 178,144, 190,134, 204,137, 215,144, 211,155, 202,162, 194,158, 184,158],
    [water, 166,192, 173,180, 185,180, 193,171, 211,169, 218,177, 232,182, 239,192],
    [wood, 199,116, 217,109, 237,113, 245,119, 239,130, 230,129, 222,135, 210,128, 198,127],
    [ridge, 220,137, 234,123, 251,125, 265,138, 258,148, 242,145, 236,138, 221,147],
    [0, 270,96, 281,96, 281,116, 277,116, 277,101, 270,101],
    [0, 69,85, 76,85, 76,92, 73,92, 73,101, 69,101],
    [water, 288,114, 276,117, 268,127, 277,134, 281,146, 273,160, 257,164, 245,181, 232,185, 230,192, 288,192]
  ]
  function survey(){
    for(const [kind,...pts] of outlines){
      for(let j=0;j<H;j++){
        const y=(j+.5)*U/100,cuts=[]
        for(let i=0,k=pts.length-2;i<pts.length;k=i,i+=2){
          const a=pts[i+1],b=pts[k+1]
          if((a>y)!==(b>y))cuts.push(pts[i]+(y-a)*(pts[k]-pts[i])/(b-a))
        }
        cuts.sort((a,b)=>a-b)
        for(let c=0;c<cuts.length;c+=2){
          const edge=i=>clamp(round(cuts[i]*100/U+Math.sin(j*.29)+.6*Math.sin(j*.67)),0,N)
          grid.fill(kind,j*N+edge(c),j*N+edge(c+1))
        }
      }
    }
  }
  const dirs=[-1,1,-N,N]
  function component(k,seen){
    const list=[k]
    seen[k]=1
    for(const i of list)for(const d of dirs){
      const n=i+d
      if(!seen[n]&&grid[n]===grid[k]){seen[n]=1;list.push(n)}
    }
    return list
  }
  function build(clear,reserve){
    survey()
    // Retain space for roads, bridges, landmarks, quest targets and their
    // approaches. Marine cells alone may reach the outside coastline.
    for(let k=0;k<grid.length;k++){
      if(!grid[k])continue
      const x=(k%N+.5)*U,y=(floor(k/N)+.5)*U
      if(grid[k]===water&&shore(x,y)<95)continue
      // Let rivers empty into the bay without an intervening strip of sand.
      const marine=grid[k]===water
      if(!clear(x,y,marine?105:78,marine))grid[k]=0
    }
    // A sheltered river mouth may join a bay. Leave bridge approaches,
    // camps and roads intact while removing offshore pinholes.
    for(let k=0;k<grid.length;k++){
      const x=(k%N+.5)*U,y=(floor(k/N)+.5)*U
      if(!grid[k]&&shore(x,y)<140&&dirs.filter(d=>grid[k+d]===water).length>=3&&
        distanceTo(roads,x,y)>250)grid[k]=water
    }
    // Remove slivers where protected areas slice through a contour.
    for(let k=0;k<grid.length;k++){
      if(!grid[k])continue
      const a=grid[k]
      if(![1,-1].some(i=>[-N,N].some(j=>grid[k+i]===a&&grid[k+j]===a&&grid[k+i+j]===a)))grid[k]=0
    }
    const seen=new Uint8Array(grid.length)
    const existing=townBlocks.slice()
    function safe(i){
      const x=(i%N+.5)*U,y=(floor(i/N)+1)*U
      return !existing.some(o=>o.x0<x+44&&o.x1>x-44&&o.y0<y+105&&o.y1>y-80)
    }
    for(let k=0;k<grid.length;k++){
      if(seen[k]||!grid[k])continue
      const list=component(k,seen)
      if(list.length<9){for(const i of list)grid[i]=0;continue}
      if(grid[k]!==ridge)continue
      // Broad south-facing runs have stairs. Keep the top and bottom
      // landings away from side walls and neighboring groves.
      const candidates=list.filter(i=>grid[i+N]===0&&grid[i-N]===ridge&&
        safe(i)&&
        grid[i-1]===ridge&&grid[i+1]===ridge&&!grid[i+N-1]&&!grid[i+N+1])
      if(!candidates.length){for(const i of list)grid[i]=0;continue}
      candidates.sort((a,b)=>groundHash(a,7,54)-groundHash(b,7,54))
      const gates=[]
      for(const i of candidates){
        if(gates.some(n=>abs(i%N-n%N)+abs(floor(i/N)-floor(n/N))<10))continue
        gates.push(i);stairs.add(i)
      }
    }
    openGlades()
    for(let j=0;j<H;j++)for(let i=0;i<N;){
      const k=j*N+i,kind=grid[k]
      if(!kind){i++;continue}
      let end=i+1
      while(end<N&&grid[j*N+end]===kind)end++
      const x=i*U,y=j*U,r=end*U
      reserve((x+r)/2,y+U/2,(r-x)/2+14,U/2+14)
      if(kind===wood){
        block(x-1,y-1,r+1,y+U+1,'wood')
        for(let n=i;n<end;n++){
          const a=n*U+48,b=y+U-12,z=region(a,b)
          const h=groundHash(n,j,175)
          const sprite=(woods[z]||woods[7])[0]
          prop(sprite,a+(h%17)-8,b-(h>>6&15),154+(h>>10&31),0,!!(h&128))
        }
      }else{
        const chunks=kind===ridge?heights:bays
        for(let a=floor((x-96)/CHUNK);a<=floor((r+96)/CHUNK);a++)
          for(let b=floor((y-96)/CHUNK);b<=floor((y+U+96)/CHUNK);b++)chunks.add(chunkKey(a,b))
        if(kind===ridge){
          block(x-1,y-1,x+13,y+U+1,'face')
          block(r-13,y-1,r+1,y+U+1,'face')
          for(const d of [-N,N])for(let n=i;n<end;){
            const exposed=t=>grid[j*N+t+d]!==ridge&&(d<0||!stairs.has(j*N+t))
            if(!exposed(n)){n++;continue}
            let m=n+1
            while(m<end&&exposed(m))m++
            if(d<0)block(n*U-1,y-1,m*U+1,y+13,'face')
            else block(n*U-1,y+U-59,m*U+1,y+U+1,'drop')
            n=m
          }
        }
      }
      i=end
    }
    // Place crags and small copses on wide summits, leaving the margins
    // and the stair axes clear. Their footprints use the same collision as
    // other trees and boulders, even in the high snowfields.
    for(let k=0;k<grid.length;k++){
      if(grid[k]!==ridge)continue
      const i=k%N,j=floor(k/N)
      if(i%4!==1||j%4!==1)continue
      const h=groundHash(i,j,565),x=(i+.5)*U,y=(j+.5)*U
      const z=region(x,y),ice=z===3,dark=z===6
      if(![-N*2,-N,0,N,N*2].every(d=>[-2,-1,0,1,2].every(n=>grid[k+n+d]===ridge&&!stairs.has(k+n+d))))continue
      if((ice||dark)&&h%3){
        const s=prop(ice?'peak':'obsidian',x,y,ice?250:187,0,!!(h&8))
        relief.solid(s)
        for(const sign of [-1,1]){
          const o=prop(ice?'fir':'haunted',x+sign*96,y+32+h%31,144,0,sign>0)
          relief.solid(o)
        }
      }else{
        for(const [a,b] of [[-61,0],[32,-32],[74,52]]){
          const sprite=h%3===1?'rocks':(woods[z]||woods[7])[0]
          relief.solid(prop(sprite,x+a,y+b,sprite==='rocks'?62:146,0,a>0))
        }
      }
    }
    for(const k of stairs)reserve((k%N+.5)*U,(floor(k/N)+1)*U,52,82)
  }
  function block(x0,y0,x1,y1,kind){
    townBlocks.push({x0,y0,x1,y1,terrain:true,kind,lip:kind==='drop',country:true})
  }
  function openGlades(){
    // Flood the lower ground from the coast and cut through trees to enclosed glades.
    const seen=new Uint8Array(grid.length),q=[0]
    seen[0]=1
    function flood(){
      for(const k of q)for(const d of dirs){
        const n=k+d
        if(n<0||n>=grid.length||seen[n]||grid[n]===wood||grid[n]===ridge)continue
        q.push(n);seen[n]=1
      }
      q.length=0
    }
    flood()
    for(let k=0;k<grid.length;k++){
      if(seen[k]||grid[k]===wood||grid[k]===ridge)continue
      let best=Infinity,dir=0
      for(const d of dirs){
        let n=k
        while(n>=0&&n<grid.length&&!seen[n]&&grid[n]!==ridge)n+=d
        if(seen[n]&&(n-k)/d<best){best=(n-k)/d;dir=d}
      }
      if(!dir)continue
      for(let n=k;!seen[n];n+=dir){
        if(grid[n]===wood)grid[n]=0
        q.push(n);seen[n]=1
      }
      flood()
    }
  }
  // A gentle rise at the back and a short, steep drop at the front. The
  // gradient on the rise stays below one so projected taps are reversible.
  function lift(x,y){
    if(at(x,y)!==ridge)return 0
    const k=index(x,y),u=x%U,v=y%U
    let w=1
    if(grid[k-1]!==ridge)w=min(w,u/27)
    if(grid[k+1]!==ridge)w=min(w,(U-u)/27)
    if(grid[k-N]!==ridge)w=min(w,v/76)
    if(grid[k+N]!==ridge)w=min(w,(U-v)/57)
    // Also taper the inner corners of L-shaped shelves.
    for(const d of [-1,1]){
      const side=(d<0?u:U-u)/27
      if(grid[k+d-N]!==ridge)w=min(w,side+v/76)
      if(grid[k+d+N]!==ridge)w=min(w,side+(U-v)/57)
    }
    return 48*w
  }
  function depth(x,y){
    if(x<0||y<0||x>=WORLD_W||y>=WORLD_H)return Infinity
    const k=index(x,y),wet=grid[k]===water
    const u=x%U,v=y%U
    let d=wet?U:Infinity
    for(const dir of dirs)if((grid[k+dir]===water)!==wet)
      d=min(d,dir===1?U-u:dir===-1?u:dir===N?U-v:v)
    // Cut the convex beach corners, fill the concave ones.
    for(const i of [-1,1])for(const j of [-N,N]){
      const a=i<0?u:U-u,b=j<0?v:U-v
      if(a+b>80)continue
      const sides=(grid[k+i]===water)+(grid[k+j]===water)
      if(sides===(wet?0:2))d=min(d,(a+b-28)*.707)
      else if(sides===(wet?2:0)&&(grid[k+i+j]===water)!==wet)d=min(d,(a+b+28)*.707)
    }
    return wet?-d:d
  }
  function paint(box,x0,y0,size){
    for(let j=max(0,floor(y0/P)-1);j<min(H,ceil((y0+size)/P)+1);j++)
      for(let i=max(0,floor(x0/P)-1);i<min(N,ceil((x0+size)/P)+1);i++){
        const k=j*N+i,x=i*P,y=j*P
        if(grid[k]!==wood)continue
        const zone=region(x*tileUnit+48,y*tileUnit+48),z=zone<0?7:zone
        const grass=regionColors[z]
        box(x,y+4,P,P-4,grass[3]+'93')
        if(grid[k-N]===wood)box(x,y,P,4,grass[3]+'93')
      }
  }
  // At native resolution the last 30 pixels of a plateau become the
  // exposed rock face. Trace the rim in projected pixels so the rear trim
  // doesn't get crushed by the slope or leave cracks at a turn.
  function contour(X,v0,size,put){
    const i=floor(X/P)
    if(i<0||i>=N)return
    const u=X-i*P,side=u<P/2?-1:1,r=min(u,P-1-u)
    const top=k=>grid[k]===ridge&&grid[k+N]===ridge
    for(let j=max(0,floor((v0-42)/P)-1);j<=min(H-2,floor((v0+size+12)/P));j++){
      const k=j*N+i
      if(!top(k))continue
      const north=!top(k-N),south=!top(k+N),edge=!top(k+side)
      // A missing diagonal leaves an inside bend in a solid tile. Carry
      // the seven bands around the corner even with no exposed sides.
      const sideRim=edge&&r<7,inside=!edge&&r<7
      const rearTurn=inside&&!north&&!top(k+side-N)
      const frontTurn=inside&&!south&&!top(k+side+N)
      const rim=north||sideRim||rearTurn||frontTurn
      if(!south&&!rim)continue
      const zone=region(i*U+48,(j+1)*U),z=zone<0?7:zone
      const [ink,dim,base,mid,light]=relief.stone[z],grass=regionColors[z]
      const y=j*P,cut=edge?max(0,6-r):0
      const row=y+P,lip=row-2-cut
      const start=north?y+cut:y
      const end=south?lip:row
      const bank=[ink,dim,base,mid,grass[3],grass[1],grass[2]]
      if(rim){
        for(let v=start;v<end;v++){
          const h=north?v-y:99
          const w=edge?r:99
          let d=min(w,h,edge&&north?floor((r+v-y-6)*.71):99)
          // Measure from the shared vertex to the pixel centre. Using the
          // projected grid here keeps clipped chunks and mirrored turns equal.
          if(rearTurn&&v<y+7)d=floor(Math.hypot(r+.5,v-y+.5))
          if(frontTurn&&v>=row-7)d=floor(Math.hypot(r+.5,row-v-.5))
          if(d>=7)continue
          let c=bank[d]
          if(d===2&&(v+X)%9<2)c=light
          if(d===3&&w<6&&v%7===0)c=base
          if(d===6&&groundHash(X,v,53)%5===0)c=grass[0]
          put(v,c)
        }
      }
      if(!south)continue
      const stair=stairs.has(k+N),offset=u-14.5
      const foot=row+P-cut
      if(stair&&abs(offset)<13){
        relief.rock(X,lip,foot,put,z,true,offset*tileUnit*1.38)
      }else{
        relief.rock(X,lip,foot,put,z,false,0)
        if(edge&&r<6){
          for(let v=lip-4;v<foot;v++){
            if(v<lip+1)put(v,r<2?ink:r<4?grass[3]:grass[1])
            else if(r<2)put(v,ink)
            else if(r<4)put(v,(v-lip)%9===2?mid:dim)
          }
        }
      }
    }
  }
  const palette=[
    ['#66b861','#23624c','#379153','#79c758'],['#bdd962','#4c833c','#81af40','#cae95a'],
    ['#dcc050','#914335','#dc692f','#ffb53c'],['#d9eff2','#446383','#69a6ae','#f5ffef'],
    ['#f1d37a','#78623b','#99a94a','#d2dc65'],['#90d272','#914258','#df7080','#ffbd97'],
    ['#84699e','#372e59','#634780','#ac81ba'],['#8bd05c','#246047','#429747','#8bda58']
  ]
  function atlas(g){
    // One pixel in this survey is 32 world units. Draw a second contour for
    // the high slopes and individual crowns along the forest edge.
    const map=document.createElement('canvas')
    map.width=N*3;map.height=H*3
    const a=map.getContext('2d')
    function dot(x,y,w,h,c){a.fillStyle=c;a.fillRect(x,y,w,h)}
    const zone=(x,y)=>{const z=region(x,y);return z<0?7:z}
    for(let y=0;y<map.height;y++)for(let x=0;x<map.width;x++){
      const u=x*32+16,v=y*32+16
      const z=zone(u,v),c=palette[z],bank=min(shore(u,v),depth(u,v))
      const r=groundHash(x,y,91),h=Math.sin(x*.08+Math.sin(y*.14))+Math.cos(y*.1-x*.09)
      let ink=c[0]
      if(bank<105)ink=bank<-215?'#2377b0':bank<-90?'#299aca':bank<-32?'#57d1db':bank<0?'#c6fff0':bank<56?'#ffdc8b':'#a87842'
      dot(x,y,1,1,ink)
      if(bank<0&&r%115===0)dot(x,y,2,1,'#8ce6ed')
      if(bank>105&&at(u,v)!==ridge){
        if(h>.78)dot(x,y,1,1,'#fcf78532')
        if(h<-.9||r%23===0)dot(x,y,1,1,'#175f472b')
      }
    }
    for(let j=0;j<H;j++)for(let i=0;i<N;i++){
      const k=j*N+i,x=i*3,y=j*3,z=zone(i*U+48,j*U+48),c=palette[z]
      const h=groundHash(i,j,13)
      if(grid[k]===ridge){
        const [ink,dim,base,mid,light]=relief.stone[z]
        const top=z===3?'#acd2eb':z===6?'#886795':z===4?'#eeba69':z===2?'#dba557':'#91b74b'
        dot(x,y-2,3,3,top)
        if(grid[k-N]!==ridge){dot(x,y-2,3,1,dim);dot(x,y-1,3,1,light)}
        if(grid[k-1]!==ridge)dot(x,y-2,1,3,dim)
        if(grid[k+1]!==ridge)dot(x+2,y-2,1,3,dim)
        if(grid[k+N]!==ridge){
          dot(x,y,3,4,ink);dot(x,y,3,3,dim);dot(x,y,3,2,base);dot(x,y,3,1,light)
          if(stairs.has(k))for(let t=0;t<5;t++)dot(x,y-1+t,3,1,t%2?mid:'#ffe798')
        }else if(h%7===0){
          dot(x,y,3,1,mid);dot(x+1,y-1,1,1,light)
        }
      }
      if(grid[k]===wood){
        const v=y-(h%3),u=x+(j%2)
        dot(x,y,3,3,c[1]);dot(u,v,3,4,c[1]);dot(u-1,v+1,5,2,c[1])
        dot(u,v,3,2,c[2]);dot(u+1,v-1,1,2,c[2])
        if(h%4)dot(u,v,2,1,c[3])
      }
    }
    // The mountain belt is a series of strata; show its exposed scarps.
    for(let j=2;j<H-2;j++)for(let i=2;i<N-2;i++){
      const k=i+j*N
      if(grid[k]!==ridge||grid[k-N]!==ridge||grid[k+N]!==ridge)continue
      const z=zone(i*U,j*U)
      if(j>53&&z!==4)continue
      const [ink,dim,base,mid,light]=relief.stone[z],x=i*3,y=j*3
      const line=(j+round(1.45*Math.sin(i*.28)+Math.sin(i*.14)))%7
      if(line===0){dot(x,y-1,3,4,dim);dot(x,y-1,3,2,mid);dot(x,y-1,3,1,light)}
      if(line===4&&groundHash(i,j,17)%6===0){
        for(let n=0;n<5;n++){
          dot(x-n,y+n-4,n*2+1,1,ink)
          if(n)dot(x-n+1,y+n-4,n*2-1,1,n<3?light:base)
          if(n>1)dot(x+1,y+n-4,n-1,1,dim)
        }
      }
    }
    g.drawImage(map,0,0,WORLD_W,WORLD_H)
  }
  function landing(x,y){
    const k=index(x,y)
    return stairs.has(k)||stairs.has(k-N)||stairs.has(k-N-1)||stairs.has(k-N+1)
  }
  return {landing,build,atlas,paint,contour,grid,stairs,heights,bays,lift,depth,at,U,N,
    tier:(x,y)=>at(x,y)===ridge?1:0}
})()
