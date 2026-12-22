process.chdir(__dirname);
const fs=require('fs'),vm=require('vm'),{createCanvas,Image,Path2D}=require('@napi-rs/canvas');
const noop=()=>{},cls={add:noop,remove:noop,toggle:noop,contains:()=>false};
function node(){const o={style:{setProperty:noop},classList:cls,hidden:false,scrollTop:0,attributes:{},setAttribute(k,v){this.attributes[k]=v},getAttribute(k){return this.attributes[k]},appendChild:noop,replaceChildren:noop,addEventListener:noop,removeEventListener:noop,querySelector:()=>node(),querySelectorAll:()=>[node(),node(),node(),node()],getBoundingClientRect:()=>({left:0,top:0,width:800,height:550})};Object.defineProperties(o,{firstElementChild:{get:()=>node()},parentElement:{get:()=>node()}});return o}
const nodes={},surface=createCanvas(800,550);
const document={getElementById:id=>nodes[id]??=(id==='hearts'?createCanvas(600,20):node()),querySelector:sel=>sel==='#world'?surface:node(),createElement:tag=>tag==='canvas'?createCanvas(1,1):node(),addEventListener:noop,fonts:{load:()=>Promise.resolve([])}};
const context=vm.createContext({console,document,Image,Path2D,innerWidth:1000,innerHeight:680,devicePixelRatio:1,matchMedia:()=>({matches:false,addEventListener:noop}),performance:{now:()=>1000},requestAnimationFrame:noop,setInterval:noop,setTimeout:noop,clearTimeout:noop,localStorage:{getItem:()=>null,setItem:noop},window:{},navigator:{maxTouchPoints:0}});
const run=s=>vm.runInContext(s,context);
const html=fs.readFileSync('../Dawnvale.html','utf8').replace('return {initBag,inventory','window.testRecipes=recipes; return {initBag,inventory').replace('boot().catch(e=>{titleControls.textContent=\'Loading failed. Please refresh.\';console.error(e)})','');
(async()=>{
for(const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))run(m[1]);
await run('boot()');
run('const testRecipes=window.testRecipes;');
console.log('BOOT',run('ready'));
if(process.argv[2]==='check'){run(fs.readFileSync('expansion-check.js','utf8'));return;}
if(process.argv[2]==='screens'){
 run('begin(0);resume();draw(1000)');fs.writeFileSync('field.png',surface.toBuffer('image/png'));
 run('Object.assign(p,gateStep(dungeons[0]));startRun(0);draw(1000)');fs.writeFileSync('sewer.png',surface.toBuffer('image/png'));
 run('leaveRun();p.q=4;p.l=60;Object.assign(p,gateStep(dungeons[19]));startRun(19);draw(1000)');fs.writeFileSync('demon.png',surface.toBuffer('image/png'));
 console.log(run('JSON.stringify({towns:towns.map(t=>[t[2],trailLevel(t[0],t[1])]),d:dungeons.map(d=>[d.name,d.level,d.total,d.chests])})'))
 return;
}
let test=fs.readFileSync('campaign.cjs','utf8').split('await page.evaluate((cls)=>{')[1].split('},Number(process.argv')[0];
if(process.env.ACTIVE==='1'){
 test=test.replace('update(t+=40,.04)',`if(delve&&living(delve.room).length&&overlay.hidden){
  const list=abilityList();
  for(const key of ['path2','path1','path0','technique','utility']){
    const a=list[key];if(!a?.open||t<(abilityReady[key]||0))continue;
    if(a.type==='heal'&&p.hp>stats()[1]*.65||a.type==='guard'&&p.hp>stats()[1]*.90||a.type==='dash')continue;
    if(a.type==='guard'||a.type==='heal'||chooseAbilityTargets(a).length){castAbility(key);break}
  }
 }
 update(t+=40,.04)`)
}
if(process.env.CONTRACTS==='1'){
 test=test.replace('if(!overlay.hidden)resume()',`if(!overlay.hidden)resume();
 ensureExpedition();for(let id=0;id<expeditionJobs.length;id++){const j=expeditionJobs[id];if(!p.expedition.jobs[id]&&p.visited.includes(expeditionTowns[j.region])&&p.l>=Math.max(1,j.level-5)){acceptExpedition(id);resume();p.expedition.tracking=-1}}`)
}
if(process.env.PATHIDX)test=test.replace('choosePath(0)','choosePath('+process.env.PATHIDX+')')
if(process.env.SEED)test=test.replace('seed=77','seed='+process.env.SEED)
run('(function(cls){'+test+'})('+Number(process.argv[2]||0)+')');
})().catch(e=>{console.error(e);process.exitCode=1})
