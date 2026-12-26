/* v392 Board 7 Screen 1: ONE Board 1 floor at a time, drawn from
   the real level data and fitted to the window; view follows the
   Runner. Plus DATA formatting consistency and the Hotel buy
   regression (balance 4,400 must buy Hotel at its displayed 150). */
const fs=require('fs');
const path=require('path');
const P=require('../js/board7.js');
const src=fs.readFileSync(path.join(__dirname,'../js/board7.js'),'utf8');
let fails=0;
function ck(name,cond){console.log((cond?'PASS':'FAIL')+' '+name);if(!cond)fails++;}
function freshSim(){const s=P.sanitize(null);s.b1.faultRate=0;
  P.ensureSwitch(s);return s;}

/* 1. view floor == Runner floor, exactly one level drawn */
{const s=freshSim();const v=P.b1View(s);
 ck('view starts on L1',v.floor===1&&v.short==='OFFICE'&&v.floorNo===14);
 const draw=src.slice(src.indexOf('function drawScreen1'),src.indexOf('function drawCodeVision'));
 ck('draw uses the single current level',/B1_LEVELS\[b\.floor-1\]/.test(draw));
 ck('no stacked floor bands remain',!/bandTop|h\/4/.test(draw));
 ck('level fills the window rect exactly',/ctx\.rect\(x,y,w,h\)/.test(draw));}

/* 2. view switches when the Runner changes floor (+ FLOOR flash) */
{const s=freshSim();s.switch.screens[0].lines[0].state='running';
 let switched=false,flash=0,n=0;
 while(n<4000&&!switched){P.tick(s,0.1);n++;
   if(s.b1.floor===2){switched=true;flash=s.b1.floorFlash;}}
 ck('runner reached L2',switched);
 ck('view follows to L2',P.b1View(s).floor===2&&P.b1View(s).short==='SECURITY');
 ck('floor-change flash fires',flash>2);}

/* 3. fit + proportions match the real Board 1 design */
{const v=P.b1View(freshSim());
 ck('ground line = Board 1 GROUND (FLOOR+18)/420',Math.abs(v.groundFrac-374/420)<0.001);
 ck('runner height = Board 1 cast 114/420',Math.abs(v.runnerFrac-114/420)<0.001);
 ck('ground inside window, runner stands on it',v.groundFrac<1&&v.groundFrac-v.runnerFrac>0);
 for(let f=1;f<=4;f++){
   const lv=fs.readFileSync(path.join(__dirname,'../levels/level'+f+'.js'),'utf8');
   const B=P.B1_LEVELS[f-1];
   const world=+lv.match(/world:(\d+)/)[1];
   ck('L'+f+' world matches level file',B.world===world);
   const th=lv.match(/theme:\{wall:'(#[0-9a-f]+)',wall2:'(#[0-9a-f]+)',floor:'(#[0-9a-f]+)',accent:'(#[0-9a-f]+)'/i);
   ck('L'+f+' theme matches level file',!!th&&B.theme.wall===th[1]&&B.theme.wall2===th[2]&&B.theme.floor===th[3]&&B.theme.accent===th[4]);
   const rooms=(lv.match(/\[\d+,'/g)||[]).length;
   ck('L'+f+' room count matches',B.rooms.length===rooms);
   const terms=[...lv.match(/terminals:\[(.*?)\]/)[1].matchAll(/x:(\d+)/g)].map(m=>+m[1]);
   ck('L'+f+' terminals match',JSON.stringify(B.terminals)===JSON.stringify(terms));
   const elx=lv.match(/elevatorX:(\d+)/);
   if(elx)ck('L'+f+' elevator x matches',B.elevatorX===+elx[1]);
   const allIn=B.spots.every(sp=>sp[0]<B.world)&&B.rooms.every(r=>r[0]<B.world)&&
     B.terminals.every(t=>t<B.world)&&B.objX<B.world;
   ck('L'+f+' every prop inside the level width (no overflow)',allIn);}
 const l4=fs.readFileSync(path.join(__dirname,'../levels/level4.js'),'utf8');
 ck('L4 phone x matches level file',P.B1_LEVELS[3].phoneX===+l4.match(/finalPhoneX:(\d+)/)[1]);}

/* 4. L2 really hacks all 4 terminals in order */
{const s=freshSim();const b=s.b1;b.floor=2;b.phase='goObj';b.x=0.05;
 const seen=[];let n=0;
 while(n<6000&&b.floor===2){P.tick(s,0.25);n++;
   if(seen[seen.length-1]!==b.termIdx)seen.push(b.termIdx);}
 ck('terminals visited in order 0,1,2,3',JSON.stringify(seen.slice(0,4))==='[0,1,2,3]');
 let m=0;while(m<6000&&b.floor!==3){P.tick(s,0.25);m++;}
 ck('after 4 terminals he rides to L3',b.floor===3);}

/* 5. formatter: same numbers as the balance everywhere */
ck('fmt 150 plain',P.fmt(150)==='150');
ck('fmt 1500 = 1.5K',P.fmt(1500)==='1.5K');
ck('fmt 150000 = 150.0K',P.fmt(150000)==='150.0K');
ck('fmt 4400 = 4.4K',P.fmt(4400)==='4.4K');
ck('fmtExact 4400 = 4,400',P.fmtExact(4400)==='4,400');
ck('panel OPEN button shows exact fmt cost',
  src.includes("'OPEN '+MONITORS[state.monitors].name+' — '+fmt(mc)+' DATA"));
ck('refusal states exact cost + balance',
  src.includes('costs exactly '+ "'+fmtExact(mc)+' DATA. Your balance is '+fmtExact(state.data)"));

/* 6. REGRESSION: balance 4,400 buys Hotel at its displayed price */
{const s=freshSim();s.data=4400;s.monitors=1;
 ck('Hotel displayed price is 150',P.monitorPrice(s)===150&&P.MONITOR_COST[1]===150);
 ck('buy succeeds at 4,400',P.buyMonitor(s)===true);
 ck('charged exactly the displayed 150',s.data===4250&&s.monitors===2);
 const s2=freshSim();s2.data=100;s2.monitors=1;
 ck('100 DATA honestly refused, nothing charged',P.buyMonitor(s2)===false&&s2.data===100&&s2.monitors===1);}

/* 7. off-floor faults carry their floor number for the badge */
{const s=freshSim();s.b1.servers[1].down=true; /* L3 server, Runner on L1 */
 const f=P.b1Faults(s).filter(x=>x.kind==='server');
 ck('off-floor fault labeled with floor 3',f.length===1&&f[0].floor===3);}

/* 8. v391 mechanics still intact (spot checks) */
{const s=freshSim();const b=s.b1;b.floor=2;b.phase='work';b.x=P.B1_OBJ[1].x;
 b.objProg=0.3;b.servers[0].down=true;b.servers[0].health=0;
 for(let i=0;i<20;i++)P.tick(s,0.5);
 ck('server down still stalls',b.objProg===0.3&&b.blocked==='server');}

console.log(fails?('FAILURES: '+fails):'ALL PASS');
process.exit(fails?1:0);
