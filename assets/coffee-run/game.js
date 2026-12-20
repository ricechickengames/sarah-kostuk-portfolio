/* COFFEE RUN — V7. Original offline three-lane arcade runner. */
const CONFIG = {
  startSpeed: .25, maxSpeed: .68, acceleration: .0049,
  jumpDuration: .72, caffeineDrain: 3.2,
  shotRefill: 27, beanPoints: 25, countdown: 3,
  laneResponse: 20, inputBuffer: .13
};
const C = {ink:'#352116', brown:'#633522', rust:'#b84d29', gold:'#e89c39', cream:'#f7dfad',paper:'#f9edcf', sage:'#68794a', light:'#f9edcf', tan:'#d7aa76', dark:'#40271e'};
const QUOTES = [
  "Your responsibilities finally caught up with you.", "The grind never stops. You did, though.",
  "All that caffeine for absolutely nothing.", "You have been promoted to customer.",
  "Somehow, this is Monday's fault.", "Failure builds character. Allegedly.", "Your coffee went cold. Tragic."
];
const OBSTACLES = {
  box:{action:'dodge',name:'a bean crate'}, spill:{action:'jump',name:'a coffee spill'},
  counter:{action:'dodge',name:'a café counter'}, stool:{action:'jump',name:'a café stool'},
  awning:{action:'dodge',name:'a closed café stand'}, stack:{action:'dodge',name:'a stack of cups'}
};
const PHASES = [
  {at:0,name:'LIGHT ROAST',gap:.37,types:['box','spill','counter'],double:0},
  {at:18,name:'MEDIUM ROAST',gap:.35,types:['box','spill','counter','stool','awning'],double:.24},
  {at:40,name:'DARK ROAST',gap:.32,types:Object.keys(OBSTACLES),double:.48},
  {at:70,name:'BURNT OUT',gap:.30,types:Object.keys(OBSTACLES),double:.70}
];
const $=id=>document.getElementById(id), canvas=$('game'), g=canvas.getContext('2d');
const W=540,H=680,horizon=183,ground=616,playerDepth=.88;
// Keep game-world coordinates unchanged; sharpen linework on high-density mobile screens.
const pixelRatio=typeof devicePixelRatio==='number'?Math.min(2,Math.max(1,devicePixelRatio)):1;
canvas.width=Math.round(W*pixelRatio);canvas.height=Math.round(H*pixelRatio);g.scale(pixelRatio,pixelRatio);
const systemReducedMotion=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const CHARACTERS={
  depresso:{name:'Depresso',cup:C.cream,sleeve:C.rust,lid:C.brown,shoes:C.sage,words:"I'M FINE.",accent:C.gold},
  matcha:{name:'Matcha Madness',cup:'#d8e1a5',sleeve:'#68794a',lid:'#3c522c',shoes:'#b84d29',words:'GO GREEN',accent:'#a3ba69'},
  cold:{name:'Cold Brew',cup:'#f4d3a0',sleeve:'#638b90',lid:'#614635',shoes:'#638b90',words:'CHILL.',accent:'#8fb6b4'},
  double:{name:'Double Shot',cup:'#efc58b',sleeve:'#b84d29',lid:'#352116',shoes:'#e89c39',words:'2 SHOTS',accent:'#d96a3b'},
  decaf:{name:'Decaf',cup:'#e2d5bb',sleeve:'#80728c',lid:'#574663',shoes:'#80728c',words:'NO RUSH',accent:'#bdabc9'},
  mocha:{name:'Mocha Mojo',cup:'#dca878',sleeve:'#613923',lid:'#49291d',shoes:'#b84d29',words:'MOCHA',accent:'#cf905d'},
  latte:{name:'Spresso Yourself',cup:'#ffe3cf',sleeve:'#b95371',lid:'#815449',shoes:'#b95371',words:'CREATE!',accent:'#e7a9ae'},
  chai:{name:'Chai Five',cup:'#ead2a5',sleeve:'#9e5d37',lid:'#ad7542',shoes:'#356e6c',words:'CHAI!',accent:'#d6aa63'},
  pumpkin:{name:'Pumpkin Spice',cup:'#f6a35c',sleeve:'#704e35',lid:'#ae5c30',shoes:'#65763f',words:'SPOOKY',accent:'#e6bb62'},
  berry:{name:'Berry Brew',cup:'#f2c5db',sleeve:'#a44479',lid:'#7f3968',shoes:'#6d3669',words:'BERRY',accent:'#e99cbf'},
  mint:{name:'Mint Condition',cup:'#bfe3c7',sleeve:'#397968',lid:'#396e56',shoes:'#397968',words:'FRESH',accent:'#75c5b0'},
  midnight:{name:'Midnight Roast',cup:'#77688e',sleeve:'#3e3456',lid:'#322439',shoes:'#dab353',words:'NIGHT',accent:'#9493c8'},
  gold:{name:'Golden Bean',cup:'#e8be52',sleeve:'#915a26',lid:'#825025',shoes:'#b98328',words:'GOLD',accent:'#fae49a'}
};
const FREE_RUNNERS=['depresso','matcha','cold','double'];
const SHOP={
 decaf:{name:'Decaf',price:25,kind:'runner'},mocha:{name:'Mocha Mojo',price:50,kind:'runner'},latte:{name:'Spresso Yourself',price:90,kind:'runner'},
 chai:{name:'Chai Five',price:35,kind:'runner'},pumpkin:{name:'Pumpkin Spice',price:65,kind:'runner'},berry:{name:'Berry Brew',price:110,kind:'runner'},mint:{name:'Mint Condition',price:150,kind:'runner'},midnight:{name:'Midnight Roast',price:220,kind:'runner'},gold:{name:'Golden Bean',price:350,kind:'runner'},
 cap:{name:'Barista Cap',price:15,kind:'accessory'},glasses:{name:'Cool Shades',price:30,kind:'accessory'},bow:{name:'Bow Tie',price:60,kind:'accessory'}
};
const WORLDS=[
 {id:'cafe',name:'Retro Café',sky:'#e8bc85',side:'#d7aa76',floor:['#d8b17c','#f3d6a1'],accent:'#b84d29',trim:'#68794a'},
 {id:'city',name:'Downtown',sky:'#e9c79c',side:'#c48e65',floor:['#a79e90','#c6bcb0'],accent:'#b84d29',trim:'#557f81',names:['traffic barrier','puddle','street sign','fire hydrant','scaffolding','cone stack']},
 {id:'office',name:'Office',sky:'#e0d9c2',side:'#a2b2a6',floor:['#9ca9a1','#c5cec4'],accent:'#557f81',trim:'#b84d29',names:['filing cabinet','coffee spill','low desk','office chair','shelf','paper stack']},
 {id:'campus',name:'University',sky:'#f0cfa2',side:'#a4aa79',floor:['#c6aa85','#ebd4ae'],accent:'#68794a',trim:'#b84d29',names:['backpack','puddle','library desk','bench','campus banner','stack of books']},
 {id:'roastery',name:'Roastery',sky:'#c9a084',side:'#a66c49',floor:['#b17750','#d9b083'],accent:'#9b4b2d',trim:'#d49d45',names:['coffee sack','loose beans','conveyor','small sack','low pipe','barrel stack']},
 {id:'drive',name:'Drive-Thru',sky:'#f4c398',side:'#caa894',floor:['#999089','#bcb0a3'],accent:'#b84d29',trim:'#e89c39',names:['order bag','drink spill','order gate','speed bump','clearance bar','takeout stack']}
];
const POWERUPS={shield:{name:'Shield',seconds:12,color:'#bfd6a0',label:'SHIELD'},magnet:{name:'Bean magnet',seconds:8,color:'#a7ced3',label:'MAGNET'},boost:{name:'Double score',seconds:10,color:'#f5c967',label:'2× SCORE'}};
let preferences={character:'depresso',sound:false,reduce:false,vibration:false,accessory:null,world:'cafe'};
let economy={spent:0,owned:[]};
let career={runs:0,seconds:0,longest:0,streak:0,recent:[]};
try{
  const saved=JSON.parse(localStorage.getItem('coffeeRun.preferences')||'{}');
  preferences={...preferences,...saved};
  const storedEconomy=JSON.parse(localStorage.getItem('coffeeRun.economy')||'{}');
  economy={spent:Math.max(0,Math.floor(Number(storedEconomy.spent)||0)),owned:Array.isArray(storedEconomy.owned)?[...new Set(storedEconomy.owned.filter(id=>Object.hasOwn(SHOP,id)))]:[]};
  if(!FREE_RUNNERS.includes(preferences.character)&&!economy.owned.includes(preferences.character))preferences.character='depresso';
  if(!Object.hasOwn(CHARACTERS,preferences.character))preferences.character='depresso';
  if(!economy.owned.includes(preferences.accessory)||SHOP[preferences.accessory]?.kind!=='accessory')preferences.accessory=null;
  if(!WORLDS.some(w=>w.id===preferences.world))preferences.world='cafe';
  career={...career,...JSON.parse(localStorage.getItem('coffeeRun.career')||'{}')};
  if(!Array.isArray(career.recent))career.recent=[];
}catch{}
const reducedMotion=()=>systemReducedMotion||preferences.reduce;
const vibrationSupported=typeof navigator!=='undefined'&&typeof navigator.vibrate==='function';
function storePreferences(){try{localStorage.setItem('coffeeRun.preferences',JSON.stringify(preferences))}catch{}}
function vibrate(ms){if(vibrationSupported&&preferences.vibration)try{navigator.vibrate(ms)}catch{}}

