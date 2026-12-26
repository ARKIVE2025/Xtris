/* XTRIX Board 7 — idle monitor sandbox (v368/v369 Luna; v370 version-4 console; v371 NPC goals; v372 in-world actor
   scale + how-to-play; v373 Screen 1 actionable moments; v374 CODE vision on all screens — exact game sprite alpha masks tinted as silhouettes only,
   no actual players/sprites, no game buttons on CODE screens; v375 distinct board CODE scenes + (i) info + click-screen idle automation, D.L. approved push).
   TEST / NOT APPROVED: developer space only (admin or Freed developer
   mode). No guest entry, no progression, no win/developer grant.
   Player is the Operator watching NPC sandboxes through monitors.
   Seen = earned: hack cycles pop DATA on that screen, a person
   reaching the phone flashes FREED. Phone TEXT spot stays locked,
   reserved for future player-to-player communication (no chat here). */
(function(g){
"use strict";
var SAVE_KEY='xtrix-board7-test-v1';
var MONITORS=[
 {id:'office',name:'OFFICE',cam:'CAM 01 · MERIDIAN',hue:'#46ff7a',prop:'desk'},
 {id:'hotel',name:'HOTEL',cam:'CAM 02 · SWITCHBOARD',hue:'#ffb340',prop:'desk'},
 {id:'vault',name:'VAULT',cam:'CAM 03 · SERVER VAULT',hue:'#37e0ff',prop:'rack'},
 {id:'roof',name:'ROOF',cam:'CAM 04 · PG ROOFTOP',hue:'#8fd0ff',prop:'antenna'},
 {id:'grid',name:'GRID ROOM',cam:'CAM 05 · CUT THE GRID',hue:'#ff5f6d',prop:'core'},
 {id:'modal',name:'MODAL WORLD',cam:'CAM 06 · MODAL',hue:'#c792ff',prop:'cube'}];
var MONITOR_COST=[0,150,1200,9000,60000,400000];
var GENS=[
 {id:'phone',name:'PHONE LINES',base:15,rate:0.2,note:'Goal 1 · Escape the System'},
 {id:'terminal',name:'TERMINALS',base:100,rate:1,note:'Goal 3 · Earn Write Access'},
 {id:'runner',name:'RUNNERS',base:1100,rate:8,note:'Goal 4 · Cut the System power grid'},
 {id:'chair',name:'CHAIR PROGRAMS',base:12000,rate:47,note:'Goal 2 · Learn real skills'},
 {id:'modal',name:'MODAL WORLDS',base:130000,rate:260,note:'Goal 5 · Free PG / become developer'}];
var OFFLINE_CAP_S=8*3600, WIN_FREED=555;
/* v371 D.L.: the NPCs' goals are the player's five core goals, in
   order, original Xtrix wording only. Each monitor tracks one person
   through all five; finishing Goal 5 frees them and the next person
   starts at Goal 1. Upgrades boost their matching goal. */
var NPC_GOALS=[
 {id:'escape',label:'1 · ESCAPE THE SYSTEM',gen:'phone'},
 {id:'learn',label:'2 · LEARN REAL SKILLS',gen:'chair'},
 {id:'write',label:'3 · EARN WRITE ACCESS',gen:'terminal'},
 {id:'grid',label:'4 · CUT THE SYSTEM POWER GRID',gen:'runner'},
 {id:'free',label:'5 · FREE PG / BECOME DEVELOPER',gen:'modal'}];
/* v373 D.L.: Screen 1 (Office) split into actionable moments from
   the Board-1-upgraded video — the Operator simulates assistance
   while the scene stays active: spot the person, clear the path
   (NPCs scatter), slow the Agent (scramble), open the escape
   phone, extract. Correct action in order advances the run;
   wrong action raises Trace. Last monitor maintain-the-System
   comes later, after Screen 1 (not built yet). */
var SCREEN1_MOMENTS=[
 {id:'spot',label:'SPOT THE PERSON',note:'Lock the camera on them'},
 {id:'clear',label:'CLEAR THE PATH',note:'NPCs scatter out of the way'},
 {id:'scramble',label:'SLOW THE AGENT',note:'Scramble Trace, Agent stalls'},
 {id:'phone',label:'OPEN THE PHONE',note:'Escape phone starts ringing'},
 {id:'extract',label:'EXTRACT',note:'Goal 1 done — they are out'}];
function freshScreen1(){return{moment:0,agent:0,assists:0,runs:0,caught:0};}
/* v375 D.L.: click a screen = idle automation for that screen. The
   Operator manages MANY people per screen, guiding players through
   that level multiplied by many users, so the work must automate:
   per-screen workers pull game-specific assist tasks from a queue,
   priorities decide order, rules auto-scramble/auto-hack/auto-buy. */
var SCREEN_TASKS=[
 ['SPOT THE PERSON','CLEAR THE PATH','SLOW THE AGENT','OPEN THE PHONE','EXTRACT'],
 ['CONNECT THE LINE','HIDE IN GRATE','WATCH THE DOOR','ROUTE THE CALL','ANSWER PHONE'],
 ['HACK TERMINAL','DODGE THE AGENT','STEAL WRITE ACCESS','WIPE THE LOG','OPEN VAULT'],
 ['CLEAR THE ROOF','MAKE THE JUMP','HOLD THE RELAY','CARRY THE SIGNAL','TRANSMIT'],
 ['ISOLATE THE FEED','PULL THE BREAKER','DRAIN THE CELLS','REROUTE PG CLEAR','CUT THE MAIN'],
 ['COPY THE BUG','DIAGNOSE IN CODE','TEST THE FIX','SUBMIT FOR REVIEW','SHIP THE CHANGE']];
var PRIORITIES=['balanced','goals','trace','data'];
function freshAuto(){return{on:true,workers:1,priority:'balanced',queue:[],gen:0,done:0,users:12};}
function freshAutomation(){return{screens:[freshAuto(),freshAuto(),freshAuto(),freshAuto(),freshAuto(),freshAuto()],
  autoScramble:true,autoHack:true,autoBuy:false};}
function workerPool(s){return 5+s.monitors+Math.floor((s.gens.runner||0)/2);}
function workersUsed(s){ensureAuto(s);return s.auto.screens.reduce(function(a,x){return a+x.workers;},0);}
function ensureAuto(s){if(!s.auto||typeof s.auto!=='object')s.auto=freshAutomation();
  if(!Array.isArray(s.auto.screens))s.auto.screens=[];
  for(var i=0;i<6;i++){var a=s.auto.screens[i];
    if(!a||typeof a!=='object'){s.auto.screens[i]=freshAuto();continue;}
    a.on=a.on!==false;a.workers=Math.max(0,Math.min(9,Math.round(a.workers)||0));
    if(PRIORITIES.indexOf(a.priority)<0)a.priority='balanced';
    if(!Array.isArray(a.queue))a.queue=[];
    a.queue=a.queue.filter(function(q){return q&&isFinite(q.task);}).slice(0,24);
    ['gen','done','users'].forEach(function(k){if(!isFinite(a[k])||a[k]<0)a[k]=k==='users'?12:0;});}
  ['autoScramble','autoHack','autoBuy'].forEach(function(k){
    if(typeof s.auto[k]!=='boolean')s.auto[k]=k!=='autoBuy';});
  return s.auto;}
function queueCap(a){return 6+a.workers*3;}
function taskScore(s,i,q){var a=s.auto.screens[i];
  if(a.priority==='trace')return q.trace*3+q.goal;
  if(a.priority==='data')return q.data*3+q.goal;
  if(a.priority==='goals')return q.goal*3+q.trace;
  return q.goal+q.trace+q.data;}
function sortQueue(s,i){var a=s.auto.screens[i];
  a.queue.sort(function(x,y){return taskScore(s,i,y)-taskScore(s,i,x);});}
function genTask(s,i){var a=s.auto.screens[i];a.gen++;
  var task=(a.gen-1)%5;
  return{task:task,label:SCREEN_TASKS[i][task],prog:0,
    goal:1+((a.gen+i)%3),trace:task===2?3:1+((a.gen*7+i)%3),
    data:1+((a.gen*3+i)%3),users:3+((a.gen*5+i*2)%9)};}
function assignWorker(s,i,delta){ensureAuto(s);var a=s.auto.screens[i];
  if(delta>0&&workersUsed(s)>=workerPool(s))return false;
  var n=Math.max(0,Math.min(9,a.workers+delta));
  if(n===a.workers)return false;a.workers=n;return true;}
function cyclePriority(s,i){ensureAuto(s);var a=s.auto.screens[i];
  a.priority=PRIORITIES[(PRIORITIES.indexOf(a.priority)+1)%PRIORITIES.length];
  sortQueue(s,i);return a.priority;}
/* Workers process the queue: each finished assist guides that many
   users through one step of the level — DATA in, goal progress up,
   Trace eased on trace tasks. Returns events for pops. */
function automationTick(s,dt,ev){
  ensureAuto(s);
  for(var i=0;i<s.monitors;i++){var a=s.auto.screens[i];
    a.users=12+i*18+s.totalFreed; /* many users on this level */
    if(!a.on||s.staticS[i]>0)continue;
    a.genT=(a.genT||0)+dt;
    while(a.genT>=2.2){a.genT-=2.2;
      if(a.queue.length<queueCap(a)){a.queue.push(genTask(s,i));sortQueue(s,i);}}
    if(a.workers<1||!a.queue.length)continue;
    var rate=dt*a.workers*0.22*(1+0.1*(s.gens.terminal||0));
    var q=a.queue[0];q.prog+=rate;
    while(q&&q.prog>=1){a.queue.shift();a.done++;
      var reward=Math.round((2+q.data*2)*mult(s));
      gain(s,reward);
      advanceNpc(s,i,0.012*q.goal*(1+q.users/12),ev);
      if(q.trace>=3)s.trace[i]=Math.max(0,s.trace[i]-6);
      if(ev)ev.push({type:'auto',monitor:i,amount:reward,label:q.label});
      q=a.queue[0];if(q)q.prog+=0;}}
  /* rules */
  if(s.auto.autoScramble)for(var j=0;j<s.monitors;j++)
    if(s.trace[j]>75&&s.data>=25){s.data-=25;s.trace[j]=Math.max(0,s.trace[j]-50);
      log(s,MONITORS[j].name+': auto-scramble fired (Trace rule).');
      if(ev)ev.push({type:'autoscramble',monitor:j});}
  if(s.auto.autoBuy){var best=null;
    GENS.forEach(function(x){var c=genCost(s,x.id);
      if(!best||c<best.c)best={id:x.id,c:c};});
    if(best&&s.data>=best.c*2)buyGen(s,best.id);}
}
function freshNpc(){return{goal:0,prog:0,done:0};}
function fresh(){return{data:0,totalData:0,freed:0,totalFreed:0,prestige:0,
  writeAccess:0,monitors:1,gens:{phone:0,terminal:0,runner:0,chair:0,modal:0},
  trace:[0,0,0,0,0,0],staticS:[0,0,0,0,0,0],cycle:[0,0,0,0,0,0],
  freedTimer:0,focus:0,zoom:false,win555:false,lastSeen:Date.now(),log:[],
  npc:[freshNpc(),freshNpc(),freshNpc(),freshNpc(),freshNpc(),freshNpc()],
  goalCounts:[0,0,0,0,0],seenHowTo:false,codeVision:true,screen1:freshScreen1(),
  auto:freshAutomation()};}
function mult(s){return 1+s.writeAccess*0.25;}
function dps(s){var r=0;GENS.forEach(function(x){r+=(s.gens[x.id]||0)*x.rate;});
  return r*mult(s)*(0.6+0.4*s.monitors);}
function genCost(s,id){var x=GENS.filter(function(y){return y.id===id;})[0];
  return Math.ceil(x.base*Math.pow(1.15,s.gens[id]||0));}
function freedInterval(s){return 90/Math.max(1,s.monitors*(1+(s.gens.phone||0)*0.15));}
function log(s,msg){s.log.unshift(msg);s.log=s.log.slice(0,6);}
function gain(s,n){s.data+=n;s.totalData+=n;}
function ensureNpc(s){if(!Array.isArray(s.npc))s.npc=[];
  for(var i=0;i<6;i++)if(!s.npc[i]||typeof s.npc[i]!=='object')s.npc[i]=freshNpc();
  if(!Array.isArray(s.goalCounts))s.goalCounts=[0,0,0,0,0];
  for(var j=0;j<5;j++)if(!isFinite(s.goalCounts[j]))s.goalCounts[j]=0;}
/* Advance one monitor's person through the five goals. Completing
   Goal 5 frees them (FREED +1) and starts the next person. */
function advanceNpc(s,i,amount,ev){
  ensureNpc(s);var n=s.npc[i];if(!(amount>0))return;
  n.prog+=amount;
  while(n.prog>=1){n.prog-=1;var g=n.goal;s.goalCounts[g]++;
    if(ev)ev.push({type:'goal',monitor:i,goal:g});
    log(s,MONITORS[i].name+': goal done — '+NPC_GOALS[g].label+'.');
    if(g>=4){n.goal=0;n.done++;s.freed++;s.totalFreed++;
      if(ev)ev.push({type:'freed',monitor:i,amount:1});
      log(s,MONITORS[i].name+': person freed. FREED '+s.totalFreed+'/'+WIN_FREED);
      if(s.totalFreed>=WIN_FREED&&!s.win555){s.win555=true;
        log(s,'555 FREED — test win state only. No developer grant (not approved).');}}
    else n.goal=g+1;}}
function npcRate(s,i){ensureNpc(s);var g=NPC_GOALS[s.npc[i].goal];
  return (5/freedInterval(s)/Math.max(1,s.monitors))*
    (1+0.25*(s.gens[g.gen]||0))*(1+Math.min(1,dps(s)*0.002));}
function ensureScreen1(s){if(!s.screen1||typeof s.screen1!=='object')s.screen1=freshScreen1();
  var m=s.screen1;m.moment=Math.max(0,Math.min(4,Math.round(m.moment)||0));
  ['agent','assists','runs','caught'].forEach(function(k){
    if(!isFinite(m[k])||m[k]<0)m[k]=0;});m.agent=Math.min(1,m.agent);return m;}
/* One Operator assist on Screen 1. Returns {ok,done,reward} or
   {ok:false} for a wrong/out-of-order action (Trace rises). */
function screen1Assist(s,action){
  var m=ensureScreen1(s),want=SCREEN1_MOMENTS[m.moment].id;
  if(action!==want){s.trace[0]=Math.min(100,s.trace[0]+6);
    log(s,'OFFICE: wrong assist — Trace up. Next: '+SCREEN1_MOMENTS[m.moment].label+'.');
    return{ok:false,want:want};}
  m.assists++;var reward=5+m.moment*5;gain(s,reward);
  if(action==='scramble'){m.agent=Math.max(0,m.agent-0.45);
    s.trace[0]=Math.max(0,s.trace[0]-35);}
  if(action==='extract'){m.runs++;m.moment=0;m.agent=0;
    advanceNpc(s,0,0.34,null);
    log(s,'OFFICE: extracted. Screen 1 run '+m.runs+' complete.');
    return{ok:true,done:true,reward:reward};}
  m.moment++;
  log(s,'OFFICE assist: '+SCREEN1_MOMENTS[m.moment-1].label+' done. Next: '+
    SCREEN1_MOMENTS[m.moment].label+'.');
  return{ok:true,done:false,reward:reward};}
/* Pure tick: returns events [{type:'data'|'freed'|'caught',monitor,amount}]
   so the UI can pop/flash exactly where it happened (seen = earned). */
function tick(s,dt){
  var ev=[];if(!(dt>0))return ev;dt=Math.min(dt,5);
  gain(s,dps(s)*dt);
  for(var i=0;i<s.monitors;i++){
    if(s.staticS[i]>0){s.staticS[i]=Math.max(0,s.staticS[i]-dt);continue;}
    s.cycle[i]+=dt*(0.25+dps(s)*0.01+s.gens.runner*0.02);
    s.trace[i]=Math.min(100,Math.max(0,s.trace[i]+dt*(0.55+s.monitors*0.12)-dt*0.35));
    if(s.cycle[i]>=1){s.cycle[i]-=1;var amt=Math.max(1,Math.round((2+dps(s)*0.5)*mult(s)));
      gain(s,amt);ev.push({type:'data',monitor:i,amount:amt});}
    advanceNpc(s,i,dt*npcRate(s,i),ev);
    if(i===0){var sm=ensureScreen1(s);
      if(sm.moment>=3)sm.agent=Math.max(0,sm.agent-dt*0.05);
      else if(sm.moment>0)sm.agent=Math.min(1,sm.agent+dt*(0.014+s.trace[0]*0.0003));
      if(sm.agent>=1){sm.agent=0;sm.moment=0;sm.caught++;
        s.trace[0]=Math.min(100,s.trace[0]+10);
        ev.push({type:'screen1caught',monitor:0});
        log(s,'OFFICE: Agent reached them — run reset. Assist faster.');}}
    if(s.trace[i]>=100){s.trace[i]=40;s.staticS[i]=20;s.cycle[i]=0;
      ev.push({type:'caught',monitor:i});log(s,MONITORS[i].name+': Runner caught — feed static, rebooting.');}
  }
  automationTick(s,dt,ev);
  if(s.auto.autoHack&&s.focus<s.monitors&&s.staticS[s.focus]<=0){
    s.hackT=(s.hackT||0)+dt;
    if(s.hackT>=4){s.hackT=0;var ha=manualHack(s);
      ev.push({type:'data',monitor:s.focus,amount:ha});}}
  return ev;
}
function manualHack(s){var amt=Math.max(1,Math.round(mult(s)*(1+dps(s)*0.02)));
  gain(s,amt);advanceNpc(s,s.focus,0.04,null);return amt;}
function buyGen(s,id){var c=genCost(s,id);if(s.data<c)return false;
  s.data-=c;s.gens[id]++;log(s,GENS.filter(function(x){return x.id===id;})[0].name+' level '+s.gens[id]+'.');
  ensureNpc(s);for(var i=0;i<s.monitors;i++)
    if(NPC_GOALS[s.npc[i].goal].gen===id)advanceNpc(s,i,0.08,null);
  return true;}
function buyMonitor(s){if(s.monitors>=6)return false;var c=MONITOR_COST[s.monitors];
  if(s.data<c)return false;s.data-=c;s.monitors++;
  log(s,'Monitor online: '+MONITORS[s.monitors-1].name+'.');return true;}
function emergency(s,kind){var i=s.focus;
  if(kind==='scramble'){if(s.data<25)return false;s.data-=25;s.trace[i]=Math.max(0,s.trace[i]-50);
    log(s,MONITORS[i].name+': trace scrambled.');advanceNpc(s,i,0.05,null);return true;}
  if(kind==='cut'){s.staticS[i]=10;s.trace[i]=0;log(s,MONITORS[i].name+': feed cut. The System loses the trail.');return true;}
  if(kind==='extract'){var c=100+s.totalFreed*10;if(s.data<c)return false;s.data-=c;
    ensureNpc(s);s.goalCounts[4]++;s.npc[i].done++;s.npc[i].goal=0;s.npc[i].prog=0;
    s.freed++;s.totalFreed++;s.trace[i]=Math.min(100,s.trace[i]+20);
    if(s.totalFreed>=WIN_FREED)s.win555=true;
    log(s,MONITORS[i].name+': emergency extract. FREED '+s.totalFreed+'/'+WIN_FREED);return true;}
  return false;}
function prestigeGain(s){return Math.floor(Math.sqrt(s.freed/10));}
function prestige(s){var gainWa=prestigeGain(s);if(gainWa<1)return false;
  var keep={totalFreed:s.totalFreed,totalData:s.totalData,prestige:s.prestige+1,
    writeAccess:s.writeAccess+gainWa,win555:s.win555,log:s.log,goalCounts:s.goalCounts,
    seenHowTo:s.seenHowTo,screen1:s.screen1,auto:s.auto};
  var n=fresh();Object.keys(keep).forEach(function(k){n[k]=keep[k];});
  Object.keys(n).forEach(function(k){s[k]=n[k];});
  log(s,'WRITE ACCESS +'+gainWa+' — monitors rebooted stronger.');return true;}
/* Capped offline progress at half rate; returns Luna's report or null. */
function offline(s,now){
  var away=Math.floor((now-(isFinite(s.lastSeen)?s.lastSeen:now))/1000);
  if(away<60)return null;
  var capped=Math.min(away,OFFLINE_CAP_S);
  var data=Math.floor(dps(s)*capped*0.5);
  var freed=Math.min(50,Math.floor(capped/freedInterval(s)*0.5));
  gain(s,data);ensureNpc(s);
  for(var k=0;k<freed;k++)advanceNpc(s,k%Math.max(1,s.monitors),5,null);
  if(s.totalFreed>=WIN_FREED)s.win555=true;
  s.lastSeen=now;
  return{awayS:away,cappedS:capped,data:data,freed:freed};}
function sanitize(raw){
  var s=fresh();if(!raw||typeof raw!=='object')return s;
  ['data','totalData','freed','totalFreed','prestige','writeAccess'].forEach(function(k){
    if(isFinite(raw[k])&&raw[k]>=0)s[k]=Math.min(raw[k],1e15);});
  s.monitors=Math.max(1,Math.min(6,Math.round(raw.monitors)||1));
  GENS.forEach(function(x){var v=raw.gens&&raw.gens[x.id];
    s.gens[x.id]=isFinite(v)?Math.max(0,Math.min(999,Math.round(v))):0;});
  ['trace','staticS','cycle'].forEach(function(k){
    if(Array.isArray(raw[k]))for(var i=0;i<6;i++)
      s[k][i]=isFinite(raw[k][i])?Math.max(0,Math.min(k==='trace'?100:60,raw[k][i])):0;});
  if(Array.isArray(raw.npc))for(var ni=0;ni<6;ni++){var rn=raw.npc[ni];
    if(rn&&typeof rn==='object'){s.npc[ni].goal=Math.max(0,Math.min(4,Math.round(rn.goal)||0));
      s.npc[ni].prog=isFinite(rn.prog)?Math.max(0,Math.min(0.999,rn.prog)):0;
      s.npc[ni].done=isFinite(rn.done)?Math.max(0,Math.round(rn.done)):0;}}
  if(Array.isArray(raw.goalCounts))for(var gi=0;gi<5;gi++)
    s.goalCounts[gi]=isFinite(raw.goalCounts[gi])?Math.max(0,Math.round(raw.goalCounts[gi])):0;
  s.seenHowTo=!!raw.seenHowTo;
  s.codeVision=raw.codeVision!==false;
  if(raw.screen1&&typeof raw.screen1==='object'){s.screen1=freshScreen1();
    s.screen1.moment=Math.max(0,Math.min(4,Math.round(raw.screen1.moment)||0));
    ['agent','assists','runs','caught'].forEach(function(k){
      if(isFinite(raw.screen1[k])&&raw.screen1[k]>=0)s.screen1[k]=raw.screen1[k];});
    s.screen1.agent=Math.min(1,s.screen1.agent);}
  if(raw.auto&&typeof raw.auto==='object'){s.auto=raw.auto;ensureAuto(s);}
  s.focus=Math.max(0,Math.min(s.monitors-1,Math.round(raw.focus)||0));
  s.win555=!!raw.win555||s.totalFreed>=WIN_FREED;
  s.lastSeen=isFinite(raw.lastSeen)?raw.lastSeen:Date.now();
  if(Array.isArray(raw.log))s.log=raw.log.slice(0,6).map(String);
  return s;}
var Pure={fresh:fresh,mult:mult,dps:dps,genCost:genCost,tick:tick,
  manualHack:manualHack,buyGen:buyGen,buyMonitor:buyMonitor,
  emergency:emergency,prestige:prestige,prestigeGain:prestigeGain,
  offline:offline,sanitize:sanitize,advanceNpc:advanceNpc,npcRate:npcRate,
  screen1Assist:screen1Assist,ensureScreen1:ensureScreen1,SCREEN1_MOMENTS:SCREEN1_MOMENTS,
  SCREEN_TASKS:SCREEN_TASKS,PRIORITIES:PRIORITIES,ensureAuto:ensureAuto,
  automationTick:automationTick,assignWorker:assignWorker,cyclePriority:cyclePriority,
  workerPool:workerPool,workersUsed:workersUsed,queueCap:queueCap,genTask:genTask,
  MONITORS:MONITORS,GENS:GENS,NPC_GOALS:NPC_GOALS,
  MONITOR_COST:MONITOR_COST,OFFLINE_CAP_S:OFFLINE_CAP_S,WIN_FREED:WIN_FREED};
if(typeof module!=='undefined'&&module.exports){module.exports=Pure;return;}

/* ---------------- UI (browser only) ----------------
   v370: D.L. version-4 image IS the console (identical look, full
   screen, contained whole over a darkened cover copy). Version-1
   Runner sprite strip animates in the Office monitor; the two
   generated sheets are NPCs inside monitors only — never Runners
   (Lock #5: existing male/female Runners stay the only Runners).
   Words live in the Luna panel (tap Luna portrait); the board
   itself carries only numeric chips. TEST / NOT APPROVED gate kept. */
var state=null,rootEl=null,canvas=null,ctx=null,raf=0,lastT=0,pops=[],report=null,saveT=0;
var ART={},hackFlash=0,panelOpen=false,layout=null;
/* pictured rects in version-4 image units (1672x941) */
var IMG_W=1672,IMG_H=941;
var MON_RECT=[[35,67,468,445],[498,67,901,445],[928,67,1338,445],
 [35,477,468,834],[498,477,901,834],[928,477,1338,834]];
var LUNA_RECT=[1392,92,1642,392],HACK_RECT=[1392,402,1642,548];
var ICON_RECT=[[1392,562,1508,682],[1522,562,1642,682],
 [1392,694,1508,814],[1522,694,1642,814]];
function artImg(name){return ART[name]&&ART[name].complete&&ART[name].naturalWidth?ART[name]:null;}
function loadArt(){
  function pack(){var a=g.XtrixBoard7Art;if(!a)return;
    Object.keys(a).forEach(function(k){var im=new Image();im.src=a[k];ART[k]=im;});}
  if(g.XtrixBoard7Art){pack();return;}
  var sc=document.createElement('script');sc.src='js/board7-art.js?v=374';
  sc.onload=pack;sc.onerror=function(){};document.head.appendChild(sc);}
var spriteCache={};
function sprite(entry){
  if(!entry||!entry.src)return null;
  if(!spriteCache[entry.src]){var im=new Image();im.src=entry.src;spriteCache[entry.src]=im;}
  var im=spriteCache[entry.src];
  return im.complete&&im.naturalWidth?{im:im,ax:entry.ax,ay:entry.ay}:null;}
function drawSprite(sp,x,floor,h,flip,alpha,refAy){
  if(!sp)return false;var scale=h/((refAy||sp.ay)*1.06),w=sp.im.naturalWidth*scale,hh=sp.im.naturalHeight*scale;
  ctx.save();if(alpha!=null)ctx.globalAlpha=alpha;
  if(flip){ctx.translate(x*2,0);ctx.scale(-1,1);}
  ctx.drawImage(sp.im,x-sp.ax*scale,floor-sp.ay*scale,w,hh);ctx.restore();return true;}
function drawArt(name,x,floor,h,flip,alpha){
  var im=artImg(name);if(!im)return false;
  var w=im.naturalWidth*h/im.naturalHeight;
  ctx.save();if(alpha!=null)ctx.globalAlpha=alpha;
  if(flip){ctx.translate(x*2,0);ctx.scale(-1,1);}
  ctx.drawImage(im,x-w/2,floor-h,w,h);ctx.restore();return true;}
/* v374 exact CODE silhouettes: tint the alpha mask of the SAME game
   sprite frame (Runner/NPC/Agent) flat cyan/green/red, exactly like
   Board 1 CODE vision derives silhouettes from sprite alpha. No
   painted player is shown — only the exact shape. Cached per frame. */
var maskCache={};
function maskOf(im,color){
  if(!im||!im.naturalWidth)return null;
  var key=(im.src||'')+'|'+color;
  if(maskCache[key])return maskCache[key];
  var c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;
  var x=c.getContext('2d');x.drawImage(im,0,0);
  x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,c.width,c.height);
  maskCache[key]=c;return c;}
function drawMaskSprite(sp,x,floor,h,flip,alpha,refAy,color){
  if(!sp)return false;var m=maskOf(sp.im,color);if(!m)return false;
  var scale=h/((refAy||sp.ay)*1.06),w=m.width*scale,hh=m.height*scale;
  ctx.save();if(alpha!=null)ctx.globalAlpha=alpha;
  ctx.shadowColor=color;ctx.shadowBlur=Math.max(3,h*0.05);
  if(flip){ctx.translate(x*2,0);ctx.scale(-1,1);}
  ctx.drawImage(m,x-sp.ax*scale,floor-sp.ay*scale,w,hh);ctx.restore();return true;}
function drawMaskArt(name,x,floor,h,flip,alpha,color){
  var im=artImg(name);if(!im)return false;var m=maskOf(im,color);if(!m)return false;
  var w=m.width*h/m.height;
  ctx.save();if(alpha!=null)ctx.globalAlpha=alpha;
  ctx.shadowColor=color;ctx.shadowBlur=Math.max(3,h*0.05);
  if(flip){ctx.translate(x*2,0);ctx.scale(-1,1);}
  ctx.drawImage(m,x-w/2,floor-h,w,h);ctx.restore();return true;}
function canOpen(){var f=g.XtrixFreed;if(!f)return false;
  return !!((f.isAdmin&&f.isAdmin())||(f.isFreed&&f.isFreed()&&f.developerMode&&f.developerMode()));}
function load(){try{return sanitize(JSON.parse(localStorage.getItem(SAVE_KEY)||'null'));}
  catch(e){return fresh();}}
function save(){if(!state)return;state.lastSeen=Date.now();
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));}catch(e){}
  var f=g.XtrixFreed;
  if(f&&f.backendApi&&f.isSignedIn&&f.isSignedIn()){
    f.backendApi('syncBoard7',{board7:{data:Math.floor(state.data),
      totalData:Math.floor(state.totalData),freed:state.freed,
      totalFreed:state.totalFreed,prestige:state.prestige,
      writeAccess:state.writeAccess,monitors:state.monitors,
      gens:state.gens,win555:state.win555}}).catch(function(){});}}
