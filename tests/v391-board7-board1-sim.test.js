/* v391 Board 7: Board 1 in Screen 1 — automated Runner sim.
   AI completes a run unaided with no faults; server down stalls
   hack; door jam stalls path; broken line = no ring; repair
   unblocks; catch restarts; panel/seen progress match; migration. */
const fs=require('fs');
const P=require('../js/board7.js');
let fails=0;
function ck(name,cond){console.log((cond?'PASS':'FAIL')+' '+name);if(!cond)fails++;}
function freshSim(){const s=P.sanitize(null);s.b1.faultRate=0;
  P.ensureSwitch(s);return s;}
function runUntil(s,cond,maxSteps){let n=0;
  while(n<maxSteps&&!cond()){P.tick(s,0.5);n++;}return n;}

/* 1. unaided run reaches the Lobby phone and rings (line running) */
{const s=freshSim();s.switch.screens[0].lines[0].state='running';
 const steps=runUntil(s,()=>P.ringOf(s,0).left>0,4000);
 ck('unaided run rings',P.ringOf(s,0).left>0);
 ck('run took sane time (>30s <10min)',steps*0.5>30&&steps*0.5<600);
 ck('at L4 when ringing',s.b1.floor===4);
 const r=P.answerRing(s,0,false,null);
 ck('answer frees + resets run',r.ok&&s.totalFreed===1&&s.b1.floor===1&&s.b1.runs===1);}

/* 2. server down stalls the L2 hack */
{const s=freshSim();const b=s.b1;b.floor=2;b.phase='work';b.x=P.B1_OBJ[1].x;
 b.objProg=0.3;b.servers[0].down=true;b.servers[0].health=0;
 for(let i=0;i<20;i++)P.tick(s,0.5);
 ck('server down stalls hack',b.objProg===0.3&&b.blocked==='server');
 ck('block names the server',/SERVER/.test(P.b1Block(s).label));
 s.data=50;const r=P.b1Repair(s,'server',0);
 ck('repair unblocks server',r.ok&&!b.servers[0].down&&s.data===50-P.B1_FAULT_COST);
 for(let i=0;i<10;i++)P.tick(s,0.5);
 ck('hack resumes after repair',b.objProg>0.3);}

/* 3. door jam stalls the path at the elevator */
{const s=freshSim();const b=s.b1;b.floor=1;b.phase='goLift';b.x=0.2;
 b.doors[0]=true;
 runUntil(s,()=>b.blocked==='door',200);
 ck('door jam blocks',b.blocked==='door'&&b.floor===1);
 s.data=50;const r=P.b1Repair(s,'door',0);
 ck('repair unjams',r.ok&&!b.doors[0]);
 runUntil(s,()=>b.floor===2,400);
 ck('runner rides after unjam',b.floor===2);}

/* 4. broken line = phone never rings */
{const s=freshSim();const b=s.b1;b.floor=4;b.phase='goObj';b.x=0.5;
 s.switch.screens[0].autoOn=false; /* no automation repairs in this test */
 s.switch.screens[0].lines.forEach(L=>{L.state='broken';L.health=10;});
 runUntil(s,()=>b.phase==='waitPhone',600);
 for(let i=0;i<40;i++)P.tick(s,0.5);
 ck('broken line: no ring',P.ringOf(s,0).left===0&&b.phase==='waitPhone'&&b.blocked==='line');
 s.switch.screens[0].lines[0].state='running';s.switch.screens[0].lines[0].health=100;
 runUntil(s,()=>P.ringOf(s,0).left>0,200);
 ck('line repaired: ring starts',P.ringOf(s,0).left>0);}

/* 5. catch restarts the run (existing caught/static flow) */
{const s=freshSim();const b=s.b1;b.floor=1;b.phase='work';b.x=0.5;
 b.objProg=0.2;b.agentFloor=1;b.agentX=0.5;b.hideCd=99; /* cannot hide */
 let caught=false;
 for(let i=0;i<30&&!caught;i++){const ev=P.tick(s,0.5);
   if(ev.some(e=>e.type==='caught'&&e.monitor===0))caught=true;
   if(s.staticS[0]>0)s.staticS[0]=0;}
 ck('catch fires + restarts',caught&&s.b1.caught>=1&&s.b1.floor===1&&s.b1.phase==='goObj');}

/* 6. panel/seen progress match: npc[0] is driven by the sim */
{const s=freshSim();const b=s.b1;b.floor=3;b.phase='work';b.objProg=0.5;
 P.b1Tick?0:0; for(let i=0;i<4;i++)P.tick(s,0.1);
 const expect=(2+(0.3+0.5*b.objProg))/4; /* stage 2 (L3), work band */
 ck('npc goal/prog track sim',Math.abs((s.npc[0].goal+s.npc[0].prog)/5-expect)<0.08);}

/* 7. migration: pre-v390 save (no b1) gets a fresh valid sim */
{const raw=P.sanitize(null);delete raw.b1;raw.data=123;
 const s=P.sanitize(raw);
 ck('migration fresh sim',!!s.b1&&s.b1.floor===1&&s.data===123);
 const s2=P.sanitize(JSON.parse(JSON.stringify(s)));
 ck('sim survives save/load',s2.b1.floor===1&&Array.isArray(s2.b1.servers)&&s2.b1.servers.length===2);}

/* 8. faults appear over time with faultRate on (wear) */
{const s=P.sanitize(null);s.b1.faultRate=1;
 for(let i=0;i<2400;i++)P.tick(s,0.5); /* 20 min */
 ck('servers wear down over time',s.b1.servers.some(sv=>sv.down||sv.health<60));}

/* 9. NEXT block priority + repair cost guard */
{const s=freshSim();const b=s.b1;b.floor=2;b.phase='goObj';b.servers[0].down=true;
 const blk=P.b1Block(s);
 ck('next objective fault flagged',blk&&blk.kind==='server');
 s.data=3;const r=P.b1Repair(s,'server',0);
 ck('repair refuses without DATA',!r.ok&&b.servers[0].down);}

console.log(fails?('FAILURES: '+fails):'ALL PASS');
process.exit(fails?1:0);
