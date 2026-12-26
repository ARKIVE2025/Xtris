/* v409: Board 7 Screen 3 = real Board 4 Vault sim (same method
   as Screen 1 = Board 1 v392/v394 and Screen 2 = Hotel v398),
   the freed goal corrected 555 -> 10,000 everywhere in Board 7,
   and the shared hover / press-and-hold tooltip system.
   Pure sim + source wiring checks. */
const fs=require('fs'),path=require('path');
const P=require(path.join(__dirname,'..','js','board7.js'));
const L=require(path.join(__dirname,'..','backend','functions','lib.js'));
const src=fs.readFileSync(path.join(__dirname,'..','js','board7.js'),'utf8');
const fightSrc=fs.readFileSync(path.join(__dirname,'..','js','dev-fight.js'),'utf8');
const libSrc=fs.readFileSync(path.join(__dirname,'..','backend','functions','lib.js'),'utf8');
let pass=0,fail=0;
function ok(c,m){if(c){pass++;console.log('PASS',m);}else{fail++;console.log('FAIL',m);}}
function vaultState(){const s=P.fresh();s.monitors=3;s.data=9999;
  P.ensureSwitch(s);
  s.switch.screens[2].lines.forEach(L2=>{L2.state='running';L2.health=90;});
  s.b4.faultRate=0; /* deterministic: no random faults unless set */
  return s;}

/* ---- real Board 4 data parity ---- */
ok(P.B4_TERMS.join(',')==='430,1130,1830,2530','terminal spots = dev-fight BOARD4.lines x');
ok(P.B4_TIME===90&&P.B4_FAULT_COST===10,'clock 90s, fault cost the standard 10 DATA');
ok(fightSrc.includes('time:90')&&fightSrc.includes('hackDur:6')&&
   fightSrc.includes('knockdownBonus:1')&&fightSrc.includes('bonusCap:12'),
   'dev-fight BOARD4 anchors (90s / 6s hack / +1s / cap 12)');
ok(src.includes('B4_HACK_S=6')&&src.includes('B4_BONUS_CAP=12'),'sim mirrors hack time + bonus cap');

/* ---- unaided run: 4 terminals -> ring -> freed -> next run ---- */
{const s=vaultState();let t=0;
 while(t<300&&!(s.npc[2].goal>=4&&s.npc[2].prog>=0.99)){
   P.tick(s,0.1);t+=0.1;s.trace[2]=0; /* Trace system is not what this test is about */
   const blk=P.b4Block(s);if(blk)P.b4Repair(s,blk.kind,blk.idx);}
 ok(s.b4.phase==='waitPhone','unaided run reaches the escape phone, t='+t.toFixed(0)+'s');
 ok(s.b4.hacked.every(Boolean),'all 4 terminals hacked');
 ok(s.b4.timeouts===0,'clock never hit zero on an unaided run');
 ok(s.b4.bonus>=1,'at least one knockdown bought clock time');
 ok(P.ringOf(s,2).left>0,'phone rings on a running line');
 const before=s.totalFreed,r=P.answerRing(s,2,false,null);
 ok(r.ok&&s.totalFreed===before+1,'answer extracts, FREED +1');
 ok(s.b4.runs===1&&!s.b4.hacked.some(Boolean)&&s.b4.clock===P.B4_TIME,
   'next run starts fresh (terminals reset, clock 90)');}

/* ---- clock at zero: Agent beat, run AND terminals reset ---- */
{const s=vaultState();const b=s.b4;
 b.hacked[0]=true;b.hacked[1]=true;b.termIdx=2;b.phase='goTerm';b.clock=1.2;
 let t=0;while(t<12&&s.b4.timeouts===0){P.tick(s,0.1);t+=0.1;s.trace[2]=0;}
 ok(s.b4.timeouts===1,'clock-out counted');
 ok(!s.b4.hacked.some(Boolean)&&s.b4.clock===P.B4_TIME&&s.b4.phase==='goTerm',
   'run reset with the hacked terminals (real Board 4 stakes)');
 ok(s.log.some(m=>m.indexOf('hacked terminals reset')>=0),'player told plainly in the log');}

/* ---- faults: offline / door / surge, effects + repair ---- */
{const s=vaultState();const b=s.b4;
 b.enf.forEach(e=>{e.down=999;}); /* park the enforcers */
 /* offline: a hacked terminal drops; repair restores it EMPTY */
 b.hacked[1]=true;b.offline=1;b.hacked[1]=false;b.prog[1]=0;
 const blk=P.b4Block(s);
 ok(blk&&blk.kind==='offline'&&blk.idx===1,'NEXT names the offline terminal');
 const d0=s.data,r=P.b4Repair(s,'offline',1);
 ok(r.ok&&s.data===d0-10&&b.offline===-1&&!b.hacked[1],
   'repair costs 10, terminal back online but must be re-hacked');
 ok(P.b4Repair(s,'offline',1).ok===false,'repairing a healthy terminal refused');
 /* door: jammed door blocks crossing to terminal 3 */
 b.termIdx=2;b.phase='goTerm';b.x=0.30;b.door=true;
 P.b4Tick(s,0.5,[]);ok(b.blocked==='door'&&b.x<1500/2880,'jammed vault door blocks her');
 ok(P.b4Repair(s,'door',0).ok&&!b.door,'unjam the vault door');
 P.b4Tick(s,3,[]);ok(b.x>1500/2880,'she crosses once unjammed');
 /* surge: clock drains double until repaired */
 b.surge=true;b.clock=50;b.phase='goTerm';b.termIdx=0;b.x=430/2880;
 const c0=b.clock;P.b4Tick(s,1,[]);
 ok(c0-b.clock>1.9,'surge drains the clock double ('+(c0-b.clock).toFixed(1)+'s in 1s)');
 ok(P.b4Repair(s,'surge',0).ok&&!b.surge,'stop the surge');
 const c1=b.clock;P.b4Tick(s,1,[]);
 ok(Math.abs((c1-b.clock)-1)<0.05,'clock back to single speed after repair');}