function fmt(n){if(n>=1e9)return (n/1e9).toFixed(2)+'B';if(n>=1e6)return (n/1e6).toFixed(2)+'M';
  if(n>=1e3)return (n/1e3).toFixed(1)+'K';return String(Math.floor(n));}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;
  if(text!=null)e.textContent=text;return e;}
/* contained identical image over darkened cover copy: full screen,
   nothing cropped, every monitor + Luna + HACK + icons visible */
function computeLayout(w,h){
  var s=Math.min(w/IMG_W,h/IMG_H);
  return{x:(w-IMG_W*s)/2,y:(h-IMG_H*s)/2,s:s,w:IMG_W*s,h:IMG_H*s};}
function rectPx(r){return[layout.x+r[0]*layout.s,layout.y+r[1]*layout.s,
  (r[2]-r[0])*layout.s,(r[3]-r[1])*layout.s];}
function inRect(px,py,r){var q=rectPx(r);
  return px>=q[0]&&px<=q[0]+q[2]&&py>=q[1]&&py<=q[1]+q[3];}
function cheapestGen(){var best=null;
  GENS.forEach(function(x){var c=genCost(state,x.id);
    if(!best||c<best.c)best={id:x.id,c:c};});return best;}
function build(){
  rootEl=el('div','b7-root');rootEl.id='board7Root';
  rootEl.setAttribute('role','dialog');rootEl.setAttribute('aria-label','Board 7 test');
  var style=el('style');style.textContent=
   '.b7-root{position:fixed;inset:0;z-index:900;background:#010604;color:#d6ffe0;'+
   'font-family:"Share Tech Mono",monospace}'+
   '.b7-canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:manipulation}'+
   '.b7-panel{position:absolute;top:0;right:0;bottom:0;width:min(300px,62vw);'+
   'overflow-y:auto;padding:10px;background:rgba(2,14,10,.96);'+
   'border-left:1px solid rgba(70,255,122,.55);display:none;flex-direction:column;gap:6px}'+
   '.b7-panel.open{display:flex}'+
   '.b7-btn{background:rgba(6,32,22,.92);color:#d6ffe0;border:1px solid rgba(70,255,122,.5);'+
   'border-radius:8px;font-family:inherit;padding:9px 8px;text-align:left;cursor:pointer;font-size:12px;white-space:pre-line}'+
   '.b7-btn:disabled{opacity:.38;cursor:default}'+
   '.b7-hackbtn{background:rgba(70,255,122,.28);text-align:center;font-size:16px;letter-spacing:.2em}'+
   '.b7-cap{font-size:11px;letter-spacing:.16em;color:#46ff7a}'+
   '.b7-log{font-size:11px;line-height:1.5;color:#9fd8ae}'+
   '.b7-report{color:#37e0ff;font-size:12px;border:1px solid rgba(55,224,255,.5);padding:7px}'+'.b7-howto{position:absolute;inset:0;display:none;align-items:center;justify-content:center;'+'background:rgba(1,8,5,.72);z-index:5;padding:12px}'+'.b7-howto.open{display:flex}'+'.b7-howto-card{width:min(560px,94vw);max-height:94vh;overflow-y:auto;'+'background:rgba(2,16,11,.97);border:1px solid rgba(70,255,122,.65);border-radius:12px;'+'padding:14px 16px;font-size:13px;line-height:1.55}'+'.b7-howto-card h2{margin:0 0 6px;font-size:16px;letter-spacing:.14em;color:#46ff7a}'+'.b7-howto-card ol{margin:6px 0;padding-left:20px}'+'.b7-howto-card .b7-btn{width:100%;text-align:center;margin-top:10px}'+'.b7-actions{position:absolute;left:0;right:0;bottom:0;display:none;gap:6px;padding:8px;z-index:4}'+'.b7-actions.open{display:flex}'+'.b7-actions .b7-btn{flex:1;text-align:center;font-size:11px;padding:12px 2px}'+'.b7-actions .b7-btn.next{border-color:#37e0ff;color:#bffcff;background:rgba(10,50,60,.92)}'+
   '.b7-info{position:absolute;top:8px;left:8px;z-index:6;width:34px;height:34px;border-radius:50%;'+'background:rgba(2,16,11,.92);color:#37e0ff;border:1.5px solid #37e0ff;font-family:inherit;'+'font-size:17px;font-style:italic;cursor:pointer}';
  rootEl.appendChild(style);
  canvas=el('canvas','b7-canvas');canvas.id='b7Canvas';rootEl.appendChild(canvas);
  ctx=canvas.getContext('2d');
  var panel=el('div','b7-panel');panel.id='b7Panel';rootEl.appendChild(panel);
  var how=el('div','b7-howto');how.id='b7HowTo';
  var card=el('div','b7-howto-card');
  var h2=el('h2',null,'HOW TO PLAY — BOARD 7');card.appendChild(h2);
  card.appendChild(el('div',null,'LUNA: You are the Operator. You watch people living inside 6 monitors. Help each person finish your five goals.'));
  var ol=el('ol');
  ['Tap HACK to earn DATA and push the focused person forward.',
   'Tap a monitor to open its idle automation: workers guide many users through that level for you. Zoom is in my panel. Tap a locked monitor to buy it.',
   'Tap my portrait (top right) for upgrades and help.',
   'Spend DATA on upgrades and new monitors. Upgrades push their matching goal.',
   'Icons: shield = scramble Trace, gear = my panel, chevrons = prestige, chip = buy cheapest upgrade.',
   'CODE vision on every screen: no actual players, no game buttons — cyan Runner, green NPC and red Agent silhouettes in code rain, like pressing CODE in the game. Toggle it in my panel.',
   'SCREEN 1 (Office): zoom in, then assist from my panel in order — SPOT, CLEAR PATH, SLOW AGENT, OPEN PHONE, EXTRACT. Wrong assist raises Trace. Do not let the Agent reach them.']
   .forEach(function(t){ol.appendChild(el('li',null,t));});
  card.appendChild(ol);
  card.appendChild(el('div','b7-cap','EACH PERSON MUST FINISH, IN ORDER:'));
  NPC_GOALS.forEach(function(gd){card.appendChild(el('div',null,gd.label));});
  card.appendChild(el('div',null,'Finish Goal 5 and that person is FREED (+1). The next person starts at Goal 1. Watch the G-chip and cyan bar on each monitor.'));
  var got=el('button','b7-btn b7-hackbtn','GOT IT — START WATCHING');
  got.onclick=function(){state.seenHowTo=true;save();how.className='b7-howto';};
  card.appendChild(got);how.appendChild(card);rootEl.appendChild(how);
  var infoBtn=el('button','b7-info','i');infoBtn.id='b7InfoBtn';
  infoBtn.setAttribute('aria-label','What is this button? Board 7 info');
  infoBtn.onclick=function(){var im=document.getElementById('b7Info');
    if(im)im.className='b7-howto open';};
  rootEl.appendChild(infoBtn);
  var info=el('div','b7-howto');info.id='b7Info';
  var icard=el('div','b7-howto-card');
  icard.appendChild(el('h2',null,'(i) WHAT IS THIS? — BOARD 7'));
  [['HACK (big green button)','Earn DATA now and push the focused person forward.'],
   ['Luna portrait','Opens my panel: upgrades, goals, automation, help.'],
   ['Shield icon','Scramble Trace on the focused screen (25 DATA).'],
   ['Gear icon','Opens my panel.'],
   ['Chevrons icon','Prestige: reset monitors for Write Access (needs 10 freed).'],
   ['Chip icon','Buy the cheapest upgrade you can afford.'],
   ['A monitor screen','Click it: focus that screen and open its idle automation — workers, queue, priority, rules. Zoom is in my panel.'],
   ['Locked monitor','Click to buy/open that screen with DATA.'],
   ['Cyan / green / red silhouettes','Runner / NPC / Agent in CODE vision. No actual players, no game buttons on CODE screens.'],
   ['Bars under a screen','Green = hack cycle, amber/red = Trace, cyan = goal progress.'],
   ['Numbers top-left','Your DATA, DATA per second, people freed. TEST = not approved for the game yet.'],
   ['(i) button','This list. HOW TO PLAY in my panel explains the goals.']]
   .forEach(function(r){icard.appendChild(el('div',null,'• '+r[0]+' — '+r[1]));});
  var igot=el('button','b7-btn b7-hackbtn','GOT IT');
  igot.onclick=function(){info.className='b7-howto';};
  icard.appendChild(igot);info.appendChild(icard);rootEl.appendChild(info);
  var acts=el('div','b7-actions');acts.id='b7Actions';
  SCREEN1_MOMENTS.forEach(function(mm){var b=el('button','b7-btn',mm.label);
    b.setAttribute('data-assist',mm.id);
    b.onclick=function(){doAssist(mm.id);};acts.appendChild(b);});
  rootEl.appendChild(acts);
  canvas.addEventListener('pointerup',function(e){
    var r=canvas.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;
    if(!layout)return;
    if(state.zoom){state.zoom=false;return;}
    if(inRect(px,py,LUNA_RECT)){panelOpen=!panelOpen;renderPanel();return;}
    if(inRect(px,py,HACK_RECT)){doHack();return;}
    for(var k=0;k<4;k++)if(inRect(px,py,ICON_RECT[k])){iconTap(k);return;}
    for(var i=0;i<6;i++)if(inRect(px,py,MON_RECT[i])){
      if(i>=state.monitors){if(buyMonitor(state)){save();renderPanel();}
        else pops.push({m:i,text:fmt(MONITOR_COST[i])+' DATA',t:0,color:'#ffb340'});}
      else{state.focus=i;panelOpen=true;renderPanel();} /* click screen = its idle automation */
      return;}
  });
  document.body.appendChild(rootEl);
}
function doAssist(action){var r=screen1Assist(state,action);
  pops.push({m:0,t:0,color:r.ok?'#37e0ff':'#ff5f6d',
    text:r.ok?(r.done?'EXTRACTED +'+r.reward:'+'+r.reward):'WRONG — TRACE UP'});
  save();renderPanel();}
