/* v372 Board 7: NPCs smaller, watched inside their world (no
   full-size images), first-time how-to-play from Luna (D.L. Dec 25). */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
let pass=0,fail=0;
function ok(c,name){if(c){pass++;}else{fail++;console.log('FAIL',name);}}
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const b7=read('js/board7.js'),idx=read('index.html');
ok(read('js/version.js').includes("'v372'"),'version v372 single source');
ok(idx.includes('js/board7.js?v=372'),'board7 query v372');
ok(b7.includes("sc.src='js/board7-art.js?v=372'"),'lazy art v372');
ok(b7.includes('TEST / NOT APPROVED')&&b7.includes('canOpen'),'gate kept');
ok(b7.includes('MON_RECT')&&b7.includes('LUNA_RECT')&&b7.includes('HACK_RECT'),'identical console rects kept');
/* in-world scale: nobody is a full image any more */
ok(!b7.includes('ph=h*0.52'),'old oversized 52% actor height gone');
const m=b7.match(/ACTOR_SCALE=\{runner:([\d.]+),npc:([\d.]+),agent:([\d.]+)\}/);
ok(!!m,'actor scale table present');
if(m){
  ok(+m[1]<=0.32,'runner <=32% of monitor height ('+m[1]+')');
  ok(+m[2]<+m[1]&&+m[2]<=0.30,'NPCs smaller than runner ('+m[2]+')');
  ok(+m[3]<=0.34,'agent in-world scale ('+m[3]+')');
}
ok(b7.includes("Math.min(q[3]*ACTOR_SCALE[kind],q[2]*0.24)"),'zoom caps actor size, never full-screen');
ok(b7.includes('FLOOR_Y=[0.90,0.88,0.90,0.84,0.90,0.88]'),'feet on scene floor per monitor');
ok(b7.includes('shadow(n1x,floor')&&b7.includes('shadow(rx,floor'),'soft shadows ground actors in scene');
ok(b7.includes('*0.10)')&&b7.includes('*0.18)'),'narrow walk band deep in frame');
/* how-to-play: first time simple, Luna voice, reopenable */
ok(b7.includes('HOW TO PLAY — BOARD 7'),'how-to title');
ok(b7.includes('You are the Operator. You watch people living inside 6 monitors.'),'simple first-time explanation');
ok(b7.includes('Tap HACK to earn DATA'),'how-to: hack');
ok(b7.includes('Tap a monitor to focus it'),'how-to: focus/zoom/buy');
ok(b7.includes('Tap my portrait (top right) for upgrades and help.'),'how-to: Luna panel');
ok(b7.includes('shield = scramble Trace'),'how-to: icons');
ok(b7.includes('EACH PERSON MUST FINISH, IN ORDER:'),'how-to: goals intro');
ok(b7.includes('GOT IT — START WATCHING'),'how-to dismiss');
ok(b7.includes('seenHowTo'),'first-time flag persisted');
ok(b7.includes("if(!state.seenHowTo)"),'shows only first time');
ok(b7.includes("'HOW TO PLAY'"),'reopen button in Luna panel');
const B=require(path.join(root,'js/board7.js'));
const labels=B.NPC_GOALS.map(g=>g.label);
ok(JSON.stringify(labels)===JSON.stringify([
 '1 · ESCAPE THE SYSTEM','2 · LEARN REAL SKILLS','3 · EARN WRITE ACCESS',
 '4 · CUT THE SYSTEM POWER GRID','5 · FREE PG / BECOME DEVELOPER']),'exact five goals kept');
let s=B.fresh();
ok(s.seenHowTo===false,'fresh save has not seen how-to');
ok(B.sanitize({seenHowTo:true}).seenHowTo===true,'seenHowTo save round-trip');
ok(B.sanitize({}).seenHowTo===false,'old saves get how-to once');
s.seenHowTo=true;s.freed=20;
ok(B.prestige(s)&&s.seenHowTo===true,'prestige does not re-show how-to');
/* economy/goals untouched */
let s2=B.fresh();for(let t=0;t<200;t+=5)B.tick(s2,5);
ok(s2.totalFreed>=2&&s2.goalCounts[4]===s2.totalFreed,'goals still free people');
console.log('v372 board7 scale+howto: '+pass+'/'+(pass+fail));
process.exit(fail?1:0);