/* ---- fight: hit interrupts the hack, progress kept, takedown +1s ---- */
{const s=vaultState();const b=s.b4;
 b.phase='hack';b.termIdx=0;b.x=P.B4_TERMS[0]/2880;b.prog[0]=0.5;
 b.enf[0].x=b.x;b.enf[0].down=0;b.enf[1].down=999;
 let t=0,sawFight=false;
 while(t<14&&!b.hacked[0]){P.b4Tick(s,0.1,[]);t+=0.1;
   if(b.phase==='fight')sawFight=true;}
 ok(sawFight,'enforcer interrupted the hack (fight phase)');
 ok(b.hacked[0]===true,'hack still completes — progress was kept, not wiped');
 ok(b.bonus>=1,'knockdown bought +1s on the clock');}

/* ---- save migration ---- */
{const old=P.sanitize({totalFreed:12,monitors:3}); /* v408-shaped: no b4 */
 ok(old.b4&&old.b4.phase==='goTerm'&&old.b4.clock===90&&old.b4Taught===false,
   'old save gains a fresh Vault sim');
 const corrupt=P.sanitize({b4:{phase:'bogus',hacked:'x',clock:-5,enf:[null],offline:9}});
 ok(corrupt.b4.phase==='goTerm'&&Array.isArray(corrupt.b4.hacked)&&
    corrupt.b4.clock===90&&corrupt.b4.offline<=3&&corrupt.b4.enf.length===2,
   'corrupt Vault state clamped, never crashes');
 ok(P.sanitize({win555:true,totalFreed:600}).win555===true,
   'a save that earned the flag under the old 555 target keeps it');
 ok(P.sanitize({totalFreed:10000}).win555===true,'10,000 earns the flag');
 ok(P.sanitize({totalFreed:9999}).win555===false,'99,999 does not');}

/* ---- the 10,000 goal ---- */
ok(P.WIN_FREED===10000,'WIN_FREED is 10,000');
ok(!/WIN_FREED=555|totalFreed>=555|===555/.test(src),'no 555 target left in board7.js');
ok(src.includes('fmtExact(WIN_FREED)'),'counter/log text formats the goal as 10,000');
{const v1=L.sanitizeBoard7(null,{data:0,totalData:0,totalFreed:9999,monitors:1,gens:{}},Date.now());
 const v2=L.sanitizeBoard7(null,{data:0,totalData:0,totalFreed:10000,monitors:1,gens:{}},Date.now());
 ok(v1.value&&v1.value.win555===false&&v2.value&&v2.value.win555===true,
   'backend mirror: win555 only at 10,000');
 ok(libSrc.includes('b.totalFreed>=10000'),'backend source carries the new target');}
ok(P.pgEnergy(Object.assign(P.fresh(),{totalFreed:10000}))===100,
   'PG energy caps at the 10,000 goal');

/* ---- Vault wiring (source) ---- */
ok(src.includes('else if(i===2)drawVault(q,t,false)'),'wall route draws the Vault');
ok(src.includes('drawVault(zq,t,true)'),'zoom route draws the Vault');
ok(src.includes('else if(i===2)b4Tick(s,dt,ev)'),'tick dispatches the Vault sim');
ok(src.includes("if(state.focus===2){var vblk=b4Block(state)"),'NEXT serves Screen 3 faults');
ok(src.includes('b4FaultSpots(zq)')||src.includes('b4FaultSpots'),'tooltip/fault geometry for the Vault exists');
ok(src.includes('BOARD 4 IS THE VAULT'),'how-to explains the Vault + clock-zero stakes');

/* ---- tooltips ---- */
['b7NextBtn','b7AnswerBtn','b7HackBtn','b7PanelBtn','b7MenuBtn',
 'b7InfoBtn','b7MenuCodeBtn','b7MenuSoundBtn'].forEach(function(id){
  ok(typeof P.B7_TIPS[id]==='string'&&P.B7_TIPS[id].length>10,'tooltip copy for #'+id);});
ok(P.tipForText('REPAIR TERMINAL 2 (10 DATA)').indexOf('10 DATA')>=0,
   'label-derived tip names the cost');
ok(P.tipForText('SOME FUTURE BUTTON').length>0,'no button can end up tip-less');
ok(src.includes('applyTips(p)')&&src.includes('applyTips(rootEl)'),
   'tip sweep runs on panel render + build (coverage)');
ok(src.includes('.b7-tip{')&&src.includes("tipEl.id='b7Tip'"),'one shared tooltip element');
ok(src.includes('},400);'),'press-and-hold delay is ~400ms');
ok(src.includes('tipCanvasHold')&&src.includes('tipSuppressUntil'),
   'a hold never fires: canvas tap + DOM click both suppressed');
ok(src.includes("e.pointerType!=='mouse'"),'touch hold path distinct from mouse hover');

console.log('\nv409: '+pass+' PASS, '+fail+' FAIL');
process.exit(fail?1:0);
