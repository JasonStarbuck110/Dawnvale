let testTime=10000;
performance.now=()=>testTime;
function check(ok,label){if(!ok)throw Error(label);console.log('PASS '+label)}
function fresh(cls=0){begin(cls);resume();testTime+=20000;ensureArsenal();ensureExpedition()}
fresh();
check(p.hotbar.length===5&&p.hotbar[0]==='dodge'&&p.hotbar[1]==='technique','five default slots')
hotbarPanel(0);check(panel.innerHTML.includes('Dodge')&&panel.innerHTML.includes('Health potion'),'assign panel lists available and locked skills')
assignAbility(0,'potion');check(p.hotbar[0]==='potion','assign potion')
assignAbility(1,'potion');check(p.hotbar[1]==='potion'&&p.hotbar[0]==='technique','assignment swaps and prevents duplicates')
assignAbility(2,null);check(p.barManual[2]&&p.hotbar[2]===null,'clear slot persists')
resume();p.hp=20;
window.onkeydown({key:'2',repeat:false,preventDefault(){}});check(p.hp>20&&p.pots===2,'number key activates assigned potion')
window.onkeyup({key:'2'})
check(!useHotSlot(1),'cooldown blocks repeated potion')
let legacy=JSON.parse(JSON.stringify(p));delete legacy.expedition;delete legacy.hotbar;delete legacy.barManual;delete legacy.forms;delete legacy.form;
start(legacy);check(p.hotbar.length===5&&p.expedition.ruins.length===0&&p.forms[0]===0,'older save migration')
let newer=JSON.parse(JSON.stringify(p));newer.hotbar=['potion','dodge',null,null,null];newer.barManual=[true,true,true,true,true];start(newer);
check(p.hotbar[0]==='potion'&&p.hotbar[1]==='dodge'&&p.hotbar[2]===null,'saved custom bar retained')
fresh();
Object.assign(p,gateStep(dungeons[0]));startRun(0);let o=delve.run;
keys.d=1;let before=o.x;useHotSlot(0);keys.d=0;
check(o.x>before&&dodgeUntil>testTime&&delve.shield>0,'dungeon dodge moves and grants brief immunity')
check(hurtAmount(1000)===0,'dodge blocks damage')
testTime+=700;
check(hurtAmount(1000)>0,'dodge immunity expires')
let foe=living(delve.room)[0];foe.x=o.x;foe.y=o.y-35;before=foe.h;useHotSlot(1);
check(foe.h<before,'hotbar skill actually damages dungeon target')
check(!useHotSlot(1),'damage spell cooldown blocks cast')
testTime+=8000;check(abilityReady.technique<testTime,'cooldown expires')
leaveRun();
fresh();p.l=5;p.bag.stock[0]=3;p.bag.stock[1]=3;p.gold=12;let power=stats()[0];equipWeaponForm(1);
check(p.form===1&&p.gold===0&&stats()[0]>power&&attackDelay()>delay[p.i],'weapon form crafts with cost and changes damage/speed')
for(let cls=0;cls<3;cls++)for(let path=0;path<3;path++){
 fresh(cls);p.l=60;p.sp=24;choosePath(path);learn(1);learn(2);learn(3);ensureArsenal();
 const list=abilityList();check(['path0','path1','path2'].every(k=>list[k].open),'all path actives unlock '+classes[cls]+' '+disciplines[cls][path][0])
 assignAbility(4,'path2');check(p.hotbar[4]==='path2','ultimate can be assigned '+cls+'/'+path)
 resume();
 Object.assign(p,gateStep(dungeons[0]));startRun(0);
 const f=living(delve.room)[0];f.x=delve.run.x;f.y=delve.run.y-25;const old=f.h;
 check(useHotSlot(4),'ultimate activates '+cls+'/'+path);
 check(f.h<old||guardUntil>testTime,'ultimate has effect '+cls+'/'+path);
 leaveRun();
}
fresh();p.l=5;
expeditionPanel();check(panel.innerHTML.includes('Briarbrook Watch'),'expedition board opens');
acceptExpedition(0);resume();check(p.expedition.tracking===0&&goal(),'hunt accepted with tracking');
const candidates=enemies.filter(e=>e.miniboss==null&&e.h>0&&expeditionRegion(e.X,e.Y)===0&&e.level>=1);
check(candidates.length>=6,'hunt has viable targets')
for(const e of candidates.slice(0,6)){e.h=0;fieldKill(e,testTime)}
check(contractReady(0),'hunt ready after field kills')
acceptExpedition(2);resume();
Object.assign(p,freePosition(at(ruins[10])));check(ruinAt()===10,'ward reachable')
ruinPanel(10);pressRuinRune(10,0);check(puzzleInput.length===0,'wrong rune resets');
const runeOrder=[10%3,(10+1)%3,(10+2)%3];runeOrder.forEach(n=>pressRuinRune(10,n));
check(p.expedition.ruins.includes(10)&&contractReady(2),'rune puzzle contract ready');
resume();acceptExpedition(3);resume();const boss=enemies.find(e=>e.miniboss===0);boss.h=0;fieldKill(boss,testTime);
check(contractReady(3)&&p.expedition.bosses.includes(0),'miniboss bounty ready');
const snapshot=JSON.parse(JSON.stringify(p));start(snapshot);
check(!enemies.some(e=>e.miniboss===0)&&contractReady(3),'defeated miniboss and bounty persist on reload');
Object.assign(p,{x:npcAt(0).x,y:npcAt(0).y+56});interact();resume();
check([0,2,3].every(id=>p.expedition.jobs[id].done),'Father pays all ready contracts');
check(ruins.every(r=>dist(at(r),freePosition(at(r)))<155),'all 24 wards have accessible interaction positions');
check(expeditionBosses.every(b=>!overWater(b.x,b.y)),'seven guardian spawn points on land');
for(const [w,h] of [[320,568],[390,844],[768,1024],[667,375],[844,390],[1366,768]]){
 innerWidth=w;innerHeight=h;resize();fresh();Object.assign(p,gateStep(dungeons[0]));startRun(0);draw(testTime);
 const v=delveView();check(v.w>320&&v.h>224,'dungeon canvas renders at '+w+'×'+h);leaveRun();
}
fresh();p.q=4;p.l=59;Object.assign(p,gateStep(dungeons[19]));startRun(19);check(!delve,'Demon Castle rejects level 59');
p.l=60;startRun(19);check(delve.run.rooms.flatMap(r=>r.foes).some(f=>f.level===65),'Demon Lord remains level 65');