const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
let state='menu', previousState='run', mode='normal', objects=[], particles=[], floaters=[];
let lane=0,visualLane=0,score=0,beans=0,total=0,best=0,caffeine=65,elapsed=0,spawn=0,jump=0,last=0,travel=0,runPhase=0;
let sound=!!preferences.sound,audio,countdown=0,goFlash=0,level=0,streak=0,maxStreak=0,buffer=null,impact=0,tutorialStep=0,tutorialWait=0,touch=null;
let sceneFade=0,previousWorld=0;
let worldIndex=Math.max(0,WORLDS.findIndex(w=>w.id===preferences.world)),powers={shield:0,magnet:0,boost:0},nextPowerAt=8,powerOrder=0;
try {best=Number(localStorage.getItem('coffeeRun.best')||0);total=Number(localStorage.getItem('coffeeRun.beans')||0)}catch{}
function save(){try{localStorage.setItem('coffeeRun.best',best);localStorage.setItem('coffeeRun.beans',total)}catch{}}
const balance=()=>Math.max(0,total+progress.bonus-economy.spent);
const owned=id=>FREE_RUNNERS.includes(id)||economy.owned.includes(id);
/* V6 — persistent career goals, date-based missions, and XP. */
const DAILY_GROUPS=[
 [
  {id:'run2',name:'Morning Routine',description:'Finish 2 runs',metric:'runs',target:2,beans:6,xp:30},
  {id:'time35',name:'Coffee Break',description:'Run for a total of 35 seconds',metric:'seconds',target:35,beans:6,xp:30},
  {id:'points1200',name:'Daily Grind',description:'Earn 1,200 points across runs',metric:'score',target:1200,beans:6,xp:30}
 ],
 [
  {id:'beans15',name:'Bean Counter',description:'Collect 15 coffee beans',metric:'beans',target:15,beans:8,xp:35},
  {id:'score800',name:'Fresh Start',description:'Score 800 points in one run',metric:'best',target:800,beans:8,xp:35},
  {id:'streak5',name:'On a Roll',description:'Collect 5 consecutive beans in one run',metric:'streak',target:5,beans:8,xp:35}
 ],
 [
  {id:'powers2',name:'Extra Shot',description:'Collect 2 power-ups',metric:'powerups',target:2,beans:10,xp:45},
  {id:'clears4',name:'Smooth Operator',description:'Jump past 4 obstacles',metric:'clears',target:4,beans:10,xp:45},
  {id:'worlds2',name:'Coffee Tour',description:'Visit 2 different locations',metric:'worlds',target:2,beans:10,xp:45}
 ]
];
const ACHIEVEMENTS=[
 {id:'first',name:'First Sip',description:'Finish your first run',metric:'runs',target:1,beans:5,xp:25},
 {id:'regular',name:'The Regular',description:'Finish 10 runs',metric:'runs',target:10,beans:15,xp:60},
 {id:'collector',name:'Bean Collector',description:'Collect 50 lifetime beans',metric:'beans',target:50,beans:10,xp:45},
 {id:'stockroom',name:'Stock the Pantry',description:'Collect 250 lifetime beans',metric:'beans',target:250,beans:25,xp:100},
 {id:'thousand',name:'Four Digits',description:'Reach 1,000 points in one run',metric:'best',target:1000,beans:10,xp:40},
 {id:'highscore',name:'Absolute Grind',description:'Reach 3,000 points in one run',metric:'best',target:3000,beans:25,xp:100},
 {id:'survivor',name:'Still Brewing',description:'Survive 30 seconds in one run',metric:'longest',target:30,beans:10,xp:50},
 {id:'streak',name:'Perfect Pour',description:'Collect 10 consecutive beans in one run',metric:'streak',target:10,beans:10,xp:50},
 {id:'jump',name:'Jump Start',description:'Jump past 10 obstacles',metric:'jumps',target:10,beans:10,xp:50},
 {id:'slide',name:'Obstacle Expert',description:'Clear 10 obstacles',metric:'clears',target:10,beans:10,xp:50},
 {id:'power',name:'Fully Charged',description:'Collect 10 power-ups',metric:'powerups',target:10,beans:15,xp:65},
 {id:'shield',name:'Close Call',description:'Survive a collision using a shield',metric:'shields',target:1,beans:8,xp:30},
 {id:'traveler',name:'Café Hopping',description:'Visit all 6 locations',metric:'worlds',target:6,beans:15,xp:75},
 {id:'wardrobe',name:'Well Dressed',description:'Unlock 3 shop items',metric:'owned',target:3,beans:10,xp:50},
 {id:'barista',name:'Certified Barista',description:'Reach player level 5',metric:'level',target:5,beans:20,xp:100}
];
const dailyMetrics=()=>({runs:0,seconds:0,score:0,beans:0,best:0,streak:0,powerups:0,clears:0,worlds:[]});
const careerMetrics=()=>({jumps:0,slides:0,powerups:0,shields:0,worlds:[]});
const freshRunMetrics=()=>({jumps:0,slides:0,powerups:0,shields:0,worlds:[]});
function localDay(date=new Date()){
 return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0')
}
function newDaily(day=localDay()){return {day,metrics:dailyMetrics(),claimed:[]}}
let progress={xp:0,bonus:0,metrics:careerMetrics(),daily:newDaily(),claimed:[]};
try {
 const saved=JSON.parse(localStorage.getItem('coffeeRun.progression')||'{}');
 progress={xp:nonnegative(saved.xp),bonus:nonnegative(saved.bonus),metrics:{...careerMetrics(),...saved.metrics},
   daily:{...newDaily(),...saved.daily,metrics:{...dailyMetrics(),...saved.daily?.metrics}},
   claimed:Array.isArray(saved.claimed)?saved.claimed.filter(id=>ACHIEVEMENTS.some(a=>a.id===id)):[]};
 for(const k of ['jumps','slides','powerups','shields'])progress.metrics[k]=nonnegative(progress.metrics[k]);
 for(const k of ['runs','seconds','score','beans','best','streak','powerups','clears'])progress.daily.metrics[k]=nonnegative(progress.daily.metrics[k]);
 for(const holder of [progress.metrics,progress.daily.metrics])holder.worlds=Array.isArray(holder.worlds)?[...new Set(holder.worlds.filter(id=>WORLDS.some(w=>w.id===id)))]:[];
 if(!Array.isArray(progress.daily.claimed))progress.daily.claimed=[];
 if(!/^\d{4}-\d{2}-\d{2}$/.test(progress.daily.day))progress.daily=newDaily();
}catch{}
function nonnegative(value){const number=Number(value);return Number.isFinite(number)?Math.max(0,number):0}
function saveProgress(){try{localStorage.setItem('coffeeRun.progression',JSON.stringify(progress))}catch{}}
function ensureDaily(day=localDay()){
 // Use device-local calendar days; do not reissue a day when the clock moves backward.
 if(day>progress.daily.day){progress.daily=newDaily(day);saveProgress();return true}
 return false
}
function dailyDefinitions(day=progress.daily.day){
 const digits=day.replace(/-/g,'');let seed=0;for(const c of digits)seed=(seed*31+Number(c))>>>0;
 return DAILY_GROUPS.map((group,i)=>group[(Math.floor(seed/(i+1))+i)%group.length])
}
const levelThreshold=level=>100*(level-1)+25*(level-1)*(level-2);
function levelInfo(xp=progress.xp){
 // Invert the cumulative XP curve; each level needs 50 more XP than the previous.
 const level=Math.max(1,1+Math.floor((-75+Math.sqrt(5625+100*Math.max(0,xp)))/50));
 const floor=levelThreshold(level),next=levelThreshold(level+1);
 const rank=level>=15?'Roast Master':level>=10?'Cup Connoisseur':level>=5?'Barista':level>=3?'Apprentice':'Trainee';
 return {level,rank,earned:xp-floor,needed:next-floor}
}
function addXP(amount){
 const before=levelInfo().level;progress.xp+=Math.max(0,Math.floor(amount));const after=levelInfo().level;
 const bonus=(after-before)*5;progress.bonus+=bonus;return {levels:after-before,bonus}
}
function metricValue(goal,category){
 const m=category==='daily'?progress.daily.metrics:{
   runs:career.runs,beans:total,best,longest:career.longest,streak:career.streak,
   ...progress.metrics,clears:progress.metrics.jumps+progress.metrics.slides,owned:economy.owned.length,level:levelInfo().level
 };
 const value=m[goal.metric];return Array.isArray(value)?value.length:Math.floor(nonnegative(value))
}
function goalClaimed(goal,category){return (category==='daily'?progress.daily.claimed:progress.claimed).includes(goal.id)}
function readyCount(){
 return dailyDefinitions().filter(g=>!goalClaimed(g,'daily')&&metricValue(g,'daily')>=g.target).length+
 ACHIEVEMENTS.filter(g=>!goalClaimed(g,'achievement')&&metricValue(g,'achievement')>=g.target).length
}
function refreshProgressBadge(){
 ensureDaily();const info=levelInfo(),ready=readyCount();
 $('ticketTop').textContent='LEVEL '+info.level+' · '+info.rank.toUpperCase();$('asideLevel').textContent=info.level;
 $('goalBadge').textContent=ready;$('goalBadge').hidden=ready===0;
}
let goalCategory='daily',runMetrics=freshRunMetrics(),lastRunReward={xp:0,levels:0,bonus:0};
function visitWorld(id){if(!runMetrics.worlds.includes(id))runMetrics.worlds.push(id)}
function addWorlds(destination,source){for(const id of source)if(!destination.includes(id))destination.push(id)}
function recordProgress(final){
 ensureDaily();
 const d=progress.daily.metrics,m=progress.metrics;
 d.runs++;d.seconds+=elapsed;d.score+=final;d.beans+=beans;d.best=Math.max(d.best,final);d.streak=Math.max(d.streak,maxStreak);
 d.powerups+=runMetrics.powerups;d.clears+=runMetrics.jumps;
 for(const k of ['powerups','jumps','slides','shields'])m[k]+=runMetrics[k];
 addWorlds(d.worlds,runMetrics.worlds);addWorlds(m.worlds,runMetrics.worlds);
 const xp=Math.max(1,Math.floor(final/20)+beans*2+Math.floor(elapsed/5));
 const award=addXP(xp);lastRunReward={xp,...award};saveProgress();return lastRunReward
}
function claimGoal(category,id){
 ensureDaily();
 if(category!=='daily'&&category!=='achievement')return false;
 const definitions=category==='daily'?dailyDefinitions():ACHIEVEMENTS,goal=definitions.find(g=>g.id===id);
 if(!goal||goalClaimed(goal,category)||metricValue(goal,category)<goal.target){refreshGoals();return false}
 (category==='daily'?progress.daily.claimed:progress.claimed).push(id);
 progress.bonus+=goal.beans;const award=addXP(goal.xp);saveProgress();stats();refreshGoals();
 $('goalStatus').textContent='+'+(goal.beans+award.bonus)+' beans · +'+goal.xp+' XP'+(award.levels?' · LEVEL UP!':'');chime();return true
}
function renderGoals(list,definitions,category){
 list.replaceChildren();
 for(const goal of definitions){
  const value=Math.min(goal.target,metricValue(goal,category)),claimed=goalClaimed(goal,category),ready=value>=goal.target;
  const card=document.createElement('article');card.className='goal-card'+(claimed?' claimed':ready?' ready':'');
  const title=document.createElement('div');title.className='goal-title';
  const name=document.createElement('b');name.textContent=goal.name;
  const count=document.createElement('span');count.className='goal-count';count.textContent=value+' / '+goal.target;title.append(name,count);
  const description=document.createElement('p');description.className='goal-description';description.textContent=goal.description;
  const bar=document.createElement('progress');bar.max=goal.target;bar.value=value;bar.setAttribute('aria-label',goal.description);
  const action=document.createElement('div');action.className='goal-action';
  const reward=document.createElement('strong');reward.textContent='+'+goal.beans+' beans · '+goal.xp+' XP';
  const button=document.createElement('button');button.textContent=claimed?'Claimed':ready?'Claim':'In progress';button.disabled=claimed||!ready;
  button.setAttribute('aria-label',button.textContent+' '+goal.name);button.onclick=()=>claimGoal(category,goal.id);
  action.append(reward,button);card.append(title,description,bar,action);list.append(card)
 }
}
function refreshGoals(){
 ensureDaily();refreshProgressBadge();
 const info=levelInfo();$('playerLevel').textContent='Level '+info.level;$('playerRank').textContent=info.rank;
 $('xpBar').max=info.needed;$('xpBar').value=info.earned;$('xpText').textContent=info.earned.toLocaleString()+' / '+info.needed.toLocaleString()+' XP';$('totalXP').textContent=progress.xp.toLocaleString()+' lifetime XP';
 const daily=dailyDefinitions();
 $('dailySummary').textContent=daily.filter(g=>metricValue(g,'daily')>=g.target).length+' / '+daily.length+' complete';
 $('dailyReset').textContent='Resets at local midnight';
 $('achievementSummary').textContent=ACHIEVEMENTS.filter(g=>metricValue(g,'achievement')>=g.target).length+' / '+ACHIEVEMENTS.length+' unlocked';
 renderGoals($('dailyList'),daily,'daily');renderGoals($('achievementList'),ACHIEVEMENTS,'achievement');
}
function goalTab(category){
 goalCategory=category;$('dailyGoals').hidden=category!=='daily';$('achievementGoals').hidden=category!=='achievement';
 $('dailyTab').setAttribute('aria-pressed',category==='daily');$('achievementTab').setAttribute('aria-pressed',category==='achievement');
 $('goalStatus').textContent='';refreshGoals()
}
$('dailyTab').onclick=()=>goalTab('daily');$('achievementTab').onclick=()=>goalTab('achievement');

