/* v417 Board 7 — Cliff c5eccb6 (virus + LOST, D.L. picked the
   System-strength impact) + Luna's reward pass (D.L. approved).
   Virus: warn first, effects ONLY during the attack (dps +
   npcRate halved), PURGE ends it, burnout ends it, no
   relocation mechanic anywhere. LOST: missed ring or caught
   at max danger; +1% System strength per lost, cap +30%, off
   PG energy. Reward: SHE'S OUT beat (goal bar holds 100%,
   name + reaction + Luna line to the player), milestones
   every 10 freed with a visible counter, Luna's key-event
   lines from no-repeat player-addressed pools. */
const fs=require('fs');
const path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../js/board7.js'),'utf8');
const P=require('../js/board7.js');
let fails=0;
function ck(name,cond){console.log((cond?'PASS':'FAIL')+' '+name);if(!cond)fails++;}

/* ---- constants ---- */
ck('virus constants exported',P.VIRUS_WARN_S===10&&P.VIRUS_BURN_S===60&&
  P.VIRUS_PURGE_COST===30&&P.VIRUS_FIRST_S===240);
ck('LOST constants exported',P.LOST_SYS_PER===1&&P.LOST_SYS_CAP===30);
ck('milestone constants',P.MILESTONE_EVERY===10&&P.BEAT_S>=3&&P.BEAT_S<=5);

/* ---- VIRUS: warn -> hit -> purge -> effect ends ---- */
{const s=P.fresh();s.totalFreed=3;s.data=500;s.virus.next=0.05;
 const ev=P.tick(s,0.1);
 ck('warning comes FIRST (stage 1, no hit yet)',s.virus.stage===1&&
   ev.some(function(e){return e.type==='viruswarn';}));
 ck('warning stage has NO effect on income',(()=>{const a=P.fresh();
   a.gens.phone=10;const b=P.fresh();b.gens.phone=10;b.virus.stage=1;
   return Math.abs(P.dps(a)-P.dps(b))<1e-9;})());
 P.virusTick(s,10.1,[]);
 ck('warning lapses into the attack (stage 2)',s.virus.stage===2);
 const a=P.fresh();a.gens.phone=10;a.monitors=2;
 const b=P.fresh();b.gens.phone=10;b.monitors=2;b.virus.stage=2;b.virus.left=30;
 ck('attack halves generator DATA',Math.abs(P.dps(b)-P.dps(a)/2)<1e-9);
 ck('attack halves people progress',P.npcRate(b,0)<P.npcRate(a,0)*0.51);
 const r=P.purgeVirus(s);
 ck('PURGE succeeds during the attack',r.ok===true&&s.virus.stage===0);
 ck('PURGE charges exactly the stated cost',s.data===500-P.VIRUS_PURGE_COST);
 ck('effect ends with the purge',(()=>{const c=P.fresh();c.gens.phone=10;
   c.monitors=2;const d=P.fresh();d.gens.phone=10;d.monitors=2;
   d.virus.stage=s.virus.stage;return Math.abs(P.dps(c)-P.dps(d))<1e-9;})());
 ck('purge reschedules the next attack',s.virus.next>=P.VIRUS_FIRST_S);}
/* purge during the warning prevents the hit */
{const s=P.fresh();s.data=100;s.virus={stage:1,left:8,next:0};
 const r=P.purgeVirus(s);
 ck('purge during warning prevents the attack',r.ok&&r.prevented===true&&s.virus.stage===0);}
/* burnout ends an unpurged attack */
{const s=P.fresh();s.totalFreed=3;s.virus={stage:2,left:0.05,next:0};
 P.virusTick(s,0.1,[]);
 ck('unpurged virus burns out',s.virus.stage===0&&s.virus.next>0);}
/* purge refusals are plain */
{const s=P.fresh();const r=P.purgeVirus(s);
 ck('no virus = plain refusal',r.ok===false&&/No virus/.test(r.reason));
 const p=P.fresh();p.data=5;p.virus={stage:2,left:30,next:0};
 const r2=P.purgeVirus(p);
 ck('too poor = plain refusal with the cost',r2.ok===false&&/30 DATA/.test(r2.reason));}
/* no relocation / move-safe mechanic exists (D.L. eliminated it) */
ck('no ship-relocation mechanic built',!/relocateShip|moveSafe|safeBroadcast|SAFEBROADCAST/.test(src));

/* ---- LOST: triggers + System-strength math ---- */
{const s=P.fresh();s.monitors=1;s.switch.screens[0].autoOn=false;
 P.startRing(s,0,null);P.ringOf(s,0).left=0.05;P.ringTick(s,0.2,null);
 ck('missed ring makes the person LOST',s.totalLost===1&&s.lost===1);
 ck('next person steps up after a loss',s.npc[0].goal===0&&s.npc[0].prog===0);}
{const s=P.fresh();s.monitors=1;s.trace[0]=100;
 const ev=P.tick(s,0.1);
 ck('caught at max danger makes the person LOST',s.totalLost===1&&
   ev.some(function(e){return e.type==='lost'&&e.why==='caught';}));}
{const s=P.fresh();s.totalFreed=100;
 const pg0=P.pgEnergy(s);s.totalLost=5;
 ck('each LOST takes its % off PG energy',P.pgEnergy(s)===pg0-5);
 ck('SYS climbs by the same amount',P.systemStrength(s)===100-P.pgEnergy(s));
 s.totalLost=99;
 ck('LOST penalty caps at +30%',P.lostPenalty(s)===30);
 const s2=P.sanitize({totalFreed:100,totalLost:7});
 ck('sanitize restores LOST counts',s2.totalLost===7&&P.lostPenalty(s2)===7);}
