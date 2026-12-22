// Native 48px sprites. Armored, winged, antlered and many-eyed silhouettes
// share the hue of the gemstone above their entrances.
const keeperIcons=[]
function keeperArt(i){
  if(keeperIcons[i])return keeperIcons[i]
  const c=document.createElement('canvas');c.width=48;c.height=44
  const g=c.getContext('2d'),ink='#1b142e',gem=gems[i],gold='#ffcb63',light='#fffada'
  const [shadow,base,shine]=[
    ['#523267','#9252a3','#f090be'],['#692443','#be4437','#ff9151'],
    ['#363788','#3b85cb','#7bcbef'],['#5c3239','#ad5e33','#e39840'],
    ['#254b75','#2987a4','#64ccbc'],['#693064','#b35393','#ff98bb'],
    ['#38234d','#6340aa','#ae76ea'],['#194b48','#2b9464','#74c555']
  ][i]
  function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function pair(x,y,w,h,col){box(x,y,w,h,col);box(48-x-w,y,w,h,col)}
  function oval(x,y,w,h,col){
    for(let v=-h;v<=h;v++){
      const a=Math.round(Math.sqrt(1-v*v/(h*h))*w)
      box(x-a,y+v,a*2+1,1,col)
    }
  }
  function line(x,y,a,b,r,col){
    const n=Math.max(Math.abs(a-x),Math.abs(b-y))
    for(let j=0;j<=n;j++)pair(Math.round(x+(a-x)*j/n)-r,Math.round(y+(b-y)*j/n)-r,2*r+1,2*r+1,col)
  }
  if([0,5,7].includes(i)){
    for(const s of [-1,1])for(const lower of [true,false]){
      const x=23+s*(lower?11:14),y=lower?31:15
      oval(x,y,lower?8:10,lower?9:12,ink)
      oval(x,y,lower?6:8,lower?7:10,base)
      oval(x,y-2,lower?5:6,lower?5:7,gem)
      oval(x-s,y,4,5,shadow)
      oval(x,y-1,2,2,shine)
    }
    line(21,14,16,4,1,ink);pair(14,2,4,4,gold)
    if(i===5)for(let j=0;j<4;j++)pair(2+2*j,17+j*3,3,3,light)
    if(i===7)pair(6,12,4,14,shadow)
  }else if(i===1||i===4){
    for(let k=0;k<3;k++){
      line(15,28+k*3,4+k*4,32+k*4,2,ink)
      line(15,28+k*3,4+k*4,32+k*4,1,shine)
    }
    oval(23,24,17,14,ink);oval(23,23,15,12,base)
    for(let k=0;k<3;k++){pair(8+k*5,14-k*2,4,13,shadow);pair(9+k*5,13-k*2,3,9,gem)}
    if(i===4){pair(1,14,10,12,ink);pair(2,13,8,10,shine);pair(5,11,3,7,ink)}
    else {line(7,21,3,11,2,ink);line(7,21,3,11,1,gold)}
  }else if(i===2||i===3){
    for(let r=2;r>=0;r--){
      const col=[light,gem,ink][r]
      line(20,18,7,10,r,col);line(7,10,5,4,r,col)
      line(13,13,13,5,r,col);line(17,15,19,9,r,col)
    }
    pair(11,29,7,14,ink);pair(13,30,4,11,shine)
    line(16,25,8,19,3,ink);line(16,25,8,19,2,gem)
  }else{
    for(let j=0;j<4;j++){
      line(18,24,4+j*4,36+(j%2)*4,2,ink)
      line(18,24,4+j*4,36+(j%2)*4,1,base)
      pair(3+j*4,34+(j%2)*4,3,3,gem)
    }
    oval(23,19,18,16,ink);oval(23,19,16,14,base)
    pair(9,9,5,6,gem);pair(6,19,4,4,gold)
  }
  oval(23,29,10,11,ink);oval(23,28,8,10,shadow)
  for(let j=0;j<3;j++)box(18+j,31+j*3,11-2*j,2,j===1?gem:base)
  oval(23,22,11,10,ink);oval(23,21,10,8,base);oval(23,19,8,6,shine)
  oval(23,24,9,5,ink)
  if(i===6){oval(23,22,7,6,light);oval(23,22,5,5,gem);box(22,18,3,9,ink);box(24,19,2,2,light)}
  else {pair(17,22,4,5,gem);pair(17,22,3,2,light);pair(18,29,2,2,light)}
  for(let j=0;j<5;j++)box(19+j,13+j,10-j*2,1,gold)
  box(22,11,4,4,light);box(23,12,2,4,gem)
  if(i===7){oval(23,15,13,6,ink);oval(23,14,12,5,base);pair(14,12,5,3,gem)}
  return keeperIcons[i]=c
}