function syncActions(){var a=document.getElementById('b7Actions');if(!a||!state)return;
  var open=state.zoom&&state.focus===0&&!state.codeVision; /* no game buttons on CODE screens */
  a.className='b7-actions'+(open?' open':'');
  if(open){var m=ensureScreen1(state).moment;
    Array.prototype.forEach.call(a.children,function(b,i){
      b.className='b7-btn'+(i===m?' next':'');});}}
function doHack(){hackFlash=1;var a=manualHack(state);
  pops.push({m:state.focus,text:'+'+a,t:0,color:'#46ff7a'});renderPanel();}
function iconTap(k){
  if(k===0){if(emergency(state,'scramble'))save();
    else pops.push({m:state.focus,text:'25',t:0,color:'#ffb340'});}
  else if(k===1){panelOpen=true;}
  else if(k===2){if(prestige(state))save();
    else pops.push({m:state.focus,text:'10 FREED',t:0,color:'#ffb340'});}
  else{var b=cheapestGen();
    if(b&&buyGen(state,b.id))save();
    else if(b)pops.push({m:state.focus,text:fmt(b.c),t:0,color:'#ffb340'});}
  renderPanel();}
function renderPanel(){
  var p=document.getElementById('b7Panel');if(!p)return;
  p.className='b7-panel'+(panelOpen?' open':'');p.innerHTML='';
  p.appendChild(el('div','b7-cap','BOARD 7 — OPERATOR CONSOLE · TEST / NOT APPROVED'));
  var hb=el('button','b7-btn','HOW TO PLAY');
  hb.onclick=function(){var hw=document.getElementById('b7HowTo');
    if(hw)hw.className='b7-howto open';};p.appendChild(hb);
  var cvb=el('button','b7-btn','CODE VISION: '+(state.codeVision?'ON':'OFF'));
  cvb.onclick=function(){state.codeVision=!state.codeVision;save();renderPanel();};
  p.appendChild(cvb);
  var lstat=state.trace[state.focus]>70?'TRACE CRITICAL — scramble (shield) or cut the feed.':
    state.staticS[state.focus]>0?'Feed static. Runner rebooting.':
    'Signal clean. Tap HACK, buy upgrades, free people.';
  p.appendChild(el('div','b7-log','LUNA · OPERATOR — '+lstat));
  if(report)p.appendChild(el('div','b7-report','LUNA: while you were gone ('+
    Math.round(report.cappedS/60)+' min counted) monitors earned +'+fmt(report.data)+
    ' DATA and freed '+report.freed+'.'));
  p.appendChild(el('div','b7-log','DATA '+fmt(state.data)+' (+'+fmt(dps(state))+'/s) · FREED '+
    state.totalFreed+'/'+WIN_FREED+' · WRITE ACCESS '+state.writeAccess+
    ' (x'+mult(state).toFixed(2)+') · MONITORS '+state.monitors+'/6'+
    (state.win555?' · 555 TEST WIN ONLY':'')));
  p.appendChild(el('div','b7-cap','NPC GOALS — YOUR FIVE GOALS, THEIR ROAD'));
  NPC_GOALS.forEach(function(gd,gi){
    p.appendChild(el('div','b7-log',(gi===state.npc[state.focus].goal?'▶ ':'✓ ')+
      gd.label+' — done x'+state.goalCounts[gi]));});
  p.appendChild(el('div','b7-log','FOCUSED PERSON ('+MONITORS[state.focus].name+'): '+
    NPC_GOALS[state.npc[state.focus].goal].label+' · '+
    Math.floor(state.npc[state.focus].prog*100)+'% · freed from here x'+
    state.npc[state.focus].done));
  for(var mi=0;mi<state.monitors;mi++)if(mi!==state.focus)
    p.appendChild(el('div','b7-log',MONITORS[mi].name+' person: '+
      NPC_GOALS[state.npc[mi].goal].label+' · '+
      Math.floor(state.npc[mi].prog*100)+'%'));
  var sm1=ensureScreen1(state);
  p.appendChild(el('div','b7-cap','SCREEN 1 ASSIST — OFFICE RUN (zoom Office for the scene)'));
  SCREEN1_MOMENTS.forEach(function(mm,mi){
    p.appendChild(el('div','b7-log',(mi<sm1.moment?'✓ ':mi===sm1.moment?'▶ ':'· ')+
      mm.label+' — '+mm.note));});
  p.appendChild(el('div','b7-log','Agent closing: '+Math.floor(sm1.agent*100)+
    '% · runs done '+sm1.runs+' · caught '+sm1.caught));
  var ab=el('button','b7-btn','ASSIST: '+SCREEN1_MOMENTS[sm1.moment].label);
  ab.onclick=function(){doAssist(SCREEN1_MOMENTS[ensureScreen1(state).moment].id);};
  p.appendChild(ab);
  /* v375 idle automation for the clicked/focused screen */
  ensureAuto(state);var au=state.auto.screens[state.focus];
  p.appendChild(el('div','b7-cap','IDLE AUTOMATION — '+MONITORS[state.focus].name+
    ' ('+au.users+' users on this level)'));
  p.appendChild(el('div','b7-log','Workers guide many users through this level: '+
    SCREEN_TASKS[state.focus].join(' → ')+'.'));
  var onb=el('button','b7-btn','AUTOMATION: '+(au.on?'ON':'OFF'));
  onb.onclick=function(){au.on=!au.on;save();renderPanel();};p.appendChild(onb);
  p.appendChild(el('div','b7-log','WORKERS here '+au.workers+' · pool '+
    workersUsed(state)+'/'+workerPool(state)+' · assists done '+au.done+
    ' · queue '+au.queue.length+'/'+queueCap(au)));
  var wrow=el('div');wrow.style.display='flex';wrow.style.gap='6px';
  var wm=el('button','b7-btn','− WORKER');wm.style.flex='1';wm.style.textAlign='center';
  wm.disabled=au.workers<1;
  wm.onclick=function(){if(assignWorker(state,state.focus,-1)){save();renderPanel();}};
  var wp=el('button','b7-btn','+ WORKER');wp.style.flex='1';wp.style.textAlign='center';
  wp.disabled=workersUsed(state)>=workerPool(state);
  wp.onclick=function(){if(assignWorker(state,state.focus,1)){save();renderPanel();}};
  wrow.appendChild(wm);wrow.appendChild(wp);p.appendChild(wrow);
  var prb=el('button','b7-btn','PRIORITY: '+au.priority.toUpperCase()+
    ' (tap: balanced → goals → trace → data)');
  prb.onclick=function(){cyclePriority(state,state.focus);save();renderPanel();};
  p.appendChild(prb);
  if(au.queue.length)au.queue.slice(0,5).forEach(function(q,qi){
    p.appendChild(el('div','b7-log',(qi===0?'▶ ':'· ')+q.label+' · '+q.users+
      ' users · '+Math.floor(Math.min(1,q.prog)*100)+'%'));});
  else p.appendChild(el('div','b7-log','Queue empty — assists arrive as users play.'));
  [['autoScramble','RULE auto-scramble Trace > 75 (25 DATA)'],
   ['autoHack','RULE auto-HACK focused screen'],
   ['autoBuy','RULE auto-buy cheapest upgrade (keeps 2x reserve)']].forEach(function(r){
    var rb2=el('button','b7-btn',r[1]+': '+(state.auto[r[0]]?'ON':'OFF'));
    rb2.onclick=function(){state.auto[r[0]]=!state.auto[r[0]];save();renderPanel();};
    p.appendChild(rb2);});
  var hack=el('button','b7-btn b7-hackbtn','HACK +'+fmt(Math.max(1,mult(state))));
  hack.onclick=doHack;p.appendChild(hack);
  p.appendChild(el('div','b7-cap','UPGRADES (chip icon buys cheapest)'));
  GENS.forEach(function(x){var c=genCost(state,x.id);
    var b=el('button','b7-btn',x.name+' Lv'+state.gens[x.id]+' — '+fmt(c)+' DATA\n'+x.note);
    b.disabled=state.data<c;b.onclick=function(){if(buyGen(state,x.id)){save();renderPanel();}};
    p.appendChild(b);});
  if(state.monitors<6){var mc=MONITOR_COST[state.monitors];
    var mb=el('button','b7-btn','MONITOR '+(state.monitors+1)+' · '+
      MONITORS[state.monitors].name+' — '+fmt(mc)+' DATA');
    mb.disabled=state.data<mc;mb.onclick=function(){if(buyMonitor(state)){save();renderPanel();}};
    p.appendChild(mb);}
  p.appendChild(el('div','b7-cap','FOCUSED: '+MONITORS[state.focus].name+
    ' (shield = scramble, chevrons = prestige)'));
  [['scramble','SCRAMBLE TRACE (25)'],['cut','CUT FEED'],
   ['extract','EXTRACT PERSON ('+fmt(100+state.totalFreed*10)+')']].forEach(function(a){
    var b=el('button','b7-btn',a[1]);
    b.onclick=function(){if(emergency(state,a[0])){save();renderPanel();}};
    p.appendChild(b);});
  var pg=prestigeGain(state);
  var pb=el('button','b7-btn','PRESTIGE — WRITE ACCESS +'+pg+' (needs 10 freed this run)');
  pb.disabled=pg<1;pb.onclick=function(){if(prestige(state)){save();renderPanel();}};
  p.appendChild(pb);
  var zb=el('button','b7-btn',state.zoom?'SHOW MONITOR WALL':'ZOOM FOCUSED MONITOR');
  zb.onclick=function(){state.zoom=!state.zoom;renderPanel();};p.appendChild(zb);
  var cb=el('button','b7-btn','CLOSE PANEL');
  cb.onclick=function(){panelOpen=false;renderPanel();};p.appendChild(cb);
  var xb=el('button','b7-btn','EXIT TEST');xb.onclick=close;p.appendChild(xb);
  var rb=el('button','b7-btn','RESET TEST SAVE');
  rb.onclick=function(){state=fresh();report=null;save();renderPanel();};p.appendChild(rb);
  var lg=el('div','b7-log');lg.innerHTML=state.log.map(function(m){
    return m.replace(/</g,'&lt;');}).join('<br>');p.appendChild(lg);
}
function chip(text,x,y,color,alignRight){
  ctx.font='bold 12px monospace';var w=ctx.measureText(text).width+14;
  var bx=alignRight?x-w:x;
  ctx.fillStyle='rgba(1,10,6,.78)';ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(bx,y,w,20,6);else ctx.rect(bx,y,w,20);ctx.fill();
  ctx.strokeStyle=color||'rgba(70,255,122,.6)';ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle='#d6ffe0';ctx.fillText(text,bx+7,y+14);}
