const {chromium}=require('playwright-core')
;(async()=>{
const browser=await chromium.launch({channel:'chrome'})
try{
const page=await browser.newPage({viewport:{width:800,height:550}})
page.on('console',m=>console.log(m.text()))
page.on('pageerror',console.error)
await page.route('**/Dawnvale.html',route=>route.fulfill({contentType:'text/html',body:require('fs').readFileSync('Dawnvale.html','utf8').replace('return {initBag,inventory','window.testRecipes=recipes; return {initBag,inventory')}))
await page.goto(require('url').pathToFileURL(require('path').resolve('Dawnvale.html')).href)
await page.waitForFunction(()=>ready)
await page.evaluate((cls)=>{
let t=10000,seed=77
Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
performance.now=()=>t
begin(cls);resume()
draw=()=>{};save=()=>{}

function log(...a){console.log(Math.round(t/1000),p.q,p.l,p.gold,p.hp,p.pots,p.gear.join('/'),...a)}
function tick(){
 if(p.hp<=stats()[1]-potionHeal()&&p.pots)drink()
 update(t+=40,.04)
}
function level(){
 while(p.pts){p.s[p.pts===1?2:0]++;p.pts--}
 if(p.l>=2&&p.path<0)choosePath(0)
 for(let i of [3,2,0,1])while(canLearn(i))learn(i)
 if(!overlay.hidden)resume()
}
function walk(to){
 headFor(to)
 for(let i=0;i<6000&&target;i++){
 if(enemies.some(e=>e.h>0&&dist(e,p)<reach()))attack()
 tick()
 }
 if(dist(p,to)>100)throw Error('walk '+JSON.stringify([p.x,p.y,to.x,to.y,target?.path[0]]))
}
function story(until){
for(let n=0;p.q<until&&n<30;n++){
 let q=p.q,g=goal()
 walk(g)
 if(q===2&&g.h>0){for(let n=0;n<200&&g.h>0;n++){attack();tick()}}
 else {interact();resume()}
 level();log('story',p.k)
}
}
story(1)
for(let [idx,g] of frontier.entries()){
 let d=dungeons[g.id]
 if(idx===6)story(3)
 if(idx===12)story(4)
 do{
 walk(gateStep(d));startRun(d.id)
 if(!delve)throw Error('gate '+d.id)
 function go(to,action){
 let s=delve
 s.sleep=false;s.aim={path:s.nav.walkRoute(s.run,to),action}
 for(let n=0;n<300&&s===delve&&s.aim;n++)tick()
 if(s===delve&&s.aim)throw Error('stuck '+s.room.tag)
 }
 function visit(){
 let {room,run}=delve
 for(let n=0;living(room).length&&n<2000;n++){
 delve.sleep=false;delve.aim={foe:living(room).sort((a,b)=>dist(a,run)-dist(b,run))[0],path:[]}
 tick()
 if(!delve)throw Error('died '+d.id+' '+room.tag)
 }
 if(run.done)return
 if(living(room).length)throw Error('combat')
 level()
 if(['H','T'].includes(room.tag)){go(centerSpot,useRun);resume()}
 let queue=[[run.current,[]]],seen=new Set()
 for(let [id,path] of queue){
 if(seen.has(id))continue
 seen.add(id)
 let r=run.rooms[id]
 if(!r.seen){
 for(let dir of path)go(doorSpots[dir],()=>usePassage(dir))
 return visit()
 }
 for(let [dir,j] of Object.entries(r.exits))if(run.rooms[j].kind!=='boss'||run.keys>=d.sigils)queue.push([j,path.concat(dir)])
 }
 }
 visit()
 log(d.name,p.run.found,p.run.done)
 if(!p.run.done)throw Error('unfinished')
 leaveRun();level()
 for(let item of testRecipes().reverse()){
 if(item.min>p.l||!item.cost.every(([i,n])=>p.bag.stock[i]>=n))continue
 if(item.title!=='Health potion'&&!item.title.startsWith(['Travel','Silver','Sunsteel','Royal','Dawnsteel','Amber','Frost','Thorn','Star','Lunar','Eclipse','Phoenix','Dawnforged'][Math.floor(p.l/5)]+' '))continue
 do{
 for(let [i,n] of item.cost)p.bag.stock[i]-=n
 item.make()
 }while(item.title==='Health potion'&&item.cost.every(([i,n])=>p.bag.stock[i]>=n))
 }
 p.gear=p.bag.owned.map(arr=>Math.max(...arr.filter(i=>i*5<=p.l)))
 // Model shop trips between clears at the listed price.
 if(p.pots<10)while(p.gold>=8&&p.pots<16){p.gold-=8;p.pots++}
 if(p.visits[d.id]>35)throw Error('too many')
 }while(p.l<(dungeons[frontier[idx+1]?.id]?.level||0))
}
if(p.q!==5)throw Error('story')
},Number(process.argv[2]||2))
}finally{await browser.close()}
})()


