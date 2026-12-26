/* v371 Board 7 NPC goals = player's five core goals (D.L. Dec 25).
   Original Xtrix wording only. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
let pass=0,fail=0;
function ok(c,name){if(c){pass++;}else{fail++;console.log('FAIL',name);}}
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const b7=read('js/board7.js'),idx=read('index.html');
ok(read('js/version.js').includes("'v371'"),'version v371 single source');
ok(idx.includes('js/board7.js?v=371'),'board7 query v371');
ok(b7.includes("sc.src='js/board7-art.js?v=371'"),'lazy art v371');
ok(b7.includes('TEST / NOT APPROVED')&&b7.includes('canOpen'),'gate kept');
ok(b7.includes('MON_RECT')&&b7.includes('LUNA_RECT')&&b7.includes('HACK_RECT'),'v370 identical rects kept');
ok(b7.includes('NPC GOALS — YOUR FIVE GOALS'),'Luna panel goals words');
ok(b7.includes("'G'+(state.npc[i].goal+1)"),'numeric goal chip on board');
const B=require(path.join(root,'js/board7.js'));
const labels=B.NPC_GOALS.map(g=>g.label);
ok(JSON.stringify(labels)===JSON.stringify([
 '1 · ESCAPE THE SYSTEM','2 · LEARN REAL SKILLS','3 · EARN WRITE ACCESS',
 '4 · CUT THE SYSTEM POWER GRID','5 · FREE PG / BECOME DEVELOPER']),'exact five goals');
ok(!/zion|matrix/i.test(labels.join(' ')),'original wording only');
let s=B.fresh();
ok(s.npc.length===6&&s.npc.every(n=>n.goal===0&&n.prog===0),'one person per monitor at goal 1');
ok(JSON.stringify(s.goalCounts)==='[0,0,0,0,0]','goal counts fresh');
/* tick advances goals in order; full cycle frees + restarts */
let ev=[];for(let t=0;t<200;t+=5)ev=ev.concat(B.tick(s,5));
ok(s.totalFreed>=2,'goal 5 completion frees people ('+s.totalFreed+')');
ok(s.goalCounts[0]>=s.goalCounts[4]&&s.goalCounts[4]===s.totalFreed,'counts ordered, goal5 = freed');
ok(ev.some(e=>e.type==='goal')&&ev.some(e=>e.type==='freed'),'goal + freed events pop');
ok(s.npc[0].done===s.totalFreed,'per-monitor freed count');
/* HACK advances focused person */
let s2=B.fresh();const p0=s2.npc[0].prog;B.manualHack(s2);
ok(s2.npc[0].prog>p0,'HACK advances focused NPC goal');
/* upgrades advance + boost matching goal */
let s3=B.fresh();s3.data=100000;
ok(B.buyGen(s3,'phone')&&s3.npc[0].prog>=0.08,'phone upgrade advances goal 1');
const r0=B.npcRate(s3,0);s3.gens.phone+=4;
ok(B.npcRate(s3,0)>r0,'matching upgrade boosts goal rate');
B.NPC_GOALS.forEach(g=>ok(B.GENS.some(x=>x.id===g.gen),'goal upgrade exists '+g.id));
/* scramble protects progress; extract completes to freed */
let s4=B.fresh();s4.data=1000;const p4=s4.npc[0].prog;
ok(B.emergency(s4,'scramble')&&s4.npc[0].prog>p4,'scramble advances focused goal');
ok(B.emergency(s4,'extract')&&s4.totalFreed===1&&s4.npc[0].goal===0,'extract frees, next person goal 1');
/* sanitize round-trip + prestige keeps goal history */
let s5=B.sanitize(JSON.parse(JSON.stringify(s)));
ok(s5.npc[0].done===s.npc[0].done&&s5.goalCounts[4]===s.goalCounts[4],'save round-trip goals');
s.freed=20;ok(B.prestige(s)&&s.goalCounts[4]>=2&&s.npc[0].goal===0,'prestige keeps counts, people restart');
/* offline routes through goals */
let s6=B.fresh();s6.lastSeen=Date.now()-3600e3;
const rep=B.offline(s6,Date.now());
ok(rep&&s6.totalFreed===rep.freed&&s6.goalCounts[4]===rep.freed,'offline freed via goals');
console.log('v371 board7 npc goals: '+pass+'/'+(pass+fail));
process.exit(fail?1:0);