function stats(){$('best').textContent=best.toLocaleString();$('bank').textContent=total.toLocaleString();$('wallet').textContent=balance().toLocaleString();$('homeWallet').textContent=balance().toLocaleString();$('shopWallet').textContent=balance().toLocaleString();refreshProgressBadge()}
stats();
function tone(freq=440,duration=.09,delay=0){
  if(!sound)return;
  try{audio ||= new (window.AudioContext||window.webkitAudioContext)();audio.resume();
    const o=audio.createOscillator(),a=audio.createGain(),start=audio.currentTime+delay;
    o.type='triangle';o.frequency.value=freq;a.gain.setValueAtTime(.07,start);
    a.gain.exponentialRampToValueAtTime(.001,start+duration);o.connect(a).connect(audio.destination);o.start(start);o.stop(start+duration);
  }catch{}
}
function chime(){tone(660);tone(880,.12,.075);tone(1100,.13,.15)}
function syncSettings(){
  $('sound').textContent='Sound: '+(sound?'on':'off');$('sound').setAttribute('aria-pressed',sound);
  for(const [id,on] of [['settingSound',sound],['settingMotion',reducedMotion()],['settingVibration',preferences.vibration]]){
    $(id).textContent=on?'On':'Off';$(id).setAttribute('aria-checked',!!on);
  }
  $('settingMotion').disabled=systemReducedMotion;$('vibrationRow').hidden=!vibrationSupported;
}
function toggleSound(){sound=!sound;preferences.sound=sound;storePreferences();syncSettings();tone(550)}
$('sound').onclick=toggleSound;$('settingSound').onclick=toggleSound;
$('settingMotion').onclick=()=>{preferences.reduce=!preferences.reduce;storePreferences();syncSettings()};
$('settingVibration').onclick=()=>{preferences.vibration=!preferences.vibration;storePreferences();syncSettings();vibrate(40)};
syncSettings();
function duration(s){return s>=60?Math.floor(s/60)+'m '+Math.floor(s%60)+'s':Math.floor(s)+'s'}
function recordRun(final){
  career.runs++;career.seconds+=elapsed;career.longest=Math.max(career.longest,elapsed);career.streak=Math.max(career.streak,maxStreak);
  career.recent.unshift({score:final,beans,seconds:elapsed,character:preferences.character});career.recent=career.recent.slice(0,5);
  try{localStorage.setItem('coffeeRun.career',JSON.stringify(career))}catch{}
}
function refreshCareer(){
  $('careerBest').textContent=best.toLocaleString();$('careerBeans').textContent=total.toLocaleString();
  $('careerRuns').textContent=career.runs;$('careerLongest').textContent=duration(career.longest);
  $('careerStreak').textContent=career.streak;$('careerTime').textContent=duration(career.seconds);
  const list=$('recentRuns');list.replaceChildren();
  if(!career.recent.length){list.textContent='No completed runs yet.';return}
  for(const r of career.recent.slice(0,3)){
    const row=document.createElement('div'),name=document.createElement('b'),metrics=document.createElement('span');
    name.textContent=CHARACTERS[r.character]?.name||'Depresso';metrics.textContent=Number(r.score).toLocaleString()+' pts · '+duration(r.seconds);
    row.append(name,metrics);list.append(row)
  }
}
let shopCategory='runner';
function refreshShop(){
 stats();
 document.querySelectorAll('[data-buy]').forEach(button=>{
   const id=button.dataset.buy,item=SHOP[id],has=owned(id),equipped=item.kind==='runner'?preferences.character===id:preferences.accessory===id;
   button.textContent=equipped?'Equipped':has?'Equip':item.price+' beans';
   button.disabled=equipped||(!has&&balance()<item.price);button.setAttribute('aria-pressed',equipped);
   button.setAttribute('aria-label',has?(equipped?'Equipped: ':'Equip ')+item.name:'Unlock '+item.name+' for '+item.price+' beans'+(balance()<item.price?' (not enough beans)':''));
 });
 $('removeAccessory').disabled=!preferences.accessory;
}
function shopTab(kind){
 shopCategory=kind;$('shopRunnerItems').hidden=kind!=='runner';$('shopAccessoryItems').hidden=kind!=='accessory';
 $('shopRunners').setAttribute('aria-pressed',kind==='runner');$('shopAccessories').setAttribute('aria-pressed',kind==='accessory');
 $('shopStatus').textContent='';refreshShop();
}
function buyOrEquip(id){
 if(!Object.hasOwn(SHOP,id))return false;const item=SHOP[id];
 if(!owned(id)){
   if(balance()<item.price){$('shopStatus').textContent='Not enough beans yet.';return false}
   economy={spent:economy.spent+item.price,owned:[...economy.owned,id]};
   try{localStorage.setItem('coffeeRun.economy',JSON.stringify(economy))}catch{}
 }
 if(item.kind==='runner')preferences.character=id;else preferences.accessory=id;
 storePreferences();refreshCharacters();refreshShop();$('shopStatus').textContent=item.name+' equipped!';chime();return true;
}
document.querySelectorAll('[data-buy]').forEach(b=>b.addEventListener('click',()=>buyOrEquip(b.dataset.buy)));
$('shopRunners').onclick=()=>shopTab('runner');$('shopAccessories').onclick=()=>shopTab('accessory');
$('removeAccessory').onclick=()=>{preferences.accessory=null;storePreferences();refreshCharacters();refreshShop();$('shopStatus').textContent='Accessory removed.'};
function refreshWorlds(){
 document.querySelectorAll('[data-world]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.world===preferences.world));
 $('worldStatus').textContent=WORLDS.find(w=>w.id===preferences.world).name+' selected';
}
document.querySelectorAll('[data-world]').forEach(b=>b.addEventListener('click',()=>{
 if(!WORLDS.some(w=>w.id===b.dataset.world))return;
 preferences.world=b.dataset.world;worldIndex=WORLDS.findIndex(w=>w.id===preferences.world);storePreferences();refreshWorlds();updateHud()
}));
function refreshCharacters(){
  document.querySelectorAll('[data-character]').forEach(button=>{
    button.hidden=!owned(button.dataset.character);const selected=button.dataset.character===preferences.character;button.setAttribute('aria-pressed',selected)
  });
  $('selectedName').textContent=CHARACTERS[preferences.character].name+' selected';
  drawMascot()
}
function openPanel(name){
  if(state!=='menu'&&state!=='panel'&&!(state==='over'&&name==='goals'))return;
  state='panel';syncPresentation();$('overlay').scrollTop=0;$('mainTicket').hidden=true;$('panel').hidden=false;
  $('panelTitle').textContent={characters:'Runners',stats:'Your stats',settings:'Settings',shop:'Bean shop',worlds:'Worlds',goals:'Progress'}[name];
  for(const key of ['character','stats','settings','shop','worlds','goals'])$(key+'Panel').hidden=key!==(name==='characters'?'character':name);
  if(name==='stats')refreshCareer();if(name==='characters')refreshCharacters();if(name==='settings')syncSettings();if(name==='shop')shopTab(shopCategory);if(name==='worlds')refreshWorlds();if(name==='goals')goalTab(goalCategory);
  $('panelBack').focus?.()
}
document.querySelectorAll('[data-panel]').forEach(b=>b.addEventListener('click',()=>openPanel(b.dataset.panel)));
document.querySelectorAll('[data-character]').forEach(b=>b.addEventListener('click',()=>{
  if(!owned(b.dataset.character))return;preferences.character=b.dataset.character;storePreferences();refreshCharacters();tone(550)
}));
$('panelBack').onclick=menu;
function banner(text=''){$('guide').textContent=text;$('guide').hidden=!text}
function setCountdown(text=''){$('countdown').textContent=text;$('countdown').hidden=!text}
function setPause(paused=false){$('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'Resume game':'Pause game')}
function syncPresentation(){$('appShell').dataset.screen=state==='menu'?'menu':state==='panel'?'panel':'play';$('appShell').dataset.state=state}
function hideOverlay(){$('overlay').classList.add('hidden');setPause();syncPresentation()}
function clearRun(){
  objects=[];particles=[];floaters=[];lane=visualLane=score=beans=elapsed=spawn=jump=travel=runPhase=level=streak=maxStreak=goFlash=impact=0;
  buffer=touch=null;caffeine=65;powers={shield:0,magnet:0,boost:0};nextPowerAt=8;powerOrder=0;worldIndex=mode==='tutorial'?0:Math.max(0,WORLDS.findIndex(w=>w.id===preferences.world));sceneFade=0;previousWorld=worldIndex;runMetrics=freshRunMetrics();if(mode==='normal')visitWorld(WORLDS[worldIndex].id);banner();setCountdown();updateHud()
}
function reset(){
  mode='normal';clearRun();state='countdown';countdown=CONFIG.countdown;hideOverlay();
  spawnRow(true);setCountdown('3');tone(390,.12);
}
function bankRun(final){
 best=Math.max(best,final);total+=beans;save();recordRun(final);recordProgress(final);stats()
}
function menu(){
  if(state==='pause'&&mode==='normal'&&elapsed>0)bankRun(Math.floor(score));
  mode='normal';clearRun();state='menu';setPause();refreshProgressBadge();
  showOverlay('Coffee<br><em>Run!</em>','More espresso. Less depresso.','START RUN','Running from your responsibilities since Monday.',false)
}
function showOverlay(title,subtitle,button,quip,results){
  syncPresentation();
  $('mainTicket').hidden=false;$('panel').hidden=true;$('homeNav').hidden=state!=='menu';$('missionShortcut').hidden=state!=='over';$('runProgress').hidden=state!=='over';
  $('overlay').classList.remove('hidden');$('overlay').scrollTop=0;$('title').innerHTML=title;$('subtitle').textContent=subtitle;
  $('play').textContent=button;$('quip').textContent=quip;$('result').hidden=!results;
  $('home').hidden=state==='menu';$('home').textContent=state==='pause'&&mode==='normal'&&elapsed>0?'End run & bank beans':'Back to the café';$('tutorial').hidden=state!=='menu';
  $('menuArt').style.display=state==='menu'?'':'none';
}
function crash(type='box',obstacleWorld=worldIndex){
  if(state!=='run'||mode!=='normal')return;
  state='over';impact=.35;const final=Math.floor(score),record=final>best;
  bankRun(final);vibrate(80);tone(110,.3);tone(75,.18,.13);
  $('result').innerHTML='<span>SCORE<br>'+final+'</span><span>BEANS<br>'+beans+'</span><span>STREAK<br>'+maxStreak+'</span>';
  $('runProgress').textContent='+'+lastRunReward.xp+' XP'+(lastRunReward.levels?' · LEVEL UP!':'')+(lastRunReward.bonus?' · +'+lastRunReward.bonus+' bonus beans':'')+(readyCount()?' · '+readyCount()+' rewards ready':'');
  const obstacle=OBSTACLES[type],name=WORLDS[obstacleWorld]?.names?.[Object.keys(OBSTACLES).indexOf(type)]||obstacle.name,hint=obstacle.action==='jump'?'Jump over it.':'Switch lanes.';
  showOverlay('Run <em>over.</em>',record?'NEW PERSONAL BEST!':'Caught by '+name,'RUN AGAIN',hint+' '+pick(QUOTES),true);
}
function pause(){
  if(state==='run'||state==='countdown'){
    previousState=state;state='pause';touch=null;setPause(true);setCountdown();banner();
    showOverlay('Mental<br><em>break.</em>','Everything is fine. Probably.','RESUME RUN','Take a moment. The chaos can wait.',false)
  }else if(state==='pause'){
    state='countdown';countdown=CONFIG.countdown;goFlash=0;hideOverlay();
    setCountdown(String(CONFIG.countdown));tone(390,.12);
  }
}
$('play').onclick=()=>{if(state==='pause')pause();else reset()};$('home').onclick=menu;$('pause').onclick=pause;
function tutorialHint(){
  banner(['1/2 · Switch lanes: swipe left/right or tap an arrow',
    '2/2 · Jump: tap the game screen'][tutorialStep]||'Nice work!')
}
function startTutorial(){
  mode='tutorial';clearRun();state='run';tutorialStep=0;tutorialWait=0;hideOverlay();tutorialHint()
}
$('tutorial').onclick=startTutorial;
function tutorialAdvance(){
  if(tutorialWait)return;
  tutorialWait=.85;chime();banner('NICE WORK!')
}
function updateTutorial(dt){
  animatePlayer(dt,CONFIG.startSpeed);
  travel+=dt*.13;
  if(tutorialWait){
    tutorialWait-=dt;
    if(tutorialWait<=0){
      tutorialWait=0;tutorialStep++;
      if(tutorialStep===2){
        state='tutorialDone';banner();objects=[];
        showOverlay('Ready to<br><em>run?</em>','PRACTICE COMPLETE','START THE RUN','Collect beans and espresso shots as you dodge obstacles.',false);return;
      }
      objects=[{lane,z:.55,type:'spill',hit:false,demo:true}];
      tutorialHint();
    }
  }
  if(objects.length){objects[0].lane=lane;objects[0].z=tutorialWait?.55+tutorialWait*.32:.55}
}
function perform(action){
  if(action==='jump'){jump=CONFIG.jumpDuration;tone(330,.08)}
}
function act(action){
  if(state!=='run')return;
  if(action==='left'||action==='right'){
    const before=lane;lane=clamp(lane+(action==='left'?-1:1),-1,1);
    if(mode==='tutorial'&&tutorialStep===0&&lane!==before)tutorialAdvance()
  }else if(action==='jump'){
    if(!jump){
      perform(action);
      if(mode==='tutorial'&&tutorialStep===1)tutorialAdvance();
    }else if(jump<=CONFIG.inputBuffer)buffer=action;
  }
}
document.querySelectorAll('[data-action]').forEach(b=>{
  b.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();act(b.dataset.action)});
  b.addEventListener('click',e=>{if(e.detail===0)act(b.dataset.action)});
});
document.addEventListener('keydown',e=>{
  const key=e.key.toLowerCase();if(state==='panel'){if(key==='escape'){e.preventDefault();menu()}return}const action={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowup:'jump',w:'jump',' ':'jump'}[key];
  if(action){
    if(key===' '&&state!=='run'&&document.activeElement?.tagName==='BUTTON')return;
    e.preventDefault();if(!e.repeat)act(action)
  }else if(key==='p'||key==='escape'){e.preventDefault();if(!e.repeat)pause()}
  else if(key==='enter'&&state!=='run'&&state!=='countdown'&&document.activeElement?.tagName!=='BUTTON')$('play').click()
});
function swipe(e){
  if(!touch||touch.id!==e.pointerId||touch.used)return;
  const dx=e.clientX-touch.x,dy=e.clientY-touch.y,threshold=clamp(canvas.clientWidth*.045,12,24);
  if(Math.max(Math.abs(dx),Math.abs(dy))<threshold)return;
  touch.used=true;if(Math.abs(dx)>Math.abs(dy))act(dx>0?'right':'left');else if(dy<0)act('jump')
}
$('stage').addEventListener('pointerdown',e=>{
  if(state==='run'&&e.target===canvas&&!touch&&(e.button===undefined||e.button===0)){touch={x:e.clientX,y:e.clientY,id:e.pointerId,used:false};canvas.setPointerCapture(e.pointerId)}
});
$('stage').addEventListener('pointermove',swipe);
$('stage').addEventListener('pointerup',e=>{if(touch?.id===e.pointerId){swipe(e);if(!touch.used)act('jump');touch=null}});
$('stage').addEventListener('pointercancel',e=>{if(touch?.id===e.pointerId)touch=null});
canvas.addEventListener('lostpointercapture',e=>{if(touch?.id===e.pointerId)touch=null});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(state==='run'||state==='countdown'))pause()});
function spawnRow(first=false){
  // Rows are separated by WORLD DISTANCE, not frame time. Each row leaves at least one safe lane.
  const phase=PHASES[level],lanes=[-1,0,1],safe=pick(lanes),blocked=lanes.filter(x=>x!==safe);
  const count=!first&&Math.random()<phase.double?2:1;
  const firstBlocked=pick(blocked),targets=count===2?blocked:[firstBlocked];
  for(const blockedLane of targets)objects.push({lane:blockedLane,z:0,type:first?'box':pick(phase.types),hit:false,world:worldIndex});
  // A clearly marked path leads through the free lane; shots never overlap an obstacle.
  for(let i=0;i<3;i++)objects.push({lane:safe,z:-.035-i*.065,type:'bean',hit:false});
  if(!first&&elapsed>=nextPowerAt){
    const type=Object.keys(POWERUPS)[powerOrder++%3];
    objects.push({lane:safe,z:-.235,type,hit:false});nextPowerAt=elapsed+11;
  }else if(!first&&Math.random()<.28){
    const free=lanes.filter(l=>!targets.includes(l)&&l!==safe);
    if(free.length)objects.push({lane:free[0],z:-.09,type:'shot',hit:false});
    else objects.push({lane:safe,z:-.235,type:'shot',hit:false})
  }
}
function updateHud(){
  $('score').textContent=Math.floor(score).toString().padStart(5,'0');$('beans').textContent=beans;
  $('roast').textContent=mode==='tutorial'?'PRACTICE':PHASES[level].name;
  $('worldLabel').textContent=WORLDS[worldIndex].name.toUpperCase();
  const active=Object.keys(powers).filter(id=>powers[id]>0);
  $('powerHud').hidden=!active.length;
  const powerMarkup=active.map(id=>'<span data-power="'+id+'">'+POWERUPS[id].label+' '+Math.ceil(powers[id])+'s</span>').join('');if($('powerHud').innerHTML!==powerMarkup)$('powerHud').innerHTML=powerMarkup;
  $('streak').textContent=streak>=5?' · ×'+multiplier():'';
  $('fill').style.width=caffeine+'%';$('fill').style.background=caffeine<25?C.rust:caffeine>80?C.gold:C.sage;
  $('status').textContent=caffeine<25?'Barely alive':caffeine>80?'Absolute chaos':'Suspiciously functional'
}
const multiplier=()=>Math.min(3,1+Math.floor(streak/5));
const scoreBoost=()=>powers.boost>0?2:1;
const isPickup=type=>type==='bean'||type==='shot'||Object.hasOwn(POWERUPS,type);
function activatePower(id){
 powers[id]=POWERUPS[id].seconds;if(mode==='normal')runMetrics.powerups++;
 const p=project(visualLane,playerDepth);emit(p.x,p.y-115,POWERUPS[id].label,POWERUPS[id].color);chime();
}
function jumpLift(remaining){return remaining>0?Math.sin(Math.PI*remaining/CONFIG.jumpDuration)*110:0}
function animatePlayer(dt,speed){
  visualLane+=(lane-visualLane)*(1-Math.exp(-dt*CONFIG.laneResponse));
  if(Math.abs(visualLane-lane)<.001)visualLane=lane;
  jump=Math.max(0,jump-dt);
  if(buffer&&!jump){const a=buffer;buffer=null;act(a)}
  runPhase+=dt*(9+speed*22)
}
function emit(x,y,text,color=C.gold){
  floaters.push({x,y,text,color,life:.85});
  if(reducedMotion())return;
  for(let i=0;i<8;i++){const angle=Math.random()*Math.PI*2,v=30+Math.random()*80;particles.push({x,y,vx:Math.cos(angle)*v,vy:Math.sin(angle)*v-35,life:.45+Math.random()*.25,color})}
}
function tickEffects(dt){
  for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=100*dt;p.life-=dt}
  particles=particles.filter(p=>p.life>0);
  for(const f of floaters){f.y-=dt*47;f.life-=dt}
  floaters=floaters.filter(f=>f.life>0);impact=Math.max(0,impact-dt)
}
function updateCountdown(dt){
  const previous=Math.ceil(countdown);countdown=Math.max(0,countdown-dt);
  if(countdown<=0){state='run';syncPresentation();if(mode==='tutorial'){setCountdown();tutorialHint()}else{goFlash=.55;setCountdown('GO!')}chime()}
  else if(Math.ceil(countdown)!==previous){setCountdown(String(Math.ceil(countdown)));tone(390,.12)}
}
function update(dt){
  if(mode==='tutorial'){updateTutorial(dt);return}
  elapsed+=dt;
  const targetWorld=(Math.max(0,WORLDS.findIndex(w=>w.id===preferences.world))+Math.floor(elapsed/20))%WORLDS.length;
  sceneFade=Math.max(0,sceneFade-dt*2.4);
  if(worldIndex!==targetWorld){previousWorld=worldIndex;sceneFade=reducedMotion()?0:1;worldIndex=targetWorld;visitWorld(WORLDS[worldIndex].id);const p=project(0,playerDepth);emit(p.x,p.y-140,WORLDS[worldIndex].name.toUpperCase(),C.cream);chime()}
  for(const id of Object.keys(powers))powers[id]=Math.max(0,powers[id]-dt);
  if(level<PHASES.length-1&&elapsed>=PHASES[level+1].at){level++;const p=project(0,playerDepth);emit(p.x,p.y-140,PHASES[level].name,C.cream);chime()}
  const speed=Math.min(CONFIG.maxSpeed,CONFIG.startSpeed+elapsed*CONFIG.acceleration)*(caffeine>80?1.12:caffeine<25?.90:1);
  const previousLane=visualLane,previousJump=jump;
  travel+=dt*speed;score+=dt*speed*145*scoreBoost();animatePlayer(dt,speed);
  caffeine=Math.max(0,caffeine-dt*CONFIG.caffeineDrain);
  if(goFlash>0){goFlash=Math.max(0,goFlash-dt);if(!goFlash)setCountdown()}
  spawn+=dt*speed;
  if(spawn>=PHASES[level].gap){spawn-=PHASES[level].gap;spawnRow()}
  for(const o of objects){
    const prev=o.z;o.z+=speed*dt;
    if(o.hit||prev>=playerDepth||o.z<playerDepth)continue;
    o.hit=true;
    // Evaluate the interpolated pose at the actual crossing, independent of frame rate.
    const fraction=clamp((playerDepth-prev)/(o.z-prev),0,1);
    const atLane=previousLane+(visualLane-previousLane)*fraction;
    const atJump=Math.max(0,previousJump-dt*fraction);
    const distance=Math.abs(atLane-o.lane),pickup=isPickup(o.type);
    const p=project(o.lane,playerDepth);
    if(distance>=(pickup?.49:.37)&&!(o.type==='bean'&&powers.magnet>0)){
      if(o.type==='bean')streak=0;
      continue
    }
    if(o.type==='bean'){
      beans++;streak++;maxStreak=Math.max(maxStreak,streak);const points=CONFIG.beanPoints*multiplier()*scoreBoost();score+=points;
      emit(p.x,p.y-55,'+'+points);tone(570+Math.min(streak,10)*35,.075)
    }else if(o.type==='shot'){
      caffeine=Math.min(100,caffeine+CONFIG.shotRefill);score+=50*scoreBoost();emit(p.x,p.y-55,'ESPRESSO!',C.cream);chime();vibrate(25)
    }else if(Object.hasOwn(POWERUPS,o.type)){
      activatePower(o.type);
    }else{
      const action=OBSTACLES[o.type].action;
      if(action==='jump'&&jumpLift(atJump)>(o.type==='stool'?48:32)){
        const points=20*scoreBoost();score+=points;runMetrics.jumps++;emit(p.x,p.y-65,'+'+points,C.cream);tone(460,.1)
      }else if(powers.shield>0){powers.shield=0;runMetrics.shields++;emit(p.x,p.y-65,'SHIELD SAVED YOU',POWERUPS.shield.color);chime()}
      else{crash(o.type,o.world);break}
    }
  }
  objects=objects.filter(o=>o.z<1.13&&!(o.hit&&isPickup(o.type)));updateHud()
}
/* ---- MID-CENTURY CARTOON ART ---- */
function poly(ctx,points,fill,stroke=C.ink,width=2){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function ellipse(ctx,x,y,rx,ry,fill,stroke=null,w=2){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function rect(ctx,x,y,w,h,fill,stroke=null,lw=2){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.strokeRect(x,y,w,h)}}
function line(ctx,points,col,w=3){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()}
function label(ctx,t,x,y,size,color=C.ink,style='bold'){ctx.fillStyle=color;ctx.font=style+' '+size+'px Georgia';ctx.textAlign='center';ctx.fillText(t,x,y)}
function star(ctx,x,y,s,fill=C.gold){poly(ctx,[[x,y-s],[x+s*.23,y-s*.23],[x+s,y],[x+s*.23,y+s*.23],[x,y+s],[x-s*.23,y+s*.23],[x-s,y],[x-s*.23,y-s*.23]],fill,null)}
/* Rubber-hose poses, distinct cup silhouettes, and readable expressive faces. */
function shape(ctx,fill,stroke,width,drawPath){
 ctx.beginPath();drawPath(ctx);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineJoin='round';ctx.stroke()}
}
const CUP_FORMS={
 depresso:{top:-73,width:25,base:18,kind:'paper',face:'tired'},
 matcha:{top:-78,width:25,base:20,kind:'dome',face:'happy'},
 cold:{top:-82,width:24,base:17,kind:'ice',face:'cool'},
 double:{top:-61,width:29,base:24,kind:'mug',face:'eager'},
 decaf:{top:-63,width:29,base:24,kind:'mug',face:'sleepy'},
 mocha:{top:-69,width:27,base:21,kind:'whip',face:'happy'},
 latte:{top:-71,width:29,base:21,kind:'latte',face:'happy'},
 chai:{top:-67,width:31,base:23,kind:'mug',face:'happy'},
 pumpkin:{top:-62,width:32,base:24,kind:'whip',face:'eager'},
 berry:{top:-82,width:26,base:19,kind:'ice',face:'happy'},
 mint:{top:-77,width:23,base:17,kind:'paper',face:'cool'},
 midnight:{top:-69,width:28,base:21,kind:'mug',face:'sleepy'},
 gold:{top:-62,width:31,base:25,kind:'latte',face:'eager'}
};
function runner(ctx,x,y,s,phase=0,flat=0,lean=0,air=0,character=CHARACTERS[preferences.character],accessory=preferences.accessory){
 const id=Object.keys(CHARACTERS).find(k=>CHARACTERS[k]===character)||'depresso';
 const form=CUP_FORMS[id],top=form.top,w=form.width,b=form.base,eye=top+16;
 const motion=reducedMotion()?0:Math.sin(phase),stride=motion*(1-flat)*(1-.65*air),opposite=-stride;
 const squash=(reducedMotion()||flat||air?0:Math.cos(phase*2)*.025);
 ctx.save();ctx.translate(x,y);ctx.rotate(lean);ctx.scale(s*(1+.26*flat-squash),s*(1-.46*flat+squash));
 // Swinging segmented rubber-hose legs, white socks, round oversized loafers.
 const foot=(side,step)=>{
  const hip=side*12,knee=side*(13+Math.abs(step)*5)+step*6,fx=side*22+step*10,fy=4-Math.max(0,step)*8-air*4-flat*3;
  line(ctx,[[hip,-19],[knee,-7],[fx,fy]],C.ink,6);
  line(ctx,[[fx,fy-4],[fx,fy]],C.paper,4);
  ctx.save();ctx.translate(fx,fy);ctx.rotate(step*.2);ellipse(ctx,side*3,1,12,6,character.shoes,C.ink,2.5);
  ellipse(ctx,side*6,-1,6,2,'#f9edcf88');line(ctx,[[-8,5],[9,5]],C.ink,2);ctx.restore();
 };
 foot(-1,stride);foot(1,opposite);
 // Curved arms and mitten gloves animate opposite the feet.
 const arm=(side,step)=>{
  const shoulder=side*(w-6),handX=side*(w+12)+step*3,handY=-29+step*11-air*11+flat*8;
  ctx.beginPath();ctx.moveTo(shoulder,-41);ctx.quadraticCurveTo(side*(w+14),-42+step*10,handX,handY);ctx.lineWidth=6;ctx.lineCap='round';ctx.strokeStyle=C.ink;ctx.stroke();
  ellipse(ctx,handX,handY,7,8,C.paper,C.ink,2);
  ellipse(ctx,handX-side*4,handY-4,3,4,C.paper,C.ink,1.4);line(ctx,[[handX-2,handY-4],[handX-1,handY-1]],C.brown,1);
 };
 arm(-1,opposite);arm(1,stride);
 // Mugs have ceramic handles; takeaway styles have different lids and fill.
 if(['mug','whip','latte'].includes(form.kind)){
   ellipse(ctx,w+6,top+28,16,19,character.cup,C.ink,3);
   ellipse(ctx,w+8,top+28,7,10,C.ink,C.ink,2);
 }
 shape(ctx,character.cup,C.ink,3, c=>{
  c.moveTo(-w,top);c.bezierCurveTo(-w-1,top+20,-b-4,-27,-b,-20);
  c.quadraticCurveTo(0,-13,b,-20);c.bezierCurveTo(b+4,-27,w+1,top+20,w,top);c.lineTo(-w,top)
 });
 // Main side highlight and soft, warm shadow.
 shape(ctx,'#fff6d340',null,0,c=>{c.moveTo(-w+5,top+6);c.quadraticCurveTo(-w+3,top+40,-b+5,-24);c.lineTo(-b+10,-21);c.quadraticCurveTo(-w+8,top+29,-w+10,top+6)});
 shape(ctx,'#35211620',null,0,c=>{c.moveTo(w-5,top+5);c.quadraticCurveTo(w-4,top+32,b-3,-22);c.lineTo(b-9,-19);c.quadraticCurveTo(w-10,top+29,w-11,top+5)});
 if(form.kind==='ice'){
  for(const [ix,iy] of [[-13,top+24],[10,top+34],[-4,top+48]]){ctx.save();ctx.translate(ix,iy);ctx.rotate(.28);rect(ctx,-5,-5,10,10,'#faefd6bb',C.brown,1);ctx.restore()}
 }
 const sleeveY=Math.max(top+37,-43);
 if(form.kind==='paper'||form.kind==='ice'||form.kind==='dome'){
  poly(ctx,[[-w+4,sleeveY],[w-4,sleeveY],[b-1,-25],[-b+1,-25]],character.sleeve,null);
  line(ctx,[[-w+6,sleeveY+2],[w-6,sleeveY+2]],'#fff6d355',1.2);
  label(ctx,character.words,0,-32,6.7,C.cream);
 }else{star(ctx,0,-29,5,character.sleeve)}
 if(id==='chai'){line(ctx,[[-14,-32],[-10,-25],[0,-32],[10,-25],[14,-32]],character.sleeve,2.5)}
 if(id==='pumpkin'){for(const x of [-12,0,12])line(ctx,[[x,-36],[x*.8,-24]],'#b85e2b',1.4)}
 if(id==='berry'){for(const x of [-9,0,9])ellipse(ctx,x,-29,3,3,'#78345d',C.cream,1)}
 if(id==='mint'){shape(ctx,'#d9f1b6',C.ink,1.1,c=>{c.moveTo(9,-27);c.quadraticCurveTo(1,-41,18,-41);c.quadraticCurveTo(19,-30,9,-27)})}
 if(id==='midnight'){ellipse(ctx,0,-29,6,6,'#f8d678');ellipse(ctx,3,-31,5,5,character.cup);star(ctx,13,-35,3,'#f8d678')}
 if(id==='gold'){star(ctx,-13,-35,5,'#fff4b6');star(ctx,13,-35,5,'#fff4b6');star(ctx,0,-29,8,'#fff4b6')}
 if(form.kind==='paper'){
   rect(ctx,-w-2,top-6,(w+2)*2,8,C.ink);ellipse(ctx,0,top-6,w+1,6,character.lid,C.ink,2);
   ellipse(ctx,-8,top-8,10,2,'#fff6d355');
 }else if(form.kind==='ice'||form.kind==='dome'){
   ellipse(ctx,0,top,w+1,6,character.lid,C.ink,2);
   shape(ctx,form.kind==='ice'?'#f7dfadbb':'#afc17b',C.ink,2.3,c=>{c.moveTo(-w,top);c.quadraticCurveTo(-w+3,top-22,0,top-22);c.quadraticCurveTo(w-3,top-22,w,top)});
   line(ctx,[[8,top-5],[13,top-29]],C.ink,6);line(ctx,[[8,top-5],[13,top-29]],character.sleeve,3);
 }else{
   ellipse(ctx,0,top,w,7,character.lid,C.ink,2.5);ellipse(ctx,0,top-1,w-5,4,form.kind==='latte'?C.cream:'#a9643f');
   if(form.kind==='whip'){ellipse(ctx,0,top-5,18,6,C.cream,C.ink,1.3);ellipse(ctx,0,top-10,12,6,C.cream,C.ink,1.3);ellipse(ctx,1,top-15,6,5,C.cream,C.ink,1.3)}
   if(form.kind==='latte'){ellipse(ctx,-3,top-1,9,3,'#b95371');ellipse(ctx,3,top-1,9,3,'#b95371');star(ctx,0,top-1,4,C.cream)}
 }
 // Individual expressive eyes, blink and open mouth in high-action poses.
 const blink=!reducedMotion()&&phase>0&&Math.floor(phase)%67===66,closed=form.face==='sleepy'||blink;
 for(const side of [-1,1]){
  const ex=side*10;
  if(closed){line(ctx,[[ex-5,eye],[ex,eye+2],[ex+5,eye]],C.ink,2.6)}
  else{
   ellipse(ctx,ex,eye,4.2,6.4,C.ink);
   ellipse(ctx,ex-1.2,eye-2.4,1.2,1.6,C.paper);
   line(ctx,[[ex-5,eye-8+(form.face==='tired'?side:0)],[ex+4,eye-9+(form.face==='tired'?-side:0)]],C.brown,1.7);
  }
 }
 if(form.face==='cool'){line(ctx,[[-15,eye-3],[-5,eye-3]],C.ink,2);line(ctx,[[5,eye-3],[15,eye-3]],C.ink,2)}
 if(air>.2||form.face==='eager'){ellipse(ctx,0,eye+12,4,4.5,C.ink);ellipse(ctx,0,eye+14,2,1.2,'#e7a9ae')}
 else if(form.face==='happy'){ctx.beginPath();ctx.arc(0,eye+7,6,.15*Math.PI,.85*Math.PI);ctx.strokeStyle=C.ink;ctx.lineWidth=2;ctx.stroke()}
 else if(form.face==='tired'){line(ctx,[[-5,eye+12],[0,eye+10],[5,eye+12]],C.ink,2)}
 else ellipse(ctx,0,eye+11,3,2,C.ink);
 if(form.face==='happy'){ellipse(ctx,-17,eye+8,3,1.7,'#d98a76');ellipse(ctx,17,eye+8,3,1.7,'#d98a76')}
 if(accessory==='cap'){ellipse(ctx,0,top-12,w-2,12,C.sage,C.ink,2);rect(ctx,-w,top-11,w*2,6,C.sage,C.ink,2);line(ctx,[[2,top-6],[w+12,top-3]],C.ink,4)}
 if(accessory==='glasses'){rect(ctx,-20,eye-6,17,12,C.ink);rect(ctx,3,eye-6,17,12,C.ink);line(ctx,[[-3,eye],[3,eye]],C.ink,3);line(ctx,[[-16,eye-4],[-10,eye-1]],C.cream,1);line(ctx,[[6,eye-4],[12,eye-1]],C.cream,1)}
 if(accessory==='bow'){poly(ctx,[[-14,-39],[0,-33],[-14,-27]],C.gold,C.ink,1);poly(ctx,[[14,-39],[0,-33],[14,-27]],C.gold,C.ink,1);ellipse(ctx,0,-33,4,5,C.gold,C.ink,1)}
 if(flat<.5&&!['ice','dome'].includes(form.kind)){
   const wave=reducedMotion()?0:Math.sin(phase*.25)*3;
   for(const dx of [-8,9])line(ctx,[[dx,top-15],[dx-4+wave,top-24],[dx+2+wave,top-32]],C.cream,2);
 }
 ctx.restore();
}
function project(l,z){const q=Math.max(0,z), p=q*q;return {x:W/2+l*(26+126*p),y:horizon+(ground-horizon)*p,s:.17+1.15*p}}
/* Richer original mid-century scenery. Cached paint, animated perspective and roadside parallax. */
function gradient(ctx,x1,y1,x2,y2,stops){
 const paint=ctx.createLinearGradient(x1,y1,x2,y2);if(!paint?.addColorStop)return stops[0][1];
 for(const [n,color] of stops)paint.addColorStop(n,color);return paint
}
function rounded(ctx,x,y,w,h,r,fill,stroke=C.ink,width=2){
 shape(ctx,fill,stroke,width,c=>{c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y)})
}
const grain=document.createElement('canvas');grain.width=W;grain.height=H;
const grainCtx=grain.getContext('2d');grainCtx.globalAlpha=.06;
for(let y=4;y<H;y+=7)for(let x=4;x<W;x+=7)ellipse(grainCtx,x+(y%2)*3,y,1,1,C.ink);
function paintWorld(ctx,w){
 const sky=gradient(ctx,0,0,0,230,[[0,w.sky],[1,'#fae3ad']]);
 rect(ctx,0,0,W,H,w.side);rect(ctx,0,0,W,220,sky);
 const window=(x,y,ww,hh)=>{
  rounded(ctx,x,y,ww,hh,4,C.brown,C.ink,3);rect(ctx,x+6,y+6,ww-12,hh-12,'#9ab9af');
  poly(ctx,[[x+8,y+hh-15],[x+ww*.48,y+7],[x+ww*.67,y+7],[x+15,y+hh-7]],'#e4dfb677',null);
  line(ctx,[[x+ww/2,y+7],[x+ww/2,y+hh-7]],C.brown,3);line(ctx,[[x+7,y+hh/2],[x+ww-7,y+hh/2]],C.brown,3)
 };
 const sign=(x,y,ww,hh,word,sub='')=>{
  rounded(ctx,x+3,y+4,ww,hh,6,'#35211655',null);rounded(ctx,x,y,ww,hh,6,C.cream,C.ink,3);
  rounded(ctx,x+5,y+5,ww-10,hh-10,3,'#f9edcf',w.accent,1.5);
  label(ctx,word,x+ww/2,y+hh*(sub?.46:.62),Math.min(27,ww/7),w.accent,'italic bold');
  if(sub)label(ctx,sub,x+ww/2,y+hh*.77,10,C.brown);
 };
 const plant=(x,y,s)=>{ctx.save();ctx.translate(x,y);ctx.scale(s,s);poly(ctx,[[-13,-18],[13,-18],[10,12],[-10,12]],w.accent,C.ink,2);for(let i=-1;i<=1;i++){ctx.save();ctx.translate(i*7,-28-Math.abs(i)*5);ctx.rotate(i*.5);ellipse(ctx,0,-9,6,17,C.sage,C.ink,1.4);ctx.restore()}ctx.restore()};
 const tree=(x,y,s)=>{ctx.save();ctx.translate(x,y);ctx.scale(s,s);poly(ctx,[[-5,0],[6,0],[3,-52],[-4,-52]],C.brown,C.ink,2);ellipse(ctx,0,-70,32,33,'#68794a',C.ink,2);ellipse(ctx,-19,-56,24,25,'#839458',C.ink,2);ellipse(ctx,16,-57,26,24,'#839458',C.ink,2);ellipse(ctx,-9,-82,13,12,'#acb872');ctx.restore()};
 const lamp=(x,y,s=1)=>{ctx.save();ctx.translate(x,y);ctx.scale(s,s);line(ctx,[[0,0],[0,-95],[23,-95],[23,-86]],C.ink,5);ellipse(ctx,23,-83,12,6,C.gold,C.ink);poly(ctx,[[12,-80],[35,-80],[51,-15],[-5,-15]],'#f7dfad28',null);ctx.restore()};
 const brick=(x,y,ww,hh)=>{for(let yy=y;yy<y+hh;yy+=16){line(ctx,[[x,yy],[x+ww,yy]],'#63352235',1);for(let xx=x+((yy/16)%2)*12;xx<x+ww;xx+=24)line(ctx,[[xx,yy],[xx,Math.min(yy+16,y+hh)]],'#63352235',1)}};
 const shadow=(x,y,rx,ry)=>ellipse(ctx,x,y,rx,ry,'#35211630');
 if(w.id==='cafe'){
  rect(ctx,0,0,W,190,'#edca95');
  for(let x=0;x<W;x+=30)rect(ctx,x,0,12,183,'#b84d291c');
  rect(ctx,0,143,W,55,'#68794a',C.ink,2);for(let x=0;x<W;x+=40)rect(ctx,x+5,152,30,35,'#768853',C.brown,1);
  sign(153,27,234,114,'THE DAILY GRIND','FRESHLY BREWED • EST. 1954');
  for(const x of [10,401]){rounded(ctx,x,24,129,107,4,C.brown,C.ink,3);rect(ctx,x+6,30,117,95,'#294f4b');for(let i=0;i<4;i++){line(ctx,[[x+17,46+i*18],[x+79,46+i*18]],C.cream,2);label(ctx,['25¢','35¢','45¢','55¢'][i],x+100,50+i*18,10,C.gold)}}
  for(const x of [131,408]){line(ctx,[[x,0],[x,45]],C.ink,3);poly(ctx,[[x-19,55],[x-10,40],[x+10,40],[x+19,55]],C.rust,C.ink,2);ellipse(ctx,x,57,15,4,C.gold,C.ink);}
  for(const side of [-1,1]){ctx.save();if(side===1){ctx.translate(W,0);ctx.scale(-1,1)}
   poly(ctx,[[0,167],[183,179],[129,250],[0,370]],'#a74a32',C.ink,3);poly(ctx,[[0,154],[190,169],[183,190],[0,211]],C.cream,C.ink,3);
   for(let i=0;i<3;i++)poly(ctx,[[9,228+i*35],[113-i*9,211+i*24],[106-i*9,233+i*24],[9,250+i*35]],'#c26949',null)
   rounded(ctx,19,125,60,55,5,'#52746a',C.ink,2);rect(ctx,25,137,48,14,C.cream);ellipse(ctx,35,144,5,5,C.gold,C.ink);ellipse(ctx,62,144,5,5,C.gold,C.ink);rect(ctx,41,151,15,22,C.brown);ellipse(ctx,49,175,15,4,C.ink);
   for(let i=0;i<3;i++){rect(ctx,91+i*24,153+i*3,16,19,C.cream,C.ink,1.5);ellipse(ctx,99+i*24,153+i*3,8,3,C.brown,C.ink)}
   shadow(39,455,31,8);ellipse(ctx,39,397,32,11,C.ink);ellipse(ctx,39,393,31,11,C.rust,C.ink,2);line(ctx,[[39,405],[39,451]],C.ink,6);ellipse(ctx,39,451,23,5,C.ink);ctx.restore();
  }
 }else if(w.id==='city'){
  ellipse(ctx,412,51,42,42,'#f7d393');
  for(let i=0;i<9;i++){let x=i*66-12,h=68+(i*43)%92;rect(ctx,x,185-h,57,h,i%2?'#a78375':'#849b93');for(let j=0;j<3;j++)rect(ctx,x+11,194-h+j*19,8,10,'#f7d39388')}
  for(const side of [-1,1]){ctx.save();if(side===1){ctx.translate(W,0);ctx.scale(-1,1)}
   poly(ctx,[[0,11],[182,76],[182,177],[0,340]],'#b16b51',C.ink,3);brick(0,16,136,184);
   poly(ctx,[[0,130],[177,149],[177,175],[0,188]],'#557f81',C.ink,3);
   for(let i=0;i<5;i++)poly(ctx,[[i*34,134],[i*34+15,136],[i*34+15,177],[i*34,177]],C.cream,null);
   window(14,48,70,55);window(97,75,48,38);window(14,194,65,92);
   sign(24,108,90,24,'COFFEE');lamp(60,393,1.3);tree(37,515,1.08);ctx.restore()
  }sign(194,101,152,49,'MAIN ST.','DOWNTOWN');
 }else if(w.id==='office'){
  rect(ctx,0,0,W,190,'#dcd9c5');poly(ctx,[[0,0],[W,0],[330,87],[210,87]],'#f4e7c5',C.brown,2);
  for(let i=0;i<3;i++){const x=35+i*190;poly(ctx,[[x,12],[x+110,12],[x+63,42],[x+22,42]],'#fff4c7',C.brown,1)}
  for(const x of [13,182,351])window(x,52,160,89);
  rect(ctx,0,144,W,52,'#738c81',C.ink);sign(196,134,148,46,'MONDAY','9:00 AM');
  for(const side of [-1,1]){ctx.save();if(side===1){ctx.translate(W,0);ctx.scale(-1,1)}
   poly(ctx,[[0,190],[168,191],[130,241],[0,306]],'#d6a875',C.ink,3);poly(ctx,[[0,306],[130,241],[130,272],[0,345]],'#a77951',C.ink,2);
   rounded(ctx,15,141,79,54,4,'#4c615f',C.ink,3);rect(ctx,21,147,67,40,'#b6d0bc');line(ctx,[[28,158],[72,158]],'#66867d',2);line(ctx,[[28,169],[62,169]],'#66867d',2);
   rect(ctx,47,195,12,20,C.brown);ellipse(ctx,52,215,21,4,C.brown);rect(ctx,102,180,30,18,C.cream,C.ink);plant(34,413,1.5);ctx.restore()}
 }else if(w.id==='campus'){
  ellipse(ctx,425,45,35,35,C.gold);
  rect(ctx,135,32,270,160,'#a9714e',C.ink,3);brick(137,40,266,140);
  poly(ctx,[[117,37],[270,0],[423,37]],'#eee1b8',C.ink,3);
  for(const x of [155,218,309,372]){rect(ctx,x,46,15,139,C.cream,C.brown,2);rect(ctx,x-4,42,23,7,C.cream,C.brown)}
  rounded(ctx,235,102,70,89,32,C.brown,C.ink,3);window(242,109,56,82);sign(200,53,140,40,'UNIVERSITY');
  for(const side of [-1,1]){ctx.save();if(side===1){ctx.translate(W,0);ctx.scale(-1,1)}
   rect(ctx,0,185,111,250,'#9b9f6b');tree(48,280,1.5);lamp(100,308,.8);
   shadow(47,392,43,7);rect(ctx,10,348,83,10,C.rust,C.ink);rect(ctx,10,366,83,11,C.brown,C.ink);line(ctx,[[18,376],[18,393]],C.ink,5);line(ctx,[[83,376],[83,393]],C.ink,5);ctx.restore()}
 }else if(w.id==='roastery'){
  rect(ctx,0,0,W,190,'#d2aa86');brick(0,0,W,182);
  line(ctx,[[0,18],[W,18]],C.brown,12);for(let i=0;i<4;i++){let x=42+i*116;
   rounded(ctx,x,39,74,137,29,gradient(ctx,x,0,x+74,0,[[0,'#8f4a29'],[.4,'#d49557'],[1,'#9b5835']]),C.ink,3);
   ellipse(ctx,x+37,42,37,12,'#dca369',C.ink,2);line(ctx,[[x+37,20],[x+37,39]],C.ink,7);ellipse(ctx,x+37,83,16,16,C.cream,C.ink,3);line(ctx,[[x+37,83],[x+43,74]],C.ink,2);rect(ctx,x+10,151,54,13,C.brown,C.ink)}
  sign(187,121,166,47,'ROASTERY','FRESH BATCHES');
  for(const side of [-1,1]){ctx.save();if(side===1){ctx.translate(W,0);ctx.scale(-1,1)}
   rounded(ctx,7,205,113,70,8,'#8c5a40',C.ink,3);ellipse(ctx,64,205,55,14,C.tan,C.ink,3);for(let i=0;i<3;i++){ellipse(ctx,28+i*34,243,13,18,C.tan,C.ink);line(ctx,[[24+i*34,228],[31+i*34,246]],C.brown,2)}
   shadow(36,416,36,8);shape(ctx,C.tan,C.ink,3,c=>{c.moveTo(15,347);c.lineTo(54,347);c.quadraticCurveTo(79,381,67,416);c.lineTo(5,416);c.quadraticCurveTo(-2,383,15,347)});label(ctx,'BEANS',35,389,12,C.brown);ctx.restore()}
 }else{
  rect(ctx,0,30,W,160,'#e4b379');brick(0,30,W,152);
  for(let x=0;x<W;x+=33)rect(ctx,x,17,17,39,C.rust);rect(ctx,0,51,W,6,C.ink);window(21,65,147,105);window(372,65,147,105);
  sign(180,58,180,79,'DRIVE-THRU','HOT COFFEE • OPEN');
  for(const side of [-1,1]){ctx.save();if(side===1){ctx.translate(W,0);ctx.scale(-1,1)}
   rounded(ctx,12,212,110,138,7,C.brown,C.ink,3);rect(ctx,19,220,96,122,C.cream,C.ink);
   ['COFFEE','LATTE','MOCHA'].forEach((t,i)=>{label(ctx,t,63,247+i*31,12,C.rust);line(ctx,[[28,253+i*31],[99,253+i*31]],C.tan,1)});rect(ctx,63,351,12,42,C.ink);ellipse(ctx,69,394,29,4,C.ink);
   rounded(ctx,22,439,38,54,10,C.rust,C.ink,2);rect(ctx,27,446,28,6,C.cream);ctx.restore()}
 }
 // Dark peripheral edge framing; sky and track remain warm and bright.
 const vignette=gradient(ctx,0,0,W,0,[[0,'#35211640'],[.17,'#35211600'],[.83,'#35211600'],[1,'#35211640']]);
 rect(ctx,0,0,W,H,vignette);
}
const worldScenery=WORLDS.map(w=>{const c=document.createElement('canvas');c.width=W;c.height=H;paintWorld(c.getContext('2d'),w);return c});
function roadPoint(t,offset){
 const p=t*t;return [W/2+offset*(26+126*p),horizon+(ground-horizon)*p]
}
function drawScene(index){
 const w=WORLDS[index],far=0,near=Math.sqrt((H-horizon)/(ground-horizon));
 g.drawImage(worldScenery[index],0,0);
 const road=w.id==='city'||w.id==='drive',edge=1.52;
 poly(g,[roadPoint(far,-edge),roadPoint(far,edge),roadPoint(near,edge),roadPoint(near,-edge)],w.floor[0],C.ink,2);
 const shift=(travel*.8)%(.075),tiles=road?2:6;
 for(let i=-1;i<16;i++){
   const a=Math.max(0,i*.075+shift),b=Math.min(near,(i+1)*.075+shift);if(b<=a)continue;
   if(!road)for(let j=0;j<tiles;j++){
     const left=-edge+j*(edge*2/tiles),right=left+edge*2/tiles;
     poly(g,[roadPoint(a,left),roadPoint(a,right),roadPoint(b,right),roadPoint(b,left)],w.floor[(i+j+Math.floor(travel*.8/.075)+1000)%2],null);
   }
   if((i+Math.floor(travel*.8/.075))%2===0)for(const x of [-.5,.5]){
     const width=road?.026:.014;poly(g,[roadPoint(a,x-width),roadPoint(a,x+width),roadPoint(b,x+width),roadPoint(b,x-width)],road?C.cream:'#63352262',null)
   }
 }
 // Lane boundaries correspond to the real hit zones; side curbs make the path legible.
 for(const x of [-1.49,1.49])line(g,[roadPoint(0,x),roadPoint(near,x)],w.trim,4);
 const fade=gradient(g,0,horizon,0,ground,[[0,'#f9edcf55'],[.35,'#f9edcf00'],[1,'#35211612']]);poly(g,[roadPoint(0,-edge),roadPoint(0,edge),roadPoint(near,edge),roadPoint(near,-edge)],fade,null);
 // Small pieces of scenery flow along the edges at perspective speed, not through lanes.
 for(let i=0;i<5;i++){const z=((i/5+travel*.38)%1),p=project(i%2?-1.82:1.82,z);if(z<.14)continue;
  g.save();g.translate(p.x,p.y);g.scale(p.s,p.s);
  ellipse(g,0,0,15,4,'#35211630');
  if(road){rect(g,-5,-27,10,26,w.accent,C.ink,1.5);rect(g,-6,-21,12,5,C.cream)}
  else if(w.id==='roastery'){poly(g,[[-8,-20],[8,-20],[12,0],[-12,0]],C.tan,C.ink,1.5);line(g,[[-5,-9],[5,-9]],C.brown,1)}
  else {poly(g,[[-9,-13],[9,-13],[7,0],[-7,0]],w.accent,C.ink,1.5);ellipse(g,-5,-17,5,10,C.sage,C.ink,1);ellipse(g,5,-20,5,12,'#9dac71',C.ink,1)}
  g.restore()
 }
 g.drawImage(grain,0,0)
}
function drawBackdrop(){
 if(sceneFade>0&&!reducedMotion()){
  drawScene(previousWorld);g.globalAlpha=1-sceneFade;drawScene(worldIndex);g.globalAlpha=1
 }else drawScene(worldIndex)
}
function drawThemedObstacle(type,w){
 const action=OBSTACLES[type].action;
 if(action==='dodge'){
   if(type==='counter'||type==='awning'){
     rect(g,-40,-53,80,53,w.trim,C.ink,3);rect(g,-44,-63,88,13,w.accent,C.ink,3);
     for(let i=0;i<3;i++)poly(g,[[-35+i*24,-48],[-23+i*24,-48],[-35+i*24,-20],[-47+i*24,-20]],C.cream,null);
     label(g,'DODGE',0,-72,15,C.ink);return
   }
   if(w.id==='city'){poly(g,[[-32,0],[-20,-55],[20,-55],[32,0]],w.accent,C.ink,3);rect(g,-32,-20,64,12,C.cream);rect(g,-38,-3,76,6,C.ink)}
   else if(w.id==='campus'){rect(g,-31,-53,62,53,w.accent,C.ink,3);rect(g,-20,-24,40,20,C.cream,C.ink);line(g,[[-20,-53],[-14,-63],[14,-63],[20,-53]],C.ink,5);line(g,[[-23,-38],[23,-38]],C.ink,2)}
   else if(w.id==='roastery'){poly(g,[[-25,-62],[25,-62],[33,0],[-33,0]],C.tan,C.ink,3);ellipse(g,0,-62,25,6,C.brown,C.ink);label(g,'BEANS',0,-31,13,C.brown)}
   else if(w.id==='drive'){poly(g,[[-25,-63],[25,-63],[33,0],[-33,0]],C.cream,C.ink,3);line(g,[[-12,-62],[-9,-76],[9,-76],[12,-62]],C.ink,4);label(g,'TO GO',0,-31,14,w.accent)}
   else {rect(g,-31,-61,62,61,w.accent,C.ink,3);for(let i=0;i<3;i++){rect(g,-25,-55+i*18,50,15,C.cream,C.ink);rect(g,-8,-50+i*18,16,3,C.ink)}}
   if(type==='stack'){rect(g,-30,-72,60,12,w.trim,C.ink);rect(g,-25,-85,50,12,C.cream,C.ink)}
   label(g,'DODGE',0,-91,13,C.ink)
 }else if(action==='jump'){
   if(type==='spill'){ellipse(g,0,-2,39,13,w.id==='roastery'?C.brown:'#778c8c',C.ink,2);ellipse(g,-10,-5,20,4,'#c1c8b5')}
   else if(w.id==='city'){rect(g,-12,-36,24,36,w.accent,C.ink);ellipse(g,0,-36,16,6,C.cream,C.ink);ellipse(g,-17,-20,8,8,w.accent,C.ink)}
   else if(w.id==='drive'){poly(g,[[-39,0],[-26,-17],[26,-17],[39,0]],w.trim,C.ink,2);line(g,[[-21,-8],[21,-8]],C.ink,3)}
   else {rect(g,-25,-25,50,10,w.accent,C.ink);line(g,[[-19,-16],[-24,0]],C.ink,4);line(g,[[19,-16],[24,0]],C.ink,4)}
   label(g,'JUMP',0,-44,13,C.ink)
 }
}