/* NPCs from the two generated sheets + existing Runner, inside one
   pictured monitor. NPCs are never Runners (Lock #5). */
/* v372 D.L.: "The NPCs are too large. And we are watching them in
   the world they are in. We don't need full images." Actors now sit
   small and deep inside each pictured scene — Runner ~30% of the
   monitor height, NPCs ~27%, feet on the scene floor above the
   bars, narrow walk band, soft shadow. Zoom caps the same scale so
   nobody turns full-screen. NPCs are never Runners (Lock #5). */
var FLOOR_Y=[0.90,0.88,0.90,0.84,0.90,0.88];
var ACTOR_SCALE={runner:0.30,npc:0.27,agent:0.31};
function actorH(q,kind){return Math.min(q[3]*ACTOR_SCALE[kind],q[2]*0.24);}
function shadow(x,floor,w){ctx.save();ctx.fillStyle='rgba(0,0,0,.45)';
  ctx.beginPath();ctx.ellipse(x,floor+2,w,Math.max(2,w*0.22),0,0,7);ctx.fill();ctx.restore();}

/* v374 D.L. screenshot: CODE vision shows NO actual players/sprites
   and NO game buttons — flat silhouettes only in code rain:
   cyan Runner, green NPC, red Agent/host, feet on the ground line. */