leaveRun();fresh();p.pots=23;check(gainPotions(3)===1&&p.pots===24,'potion pickups obey carry limit');
p.hp=10;check(drink()&&p.pots===23,'direct potion drink works');
p.hp=10;check(!castAbility('potion')&&p.pots===23,'direct and hotbar potion share cooldown');
testTime+=2600;check(castAbility('potion')&&p.pots===22,'shared cooldown expires');
p.pots=31;check(gainPotions(4)===0&&p.pots===31,'old over-cap stock is preserved');
fresh(0);p.l=40;p.sp=24;choosePath(1);learn(1);learn(2);learn(3);resume();
check(p.hotbar.includes('path2')&&p.hotbar.includes('path1'),'new ultimate auto-fills uncustomized bar');
p.hp=20;check(castAbility('path1')&&p.hp>20,'Water mid path heals');
fresh(0);p.l=5;check(castAbility('utility')&&guardUntil>testTime,'class utility grants guard');
check(hurtAmount(200)<originalHurtAmount(200),'guard mitigates damage');
fresh();p.l=30;Object.assign(p,gateStep(dungeons[11]));startRun(11);
delve.run.current=delve.run.rooms.findIndex(r=>r.tag==='R');prepareRoom();delve.sleep=false;delve.clock=5;runFoes(.04,testTime);
check(delve.events.some(f=>f.type==='warning'&&f.r===19),'Clockwork keeper trap telegraphs');leaveRun();
fresh();const guardian=enemies.find(e=>e.miniboss===0);Object.assign(p,freePosition({x:guardian.x+180,y:guardian.y}));
testTime+=6000;update(testTime,.04);
check(guardian.warning&&guardian.warning.until>testTime,'guardian telegraphs a dodgeable impact');
for(const [region,town] of expeditionTowns.entries()){
 const job=expeditionJobs[region*4];const population=enemies.filter(e=>e.miniboss==null&&expeditionRegion(e.X,e.Y)===region&&e.level>=Math.max(1,job.level-5)).length;
 check(population>=job.target,'sufficient hunt targets in '+towns[town][2]);
}

// UI polish regressions: distinct pixel icons and preserved interaction markup.
const spriteImgs=[...classSpriteSpecs.flatMap(row=>row.map(spec=>arsenalSprite(spec[0],spec[1]))),...pathSpriteSpecs.flatMap(row=>row.map(spec=>arsenalSprite(spec[0],spec[1])))];
check(spriteImgs.length===33&&new Set(spriteImgs).size===33&&spriteImgs.every(i=>i.includes('data:image/png;base64,')),'33 active spell sprites are distinct native PNGs');
for(let cls=0;cls<3;cls++)for(let path=0;path<3;path++){
  fresh(cls);p.l=60;p.sp=24;choosePath(path);learn(1);learn(2);learn(3);resume();
  const icons=['technique','utility','path0','path1','path2'].map(key=>abilityIcon(key));
  check(new Set(icons).size===5,'distinct active icons in '+classes[cls]+' '+disciplines[cls][path][0]);
}
fresh();barSignature='';renderHotbar();
check($('hotbar').innerHTML.includes('aria-keyshortcuts="1"')&&$('hotbar').innerHTML.includes('hot-edit')&&$('hotbar').innerHTML.includes('arsenal-icon'),'hotbar markup includes accessible slots and pixel edit icon');
hotbarPanel(0);
check(panel.innerHTML.includes('assign-grid')&&panel.innerHTML.includes('Slot 1')&&panel.innerHTML.includes('Clear slot')&&panel.innerHTML.includes('arsenal-icon'),'assignment panel retains slot editing with pixel art');
weaponStylePanel();check((panel.innerHTML.match(/weapon-row/g)||[]).length===3&&panel.innerHTML.includes('arsenal-icon'),'three pixel-art weapon cards');
expeditionPanel();check((panel.innerHTML.match(/expedition-region/g)||[]).length===7,'seven regional board cards');expeditionPanel(0);
check((panel.innerHTML.match(/role="progressbar"/g)||[]).length===4&&panel.innerHTML.includes('arsenal-icon'),'four pixel-art contracts with accessible progress');
resume();Object.assign(p,freePosition(at(ruins[10])));ruinPanel(10);
check((panel.innerHTML.match(/rune-step/g)||[]).length===3&&panel.innerHTML.includes('Sun rune')&&panel.innerHTML.includes('arsenal-icon'),'rune controls and three progress tiles rendered');
console.log('PASS all expansion and UI polish checks')
;