function drawObject(o){if(o.z<0||o.hit&&isPickup(o.type))return;const p=project(o.lane,o.z);g.save();g.translate(p.x,p.y);const size=o.type==='bean'?1.85:isPickup(o.type)?1.23:1.37;
  g.scale(p.s*(isPickup(o.type)?size:Math.min(size,1.20)),p.s*size);
  ellipse(g,0,3,isPickup(o.type)?13:32,isPickup(o.type)?3:6,'#35211635');
  if(o.type==='bean'){const hover=reducedMotion()?0:Math.sin(runPhase*.5+o.z*8)*3;g.translate(0,hover);g.rotate(-.45+(reducedMotion()?0:Math.sin(runPhase*.4+o.z*8)*.23));ellipse(g,0,-18,17,21,'#fff1b46b');ellipse(g,0,-18,12,16,'#ffc858',C.ink,3);ellipse(g,-4,-22,3,7,'#fff2b8');line(g,[[2,-31],[-3,-23],[3,-13],[0,-5]],C.brown,2.4);star(g,11,-30,4,C.cream)}
  else if(o.type==='shot'){ellipse(g,0,-8,16,4,C.ink);poly(g,[[-15,-34],[15,-34],[11,-10],[-11,-10]],C.gold,C.ink,2);ellipse(g,0,-34,15,5,C.cream,C.ink);star(g,0,-22,7,C.cream)}
  else if(Object.hasOwn(POWERUPS,o.type)){
    const item=POWERUPS[o.type];ellipse(g,0,-32,28,28,item.color,C.ink,3);
    if(o.type==='shield'){poly(g,[[-14,-47],[14,-47],[13,-28],[0,-17],[-13,-28]],C.cream,C.ink,2);star(g,0,-33,8,C.sage)}
    else if(o.type==='magnet'){line(g,[[-12,-43],[-12,-28],[0,-20],[12,-28],[12,-43]],C.rust,8);rect(g,-16,-46,8,7,C.cream);rect(g,8,-46,8,7,C.cream)}
    else {label(g,'2×',0,-25,26,C.ink)}
    label(g,item.label,0,-68,12,C.ink)
  }
  else if(o.world>0&&OBSTACLES[o.type])drawThemedObstacle(o.type,WORLDS[o.world]);
  else if(o.type==='spill'){ellipse(g,0,-2,39,12,C.brown,C.ink,2);ellipse(g,-10,-5,20,4,'#97542f');ellipse(g,42,-6,5,3,C.brown);label(g,'JUMP',0,-22,11,C.ink)}
  else if(o.type==='box'){rect(g,-31,-53,62,53,C.tan,C.ink,3);line(g,[[-29,-50],[29,-2]],C.brown,4);line(g,[[29,-50],[-29,-2]],C.brown,4);rect(g,-25,-40,50,27,C.cream,C.ink);label(g,'BEANS',0,-23,12,C.brown)}
  else if(o.type==='counter'){rect(g,-39,-52,78,52,C.rust,C.ink,3);rect(g,-43,-63,86,14,C.cream,C.ink,3);rect(g,-30,-40,60,26,C.brown,C.ink);label(g,'DODGE',0,-22,14,C.cream)}
  else if(o.type==='stool'){
    ellipse(g,0,-3,27,6,'#63352255');line(g,[[-14,-26],[-20,0]],C.ink,5);line(g,[[14,-26],[20,0]],C.ink,5);
    ellipse(g,0,-28,25,10,C.rust,C.ink,3);ellipse(g,0,-32,25,8,C.cream,C.ink,2);label(g,'JUMP',0,-47,12,C.ink)
  }else if(o.type==='awning'){
    rect(g,-36,-55,72,55,C.sage,C.ink,3);rect(g,-40,-66,80,17,C.rust,C.ink,3);
    for(let i=0;i<4;i++)rect(g,-37+i*19,-63,9,11,C.cream);
    rect(g,-26,-42,52,29,C.cream,C.ink);label(g,'DODGE',0,-23,13,C.ink)
  }else if(o.type==='stack'){
    rect(g,-31,-12,62,12,C.brown,C.ink);for(let i=0;i<3;i++){
      const y=-13-i*22;poly(g,[[-29,y-21],[29,y-21],[23,y],[-23,y]],i%2?C.rust:C.cream,C.ink,2);
      ellipse(g,0,y-21,29,5,C.gold,C.ink,2)
    }label(g,'CUPS',0,-43,14,C.ink)
  }
  g.restore();
}
function draw(){
  drawBackdrop();
  const sorted=objects.slice().sort((a,b)=>a.z-b.z);
  for(const o of sorted)if(o.z<playerDepth)drawObject(o);
  const p=project(visualLane,playerDepth),lift=jumpLift(jump),form=0;
  const phase=state==='run'?runPhase:0,bob=reducedMotion()||lift||form?0:Math.abs(Math.sin(phase))*5;
  const lean=reducedMotion()?0:(lane-visualLane)*.115;
  ellipse(g,p.x,p.y+8,40*(1-.35*lift/110),10*(1-.38*lift/110),'#35211644');
  ellipse(g,p.x,p.y+8,24*(1-.28*lift/110),5,'#35211640');
  if(state==='run'&&!reducedMotion()&&!lift){for(let i=0;i<3;i++){const t=(runPhase*.35+i*.31)%1;ellipse(g,p.x+(i-1)*19,p.y+7+t*18,3+t*3,2+t*2,'#fae0ad88')}}
  if(powers.shield>0)ellipse(g,p.x,p.y-lift-48,57,67,'#bfd6a035',POWERUPS.shield.color,3);
  if(powers.magnet>0)ellipse(g,p.x,p.y+4,64,13,'#a7ced333',POWERUPS.magnet.color,3);
  runner(g,p.x,p.y-lift-bob,1.23,phase,form,lean,lift/110);
  for(const o of sorted)if(o.z>=playerDepth)drawObject(o);
  for(const part of particles){g.globalAlpha=Math.min(1,part.life*2);star(g,part.x,part.y,3,part.color)}
  for(const f of floaters){g.globalAlpha=Math.min(1,f.life*3);g.strokeStyle=C.ink;g.lineWidth=3;g.font='bold 20px Georgia';g.textAlign='center';g.strokeText(f.text,f.x,f.y);label(g,f.text,f.x,f.y,20,f.color)}
  g.globalAlpha=1;
  if(impact&&!reducedMotion()){g.globalAlpha=impact*.6;rect(g,0,0,W,H,C.rust);g.globalAlpha=1}
}
function frame(t){
  const dt=last?Math.min(.05,(t-last)/1000):0;last=t;
  if(state==='countdown')updateCountdown(dt);
  else if(state==='run')update(dt);
  if(state==='run'||state==='over')tickEffects(dt);
  draw();requestAnimationFrame(frame)
}
// Portraits share the runner art and reflect the selected cosmetic.
function drawMascot(){
 const portrait=$('mascot'),m=portrait.getContext('2d'),character=CHARACTERS[preferences.character];
 portrait.width=440;portrait.height=292;m.scale(2,2);
 m.clearRect(0,0,220,146);ellipse(m,110,74,65,65,character.accent);
 star(m,32,38,13,C.rust);star(m,186,92,12,C.rust);star(m,184,31,7,C.cream);
 ellipse(m,110,129,58,8,'#63352233');runner(m,110,120,1.22,1.5,0,0,0,character)
}
for(const [key,character] of Object.entries(CHARACTERS)){
 const ctx=$('avatar-'+key).getContext('2d');ellipse(ctx,60,50,40,40,character.accent);
 ellipse(ctx,60,89,37,5,'#63352233');runner(ctx,60,84,.83,1.3,0,0,0,character,null)
}
for(const [id,item] of Object.entries(SHOP)){
 const ctx=$('shop-'+id).getContext('2d'),character=item.kind==='runner'?CHARACTERS[id]:CHARACTERS.depresso;
 ellipse(ctx,60,50,40,40,character.accent);runner(ctx,60,84,.83,1.3,0,0,0,character,item.kind==='accessory'?id:null)
}
for(let i=0;i<WORLDS.length;i++){
 const ctx=$('world-'+WORLDS[i].id).getContext('2d');
 ctx.drawImage(worldScenery[i],0,0,W,330,0,0,160,90)
}
drawMascot();refreshCharacters();menu();requestAnimationFrame(frame);