var SIL_COLOR={runner:'#1fd4f2',npc:'#2ee66b',agent:'#ff4a3d'};
function drawSilhouette(x,floor,h,kind,flip,phase,alpha){
  var c=SIL_COLOR[kind],dir=flip?-1:1,sw=Math.sin(phase),sw2=Math.sin(phase+Math.PI);
  ctx.save();ctx.globalAlpha=alpha==null?1:alpha;
  ctx.fillStyle=c;ctx.strokeStyle=c;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.shadowColor=c;ctx.shadowBlur=Math.max(3,h*0.05);
  var hipY=floor-h*0.48,shY=floor-h*0.80,headY=floor-h*0.93;
  /* legs: hip -> knee -> foot, walking swing, feet on the line */
  ctx.lineWidth=Math.max(2,h*0.09);
  [[sw,1],[sw2,-1]].forEach(function(L){
    var fx=x+dir*L[0]*h*0.13,kx=x+dir*(L[0]*0.28+0.04)*h,ky=floor-h*0.25;
    ctx.beginPath();ctx.moveTo(x,hipY);ctx.lineTo(kx,ky);ctx.lineTo(fx,floor);ctx.stroke();
    ctx.beginPath();ctx.moveTo(fx,floor);ctx.lineTo(fx+dir*h*0.09,floor);ctx.stroke();});
  /* torso: Runner long coat, NPC plain, Agent suit */
  var flare=kind==='runner'?0.15:kind==='agent'?0.105:0.095;
  var hemY=kind==='runner'?floor-h*0.34:hipY+h*0.03;
  ctx.beginPath();
  ctx.moveTo(x-dir*h*0.02,shY);
  ctx.lineTo(x+dir*h*0.10,shY+h*0.02);
  ctx.lineTo(x+dir*h*flare,hemY);
  ctx.lineTo(x-dir*h*flare,hemY);
  ctx.lineTo(x-dir*h*0.10,shY+h*0.02);
  ctx.closePath();ctx.fill();
  /* arms swinging opposite the legs */
  ctx.lineWidth=Math.max(2,h*0.06);
  [[sw2],[sw]].forEach(function(A,ai){
    var hx=x+dir*(A[0]*0.16+(ai?0.03:0.10))*h,hy=floor-h*0.52;
    ctx.beginPath();ctx.moveTo(x+dir*h*0.04,shY+h*0.05);
    ctx.lineTo(x+dir*h*0.10,floor-h*0.66);ctx.lineTo(hx,hy);ctx.stroke();});
  /* head (+ Runner hair mass, Agent flat top) */
  ctx.beginPath();ctx.arc(x+dir*h*0.02,headY,h*0.068,0,7);ctx.fill();
  if(kind==='runner'){ctx.beginPath();
    ctx.ellipse(x-dir*h*0.055,headY+h*0.04,h*0.04,h*0.085,dir*0.3,0,7);ctx.fill();}
  if(kind==='agent'){ctx.beginPath();ctx.arc(x+dir*h*0.02,headY-h*0.015,h*0.07,Math.PI,0);ctx.fill();}
  ctx.restore();
}