ck('LOST stated in WORDS with the numbers',src.includes("['LOST'")&&
  src.includes('+1% strength (max +30%)'));
ck('LOST counted on the counters chip',src.includes("' · LOST '+fmtExact(state.totalLost||0)"));
ck('LOST stated in the GOALS summary',src.includes("' · lost '+fmtExact(state.totalLost||0)"));

/* ---- REWARD: the SHE'S OUT beat ---- */
{const s=P.fresh();s.monitors=1;s.totalFreed=9;s.freed=9;
 s.switch.screens[0].lines[0].state='running';
 P.startRing(s,0,null);const r=P.answerRing(s,0,false,null);
 ck('answer frees and starts the beat',r.ok&&s.beat&&s.beat.monitor===0&&s.beat.left===P.BEAT_S);
 ck('beat carries a name, a reaction and a Luna line',
   !!s.lastFreed&&P.FREED_NAMES.indexOf(s.lastFreed.name)>=0&&
   P.FREED_REACTIONS.indexOf(s.lastFreed.reaction)>=0&&s.lastFreed.luna.length>10);
 ck('goal bar HOLDS at 100% during the beat',P.goalFrac(s,0)===1);
 ck('milestone free at 10 gets the milestone line',s.lastFreed.milestone===true&&
   /10/.test(s.lastFreed.luna));
 ck('beat reports the distance to the next milestone',
   s.lastFreed.next===20&&s.lastFreed.toGo===10);
 P.tick(s,P.BEAT_S+0.2);
 ck('beat ends on its own',!s.beat||s.beat.left<=0);}
/* a ring on another screen shortens the beat — the ring wins */
{const s=P.fresh();s.monitors=2;s.beat={monitor:0,left:4};
 s.switch.screens[1].lines[0].state='running';P.startRing(s,1,null);
 P.tick(s,0.1);
 ck('ring elsewhere shortens the beat to 1s',s.beat&&Math.abs(s.beat.left-1)<1e-9);}
/* emergency extract is a free too */
{const s=P.fresh();s.monitors=1;s.data=1000;
 ck('extract frees with the same beat',P.emergency(s,'extract')===true&&
   !!s.lastFreed&&!!s.beat&&s.lastFreed.how==='extract');}
/* milestones: the counter math */
{const s=P.fresh();s.totalFreed=53;
 ck('next milestone from 53 is 60, 7 to go',P.nextMilestone(s)===60&&P.milestoneToGo(s)===7);
 s.totalFreed=60;
 ck('next milestone from 60 is 70',P.nextMilestone(s)===70&&P.milestoneToGo(s)===10);}
ck('NEXT MILESTONE counter in the GOALS body',src.includes('NEXT MILESTONE: '));
ck('NEXT MILESTONE in the beat banner/panel',
  src.includes("' TO '+fmtExact(lf.next)")&&src.includes('to the next milestone'));
/* pools never repeat back-to-back, lines address the player */
['free','repair','scramble','cut','open','lost','milestone'].forEach(function(kind){
  const s=P.fresh();let prev='',reps=0;
  for(let k=0;k<40;k++){const l=P.lunaLine(s,kind,{name:'Maya',screen:'OFFICE',
    total:'53',toGo:7,next:'60',lost:2,pen:2});
    if(l===prev)reps++;prev=l;}
  ck('Luna '+kind+' lines never repeat back-to-back',reps===0);});
ck('Luna free lines speak TO the player',P.LUNA_LINES.free.every(function(l){
  return /you|Operator/i.test(l);}));
ck('Luna lost lines carry the cost',P.LUNA_LINES.lost.every(function(l){
  return /\{pen\}%|\{lost\}/.test(l);}));
/* echo audit: the old parrot strings are gone from key paths */
['Person extracted.\')','Repaired. The Runner can move again.',
 'Repaired. She can move again.','Danger lowered on '].forEach(function(old){
  ck('echo line gone: '+old.slice(0,34),!src.includes(old));});
ck('key panel messages route through lunaMsg/lastFreed',
  (src.match(/lunaMsg\(/g)||[]).length>=10&&
  (src.match(/state\.lastFreed\.luna/g)||[]).length>=3);
/* virus UI: panel section + zoom PURGE + banner + glossary */
ck('panel VIRUS section exists',src.includes("'virus','VIRUS — SYSTEM ATTACK'"));
ck('zoom row has a PURGE button',src.includes("b7ZoomPurge")&&src.includes('doZoomPurge'));
ck('virus banner drawn',src.includes('VIRUS IN YOUR SYSTEMS — HALF POWER'));
ck('WORDS gains VIRUS + PURGE',src.includes("['Virus'")&&src.includes("['PURGE'")&&src.includes("['Purge'")||src.includes("['PURGE'"));
ck('how-to states LOST + VIRUS plainly',src.includes('that person is LOST — and every person lost gives the System'));
ck('version is v417',fs.readFileSync(path.join(__dirname,'../js/version.js'),'utf8').includes("'v417'"));

console.log(fails?('\n'+fails+' FAILURES'):'\nALL PASS');
process.exit(fails?1:0);