/* Each Board 7 screen is a represented board: in CODE view its
   sprites/gameplay read as silhouettes + line props of THAT board —
   Office desks/phone, Hotel doors/grates, Vault server racks,
   Rooftop skyline/gap/phone, Grid power core/stations, Modal room. */
function drawCodeProps(i,q,t){
  if(!state.codeVision)return;
  var x=q[0],y=q[1],w=q[2],h=q[3],floor=y+h*FLOOR_Y[i];
  ctx.save();ctx.beginPath();ctx.rect(x+6,y+6,w-12,h-12);ctx.clip();
  var accent=MONITORS[i].hue;
  ctx.strokeStyle=accent;ctx.globalAlpha=0.85;ctx.lineWidth=Math.max(1.4,h*0.009);
  ctx.strokeRect(x+8,y+8,w-16,h-16);ctx.globalAlpha=1;
  ctx.strokeStyle='rgba(70,255,122,.55)';ctx.lineWidth=Math.max(1,h*0.006);
  function rect(fx,fy,fw,fh){ctx.strokeRect(x+w*fx,y+h*fy,w*fw,h*fh);}
  function line(fx,fy,fx2,fy2){ctx.beginPath();ctx.moveTo(x+w*fx,y+h*fy);
    ctx.lineTo(x+w*fx2,y+h*fy2);ctx.stroke();}
  if(i===0){ /* office: desks + escape phone */
    [0.10,0.42,0.72].forEach(function(fx){rect(fx,0.66,0.18,0.05);
      line(fx+0.02,0.71,fx+0.02,0.88);line(fx+0.16,0.71,fx+0.16,0.88);
      rect(fx+0.05,0.56,0.08,0.09);});
    rect(0.90,0.58,0.05,0.30);
    /* elevator bank + cubicle walls: Meridian office only */
    rect(0.02,0.30,0.09,0.58);line(0.065,0.30,0.065,0.88);
    [0.24,0.56].forEach(function(fx){line(fx,0.52,fx,0.88);line(fx,0.52,fx+0.14,0.52);});
    ctx.strokeStyle=accent;rect(0.875,0.52,0.10,0.40);ctx.strokeStyle='rgba(70,255,122,.55)';
  }else if(i===1){ /* switchboard hotel: doors + grate hides */
    [0.10,0.34,0.58,0.80].forEach(function(fx){rect(fx,0.42,0.14,0.46);
      ctx.beginPath();ctx.arc(x+w*(fx+0.11),y+h*0.66,Math.max(2,h*0.012),0,7);ctx.stroke();});
    [0.22,0.70].forEach(function(fx){for(var g2=0;g2<4;g2++)
      line(fx,0.84+g2*0.018,fx+0.10,0.84+g2*0.018);});
    /* switchboard wall: patch cords between jacks — hotel only */
    ctx.strokeStyle=accent;
    for(var j2=0;j2<7;j2++){var jx=0.08+j2*0.13;
      ctx.beginPath();ctx.arc(x+w*jx,y+h*0.20,Math.max(2,h*0.014),0,7);ctx.stroke();
      ctx.beginPath();ctx.moveTo(x+w*jx,y+h*0.20);
      ctx.quadraticCurveTo(x+w*(jx+0.05),y+h*0.34,x+w*(jx+0.10),y+h*0.20);ctx.stroke();}
    ctx.strokeStyle='rgba(70,255,122,.55)';
  }else if(i===2){ /* server vault: racks + terminal */
    [0.08,0.30,0.52,0.74].forEach(function(fx,ri){rect(fx,0.30,0.16,0.58);
      for(var r2=0;r2<6;r2++){line(fx+0.02,0.38+r2*0.08,fx+0.14,0.38+r2*0.08);
        ctx.fillStyle=(r2+ri)%3?'rgba(70,255,122,.8)':'rgba(255,179,64,.9)';
        ctx.fillRect(x+w*(fx+0.115),y+h*(0.355+r2*0.08),Math.max(2,w*0.012),Math.max(2,h*0.012));}});
    /* laser grid across the vault aisle — vault only */
    ctx.strokeStyle='rgba(255,95,109,.75)';
    for(var lz=0;lz<4;lz++)line(0.04,0.36+lz*0.13,0.96,0.30+lz*0.13);
    ctx.strokeStyle='rgba(70,255,122,.55)';
  }else if(i===3){ /* rooftop: skyline, gap, ringing phone */
    [0.04,0.16,0.30,0.62,0.76,0.88].forEach(function(fx,bi){
      rect(fx,0.30+((bi*37)%20)/100,0.10,0.58-((bi*37)%20)/100);});
    line(0.02,0.88,0.42,0.88);line(0.58,0.88,0.98,0.88); /* the gap */
    line(0.42,0.88,0.42,0.96);line(0.58,0.88,0.58,0.96);
    rect(0.90,0.60,0.05,0.28);
    /* antenna + relay dish + rain — rooftop only */
    line(0.50,0.88,0.50,0.34);line(0.42,0.44,0.58,0.44);line(0.45,0.54,0.55,0.54);
    ctx.strokeStyle=accent;ctx.beginPath();
    ctx.arc(x+w*0.50,y+h*0.30,h*0.07,Math.PI*0.15,Math.PI*0.85);ctx.stroke();
    ctx.strokeStyle='rgba(143,208,255,.5)';
    for(var rn=0;rn<14;rn++){var rx2=0.05+((rn*61)%88)/100,ry2=0.12+((rn*37)%40)/100;
      line(rx2,ry2,rx2-0.012,ry2+0.07);}
    ctx.strokeStyle='rgba(70,255,122,.55)'; /* cut the grid: power core + five stations */
    ctx.beginPath();ctx.arc(x+w*0.5,y+h*0.52,h*0.20,0,7);ctx.stroke();
    ctx.beginPath();ctx.arc(x+w*0.5,y+h*0.52,h*(0.10+0.02*Math.sin(t*3)),0,7);ctx.stroke();
    [0.10,0.28,0.46,0.64,0.82].forEach(function(fx,si){
      rect(fx,0.76,0.09,0.12);
      ctx.strokeStyle=si<2?'rgba(55,224,255,.9)':'rgba(70,255,122,.55)';
      line(fx+0.045,0.76,0.5,0.52);ctx.strokeStyle='rgba(70,255,122,.55)';});
    /* Board 6 room doors north / far right / bottom right — grid only */
    ctx.strokeStyle=accent;
    rect(0.46,0.08,0.08,0.20);rect(0.90,0.34,0.07,0.26);rect(0.86,0.66,0.09,0.22);
    ctx.strokeStyle='rgba(70,255,122,.55)';
    line(0.5,0.32,0.5,0.40);line(0.90,0.47,0.70,0.50);line(0.86,0.77,0.66,0.62);
  }else{ /* modal: simulation room inside the room */
    var cx=x+w*0.5,cy=y+h*0.52,R=h*0.30;
    ctx.beginPath();
    for(var k=0;k<6;k++){var a=Math.PI/3*k+Math.PI/6;
      var px=cx+Math.cos(a)*R*1.25,py=cy+Math.sin(a)*R;
      if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}
    ctx.closePath();ctx.stroke();
    rect(0.38,0.62,0.24,0.26);line(0.5,0.62,0.5,0.40);
    ctx.beginPath();ctx.arc(cx,cy-h*0.10,h*0.05,0,7);ctx.stroke();
    /* the Chair + orbiting test worlds — modal only */
    ctx.strokeStyle=accent;
    line(0.5,0.88,0.5,0.74);line(0.42,0.88,0.58,0.88);
    ctx.beginPath();ctx.ellipse(cx,cy,R*1.45,R*0.42,-0.25,0,7);ctx.stroke();
    [0.14,0.86].forEach(function(fx){ctx.beginPath();
      ctx.arc(x+w*fx,y+h*0.30,h*0.055,0,7);ctx.stroke();});
    ctx.strokeStyle='rgba(70,255,122,.55)';
  }
  ctx.restore();
}
function drawActors(i,q,t){
  var x=q[0],y=q[1],w=q[2],h=q[3],floor=y+h*FLOOR_Y[i];
  var ph=actorH(q,'runner'),nh=actorH(q,'npc');
  ctx.save();ctx.beginPath();ctx.rect(x+6,y+6,w-12,h-12);ctx.clip();
  drawCodeProps(i,q,t); /* represented board, silhouette props */
  /* NPC pair living in the scene, opposite phases, deep in frame */
  var n1x=x+w*(0.34+Math.sin(t*0.45+i*2.1)*0.10);
  var n2x=x+w*(0.66+Math.sin(t*0.38+i*1.3+2)*0.10);
  shadow(n1x,floor,nh*0.30);shadow(n2x,floor,nh*0.30);
  if(state.codeVision){
    if(!drawMaskArt('npcM'+(Math.floor(t*3+i)%4),n1x,floor,nh,Math.cos(t*0.45+i*2.1)<0,0.95,SIL_COLOR.npc))
      drawSilhouette(n1x,floor,nh,'npc',Math.cos(t*0.45+i*2.1)<0,t*5+i,0.95);
    if(!drawMaskArt('npcF'+(Math.floor(t*3+i+2)%4),n2x,floor,nh,Math.cos(t*0.38+i*1.3+2)<0,0.95,SIL_COLOR.npc))
      drawSilhouette(n2x,floor,nh,'npc',Math.cos(t*0.38+i*1.3+2)<0,t*5+i+2,0.95);
  }else{
    drawArt('npcM'+(Math.floor(t*3+i)%4),n1x,floor,nh,Math.cos(t*0.45+i*2.1)<0,0.95);
    drawArt('npcF'+(Math.floor(t*3+i+2)%4),n2x,floor,nh,Math.cos(t*0.38+i*1.3+2)<0,0.95);
  }
  /* Runner: Office uses version-1 sprite strip; others existing sheets */
  var rx=x+w*(0.5+Math.sin(t*0.7+i*1.7)*0.18),flip=Math.cos(t*0.7+i*1.7)<0;
  shadow(rx,floor,ph*0.32);
  if(state.codeVision){
    var masked=false;
    if(i===0)masked=drawMaskArt(state.cycle[i]>0.72?'sprite-hack':'sprite'+(Math.floor(t*7)%8),rx,floor,ph,flip,1,SIL_COLOR.runner);
    else{var rs2=g.XtrixRunnerSprites&&(i%2?g.XtrixRunnerSprites.runnerF:g.XtrixRunnerSprites.runnerM);
      var pose2=state.cycle[i]>0.72?'hack':state.cycle[i]>0.45?'search':state.trace[i]>70?'crouch':'walk';
      masked=drawMaskSprite(rs2&&sprite(rs2[pose2]||rs2.idle),rx,floor,ph,flip,1,228,SIL_COLOR.runner);}
    if(!masked)drawSilhouette(rx,floor,ph,'runner',flip,t*6+i,1);
  }else if(i===0){
    var fr=state.cycle[i]>0.72?'sprite-hack':'sprite'+(Math.floor(t*7)%8);
    drawArt(fr,rx,floor,ph,flip,1);
  }else{
    var rs=g.XtrixRunnerSprites&&(i%2?g.XtrixRunnerSprites.runnerF:g.XtrixRunnerSprites.runnerM);
    var pose=state.cycle[i]>0.72?'hack':state.cycle[i]>0.45?'search':
      state.trace[i]>70?'crouch':'walk';
    var rsp=rs&&sprite(rs[pose]||rs.idle);
    drawSprite(rsp,rx,floor,ph,flip,1,228);
  }
  if(state.trace[i]>35){
    var ax=x+w*(0.5+Math.sin(t*0.7+i*1.7-0.9)*0.18);
    shadow(ax,floor,actorH(q,'agent')*0.32);
    if(state.codeVision){
      var asp2=g.XtrixAgentSprites&&sprite(state.trace[i]>70?g.XtrixAgentSprites.chase:g.XtrixAgentSprites.walk);
      if(!drawMaskSprite(asp2,ax,floor,actorH(q,'agent'),Math.cos(t*0.7+i*1.7-0.9)<0,1,244,SIL_COLOR.agent))
        drawSilhouette(ax,floor,actorH(q,'agent'),'agent',Math.cos(t*0.7+i*1.7-0.9)<0,t*6+i,1);}
    else{
      var asp=g.XtrixAgentSprites&&sprite(state.trace[i]>70?g.XtrixAgentSprites.chase:g.XtrixAgentSprites.walk);
      drawSprite(asp,ax,floor,actorH(q,'agent'),Math.cos(t*0.7+i*1.7-0.9)<0,1,244);}}
  ctx.restore();
}
/* v373 Screen 1 scene: empty Board-1-upgraded office background
   layer, cut sprites animated over it while the user plays.
   Runner advances desk-to-phone as moments complete; NPCs scatter
   after CLEAR; Agent stalls/glitches after SLOW; phone rings
   after OPEN. Small in-world scale on the wall, larger in zoom. */
function drawScreen1(q,t,zoomed){
  var x=q[0],y=q[1],w=q[2],h=q[3],m=ensureScreen1(state);
  var bg=artImg('screen1');
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  if(bg){var sc=Math.max(w/bg.naturalWidth,h/bg.naturalHeight);
    ctx.drawImage(bg,x+(w-bg.naturalWidth*sc)/2,y+(h-bg.naturalHeight*sc)/2,
      bg.naturalWidth*sc,bg.naturalHeight*sc);}
  if(state.codeVision){drawCodeVision(q,t,0);drawCodeProps(0,q,t);} /* dark code world, silhouettes on top */
  var floor=y+h*(zoomed?0.86:0.88);
  var ph=h*(zoomed?0.52:0.34),nh=ph*0.88;
  var prog=[0.16,0.34,0.52,0.70,0.84][m.moment];
  var rx=x+w*prog,running=m.moment<4;
  /* NPC pair: living in scene, scatter to the sides after CLEAR */
  var scat=m.moment>=2?0.16:0;
  var n1x=x+w*(0.36-scat+Math.sin(t*0.6)*0.015);
  var n2x=x+w*(0.60+scat*0.4+Math.sin(t*0.5+2)*0.015);
  shadow(n1x,floor,nh*0.3);shadow(n2x,floor,nh*0.3);
  if(state.codeVision){
    if(!drawMaskArt('npcF'+(Math.floor(t*3)%4),n1x,floor,nh,m.moment>=2,0.96,SIL_COLOR.npc))
      drawSilhouette(n1x,floor,nh,'npc',m.moment>=2,t*5,0.96);
    if(!drawMaskArt('npcM'+(Math.floor(t*3+2)%4),n2x,floor,nh,false,0.96,SIL_COLOR.npc))
      drawSilhouette(n2x,floor,nh,'npc',false,t*5+2,0.96);
  }else{
    drawArt('npcF'+(Math.floor(t*3)%4),n1x,floor,nh,m.moment>=2,0.96);
    drawArt('npcM'+(Math.floor(t*3+2)%4),n2x,floor,nh,false,0.96);
  }
  /* Agent behind: closes with pressure, stalls after SLOW */
  var ax=x+w*Math.max(0.05,prog-0.20+m.agent*0.13);
  shadow(ax,floor,ph*0.32);
  if(state.codeVision){
    var sasp=g.XtrixAgentSprites&&sprite(m.moment>=3?g.XtrixAgentSprites.walk:g.XtrixAgentSprites.chase);
    if(!drawMaskSprite(sasp,ax,floor,ph*0.98,false,m.moment>=3?(Math.sin(t*14)>0?0.55:0.9):1,244,SIL_COLOR.agent))
      drawSilhouette(ax,floor,ph*0.98,'agent',false,t*6,
        m.moment>=3?(Math.sin(t*14)>0?0.55:0.9):1);}
  else{
    var asp=g.XtrixAgentSprites&&sprite(m.moment>=3?g.XtrixAgentSprites.walk:g.XtrixAgentSprites.chase);
    drawSprite(asp,ax,floor,ph*0.98,false,m.moment>=3?(Math.sin(t*14)>0?0.55:0.9):1,244);
  }
  /* Runner: version-1 cut sprite strip, run cycle while playing */
  shadow(rx,floor,ph*0.32);
  if(state.codeVision){
    var sfr=m.moment>=3&&Math.sin(t*2)>0.6?'sprite-hack':'sprite'+(Math.floor(t*(running?9:4))%8);
    if(!drawMaskArt(sfr,rx,floor-Math.abs(Math.sin(t*9))*h*0.008,ph,false,1,SIL_COLOR.runner))
      drawSilhouette(rx,floor-Math.abs(Math.sin(t*9))*h*0.008,ph,'runner',false,t*(running?9:4),1);}
  else{
    var fr=m.moment>=3&&Math.sin(t*2)>0.6?'sprite-hack':'sprite'+(Math.floor(t*(running?9:4))%8);
    drawArt(fr,rx,floor-Math.abs(Math.sin(t*9))*h*0.008,ph,false,1);
  }
  /* escape phone glow/ring after OPEN */
  if(m.moment>=3){var px=x+w*0.925,py=y+h*0.66;
    ctx.strokeStyle='rgba(70,255,122,'+(0.5+0.5*Math.sin(t*6))+')';ctx.lineWidth=2;
    for(var rr=0;rr<3;rr++){ctx.beginPath();
      ctx.arc(px,py,(10+rr*9+((t*30)%9))*(zoomed?1.6:0.8),-0.9,0.9);ctx.stroke();}}
  ctx.restore();
  /* moment prompt + Agent pressure bar */
  if(!state.codeVision)chip((m.moment+1)+'/5 '+SCREEN1_MOMENTS[m.moment].label,x+10,y+10,'#37e0ff');
  var bw=w-28;ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(x+12,y+h-14,bw+4,8);
  ctx.fillStyle=m.agent>0.7?'#ff5f6d':'#ffb340';
  ctx.fillRect(x+14,y+h-12,bw*m.agent,4);
}

/* v374 D.L.: Operator assist = CODE vision. Green code lines and
   falling glyphs over EVERY screen, like pressing CODE in the game:
   the world is still there, the code shows through it. Lines link
   the people/props the Operator can act on. */
var CODE_GLYPHS='01<>/\\|=+*#%アイウエオカキクケコサシスセソ';
function codeRand(seed){var x=Math.sin(seed*127.1)*43758.5453;return x-Math.floor(x);}
function drawCodeVision(q,t,i){
  if(!state.codeVision)return;
  var x=q[0],y=q[1],w=q[2],h=q[3];
  ctx.save();ctx.beginPath();ctx.rect(x+6,y+6,w-12,h-12);ctx.clip();
  ctx.fillStyle='rgba(0,6,3,.985)';ctx.fillRect(x,y,w,h); /* world gone, code only */
  var cols=Math.max(8,Math.floor(w/26)),cw=w/cols;
  ctx.font='bold '+Math.max(9,Math.min(15,cw*0.62))+'px monospace';
  for(var c=0;c<cols;c++){
    var speed=18+codeRand(i*31+c)*46,off=(t*speed+codeRand(c*7+i)*h)%(h+80)-40;
    for(var r2=0;r2<9;r2++){
      var gy=y+off-r2*17;if(gy<y||gy>y+h)continue;
      var a=r2===0?0.95:0.75-r2*0.08;
      ctx.fillStyle='rgba(70,255,122,'+a+')';
      ctx.fillText(CODE_GLYPHS[Math.floor(codeRand(c*13+r2*3+Math.floor(t*3)+i)*CODE_GLYPHS.length)],
        x+c*cw+3,gy);}}
  /* code lines: floor grid + links between actable points */
  ctx.strokeStyle='rgba(70,255,122,.45)';ctx.lineWidth=1;
  for(var gl=1;gl<5;gl++){ctx.beginPath();
    ctx.moveTo(x+8,y+h*gl/5);ctx.lineTo(x+w-8,y+h*gl/5);ctx.stroke();}
  var pts=[[0.16,0.82],[0.36,0.62],[0.5,0.8],[0.66,0.6],[0.84,0.78],[0.925,0.66]];
  ctx.strokeStyle='rgba(55,224,255,.75)';ctx.lineWidth=1.4;ctx.beginPath();
  pts.forEach(function(pt,pi){var px=x+w*pt[0],py=y+h*pt[1];
    if(pi===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);});
  ctx.stroke();
  /* ground line + diamond markers on stems, like the game CODE view */
  var gy2=y+h*0.88;
  ctx.strokeStyle='rgba(70,255,122,.8)';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(x+6,gy2);ctx.lineTo(x+w-6,gy2);ctx.stroke();
  pts.forEach(function(pt,pi){var px=x+w*pt[0],py=y+h*pt[1];
    ctx.strokeStyle=pi===pts.length-1?'#46ff7a':'rgba(55,224,255,.9)';
    ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px,gy2);ctx.stroke();
    var ds=5+Math.sin(t*4+pi)*1.2;
    ctx.beginPath();ctx.moveTo(px,py-ds);ctx.lineTo(px+ds,py);
    ctx.lineTo(px,py+ds);ctx.lineTo(px-ds,py);ctx.closePath();ctx.stroke();});
  ctx.restore();
}
function drawMonitorOverlay(i,t){
  var q=rectPx(MON_RECT[i]),locked=i>=state.monitors;
  if(locked){
    ctx.fillStyle='rgba(1,6,10,.68)';
    ctx.fillRect(q[0]+8,q[1]+8,q[2]-16,q[3]-16);
    drawCodeVision(q,t,i);
    if(!state.codeVision)chip(fmt(MONITOR_COST[i]),q[0]+q[2]/2-24,q[1]+q[3]/2-10,'#ffb340');
    return;}
  if(state.staticS[i]>0){
    for(var n=0;n<160;n++){ctx.fillStyle='rgba(200,255,220,'+(Math.random()*0.5)+')';
      ctx.fillRect(q[0]+8+Math.random()*(q[2]-16),q[1]+8+Math.random()*(q[3]-16),2,2);}
    chip(Math.ceil(state.staticS[i])+'s',q[0]+10,q[1]+10,'#ff5f6d');
    return;}
  if(i===0)drawScreen1(q,t,false);
  else{drawCodeVision(q,t,i);drawActors(i,q,t);} /* silhouettes over code */
  /* focus / warning ring on pictured frame */
  var warn=state.trace[i]>70;
  if(state.focus===i||warn){
    ctx.strokeStyle=warn?(Math.sin(t*8)>0?'#ff5f6d':'#ffb340'):'#37e0ff';
    ctx.lineWidth=2.5;ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(q[0]+3,q[1]+3,q[2]-6,q[3]-6,14);
    else ctx.rect(q[0]+3,q[1]+3,q[2]-6,q[3]-6);
    ctx.stroke();}
  /* hack + trace bars along pictured frame bottom */
  var bx=q[0]+14,bw=q[2]-28,by=q[1]+q[3]-16;
  ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(bx-2,by-2,bw+4,16);
  ctx.fillStyle='#46ff7a';ctx.fillRect(bx,by,bw*Math.min(1,state.cycle[i]),3);
  ctx.fillStyle=warn?'#ff5f6d':'#ffb340';
  ctx.fillRect(bx,by+5,bw*state.trace[i]/100,3);
  ctx.fillStyle='#37e0ff';
  ctx.fillRect(bx,by+10,bw*((state.npc[i].goal+state.npc[i].prog)/5),3);
  if(!state.codeVision)chip('G'+(state.npc[i].goal+1)+' · '+Math.floor(state.npc[i].prog*100)+'%',
    q[0]+10,q[1]+10,'#37e0ff');
  ensureAuto(state);var aq=state.auto.screens[i];
  chip('⚙'+aq.workers+' · '+aq.queue.length,q[0]+q[2]-10,q[1]+10,
    aq.on?'#c792ff':'rgba(160,160,160,.7)',true);
}
function frame(ts){
  if(!rootEl)return;
  var dt=lastT?Math.min(0.1,(ts-lastT)/1000):0.016;lastT=ts;
  var ev=tick(state,dt);
  ev.forEach(function(e){
    if(e.type==='data')pops.push({m:e.monitor,text:'+'+e.amount,t:0,color:'#46ff7a'});
    if(e.type==='goal')pops.push({m:e.monitor,text:'GOAL '+(e.goal+1)+' ✓',t:0,color:'#37e0ff'});
    if(e.type==='freed')pops.push({m:e.monitor,text:'FREED +1',t:0,color:'#37e0ff'});
    if(e.type==='caught')pops.push({m:e.monitor,text:'CAUGHT',t:0,color:'#ff5f6d'});
    if(e.type==='screen1caught')pops.push({m:0,text:'AGENT GOT THEM',t:0,color:'#ff5f6d'});
    if(e.type==='auto')pops.push({m:e.monitor,text:e.label+' +'+e.amount,t:0,color:'#c792ff'});
    if(e.type==='autoscramble')pops.push({m:e.monitor,text:'AUTO-SCRAMBLE',t:0,color:'#37e0ff'});});
  var r=canvas.getBoundingClientRect(),dpr=Math.min(2,g.devicePixelRatio||1);
  if(canvas.width!==Math.round(r.width*dpr)){canvas.width=r.width*dpr;canvas.height=r.height*dpr;}
  ctx.setTransform(dpr,0,0,dpr,0,0);
  layout=computeLayout(r.width,r.height);
  var bg=artImg('console'),t=ts/1000;
  ctx.fillStyle='#010604';ctx.fillRect(0,0,r.width,r.height);
  if(bg){
    var sc=Math.max(r.width/IMG_W,r.height/IMG_H);
    ctx.save();ctx.globalAlpha=0.2;
    ctx.drawImage(bg,(r.width-IMG_W*sc)/2,(r.height-IMG_H*sc)/2,IMG_W*sc,IMG_H*sc);
    ctx.restore();
    ctx.fillStyle='rgba(1,6,4,.68)';ctx.fillRect(0,0,r.width,r.height);
    ctx.drawImage(bg,layout.x,layout.y,layout.w,layout.h);
  }
  if(hackFlash>0)hackFlash=Math.max(0,hackFlash-dt*2);
  syncActions();
  if(state.zoom&&state.focus===0){
    drawScreen1([0,0,r.width,r.height],t,true);
    if(!state.codeVision)chip('✕',r.width-14,10,'#37e0ff',true);
  }else if(state.zoom){
    var zi=artImg(MONITORS[state.focus].id);
    if(zi)ctx.drawImage(zi,0,0,r.width,r.height);
    drawCodeVision([0,0,r.width,r.height],t,state.focus);
    drawActors(state.focus,[0,0,r.width,r.height],t);
    if(!state.codeVision)chip('✕',r.width-14,10,'#37e0ff',true);
  }else{
    for(var i=0;i<6;i++)drawMonitorOverlay(i,t);
    /* HACK glow + icon cost chips (numbers only) */
    var hq=rectPx(HACK_RECT);
    if(hackFlash>0){ctx.strokeStyle='rgba(120,255,170,'+hackFlash+')';ctx.lineWidth=3;
      ctx.beginPath();
      if(ctx.roundRect)ctx.roundRect(hq[0]+3,hq[1]+3,hq[2]-6,hq[3]-6,14);
      else ctx.rect(hq[0]+3,hq[1]+3,hq[2]-6,hq[3]-6);
      ctx.stroke();}
    var costs=['25','···',prestigeGain(state)>0?'+'+prestigeGain(state):'10',
      fmt(cheapestGen().c)];
    for(var k=0;k<4;k++){var iq=rectPx(ICON_RECT[k]);
      chip(costs[k],iq[0]+iq[2]-4,iq[1]+iq[3]-24,
        k===3&&state.data>=cheapestGen().c?'#46ff7a':'rgba(70,255,122,.6)',true);}
    chip(fmt(state.data)+' · +'+fmt(dps(state))+'/s · '+state.totalFreed+'/'+WIN_FREED,
      layout.x+10,layout.y+8,'rgba(70,255,122,.6)');
    chip('TEST',layout.x+layout.w-10,layout.y+8,'#ffb340',true);
  }
  pops=pops.filter(function(p){p.t+=dt;return p.t<1.4;});
  pops.forEach(function(p){var q=state.zoom?[0,0,r.width,r.height]:rectPx(MON_RECT[p.m]);
    ctx.fillStyle=p.color;ctx.font='bold 15px monospace';
    ctx.shadowColor=p.color;ctx.shadowBlur=9;
    ctx.fillText(p.text,q[0]+q[2]*0.42,q[1]+q[3]*0.4-p.t*34);ctx.shadowBlur=0;});
  saveT+=dt;if(saveT>2){saveT=0;save();if(panelOpen)renderPanel();}
  raf=requestAnimationFrame(frame);
}
function start(){
  if(!canOpen())return false;
  if(rootEl)return true;
  state=load();report=offline(state,Date.now());
  if(report)log(state,'Luna: monitors kept running while you were gone.');
  panelOpen=false;build();loadArt();renderPanel();lastT=0;
  if(!state.seenHowTo){var hw=document.getElementById('b7HowTo');
    if(hw)hw.className='b7-howto open';}
  raf=requestAnimationFrame(frame);save();
  return true;
}
function close(){save();if(raf)cancelAnimationFrame(raf);raf=0;
  if(rootEl&&rootEl.parentNode)rootEl.parentNode.removeChild(rootEl);
  rootEl=null;canvas=null;ctx=null;}
g.XtrixBoard7={start:start,close:close,canOpen:canOpen,_pure:Pure,
  _state:function(){return state;},_layout:computeLayout,
  _rects:{MON_RECT:MON_RECT,LUNA_RECT:LUNA_RECT,HACK_RECT:HACK_RECT,ICON_RECT:ICON_RECT},
  _actorScale:ACTOR_SCALE,_floorY:FLOOR_Y};
})(typeof window!=='undefined'?window:this);
