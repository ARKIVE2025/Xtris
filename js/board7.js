/* v417 Board 7 — Cliff's virus + LOST (c5eccb6, D.L. picked the
   impact) and Luna's reward pass (D.L. approved after the
   27 Dec 5-minute reward playtest):
   (1) VIRUS SYSTEM ATTACK (Cliff c5eccb6): Luna WARNS first
   (10s), then the virus is IN your systems — generator DATA
   halved and people's goal progress halved, ONLY while the
   attack lasts. PURGE (30 DATA, panel VIRUS section + zoom
   row) eliminates it and ends the effect at once; left alone
   it burns out in 60s. NO move-safe / ship-relocation mechanic
   — D.L. eliminated it in the note itself; none built.
   (2) LOST (Cliff c5eccb6; impact = D.L. pick (a), System
   strength): a person is LOST when their phone rings out
   (missed ring) or their screen's Runner is caught at max
   danger (Trace 100). LOST counts beside FREED. Every person
   lost gives the System +0.1% strength, capped +10% (v422,
   Cliff 8ad78dc — was +1%/+30% in v417) — that
   strength comes straight off PG energy (pgEnergy), so SYS%
   climbs and PG's bonuses shrink until freed people outgrow
   it. Numbers stated in the panel + WORDS.
   (3) REWARD PASS (presentation only — no economy or freeing
   rate changed): the SHE'S OUT beat — when a person is freed
   (phone answer or emergency extract) the freed screen's GOAL
   bar HOLDS at 100% for 4s while a banner shows the person's
   NAME, one reaction line, and Luna speaking TO the player
   with the running total + distance to the next milestone.
   A ring on another screen stays live and shortens the beat
   to 1s — the ring always wins. Milestones every 10 freed:
   NEXT MILESTONE counter in the GOALS summary + beat; a
   milestone free gets the bigger Luna line. Luna's key-event
   lines (free / repair / scramble / cut feed / screen open /
   milestone / virus / lost) are now short lines addressed to
   the player from varied no-repeat pools — she no longer
   parrots the player's own clicks.
   v415 Board 7 — four fixes in one build (Luna):
   (1) PANEL-TAP FIX (first landed as the v414 addendum;
   re-based onto it here and kept, with buyNextMonitor
   tightened to never open the drawer from either caller.
   D.L. report: "clicking screens and phone
   sometimes opens the panel — and it should not"): the canvas
   tap paths carried panelOpen=true side effects — answering the
   ringing phone by tapping it, repairing a fault tag, tapping a
   locked screen, the OPEN chip buy, and can't-afford icon taps
   all opened the drawer, and the Luna window was a tap-to-toggle.
   All removed: canvas taps NEVER open the panel; it opens only
   from the PANEL bar button, the how-to GOT IT entry, and starts
   open by design (v380). The Luna window is a feed again, and
   her tooltip says so.
   (2) HACK COST + COOLDOWN (Cliff b39c5b8, D.L. push): the hand
   HACK is no longer free/instant — danger +4 (HACK_TRACE_COST)
   on the hacked screen, then a 5s per-screen cooldown
   (HACK_COOLDOWN_S); the player sees target/cost/cooldown/effect
   BEFORE pressing (panel HACK section, bar button state, HACK
   tile chip, zoom line, tooltips) and the result after. DATA
   payout unchanged (v390). AUTO-HACK unchanged (automation's
   quiet trickle, DATA only) — stated in the panel.
   (3) ZOOM ACTION ROW (D.L. screenshot: Hotel zoom, danger 87%,
   no way to act): REPAIR (active fault only) / SCRAMBLE / CUT
   FEED / EXTRACT for the focused screen, in a band the shared
   zoomRect now reserves above the bottom bar — Runner, fault
   tags and phone all live above it (draw + taps share the rect).
   (4) MINIMAL PANEL (D.L.: too much text): every panel section
   is a tappable header row with a one-line state summary;
   sections start collapsed except ASSIST (the picked screen's
   immediate actions). The lines block moved into a section.
   Nothing removed — everything is one tap deeper at most.
   v411 Board 7 bigger UI + sliding side panel (Cliff, D.L.
   screenshot directed push): panel is an overlay drawer sliding
   from the right, no reserved layout width; console fits its
   content rect (dead art margins cropped) so monitors read ~16%
   bigger; zoom uses full width and slides the drawer away.
   v410 Board 7 sprites (Cliff, D.L. directed push): D.L.'s generated
   sheet cropped/keyed into lazy js/board7-sprites.js — Runner/NPC/
   Agent/enforcer poses + per-board props on every screen, design-
   match per represented board. CODE VIEW still silhouettes only
   (alpha masks of the same sprites, no actual players/buttons).
   Lock #5: female-row hack crop read male, rejected; existing
   female hack sprite kept. Feet on ground line, constant scale.
   XTRIX Board 7 — idle monitor sandbox (v368/v369 Luna; v370 version-4 console; v371 NPC goals; v372 in-world actor
   scale + how-to-play; v373 Screen 1 actionable moments; v374 CODE vision on all screens — exact game sprite alpha masks tinted as silhouettes only,
   no actual players/sprites, no game buttons on CODE screens; v375 distinct board CODE scenes + (i) info + click-screen idle automation, D.L. approved push;
   v377 simple instructions + all terms explained (local); v378 freed-energy: more FREED = stronger PG energy,
   weaker Xtrix System; v380 first-2-minutes onboarding (panel open, START HERE guide,
   labeled icons, plain feedback); v381 every screen labeled
   (nameplate + locked OPEN cost + zoom label, D.L. noticed);
   v384 simplify UI (pinned NEXT/ANSWER/HACK, drawer panel, collapsed sections, labeled chips/bars, clear-room default); v385 CODE VIEW on by default (D.L. picked; v384 saves migrate once, later toggle-off respected, lighter rain); v382 ringing-phone timing (final goal rings, tap right phone
   fast for bonus, wrong phone danger, missed call retry,
   automation answers only in the last 3s, D.L. picked);
   v388 UI spacing/size (reserved top strip, fit-to-cell chips,
   unclipped bottom bar/panel, DEV/gear covered, corrected ship
   switchboard art) + stick stall/stick fix;
   v391 Board 1 in Screen 1 (automated Runner sim:
   4 floors, servers/doors faults, Lobby phone on Screen 1 lines,
   operator repairs — D.L. directed);
   v389 P1 fixes (AUTO HELP one named timer for workers+lines+
   auto-HACK, auto-scramble default OFF + logged 25 DATA spends,
   background-tab catch-up at half rate capped, bigger tap targets,
   every ringing screen answerable, zoom ASSIST in CODE VIEW,
   Screens 2-6 Runner walks the person's real goal progress,
   reduced-motion + ring SOUND toggle, sync throttled to
   open/close/major with backoff — local save is the truth);
   v387 P0 fixes (panel scroll preserved, GUIDE onward honest,
   RESET SAVE two-tap confirm, auto-answer last 3s only);
   v390 P2 polish (NEXT repairs WEAK/BROKEN before GUIDE and
   before RENEW, slower line wear — full rate only while AUTO
   HELP runs, quarter rate stopped; HACK pays DATA only, no
   hidden goal nudge; monitor buys state their all-income boost;
   prestige counts one number — freed since last start-over;
   invented workers "people here" counts removed; zoom keeps
   the DANGER/GOAL bars; a phone never starts ringing on a
   FUZZY/static screen — it waits until the screen is live);
   v395 real phone ringing (shared bell engine, Settings PHONE RING mute);
   v404 ringing phone answers by direct tap in BOTH views (D.L.:
   "issue with clicking the phone when ringing" — CODE VIEW is
   the default, and its v394 pick-only gate silently blocked the
   tap; the phone is drawn flashing on top of the rain with a
   TAP PHONE chip, so it is an announced target, not a hidden
   one; v394 pick-only still covers the hidden fault tags.
   Second half of the same bug: in Screens 1-2 zoom the phone
   spot sat at 90% of the FULL canvas height — underneath the
   DOM bottom bar / open panel — so real taps hit bar buttons;
   draw + hit-test now share zoomPhoneRect, the visible sim
   window above the bar);
   v398 Hotel board inside Board 7, same method as Board 1
   in Screen 1: Screen 2 = Board 3 automated Runner sim (4 floors,
   patch calls, cable/door/detector faults, final phone on lines);
   v379 phone-line switchboard on the SHIP:
   physical board, not digital, not PG world — find lines, test,
   repair, keep running, guide to ringing phone, extract.
   Automation runs a limited time only, then the user must check
   the lines and renew it by hand).
   TEST / NOT APPROVED: developer space only (admin or Freed developer
   mode). No guest entry, no progression, no win/developer grant.
   Player is the Operator watching NPC sandboxes through monitors.
   Seen = earned: hack cycles pop DATA on that screen, a person
   reaching the phone flashes FREED. Phone TEXT spot stays locked,
   reserved for future player-to-player communication (no chat here). */
(function(g){
"use strict";
var SAVE_KEY='xtrix-board7-test-v1';
/* v400 D.L.: monitor (screen) number and board number are SEPARATE.
   Board 2 (the Ship / The Chair) has no monitor — the player is
   technically on the ship — so Hotel is Board 3, Vault Board 4,
   Roof Board 5, Grid Room Board 6, and Modal World has no board
   number. Never derive a board label from the array position. */
var MONITORS=[
 {id:'office',screen:1,board:1,name:'OFFICE',cam:'BOARD 1 · MERIDIAN',hue:'#46ff7a',prop:'desk'},
 {id:'hotel',screen:2,board:3,name:'HOTEL',cam:'BOARD 3 · SWITCHBOARD',hue:'#ffb340',prop:'desk'},
 {id:'vault',screen:3,board:4,name:'VAULT',cam:'BOARD 4 · SERVER VAULT',hue:'#37e0ff',prop:'rack'},
 {id:'roof',screen:4,board:5,name:'ROOF',cam:'BOARD 5 · PG ROOFTOP',hue:'#8fd0ff',prop:'antenna'},
 {id:'grid',screen:5,board:6,name:'GRID ROOM',cam:'BOARD 6 · CUT THE GRID',hue:'#ff5f6d',prop:'core'},
 {id:'modal',screen:6,board:null,name:'MODAL WORLD',cam:'MODAL WORLD',hue:'#c792ff',prop:'cube'}];
function monitorLabel(i){var m=MONITORS[i];
  return m.board?('BOARD '+m.board+' · '+m.name):m.name;}
var MONITOR_COST=[0,150,1200,9000,60000,400000];
var GENS=[
 {id:'phone',name:'PHONE LINES',base:15,rate:0.2,note:'Goal 1 · Escape the System'},
 {id:'terminal',name:'TERMINALS',base:100,rate:1,note:'Goal 3 · Earn Write Access'},
 {id:'runner',name:'RUNNERS',base:1100,rate:8,note:'Goal 4 · Cut the System power grid'},
 {id:'chair',name:'CHAIR PROGRAMS',base:12000,rate:47,note:'Goal 2 · Learn real skills'},
 {id:'modal',name:'MODAL WORLDS',base:130000,rate:260,note:'Goal 5 · Free PG / become developer'}];
var OFFLINE_CAP_S=8*3600, WIN_FREED=10000; /* v409 D.L.: the Board 7
   goal is to free 10,000 people (555 in the v368 draft; he picked
   10,000 over 100,000 in v409 — "if 10k is easier"). ONE named
   constant: raising the goal later is this one line. The internal
   save flag keeps its name (win555) so old saves and the backend
   aggregate stay compatible; only the target changed. */
/* v378 D.L.: "The more freed people the strong our energy goals
   get. And weakens the system. (Xtrix)" PG ENERGY rises with total
   FREED (kept through prestige); XTRIX SYSTEM strength falls by the
   same amount. Simple meters, plain effects:
   - PG energy up: more DATA, goals/automation faster, more workers
   - Xtrix weaker: danger (Trace) rises slower, Agent closes slower */
function pgEnergy(s){var base=Math.min(100,Math.round(1000*
  Math.pow(Math.max(0,s.totalFreed||0)/WIN_FREED,0.35))/10);
  /* v422 (Cliff 8ad78dc PG fix, D.L. approved "build both"):
     the v420 decimal DISPLAY was right, but the sqrt CURVE was
     the problem — each free ≈ +0.07% at 51 freed, and the v417
     LOST penalty (−1.0%/lost, cap −30) dwarfed it: one LOST
     ≈ 15 frees, 10 LOST pinned PG at 0% until 100+ freed, 30
     LOST until 900+. New curve: PG = 100 × (freed/10000)^0.35,
     fast early, slow late, 100% ceiling kept. Anchors:
     53 → 16.0%, 555 → 36.3%, 2,500 → 61.6%, 5,000 → 78.5%,
     10,000 → 100%. Per-free gain at low counts ≈ +0.1% — every
     free visibly moves the one-decimal display (the +PG pop on
     the v420 beat/chip flash now shows a real delta). LOST
     penalty is now −0.1% per lost, capped −10%: a few lost
     must never pin PG at 0 (10 lost at 53 freed leaves ≈15%).
     pgEnergy stays a PURE function of totalFreed/totalLost —
     no save migration. */
  return Math.max(0,Math.round((base-lostPenalty(s))*10)/10);}
var LOST_SYS_PER=0.1,LOST_SYS_CAP=10;
function lostPenalty(s){return Math.min(LOST_SYS_CAP,
  Math.round(Math.max(0,Math.round((s&&s.totalLost)||0))*LOST_SYS_PER*10)/10);}
function systemStrength(s){return 100-pgEnergy(s);}
/* v420: the one-decimal display form of a PG / SYS value —
   every place the player reads PG or SYS uses this, so the
   number they see is the number that moved. */
function fmtPg(x){return (Math.round((+x||0)*10)/10).toFixed(1);}
function energyFx(s){var pg=pgEnergy(s),f=pg/100;
  return{pg:pg,system:100-pg,dataBonus:Math.round(f*100),
    goalBonus:Math.round(f*50),traceSlow:Math.round(f*60),
    workerBonus:Math.floor(pg/25)};}
function energyNote(s,beforePg){var pg=pgEnergy(s);
  if(Math.floor(pg/10)>Math.floor(beforePg/10))
    log(s,'PG ENERGY '+fmtPg(pg)+'% — Xtrix System down to '+fmtPg(100-pg)+'%.');}
/* v417 REWARD PASS: milestones every 10 freed, one visible
   counter everywhere the goal is stated. */
var MILESTONE_EVERY=10;
function nextMilestone(s){return (Math.floor(Math.max(0,s.totalFreed||0)/MILESTONE_EVERY)+1)*MILESTONE_EVERY;}
function milestoneToGo(s){return nextMilestone(s)-Math.max(0,s.totalFreed||0);}
/* v417: freed people have NAMES and one reaction line; Luna's
   key-event lines come from pools addressed TO the player.
   pickLine never repeats the same line twice in a row for a
   kind (the step is always 1..len-1 past the last pick). */
var FREED_NAMES=['Maya','Deshawn','Priya','Tomás','Ingrid','Kwame',
 'Sofia','Dmitri','Aiko','Marcus','Lena','Omar','Nadia','Felix',
 'Rosa','Henrik','Tara','Yusuf','Elif','Noor','Pavel','Amara',
 'Jonas','Lucia'];
var FREED_REACTIONS=[
 'I thought nobody was coming. Thank you.',
 'You actually heard the phone. I am out — I am really out.',
 'Tell the others: the way out is real.',
 'I can see the sky again. Do not let go of the next one.',
 'You stayed on the line with me. That is everything.',
 'Free air. I never thought I would feel it again.',
 'Whatever you are doing in there — keep doing it.',
 'I will tell them on the ship that you are real.',
 'My hands are shaking. I made it. Thank you.',
 'One more chair free at the table tonight. That is me.'];
var LUNA_LINES={
 free:['You got {name} out, Operator. That is {total} people home free.',
  '{name} is out — your hands on the phone did that. {total} freed.',
  'That is {total}, Operator. {name} breathes free air because you answered.',
  'Out — {name} is out, Operator. {toGo} more to {next}; you are pulling them home.',
  'You pulled {name} through, Operator. {total} freed and counting.'],
 extract:['Pulled {name} straight out, Operator — no phone, no waiting. That is {total} home free.',
  'Emergency lift, Operator: {name} is out. You paid the DATA and skipped the line — {total} freed.',
  '{name} is out because you reached in and took them, Operator. {toGo} more to {next}.'],
 milestone:['{total} FREED, Operator. A round number — and it is yours. {name} was the one who crossed the line.',
  'Milestone, Operator: {total} people free. PG feels that. So does the System.',
  '{total}. Ten more chairs filled on the ship because of you, Operator. Next stop: {next}.',
  'That is {total} freed, Operator. Luna keeps count so you can keep working. Next: {next}.'],
 repair:['Fixed, Operator. {screen} can breathe again — that one was on you.',
  'Good hands, Operator. {screen} is moving again.',
  'Repaired. You saw it before it cost us a person, Operator.',
  '{screen} is back up. That is the job — you did it.'],
 scramble:['Danger is down on {screen}, Operator. Room to breathe — use it.',
  'You scrambled them good, Operator. {screen} is quiet for now.',
  'Trace cut on {screen}. The System lost your scent, Operator.'],
 cut:['Feed cut on {screen}, Operator. Dark and safe while it lasts.',
  'You killed the feed on {screen}, Operator. They see nothing now.',
  '{screen} is dark, Operator. The trail is cold.'],
 open:['New eyes open, Operator: {screen}. One more person you can reach.',
  '{screen} is live, Operator. More screens, more people — that is the whole game.',
  'You opened {screen}, Operator. Somewhere in there, someone just got a chance.'],
 lost:['We lost the one on {screen}, Operator. {lost} lost now — the System grows {pen}% stronger on it. Get the next one.',
  '{screen} went dark, Operator. That is {lost} lost. I know it stings — answer the next ring.',
  'Too late for {screen}, Operator. The System takes that one — +{pen}% stronger. Do not let it take two.'],
 viruswarn:['Something is crawling toward your systems, Operator. Virus incoming — purge it the moment you can.',
  'I see it on the wire, Operator: a virus, headed for us. Warning first, like always. Get your PURGE ready.'],
 virushit:['It is inside, Operator. The virus is eating your systems — half power until you purge it.',
  'Virus in the walls, Operator. Everything runs at half while it lives. Kill it.'],
 purge:['Clean, Operator. Virus gone — your systems are yours again.',
  'Purged. Nice and fast, Operator — it barely got its teeth in.',
  'That is how you do it, Operator. The virus is ash. Full power back.']};
function ensurePools(s){if(!s.poolPos||typeof s.poolPos!=='object')s.poolPos={};}
function pickLine(s,kind,pool,ctx){ensurePools(s);if(!pool||!pool.length)return '';
  var last=isFinite(s.poolPos[kind])?s.poolPos[kind]:-1;
  var idx=0;
  if(pool.length>1){var step=1+(((s.totalFreed||0)+(s.totalLost||0)+kind.length)%(pool.length-1));
    idx=((last+step)%pool.length+pool.length)%pool.length;
    if(idx===last)idx=(idx+1)%pool.length;}
  s.poolPos[kind]=idx;
  var line=pool[idx];
  if(ctx)Object.keys(ctx).forEach(function(k){
    line=line.split('{'+k+'}').join(String(ctx[k]));});
  return line;}
function lunaLine(s,kind,ctx){return pickLine(s,kind,LUNA_LINES[kind]||[],ctx);}
/* v417: every free (phone answer, emergency extract) is noted
   the same way: a name, a reaction, Luna's line to the player,
   and the SHE'S OUT beat the UI holds for BEAT_S seconds. */
var BEAT_S=4;
function noteFreed(s,i,how){ensureNpc(s);
  var name=pickLine(s,'name',FREED_NAMES);
  var reaction=pickLine(s,'reaction',FREED_REACTIONS);
  var total=s.totalFreed||0,mile=total>0&&total%MILESTONE_EVERY===0;
  /* v420: PG before/after THIS free (totalFreed is already
     counted when noteFreed runs) — the beat shows the climb. */
  var pgNow=pgEnergy(s),pgPrev=pgNow;
  if(total>0){s.totalFreed=total-1;pgPrev=pgEnergy(s);s.totalFreed=total;}
  var luna=lunaLine(s,mile?'milestone':((how||'phone')==='extract'?'extract':'free'),{name:name,
    total:fmtExact(total),toGo:milestoneToGo(s),next:fmtExact(nextMilestone(s)),
    screen:MONITORS[i].name});
  s.lastFreed={monitor:i,name:name,reaction:reaction,luna:luna,
    total:total,toGo:milestoneToGo(s),next:nextMilestone(s),
    milestone:mile,how:how||'phone',pg:pgNow,
    pgDelta:Math.round((pgNow-pgPrev)*10)/10};
  if(!s._offline)s.beat={monitor:i,left:BEAT_S};
  return s.lastFreed;}
/* v417 (Cliff c5eccb6): a person becomes LOST — the next person
   steps up on that screen, the sim run resets like a free does,
   and the System takes its +strength (see pgEnergy). */
function personLost(s,i,why,ev){ensureNpc(s);
  s.lost=(s.lost||0)+1;s.totalLost=(s.totalLost||0)+1;
  if(i===0)b1ResetRun(s);
  if(i===1)b3ResetRun(s);
  if(i===2)b4ResetRun(s);
  if(i===3)b5ResetRun(s);
  if(i===4)b6ResetRun(s);
  if(i===5)modalResetRun(s);
  var n=s.npc[i];n.goal=0;n.prog=0;
  log(s,MONITORS[i].name+': '+(why==='caught'?
    'the Runner was caught at full danger — that person is LOST.':
    'the phone rang out unanswered — that person is LOST.'));
  log(s,'LUNA: '+lunaLine(s,'lost',{screen:MONITORS[i].name,
    lost:s.totalLost,pen:lostPenalty(s)}));
  /* v420: the lost lands on PG where the player can see it —
     the mirror of the beat's PG ▲ line on a free. */
  log(s,'PG '+fmtPg(pgEnergy(s))+'% ▼ — the System took that one.');
  if(ev)ev.push({type:'lost',monitor:i,why:why});}
/* v417: the freed screen's GOAL bar reads 100% while the beat
   holds (the person IS out — the bar does not snap back to the
   next person's 0% until the moment has landed). */
function goalFrac(s,i){if(s.beat&&s.beat.monitor===i&&s.beat.left>0)return 1;
  ensureNpc(s);return (s.npc[i].goal+Math.min(1,s.npc[i].prog))/5;}
/* v417 VIRUS (Cliff c5eccb6): warn first (VIRUS_WARN_S), then
   the attack — effects ONLY while stage 2 lasts: dps() and
   npcRate() run at half. PURGE (VIRUS_PURGE_COST DATA) ends it
   at once, in the warning or in the attack; unpurged, it burns
   out after VIRUS_BURN_S. The next attack is scheduled
   VIRUS_GAP_MIN..+120s later. No relocation mechanic exists. */
var VIRUS_FIRST_S=240,VIRUS_WARN_S=10,VIRUS_BURN_S=60,VIRUS_PURGE_COST=30,VIRUS_GAP_MIN=300;
function freshVirus(){return{stage:0,left:0,next:VIRUS_FIRST_S};}
function ensureVirus(s){if(!s.virus||typeof s.virus!=='object')s.virus=freshVirus();
  var v=s.virus;if([0,1,2].indexOf(v.stage)<0)v.stage=0;
  if(!isFinite(v.left)||v.left<0)v.left=0;
  if(!isFinite(v.next)||v.next<=0)v.next=VIRUS_FIRST_S;return v;}
function virusActive(s){return ensureVirus(s).stage===2;}
function virusGap(s){return VIRUS_GAP_MIN+((s.totalFreed||0)%5)*30;}
function virusTick(s,dt,ev){var v=ensureVirus(s);if(s._offline)return;
  if(v.stage===0){if((s.totalFreed||0)>=1){v.next-=dt;
    if(v.next<=0){v.stage=1;v.left=VIRUS_WARN_S;
      log(s,'⚠ WARNING: a virus is coming for your systems — it lands in '+
        VIRUS_WARN_S+'s. PURGE ('+VIRUS_PURGE_COST+' DATA) kills it.');
      log(s,'LUNA: '+lunaLine(s,'viruswarn',{}));
      if(ev)ev.push({type:'viruswarn',monitor:s.focus});}}}
  else if(v.stage===1){v.left-=dt;
    if(v.left<=0){v.stage=2;v.left=VIRUS_BURN_S;
      log(s,'VIRUS IN YOUR SYSTEMS: generator DATA halved, people progress halved. PURGE it ('+
        VIRUS_PURGE_COST+' DATA) — or it burns out in '+VIRUS_BURN_S+'s.');
      log(s,'LUNA: '+lunaLine(s,'virushit',{}));
      if(ev)ev.push({type:'virushit',monitor:s.focus});}}
  else{v.left-=dt;
    if(v.left<=0){v.stage=0;v.left=0;v.next=virusGap(s);
      log(s,'The virus burned itself out. Your systems are yours again.');
      if(ev)ev.push({type:'virusout',monitor:s.focus});}}}
function purgeVirus(s){var v=ensureVirus(s);
  if(v.stage===0)return{ok:false,reason:'No virus right now. Luna will warn you before the next one lands.'};
  if(s.data<VIRUS_PURGE_COST)return{ok:false,reason:'PURGE costs '+VIRUS_PURGE_COST+
    ' DATA. You have '+fmt(s.data)+' DATA. Tap HACK to earn.'};
  s.data-=VIRUS_PURGE_COST;var wasHit=v.stage===2;
  v.stage=0;v.left=0;v.next=virusGap(s);
  var luna=lunaLine(s,'purge',{});
  log(s,wasHit?'Virus purged — your systems are clean again.':
    'Virus purged before it landed — it never touched your systems.');
  log(s,'LUNA: '+luna);
  return{ok:true,prevented:!wasHit,luna:luna};}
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
/* v390 D.L.: Screen 1 IS Board 1. The Runner in the monitor is
   AUTOMATED — he plays Board 1 alone (L1 search keycard -> L2 hack
   4 terminals -> L3 search drive -> L4 Lobby escape phone, elevator
   between floors). The player is the Operator looking ahead: keep SERVERS up (hack/search
   stall when their server is DOWN), keep DOORS working (a JAMMED
   door blocks his path), keep a phone LINE running (existing
   switchboard lines for Screen 1 feed the Lobby phone — BROKEN
   line = the phone will not ring when he arrives). The player
   never controls the Runner. Seen = earned: his run progress IS
   Screen 1's person progress (npc[0] is driven by the sim). */
var B1_OBJ=[
 {floor:1,label:'SEARCH FOR KEYCARD',x:2200/4140,work:6,server:-1},
 {floor:2,label:'HACK TERMINALS',x:900/4350,work:9,server:0},
 {floor:3,label:'SEARCH FOR THE DRIVE',x:2650/4350,work:6,server:1},
 {floor:4,label:'REACH THE LOBBY PHONE',x:3820/3900,work:0,server:-1}];
var B1_FAULT_COST=10;
/* v392 D.L.: Screen 1 shows ONE Board 1 floor at a time, drawn from
   the ACTUAL Board 1 level data (levels/level1-4.js: world width,
   start/escape/elevator/phone x, room labels, search spots, hide
   doors, terminals and floor themes). v394 (D.L. screenshot): the
   monitor shows a CAMERA SECTION of the floor at real Board 1
   proportions - a 960-unit viewport that follows the Runner and
   clamps at the level ends - NOT the whole level squeezed in
   (v392's fit miniaturised everything ~4x). When he rides the
   elevator, the monitor switches to his new floor. Ground line +
   Runner height use the real Board 1 proportions (js/game.js:
   GW 960 x GH 420, FLOOR 356, GROUND = FLOOR+18, cast height 114). */
var B1_GROUND=374/420,B1_RUNNER_H=114/420;
var B1_LEVELS=[
 {short:'OFFICE',floorNo:14,world:4140,startX:220,escapeX:64,elevatorX:4070,phoneX:0,
  hides:[500,1200,2000,2800,3600],
  theme:{wall:'#0c1610',wall2:'#16281a',floor:'#1c261d',accent:'#46ff7a',win:'city'},
  rooms:[[150,'RECEPTION'],[800,'CUBICLES'],[1650,'GLASS OFFICE'],[2450,'SERVER'],[3150,'BREAK'],[3800,'LIFT']],
  spots:[[600,'desk'],[1000,'copier'],[1400,'cabinet'],[1800,'desk'],[2200,'safe'],[2600,'plant'],[3000,'server'],[3400,'locker'],[3800,'shelf']],
  terminals:[820,1640,2460,3280],objX:2200,serverX:3000},
 {short:'SECURITY',floorNo:9,world:4350,startX:220,escapeX:64,elevatorX:4280,phoneX:0,
  hides:[720,1450,2180,2920,3600,4100],
  theme:{wall:'#0a0f16',wall2:'#101826',floor:'#141a24',accent:'#ff5040',win:'slit'},
  rooms:[[150,'CHECKPOINT'],[900,'MONITORS'],[1850,'SECURITY'],[2800,'CAMERAS'],[3750,'LIFT']],
  spots:[[560,'desk'],[1280,'server'],[1810,'cabinet'],[2680,'safe'],[3380,'locker'],[4020,'shelf']],
  terminals:[900,1680,2460,3700],objX:900,serverX:1280},
 {short:'SERVERS',floorNo:5,world:4350,startX:220,escapeX:64,elevatorX:4280,phoneX:0,
  hides:[750,1450,2200,2950,3650,4100],
  theme:{wall:'#050b0d',wall2:'#081417',floor:'#0c1618',accent:'#37e0ff',win:'racks'},
  rooms:[[150,'COOLING'],[900,'RACKS A'],[1950,'RACKS B'],[2950,'VAULT'],[3800,'LIFT']],
  spots:[[650,'server'],[1150,'server'],[1650,'locker'],[2150,'server'],[2650,'server'],[3200,'safe'],[3800,'cabinet']],
  terminals:[900,1900,2900,3600],objX:2650,serverX:1150},
 {short:'LOBBY',floorNo:1,world:3900,startX:220,escapeX:64,elevatorX:0,phoneX:3820,
  hides:[800,1550,2400,3150,3650],
  theme:{wall:'#141a12',wall2:'#1e2618',floor:'#232a1e',accent:'#ffb340',win:'atrium'},
  rooms:[[150,'LIFT'],[800,'LOBBY'],[1800,'ATRIUM'],[2750,'DESK'],[3500,'PHONE']],
  spots:[[650,'plant'],[1450,'desk'],[2180,'plant'],[3200,'desk']],
  terminals:[1050,2000,3000],objX:3820,serverX:0}];
function b1ObjX(b){var LV=B1_LEVELS[b.floor-1];
  if(b.floor===2)return LV.terminals[Math.min(3,b.termIdx||0)]/LV.world;
  return LV.objX/LV.world;}
function b1ElevFrac(f){var LV=B1_LEVELS[f-1];
  return LV.elevatorX?LV.elevatorX/LV.world:150/LV.world;}
var B1_VW=960; /* real Board 1 viewport width in world units (GW) */
function b1CamX(b,LV){LV=LV||B1_LEVELS[b.floor-1];
  var focus=(b.phase==='ride'?(LV.elevatorX||b.x*LV.world):b.x*LV.world);
  var cam=focus-B1_VW/2,max=Math.max(0,LV.world-B1_VW);
  return Math.max(0,Math.min(max,cam));}
function b1View(s){var b=ensureB1(s),LV=B1_LEVELS[b.floor-1];
  return{floor:b.floor,floorNo:LV.floorNo,short:LV.short,level:LV,
    groundFrac:B1_GROUND,runnerFrac:B1_RUNNER_H,camX:b1CamX(b,LV),viewW:B1_VW};}
function freshB1(){return{floor:1,x:220/4140,phase:'goObj',objProg:0,termIdx:0,floorFlash:0,
  agentX:0.85,agentFloor:1,hiding:false,hideT:0,hideCd:0,rideT:0,
  servers:[{health:100,down:false},{health:100,down:false}],
  doors:[false,false,false],blocked:'',caught:0,runs:0,faultRate:1};}
function ensureB1(s){if(!s.b1||typeof s.b1!=='object')s.b1=freshB1();
  var b=s.b1;
  b.floor=Math.max(1,Math.min(4,Math.round(b.floor)||1));
  b.x=isFinite(b.x)?Math.max(0,Math.min(1,b.x)):0.15;
  if(['goObj','work','goLift','ride','waitPhone'].indexOf(b.phase)<0)b.phase='goObj';
  b.objProg=isFinite(b.objProg)?Math.max(0,Math.min(1,b.objProg)):0;
  b.agentX=isFinite(b.agentX)?Math.max(0,Math.min(1,b.agentX)):0.85;
  b.agentFloor=Math.max(1,Math.min(4,Math.round(b.agentFloor)||1));
  b.termIdx=Math.max(0,Math.min(3,Math.round(b.termIdx)||0));
  if(!isFinite(b.floorFlash)||b.floorFlash<0)b.floorFlash=0;
  b.hiding=!!b.hiding;
  ['hideT','hideCd','rideT'].forEach(function(k){if(!isFinite(b[k])||b[k]<0)b[k]=0;});
  if(!Array.isArray(b.servers))b.servers=[];
  for(var i=0;i<2;i++){var sv=b.servers[i];
    if(!sv||typeof sv!=='object'){b.servers[i]={health:100,down:false};continue;}
    sv.health=isFinite(sv.health)?Math.max(0,Math.min(100,sv.health)):100;
    sv.down=!!sv.down||sv.health<=0;}
  if(!Array.isArray(b.doors))b.doors=[false,false,false];
  for(var d=0;d<3;d++)b.doors[d]=!!b.doors[d];
  if(typeof b.blocked!=='string')b.blocked='';
  ['caught','runs'].forEach(function(k){if(!isFinite(b[k])||b[k]<0)b[k]=0;});
  b.faultRate=isFinite(b.faultRate)?Math.max(0,Math.min(1,b.faultRate)):1;
  return b;}
function b1ResetRun(s){var b=ensureB1(s);var keep={servers:b.servers,doors:b.doors,
    caught:b.caught,runs:b.runs,faultRate:b.faultRate};
  s.b1=freshB1();Object.keys(keep).forEach(function(k){s.b1[k]=keep[k];});return s.b1;}
/* Faults list for panel/taps: [{kind:'server'|'door',idx,label,down}] */
function b1Faults(s){var b=ensureB1(s),out=[];
  b.servers.forEach(function(sv,i){if(sv.down)out.push({kind:'server',idx:i,
    label:(i===0?'L2 TERMINALS':'L3 SEARCH')+' SERVER DOWN',floor:i+2});});
  b.doors.forEach(function(jm,i){if(jm)out.push({kind:'door',idx:i,
    label:'DOOR JAMMED ON L'+(i+1),floor:i+1});});
  return out;}
/* The fault blocking the Runner's NEXT objective (or him right now). */
function b1Block(s){var b=ensureB1(s);
  if(b.blocked==='server'){var o=B1_OBJ[b.floor-1];
    return{kind:'server',idx:o.server,label:(o.server===0?'L2 TERMINALS':'L3 SEARCH')+' SERVER DOWN — Runner stalled'};}
  if(b.blocked==='door')return{kind:'door',idx:b.floor-1,
    label:'DOOR JAMMED ON L'+b.floor+' — Runner blocked'};
  var ob=B1_OBJ[b.floor-1];
  if(ob.server>=0&&b.servers[ob.server].down)
    return{kind:'server',idx:ob.server,label:(ob.server===0?'L2 TERMINALS':'L3 SEARCH')+' SERVER DOWN — Runner will stall'};
  if(b.floor<4&&b.doors[b.floor-1])
    return{kind:'door',idx:b.floor-1,label:'DOOR JAMMED ON L'+b.floor+' — Runner will be blocked'};
  return null;}
function b1Repair(s,kind,idx){
  var b=ensureB1(s);
  var isFault=kind==='server'?b.servers[idx]&&b.servers[idx].down:b.doors[idx];
  if(!isFault)return{ok:false,reason:'That is working fine — nothing to repair.'};
  if(s.data<B1_FAULT_COST)return{ok:false,reason:'Repair costs '+B1_FAULT_COST+' DATA. Tap HACK to earn DATA.'};
  s.data-=B1_FAULT_COST;
  if(kind==='server'){b.servers[idx].health=100;b.servers[idx].down=false;
    log(s,'OFFICE: '+(idx===0?'L2 TERMINALS':'L3 SEARCH')+' server repaired — back up.');}
  else{b.doors[idx]=false;log(s,'OFFICE: door on L'+(idx+1)+' unjammed.');}
  if(b.blocked===kind)b.blocked='';
  return{ok:true,kind:kind,idx:idx,cost:B1_FAULT_COST};}
function b1Status(s){var b=ensureB1(s),o=B1_OBJ[b.floor-1];
  return{floor:b.floor,phase:b.phase,blocked:b.blocked,termIdx:b.termIdx,
    label:b.phase==='waitPhone'?'AT THE LOBBY PHONE':
      b.phase==='ride'?'IN THE ELEVATOR':
      b.phase==='goLift'?'HEADING TO THE ELEVATOR':
      o.label, objProg:b.objProg};}
/* Drive npc[0] from the sim so panel % == what is seen. */
function b1DriveNpc(s){var b=ensureB1(s);ensureNpc(s);var n=s.npc[0];
  if(b.phase==='waitPhone'){n.goal=4;n.prog=0.99;return;}
  var stage=b.floor-1,within=b.phase==='goObj'?0.3:
    b.phase==='work'?(b.floor===2?0.3+0.5*((b.termIdx+b.objProg)/4):0.3+0.5*b.objProg):
    b.phase==='goLift'?0.85:0.95;
  var p=Math.min(0.999,(stage+within)/4),g=Math.min(4,Math.floor(p*5));
  n.goal=g;n.prog=Math.max(0,Math.min(0.99,p*5-g));}
/* One sim tick for Screen 1. Faults degrade with time (faultRate
   scales random breaks; wear is slow). Runner: go to objective,
   work it, go to elevator, ride up. Agent hunts on his floor;
   Runner hides when the Agent closes in (progress pauses), or is
   caught -> existing caught/static/reboot flow + run restarts. */
function b1Tick(s,dt,ev){
  var b=ensureB1(s);ensureSwitch(s);
  /* faults wear + random breaks */
  b.servers.forEach(function(sv){if(sv.down)return;
    sv.health=Math.max(0,sv.health-dt*0.30*b.faultRate);
    if(sv.health<=0||Math.random()<dt*0.002*b.faultRate){sv.health=0;sv.down=true;
      log(s,'OFFICE: '+(b.servers.indexOf(sv)===0?'L2 TERMINALS':'L3 SEARCH')+' SERVER DOWN — repair it (tap it, NEXT, or panel).');}});
  for(var di=0;di<3;di++)if(!b.doors[di]&&Math.random()<dt*0.0022*b.faultRate){
    b.doors[di]=true;log(s,'OFFICE: DOOR JAMMED ON L'+(di+1)+' — repair it before the Runner gets there.');}
  var o=B1_OBJ[b.floor-1];
  if(b.floorFlash>0)b.floorFlash=Math.max(0,b.floorFlash-dt);
  b.blocked='';
  if(b.hideCd>0)b.hideCd-=dt;
  if(b.hiding){b.hideT-=dt;
    b.agentX+= (b.agentX<b.x?-1:1)*dt*0.12; /* Agent passes the hiding spot */
    b.agentX=Math.max(0,Math.min(1,b.agentX));
    if(b.hideT<=0){b.hiding=false;
      if(Math.abs(b.agentX-b.x)<0.3)b.agentX=b.x<0.5?Math.min(1,b.x+0.38):Math.max(0,b.x-0.38);}
    b1DriveNpc(s);return;}
  /* Agent hunts on the Runner's floor */
  if(b.agentFloor!==b.floor){b.agentFloor=b.floor;b.agentX=b.x<0.5?0.92:0.08;}
  var dist=Math.abs(b.agentX-b.x);
  if(b.phase!=='ride'&&b.phase!=='waitPhone'){
    var aSpd=0.034*(1+s.trace[0]/250)*(1-energyFx(s).traceSlow/200);
    b.agentX+= (b.agentX<b.x?1:-1)*Math.min(dist,aSpd*dt);
    dist=Math.abs(b.agentX-b.x);
    if(dist<0.16&&b.hideCd<=0){b.hiding=true;b.hideT=2;b.hideCd=4;
      log(s,'OFFICE: Agent close — Runner hiding.');b1DriveNpc(s);return;}
    if(dist<0.045){ /* caught */
      b.caught++;b1ResetRun(s);s.trace[0]=40;s.staticS[0]=8;s.cycle[0]=0;
      log(s,'OFFICE: Agent caught the Runner — feed static, rebooting. Run restarts.');
      if(ev)ev.push({type:'caught',monitor:0});
      b1DriveNpc(s);return;}
    if(dist<0.16){ /* hide still recharging: he runs from the Agent */
      b.x=Math.max(0,Math.min(1,b.x+(b.x<b.agentX?-1:1)*0.11*dt));
      b1DriveNpc(s);return;}}
  function moveTo(tx,spd){var d=tx-b.x;
    if(Math.abs(d)<=spd*dt){b.x=tx;return true;}
    b.x+=Math.sign(d)*spd*dt;return false;}
  var SPD=0.11;
  if(b.phase==='goObj'){if(moveTo(b1ObjX(b),SPD))b.phase= o.work>0?'work':'waitPhone';}
  else if(b.phase==='work'){
    if(o.server>=0&&b.servers[o.server].down){b.blocked='server';}
    else{b.objProg+=dt/o.work;
      if(b.objProg>=1){b.objProg=0;
        if(b.floor===2&&b.termIdx<3){b.termIdx++;b.phase='goObj';
          log(s,'OFFICE: terminal '+b.termIdx+'/4 hacked.');}
        else{b.termIdx=0;b.phase='goLift';
          log(s,'OFFICE: '+o.label+' done.');}}}}
  else if(b.phase==='goLift'){
    if(moveTo(b1ElevFrac(b.floor)-0.015,SPD)){
      if(b.floor<4&&b.doors[b.floor-1]){b.blocked='door';}
      else{b.phase='ride';b.rideT=1.2;}}}
  else if(b.phase==='ride'){b.rideT-=dt;
    if(b.rideT<=0){b.floor++;b.termIdx=0;
      b.x=B1_LEVELS[b.floor-1].startX/B1_LEVELS[b.floor-1].world;
      b.phase='goObj';b.agentFloor=b.floor;b.floorFlash=2.5;
      log(s,'OFFICE: Runner reached L'+b.floor+'.');}}
  else if(b.phase==='waitPhone'){ /* at the phone: ring needs a running line */
    ensureNpc(s);s.npc[0].goal=4;s.npc[0].prog=0.99;
    if(!s.switch.screens[0].lines.some(function(L){return L.state==='running';}))
      b.blocked='line';}
  b1DriveNpc(s);}

/* v398 D.L.: "How Luna build board one inside board 7 - do
   the same for the Hotel board." Screen 2 IS Board 3 (the Hotel /
   Switchboard), same method as Screen 1 = Board 1 (v391-v394):
   an AUTOMATED Runner plays the real board alone — 4 floors, run
   to the maintenance door, patch that floor's calls to the right
   jacks (F1 6, F2 8, F3 10, F4 8 — js/board3.js FLOORS need),
   run to the end phone; patched lines persist floor to floor and
   the phone only RINGS once every floor matches (floor 4), on
   this screen's existing switchboard lines. The player is the
   Operator looking ahead, never controlling the Runner: keep the
   PATCH CABLES working (a DOWN exchange stalls patching), keep
   MAINTENANCE DOORS unjammed (a jam blocks the door), reset a
   locked CAMERA (floors 1-3) / DRONE (roof, floor 4 — Board 3
   has drones up there, no cameras) before danger climbs, and
   keep a phone LINE running or the final phone never rings.
   Two Agents hunt her like the real Hotel (agentCount 2); she
   hides in a floor grate when one closes in; a catch resets the
   floor (patched floors stay connected, like the real board).
   Seen = earned: her run progress IS Screen 2's person progress
   (npc[1] is driven by the sim). Layout numbers (world 3900,
   doorX, phoneX, grates, terminals, cameras/drones, NPC slots)
   are the real B3_LAYOUTS from js/board3.js; camera section and
   proportions match Screen 1 (960-unit viewport, ground 374/420,
   cast 114/420 — shared runner-engine proportions). */
var B3_WORLD=3900,B3_FAULT_COST=10;
var B3_FLOORS=[
 {short:'LOBBY EXCHANGE',name:'FLOOR 1 — HOTEL LOBBY EXCHANGE',need:6,
  doorX:2350,phoneX:3780,grates:[650,1350,2000,2750,3400],
  terms:[900,1700,3050],cams:[1050,1800,3100],drones:[],
  slots:[420,780,1130,1490,1840,2200,2550,2910,3260,3620],
  dests:['CONCIERGE','SECURITY','ELEVATOR','OPERATOR','VALET','ROOF'],
  theme:{wall:'#0d1a10',wall2:'#1a2c1c',floor:'#0a2e1c',accent:'#ffb340',win:'lobby'}},
 {short:'GUEST FLOORS',name:'FLOOR 2 — GUEST FLOORS EXCHANGE',need:8,
  doorX:2150,phoneX:3800,grates:[600,1250,1850,2550,3250],
  terms:[900,1600,2900],cams:[1050,2350,3450],drones:[],
  slots:[450,800,1170,1510,1880,2220,2590,2930,3300,3650],
  dests:['SUITE 201','SUITE 204','HOUSEKEEPING','ROOM SERVICE','SPA','BALLROOM','KITCHEN','LAUNDRY'],
  theme:{wall:'#171208',wall2:'#241a0e',floor:'#2a1d10',accent:'#ffb340',win:'doors'}},
 {short:'PENTHOUSE',name:'FLOOR 3 — PENTHOUSE EXCHANGE',need:10,
  doorX:2500,phoneX:3820,grates:[700,1400,2050,2900,3500],
  terms:[1000,1750,3200],cams:[1200,2250,3300],drones:[],
  slots:[440,780,1150,1490,1860,2200,2570,2910,3280,3620],
  dests:['PENTHOUSE','MANAGER','FIRE STN','RADIO','BAKERY','BANK','DOCK 7','HOSPITAL','AIRPORT','POLICE HQ'],
  theme:{wall:'#120e1c',wall2:'#1d1630',floor:'#1a1428',accent:'#c792ff',win:'skyline'}},
 {short:'ROOF EXCHANGE',name:'FLOOR 4 — ROOF EXCHANGE',need:8,
  doorX:2250,phoneX:3790,grates:[600,1300,1950,2700,3400],
  terms:[950,1650,3050],cams:[],drones:[1100,2150,3200],
  slots:[460,810,1160,1520,1870,2230,2580,2940,3290,3630],
  dests:['HELIPAD','ANTENNA','WATER TOWER','SKY BAR','OBSERVATORY','SIGNAL','BEACON','OPERATOR'],
  theme:{wall:'#060d16',wall2:'#0c1622',floor:'#101820',accent:'#8fd0ff',win:'roof'}}];
function b3DetectorWord(floor){return floor===4?'DRONE':'CAMERA';}
function b3CamX(b,LV){LV=LV||B3_FLOORS[b.floor-1];
  var focus=b.x*B3_WORLD,cam=focus-B1_VW/2,max=Math.max(0,B3_WORLD-B1_VW);
  return Math.max(0,Math.min(max,cam));}
function b3View(s){var b=ensureB3(s),LV=B3_FLOORS[b.floor-1];
  return{floor:b.floor,short:LV.short,name:LV.name,level:LV,
    groundFrac:B1_GROUND,runnerFrac:B1_RUNNER_H,camX:b3CamX(b,LV),viewW:B1_VW};}
function freshB3(){return{floor:1,x:120/B3_WORLD,phase:'goDoor',patchIdx:0,objProg:0,
  patched:[false,false,false,false],floorFlash:0,
  agentX:[0.85,0.12],agentFloor:1,hiding:false,hideT:0,hideCd:0,
  cable:{health:100,down:false},doors:[false,false,false,false],
  detector:false,blocked:'',caught:0,runs:0,faultRate:1};}
function ensureB3(s){if(!s.b3||typeof s.b3!=='object')s.b3=freshB3();
  var b=s.b3;
  b.floor=Math.max(1,Math.min(4,Math.round(b.floor)||1));
  b.x=isFinite(b.x)?Math.max(0,Math.min(1,b.x)):120/B3_WORLD;
  if(['goDoor','patch','goPhone','waitPhone'].indexOf(b.phase)<0)b.phase='goDoor';
  b.patchIdx=Math.max(0,Math.min(9,Math.round(b.patchIdx)||0));
  b.objProg=isFinite(b.objProg)?Math.max(0,Math.min(1,b.objProg)):0;
  if(!Array.isArray(b.patched))b.patched=[false,false,false,false];
  for(var p=0;p<4;p++)b.patched[p]=!!b.patched[p];
  if(!isFinite(b.floorFlash)||b.floorFlash<0)b.floorFlash=0;
  if(!Array.isArray(b.agentX))b.agentX=[0.85,0.12];
  for(var a=0;a<2;a++)b.agentX[a]=isFinite(b.agentX[a])?
    Math.max(0,Math.min(1,b.agentX[a])):(a?0.12:0.85);
  b.agentFloor=Math.max(1,Math.min(4,Math.round(b.agentFloor)||1));
  b.hiding=!!b.hiding;
  ['hideT','hideCd'].forEach(function(k){if(!isFinite(b[k])||b[k]<0)b[k]=0;});
  if(!b.cable||typeof b.cable!=='object')b.cable={health:100,down:false};
  b.cable.health=isFinite(b.cable.health)?Math.max(0,Math.min(100,b.cable.health)):100;
  b.cable.down=!!b.cable.down||b.cable.health<=0;
  if(!Array.isArray(b.doors))b.doors=[false,false,false,false];
  for(var d=0;d<4;d++)b.doors[d]=!!b.doors[d];
  b.detector=!!b.detector;
  if(typeof b.blocked!=='string')b.blocked='';
  ['caught','runs'].forEach(function(k){if(!isFinite(b[k])||b[k]<0)b[k]=0;});
  b.faultRate=isFinite(b.faultRate)?Math.max(0,Math.min(1,b.faultRate)):1;
  return b;}
function b3ResetRun(s){var b=ensureB3(s);var keep={caught:b.caught,
    runs:b.runs,faultRate:b.faultRate};
  s.b3=freshB3();Object.keys(keep).forEach(function(k){s.b3[k]=keep[k];});return s.b3;}
/* Faults list for panel/taps: [{kind:'cable'|'door'|'detector',idx,label,floor}] */
function b3Faults(s){var b=ensureB3(s),out=[];
  if(b.cable.down)out.push({kind:'cable',idx:0,
    label:'PATCH CABLES DOWN',floor:b.floor});
  b.doors.forEach(function(jm,i){if(jm)out.push({kind:'door',idx:i,
    label:'MAINTENANCE DOOR JAMMED ON F'+(i+1),floor:i+1});});
  if(b.detector)out.push({kind:'detector',idx:0,
    label:b3DetectorWord(b.floor)+' LOCKED ON HER',floor:b.floor});
  return out;}
/* The fault blocking her NEXT objective (or her right now). */
function b3Block(s){var b=ensureB3(s);
  if(b.blocked==='cable')return{kind:'cable',idx:0,
    label:'PATCH CABLES DOWN — patching stalled'};
  if(b.blocked==='door')return{kind:'door',idx:b.floor-1,
    label:'MAINTENANCE DOOR JAMMED ON F'+b.floor+' — she is blocked'};
  if(b.blocked==='detector')return{kind:'detector',idx:0,
    label:b3DetectorWord(b.floor)+' LOCKED ON HER — reset it'};
  if(b.phase!=='waitPhone'&&b.detector)return{kind:'detector',idx:0,
    label:b3DetectorWord(b.floor)+' LOCKED ON HER — danger climbing'};
  if(!b.patched[b.floor-1]&&b.cable.down&&(b.phase==='patch'||b.phase==='goDoor'))
    return{kind:'cable',idx:0,label:'PATCH CABLES DOWN — she will stall at the panel'};
  if(!b.patched[b.floor-1]&&b.doors[b.floor-1]&&b.phase==='goDoor')
    return{kind:'door',idx:b.floor-1,
      label:'MAINTENANCE DOOR JAMMED ON F'+b.floor+' — she will be blocked'};
  return null;}
function b3Repair(s,kind,idx){
  var b=ensureB3(s);
  var isFault=kind==='cable'?b.cable.down:
    kind==='detector'?b.detector:b.doors[idx];
  if(!isFault)return{ok:false,reason:'That is working fine — nothing to repair.'};
  if(s.data<B3_FAULT_COST)return{ok:false,reason:'Repair costs '+B3_FAULT_COST+' DATA. Tap HACK to earn DATA.'};
  s.data-=B3_FAULT_COST;
  if(kind==='cable'){b.cable.health=100;b.cable.down=false;
    log(s,'HOTEL: patch cables repaired — exchange back up.');}
  else if(kind==='detector'){b.detector=false;
    log(s,'HOTEL: '+b3DetectorWord(b.floor).toLowerCase()+' reset — lock cleared.');}
  else{b.doors[idx]=false;log(s,'HOTEL: maintenance door on F'+(idx+1)+' unjammed.');}
  if(b.blocked===kind)b.blocked='';
  return{ok:true,kind:kind,idx:idx,cost:B3_FAULT_COST};}
function b3Status(s){var b=ensureB3(s),LV=B3_FLOORS[b.floor-1];
  return{floor:b.floor,phase:b.phase,blocked:b.blocked,
    patchIdx:b.patchIdx,need:LV.need,
    label:b.phase==='waitPhone'?'AT THE ESCAPE PHONE':
      b.phase==='patch'?'PATCHING CALLS '+(b.patchIdx+1)+'/'+LV.need:
      b.phase==='goPhone'?'LINES CONNECTED — TO THE PHONE':
      'TO THE MAINTENANCE DOOR',objProg:b.objProg};}
/* Drive npc[1] from the sim so panel % == what is seen. */
function b3DriveNpc(s){var b=ensureB3(s);ensureNpc(s);var n=s.npc[1];
  if(b.phase==='waitPhone'){n.goal=4;n.prog=0.99;return;}
  var LV=B3_FLOORS[b.floor-1],stage=b.floor-1;
  var within=b.phase==='goDoor'?0.25:
    b.phase==='patch'?0.25+0.45*((b.patchIdx+b.objProg)/LV.need):0.85;
  var p=Math.min(0.999,(stage+within)/4),g=Math.min(4,Math.floor(p*5));
  n.goal=g;n.prog=Math.max(0,Math.min(0.99,p*5-g));}
/* One sim tick for Screen 2. Faults degrade with time (faultRate
   scales random breaks; wear is slow). Runner: go to the
   maintenance door, patch the floor's calls one by one, run to
   the end phone, next floor; floor 4 phone rings on a running
   line. Two Agents hunt on her floor; she hides in a grate when
   one closes in (progress pauses), or is caught -> floor resets,
   patched floors stay connected. A locked camera/drone pins her
   in hiding and danger climbs until the Operator resets it. */
function b3Tick(s,dt,ev){
  var b=ensureB3(s);ensureSwitch(s);
  var LV=B3_FLOORS[b.floor-1];
  /* faults wear + random breaks */
  if(!b.cable.down){b.cable.health=Math.max(0,b.cable.health-dt*0.30*b.faultRate);
    if(b.cable.health<=0||Math.random()<dt*0.002*b.faultRate){
      b.cable.health=0;b.cable.down=true;
      log(s,'HOTEL: PATCH CABLES DOWN — patching stalls. Repair it (tap it, NEXT, or panel).');}}
  for(var di=0;di<4;di++)if(!b.doors[di]&&Math.random()<dt*0.0022*b.faultRate){
    b.doors[di]=true;
    log(s,'HOTEL: MAINTENANCE DOOR JAMMED ON F'+(di+1)+' — repair it before she gets there.');}
  if(!b.detector&&b.phase!=='waitPhone'&&Math.random()<dt*0.002*b.faultRate){
    b.detector=true;
    log(s,'HOTEL: '+b3DetectorWord(b.floor)+' LOCKED ON HER — reset it (tap it, NEXT, or panel) or danger climbs.');}
  if(b.floorFlash>0)b.floorFlash=Math.max(0,b.floorFlash-dt);
  b.blocked='';
  if(b.hideCd>0)b.hideCd-=dt;
  if(b.detector&&b.phase!=='waitPhone'){
    /* pinned in a grate while the detector holds her; danger climbs */
    b.blocked='detector';b.hiding=true;
    s.trace[1]=Math.min(100,s.trace[1]+dt*2.2*(1-energyFx(s).traceSlow/100));
    b.agentX=b.agentX.map(function(ax){return Math.max(0,Math.min(1,
      ax+(ax<b.x?-1:1)*dt*0.12));});
    b3DriveNpc(s);return;}
  if(b.hiding){b.hideT-=dt;
    b.agentX=b.agentX.map(function(ax){return Math.max(0,Math.min(1,
      ax+(ax<b.x?-1:1)*dt*0.12));}); /* Agents pass the grate */
    if(b.hideT<=0){b.hiding=false;
      b.agentX=b.agentX.map(function(ax){
        return Math.abs(ax-b.x)<0.3?(b.x<0.5?Math.min(1,b.x+0.38):
          Math.max(0,b.x-0.38)):ax;});}
    b3DriveNpc(s);return;}
  /* two Agents hunt on her floor (real Hotel agentCount 2) */
  if(b.agentFloor!==b.floor){b.agentFloor=b.floor;
    b.agentX=[b.x<0.5?0.92:0.08,b.x<0.5?0.08:0.92];}
  if(b.phase!=='waitPhone'){
    var aSpd=0.026*(1+s.trace[1]/250)*(1-energyFx(s).traceSlow/200);
    var nearest=1;
    b.agentX=b.agentX.map(function(ax,ai){
      var d=Math.abs(ax-b.x);nearest=Math.min(nearest,d);
      return ax+(ax<b.x?1:-1)*Math.min(d,aSpd*(ai?0.75:1)*dt);});
    nearest=Math.min(Math.abs(b.agentX[0]-b.x),Math.abs(b.agentX[1]-b.x));
    if(nearest<0.13&&b.hideCd<=0){b.hiding=true;b.hideT=2;b.hideCd=6;
      log(s,'HOTEL: Agent close — Runner hiding in a grate.');b3DriveNpc(s);return;}
    if(nearest<0.045){ /* caught: floor resets, patched floors stay */
      b.caught++;s.trace[1]=40;s.staticS[1]=8;s.cycle[1]=0;
      b.x=120/B3_WORLD;b.patchIdx=0;b.objProg=0;b.hiding=false;b.detector=false;
      b.phase=b.patched[b.floor-1]?'goPhone':'goDoor';
      b.agentX=[0.85,0.12];
      log(s,'HOTEL: Agent caught her — feed static, rebooting. Floor restarts, patched lines stay connected.');
      if(ev)ev.push({type:'caught',monitor:1});
      b3DriveNpc(s);return;}
    if(nearest<0.09){ /* hide recharging: she runs from the Agent */
      var nearAx=Math.abs(b.agentX[0]-b.x)<Math.abs(b.agentX[1]-b.x)?
        b.agentX[0]:b.agentX[1];
      b.x=Math.max(0,Math.min(1,b.x+(b.x<nearAx?-1:1)*0.11*dt));
      b3DriveNpc(s);return;}}
  function moveTo(tx,spd){var d=tx-b.x;
    if(Math.abs(d)<=spd*dt){b.x=tx;return true;}
    b.x+=Math.sign(d)*spd*dt;return false;}
  var SPD=0.14;
  if(b.phase==='goDoor'){
    if(moveTo(LV.doorX/B3_WORLD,SPD)){
      if(b.doors[b.floor-1])b.blocked='door';
      else if(b.patched[b.floor-1])b.phase='goPhone';
      else{b.phase='patch';b.patchIdx=0;b.objProg=0;}}}
  else if(b.phase==='patch'){
    if(b.cable.down)b.blocked='cable';
    else{b.objProg+=dt/1.2; /* one call patched per ~1.2s */
      if(b.objProg>=1){b.objProg=0;b.patchIdx++;
        if(b.patchIdx>=LV.need){b.patched[b.floor-1]=true;b.phase='goPhone';
          log(s,'HOTEL: F'+b.floor+' lines connected — '+
            (b.floor<4?'to the phone, then F'+(b.floor+1)+'.':
             'every floor matches. The escape phone can ring.'));}
        else log(s,'HOTEL: call patched '+b.patchIdx+'/'+LV.need+
          ' — next: '+LV.dests[b.patchIdx]+'.');}}}
  else if(b.phase==='goPhone'){
    if(moveTo(LV.phoneX/B3_WORLD,SPD)){
      if(b.floor<4){b.floor++;b.x=120/B3_WORLD;b.patchIdx=0;b.objProg=0;
        b.phase=b.patched[b.floor-1]?'goPhone':'goDoor';
        b.agentFloor=b.floor;b.floorFlash=2.5;
        log(s,'HOTEL: Runner reached F'+b.floor+' — '+
          B3_FLOORS[b.floor-1].short+'.');}
      else b.phase='waitPhone';}}
  else if(b.phase==='waitPhone'){ /* final phone: ring needs a running line */
    ensureNpc(s);s.npc[1].goal=4;s.npc[1].prog=0.99;
    if(!s.switch.screens[1].lines.some(function(L){return L.state==='running';}))
      b.blocked='line';}
  b3DriveNpc(s);}
/* v409 D.L.: Screen 3 IS Board 4 (the Server Vault), same method
   as Screen 1 = Board 1 (v390-v394) and Screen 2 = Board 3 Hotel
   (v398): an AUTOMATED Runner plays the real board alone — one
   vault floor, world 2880 wide, 4 terminals at the real Board 4
   spots (x 430/1130/1830/2530, js/dev-fight.js BOARD4), each a
   6-second held hack (a hit interrupts, progress kept),
   enforcers she must fight past (Xtrix Arts: her parries build
   their structure, a full structure bar = takedown = knockdown,
   +1s on the clock per knockdown, capped +12s a run), and a
   90-second clock. All 4 terminals hacked -> she runs to the
   escape phone (x 2760) and it rings on this screen's lines,
   like the real board. CLOCK AT ZERO = the Agent reaches the
   phone first: the run resets AND the hacked terminals reset
   with it (real Board 4 stakes). The player is the Operator
   looking ahead, never controlling her: repair a TERMINAL
   OFFLINE (a hacked terminal drops — repair it, then she must
   re-hack it), unjam the VAULT DOOR between her and the next
   terminal, stop a CLOCK SURGE (clock drains double until
   repaired). Faults cost the standard 10 DATA.
   Seen = earned: her run IS Screen 3's person progress
   (npc[2] is driven by the sim). */
var B4_WORLD=2880,B4_FAULT_COST=10,B4_TIME=90,B4_HACK_S=6,
  B4_BONUS_CAP=12,B4_PHONE_X=2760,B4_START_X=240,B4_DOOR_X=1500;
var B4_TERMS=[430,1130,1830,2530];
function freshB4(){return{x:B4_START_X/B4_WORLD,phase:'goTerm',termIdx:0,
  prog:[0,0,0,0],hacked:[false,false,false,false],
  clock:B4_TIME,bonus:0,fightT:0,retPhase:'goTerm',
  enf:[{x:980/B4_WORLD,down:0,struct:0},{x:1500/B4_WORLD,down:0,struct:0}],
  offline:-1,door:false,surge:false,blocked:'',
  agentX:B4_PHONE_X/B4_WORLD,agentT:0,runs:0,timeouts:0,faultRate:1};}
function ensureB4(s){if(!s.b4||typeof s.b4!=='object')s.b4=freshB4();
  var b=s.b4;
  b.x=isFinite(b.x)?Math.max(0,Math.min(1,b.x)):B4_START_X/B4_WORLD;
  if(['goTerm','hack','fight','goPhone','waitPhone','agent'].indexOf(b.phase)<0)b.phase='goTerm';
  if(['goTerm','hack'].indexOf(b.retPhase)<0)b.retPhase='goTerm';
  b.termIdx=Math.max(0,Math.min(3,Math.round(b.termIdx)||0));
  if(!Array.isArray(b.prog))b.prog=[0,0,0,0];
  for(var p=0;p<4;p++)b.prog[p]=isFinite(b.prog[p])?Math.max(0,Math.min(1,b.prog[p])):0;
  if(!Array.isArray(b.hacked))b.hacked=[false,false,false,false];
  for(var h=0;h<4;h++)b.hacked[h]=!!b.hacked[h];
  b.clock=isFinite(b.clock)?Math.max(0,Math.min(B4_TIME+B4_BONUS_CAP,b.clock)):B4_TIME;
  b.bonus=Math.max(0,Math.min(B4_BONUS_CAP,Math.round(b.bonus)||0));
  b.fightT=isFinite(b.fightT)?Math.max(0,b.fightT):0;
  if(!Array.isArray(b.enf)||b.enf.length!==2)b.enf=freshB4().enf;
  for(var ei=0;ei<2;ei++){var e=b.enf[ei];
    if(!e||typeof e!=='object')e={x:0.5,down:0,struct:0};
    e.x=isFinite(e.x)?Math.max(0,Math.min(1,e.x)):0.5;
    e.down=isFinite(e.down)?Math.max(0,e.down):0;
    e.struct=isFinite(e.struct)?Math.max(0,Math.min(1,e.struct)):0;
    b.enf[ei]=e;}
  b.offline=isFinite(b.offline)?Math.max(-1,Math.min(3,Math.round(b.offline))):-1;
  b.door=!!b.door;b.surge=!!b.surge;
  if(['','offline','door','line'].indexOf(b.blocked)<0)b.blocked='';
  b.agentX=isFinite(b.agentX)?Math.max(0,Math.min(1,b.agentX)):B4_PHONE_X/B4_WORLD;
  b.agentT=isFinite(b.agentT)?Math.max(0,b.agentT):0;
  b.runs=Math.max(0,Math.round(b.runs)||0);
  b.timeouts=Math.max(0,Math.round(b.timeouts)||0);
  b.faultRate=isFinite(b.faultRate)?Math.max(0,b.faultRate):1;
  return b;}
function b4HackedCount(b){return b.hacked.filter(Boolean).length;}
function b4ResetRun(s){var b=ensureB4(s),
  keep={runs:b.runs,timeouts:b.timeouts,faultRate:b.faultRate};
  s.b4=freshB4();Object.keys(keep).forEach(function(k){s.b4[k]=keep[k];});
  return s.b4;}
function b4CamX(b){var focus=b.x*B4_WORLD,cam=focus-B1_VW/2,
  max=Math.max(0,B4_WORLD-B1_VW);
  return Math.max(0,Math.min(max,cam));}
function b4View(s){var b=ensureB4(s);
  return{groundFrac:B1_GROUND,runnerFrac:B1_RUNNER_H,camX:b4CamX(b),viewW:B1_VW};}
function b4Faults(s){var b=ensureB4(s),out=[];
  if(b.offline>=0)out.push({kind:'offline',idx:b.offline,
    label:'TERMINAL '+(b.offline+1)+' OFFLINE'});
  if(b.door)out.push({kind:'door',idx:0,label:'VAULT DOOR JAMMED'});
  if(b.surge)out.push({kind:'surge',idx:0,label:'CLOCK SURGE'});
  return out;}
function b4Block(s){var b=ensureB4(s);
  if(b.blocked==='offline'&&b.offline>=0)return{kind:'offline',idx:b.offline,
    label:'TERMINAL '+(b.offline+1)+' OFFLINE — she cannot hack it'};
  if(b.blocked==='door'&&b.door)return{kind:'door',idx:0,
    label:'VAULT DOOR JAMMED — she is blocked at the door'};
  if(b.surge)return{kind:'surge',idx:0,
    label:'CLOCK SURGE — the clock is draining DOUBLE'};
  if(b.offline>=0)return{kind:'offline',idx:b.offline,
    label:'TERMINAL '+(b.offline+1)+' OFFLINE — its hack was lost, she must re-hack it'};
  if(b.door)return{kind:'door',idx:0,
    label:'VAULT DOOR JAMMED — she will be blocked at the door'};
  return null;}
function b4Repair(s,kind,idx){
  var b=ensureB4(s);
  var isFault=kind==='offline'?(b.offline===idx):kind==='door'?b.door:
    kind==='surge'?b.surge:false;
  if(!isFault)return{ok:false,reason:'That is working fine — nothing to repair.'};
  if(s.data<B4_FAULT_COST)return{ok:false,reason:'Repair costs '+B4_FAULT_COST+
    ' DATA. Tap HACK to earn DATA.'};
  s.data-=B4_FAULT_COST;
  if(kind==='offline'){b.offline=-1;b.prog[idx]=0;
    log(s,'VAULT: terminal '+(idx+1)+' back online — but wiped. She has to hack it again.');}
  else if(kind==='door'){b.door=false;
    log(s,'VAULT: vault door unjammed — she can cross.');}
  else{b.surge=false;
    log(s,'VAULT: clock surge stopped — the clock runs at normal speed again.');}
  if(b.blocked===kind)b.blocked='';
  return{ok:true,kind:kind,idx:idx,cost:B4_FAULT_COST};}
function b4Status(s){var b=ensureB4(s);
  return{phase:b.phase,blocked:b.blocked,termIdx:b.termIdx,
    hacked:b4HackedCount(b),clock:Math.max(0,Math.ceil(b.clock)),
    label:b.phase==='waitPhone'?'AT THE ESCAPE PHONE':
      b.phase==='agent'?'AGENT AT THE PHONE':
      b.phase==='goPhone'?'ALL 4 HACKED — RUNNING TO THE PHONE':
      b.phase==='fight'?'FIGHTING AN ENFORCER':
      b.phase==='hack'?'HACKING TERMINAL '+(b.termIdx+1)+' OF 4':
      'TO TERMINAL '+(b.termIdx+1)+' OF 4',
    hackProg:b.prog[b.termIdx]||0};}
function b4DriveNpc(s){var b=ensureB4(s);ensureNpc(s);var n=s.npc[2];
  if(b.phase==='waitPhone'){n.goal=4;n.prog=0.99;return;}
  /* like Screens 1/2: goal 4 at 99% means AT THE PHONE only —
     the run itself maps onto goals 0-4 below that line */
  var frac=(b4HackedCount(b)+(b.phase==='hack'?b.prog[b.termIdx]:0))/4;
  var p=Math.min(0.85,frac*0.8+(b.phase==='goPhone'?0.05:0));
  var g=Math.min(4,Math.floor(p*5));
  n.goal=g;n.prog=Math.max(0,Math.min(0.99,p*5-g));}
function b4Tick(s,dt,ev){
  var b=ensureB4(s);ensureSwitch(s);
  /* the Agent beat: the clock hit zero, he reaches the phone,
     then the run resets (terminals too — real Board 4 stakes) */
  if(b.phase==='agent'){
    b.agentT-=dt;
    b.agentX+=((B4_PHONE_X/B4_WORLD)-b.agentX)*Math.min(1,dt*2.2);
    b4DriveNpc(s);
    if(b.agentT<=0){b.timeouts++;b.runs++;
      s.trace[2]=40;s.staticS[2]=8;s.cycle[2]=0;
      log(s,'VAULT: the clock hit zero — the Agent reached the phone first. Run over, and the hacked terminals reset with it. Watch the clock.');
      if(ev)ev.push({type:'caught',monitor:2});
      b4ResetRun(s);b4DriveNpc(s);}
    return;}
  /* the clock */
  if(b.phase!=='waitPhone'){
    b.clock-=dt*(b.surge?2:1);
    if(b.clock<=0){b.clock=0;b.phase='agent';b.agentT=2.5;
      b.agentX=b.x<0.55?0.94:0.06;
      log(s,'VAULT: CLOCK AT ZERO — the Agent is going for the phone!');
      b4DriveNpc(s);return;}}
  /* faults break (faultRate scales it, like Screens 1/2) */
  if(b.offline<0&&b4HackedCount(b)>0&&Math.random()<dt*0.0016*b.faultRate){
    var done=[];b.hacked.forEach(function(hh,hi){if(hh)done.push(hi);});
    var pick=done[Math.floor(Math.random()*done.length)];
    b.hacked[pick]=false;b.prog[pick]=0;b.offline=pick;
    if(b.termIdx===pick&&b.phase==='hack')b.phase='goTerm';
    log(s,'VAULT: TERMINAL '+(pick+1)+' WENT OFFLINE — its hack is lost. Repair it (tap it, tap NEXT, or use the panel), then she hacks it again.');}
  if(!b.door&&Math.random()<dt*0.0016*b.faultRate){b.door=true;
    log(s,'VAULT: VAULT DOOR JAMMED — repair it before she needs to cross.');}
  if(!b.surge&&Math.random()<dt*0.0014*b.faultRate){b.surge=true;
    log(s,'VAULT: CLOCK SURGE — the clock is draining DOUBLE until you repair it.');}
  b.blocked='';
  var SPD=300/B4_WORLD,DOORF=B4_DOOR_X/B4_WORLD;
  function moveTo(tx){var d=tx-b.x;
    if(Math.abs(d)<=SPD*dt){b.x=tx;return true;}
    b.x+=Math.sign(d)*SPD*dt;return false;}
  function doorBlocks(tx){return b.door&&
    ((b.x<DOORF-0.005&&tx>DOORF)||(b.x>DOORF+0.005&&tx<DOORF));}
  /* enforcers: down timers, then they hunt her while she works */
  var inFight=false;
  b.enf.forEach(function(e){
    if(e.down>0){e.down-=dt;
      if(e.down<=0){e.struct=0;
        e.x=Math.abs(b.x-0.06)<Math.abs(b.x-0.94)?0.94:0.06;}
      return;}
    if(b.phase==='goPhone'||b.phase==='waitPhone')return;
    var d=Math.abs(e.x-b.x);
    if(d>0.024)e.x+=(e.x<b.x?1:-1)*Math.min(d,0.055*dt);
    else if(b.phase==='hack'||b.phase==='goTerm'||b.phase==='fight'){
      if(b.phase!=='fight'){b.retPhase=b.phase;b.phase='fight';b.fightT=0;
        log(s,'VAULT: enforcer on her — she fights him off.'+
          (b.retPhase==='hack'?' Hack paused, progress kept.':''));}
      inFight=true;}});
  if(b.phase==='fight'){
    b.fightT+=dt;s.trace[2]=Math.min(100,s.trace[2]+dt*1.2);
    var foe=null;
    b.enf.forEach(function(e){if(!foe&&e.down<=0&&Math.abs(e.x-b.x)<=0.03)foe=e;});
    if(!foe)b.phase=b.retPhase;
    else{foe.struct+=dt/2.2; /* her parries build his structure */
      if(foe.struct>=1){foe.down=6;foe.struct=0;
        if(b.bonus<B4_BONUS_CAP){b.bonus++;b.clock+=1;
          log(s,'VAULT: takedown! A knockdown buys +1s on the clock ('+b.bonus+' of '+B4_BONUS_CAP+' max).');}
        else log(s,'VAULT: takedown! (Clock bonus already at the +'+B4_BONUS_CAP+'s cap.)');
        b.phase=b.retPhase;}}
    b4DriveNpc(s);return;}
  if(inFight){b4DriveNpc(s);return;}
  if(b.phase==='goTerm'){
    var tx=B4_TERMS[b.termIdx]/B4_WORLD;
    if(b.offline===b.termIdx)b.blocked='offline';
    else if(doorBlocks(tx)){moveTo(DOORF+(b.x<DOORF?-0.02:0.02));b.blocked='door';}
    else if(moveTo(tx))b.phase='hack';}
  else if(b.phase==='hack'){
    if(b.offline===b.termIdx)b.blocked='offline';
    else{b.prog[b.termIdx]+=dt/B4_HACK_S;
      if(b.prog[b.termIdx]>=1){b.prog[b.termIdx]=0;b.hacked[b.termIdx]=true;
        log(s,'VAULT: terminal '+(b.termIdx+1)+' of 4 hacked.');
        var nx=-1;for(var ti=0;ti<4;ti++)if(!b.hacked[ti]){nx=ti;break;}
        if(nx<0){b.phase='goPhone';
          log(s,'VAULT: all 4 terminals hacked — she is running for the phone!');}
        else{b.termIdx=nx;b.phase='goTerm';}}}}
  else if(b.phase==='goPhone'){
    var px=B4_PHONE_X/B4_WORLD;
    if(doorBlocks(px)){moveTo(DOORF+(b.x<DOORF?-0.02:0.02));b.blocked='door';}
    else if(moveTo(px))b.phase='waitPhone';}
  else if(b.phase==='waitPhone'){
    ensureNpc(s);s.npc[2].goal=4;s.npc[2].prog=0.99;
    if(!s.switch.screens[2].lines.some(function(L){return L.state==='running';}))
      b.blocked='line';}
  b4DriveNpc(s);}

/* v375 D.L.: click a screen = idle automation for that screen. The
   Operator manages MANY people per screen, guiding players through
   that level multiplied by many users, so the work must automate:
   per-screen workers pull game-specific assist tasks from a queue,
   priorities decide order, rules auto-scramble/auto-hack/auto-buy. */

/* v435 (Cliff, D.L. "build and hold" + "also do the 2"):
   Screens 4/5/6 get REAL sims like Screens 1-3 — Board 5 Roof,
   Board 6 Grid Room, Modal World — each matching its represented
   board's previous design (v401 rule). Operator looks ahead and
   repairs faults (10 DATA); never controls the Runner/builder.
   CODE VIEW silhouettes/no buttons exception kept. LOCAL HOLD. */
/* ---- Screen 4: Board 5 ROOF — carry the PG signal ---- */
var B5_WORLD=4800,B5_FAULT_COST=10,B5_PHONE_X=4620,B5_RELAY_X=300;
var B5_ROOFS=[0,1,2,3,4].map(function(i){return{x0:i*960+60,x1:i*960+800};});
function freshB5(){return{x:180/B5_WORLD,roof:0,phase:'goRelay',signal:false,
  enf:[{x:520/B5_WORLD,down:0,struct:0},{x:680/B5_WORLD,down:0,struct:0}],
  jumpT:0,fightT:0,relay:false,antenna:false,storm:false,blocked:'',
  runs:0,caught:0,faultRate:1};}
function ensureB5(s){if(!s.b5||typeof s.b5!=='object')s.b5=freshB5();var b=s.b5;
  b.x=isFinite(b.x)?Math.max(0,Math.min(1,b.x)):180/B5_WORLD;
  b.roof=Math.max(0,Math.min(4,Math.round(b.roof)||0));
  if(['goRelay','fight','run','jump','goPhone','waitPhone'].indexOf(b.phase)<0)b.phase='goRelay';
  b.signal=!!b.signal;b.jumpT=isFinite(b.jumpT)?Math.max(0,Math.min(1,b.jumpT)):0;
  b.fightT=isFinite(b.fightT)?Math.max(0,b.fightT):0;
  if(!Array.isArray(b.enf)||b.enf.length!==2)b.enf=freshB5().enf;
  b.enf.forEach(function(e,i){if(!e||typeof e!=='object')e={x:.1,down:0,struct:0};
    e.x=isFinite(e.x)?Math.max(0,Math.min(1,e.x)):.1;
    e.down=isFinite(e.down)?Math.max(0,e.down):0;
    e.struct=isFinite(e.struct)?Math.max(0,Math.min(1,e.struct)):0;b.enf[i]=e;});
  b.relay=!!b.relay;b.antenna=!!b.antenna;b.storm=!!b.storm;
  if(['','relay','antenna','storm','line'].indexOf(b.blocked)<0)b.blocked='';
  b.runs=Math.max(0,Math.round(b.runs)||0);b.caught=Math.max(0,Math.round(b.caught)||0);
  b.faultRate=isFinite(b.faultRate)?Math.max(0,b.faultRate):1;return b;}
function b5ResetRun(s){var b=ensureB5(s),keep={runs:b.runs,caught:b.caught,faultRate:b.faultRate};
  s.b5=freshB5();Object.keys(keep).forEach(function(k){s.b5[k]=keep[k];});return s.b5;}
function b5CamX(b){return Math.max(0,Math.min(B5_WORLD-B1_VW,b.x*B5_WORLD-B1_VW/2));}
function b5View(s){var b=ensureB5(s);return{groundFrac:B1_GROUND,runnerFrac:B1_RUNNER_H,camX:b5CamX(b),viewW:B1_VW};}
function b5Faults(s){var b=ensureB5(s),out=[];
  if(b.relay)out.push({kind:'relay',idx:0,label:'PG RELAY OFFLINE'});
  if(b.antenna)out.push({kind:'antenna',idx:0,label:'ANTENNA DRIFT'});
  if(b.storm)out.push({kind:'storm',idx:0,label:'STORM CELL OVER THE GAP'});
  return out;}
function b5Block(s){var b=ensureB5(s);
  if(b.blocked==='relay'&&b.relay)return{kind:'relay',idx:0,label:'PG RELAY OFFLINE — no signal to carry'};
  if(b.blocked==='storm'&&b.storm)return{kind:'storm',idx:0,label:'STORM CELL — she cannot jump the gap'};
  if(b.blocked==='antenna'&&b.antenna)return{kind:'antenna',idx:0,label:'ANTENNA DRIFT — the signal cannot transmit'};
  if(b.relay&&!b.signal)return{kind:'relay',idx:0,label:'PG RELAY OFFLINE — repair it before she reaches it'};
  if(b.storm)return{kind:'storm',idx:0,label:'STORM CELL — repair before the next gap'};
  if(b.antenna)return{kind:'antenna',idx:0,label:'ANTENNA DRIFT — repair before the phone'};
  return null;}
function simRepair(s,b,kind,cost,labels,logName){
  var isFault=!!b[kind];
  if(!isFault)return{ok:false,reason:'That is working fine — nothing to repair.'};
  if(s.data<cost)return{ok:false,reason:'Repair costs '+cost+' DATA. Tap HACK to earn DATA.'};
  s.data-=cost;b[kind]=false;if(b.blocked===kind)b.blocked='';
  log(s,logName+': '+labels[kind]);return{ok:true,kind:kind,idx:0,cost:cost};}
function b5Repair(s,kind){return simRepair(s,ensureB5(s),kind,B5_FAULT_COST,
  {relay:'PG relay back online — the signal is trapped no more.',
   antenna:'antenna realigned — the transmit phone can send.',
   storm:'storm cell cleared — the gap jump is safe again.'},'ROOF');}
function b5Status(s){var b=ensureB5(s);
  return{phase:b.phase,blocked:b.blocked,roof:b.roof,signal:b.signal,
   label:b.phase==='waitPhone'?'AT THE TRANSMIT PHONE':
    b.phase==='goPhone'?'SIGNAL CARRIED — RUNNING TO THE PHONE':
    b.phase==='jump'?'JUMPING THE GAP — RAIN FROZEN':
    b.phase==='fight'?'FIGHTING THE WAVE — ROOF '+(b.roof+1)+' OF 5':
    b.phase==='run'?'CARRYING THE SIGNAL — ROOF '+(b.roof+1)+' OF 5':
    'TO THE TRAPPED PG RELAY'};}
function driveNpcFrac(s,i,frac,wait){ensureNpc(s);var n=s.npc[i];
  if(wait){n.goal=4;n.prog=0.99;return;}
  var p=Math.min(0.85,Math.max(0,frac)*0.85),g=Math.min(4,Math.floor(p*5));
  n.goal=g;n.prog=Math.max(0,Math.min(0.99,p*5-g));}
function b5DriveNpc(s){var b=ensureB5(s);
  driveNpcFrac(s,3,(b.roof+(b.phase==='jump'?0.9:b.phase==='run'?0.6:b.phase==='fight'?0.3:0))/5,
    b.phase==='waitPhone');}
function b5Tick(s,dt,ev){var b=ensureB5(s);ensureSwitch(s);
  if(!b.relay&&!b.signal&&Math.random()<dt*0.0016*b.faultRate){b.relay=true;
    log(s,'ROOF: PG RELAY WENT OFFLINE — repair it or there is no signal to carry.');}
  if(!b.antenna&&Math.random()<dt*0.0014*b.faultRate){b.antenna=true;
    log(s,'ROOF: ANTENNA DRIFT — the transmit phone will not send until you repair it.');}
  if(!b.storm&&Math.random()<dt*0.0014*b.faultRate){b.storm=true;
    log(s,'ROOF: STORM CELL over the next gap — she cannot jump until you clear it.');}
  b.blocked='';var SPD=320/B5_WORLD;
  function moveTo(tx){var d=tx-b.x;if(Math.abs(d)<=SPD*dt){b.x=tx;return true;}
    b.x+=Math.sign(d)*SPD*dt;return false;}
  if(b.phase==='goRelay'){
    if(b.relay&&Math.abs(b.x-B5_RELAY_X/B5_WORLD)<0.01)b.blocked='relay';
    else if(moveTo(B5_RELAY_X/B5_WORLD)){
      if(b.relay)b.blocked='relay';
      else{b.signal=true;b.phase='fight';
        log(s,'ROOF: signal picked up from the relay. Carry it roof to roof.');}}}
  else if(b.phase==='fight'){b.fightT+=dt;s.trace[3]=Math.min(100,s.trace[3]+dt*1.1);
    var alive=0;
    b.enf.forEach(function(e){if(e.down>0){e.down-=dt;return;}alive++;
      var d=Math.abs(e.x-b.x);
      if(d>0.022)e.x+=(e.x<b.x?1:-1)*Math.min(d,0.05*dt);
      else e.struct+=dt/1.8;
      if(e.struct>=1){e.down=7;e.struct=0;
        log(s,'ROOF: enforcer down on roof '+(b.roof+1)+'.');}});
    if(!alive){b.phase=b.roof>=4?'goPhone':'run';
      log(s,'ROOF: roof '+(b.roof+1)+' clear.'+(b.roof>=4?' Run for the phone!':''));}}
  else if(b.phase==='run'){
    if(moveTo(B5_ROOFS[b.roof].x1/B5_WORLD)){
      if(b.storm)b.blocked='storm';
      else{b.phase='jump';b.jumpT=0;}}}
  else if(b.phase==='jump'){b.jumpT+=dt/1.6; /* slow jump, rain freezes */
    var x0=B5_ROOFS[b.roof].x1,x1=B5_ROOFS[b.roof+1].x0+40;
    b.x=(x0+(x1-x0)*Math.min(1,b.jumpT))/B5_WORLD;
    if(b.jumpT>=1){b.roof++;b.phase='fight';b.fightT=0;
      b.enf=[{x:(B5_ROOFS[b.roof].x0+420)/B5_WORLD,down:0,struct:0},
             {x:(B5_ROOFS[b.roof].x0+580)/B5_WORLD,down:0,struct:0}];
      log(s,'ROOF: landed roof '+(b.roof+1)+' of 5 — wave incoming.');}}
  else if(b.phase==='goPhone'){
    if(moveTo(B5_PHONE_X/B5_WORLD))b.phase='waitPhone';}
  else if(b.phase==='waitPhone'){
    if(b.antenna)b.blocked='antenna';
    else if(!s.switch.screens[3].lines.some(function(L){return L.state==='running';}))
      b.blocked='line';}
  b5DriveNpc(s);}
/* ---- Screen 5: Board 6 GRID ROOM — cut the grid ---- */
var B6_FAULT_COST=10,B6_STATIONS=[
 {id:'isolate',label:'ISOLATE THE FEED',x:0.16,y:0.34},
 {id:'breaker',label:'PULL THE BREAKER',x:0.34,y:0.24},
 {id:'drain',label:'DRAIN THE CELLS',x:0.20,y:0.68},
 {id:'reroute',label:'REROUTE PG CLEAR',x:0.78,y:0.66},
 {id:'cut',label:'CUT THE MAIN',x:0.86,y:0.34}];
function freshB6(){return{x:0.5,y:0.78,station:0,prog:0,phase:'go',grid:100,
  enf:[],enterT:12,fightT:0,agent:false,hideT:0,
  offline:false,door:false,surge:false,blocked:'',runs:0,caught:0,faultRate:1};}
function ensureB6(s){if(!s.b6||typeof s.b6!=='object')s.b6=freshB6();var b=s.b6;
  b.x=isFinite(b.x)?Math.max(0.05,Math.min(0.95,b.x)):0.5;
  b.y=isFinite(b.y)?Math.max(0.15,Math.min(0.9,b.y)):0.78;
  b.station=Math.max(0,Math.min(5,Math.round(b.station)||0));
  b.prog=isFinite(b.prog)?Math.max(0,Math.min(1,b.prog)):0;
  if(['go','hack','fight','hide','goPhone','waitPhone'].indexOf(b.phase)<0)b.phase='go';
  b.grid=[100,80,60,40,20,0][b.station];
  if(!Array.isArray(b.enf))b.enf=[];
  b.enf=b.enf.slice(0,4).map(function(e){e=e&&typeof e==='object'?e:{};
    return{x:isFinite(e.x)?Math.max(0,Math.min(1,e.x)):0.5,
      y:isFinite(e.y)?Math.max(0,Math.min(1,e.y)):0.3,
      down:isFinite(e.down)?Math.max(0,e.down):0,
      struct:isFinite(e.struct)?Math.max(0,Math.min(1,e.struct)):0};});
  b.enterT=isFinite(b.enterT)?Math.max(0,b.enterT):12;
  b.fightT=isFinite(b.fightT)?Math.max(0,b.fightT):0;
  b.agent=!!b.agent;b.hideT=isFinite(b.hideT)?Math.max(0,b.hideT):0;
  b.offline=!!b.offline;b.door=!!b.door;b.surge=!!b.surge;
  if(['','offline','door','line'].indexOf(b.blocked)<0)b.blocked='';
  b.runs=Math.max(0,Math.round(b.runs)||0);b.caught=Math.max(0,Math.round(b.caught)||0);
  b.faultRate=isFinite(b.faultRate)?Math.max(0,b.faultRate):1;return b;}
function b6ResetRun(s){var b=ensureB6(s),keep={runs:b.runs,caught:b.caught,faultRate:b.faultRate};
  s.b6=freshB6();Object.keys(keep).forEach(function(k){s.b6[k]=keep[k];});return s.b6;}
function b6Faults(s){var b=ensureB6(s),out=[];
  if(b.offline)out.push({kind:'offline',idx:b.station,label:'STATION OFFLINE'});
  if(b.door)out.push({kind:'door',idx:0,label:'GRID DOOR JAMMED'});
  if(b.surge)out.push({kind:'surge',idx:0,label:'TRACE SURGE'});
  return out;}
function b6Block(s){var b=ensureB6(s);
  if(b.blocked==='offline'&&b.offline)return{kind:'offline',idx:b.station,
    label:'STATION OFFLINE — she cannot hack it'};
  if(b.blocked==='door'&&b.door)return{kind:'door',idx:0,
    label:'GRID DOOR JAMMED — she is blocked'};
  if(b.surge)return{kind:'surge',idx:0,label:'TRACE SURGE — danger rises double'};
  if(b.offline)return{kind:'offline',idx:b.station,label:'STATION OFFLINE — repair it'};
  if(b.door)return{kind:'door',idx:0,label:'GRID DOOR JAMMED — repair it'};
  return null;}
function b6Repair(s,kind){return simRepair(s,ensureB6(s),kind,B6_FAULT_COST,
  {offline:'station back online — she can hack it.',
   door:'grid door unjammed — she can cross.',
   surge:'trace surge stopped — danger rises normal again.'},'GRID ROOM');}
function b6Status(s){var b=ensureB6(s);
  return{phase:b.phase,blocked:b.blocked,station:b.station,grid:b.grid,agent:b.agent,
   label:b.agent?'AGENT IN THE ROOM — UNBEATABLE, SHE HIDES':
    b.phase==='waitPhone'?'GRID DOWN — AT THE PHONE':
    b.phase==='goPhone'?'MAIN CUT — RUNNING TO THE PHONE':
    b.phase==='fight'?'FIGHTING ENFORCERS':
    b.phase==='hack'?B6_STATIONS[b.station].label+' '+Math.round(b.prog*100)+'%':
    'TO '+(b.station<5?B6_STATIONS[b.station].label:'THE PHONE')};}
function b6DriveNpc(s){var b=ensureB6(s);
  driveNpcFrac(s,4,(b.station+(b.phase==='hack'?b.prog:0))/5,b.phase==='waitPhone');}
function b6Tick(s,dt,ev){var b=ensureB6(s);ensureSwitch(s);
  if(!b.offline&&b.station<5&&Math.random()<dt*0.0015*b.faultRate){b.offline=true;
    log(s,'GRID ROOM: STATION OFFLINE — repair it or she cannot hack.');}
  if(!b.door&&Math.random()<dt*0.0014*b.faultRate){b.door=true;
    log(s,'GRID ROOM: GRID DOOR JAMMED — repair it before she needs to cross.');}
  if(!b.surge&&Math.random()<dt*0.0013*b.faultRate){b.surge=true;
    log(s,'GRID ROOM: TRACE SURGE — danger rises double until you repair it.');}
  b.blocked='';
  /* enforcers enter after a time, +1 per station cut, cap 4 */
  if(b.enterT>0){b.enterT-=dt;
    if(b.enterT<=0&&b.enf.length<4){
      b.enf.push({x:0.5,y:0.18,down:0,struct:0},{x:0.92,y:0.4,down:0,struct:0});
      log(s,'GRID ROOM: enforcers entered the room.');}}
  /* Trace too high: Agent appears, unbeatable — she hides */
  if(!b.agent&&s.trace[4]>=75&&b.phase!=='waitPhone'){b.agent=true;b.hideT=0;
    b.phase='hide';log(s,'GRID ROOM: TRACE TOO HIGH — an Agent entered. She cannot beat him; she hides.');}
  if(b.agent){b.hideT+=dt;s.trace[4]=Math.max(0,s.trace[4]-dt*6);
    b.x+=(0.12-b.x)*dt*2;b.y+=(0.8-b.y)*dt*2;
    if(b.hideT>=3&&s.trace[4]<45){b.agent=false;b.phase='go';
      log(s,'GRID ROOM: the Agent lost her and left. Back to the grid.');}
    b6DriveNpc(s);return;}
  var SPD=0.16;
  function moveTo(tx,ty){var dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy);
    if(d<=SPD*dt){b.x=tx;b.y=ty;return true;}
    b.x+=dx/d*SPD*dt;b.y+=dy/d*SPD*dt;return false;}
  var foe=null;
  b.enf.forEach(function(e){if(e.down>0){e.down-=dt;return;}
    var d=Math.hypot(e.x-b.x,e.y-b.y);
    if(b.phase==='goPhone'||b.phase==='waitPhone')return;
    if(d>0.07){e.x+=(b.x-e.x)/d*Math.min(d,0.07*dt);e.y+=(b.y-e.y)/d*Math.min(d,0.07*dt);}
    else foe=e;});
  if(foe&&b.phase!=='fight'){b.phase='fight';
    log(s,'GRID ROOM: enforcer on her — she fights him off. Hack paused.');}
  if(b.phase==='fight'){b.fightT+=dt;
    s.trace[4]=Math.min(100,s.trace[4]+dt*(b.surge?2.4:1.2));
    if(!foe)b.phase='go';
    else{foe.struct+=dt/1.8;
      if(foe.struct>=1){foe.down=8;foe.struct=0;
        log(s,'GRID ROOM: enforcer down.');b.phase='go';}}
    b6DriveNpc(s);return;}
  if(b.phase==='go'){var st=B6_STATIONS[b.station];
    if(!st){b.phase='goPhone';}
    else if(b.door&&b.x<0.5&&st.x>0.5){moveTo(0.46,0.55);b.blocked='door';}
    else if(moveTo(st.x,st.y+0.1))b.phase='hack';}
  else if(b.phase==='hack'){
    if(b.offline)b.blocked='offline';
    else{b.prog+=dt/2.2;s.trace[4]=Math.min(100,s.trace[4]+dt*(b.surge?4:2));
      if(b.prog>=1){b.prog=0;
        log(s,'GRID ROOM: '+B6_STATIONS[b.station].label+' done. Grid '+
          [80,60,40,20,0][b.station]+'%.');
        b.station++;b.grid=[100,80,60,40,20,0][b.station];
        if(b.enf.length<4)b.enf.push({x:0.92,y:0.4,down:0,struct:0});
        b.phase=b.station>=5?'goPhone':'go';
        if(b.station>=5)log(s,'GRID ROOM: MAIN CUT — the System grid is down. PG has power. They do not.');}}}
  else if(b.phase==='goPhone'){if(moveTo(0.5,0.86))b.phase='waitPhone';}
  else if(b.phase==='waitPhone'){
    if(!s.switch.screens[4].lines.some(function(L){return L.state==='running';}))
      b.blocked='line';}
  b6DriveNpc(s);}
/* ---- Screen 6: MODAL WORLD — granted user builds ---- */
var MD_FAULT_COST=10,MD_STAGES=['BRIEF THE BUILD','CONNECT THEIR MUSE',
  'PREVIEW THE PACKAGE','APPROVE THE CHANGE','SUBMIT FOR REVIEW'];
function freshModal(){return{stage:0,prog:0,phase:'work',idea:'NEW MECHANIC',
  rejected:false,link:false,queue:false,blocked:'',runs:0,shipped:0,faultRate:1};}
function ensureModal(s){if(!s.modal||typeof s.modal!=='object')s.modal=freshModal();
  var b=s.modal;
  b.stage=Math.max(0,Math.min(5,Math.round(b.stage)||0));
  b.prog=isFinite(b.prog)?Math.max(0,Math.min(1,b.prog)):0;
  if(['work','waitPhone'].indexOf(b.phase)<0)b.phase='work';
  if(typeof b.idea!=='string'||!b.idea)b.idea='NEW MECHANIC';
  b.rejected=!!b.rejected;b.link=!!b.link;b.queue=!!b.queue;
  if(['','rejected','link','queue','line'].indexOf(b.blocked)<0)b.blocked='';
  b.runs=Math.max(0,Math.round(b.runs)||0);
  b.shipped=Math.max(0,Math.round(b.shipped)||0);
  b.faultRate=isFinite(b.faultRate)?Math.max(0,b.faultRate):1;return b;}
function modalResetRun(s){var b=ensureModal(s),
  keep={runs:b.runs,shipped:b.shipped,faultRate:b.faultRate};
  s.modal=freshModal();Object.keys(keep).forEach(function(k){s.modal[k]=keep[k];});
  return s.modal;}
function modalFaults(s){var b=ensureModal(s),out=[];
  if(b.rejected)out.push({kind:'rejected',idx:0,label:'PACKAGE REJECTED'});
  if(b.link)out.push({kind:'link',idx:0,label:'MUSE LINK DROPPED'});
  if(b.queue)out.push({kind:'queue',idx:0,label:'REVIEW QUEUE JAMMED'});
  return out;}
function modalBlock(s){var b=ensureModal(s);
  if(b.blocked==='rejected'&&b.rejected)return{kind:'rejected',idx:0,
    label:'PACKAGE REJECTED — checks failed, fix the package'};
  if(b.blocked==='link'&&b.link)return{kind:'link',idx:0,
    label:'MUSE LINK DROPPED — their Muse cannot build'};
  if(b.blocked==='queue'&&b.queue)return{kind:'queue',idx:0,
    label:'REVIEW QUEUE JAMMED — submit cannot land'};
  if(b.rejected)return{kind:'rejected',idx:0,label:'PACKAGE REJECTED — repair it'};
  if(b.link)return{kind:'link',idx:0,label:'MUSE LINK DROPPED — repair it'};
  if(b.queue)return{kind:'queue',idx:0,label:'REVIEW QUEUE JAMMED — repair it'};
  return null;}
function modalRepair(s,kind){return simRepair(s,ensureModal(s),kind,MD_FAULT_COST,
  {rejected:'package fixed — checks pass, build continues.',
   link:'Muse link restored — their Muse is building again.',
   queue:'review queue cleared — submit can land.'},'MODAL WORLD');}
function modalStatus(s){var b=ensureModal(s);
  return{phase:b.phase,blocked:b.blocked,stage:b.stage,idea:b.idea,
   label:b.phase==='waitPhone'?'SUBMITTED — AT THE PHONE':
    MD_STAGES[Math.min(4,b.stage)]+' '+Math.round(b.prog*100)+'%'};}
function modalDriveNpc(s){var b=ensureModal(s);
  driveNpcFrac(s,5,(b.stage+b.prog)/5,b.phase==='waitPhone');}
function modalTick(s,dt,ev){var b=ensureModal(s);ensureSwitch(s);
  if(!b.rejected&&b.stage>=2&&Math.random()<dt*0.0014*b.faultRate){b.rejected=true;
    log(s,'MODAL WORLD: PACKAGE REJECTED by checks — repair it; nothing ships unchecked.');}
  if(!b.link&&b.stage>=1&&Math.random()<dt*0.0014*b.faultRate){b.link=true;
    log(s,'MODAL WORLD: MUSE LINK DROPPED — repair it so their Muse can build.');}
  if(!b.queue&&b.stage>=3&&Math.random()<dt*0.0013*b.faultRate){b.queue=true;
    log(s,'MODAL WORLD: REVIEW QUEUE JAMMED — repair it before submit.');}
  b.blocked='';
  if(b.phase==='waitPhone'){
    if(!s.switch.screens[5].lines.some(function(L){return L.state==='running';}))
      b.blocked='line';modalDriveNpc(s);return;}
  var faultForStage=['','link','rejected','','queue'][b.stage];
  if(faultForStage&&b[faultForStage]){b.blocked=faultForStage;modalDriveNpc(s);return;}
  b.prog+=dt/7;
  if(b.prog>=1){b.prog=0;b.stage++;
    if(b.stage>=5){b.phase='waitPhone';b.shipped++;
      log(s,'MODAL WORLD: package submitted for review — real change, proof attached. Credit on the game credits page if approved.');}
    else log(s,'MODAL WORLD: '+MD_STAGES[b.stage-1]+' done. Next: '+MD_STAGES[b.stage]+'.');}
  modalDriveNpc(s);}

var SCREEN_TASKS=[
 ['SPOT THE PERSON','CLEAR THE PATH','SLOW THE AGENT','OPEN THE PHONE','EXTRACT'],
 ['CONNECT THE LINE','HIDE IN GRATE','WATCH THE DOOR','ROUTE THE CALL','ANSWER PHONE'],
 ['HACK TERMINAL','DODGE THE AGENT','STEAL WRITE ACCESS','WIPE THE LOG','OPEN VAULT'],
 ['CLEAR THE ROOF','MAKE THE JUMP','HOLD THE RELAY','CARRY THE SIGNAL','TRANSMIT'],
 ['ISOLATE THE FEED','PULL THE BREAKER','DRAIN THE CELLS','REROUTE PG CLEAR','CUT THE MAIN'],
 ['BRIEF THE BUILD','CONNECT THEIR MUSE','PREVIEW THE PACKAGE','APPROVE THE CHANGE','SUBMIT FOR REVIEW']];
var PRIORITIES=['balanced','goals','trace','data'];
function freshAuto(){return{on:true,workers:1,priority:'balanced',queue:[],gen:0,done:0,users:12};}
function freshAutomation(){return{screens:[freshAuto(),freshAuto(),freshAuto(),freshAuto(),freshAuto(),freshAuto()],
  autoScramble:false,autoHack:true,autoBuy:false};} /* v389 P1-2: auto-scramble OFF by default — it spends player DATA */
function workerPool(s){return 5+s.monitors+Math.floor((s.gens.runner||0)/2)+energyFx(s).workerBonus;}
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
    if(typeof s.auto[k]!=='boolean')s.auto[k]=(k==='autoHack');}); /* v389: only auto-HACK defaults on */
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
    ensureSwitch(s);
    if(!a.on||s.staticS[i]>0||!s.switch.screens[i].autoOn)continue; /* limited automation: stopped until check+renew */
    a.genT=(a.genT||0)+dt;
    while(a.genT>=2.2){a.genT-=2.2;
      if(a.queue.length<queueCap(a)){a.queue.push(genTask(s,i));sortQueue(s,i);}}
    if(a.workers<1||!a.queue.length)continue;
    var rate=dt*a.workers*0.22*(1+0.1*(s.gens.terminal||0))*(1+energyFx(s).goalBonus/100);
    var q=a.queue[0];q.prog+=rate;
    while(q&&q.prog>=1){a.queue.shift();a.done++;
      var reward=Math.round((2+q.data*2)*mult(s));
      gain(s,reward);
      advanceNpc(s,i,0.012*q.goal*(1+q.users/12),ev);
      if(q.trace>=3)s.trace[i]=Math.max(0,s.trace[i]-6);
      if(ev)ev.push({type:'auto',monitor:i,amount:reward,label:q.label});
      q=a.queue[0];if(q)q.prog+=0;}}
  /* rules */
  ensureSwitch(s);
  if(s.auto.autoScramble)for(var j=0;j<s.monitors;j++)
    if(s.switch.screens[j].autoOn&&s.trace[j]>75&&s.data>=SCRAMBLE_COST){s.data-=SCRAMBLE_COST;s.trace[j]=Math.max(0,s.trace[j]-50);
      log(s,MONITORS[j].name+': auto-scramble fired — spent '+SCRAMBLE_COST+' DATA (your rule, ON in the panel).');
      if(ev)ev.push({type:'autoscramble',monitor:j});}
  if(s.auto.autoBuy&&s.switch.screens[s.focus].autoOn){var best=null;
    GENS.forEach(function(x){var c=genCost(s,x.id);
      if(!best||c<best.c)best={id:x.id,c:c};});
    if(best&&s.data>=best.c*2)buyGen(s,best.id);}
}
/* v379 D.L.: "Jack and guide doesn't work for user experience. We
   need to ensure we are able to find the phone lines and ensure
   they are up and running." + "We need a switch board simulation
   that user can automate but only for so long." Correction: the
   switchboard is PHYSICAL and ON THE SHIP — not digital, not in
   the PG world. The Operator works the ship's patch board: each
   screen has 3 phone lines to FIND, TEST, REPAIR and KEEP
   RUNNING. Only a RUNNING line can ring the escape phone, so
   helping = keep a line up, guide the person to the ringing
   phone, extract. That is how DATA is earned.
   Automation (workers on the board) runs AUTO_RUN_S seconds,
   then STOPS. The user must CHECK the lines and RENEW by hand.
   No check, no automation — lines wear down and go weak/broken. */
var LINES_PER_SCREEN=3,AUTO_RUN_S=60,REPAIR_COST=5,SCRAMBLE_COST=25;
var RING_S=12,RING_FIRST_S=20,RING_AUTO_LEFT=3,RING_BASE=15,RING_BONUS=25;
var LINE_HEALTH=[85,48,16]; /* one good, one weak, one broken */
var LINE_GOOD_MIN=60,LINE_WEAK_MIN=30; /* v386 plain line words */
function lineStateFor(health){return health>=LINE_GOOD_MIN?'running':
  health>=LINE_WEAK_MIN?'weak':'broken';}
/* One plain label per line, used in panel, logs and help so a
   novice never has to guess from a bare %. GOOD/RUNNING can ring;
   WEAK still wears and will break if ignored; BROKEN cannot ring. */
function lineLabel(L){var pct=Math.round(L.health)+'%';
  if(L.state==='unknown')return 'NOT FOUND — tap NEXT to find it';
  if(L.state==='found')return 'FOUND — NOT TESTED yet · tap NEXT to test it';
  if(L.state==='running')return 'GOOD · RUNNING · '+pct+' · can ring the phone';
  if(L.state==='weak')return 'WEAK · '+pct+' · repair soon — ignored, it breaks';
  return 'BROKEN · '+pct+' · cannot ring — repair it';}
function lineColor(state){return state==='running'?'#46ff7a':
  state==='weak'?'#ffb340':state==='broken'?'#ff5f6d':'#37e0ff';}
/* Short header summary readable without opening the panel, e.g.
   "2/3 lines · 1 WEAK", "0/3 lines · BROKEN", "3/3 lines · GOOD". */
function lineSummaryLabel(sq,compact){
  if(compact)return sq.running+'/'+LINES_PER_SCREEN+' '+
    (sq.weak&&sq.broken?'WEAK+BROKEN':sq.broken?'BROKEN':sq.weak?'WEAK':
     (sq.unknown||sq.found)?'NOT TESTED':'GOOD');
  var t=sq.running+'/'+LINES_PER_SCREEN+' lines';
  if(sq.weak&&sq.broken)return t+' · WEAK+BROKEN';
  if(sq.broken)return t+' · '+(sq.broken>1?sq.broken+' BROKEN':'BROKEN');
  if(sq.weak)return t+' · '+sq.weak+' WEAK';
  if(sq.unknown||sq.found)return t+' · NOT TESTED';
  return t+' · GOOD';}
function lineSummaryColor(sq){return sq.broken?'#ff5f6d':
  sq.weak?'#ffb340':(sq.unknown||sq.found)?'#37e0ff':'#46ff7a';}
function freshLine(i,j){return{health:LINE_HEALTH[(j+i)%3],state:'unknown'};}
function freshSwitchScreen(i){var lines=[];for(var j=0;j<LINES_PER_SCREEN;j++)lines.push(freshLine(i,j));
  return{lines:lines,autoOn:true,autoLeft:AUTO_RUN_S,autoT:0,checks:0,
    found:0,tested:0,repairs:0,extracts:0,expired:0,
    ring:{left:0,autoT:0,missed:0,answered:0}};}
function freshSwitch(){var a=[];for(var i=0;i<6;i++)a.push(freshSwitchScreen(i));return{screens:a};}
function ensureSwitch(s){if(!s.switch||typeof s.switch!=='object')s.switch=freshSwitch();
  if(!Array.isArray(s.switch.screens))s.switch.screens=[];
  for(var i=0;i<6;i++){var w=s.switch.screens[i];
    if(!w||typeof w!=='object'){s.switch.screens[i]=freshSwitchScreen(i);continue;}
    if(!Array.isArray(w.lines))w.lines=[];
    for(var j=0;j<LINES_PER_SCREEN;j++){var L=w.lines[j];
      if(!L||typeof L!=='object'){w.lines[j]=freshLine(i,j);continue;}
      L.health=isFinite(L.health)?Math.max(0,Math.min(100,L.health)):50;
      if(['unknown','found','running','weak','broken'].indexOf(L.state)<0)L.state='unknown';}
    w.autoOn=w.autoOn!==false;
    w.autoLeft=isFinite(w.autoLeft)?Math.max(0,Math.min(AUTO_RUN_S,w.autoLeft)):AUTO_RUN_S;
    if(w.autoLeft<=0)w.autoOn=false;
    ['autoT','checks','found','tested','repairs','extracts','expired'].forEach(function(k){
      if(!isFinite(w[k])||w[k]<0)w[k]=0;});
    if(!w.ring||typeof w.ring!=='object')w.ring={left:0,autoT:0,missed:0,answered:0};
    w.ring.left=isFinite(w.ring.left)?Math.max(0,Math.min(RING_FIRST_S,w.ring.left)):0;
    ['autoT','missed','answered'].forEach(function(k){
      if(!isFinite(w.ring[k])||w.ring[k]<0)w.ring[k]=0;});}
  return s.switch;}
function switchSummary(s,i){ensureSwitch(s);var w=s.switch.screens[i];
  var c={unknown:0,found:0,running:0,weak:0,broken:0};
  w.lines.forEach(function(L){c[L.state]++;});
  /* v390 P2-1/P2-2: repair a WEAK/BROKEN line FIRST — before
     GUIDE (guiding wears the one running line −25 and can knock
     it to WEAK) and before RENEW (renewing AUTO with every line
     broken restarts automation that has nothing runnable). */
  var next=(c.weak+c.broken)>0?'repair':!w.autoOn?'renew':
    c.found>0?'test':c.running>0?'guide':'find';
  return{unknown:c.unknown,found:c.found,running:c.running,weak:c.weak,
    broken:c.broken,autoOn:w.autoOn,autoLeft:Math.ceil(w.autoLeft),
    next:next,extracts:w.extracts,checks:w.checks};}
function earn(s,base){var n=Math.max(1,Math.round(base*mult(s)));gain(s,n);return n;}
/* v382 ringing phone: finishing the final goal does not auto-free.
   The phone in that screen RINGS for RING_S seconds. Tap the right
   flashing phone fast = extract + fast bonus. Wrong phone = wasted
   signal, danger up, ring shorter. Rings out = missed call, and
   since v417 (Cliff c5eccb6) the person is LOST — see personLost.
   Automation (while its run lasts) answers only in the LAST
   RING_AUTO_LEFT seconds if the player has not (v387 P0-4: the
   player's full ring window is theirs — 12s, 20s on the first
   teach ring; auto never shortens it). Base reward only —
   presence pays, absence is not punished.
   Offline progress frees normally at base (no ring while away). */
function ringOf(s,i){ensureSwitch(s);return s.switch.screens[i].ring;}
/* v389 P1-5: EVERY ringing screen is listed, least time first, so
   no ring expires unseen behind another one. anyRing() returns the
   most urgent ring (least time left), not the first found. */
function ringsList(s){ensureSwitch(s);var a=[];
  for(var i=0;i<s.monitors;i++)
    if(s.switch.screens[i].ring.left>0)a.push(i);
  a.sort(function(x,y){return s.switch.screens[x].ring.left-
    s.switch.screens[y].ring.left;});return a;}
function anyRing(s){var a=ringsList(s);return a.length?a[0]:-1;}
function startRing(s,i,ev){var r=ringOf(s,i);if(r.left>0)return false;
  /* v390 P2-9: never start a ring on a FUZZY/static (caught,
     rebooting) screen — the player cannot see the phone there,
     so the ring would expire unfairly. The person stays ready
     (prog 0.99) and ringTick retries once the screen is live. */
  if(s.staticS[i]>0)return false;
  r.left=s.ringTaught?RING_S:RING_FIRST_S;r.autoT=0; /* first ring: longer teach window */
  log(s,MONITORS[i].name+': ☎ PHONE RINGING — tap the flashing phone in '+
    MONITORS[i].name+' before it rings out!');
  if(ev)ev.push({type:'ring',monitor:i});return true;}
function freePerson(s,i){ensureNpc(s);var n=s.npc[i],beforePg=pgEnergy(s);
  if(i===0){var bb=ensureB1(s);bb.runs++;b1ResetRun(s);} /* answered at the Lobby phone: Board 1 run complete, next Runner starts */
  if(i===1){var bh=ensureB3(s);bh.runs++;b3ResetRun(s);} /* answered at the Hotel escape phone: Board 3 run complete, next Runner starts */
  if(i===2){var bv=ensureB4(s);bv.runs++;b4ResetRun(s);} /* v409: answered at the Vault escape phone: Board 4 run complete, next Runner starts */
  if(i===3){var br=ensureB5(s);br.runs++;b5ResetRun(s);}
  if(i===4){var bg=ensureB6(s);bg.runs++;b6ResetRun(s);}
  if(i===5){var bm=ensureModal(s);bm.runs++;modalResetRun(s);}
  n.goal=0;n.prog=0;n.done++;s.freed++;s.totalFreed++;energyNote(s,beforePg);
  noteFreed(s,i,'phone'); /* v417: name + reaction + Luna line + SHE'S OUT beat */
  if(s.totalFreed>=WIN_FREED&&!s.win555){s.win555=true;
    log(s,fmtExact(WIN_FREED)+' FREED — test win state only. No developer grant (not approved).');}}
function answerRing(s,i,byAuto,ev){var r=ringOf(s,i);if(r.left<=0)
    return{ok:false,reason:'No phone is ringing on '+MONITORS[i].name+'.'};
  var bonus=byAuto?0:Math.round(RING_BONUS*Math.min(1,r.left/RING_S));
  var reward=earn(s,RING_BASE+bonus);r.left=0;r.autoT=0;r.answered++;
  var w=s.switch.screens[i];w.extracts++;
  var gi=w.lines.findIndex(function(L){return L.state==='running';});
  if(gi>=0){w.lines[gi].health=Math.max(0,w.lines[gi].health-25);
    w.lines[gi].state=lineStateFor(w.lines[gi].health);}
  s.trace[i]=Math.min(100,s.trace[i]+3);freePerson(s,i);
  log(s,MONITORS[i].name+': '+(byAuto?'automation answered slow':'answered fast')+
    ' — extracted +'+fmt(reward)+' DATA'+(bonus?' (fast bonus +'+fmt(bonus)+')':'')+
    '. FREED '+fmtExact(s.totalFreed)+' of '+fmtExact(WIN_FREED));
  if(ev)ev.push({type:'answered',monitor:i,amount:reward,bonus:bonus,byAuto:!!byAuto});
  return{ok:true,action:'answer',monitor:i,reward:reward,bonus:bonus};}
function tapPhone(s,i,ev){
  if(ringOf(s,i).left>0)return answerRing(s,i,false,ev); /* v389: any ringing phone answers itself */
  var j=anyRing(s);
  if(j<0)return{ok:false,reason:'No phone is ringing right now.'};
  var r=ringOf(s,j);r.left=Math.max(0.5,r.left-3);
  s.trace[i]=Math.min(100,s.trace[i]+8);
  log(s,MONITORS[i].name+': wrong phone — wasted signal, danger up. '+
    MONITORS[j].name+' ring is shorter now ('+Math.ceil(r.left)+'s).');
  if(ev)ev.push({type:'wrongphone',monitor:i,ringing:j});
  return{ok:false,wrong:true,ringing:j,
    reason:'Wrong phone. The most urgent ringing phone is in '+MONITORS[j].name+'.'};}
function ringTick(s,dt,ev){ensureSwitch(s);ensureNpc(s);
  for(var i=0;i<s.monitors;i++){var w=s.switch.screens[i],r=w.ring;
    if(r.left<=0){/* final goal waiting on a running line rings */
      if(!s._offline&&s.npc[i].goal>=4&&s.npc[i].prog>=0.99&&
        w.lines.some(function(L){return L.state==='running';}))
        startRing(s,i,ev);
      continue;}
    if(w.autoOn&&r.left<=RING_AUTO_LEFT){answerRing(s,i,true,ev);continue;}
    r.left-=dt;
    if(r.left<=0){r.left=0;r.autoT=0;r.missed++;
      s.trace[i]=Math.min(100,s.trace[i]+10);
      var gi=w.lines.findIndex(function(L){return L.state==='running';});
      if(gi>=0){w.lines[gi].health=Math.max(0,w.lines[gi].health-25);
        w.lines[gi].state=lineStateFor(w.lines[gi].health);}
      /* v417 (Cliff c5eccb6): a ring that rings out unanswered
         costs the person — they are LOST (v382's "person stays"
         is superseded by D.L.'s LOST direction). Danger +10 and
         the line wear stay, as before. */
      personLost(s,i,'missed',ev);
      if(ev)ev.push({type:'missed',monitor:i});}}}
/* One switchboard action. action: find|test|repair|guide|renew.
   Returns {ok,action,reward,line,reason}. Manual and automation
   use the same rules; automation only calls this while its
   limited run time lasts. */
function switchAction(s,i,action,ev){
  ensureSwitch(s);var w=s.switch.screens[i],name=MONITORS[i].name;
  function done(ok,extra){var r={ok:ok,action:action,monitor:i};
    if(extra)Object.keys(extra).forEach(function(k){r[k]=extra[k];});
    if(ev&&ok)ev.push({type:'line',monitor:i,action:action,
      amount:r.reward||0,line:r.line});return r;}
  if(action==='find'){
    var fi=w.lines.findIndex(function(L){return L.state==='unknown';});
    if(fi<0)return done(false,{reason:'All lines on this screen are found.'});
    w.lines[fi].state='found';w.found++;
    var fr=earn(s,2);log(s,name+': phone line '+(fi+1)+' found. Test it next.');
    return done(true,{line:fi,reward:fr});}
  if(action==='test'){
    var ti=w.lines.findIndex(function(L){return L.state==='found';});
    if(ti<0)return done(false,{reason:'No untested line. Find a line first.'});
    var L=w.lines[ti];L.state=lineStateFor(L.health);w.tested++;
    var tr=earn(s,L.state==='running'?3:1);
    log(s,name+': line '+(ti+1)+' tested — '+lineLabel(L)+'.');
    return done(true,{line:ti,reward:tr,state:L.state});}
  if(action==='repair'){
    var ri=w.lines.findIndex(function(L){return L.state==='broken'||L.state==='weak';});
    if(ri<0)return done(false,{reason:'No WEAK or BROKEN line to repair. Lines are GOOD.'});
    if(s.data<REPAIR_COST)return done(false,{reason:'Repair costs '+REPAIR_COST+' DATA. Tap HACK to earn DATA.'});
    s.data-=REPAIR_COST;w.lines[ri].health=100;w.lines[ri].state='running';w.repairs++;
    log(s,name+': line '+(ri+1)+' repaired — GOOD · RUNNING · 100%. It can ring the phone.');
    return done(true,{line:ri,reward:0});}
  if(action==='guide'){
    if(w.ring.left>0)return answerRing(s,i,false,ev);
    /* v387 P0-2: no ring = nobody can be extracted. Guide only
       moves the person closer to the phone — no payout, no
       extracts count, no "extracted" wording. */
    var gi=w.lines.findIndex(function(L){return L.state==='running';});
    if(gi<0)return done(false,{reason:'No GOOD line. WEAK/BROKEN lines cannot ring the phone — tap NEXT to repair one first.'});
    w.lines[gi].health=Math.max(0,w.lines[gi].health-25);
    w.lines[gi].state=lineStateFor(w.lines[gi].health);
    s.trace[i]=Math.min(100,s.trace[i]+3);
    advanceNpc(s,i,0.34,ev);
    log(s,name+': guided onward — person moved closer to the phone. No extraction yet: the phone rings when they finish their last goal. Line '+(gi+1)+' now '+lineLabel(w.lines[gi])+'.');
    return done(true,{line:gi,reward:0,guided:true});}
  if(action==='renew'){
    /* manual check: look at every found line, then renew automation */
    w.checks++;var seen=0;
    w.lines.forEach(function(L){if(L.state==='found'){L.state=lineStateFor(L.health);seen++;}});
    w.autoOn=true;w.autoLeft=AUTO_RUN_S;w.autoT=0;
    log(s,name+': lines checked by hand'+(seen?' ('+seen+' tested)':'')+
      '. Automation renewed for '+AUTO_RUN_S+'s.');
    return done(true,{reward:0,checked:seen});}
  return done(false,{reason:'Unknown switchboard action.'});}
/* What automation does next on a screen: keep every line up,
   then guide. Returns the action taken or null. */
function autoSwitchStep(s,i,ev){
  ensureSwitch(s);var w=s.switch.screens[i],c=switchSummary(s,i);
  if(w.ring.left>0)return null; /* ringTick answers slow, base only */
  var order=c.found>0?'test':(c.weak+c.broken)>0?'repair':
    c.unknown>0?'find':c.running>0?'guide':null;
  if(!order)return null;
  var r=switchAction(s,i,order,ev);
  if(!r.ok&&order==='repair'&&c.running>0)return switchAction(s,i,'guide',ev);
  return r;}
/* Lines wear down; automation counts down and stops. Manual
   check + renew is the only way to restart it. */
function switchTick(s,dt,ev){
  ensureSwitch(s);
  for(var i=0;i<s.monitors;i++){var w=s.switch.screens[i];
    if(s.staticS[i]>0)continue;
    /* v390 P2-3: slower wear treadmill. Was 0.10 base — a fresh
       GOOD line (85%) went WEAK in ~3 min untouched and line care
       dominated play. Now 0.045 base at full rate only while AUTO
       HELP runs on that screen, quarter rate while it is stopped
       (GOOD→WEAK ≈ 6-7 min running, ~26 min stopped). The sharp
       hits stay: guide/answer/missed call still wear a line −25,
       so care still matters, just not constantly. */
    var decay=dt*(0.045+s.trace[i]*0.0015)*(0.4+systemStrength(s)/100)*
      (w.autoOn?1:0.25);
    w.lines.forEach(function(L,li){
      if(L.state==='running'||L.state==='weak'){
        var before=L.state;L.health=Math.max(0,L.health-decay);
        L.state=lineStateFor(L.health);
        if(L.state!==before){log(s,MONITORS[i].name+': line '+(li+1)+' is now '+
          lineLabel(L)+'. Tap NEXT to repair.');
          if(ev)ev.push({type:'line',monitor:i,action:L.state,line:li,amount:0});}}});
    if(!w.autoOn)continue;
    w.autoLeft-=dt;
    if(w.autoLeft<=0){w.autoLeft=0;w.autoOn=false;w.expired++;
      log(s,MONITORS[i].name+': automation stopped. Check the lines and renew it by hand.');
      if(ev)ev.push({type:'autoexpired',monitor:i});continue;}
    ensureAuto(s);var workers=s.auto.screens[i].workers;
    var interval=Math.max(1.6,4.5-workers*0.5-(s.gens.phone||0)*0.2);
    w.autoT+=dt;
    while(w.autoT>=interval){w.autoT-=interval;autoSwitchStep(s,i,ev);}}}
function freshNpc(){return{goal:0,prog:0,done:0};}
function fresh(){return{data:0,totalData:0,freed:0,totalFreed:0,prestige:0,
  lost:0,totalLost:0,virus:freshVirus(),beat:null,lastFreed:null,poolPos:{}, /* v417: LOST + virus + reward beat */
  writeAccess:0,monitors:1,gens:{phone:0,terminal:0,runner:0,chair:0,modal:0},
  trace:[0,0,0,0,0,0],staticS:[0,0,0,0,0,0],cycle:[0,0,0,0,0,0],
  hackCd:[0,0,0,0,0,0], /* v415: hand-HACK cooldown seconds left, per screen */
  freedTimer:0,focus:0,zoom:false,win555:false,lastSeen:Date.now(),log:[],
  npc:[freshNpc(),freshNpc(),freshNpc(),freshNpc(),freshNpc(),freshNpc()],
  goalCounts:[0,0,0,0,0],seenHowTo:false,guideDone:false,ringTaught:false,codeVision:true,codeViewV385:true,uiSimple:true,screen1:freshScreen1(),b1:freshB1(),b1Taught:false,b3:freshB3(),b3Taught:false,b4:freshB4(),b4Taught:false,b5:freshB5(),b5Taught:false,b6:freshB6(),b6Taught:false,modal:freshModal(),modalTaught:false,
  auto:freshAutomation(),switch:freshSwitch(),autoScrambleV389:true};}
function mult(s){return (1+s.writeAccess*0.25)*(1+energyFx(s).dataBonus/100);}
function dps(s){var r=0;GENS.forEach(function(x){r+=(s.gens[x.id]||0)*x.rate;});
  /* v417: while a virus is IN your systems (stage 2 only),
     generator income runs at half. Warning stage: no effect. */
  return r*mult(s)*(0.6+0.4*s.monitors)*(virusActive(s)?0.5:1);}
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
  if(i===0&&!s._offline){/* v390: Screen 1 progress is the Board 1 sim — outside help feeds his current objective, never skips the run */
    var bb=ensureB1(s);
    if(s.npc[0].goal>=4){s.npc[0].prog=0.99;return;} /* already at the phone: stay ready (ring rules handle the rest) */
    if(bb.phase==='work'){var bo=B1_OBJ[bb.floor-1];
      if(bo.server>=0&&bb.servers[bo.server].down)return; /* server down: even outside help cannot push a dead terminal */
      bb.objProg=Math.min(1,bb.objProg+amount*0.5);}
    else if(bb.phase==='goObj')bb.objProg=Math.min(1,bb.objProg+amount*0.25);
    return;}
  if(i===1&&!s._offline){/* v398: Screen 2 progress is the Hotel sim — outside help feeds her current patch, never skips the run */
    var hb=ensureB3(s);
    if(s.npc[1].goal>=4){s.npc[1].prog=0.99;return;} /* already at the phone: stay ready (ring rules handle the rest) */
    if(hb.phase==='patch'){if(hb.cable.down)return; /* cables down: even outside help cannot patch a dead exchange */
      hb.objProg=Math.min(1,hb.objProg+amount*0.5);}
    return;}
  if(i===2&&!s._offline){/* v409: Screen 3 progress is the Vault sim — outside help feeds her current hack, never skips the run */
    var vb=ensureB4(s);
    if(s.npc[2].goal>=4){s.npc[2].prog=0.99;return;}
    if(vb.phase==='hack'&&vb.offline!==vb.termIdx)
      vb.prog[vb.termIdx]=Math.min(1,vb.prog[vb.termIdx]+amount*0.5);
    return;}
  if(i>=3&&!s._offline){/* v435: Screens 4-6 progress is their sims — help feeds the work, never skips it */
    if(s.npc[i].goal>=4){s.npc[i].prog=0.99;return;}
    if(i===3){var rb=ensureB5(s);
      if(rb.phase==='fight')rb.enf.forEach(function(e){if(e.down<=0)e.struct=Math.min(1,e.struct+amount*0.5);});
      else if(rb.phase==='jump')rb.jumpT=Math.min(1,rb.jumpT+amount*0.5);}
    else if(i===4){var gb=ensureB6(s);
      if(gb.phase==='hack'&&!gb.offline)gb.prog=Math.min(1,gb.prog+amount*0.5);
      else if(gb.phase==='fight')gb.enf.forEach(function(e){if(e.down<=0)e.struct=Math.min(1,e.struct+amount*0.5);});}
    else{var mb=ensureModal(s);
      if(mb.phase==='work'&&!mb.blocked)mb.prog=Math.min(1,mb.prog+amount*0.5);}
    return;}
  if(n.goal>=4&&ringOf(s,i).left>0){n.prog=Math.min(n.prog,0.99);return;}
  n.prog+=amount;
  while(n.prog>=1){n.prog-=1;var g=n.goal;s.goalCounts[g]++;
    if(ev)ev.push({type:'goal',monitor:i,goal:g});
    log(s,MONITORS[i].name+': goal done — '+NPC_GOALS[g].label+'.');
    if(g>=4){
      if(!s._offline){/* phone rings; extract only on answer */
        n.prog=0.99;
        ensureSwitch(s);
        if(s.switch.screens[i].lines.some(function(L){return L.state==='running';}))
          startRing(s,i,ev);
        else log(s,MONITORS[i].name+': person is ready, but no running line can ring the phone. Repair a line.');
        return;}
      freePerson(s,i);n.prog=Math.min(n.prog,0.999);
      if(ev)ev.push({type:'freed',monitor:i,amount:1});
      log(s,MONITORS[i].name+': person freed. FREED '+fmtExact(s.totalFreed)+' of '+fmtExact(WIN_FREED));}
    else n.goal=g+1;}}
function npcRate(s,i){ensureNpc(s);var g=NPC_GOALS[s.npc[i].goal];
  return (5/freedInterval(s)/Math.max(1,s.monitors))*
    (1+0.25*(s.gens[g.gen]||0))*(1+Math.min(1,dps(s)*0.002))*
    (1+energyFx(s).goalBonus/100)*(virusActive(s)?0.5:1);} /* v417: virus halves people's progress too — attack only */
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
  /* v436 first-session pacing (playtest fix): until the FIRST
     person is freed, danger climbs at 45% speed and the sims
     break things at 45% rate, so a new Operator reaches the
     first ring in about a minute instead of 2+ minutes of
     NEXT-tapping at 75 danger. The knobs restore themselves
     the moment totalFreed passes 0. */
  var ff=(s.totalFreed||0)===0;
  if(ff){[s.b1,s.b3,s.b4,s.b5,s.b6,s.modal].forEach(function(b){
      if(b&&isFinite(b.faultRate)&&b.faultRate>0.45)b.faultRate=0.45;});}
  else if(s._ffWas){s._ffWas=false;
    [s.b1,s.b3,s.b4,s.b5,s.b6,s.modal].forEach(function(b){
      if(b&&isFinite(b.faultRate))b.faultRate=1;});}
  if(ff)s._ffWas=true;
  /* v436 scripted first contact (playtest fix, disclosed in the
     log when it fires): the full Office run takes ~2 minutes of
     traverse/work/hide pauses before its first ring — too long
     for a first session. At 45s of first-run play with no ring
     yet, Luna brings the first caller to the Lobby floor early.
     The teaching loop is untouched: the player still keeps a
     LINE running and still ANSWERS the ring by hand. One-time,
     first free only; the sim's own state fields are set the
     same way its reset writes them (no sim logic changes). */
  if(ff){s._ffT=(s._ffT||0)+dt;
    if(s._ffT>=45&&!s._ffBoost){var b0=ensureB1(s);
      if(b0.floor<4&&ringOf(s,0).left<=0&&!s.caughtT){
        s._ffBoost=true;b0.floor=4;b0.phase='goObj';b0.termIdx=0;
        b0.objProg=0;b0.blocked='';b0.agentFloor=4;b0.hiding=false;
        b0.x=B1_LEVELS[3].startX/B1_LEVELS[3].world;
        b0.agentX=b0.x<0.5?0.92:0.08;b0.floorFlash=2.5;
        log(s,'LUNA: first caller is closer than the board shows — bringing her to the Lobby phone now. Keep a LINE running, Operator.');
        ev.push({t:'firstboost'});}}}
  gain(s,dps(s)*dt);
  for(var i=0;i<s.monitors;i++){
    if(Array.isArray(s.hackCd)&&s.hackCd[i]>0)s.hackCd[i]=Math.max(0,s.hackCd[i]-dt); /* v415: hand-HACK cooldown lapses in real time, static or not */
    if(s.staticS[i]>0){s.staticS[i]=Math.max(0,s.staticS[i]-dt);continue;}
    s.cycle[i]+=dt*(0.25+dps(s)*0.01+s.gens.runner*0.02);
    s.trace[i]=Math.min(100,Math.max(0,s.trace[i]+dt*(0.55+s.monitors*0.12)*(1-energyFx(s).traceSlow/100)*(((s.totalFreed||0)===0)?0.45:1)-dt*0.35));
    if(s.cycle[i]>=1){s.cycle[i]-=1;var amt=Math.max(1,Math.round((2+dps(s)*0.5)*mult(s)));
      gain(s,amt);ev.push({type:'data',monitor:i,amount:amt});}
    if(i===0)b1Tick(s,dt,ev); /* v390: real Board 1 sim drives Screen 1 */
    else if(i===1)b3Tick(s,dt,ev); /* v398: real Hotel sim drives Screen 2 */
    else if(i===2)b4Tick(s,dt,ev); /* v409: real Vault sim drives Screen 3 */
    else if(i===3)b5Tick(s,dt,ev); /* v435: real Roof sim drives Screen 4 */
    else if(i===4)b6Tick(s,dt,ev); /* v435: real Grid sim drives Screen 5 */
    else if(i===5)modalTick(s,dt,ev); /* v435: Modal build sim drives Screen 6 */
    else advanceNpc(s,i,dt*npcRate(s,i),ev);
    if(i===0&&false){var sm=ensureScreen1(s);
      if(sm.moment>=3)sm.agent=Math.max(0,sm.agent-dt*0.05);
      else if(sm.moment>0)sm.agent=Math.min(1,sm.agent+dt*(0.014+s.trace[0]*0.0003)*(1-energyFx(s).traceSlow/200));
      if(sm.agent>=1){sm.agent=0;sm.moment=0;sm.caught++;
        s.trace[0]=Math.min(100,s.trace[0]+10);
        ev.push({type:'screen1caught',monitor:0});
        log(s,'OFFICE: Agent reached them — run reset. Assist faster.');}}
    if(s.trace[i]>=100){s.trace[i]=40;s.staticS[i]=20;s.cycle[i]=0;
      personLost(s,i,'caught',ev); /* v417: caught at max danger = that person is LOST */
      ev.push({type:'caught',monitor:i});log(s,MONITORS[i].name+': Runner caught — feed static, rebooting.');}
  }
  /* v417: the SHE'S OUT beat counts down here; a live ring on
     ANOTHER screen shortens it to 1s — the ring always wins. */
  if(s.beat&&s.beat.left>0){s.beat.left-=dt;
    var bring=anyRing(s);
    if(bring>=0&&bring!==s.beat.monitor&&s.beat.left>1)s.beat.left=1;
    if(s.beat.left<=0)s.beat=null;}
  virusTick(s,dt,ev); /* v417: virus schedule / warning / burnout */
  ringTick(s,dt,ev);
  switchTick(s,dt,ev);
  automationTick(s,dt,ev);
  ensureSwitch(s);
  if(s.auto.autoHack&&s.switch.screens[s.focus].autoOn&&s.focus<s.monitors&&s.staticS[s.focus]<=0){
    s.hackT=(s.hackT||0)+dt;
    if(s.hackT>=4){s.hackT=0;var ha=manualHack(s);
      ev.push({type:'data',monitor:s.focus,amount:ha});}}
  return ev;
}
/* v390 P2-4: HACK is DATA only, exactly as its label says
   ("HACK +DATA"). It used to also secretly advance the picked
   person +0.04 of a goal — nowhere explained. Removed; goal
   progress comes from guiding, workers and generators, all of
   which say so. Auto-HACK uses this too, so it is DATA only. */
function hackGain(s){return Math.max(1,Math.round(mult(s)*(1+dps(s)*0.02)));}
function manualHack(s){var amt=hackGain(s);gain(s,amt);return amt;}
/* v415 (Cliff b39c5b8, D.L. push): the HAND on the HACK button is
   no longer free and instant. Hacking is NOISE: every hand hack
   raises danger (Trace) on the hacked screen by HACK_TRACE_COST,
   and that screen then needs HACK_COOLDOWN_S seconds before a
   hand can hack it again (other screens stay hackable). The DATA
   payout is the v390 scaling, unchanged (hackGain/manualHack).
   AUTO-HACK is NOT changed: it is the automation's own quiet
   trickle on the AUTO HELP timer (v389/v390 rules), DATA only,
   no danger, no cooldown — the panel says so in plain words.
   doManualHack is the ONLY path the bar button + HACK tile use. */
var HACK_TRACE_COST=4,HACK_COOLDOWN_S=5;
function ensureHackCd(s){if(!Array.isArray(s.hackCd))s.hackCd=[0,0,0,0,0,0];
  for(var i=0;i<6;i++)if(!isFinite(s.hackCd[i])||s.hackCd[i]<0)s.hackCd[i]=0;
  return s.hackCd;}
function hackInfo(s,i){ensureHackCd(s);
  return{gain:hackGain(s),cost:HACK_TRACE_COST,cdMax:HACK_COOLDOWN_S,
    cdLeft:Math.max(0,s.hackCd[i]||0),trace:Math.round(s.trace[i]),
    open:i<s.monitors,static:s.staticS[i]>0,
    ready:i<s.monitors&&s.staticS[i]<=0&&!(s.hackCd[i]>0)};}
/* The plain-words readout, ONE source for the panel HACK section:
   target, cost, cooldown/ready, and the effect on DATA, danger,
   the person and the phone lines — "no change" said out loud. */
function hackReadout(s,i){var hi=hackInfo(s,i);
  var tgt='TARGET: '+monitorLabel(i)+' — '+MONITORS[i].cam+'.';
  if(!hi.open)return tgt+' This screen is not open yet — open it in BUY HELP below, then HACK works on it.';
  var eff='EFFECT if you tap HACK: +'+hi.gain+' DATA · danger +'+hi.cost+
    ' on THIS screen (now '+hi.trace+'/100) · the person: no change · the phone lines: no change.';
  var cost='COST: no DATA. The cost is the noise — danger rises on this screen.';
  if(hi.static)return tgt+' This screen is rebooting (static) — HACK waits until the feed is back. '+eff;
  if(hi.cdLeft>0)return tgt+' COOLING DOWN: wait '+Math.ceil(hi.cdLeft)+
    's — this screen was just hacked. Other screens can be hacked now. '+cost+' '+eff;
  return tgt+' READY. '+cost+' '+eff+' Then this screen needs '+
    hi.cdMax+'s to cool down before a hand can hack it again.';}
function doManualHack(s,i){ensureHackCd(s);
  if(i==null)i=s.focus;
  if(i>=s.monitors)return{ok:false,i:i,reason:'That screen is not open yet. Open it in BUY HELP first.'};
  if(s.staticS[i]>0)return{ok:false,i:i,reason:MONITORS[i].name+' is rebooting (static) — wait for the feed to come back, then HACK works.'};
  if(s.hackCd[i]>0)return{ok:false,i:i,cdLeft:s.hackCd[i],
    reason:'HACK is cooling down on '+MONITORS[i].name+' — wait '+Math.ceil(s.hackCd[i])+'s. Other screens can be hacked now.'};
  var amt=manualHack(s);
  s.trace[i]=Math.min(100,s.trace[i]+HACK_TRACE_COST);
  s.hackCd[i]=HACK_COOLDOWN_S;
  log(s,MONITORS[i].name+': hacked by hand. +'+amt+' DATA · danger +'+HACK_TRACE_COST+
    ' there (now '+Math.round(s.trace[i])+'/100) · person: no change · lines: no change.');
  return{ok:true,i:i,amt:amt,traceCost:HACK_TRACE_COST,trace:s.trace[i]};}
function buyGen(s,id){var c=genCost(s,id);if(s.data<c)return false;
  s.data-=c;s.gens[id]++;log(s,GENS.filter(function(x){return x.id===id;})[0].name+' level '+s.gens[id]+'.');
  ensureNpc(s);for(var i=0;i<s.monitors;i++)
    if(NPC_GOALS[s.npc[i].goal].gen===id)advanceNpc(s,i,0.08,null);
  return true;}
/* v390 P2-5: dps() multiplies ALL generator income by
   (0.6 + 0.4 × monitors), so a monitor buy is also an income
   upgrade (+40% at 1→2 screens, less as screens grow). It was
   silent; now the shop card, the buy message and the log all
   state the boost plainly. */
function monitorBoostPct(s){var f=0.6+0.4*s.monitors;
  return Math.round(((f+0.4)/f-1)*100);}
/* v392: ONE price source for the next monitor. The canvas chip,
   the locked-tap message, the panel OPEN button and buyMonitor's
   afford check + charge ALL read this — displayed == charged ==
   checked, they cannot drift apart. */
/* v436 economy scaling (D.L. directed the playtest fix list;
   formula stated in BRUNO_GROQ_NOTES for his veto): at high
   balances DATA had stopped constraining anything — every
   everyday price cost under a second of income. EXTRACT and
   screen-open prices now scale gently with lifetime FREED:
     scale = 1 + min(2, totalFreed / 2500)
   i.e. 1x at 0 freed, 2x at 2,500, capped 3x from 5,000 on.
   Fault repair stays 10 DATA (Cliff's standard). Prices are
   rounded to the nearest 10 so displayed == charged exactly. */
function priceScale(s){return 1+Math.min(2,(s.totalFreed||0)/2500);}
function monitorPrice(s){if(s.monitors>=6)return 0;
  return Math.round(MONITOR_COST[s.monitors]*priceScale(s)/10)*10;}
function extractCost(s){return Math.round((100+(s.totalFreed||0)*10)*priceScale(s)/10)*10;}
/* what a locked monitor's chip/message should SHOW: the next
   monitor shows its true (scaled) price; later monitors show
   their base price until they become next. */
function displayCost(s,i){return i===s.monitors?monitorPrice(s):MONITOR_COST[i];}
function buyMonitor(s){if(s.monitors>=6)return false;var c=monitorPrice(s);
  if(s.data<c)return false;var boost=monitorBoostPct(s);
  s.data-=c;s.monitors++;
  log(s,'Monitor online: '+MONITORS[s.monitors-1].name+
    '. All income boosted +'+boost+'%.');return true;}
function emergency(s,kind){var i=s.focus;
  if(kind==='scramble'){if(s.data<25)return false;
    /* v436 P2: at low danger SCRAMBLE would cut almost nothing
       for the full 25 DATA — refuse with the reason on the log
       instead of silently wasting the player's DATA. */
    if(s.trace[i]<15){s._emgReason='Danger on '+MONITORS[i].name+' is already low ('+Math.round(s.trace[i])+'%) — SCRAMBLE would waste 25 DATA. It cuts danger by 50; save it for when danger climbs.';
      log(s,MONITORS[i].name+': scramble held — danger already low, 25 DATA saved.');return false;}
    s.data-=25;s.trace[i]=Math.max(0,s.trace[i]-50);
    log(s,MONITORS[i].name+': trace scrambled.');advanceNpc(s,i,0.05,null);return true;}
  if(kind==='cut'){s.staticS[i]=10;s.trace[i]=0;log(s,MONITORS[i].name+': feed cut. The System loses the trail.');return true;}
  if(kind==='extract'){var c=extractCost(s);if(s.data<c)return false;s.data-=c;
    ensureNpc(s);var bpg=pgEnergy(s);s.goalCounts[4]++;s.npc[i].done++;s.npc[i].goal=0;s.npc[i].prog=0;
    if(i===0){ensureB1(s).runs++;b1ResetRun(s);}if(i===1){ensureB3(s).runs++;b3ResetRun(s);}
    if(i===2){ensureB4(s).runs++;b4ResetRun(s);}
    if(i===3){ensureB5(s).runs++;b5ResetRun(s);}
    if(i===4){ensureB6(s).runs++;b6ResetRun(s);}
    if(i===5){ensureModal(s).runs++;modalResetRun(s);}
    s.freed++;s.totalFreed++;energyNote(s,bpg);s.trace[i]=Math.min(100,s.trace[i]+20);
    noteFreed(s,i,'extract'); /* v417: an extract is a free — same name/beat/Luna line */
    if(s.totalFreed>=WIN_FREED)s.win555=true;
    log(s,MONITORS[i].name+': emergency extract. FREED '+fmtExact(s.totalFreed)+' of '+fmtExact(WIN_FREED));return true;}
  return false;}
function prestigeGain(s){return Math.floor(Math.sqrt(s.freed/10));}
function prestige(s){var gainWa=prestigeGain(s);if(gainWa<1)return false;
  var keep={totalFreed:s.totalFreed,totalLost:s.totalLost,poolPos:s.poolPos,totalData:s.totalData,prestige:s.prestige+1,
    writeAccess:s.writeAccess+gainWa,win555:s.win555,log:s.log,goalCounts:s.goalCounts,
    seenHowTo:s.seenHowTo,guideDone:s.guideDone,ringTaught:s.ringTaught,codeVision:s.codeVision,codeViewV385:true,uiSimple:true,screen1:s.screen1,auto:s.auto,switch:s.switch,autoScrambleV389:true,b1Taught:s.b1Taught,b3Taught:s.b3Taught,b4Taught:s.b4Taught,b5Taught:s.b5Taught,b6Taught:s.b6Taught,modalTaught:s.modalTaught};
  var n=fresh();Object.keys(keep).forEach(function(k){n[k]=keep[k];});
  Object.keys(n).forEach(function(k){s[k]=n[k];});
  log(s,'WRITE ACCESS +'+gainWa+' — monitors rebooted stronger.');return true;}
/* Capped offline progress at half rate; returns Luna's report or null. */
function awayGain(s,now,minS){
  var away=Math.floor((now-(isFinite(s.lastSeen)?s.lastSeen:now))/1000);
  if(away<minS)return null;
  var capped=Math.min(away,OFFLINE_CAP_S);
  var data=Math.floor(dps(s)*capped*0.5);
  var freed=Math.min(50,Math.floor(capped/freedInterval(s)*0.5));
  gain(s,data);ensureNpc(s);ensureSwitch(s);
  var needCheck=0;
  for(var oi=0;oi<s.monitors;oi++){var ow=s.switch.screens[oi];
    ow.autoLeft=Math.max(0,ow.autoLeft-capped);
    if(ow.autoLeft<=0){if(ow.autoOn)needCheck++;ow.autoOn=false;}
    ow.lines.forEach(function(L){if(L.state==='running'||L.state==='weak'){
      L.health=Math.max(0,L.health-Math.min(30,capped*0.01));
      L.state=lineStateFor(L.health);}});}
  s._offline=true;
  for(var k=0;k<freed;k++)advanceNpc(s,k%Math.max(1,s.monitors),5,null);
  delete s._offline;
  if(s.totalFreed>=WIN_FREED)s.win555=true;
  s.lastSeen=now;
  return{awayS:away,cappedS:capped,data:data,freed:freed,needCheck:needCheck};}
function offline(s,now){return awayGain(s,now,60);}
/* v389 P1-3: a still-open tab in the background stops rAF, so the
   idle game earned almost nothing. On return, the SAME capped
   half-rate away math covers the hidden interval (30s+). tick()
   clamps dt per frame, so the gap is never double-counted. */
function hiddenGain(s,now){return awayGain(s,now,30);}
function sanitize(raw){
  var s=fresh();if(!raw||typeof raw!=='object')return s;
  ['data','totalData','freed','totalFreed','prestige','writeAccess'].forEach(function(k){
    if(isFinite(raw[k])&&raw[k]>=0)s[k]=Math.min(raw[k],1e15);});
  /* v417: LOST counts + virus + line pools restore clamped;
     the beat itself is transient (a reload mid-beat just ends
     the banner — lastFreed is kept for the panel line). */
  ['lost','totalLost'].forEach(function(k){
    if(isFinite(raw[k])&&raw[k]>=0)s[k]=Math.min(raw[k],1e15);});
  if(raw.virus&&typeof raw.virus==='object'){s.virus={stage:raw.virus.stage,
    left:raw.virus.left,next:raw.virus.next};ensureVirus(s);}
  if(raw.poolPos&&typeof raw.poolPos==='object')s.poolPos=raw.poolPos;
  if(raw.lastFreed&&typeof raw.lastFreed==='object')s.lastFreed=raw.lastFreed;
  s.monitors=Math.max(1,Math.min(6,Math.round(raw.monitors)||1));
  GENS.forEach(function(x){var v=raw.gens&&raw.gens[x.id];
    s.gens[x.id]=isFinite(v)?Math.max(0,Math.min(999,Math.round(v))):0;});
  ['trace','staticS','cycle'].forEach(function(k){
    if(Array.isArray(raw[k]))for(var i=0;i<6;i++)
      s[k][i]=isFinite(raw[k][i])?Math.max(0,Math.min(k==='trace'?100:60,raw[k][i])):0;});
  /* v415: hand-HACK cooldowns restore clamped (a few seconds at
     most — a reload can never hand back a long lockout). */
  if(Array.isArray(raw.hackCd))for(var hi2=0;hi2<6;hi2++)
    s.hackCd[hi2]=isFinite(raw.hackCd[hi2])?Math.max(0,Math.min(HACK_COOLDOWN_S,raw.hackCd[hi2])):0;
  if(Array.isArray(raw.npc))for(var ni=0;ni<6;ni++){var rn=raw.npc[ni];
    if(rn&&typeof rn==='object'){s.npc[ni].goal=Math.max(0,Math.min(4,Math.round(rn.goal)||0));
      s.npc[ni].prog=isFinite(rn.prog)?Math.max(0,Math.min(0.999,rn.prog)):0;
      s.npc[ni].done=isFinite(rn.done)?Math.max(0,Math.round(rn.done)):0;}}
  if(Array.isArray(raw.goalCounts))for(var gi=0;gi<5;gi++)
    s.goalCounts[gi]=isFinite(raw.goalCounts[gi])?Math.max(0,Math.round(raw.goalCounts[gi])):0;
  s.seenHowTo=!!raw.seenHowTo;s.guideDone=!!raw.guideDone;s.ringTaught=!!raw.ringTaught;
  s.uiSimple=true; /* v385 D.L.: CODE VIEW on by default. Saves from before v385 (incl. v384 clear-room default) migrate ON once; after that the player's own toggle choice is respected. */
  s.codeViewV385=true;s.codeVision=raw.codeViewV385===true?raw.codeVision===true:true;
  s.b1Taught=!!raw.b1Taught;s.b3Taught=!!raw.b3Taught;s.b4Taught=!!raw.b4Taught;s.b5Taught=!!raw.b5Taught;s.b6Taught=!!raw.b6Taught;s.modalTaught=!!raw.modalTaught;
  if(raw.b4&&typeof raw.b4==='object'){s.b4=raw.b4;ensureB4(s);} /* v435: Vault sim restores too */
  if(raw.b5&&typeof raw.b5==='object'){s.b5=raw.b5;ensureB5(s);}
  if(raw.b6&&typeof raw.b6==='object'){s.b6=raw.b6;ensureB6(s);}
  if(raw.modal&&typeof raw.modal==='object'){s.modal=raw.modal;ensureModal(s);}
  if(raw.b3&&typeof raw.b3==='object'){s.b3=raw.b3;ensureB3(s);} /* pre-v398 saves get a fresh Hotel sim — no corrupt state */
  if(raw.b1&&typeof raw.b1==='object'){s.b1=raw.b1;ensureB1(s);} /* pre-v390 saves get a fresh sim — no corrupt state */
  if(raw.screen1&&typeof raw.screen1==='object'){s.screen1=freshScreen1();
    s.screen1.moment=Math.max(0,Math.min(4,Math.round(raw.screen1.moment)||0));
    ['agent','assists','runs','caught'].forEach(function(k){
      if(isFinite(raw.screen1[k])&&raw.screen1[k]>=0)s.screen1[k]=raw.screen1[k];});
    s.screen1.agent=Math.min(1,s.screen1.agent);}
  if(raw.auto&&typeof raw.auto==='object'){s.auto=raw.auto;ensureAuto(s);}
  /* v389 P1-2 migration: saves made while auto-scramble defaulted ON
     get it turned OFF once; a player who turns it ON after v389
     keeps their choice (flag saved with the state). */
  if(raw.autoScrambleV389===true)s.autoScrambleV389=true;
  else{s.auto.autoScramble=false;s.autoScrambleV389=true;}
  if(raw.switch&&typeof raw.switch==='object'){s.switch=raw.switch;ensureSwitch(s);}
  s.focus=Math.max(0,Math.min(s.monitors-1,Math.round(raw.focus)||0));
  /* v409: the target is WIN_FREED (10,000) now; a save that
     already earned the flag under the old 555 target keeps it. */
  s.win555=!!raw.win555||s.totalFreed>=WIN_FREED;
  s.lastSeen=isFinite(raw.lastSeen)?raw.lastSeen:Date.now();
  if(Array.isArray(raw.log))s.log=raw.log.slice(0,6).map(String);
  return s;}
/* v409 D.L.: every Board 7 button/control says what it is for.
   ONE shared tooltip system (built in build()): hover on desktop,
   press-and-HOLD (~400ms) on touch — a hold shows the tip and
   does NOT fire the button; a quick tap works as before. DOM
   buttons carry their purpose in data-tip: fixed buttons from
   B7_TIPS by id, every other button from its label via
   tipForText, swept by applyTips after every panel render, so no
   button can ship without one. Canvas areas resolve tips from the
   same hit geometry the taps use (tipAt, in build()). */
var B7_TIPS={
  b7NextBtn:'NEXT — do the one next step for the picked screen (repair a fault, test a line, guide the person). When in doubt, tap NEXT.',
  b7AnswerBtn:'ANSWER — answer the ringing phone on the picked screen to free the person. Only works while a phone is ringing.',
  b7HackBtn:'HACK — tap to earn DATA by hand on the picked screen. Hacking is noisy: danger +4 on that screen, then that screen needs 5s to cool down before a hand can hack it again. The person and the phone lines do not change. Small and steady; guiding a person to a ringing phone earns far more.',
  b7PanelBtn:'PANEL — open Luna\u2019s panel: the switchboard, help, goals, and everything you can buy.',
  b7MenuBtn:'MENU — the CODE VIEW and SOUND switches live here.',
  b7InfoBtn:'(i) WORDS + BUTTONS — plain-words meanings for every word and button in Board 7.',
  b7MenuCodeBtn:'CODE VIEW — ON: screens show the plain code view (silhouettes + rain) and taps only pick; repairs go through NEXT or the panel. OFF: the full picture, fault tags tappable. The ringing phone answers by tap in both views.',
  b7MenuSoundBtn:'SOUND — the phone ring sound, on or off. Kept on this device.'};
function tipForText(txt){txt=(txt||'').replace(/\s+/g,' ').trim();
  var T=[['PURGE','Kill the virus attacking your systems — 30 DATA. During the warning it never lands; during the attack the half-power effect ends at once.'],
   ['REPAIR','Fix this fault — costs 10 DATA. She can move again once it is fixed.'],
   ['UNJAM','Unjam this door — costs 10 DATA.'],
   ['RESET','Reset this — costs 10 DATA.'],
   ['ANSWER','Answer this ringing phone to free the person. Fast answers earn bonus DATA.'],
   ['TEST','Test a phone line to learn if it is GOOD, WEAK or BROKEN.'],
   ['RENEW','Restart this line: pay its cost to bring it back toward full health.'],
   ['CHECK LINES','Check every line on this screen and renew AUTO HELP (the 60-second timer).'],
   ['GUIDE','Move this person one goal closer to the phone.'],
   ['FIND','Find a phone line on this screen.'],
   ['HACK','Earn DATA by hand on the picked screen. Noisy: danger +4 there, then a 5s cool down on that screen.'],
   ['START OVER','Prestige: start Board 7 over for a permanent WRITE ACCESS bonus. Needs 10 people freed since the last start over.'],
   ['RESET SAVE','Erase ALL Board 7 progress on this device. Tap once to arm it, again to erase.'],
   ['FREE THIS PERSON','Emergency extract: pay DATA to free the picked person right now.'],
   ['LOWER DANGER','Spend 25 DATA to lower danger (Trace) on the picked screen.'],
   ['PAUSE SCREEN','Cut this screen\u2019s feed for a short time to cool danger down.'],
   ['OPEN','Open this screen with DATA — more screens open = more people to help at once.'],
   ['ZOOM','Zoom the picked screen big. Tap the screen again to go back.'],
   ['SHOW ALL','Back to all 6 screens.'],
   ['CLOSE','Close the panel.'],
   ['EXIT','Leave Board 7. Your progress is saved on this device.'],
   ['HOW TO PLAY','The full how-to, in plain words.'],
   ['GOT IT','Got it — hide this.'],
   ['START','Start playing Board 7.'],
   ['WORKERS','Turn the workers on this screen on or off.'],
   ['+ WORKER','Give this screen one more worker (workers run AUTO HELP jobs).'],
   ['\u2212 WORKER','Take one worker away from this screen.'],
   ['AUTO-SCRAMBLE','A rule you can turn on: it spends 25 DATA to lower danger whenever danger passes 75, and logs every spend.'],
   ['AUTO-HACK','Auto-HACK the picked screen while AUTO HELP runs.'],
   ['AUTO-BUY','Auto-buy the cheapest help when you can afford it (keeps savings).']];
  for(var i=0;i<T.length;i++)if(txt.indexOf(T[i][0])===0)return T[i][1];
  if(/Lv\d|— .* DATA/.test(txt))return'Buy this help with DATA — it earns and helps on its own. The cost is in the label.';
  return txt?('Button: '+txt):'Board 7 button.';}
function applyTips(scope){if(!scope||!scope.querySelectorAll)return;
  scope.querySelectorAll('button').forEach(function(b){
    if(b.getAttribute('data-tip'))return;
    b.setAttribute('data-tip',(b.id&&B7_TIPS[b.id])||tipForText(b.textContent));});}
var Pure={fresh:fresh,mult:mult,dps:dps,genCost:genCost,tick:tick,
  manualHack:manualHack,hackGain:hackGain,hackInfo:hackInfo,hackReadout:hackReadout,
  doManualHack:doManualHack,HACK_TRACE_COST:HACK_TRACE_COST,HACK_COOLDOWN_S:HACK_COOLDOWN_S,
  buyGen:buyGen,buyMonitor:buyMonitor,monitorBoostPct:monitorBoostPct,
  emergency:emergency,prestige:prestige,prestigeGain:prestigeGain,
  offline:offline,hiddenGain:hiddenGain,sanitize:sanitize,advanceNpc:advanceNpc,npcRate:npcRate,
  screen1Assist:screen1Assist,ensureScreen1:ensureScreen1,SCREEN1_MOMENTS:SCREEN1_MOMENTS,
  ensureB3:ensureB3,b3Tick:b3Tick,b3Repair:b3Repair,b3Block:b3Block,b3Faults:b3Faults,b3Status:b3Status,
  freshB4:freshB4,ensureB4:ensureB4,b4Tick:b4Tick,b4Repair:b4Repair,
  b4Faults:b4Faults,b4Block:b4Block,b4Status:b4Status,b4View:b4View,
  b4ResetRun:b4ResetRun,B4_TERMS:B4_TERMS,B4_TIME:B4_TIME,
  freshB5:freshB5,ensureB5:ensureB5,b5Tick:b5Tick,b5Repair:b5Repair,b5Block:b5Block,b5Faults:b5Faults,b5Status:b5Status,b5View:b5View,b5ResetRun:b5ResetRun,B5_ROOFS:B5_ROOFS,B5_FAULT_COST:B5_FAULT_COST,
  freshB6:freshB6,ensureB6:ensureB6,b6Tick:b6Tick,b6Repair:b6Repair,b6Block:b6Block,b6Faults:b6Faults,b6Status:b6Status,b6ResetRun:b6ResetRun,B6_STATIONS:B6_STATIONS,B6_FAULT_COST:B6_FAULT_COST,
  freshModal:freshModal,ensureModal:ensureModal,modalTick:modalTick,modalRepair:modalRepair,modalBlock:modalBlock,modalFaults:modalFaults,modalStatus:modalStatus,modalResetRun:modalResetRun,MD_STAGES:MD_STAGES,MD_FAULT_COST:MD_FAULT_COST,
  B4_FAULT_COST:B4_FAULT_COST,B7_TIPS:B7_TIPS,tipForText:tipForText,B3_FLOORS:B3_FLOORS,B3_FAULT_COST:B3_FAULT_COST,freshB3:freshB3,b3View:b3View,b3CamX:b3CamX,B3_WORLD:B3_WORLD,b3DetectorWord:b3DetectorWord,
  ensureB1:ensureB1,b1Tick:b1Tick,b1Repair:b1Repair,b1Block:b1Block,b1Faults:b1Faults,b1Status:b1Status,B1_OBJ:B1_OBJ,B1_FAULT_COST:B1_FAULT_COST,freshB1:freshB1,B1_LEVELS:B1_LEVELS,b1View:b1View,b1CamX:b1CamX,B1_VW:B1_VW,b1ObjX:b1ObjX,fmt:fmt,fmtExact:fmtExact,monitorPrice:monitorPrice,priceScale:priceScale,extractCost:extractCost,displayCost:displayCost,
  SCREEN_TASKS:SCREEN_TASKS,PRIORITIES:PRIORITIES,ensureAuto:ensureAuto,
  automationTick:automationTick,assignWorker:assignWorker,cyclePriority:cyclePriority,
  workerPool:workerPool,workersUsed:workersUsed,queueCap:queueCap,genTask:genTask,
  pgEnergy:pgEnergy,systemStrength:systemStrength,energyFx:energyFx,fmtPg:fmtPg,
  lostPenalty:lostPenalty,LOST_SYS_PER:LOST_SYS_PER,LOST_SYS_CAP:LOST_SYS_CAP,
  personLost:personLost,noteFreed:noteFreed,goalFrac:goalFrac,BEAT_S:BEAT_S,
  nextMilestone:nextMilestone,milestoneToGo:milestoneToGo,MILESTONE_EVERY:MILESTONE_EVERY,
  lunaLine:lunaLine,pickLine:pickLine,LUNA_LINES:LUNA_LINES,
  FREED_NAMES:FREED_NAMES,FREED_REACTIONS:FREED_REACTIONS,
  ensureVirus:ensureVirus,virusActive:virusActive,virusTick:virusTick,
  purgeVirus:purgeVirus,freshVirus:freshVirus,VIRUS_FIRST_S:VIRUS_FIRST_S,
  VIRUS_WARN_S:VIRUS_WARN_S,VIRUS_BURN_S:VIRUS_BURN_S,VIRUS_PURGE_COST:VIRUS_PURGE_COST,
  ensureSwitch:ensureSwitch,switchSummary:switchSummary,switchAction:switchAction,
  lineStateFor:lineStateFor,lineLabel:lineLabel,lineSummaryLabel:lineSummaryLabel,
  LINE_GOOD_MIN:LINE_GOOD_MIN,LINE_WEAK_MIN:LINE_WEAK_MIN,
  autoSwitchStep:autoSwitchStep,switchTick:switchTick,freshSwitch:freshSwitch,
  LINES_PER_SCREEN:LINES_PER_SCREEN,AUTO_RUN_S:AUTO_RUN_S,REPAIR_COST:REPAIR_COST,
  RING_S:RING_S,RING_AUTO_LEFT:RING_AUTO_LEFT,RING_BASE:RING_BASE,RING_BONUS:RING_BONUS,
  RING_FIRST_S:RING_FIRST_S,ringOf:ringOf,anyRing:anyRing,startRing:startRing,answerRing:answerRing,
  tapPhone:tapPhone,ringTick:ringTick,ringsList:ringsList,SCRAMBLE_COST:SCRAMBLE_COST,
  MONITORS:MONITORS,monitorLabel:monitorLabel,GENS:GENS,NPC_GOALS:NPC_GOALS,
  MONITOR_COST:MONITOR_COST,OFFLINE_CAP_S:OFFLINE_CAP_S,WIN_FREED:WIN_FREED};
if(typeof module!=='undefined'&&module.exports){module.exports=Pure;return;}

/* ---------------- UI (browser only) ----------------
   v370: D.L. version-4 image IS the console (identical look, full
   screen, contained whole over a darkened cover copy). Version-1
   Runner sprite strip animates in the Office monitor; the two
   generated sheets are NPCs inside monitors only — never Runners
   (Lock #5: existing male/female Runners stay the only Runners).
   Words live in the Luna panel (PANEL button below; since v414
   the Luna window itself is a feed, never a panel toggle); the
   board itself carries only numeric chips. TEST / NOT APPROVED gate kept. */
var state=null,rootEl=null,canvas=null,ctx=null,raf=0,lastT=0,pops=[],report=null,saveT=0;
/* v420: PG chip flash — the last PG value drawn, and a brief
   ▲/▼ flash (existing chip styling, brighter colour) the moment
   the value changes, so a free or a lost is seen landing. */
var pgChipLast=null,pgChipFlashT=0,pgChipDir=0;
var resetArm=false,resetArmUntil=0; /* v387 P0-3 reset two-tap arm */
var reducedMotion=false,soundOn=true; /* v389 P1-8 accessibility */
var tapPicked=-1; /* v436: session-only — which screen a TAP picked (first-tap-zoom fix) */
try{reducedMotion=!!(g.matchMedia&&g.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){}
try{soundOn=g.localStorage.getItem('xtrix-board7-sound')!=='0';}catch(e){}
var ART={},hackFlash=0,panelOpen=true,layout=null,panelMsg='',menuOpen=false;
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
  var sc=document.createElement('script');sc.src='js/board7-art.js?v=407';
  sc.onload=pack;sc.onerror=function(){};document.head.appendChild(sc);}
/* v405: Luna LIVE FEED. The PG operator loop ships as base64 MP4
   (assets/board7-luna-feed.mp4.b64, same text-asset pattern as the
   intro video), decoded to a blob URL and drawn into the console's
   Luna window. The console art in board7-art.js now has a REAL
   transparent cut-out at the Luna glass, so the per-frame layer order is:
   (1) video frame cover-fit into the window, (2) the console graphic
   with its metal bezel around/over the window edges, (3) scanline /
   glass overlay + the LIVE tag on top; the LUNA · OPERATOR status
   line stays in the side panel as before. Lazy: the feed is fetched
   only when Board 7 opens and is NOT in the service-worker precache.
   ANY failure (fetch, decode, play, or reduced-motion) falls back to
   the still Luna portrait ('luna' art) in the window, exactly as the
   panel looked before v405. */
/* v407 PRIORITY FIX (D.L.: "her video feed is not in alignment with
   the UI"): the v405 cut-out was punched at [1306,112,1564,366] in
   art pixels, but the console art's actual glass — measured off the
   frame's inner trim lines — is [1321,100,1576,365]. The feed was
   shifted ~15px left and ~12px down against its own frame: it
   spilled through the bezel's left upright and left baked slivers
   of the old portrait showing above and right of the video.
   LUNA_GLASS_ART below is now the ONE source of truth, in the
   console art's own pixels (1600x900): the art cut-out is punched
   at exactly this rect (the v407 test decodes the art and measures
   the alpha), and the draw rect is DERIVED from it through the same
   IMG transform every pictured rect uses — no second hand-typed
   rect anywhere. The glass is chamfered; the punch and the canvas
   clip share the same octagon (LUNA_CHAMFER art px). */
var LUNA_GLASS_ART=[1321,100,1576,365]; /* x0,y0,x1,y1 in console-art pixels */
var LUNA_CHAMFER=18; /* art px, the glass's angled corners */
function lunaWin(){ /* the glass in IMG units, derived — never typed twice */
  var im=ART.console,aw=im&&im.naturalWidth?im.naturalWidth:1600,
      ah=im&&im.naturalHeight?im.naturalHeight:900;
  return[LUNA_GLASS_ART[0]/aw*IMG_W,LUNA_GLASS_ART[1]/ah*IMG_H,
         LUNA_GLASS_ART[2]/aw*IMG_W,LUNA_GLASS_ART[3]/ah*IMG_H];}
function lunaGlassPath(q){ /* q = rectPx(lunaWin()); the shared octagon clip */
  var im=ART.console,aw=im&&im.naturalWidth?im.naturalWidth:1600;
  var c=Math.min(LUNA_CHAMFER/aw*IMG_W*layout.s,q[2]/3,q[3]/3),
      x=q[0],y=q[1],x2=q[0]+q[2],y2=q[1]+q[3];
  ctx.beginPath();
  ctx.moveTo(x+c,y);ctx.lineTo(x2-c,y);ctx.lineTo(x2,y+c);
  ctx.lineTo(x2,y2-c);ctx.lineTo(x2-c,y2);ctx.lineTo(x+c,y2);
  ctx.lineTo(x,y2-c);ctx.lineTo(x,y+c);ctx.closePath();}
var lunaVid=null,lunaVidState='idle',lunaVidUrl='';
function loadLunaFeed(){
  if(lunaVidState!=='idle')return;
  if(reducedMotion){lunaVidState='still';return;}
  lunaVidState='loading';
  fetch('assets/board7-luna-feed.mp4.b64?v=405').then(function(r){
    if(!r.ok)throw new Error('feed '+r.status);return r.text();})
  .then(function(b64){
    var bin=atob(b64.replace(/\s+/g,'')),bytes=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    lunaVidUrl=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
    var v=document.createElement('video');
    v.muted=true;v.loop=true;v.autoplay=true;v.playsInline=true;
    v.setAttribute('muted','');v.setAttribute('playsinline','');
    v.preload='auto';v.src=lunaVidUrl;
    v.addEventListener('error',function(){lunaVidState='failed';});
    v.addEventListener('canplay',function(){lunaVidState='ready';lunaFeedPlay();});
    lunaVid=v;
  }).catch(function(){lunaVidState='failed';});
}
function lunaFeedPlay(){if(lunaVid&&lunaVidState==='ready'&&rootEl&&
  !(typeof document!=='undefined'&&document.hidden))
  lunaVid.play().catch(function(){});}
function lunaFeedPause(){if(lunaVid)lunaVid.pause();}
if(typeof document!=='undefined')document.addEventListener('visibilitychange',
  function(){if(document.hidden)lunaFeedPause();else lunaFeedPlay();});
function drawLunaWindow(){
  var q=rectPx(lunaWin()); /* v407: derived from LUNA_GLASS_ART — the art's own cut-out */
  var live=lunaVid&&lunaVidState==='ready'&&lunaVid.readyState>=2&&lunaVid.videoWidth>0;
  ctx.save();
  lunaGlassPath(q);ctx.clip(); /* v407: clip = the art's chamfered glass, exactly */
  if(live){
    var vw=lunaVid.videoWidth,vh=lunaVid.videoHeight,a=q[2]/q[3];
    var sw=vh*a,sh=vh;if(sw>vw){sw=vw;sh=vw/a;}
    /* slight zoom, focal-biased to Luna (frame-left, face upper third)
       so the window frames her face AND hands, not the desk. The
       v407 glass is a touch taller than the v405 rect, so more of
       the frame's height shows — hands stay inside the glass. */
    sw/=1.12;sh/=1.12;
    ctx.drawImage(lunaVid,(vw-sw)*0.20,(vh-sh)*0.15,sw,sh,q[0],q[1],q[2],q[3]);
  }else{
    var im=artImg('luna');
    if(im){var iw=im.naturalWidth,ih=im.naturalHeight,a2=q[2]/q[3];
      var sw2=iw,sh2=iw/a2;if(sh2>ih){sh2=ih;sw2=ih*a2;}
      ctx.drawImage(im,(iw-sw2)/2,(ih-sh2)/2,sw2,sh2,q[0],q[1],q[2],q[3]);}
    else{ctx.fillStyle='#02140a';ctx.fillRect(q[0],q[1],q[2],q[3]);}
  }
  /* glass + scanlines over the feed, under the panel/status line */
  ctx.fillStyle='rgba(70,255,170,.05)';ctx.fillRect(q[0],q[1],q[2],q[3]);
  ctx.fillStyle='rgba(0,0,0,.13)';
  for(var yy=q[1]+2;yy<q[1]+q[3];yy+=4)ctx.fillRect(q[0],yy,q[2],1);
  var gr=ctx.createLinearGradient(q[0],q[1],q[0]+q[2],q[1]+q[3]);
  gr.addColorStop(0,'rgba(255,255,255,.10)');gr.addColorStop(.35,'rgba(255,255,255,0)');
  gr.addColorStop(1,'rgba(0,0,0,.16)');
  ctx.fillStyle=gr;ctx.fillRect(q[0],q[1],q[2],q[3]);
  ctx.restore();
  /* v407: the inner shadow line follows the glass octagon, not a
     rectangle — a rect stroke crossed the bezel's angled corners. */
  ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=2;
  lunaGlassPath(q);ctx.stroke();
  /* v407: LIVE tag anchored to the glass's inner bottom-left at
     every size (inside the chamfer, over the desk — never her face) */
  if(live)chip('● LIVE',q[0]+8,q[1]+q[3]-27,'#ff5f6d',false,Math.min(90,q[2]-16));
}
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
/* v410 sprite pack: lazy like board7-art, never precached. */
var B7SP={};
function loadSprites(){
  function pack(){var a=g.XtrixBoard7Sprites;if(!a)return;
    Object.keys(a).forEach(function(k){var im=new Image();im.src=a[k];B7SP[k]=im;});}
  if(g.XtrixBoard7Sprites){pack();return;}
  var sc=document.createElement('script');sc.src='js/board7-sprites.js?v=410';
  sc.onload=pack;sc.onerror=function(){};document.head.appendChild(sc);}
/* Draw a sheet sprite feet-on-floor at height h. maskColor set =
   CODE VIEW silhouette (alpha mask only, no painted player). */
function drawB7(name,x,floor,h,flip,alpha,maskColor){
  var im=B7SP[name];if(!im||!im.complete||!im.naturalWidth)return false;
  var w=im.naturalWidth*h/im.naturalHeight,src=im;
  if(maskColor){src=maskOf(im,maskColor);if(!src)return false;}
  ctx.save();if(alpha!=null)ctx.globalAlpha=alpha;
  if(maskColor){ctx.shadowColor=maskColor;ctx.shadowBlur=Math.max(3,h*0.05);}
  if(flip){ctx.translate(x*2,0);ctx.scale(-1,1);}
  ctx.drawImage(src,x-w/2,floor-h,w,h);ctx.restore();return true;}
/* Pose -> [sprite, height factor] so crouch/hack/down poses keep
   constant character scale instead of stretching to full height. */
function b7RunnerPose(sex,pose,t){
  var p=sex==='f'?'rf-':'rm-',fr=Math.floor(t*7)%4,cyc=[0,1,2,1][fr];
  if(pose==='walk')return[p+'walk'+cyc,1];
  if(pose==='run')return[p+'run'+(sex==='f'?fr%2:cyc),1];
  if(pose==='hack')return sex==='f'?null:[p+'hack',0.74];
  if(pose==='crouch')return[p+'crouch',0.86];
  if(pose==='phone')return[p+'phone',1];
  if(pose==='fight')return[p+'punch'+(fr%2),0.96];
  if(pose==='kick')return sex==='f'?[p+'kick',0.96]:[p+'punch1',0.96];
  if(pose==='block')return[p+'block',0.94];
  if(pose==='hurt')return[p+'hurt',0.64];
  if(pose==='dodge')return[p+'dodge',0.9];
  return[p+'idle',1];}
function drawB7Runner(sex,pose,x,floor,h,flip,t,alpha,maskColor){
  var r=b7RunnerPose(sex,pose,t);if(!r)return false;
  return drawB7(r[0],x,floor,h*r[1],flip,alpha,maskColor);}
var B7_NPC={0:['npc-office-m','npc-office-f'],1:['npc-hotel-m','npc-hotel-f'],
 2:['npc-vault-m','npc-vault-f'],3:['enf-walk','enf-idle'],5:['npc-builder','npc-modal-f']};
var B7_PROPS={3:[['prop-watertower',0.14,0.52],['prop-antenna',0.5,0.62],['prop-relay',0.86,0.4]],
 4:[['prop-locker',0.14,0.5],['prop-core',0.5,0.72],['prop-crate',0.74,0.38],['prop-wallterm',0.9,0.48]],
 5:[['prop-switchboard',0.2,0.52],['prop-hologram',0.55,0.5],['prop-terminal',0.88,0.46]]};
function canOpen(){var f=g.XtrixFreed;if(!f)return false;
  return !!((f.isAdmin&&f.isAdmin())||(f.isFreed&&f.isFreed()&&f.developerMode&&f.developerMode()));}
function load(){try{return sanitize(JSON.parse(localStorage.getItem(SAVE_KEY)||'null'));}
  catch(e){return fresh();}}
var lastSyncTry=0,syncFails=0;
function save(major){if(!state)return;state.lastSeen=Date.now();
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));}catch(e){}
  /* v389 P1-9: syncBoard7 is NOT deployed yet and used to be called
     every 2s. Local save on this device is the real save. Sync is
     attempted only on open / close / major events (prestige, new
     monitor), with exponential backoff after failures, and stays
     silent either way — no UI ever claims cloud sync happened. */
  if(!major)return;
  var now=Date.now(),backoff=Math.min(3600000,60000*Math.pow(2,syncFails));
  if(now-lastSyncTry<backoff)return;lastSyncTry=now;
  var f=g.XtrixFreed;
  if(f&&f.backendApi&&f.isSignedIn&&f.isSignedIn()){
    try{
      var pr=f.backendApi('syncBoard7',{board7:{data:Math.floor(state.data),
        totalData:Math.floor(state.totalData),freed:state.freed,
        totalFreed:state.totalFreed,prestige:state.prestige,
        writeAccess:state.writeAccess,monitors:state.monitors,
        gens:state.gens,win555:state.win555}});
      if(pr&&pr.then)pr.then(function(){syncFails=0;},
        function(){syncFails=Math.min(6,syncFails+1);});
    }catch(e){syncFails=Math.min(6,syncFails+1);}}}
function fmt(n){if(n>=1e9)return (n/1e9).toFixed(2)+'B';if(n>=1e6)return (n/1e6).toFixed(2)+'M';
  if(n>=1e3)return (n/1e3).toFixed(1)+'K';return String(Math.floor(n));}
/* v392: exact plain number (4,400) for buy/refusal messages, so a
   cost can never be misread as K/M when it matters. */
function fmtExact(n){return Math.floor(n).toLocaleString('en-US');}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;
  if(text!=null)e.textContent=text;return e;}
/* contained identical image over darkened cover copy: full screen,
   nothing cropped, every monitor + Luna + HACK + icons visible */
/* v388: reserved strips so nothing overlaps — top counters row,
   pinned bottom bar. v411 (D.L. screenshot: "We have extra screen
   here to use to make UI bigger. We need the panel to be sliding
   from the side"): the panel is now an OVERLAY drawer that slides
   in from the right — it no longer reserves layout width, so the
   console keeps the full width whether the panel is open or not.
   The console also fits its CONTENT rect (monitors/Luna/HACK/icons,
   IMG y 48..862) instead of the whole 1672x941 art: the dead top/
   bottom margins of the picture are cropped by the top strip and
   the bottom bar, which makes every monitor ~16% bigger on the
   same phone. Nothing pictured is cut — MON_RECT rows end at 834,
   icons at 814, Luna starts at 92. */
var B7_BAR_H=56,B7_TOP_H=30; /* v411: slimmer reserves, more screen for the console */
var B7_VIEW=[0,48,IMG_W,862]; /* console content rect in IMG units */
function panelW(){return Math.min(310,Math.max(238,(g.innerWidth||900)*0.36));}
function computeLayout(w,h){
  var availW=w-8,availH=h-B7_BAR_H-B7_TOP_H;
  var vw=B7_VIEW[2]-B7_VIEW[0],vh=B7_VIEW[3]-B7_VIEW[1];
  var s=Math.min(availW/vw,availH/vh);
  return{x:4+Math.max(0,(availW-vw*s)/2)-B7_VIEW[0]*s,
    y:B7_TOP_H+Math.max(0,(availH-vh*s)/2)-B7_VIEW[1]*s,
    s:s,w:IMG_W*s,h:IMG_H*s};}
function rectPx(r){return[layout.x+r[0]*layout.s,layout.y+r[1]*layout.s,
  (r[2]-r[0])*layout.s,(r[3]-r[1])*layout.s];}
function inRect(px,py,r){var q=rectPx(r);
  return px>=q[0]&&px<=q[0]+q[2]&&py>=q[1]&&py<=q[1]+q[3];}
/* v389 P1-4: drawn art is ~20px wide on SE with the panel open —
   far under finger size. Hit areas are padded in SCREEN pixels
   (phone +14, Luna/HACK +10, icons/monitors nearest-center wins)
   so effective targets reach ~40px+ without moving any art. */
var HIT_PAD=14;
function hitPad(px,py,r,pad){var q=rectPx(r);
  return px>=q[0]-pad&&px<=q[0]+q[2]+pad&&py>=q[1]-pad&&py<=q[1]+q[3]+pad;}
function nearestHit(px,py,rects,pad){var best=-1,bd=1e18;
  for(var i=0;i<rects.length;i++){if(!hitPad(px,py,rects[i],pad))continue;
    var q=rectPx(rects[i]);
    var d=Math.hypot(px-(q[0]+q[2]/2),py-(q[1]+q[3]/2));
    if(d<bd){bd=d;best=i;}}
  return best;}
function pickMonitor(px,py){var i;
  for(i=0;i<6;i++)if(inRect(px,py,MON_RECT[i]))return i;
  return nearestHit(px,py,MON_RECT,HIT_PAD);}
function cheapestGen(){var best=null;
  GENS.forEach(function(x){var c=genCost(state,x.id);
    if(!best||c<best.c)best={id:x.id,c:c};});return best;}
function build(){
  rootEl=el('div','b7-root');rootEl.id='board7Root';
  rootEl.setAttribute('role','dialog');rootEl.setAttribute('aria-label','Board 7 test');
  var style=el('style');style.textContent=
   '.b7-root{position:fixed;inset:0;z-index:9700;background:#010604;color:#d6ffe0;'+
   'font-family:"Share Tech Mono",monospace}'+
   '.b7-canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:manipulation}'+
   /* v411: sliding drawer from the right side, over the console —
      closed it sits off-screen (no layout width reserved), open it
      slides in. Reduced-motion: no slide, it just appears. */
   '.b7-panel{position:absolute;top:0;right:0;bottom:56px;width:min(340px,40vw);min-width:238px;box-sizing:border-box;overflow-x:hidden;overflow-wrap:break-word;'+
   'overflow-y:auto;padding:12px 12px 20px;scroll-padding-bottom:20px;background:rgba(2,14,10,.96);z-index:8;'+
   'border-left:1px solid rgba(70,255,122,.55);display:flex;flex-direction:column;gap:8px;'+
   'transform:translateX(105%);visibility:hidden;pointer-events:none;'+
   'transition:transform .28s ease,visibility 0s linear .28s;box-shadow:-18px 0 34px rgba(0,0,0,.55)}'+
   '.b7-panel.open{transform:translateX(0);visibility:visible;pointer-events:auto;transition:transform .28s ease}'+
   '@media (prefers-reduced-motion:reduce){.b7-panel{transition:none}}'+
   /* v407 fit: visible scrollbar + sticky header + scroll cue —
      the audit found the panel's lower sections (CLOSE / EXIT /
      RESET) sat below the fold with no cue they existed and the
      header scrolled away. The panel already ended at the bar
      (bottom:66px); what was missing was the wayfinding. */
   '.b7-panel::-webkit-scrollbar{width:8px}.b7-panel::-webkit-scrollbar-thumb{background:rgba(70,255,122,.45);border-radius:4px}.b7-panel::-webkit-scrollbar-track{background:rgba(70,255,122,.08)}'+
   '.b7-panel{scrollbar-width:thin;scrollbar-color:rgba(70,255,122,.45) rgba(70,255,122,.08)}'+
   '.b7-phead{position:sticky;top:-12px;z-index:3;background:rgba(2,14,10,.98);margin:-12px -12px 0;padding:12px 12px 8px;display:flex;flex-direction:column;gap:8px;border-bottom:1px solid rgba(70,255,122,.35)}'+
   '.b7-scrollcue{position:sticky;bottom:-14px;z-index:3;text-align:center;font-size:11px;letter-spacing:.12em;color:#37e0ff;background:rgba(2,14,10,.94);border:1px solid rgba(55,224,255,.5);border-radius:8px;padding:5px 0}'+
   '.b7-scrollcue.hide{display:none}'+
   /* v407 fit: the game's settings gear is fixed top-right at
      z-index 9999 — above Board 7 — and sat on the panel header
      (and over zoom's ✕). Board 7 open = gear hidden. */
   'body.b7-open #xtrixSettingsBtn{display:none!important}'+
   '.b7-info.inbar{position:static;flex:0 0 38px;width:38px;height:38px;align-self:center}'+
   '.b7-btn{background:rgba(6,32,22,.92);color:#d6ffe0;border:1px solid rgba(70,255,122,.5);'+
   'border-radius:8px;font-family:inherit;padding:11px 10px;text-align:left;cursor:pointer;font-size:13px;line-height:1.45;white-space:pre-line}'+
   '.b7-btn:disabled{opacity:.38;cursor:default}'+
   '.b7-hackbtn{background:rgba(70,255,122,.28);text-align:center;font-size:14px;letter-spacing:.06em;white-space:normal;overflow-wrap:break-word}'+'.b7-guide{border:1.5px solid #37e0ff;border-radius:10px;padding:9px 10px;background:rgba(10,50,60,.55);font-size:12.5px;line-height:1.45;display:flex;flex-direction:column;gap:6px}'+'.b7-msg{border:1px solid #ffb340;color:#ffe1ae;border-radius:8px;padding:8px;font-size:13px;line-height:1.5}'+
   '.b7-cap{font-size:11.5px;letter-spacing:.1em;color:#46ff7a;margin-top:6px;line-height:1.35}'+
   '.b7-log{font-size:12.5px;line-height:1.45;color:#c8f5d2}'+
   '.b7-report{color:#37e0ff;font-size:12px;border:1px solid rgba(55,224,255,.5);padding:7px}'+'.b7-howto{position:absolute;inset:0 0 56px 0;display:none;align-items:center;justify-content:center;'+'background:rgba(1,8,5,.72);z-index:10;padding:12px}'+'.b7-howto.open{display:flex}'+'.b7-howto-card{width:min(560px,94vw);max-height:calc(100vh - 90px);overflow-y:auto;'+'background:rgba(2,16,11,.97);border:1px solid rgba(70,255,122,.65);border-radius:12px;'+'padding:14px 16px 70px;font-size:13px;line-height:1.55}'+'.b7-howto-card .b7-btn{position:sticky;bottom:0}'+'.b7-bar{position:absolute;left:0;right:0;bottom:0;height:56px;display:flex;gap:6px;padding:5px;box-sizing:border-box;background:rgba(1,10,6,.97);border-top:1px solid rgba(70,255,122,.55);z-index:7}'+'.b7-bar .b7-btn{flex:1;text-align:center;font-weight:bold;display:flex;align-items:center;justify-content:center;padding:4px 6px;font-size:13px;line-height:1.25;min-height:0;overflow:hidden}'+'.b7-bar .answer{flex:1.2}'+'.b7-bar .next{flex:1.45}'+'.b7-bar .b7-btn.small{flex:.7;font-size:12px}'+'.b7-menu{position:absolute;right:6px;bottom:56px;width:min(320px,92vw);display:none;flex-direction:column;gap:6px;padding:8px;box-sizing:border-box;background:rgba(1,10,6,.97);border:1px solid rgba(70,255,122,.55);border-bottom:none;border-radius:10px 10px 0 0;z-index:9}'+'.b7-menu.open{display:flex}'+'.b7-menu .b7-btn{text-align:center;padding:10px 6px}'+'.b7-bar button:disabled{opacity:.45}'+'details.b7-sec{border:1px solid rgba(70,255,122,.35);border-radius:8px;padding:8px}details.b7-sec summary{cursor:pointer;color:#46ff7a;letter-spacing:.08em;font-size:12px}details.b7-sec>*{margin-top:8px}'+'.b7-howto-card h2{margin:0 0 6px;font-size:16px;letter-spacing:.14em;color:#46ff7a}'+'.b7-howto-card ol{margin:6px 0;padding-left:20px}'+'.b7-howto-card .b7-btn{width:100%;text-align:center;margin-top:10px}'+'.b7-actions{position:absolute;left:0;right:0;bottom:56px;display:none;gap:6px;padding:8px;z-index:4}' /* v389: above the pinned bar, not hidden under it */+'.b7-actions.open{display:flex}'+'.b7-actions .b7-btn{flex:1;text-align:center;font-size:11px;padding:12px 2px}'+'.b7-actions .b7-btn.next{border-color:#37e0ff;color:#bffcff;background:rgba(10,50,60,.92)}'+
   '.b7-zoombar{position:absolute;left:0;right:0;bottom:56px;height:46px;display:none;gap:6px;padding:5px;box-sizing:border-box;background:rgba(1,10,6,.97);border-top:1px solid rgba(70,255,122,.55);z-index:6}'+
   '.b7-zoombar.open{display:flex}'+
   '.b7-zoombar .b7-btn{flex:1;text-align:center;font-weight:bold;font-size:11px;padding:4px 2px;display:flex;align-items:center;justify-content:center;line-height:1.2}'+
   '.b7-root.zbopen .b7-actions{bottom:102px}'+ /* v415: the generic-zoom moments row stacks above the zoom action band */
   '.b7-sec-s{display:block;color:#9fe8b1;font-size:11px;letter-spacing:0;margin-top:2px}'+ /* v415: section one-line summaries */
   '.b7-switchimg{position:relative;border:1px solid rgba(255,179,64,.65);border-radius:8px;overflow:hidden}'+'.b7-switchimg img{display:block;width:100%}'+'.b7-lamp{position:absolute;width:13px;height:13px;border-radius:50%;border:2px solid rgba(0,0,0,.7);transform:translate(-50%,-50%)}'+'.b7-meter{height:12px;border:1px solid rgba(70,255,122,.55);border-radius:6px;overflow:hidden;background:rgba(0,0,0,.5)}'+'.b7-meter>div{height:100%}'+'.b7-info{position:absolute;bottom:64px;left:8px;z-index:6;width:34px;height:34px;border-radius:50%;'+'background:rgba(2,16,11,.92);color:#37e0ff;border:1.5px solid #37e0ff;font-family:inherit;'+'font-size:17px;font-style:italic;cursor:pointer}'+
   /* v409: the ONE shared tooltip (hover / press-and-hold) */
   '.b7-tip{position:absolute;z-index:40;max-width:min(300px,86vw);'+
   'background:rgba(2,18,12,.97);border:1px solid #37e0ff;border-radius:8px;'+
   'color:#dffce8;font-size:12.5px;line-height:1.4;padding:7px 9px;'+
   'pointer-events:none;display:none;box-shadow:0 4px 14px rgba(0,0,0,.5)}'+
   '.b7-tip.open{display:block}';
  rootEl.appendChild(style);
  canvas=el('canvas','b7-canvas');canvas.id='b7Canvas';rootEl.appendChild(canvas);
  ctx=canvas.getContext('2d');
  var panel=el('div','b7-panel');panel.id='b7Panel';rootEl.appendChild(panel);
  var how=el('div','b7-howto');how.id='b7HowTo';
  var card=el('div','b7-howto-card');
  var h2=el('h2',null,'HOW TO PLAY');card.appendChild(h2);
  card.appendChild(el('div',null,'You work the physical switchboard on the ship. You watch people on 6 screens. Help them get free.'));
  card.appendChild(el('div','b7-report','DATA = points you earn helping people. Spend DATA to open screens and buy help.'));
  var ol=el('ol');
  ['FIND a phone line on a screen. TEST it. Each line reads plain: GOOD, WEAK, or BROKEN, with its % health.',
   'Only a GOOD · RUNNING line (60%+) can ring the phone. GUIDE moves a person closer to the phone; when they finish their last goal the phone RINGS — answer it to extract them and earn DATA.',
   'Lines wear down: GOOD → WEAK (30-59%, repair soon) → BROKEN (under 30%, cannot ring). Ignored, a WEAK line breaks. Tap NEXT to repair.',
   'AUTO HELP (workers + line steps + auto-HACK) runs on ONE 60-second timer per screen, then it STOPS. CHECK the lines and RENEW it by hand.',
   'When a phone rings you have the full ring time (12s; 20s the first time). Automation answers only in the last 3s if you have not — answer faster yourself for bonus DATA.',
   'Tap PANEL (bottom bar) for the switchboard, help, and goals. Tap (i) any time a word is not clear.',
   'THE SCREENS ARE REAL BOARDS (Office, Hotel, Vault, Roof, Grid Room, Modal World). An automated Runner plays each one alone — you watch and keep their way clear: repair the fault tags (10 DATA) with a tap, NEXT, or the panel, and keep a phone line running. When the Runner finishes, the phone RINGS on that screen.']
   .forEach(function(t){ol.appendChild(el('li',null,t));});
  card.appendChild(ol);
  card.appendChild(el('div','b7-cap','HELP EACH PERSON FINISH 5 GOALS:'));
  NPC_GOALS.forEach(function(gd,gi){card.appendChild(el('div',null,(gi+1)+'. '+gd.label));});
  card.appendChild(el('div',null,'Finish goal 5 = that person is FREED. A new person starts.'));
  card.appendChild(el('div','b7-report','Every person FREED makes PG energy stronger and the Xtrix System weaker.'));
  card.appendChild(el('div','b7-report','LOST: if a phone rings out unanswered, or a Runner is caught at full danger, that person is LOST — and every person lost gives the System +0.1% strength (max +10%), taken straight off PG energy.'));
  card.appendChild(el('div','b7-report','VIRUS: now and then the System attacks YOUR systems. Luna warns you first. While a virus is in, your DATA and the people\u2019s progress run at HALF. PURGE it for 30 DATA (panel VIRUS section, or the zoom row) to end it at once.'));
  var got=el('button','b7-btn b7-hackbtn','START');
  got.onclick=function(){state.seenHowTo=true;panelOpen=true;save();how.className='b7-howto';renderPanel();};
  card.appendChild(got);how.appendChild(card);rootEl.appendChild(how);
  var infoBtn=el('button','b7-info','i');infoBtn.id='b7InfoBtn';
  infoBtn.setAttribute('aria-label','What is this button? Board 7 info');
  infoBtn.onclick=function(){var im=document.getElementById('b7Info');
    if(im)im.className='b7-howto open';};
  rootEl.appendChild(infoBtn);
  var info=el('div','b7-howto');info.id='b7Info';
  var icard=el('div','b7-howto-card');
  icard.appendChild(el('h2',null,'(i) WORDS + BUTTONS'));
  icard.appendChild(el('div','b7-cap','WORDS'));
  [['DATA','Points you earn helping people. Spend them to open screens and buy help. Costs are written the same way as your balance: 150 means 150 DATA, 1.5K means 1,500, 150.0K means 150,000. Buy buttons and refusal messages also spell the exact number.'],
   ['HACK','Tap to earn a little DATA on the picked screen. Hacking is noisy: danger (Trace) +4 on that screen, and that screen needs 5s to cool down before a hand can hack it again. The person and the phone lines do not change. Real help is the phone lines: guide a person to the ringing phone.'],
   ['Trace','Danger. High Trace = the System is close. Lower it with the shield.'],
   ['FREED','People who finished all 5 goals.'],
   ['Write Access','Power to change the System. Earn it by freeing people.'],
   ['Goal 1-5','The 5 steps each person must finish, in order.'],
   ['Automation / AUTO HELP','One timer, 60 seconds, runs the workers, the line steps and auto-HACK on a screen — all together. Then it stops. You must check the lines and renew it by hand.'],
   ['Auto-scramble','A rule YOU can turn on in the panel: it spends 25 DATA of your DATA to lower danger when danger passes 75, and logs every spend. It is OFF unless you turn it on.'],
   ['Sound','Real phone ringing while a phone rings. Turn it off in HELP + WORDS in the Luna panel, or Settings PHONE RING. The setting is kept on this device.'],
   ['Switchboard','The physical phone board on the ship. You plug in cords by hand. It is not digital and not in the PG world.'],
   ['Phone line','A line to one screen. Find it, test it, repair it, keep it running.'],
   ['Find / Test / Repair','Find = locate a line. Test = check GOOD / WEAK / BROKEN. Repair = fix a WEAK or BROKEN line for 5 DATA.'],
   ['GOOD line','GOOD · RUNNING, 60% health or more. Only a GOOD line can ring the phone.'],
   ['WEAK line','WEAK, 30-59% health. Repair soon — ignored, it keeps wearing and breaks. Tap NEXT to repair.'],
   ['BROKEN line','BROKEN, under 30% health. It cannot ring the phone. Tap NEXT to repair it for 5 DATA.'],
   ['Ringing phone','Answer it in time to extract the person and earn DATA. You get the full ring time (12s; 20s the first time) — automation answers only in the last 3s if you have not, for base DATA with no bonus. If it rings out unanswered, that person is LOST.'],
   ['LOST','A person who did not get out: their phone rang out unanswered, or their Runner was caught at full danger (100%). LOST counts beside FREED. Every person lost gives the System +0.1% strength (max +10%) — that strength comes straight off PG energy, so SYS climbs and PG\u2019s bonuses shrink until you free enough people to outgrow it.'],
   ['Virus','A System attack on YOUR systems. Luna always warns you first (about 10 seconds). While a virus is in, generator DATA runs at half and people\u2019s goal progress runs at half — only while the attack lasts. It never touches anything else.'],
   ['PURGE','Kill the virus for 30 DATA. During the warning, a purge means it never lands. During the attack, a purge ends the half-power effect that second. Unpurged, a virus burns out on its own after 60s. The PURGE button is in the panel VIRUS section and in the zoom row while a virus is live.'],
   ['Check + Renew','Look at the lines yourself, then restart automation for 60 more seconds.'],
   ['Worker','A helper you assign to a screen. More workers = faster help.'],
   ['Queue','Jobs waiting for a worker.'],
   ['Priority','What workers do first: balanced, goals, danger, or DATA.'],
   ['Upgrade','Help you buy with DATA. It makes earning or helping faster.'],
   ['Prestige','Start over for a permanent bonus. Needs 10 freed.'],
   ['CODE vision','You see people as colored shapes in code, not real players. Cyan = Runner, green = person, red = Agent (danger).'],
   ['Server (Board 1)','Board 1 runs on servers: L2 terminals and L3 search stall when their server is DOWN. Repair for 10 DATA — tap the red SERVER DOWN tag, NEXT, or the panel button.'],
   ['Door jammed (Board 1)','A jammed elevator/floor door blocks the automated Runner. Unjam it for 10 DATA before he gets there.'],
   ['Board 1 screen','The Office screen shows Board 1 ONE floor at a time — the real level design (office, security, servers, lobby) fitted exactly into the window. The view follows the Runner floor to floor. He plays alone; you are the Operator keeping his world working. Faults on other floors show as a red L-number badge — tap it, NEXT, or the panel to repair.'],
   ['Hotel screen (Board 3)','The Hotel screen shows Board 3 ONE floor at a time — lobby, guest floors, penthouse, roof. She plays alone; you are the Operator keeping her world working. Faults on other floors show as a red F-number badge — tap it, NEXT, or the panel to repair.'],
   ['Patch cables (Board 3)','She patches each floor\u2019s calls at the maintenance door. If the cables go DOWN, patching stalls. Repair for 10 DATA — tap the red PATCH CABLES DOWN tag, NEXT, or the panel button.'],
   ['Maintenance door (Board 3)','The door to the switchboard on each floor. Jammed = she cannot get in to patch. Unjam it for 10 DATA.'],
   ['Camera / drone lock (Board 3)','A camera (floors 1-3) or roof drone locks onto her: she hides in a grate and danger climbs. Reset it for 10 DATA — tap the red LOCKED tag, NEXT, or the panel button.'],
   ['Vault screen (Board 4)','The Vault screen shows the real Board 4: 4 terminals, enforcers, and a 90-second clock, one camera view that follows her. She plays alone; you are the Operator keeping her run possible. All 4 terminals hacked = the escape phone rings.'],
   ['Terminal offline (Board 4)','A hacked terminal dropped. Repair it for 10 DATA — then she has to hack it again, the old hack is gone.'],
   ['Clock surge (Board 4)','The Vault clock drains DOUBLE until you repair it for 10 DATA.'],
   ['Vault door jammed (Board 4)','The big door between terminal 2 and terminal 3 is stuck. Unjam it for 10 DATA or she cannot cross.'],
   ['The Vault clock','90 seconds to hack all 4 terminals. Knockdowns buy +1s each (max +12). At ZERO the Agent reaches the phone first: the run resets AND the hacked terminals reset with it.'],
   ['Scramble','Pay 25 DATA to lower danger (Trace) fast.'],
   ['Extract','Pay DATA to free the picked person now.'],
   ['Cut feed','Stop a screen for a short time to cool danger down.'],
   ['Monitor / screen','One place you watch. Locked = buy it with DATA to open it.'],
   ['Focused / picked','The screen you tapped last. HACK helps this screen.'],
   ['DATA per second','DATA you earn on its own, without tapping.'],
   ['PG energy','Our power. It grows every time a person is FREED. Stronger PG energy = more DATA, faster goals, more workers.'],
   ['Xtrix System','The enemy power. It gets weaker as PG energy grows. Weaker System = danger rises slower and the Agent moves slower.'],
   ['Energy bonus','The extra help PG energy gives you right now. See the ENERGY bars in the Luna panel.']]
   .forEach(function(r){icard.appendChild(el('div',null,'• '+r[0]+' — '+r[1]));});
  icard.appendChild(el('div','b7-cap','BUTTONS'));
  [['NEXT button','Do the one next step for the picked screen — repair a fault, test a line, guide the person. When in doubt, tap NEXT.'],
   ['ANSWER button','Answer the ringing phone on the picked screen to free the person. Only works while it rings.'],
   ['PANEL button','Open Luna\u2019s panel: the switchboard, help, goals and everything you can buy.'],
   ['MENU button','CODE VIEW + SOUND switches live here.'],
   ['HACK button','Earn DATA now.'],
   ['Luna portrait','Her live feed — she works the screens with you. Not a button: the panel opens from PANEL below.'],
   ['Any button','Not sure what a button does? On a computer, hover it. On a phone, press and HOLD it (about half a second) — a small note says what it is for, and the button does NOT fire. A quick tap works as normal.'],
   ['Shield','Lower danger (25 DATA).'],
   ['Gear','Open MENU — CODE VIEW + SOUND live there.'],
   ['Chevrons (^^)','Prestige: start over for a bonus.'],
   ['Chip','Buy the cheapest upgrade you can afford.'],
   ['A screen','Tap it to set up workers for that place.'],
   ['Bars','Green = earning, orange/red = danger, cyan = goal progress.'],
   ['(i)','This list.']]
   .forEach(function(r){icard.appendChild(el('div',null,'• '+r[0]+' — '+r[1]));});
  var igot=el('button','b7-btn b7-hackbtn','GOT IT');
  igot.onclick=function(){info.className='b7-howto';};
  icard.appendChild(igot);info.appendChild(icard);rootEl.appendChild(info);
  var acts=el('div','b7-actions');acts.id='b7Actions';
  SCREEN1_MOMENTS.forEach(function(mm){var b=el('button','b7-btn',mm.label);
    b.setAttribute('data-assist',mm.id);
    b.onclick=function(){doAssist(mm.id);};acts.appendChild(b);});
  rootEl.appendChild(acts);
  /* v415: the zoom action row — REPAIR / SCRAMBLE / CUT FEED /
     EXTRACT for the FOCUSED screen, usable in zoom without
     opening the panel (D.L.: in zoom you could watch the Runner
     in trouble but not act on that screen). It lives in the band
     zoomRect reserves above the bottom bar, so it never covers
     the Runner or the phone. syncZoomBar owns labels + tips. */
  var zbar=el('div','b7-zoombar');zbar.id='b7ZoomBar';
  [['b7ZoomRepair','REPAIR'],['b7ZoomScramble','SCRAMBLE'],
   ['b7ZoomCut','CUT FEED'],['b7ZoomExtract','EXTRACT']].forEach(function(zbd){
    var b=el('button','b7-btn',zbd[1]);b.id=zbd[0];zbar.appendChild(b);});
  zbar.children[0].onclick=doZoomRepair;
  zbar.children[1].onclick=function(){doZoomEmergency('scramble');};
  zbar.children[2].onclick=function(){doZoomEmergency('cut');};
  zbar.children[3].onclick=function(){doZoomEmergency('extract');};
  /* v417: a fifth zoom-row button — PURGE, shown only while a
     virus is incoming or in your systems (syncZoomBar owns it,
     like REPAIR shows only with an active fault). */
  var zp=el('button','b7-btn','PURGE');zp.id='b7ZoomPurge';
  zp.onclick=doZoomPurge;zbar.appendChild(zp);
  rootEl.appendChild(zbar);
  var bar=el('div','b7-bar');bar.id='b7Bar';
  ['b7NextBtn','b7AnswerBtn','b7HackBtn','b7PanelBtn','b7MenuBtn'].forEach(function(id){
    var b=el('button','b7-btn'+(id==='b7AnswerBtn'?' answer':id==='b7NextBtn'?' next':
      (id==='b7PanelBtn'||id==='b7MenuBtn')?' small':''),
      id==='b7PanelBtn'?'PANEL':id==='b7MenuBtn'?'MENU':'');
    b.id=id;bar.appendChild(b);});
  rootEl.appendChild(bar);
  bar.children[2].onclick=doHack;
  bar.children[1].onclick=function(){var ri=anyRing(state);
    if(ri>=0)answerFromBar(ri);};
  bar.children[0].onclick=doNext;
  /* v398: PANEL + MENU on the main bar (D.L.: Code Vision is
     important — it lives hidden in MENU on the main UI, next to
     PANEL / HACK). PANEL toggles the panel exactly like the
     Luna/gear canvas path. */
  bar.children[3].onclick=function(){panelOpen=!panelOpen;renderPanel();};
  bar.children[4].onclick=function(){menuOpen=!menuOpen;syncMenu();};
  var menu=el('div','b7-menu');menu.id='b7Menu';
  var mcb=el('button','b7-btn','');mcb.id='b7MenuCodeBtn';
  mcb.onclick=function(){state.codeVision=!state.codeVision;
    state.codeViewV385=true;save();syncMenu();renderPanel();};
  menu.appendChild(mcb);
  var msb=el('button','b7-btn','');msb.id='b7MenuSoundBtn';
  msb.onclick=function(){soundOn=!soundOn;
    try{g.localStorage.setItem('xtrix-board7-sound',soundOn?'1':'0');}catch(e){}
    if(!soundOn&&g.XtrixPhoneRing)g.XtrixPhoneRing.stop('board7');
    syncMenu();renderPanel();};
  menu.appendChild(msb);
  rootEl.appendChild(menu);
  /* v407 fit: the floating (i) button overlapped the BOARD 5 tile
     (bottom-left, above the bar). It docks INTO the bar instead —
     appended after the five bar buttons are wired, so their
     children[0..4] indices never shift. */
  bar.appendChild(infoBtn);infoBtn.className='b7-info inbar';
  /* v409: the shared tooltip element + wiring. Hover (mouse)
     shows the purpose of whatever is under the pointer; a touch
     press-and-HOLD (~400ms) shows the same tip and the release
     does NOT fire the button (tipSuppressUntil swallows the DOM
     click; tipCanvasHold swallows the canvas tap). Quick taps
     are untouched. One element, positioned clamped on-screen. */
  var tipEl=el('div','b7-tip');tipEl.id='b7Tip';rootEl.appendChild(tipEl);
  var tipHoldTimer=null,tipSuppressUntil=0,tipCanvasHold=false,holdStart=null;
  function showTip(text,ax,ay){if(!text){hideTip();return;}
    tipEl.textContent=text;tipEl.className='b7-tip open';
    var rw=rootEl.clientWidth||g.innerWidth||360,
        rh=rootEl.clientHeight||g.innerHeight||640;
    var tw=tipEl.offsetWidth||200,th=tipEl.offsetHeight||40;
    var x=Math.max(6,Math.min(rw-tw-6,ax-tw/2));
    var y=ay-th-12;if(y<6)y=ay+18;if(y+th>rh-6)y=Math.max(6,rh-th-6);
    tipEl.style.left=x+'px';tipEl.style.top=y+'px';}
  function hideTip(){tipEl.className='b7-tip';}
  function tipAt(px,py){ /* canvas purposes, same geometry as taps */
    var r=canvas.getBoundingClientRect();
    if(state.zoom){var zq=zoomRect(r.width,r.height); /* v415: shared zoom window (action band reserved) */
      if(Math.abs(px-(r.width-24))<34&&Math.abs(py-24)<34)
        return'\u2715 \u2014 back to all 6 screens.';
      var zp=phoneSpot(zoomPhoneRect(r.width,r.height),true,state.focus),
          zring=ringOf(state,state.focus).left>0;
      if(Math.hypot(px-zp[0],py-zp[1])<=zp[2]+14)
        return zring?'ANSWER \u2014 tap the ringing phone NOW to free them.':
          'The escape phone \u2014 it rings when the person finishes. Answer it fast.';
      var zspots=state.focus===0?b1FaultSpots(zq):state.focus===1?b3FaultSpots(zq):
        state.focus===2?b4FaultSpots(zq):[];
      for(var zi=0;zi<zspots.length;zi++)
        if(Math.hypot(px-zspots[zi].x,py-zspots[zi].y)<=zspots[zi].r+10)
          return'REPAIR \u2014 fix this fault, costs 10 DATA. Or tap NEXT and it is done for you.';
      return monitorLabel(state.focus)+' \u2014 this screen, zoomed. Tap empty space to go back.';}
    if(hitPad(px,py,LUNA_RECT,10))
      return'LUNA \u2014 her live feed from the ship; she works the screens with you. This window is not a button: her panel opens from the PANEL button below.';
    if(hitPad(px,py,HACK_RECT,10)){var chi=hackInfo(state,state.focus);
      return chi.cdLeft>0?('HACK \u2014 cooling down on '+MONITORS[state.focus].name+': wait '+Math.ceil(chi.cdLeft)+'s. Other screens can be hacked now.'):
        ('HACK \u2014 tap to earn +'+chi.gain+' DATA by hand on '+MONITORS[state.focus].name+'. Noisy: danger +'+chi.cost+' on that screen, then '+chi.cdMax+'s cool down. Person and lines: no change.');}
    var ki=nearestHit(px,py,ICON_RECT,10);
    if(ki>=0)return['SHIELD \u2014 spend 25 DATA to lower danger (Trace) on every screen.',
      'MENU \u2014 the CODE VIEW and SOUND switches live here.',
      'WRITE ACCESS \u2014 prestige: start over for a permanent bonus (needs 10 freed since the last start over).',
      'OPEN / BUY \u2014 buy the cheapest help you can afford.'][ki]||'Board 7 control.';
    if(state.monitors<6&&lockedChipHit(px,py,state.monitors))
      return'OPEN \u2014 buy this screen with DATA. More screens open = more people to help at once.';
    var mi=pickMonitor(px,py);
    if(mi>=0){
      if(mi>=state.monitors)return monitorLabel(mi)+' \u2014 locked. Buy it with DATA (panel \u2192 BUY HELP, or the OPEN chip) \u2014 more screens = more people to help at once.';
      var wspots=mi===0?b1FaultSpots(rectPx(MON_RECT[mi])):mi===1?b3FaultSpots(rectPx(MON_RECT[mi])):
        mi===2?b4FaultSpots(rectPx(MON_RECT[mi])):[];
      for(var wi=0;wi<wspots.length;wi++)
        if(Math.hypot(px-wspots[wi].x,py-wspots[wi].y)<=wspots[wi].r+10)
          return'REPAIR \u2014 fix this fault, costs 10 DATA. Or tap NEXT.';
      if(ringOf(state,mi).left>0)
        return monitorLabel(mi)+' \u2014 THE PHONE IS RINGING. Tap the flashing phone (or ANSWER) to free them.';
      return monitorLabel(mi)+' \u2014 tap to pick this screen; tap it again to zoom in and watch.';}
    return '';}
  rootEl.addEventListener('pointermove',function(e){
    if(e.pointerType!=='mouse'){
      if(holdStart&&Math.hypot(e.clientX-holdStart.x,e.clientY-holdStart.y)>12){
        clearTimeout(tipHoldTimer);holdStart=null;hideTip();}
      return;}
    if(e.target===canvas){var r2=canvas.getBoundingClientRect();
      showTip(tipAt(e.clientX-r2.left,e.clientY-r2.top),e.clientX,e.clientY);return;}
    var b=e.target&&e.target.closest?e.target.closest('[data-tip]'):null;
    if(b){var br=b.getBoundingClientRect();
      showTip(b.getAttribute('data-tip'),br.left+br.width/2,br.top);}
    else hideTip();});
  rootEl.addEventListener('pointerleave',hideTip);
  rootEl.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse')return;
    holdStart={x:e.clientX,y:e.clientY,target:e.target};
    clearTimeout(tipHoldTimer);
    tipHoldTimer=setTimeout(function(){
      if(!holdStart)return;
      var txt='';
      if(holdStart.target===canvas){var r3=canvas.getBoundingClientRect();
        txt=tipAt(holdStart.x-r3.left,holdStart.y-r3.top);}
      else{var b2=holdStart.target&&holdStart.target.closest?
        holdStart.target.closest('[data-tip]'):null;
        if(b2)txt=b2.getAttribute('data-tip');}
      if(txt){showTip(txt,holdStart.x,holdStart.y);
        tipSuppressUntil=Date.now()+700;tipCanvasHold=true;}
    },400);});
  function endHold(){clearTimeout(tipHoldTimer);holdStart=null;
    if(tipEl.className.indexOf('open')>=0)setTimeout(hideTip,80);}
  rootEl.addEventListener('pointerup',endHold);
  rootEl.addEventListener('pointercancel',endHold);
  rootEl.addEventListener('click',function(e){
    if(Date.now()<tipSuppressUntil){e.stopPropagation();e.preventDefault();
      tipSuppressUntil=0;}},true);
  applyTips(rootEl);
  canvas.addEventListener('pointerup',function(e){
    try{var AC=g.AudioContext||g.webkitAudioContext;
      if(AC){ringAudio=ringAudio||new AC();
        if(ringAudio.state==='suspended')ringAudio.resume();}}catch(err){}
    if(tipCanvasHold){tipCanvasHold=false;hideTip();return;} /* v409: a press-and-hold showed a tooltip — it is not a tap */
    var r=canvas.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;
    if(!layout)return;
    if(menuOpen){menuOpen=false;syncMenu();} /* v398: canvas tap closes MENU */
    var ringI=anyRing(state);
    /* v394 D.L.: "code view was clickable" - in CODE VIEW the rain
       hides the fault tags, so canvas taps must NOT silently
       repair targets the player cannot see. In CODE VIEW a
       monitor tap only picks the screen (or exits zoom); repairs
       go through the visible NEXT bar and the panel.
       v404 D.L.: "issue with clicking the phone when ringing" -
       the ringing phone is NOT a hidden target: drawPhone paints
       it flashing ON TOP of the rain in both views, with a
       "TAP PHONE" chip. So a tap on the ringing phone answers
       THAT screen in normal view AND in CODE VIEW, on the wall
       and in zoom. The v394 pick-only rule now covers the fault
       tags only (the fault block below keeps its gate). */
    if(ringI>=0){
      var spots=state.zoom?[[state.focus,phoneSpot(zoomPhoneRect(r.width,r.height),true,state.focus)]]:
        MON_RECT.map(function(mr,mi){return[mi,phoneSpot(rectPx(mr),false,mi)];})
          .filter(function(x){return x[0]<state.monitors;});
      for(var si=0;si<spots.length;si++){var sp=spots[si][1];
        if(Math.hypot(px-sp[0],py-sp[1])<=sp[2]+HIT_PAD){
          var tr=tapPhone(state,spots[si][0],null);
          panelMsg=tr.ok?('Answered in time: +'+fmt(tr.reward)+' DATA'+
            (tr.bonus?' (fast bonus +'+fmt(tr.bonus)+')':'')+'. '+(state.lastFreed?('LUNA: '+state.lastFreed.luna):'Person is out.')):
            tr.reason+' Danger up, ring shorter.';
          pops.push({m:spots[si][0],t:0,big:true,
            color:tr.ok?'#46ff7a':'#ff5f6d',
            text:tr.ok?'☎ ANSWERED +'+tr.reward:'WRONG PHONE'});
          if(tr.ok)state.focus=spots[si][0];
          /* v415: answering by tapping the phone must NOT open
             the panel (D.L.: "clicking the phone sometimes opens
             the panel — it should not"). The pop + panelMsg carry
             the result; the drawer opens only from its controls. */
          save();renderPanel();return;}}
      if(!state.zoom){var rlist=ringsList(state);
        for(var rj=0;rj<rlist.length;rj++)
          if(inRect(px,py,MON_RECT[rlist[rj]])){
            pops.push({m:rlist[rj],t:0,big:true,color:'#ffb340',
              text:'TAP THE FLASHING ☎'});break;}}}
    /* v390/v397: tapping an active fault tag on Screen 1/2 repairs it.
       v409: Screen 3 (Vault) joins the same path. */
    var faultScreens=state.zoom?(state.focus<=2?[state.focus]:[]):[0,1,2];
    for(var fsi=0;fsi<faultScreens.length;fsi++){var fsx=faultScreens[fsi];
      if(fsx>=state.monitors)continue;
      var fq=state.zoom?zoomRect(r.width,r.height):
        rectPx(MON_RECT[fsx]);
      if(fq&&!state.codeVision){var fspots=b1FaultSpots(fq);
        if(fsx===1)fspots=b3FaultSpots(fq);
        if(fsx===2)fspots=b4FaultSpots(fq);
        for(var fi=0;fi<fspots.length;fi++){var fsp=fspots[fi];
          if(Math.hypot(px-fsp.x,py-fsp.y)<=fsp.r+HIT_PAD){
            var fr2=fsx===0?b1Repair(state,fsp.kind,fsp.idx):
              fsx===1?b3Repair(state,fsp.kind,fsp.idx):
              b4Repair(state,fsp.kind,fsp.idx);
            var fcost=fsx===0?B1_FAULT_COST:fsx===1?B3_FAULT_COST:B4_FAULT_COST;
            panelMsg=fr2.ok?(lunaMsg('repair',{screen:MONITORS[fsx].name})+' Cost '+fcost+' DATA.'):fr2.reason;
            pops.push({m:fsx,t:0,big:true,color:fr2.ok?'#46ff7a':'#ffb340',
              text:fr2.ok?'REPAIRED −'+fcost+' DATA':'NOT YET'});
            /* v415: a fault-tag tap is a screen tap — it repairs,
               it never opens the panel. */
            save();renderPanel();return;}}}}
    if(state.zoom){state.zoom=false;return;}
    /* v415: the Luna window is a live feed, not a button — her
       tap-to-toggle-the-panel branch is REMOVED (D.L.: clicking
       screens sometimes opens the panel; it should not). A tap
       here falls through to the normal pick logic and does
       nothing. The panel opens only from the PANEL bar button
       and the entries designed for it. */
    if(hitPad(px,py,HACK_RECT,10)){doHack();return;}
    var ki=nearestHit(px,py,ICON_RECT,10);if(ki>=0){iconTap(ki);return;}
    /* v393: the OPEN chip on the NEXT locked monitor is a real buy
       target (it was dead: taps fell through to the pick/explain
       branch and on the user's save produced no visible result).
       One tap = one buyNextMonitor attempt; after a buy the monitor
       is open, so later taps pick it via the normal branch below. */
    if(!state.zoom&&state.monitors<6&&lockedChipHit(px,py,state.monitors)){
      buyNextMonitor(true);return;}
    var mi2=pickMonitor(px,py);
    for(var i=0;i<6;i++)if(i===mi2){
      if(i>=state.monitors){panelMsg='Locked screen. OPEN '+MONITORS[i].name+' costs exactly '+fmtExact(displayCost(state,i))+' DATA. Your balance is '+fmtExact(state.data)+' DATA. Tap PANEL below and use Buy help to open it.';renderPanel();pops.push({m:i,text:'LOCKED · '+fmt(displayCost(state,i))+' DATA',t:0,color:'#ffb340'});}
      else{var wasPicked=tapPicked===i;state.focus=i;tapPicked=i;
        /* v407: a SECOND tap on the already-picked screen zooms it
           (the audit found zoom unreachable from the wall — it lived
           only on a panel button, and clicks read as exits). First
           tap still only picks; CODE VIEW taps still never repair. */
        if(wasPicked){state.zoom=true;
          panelOpen=false;panelMsg='Zoomed '+monitorLabel(i)+'. Tap the screen to go back to all screens.'; /* v411: drawer slides away for zoom */
          save();renderPanel();}
        else{panelMsg='Picked '+monitorLabel(i)+'. NEXT below shows the one right move. Tap it again to zoom in.';
        if(i===0&&!state.b1Taught){state.b1Taught=true;panelMsg='This is Board 1. He plays it alone. You watch one floor at a time — the view follows him. Your job: keep servers up, doors working, phone line alive.';}
        if(i===1&&!state.b3Taught){state.b3Taught=true;panelMsg='This is the Hotel. She plays it alone. You watch one floor at a time — the view follows her. Your job: keep patch cables working, maintenance doors unjammed, cameras/drones reset, phone line alive.';}
        if(i===2&&!state.b4Taught){state.b4Taught=true;panelMsg='This is the Vault (Board 4). She plays it alone: 4 terminals, 6-second hacks, enforcers she fights past, and a 90-second clock. Knockdowns buy +1s each (max +12). All 4 hacked = the phone rings. Clock at zero = the Agent gets the phone and the run resets — hacked terminals too. Your job: repair TERMINAL OFFLINE, the VAULT DOOR, and CLOCK SURGE.';}
        if(i===3&&!state.b5Taught){state.b5Taught=true;panelMsg='This is the Roof (Board 5). He plays it alone: pick up the trapped PG signal, fight the wave on each of 5 roofs, jump the gaps (rain freezes mid-jump), carry the signal to the transmit phone. Your job: repair PG RELAY OFFLINE, ANTENNA DRIFT, and STORM CELL.';}
        if(i===4&&!state.b6Taught){state.b6Taught=true;panelMsg='This is the Grid Room (Board 6). She plays it alone: 5 stations in order cut the System grid 100 to 0, PG rerouted clear. Enforcers enter after a time. Trace too high brings an Agent she cannot beat — she hides. Your job: repair STATION OFFLINE, GRID DOOR, and TRACE SURGE.';}
        if(i===5&&!state.modalTaught){state.modalTaught=true;panelMsg='This is Modal World. A granted user builds here: brief the build, connect their Muse, preview the package, approve, submit for review. Our system does not build for them — their Muse packs it. Your job: repair PACKAGE REJECTED, MUSE LINK DROPPED, and REVIEW QUEUE JAMMED.';}
        if(state.codeVision&&ringOf(state,i).left>0)
          panelMsg='CODE VIEW is on, but a ringing phone flashes on top of the rain - tap the flashing ☎ on this screen to answer it.';
        else if(state.codeVision&&((i===0&&b1Faults(state).length)||(i===1&&b3Faults(state).length)||(i===2&&b4Faults(state).length)))
          panelMsg='CODE VIEW is on - the rain hides the fault tags, so tapping the screen only picks it. Use NEXT below (or this panel) to repair.';
        save();renderPanel();}} /* first tap = pick only; second tap = zoom */
      return;}
  });
  document.body.appendChild(rootEl);
}
function doAssist(action){var i=state.focus,r;
  if(i===0)r=screen1Assist(state,action);
  else{var m=ensureScreen1(state); /* shared assist step, applied to picked screen */
    if(action!==SCREEN1_MOMENTS[m.moment].id){state.trace[i]=Math.min(100,state.trace[i]+6);
      r={ok:false};}
    else{var reward=5+m.moment*5;gain(state,reward);
      if(action==='scramble')state.trace[i]=Math.max(0,state.trace[i]-35);
      if(action==='extract'){advanceNpc(state,i,0.34,null);m.moment=0;r={ok:true,done:true,reward:reward};}
      else{m.moment++;r={ok:true,done:false,reward:reward};}}}
  panelMsg='Assist on picked screen: '+monitorLabel(i)+'.';
  pops.push({m:i,t:0,color:r.ok?'#37e0ff':'#ff5f6d',
    text:r.ok?(r.done?'EXTRACTED +'+r.reward:'+'+r.reward):'WRONG — TRACE UP'});
  save();renderPanel();}
function syncActions(){var a=document.getElementById('b7Actions');if(!a||!state)return;
  /* v389 P1-6: the assist bar is an OPERATOR overlay, not an in-world
     game button — it must work in CODE VIEW too (CODE VIEW is the
     default since v385, so gating on it hid ASSIST for everyone). */
  var open=!!state.zoom&&state.focus>2; /* v390/v397: Screen 1+2 zoom has no moment buttons — tap faults / NEXT / panel. v409: Screen 3 (Vault) joins them. */
  a.className='b7-actions'+(open?' open':'');
  if(open){var m=ensureScreen1(state).moment;
    Array.prototype.forEach.call(a.children,function(b,i){
      b.textContent=SCREEN_TASKS[state.focus][i];
      b.className='b7-btn'+(i===m?' next':'');});}}
function doHack(){ /* v415: the hand HACK goes through doManualHack — cost (danger) + per-screen cooldown, result confirmed in words */
  var r=doManualHack(state,state.focus);
  if(r.ok){hackFlash=1;
    pops.push({m:state.focus,text:'+'+fmt(r.amt)+' DATA',t:0,color:'#46ff7a',big:true});
    pops.push({m:state.focus,text:'DANGER +'+r.traceCost,t:0.9,color:'#ffb340'});
    panelMsg='HACKED '+MONITORS[state.focus].name+': +'+r.amt+' DATA (you now have '+
      fmt(state.data)+'). Danger +'+r.traceCost+' on that screen — hacking is noisy (now '+
      Math.round(r.trace)+'/100). Person: no change. Lines: no change. That screen needs '+
      HACK_COOLDOWN_S+'s to cool down.';}
  else{panelMsg=r.reason;
    pops.push({m:state.focus,text:r.cdLeft?'WAIT '+Math.ceil(r.cdLeft)+'s':'NOT YET',t:0,color:'#ffb340'});}
  save();renderPanel();}
/* v415: zoom action row logic — every action acts on the
   FOCUSED screen only, costs shown on the buttons themselves. */
function zoomFault(){var i=state.focus;
  if(i===0)return b1Block(state);
  if(i===1)return b3Block(state);
  if(i===2)return b4Block(state);
  var sum=switchSummary(state,i);
  return (sum.weak+sum.broken)>0?{kind:'line'}:null;}
/* v417: Luna speaks TO the player on key events — one helper,
   every key panelMsg goes through it. */
function lunaMsg(kind,ctx){return 'LUNA: '+lunaLine(state,kind,ctx||{});}
function doZoomRepair(){var i=state.focus,f=zoomFault();if(!f)return;
  var r;
  if(i===0)r=b1Repair(state,f.kind,f.idx);
  else if(i===1)r=b3Repair(state,f.kind,f.idx);
  else if(i===2)r=b4Repair(state,f.kind,f.idx);
  else r=switchAction(state,i,'repair',null);
  panelMsg=r.ok?lunaMsg('repair',{screen:MONITORS[i].name}):(r.reason||'Not yet.');
  pops.push({m:i,t:0,big:true,color:r.ok?'#46ff7a':'#ff5f6d',
    text:r.ok?('REPAIRED −'+(i<=2?10:REPAIR_COST)+' DATA'):'NOT YET'});
  save();renderPanel();}
function doZoomEmergency(kind){var i=state.focus;
  if(emergency(state,kind)){panelMsg=kind==='extract'?(state.lastFreed?('LUNA: '+state.lastFreed.luna):'Freed.'):
      lunaMsg(kind==='cut'?'cut':'scramble',{screen:MONITORS[i].name});
    pops.push({m:i,t:0,big:true,color:'#46ff7a',
      text:kind==='scramble'?'DANGER DOWN':kind==='cut'?'FEED CUT':'FREED +1'});}
  else if(state._emgReason){panelMsg=state._emgReason;state._emgReason=null;
    pops.push({m:i,t:0,big:true,color:'#ffb340',text:'DANGER LOW — SAVED 25'});}
  else{panelMsg='Not enough DATA for that yet. You have '+fmt(state.data)+' DATA. Tap HACK to earn.';
    pops.push({m:i,t:0,big:true,color:'#ffb340',
      text:'NEED '+(kind==='scramble'?SCRAMBLE_COST:extractCost(state))+' DATA'});}
  save();renderPanel();}
function doZoomPurge(){var r=purgeVirus(state);
  panelMsg=r.ok?('LUNA: '+(r.luna||'Purged.')):r.reason;
  pops.push({m:state.focus,t:0,big:true,color:r.ok?'#46ff7a':'#ffb340',
    text:r.ok?'VIRUS PURGED':'NOT YET'});
  save();renderPanel();}
function syncZoomBar(){var zb=document.getElementById('b7ZoomBar');
  if(!zb||!state)return;var open=!!state.zoom;
  zb.className='b7-zoombar'+(open?' open':'');
  if(rootEl)rootEl.classList.toggle('zbopen',open);
  var pb=zb.children[4]; /* v417 PURGE: only while a virus is live */
  if(pb){var vv2=ensureVirus(state);
    pb.style.display=vv2.stage>0?'':'none';
    if(vv2.stage>0){pb.textContent=vv2.stage===1?
      'PURGE · '+VIRUS_PURGE_COST+' DATA (INCOMING)':
      'PURGE · '+VIRUS_PURGE_COST+' DATA';
      pb.setAttribute('data-tip','PURGE — pay '+VIRUS_PURGE_COST+
        ' DATA to eliminate the virus. During the warning it never lands; during the attack the half-power effect ends at once.');}}
  if(!open)return;
  var i=state.focus,f=zoomFault(),rb=zb.children[0];
  rb.style.display=f?'':'none'; /* REPAIR shows only with an active fault */
  if(f){rb.textContent=i<=2?'REPAIR · 10 DATA':'REPAIR LINE · '+REPAIR_COST+' DATA';
    rb.setAttribute('data-tip',i<=2?
      'REPAIR — fix the fault blocking this screen\u2019s Runner (10 DATA). Acts on '+MONITORS[i].name+' only.':
      'REPAIR — fix a WEAK or BROKEN phone line on this screen ('+REPAIR_COST+' DATA). Acts on '+MONITORS[i].name+' only.');}
  zb.children[1].textContent='SCRAMBLE · '+SCRAMBLE_COST+' DATA';
  zb.children[1].setAttribute('data-tip','SCRAMBLE — spend '+SCRAMBLE_COST+
    ' DATA to cut danger (Trace) by 50 on '+MONITORS[i].name+' only.');
  zb.children[2].textContent='CUT FEED · FREE';
  zb.children[2].setAttribute('data-tip','CUT FEED — free. Stops this screen\u2019s feed for 10s and clears its danger to zero. The Runner pauses while the feed is cut. '+MONITORS[i].name+' only.');
  var xc=extractCost(state);
  zb.children[3].textContent='EXTRACT · '+fmt(xc)+' DATA';
  zb.children[3].setAttribute('data-tip','EXTRACT — pay '+fmt(xc)+
    ' DATA to free the person on '+MONITORS[i].name+' right now, without waiting for their goals. This screen only.');}
function repairWord(i){var w=state.switch.screens[i];
  var L=w.lines.filter(function(x){return x.state==='broken'||x.state==='weak';})[0];
  return L?L.state.toUpperCase():'WEAK/BROKEN';}
function nextInfo(){var ri=anyRing(state);
  /* v407 fit: the bar label is SHORT — one line at SE width. The
     full wording (screen name, exact spot) rides in .detail, which
     the panel message uses after the tap. The bar was wrapping
     'NEXT: REPAIR SERVER — L2 TERMINALS SERVER DOWN (10 DATA)'
     across two lines edge-to-edge. */
  if(ri>=0){var nr=ringsList(state).length;
    return{ring:ri,label:'NEXT: ANSWER ☎ '+MONITORS[ri].name.toUpperCase()+' '+Math.ceil(ringOf(state,ri).left)+'s'+(nr>1?' +'+(nr-1):''),
      detail:'NEXT: ANSWER '+monitorLabel(ri)+' ☎ '+Math.ceil(ringOf(state,ri).left)+'s'+(nr>1?' (+'+(nr-1)+' more ringing)':'')};}
  if(state.focus===0){var blk=b1Block(state);
    if(blk)return{b1:blk,label:blk.kind==='server'?
      'NEXT: FIX '+(blk.idx===0?'L2':'L3')+' SERVER · '+B1_FAULT_COST+' DATA':
      'NEXT: FIX DOOR L'+(blk.idx+1)+' · '+B1_FAULT_COST+' DATA',
      detail:'NEXT: REPAIR '+(blk.kind==='server'?'SERVER':'DOOR')+' — '+blk.label.split(' — ')[0]+' ('+B1_FAULT_COST+' DATA)'};}
  if(state.focus===1){var hblk=b3Block(state);
    if(hblk)return{b3:hblk,label:hblk.kind==='cable'?
      'NEXT: FIX CABLES · '+B3_FAULT_COST+' DATA':
      hblk.kind==='detector'?'NEXT: RESET '+b3DetectorWord(ensureB3(state).floor)+' · '+B3_FAULT_COST+' DATA':
      'NEXT: FIX DOOR F'+(hblk.idx+1)+' · '+B3_FAULT_COST+' DATA',
      detail:'NEXT: REPAIR '+(hblk.kind==='cable'?'PATCH CABLES':hblk.kind==='detector'?b3DetectorWord(ensureB3(state).floor):'DOOR')+' — '+hblk.label.split(' — ')[0]+' ('+B3_FAULT_COST+' DATA)'};}
  if(state.focus===2){var vblk=b4Block(state);
    if(vblk)return{b4:vblk,label:vblk.kind==='offline'?
      'NEXT: FIX TERMINAL '+(vblk.idx+1)+' · '+B4_FAULT_COST+' DATA':
      vblk.kind==='door'?'NEXT: UNJAM VAULT DOOR · '+B4_FAULT_COST+' DATA':
      'NEXT: STOP CLOCK SURGE · '+B4_FAULT_COST+' DATA',
      detail:'NEXT: REPAIR '+(vblk.kind==='offline'?'TERMINAL':vblk.kind==='door'?'VAULT DOOR':'CLOCK SURGE')+' — '+vblk.label.split(' — ')[0]+' ('+B4_FAULT_COST+' DATA)'};}
  if(state.focus>=3){var sf=[b5Block,b6Block,modalBlock][state.focus-3](state);
    if(sf)return{sim:sf,simScreen:state.focus,
      label:'NEXT: FIX '+sf.label.split(' — ')[0]+' · 10 DATA',
      detail:'NEXT: REPAIR '+sf.label+' (10 DATA)'};}
  var sum=switchSummary(state,state.focus);
  return{action:sum.next,label:'NEXT: '+{find:'FIND A LINE',test:'TEST THE LINE',
    repair:'REPAIR LINE · 5 DATA',
    guide:'GUIDE ONWARD',
    renew:'CHECK + RENEW AUTO'}[sum.next],
    detail:'NEXT: '+{find:'FIND A LINE',test:'TEST THE LINE',
    repair:'REPAIR '+repairWord(state.focus)+' LINE (5 DATA)',
    guide:'GUIDE PERSON ONWARD (no ring yet)',
    renew:'CHECK LINES + RENEW AUTO'}[sum.next]};} /* v388: no screen suffix — clipped in bottom bar; panel names the screen */
function answerFromBar(ri){var r=answerRing(state,ri,false,null);
  panelMsg=r.ok?('Answered: +'+fmt(r.reward)+' DATA'+(r.bonus?' (fast bonus +'+fmt(r.bonus)+')':'')+'. '+(state.lastFreed?('LUNA: '+state.lastFreed.luna):'Person is out.')):r.reason;
  pops.push({m:ri,t:0,big:true,color:'#46ff7a',text:'☎ ANSWERED +'+(r.reward||0)});
  state.focus=ri;save();renderPanel();}
function doNext(){var n=nextInfo();
  if(n.ring!=null){answerFromBar(n.ring);return;}
  if(n.b1){var br=b1Repair(state,n.b1.kind,n.b1.idx);
    panelMsg=br.ok?lunaMsg('repair',{screen:MONITORS[0].name}):br.reason;
    pops.push({m:0,t:0,color:br.ok?'#46ff7a':'#ff5f6d',text:br.ok?'REPAIRED −'+B1_FAULT_COST+' DATA':'NOT YET'});
    save();renderPanel();return;}
  if(n.b3){var hr=b3Repair(state,n.b3.kind,n.b3.idx);
    panelMsg=hr.ok?lunaMsg('repair',{screen:MONITORS[1].name}):hr.reason;
    pops.push({m:1,t:0,color:hr.ok?'#46ff7a':'#ff5f6d',text:hr.ok?'REPAIRED −'+B3_FAULT_COST+' DATA':'NOT YET'});
    save();renderPanel();return;}
  if(n.b4){var vr=b4Repair(state,n.b4.kind,n.b4.idx);
    panelMsg=vr.ok?lunaMsg('repair',{screen:MONITORS[2].name}):vr.reason;
    pops.push({m:2,t:0,color:vr.ok?'#46ff7a':'#ff5f6d',text:vr.ok?'REPAIRED −'+B4_FAULT_COST+' DATA':'NOT YET'});
    save();renderPanel();return;}
  if(n.sim){var sr=[b5Repair,b6Repair,modalRepair][n.simScreen-3](state,n.sim.kind);
    panelMsg=sr.ok?lunaMsg('repair',{screen:MONITORS[n.simScreen].name}):sr.reason;
    pops.push({m:n.simScreen,t:0,color:sr.ok?'#46ff7a':'#ff5f6d',text:sr.ok?'REPAIRED −10 DATA':'NOT YET'});
    save();renderPanel();return;}
  var r=switchAction(state,state.focus,n.action,null);
  panelMsg=r.ok?(n.action==='repair'?lunaMsg('repair',{screen:MONITORS[state.focus].name}):('Done: '+(n.detail||n.label)+'. Tap NEXT again for the next move.')):(r.reason||'Not yet — follow NEXT.');
  pops.push({m:state.focus,t:0,color:r.ok?'#ffb340':'#ff5f6d',
    text:r.ok?n.label.replace('NEXT: ','')+(r.reward?' +'+r.reward+' DATA':''):'NOT YET'});
  save();renderPanel();}
/* v398: the MENU sheet is the single home for CODE VIEW + SOUND.
   syncMenu() is the only place their labels are written, so the
   menu can never drift from the real state. */
function syncMenu(){var m=document.getElementById('b7Menu');
  if(!m)return;
  m.className='b7-menu'+(menuOpen?' open':'');
  var cb=document.getElementById('b7MenuCodeBtn'),
      sb=document.getElementById('b7MenuSoundBtn');
  if(cb&&state)cb.textContent='CODE VIEW: '+(state.codeVision?'ON':'OFF');
  if(sb)sb.textContent='SOUND (phone ring): '+(soundOn?'ON':'OFF');}
function syncBar(){var nb=document.getElementById('b7NextBtn'),
  ab=document.getElementById('b7AnswerBtn'),hb=document.getElementById('b7HackBtn');
  if(!nb||!state)return;var n=nextInfo(),ri=anyRing(state);
  nb.textContent=n.label;
  /* v407 fit: one line at SE width — the font steps down before
     the label is ever allowed to wrap. */
  nb.style.fontSize=n.label.length>30?'10px':n.label.length>24?'11.5px':'13px';
  ab.disabled=ri<0;
  ab.textContent=ri>=0?('☎ ANSWER '+MONITORS[ri].name.toUpperCase()+' ('+Math.ceil(ringOf(state,ri).left)+'s)'+(ringsList(state).length>1?' +'+(ringsList(state).length-1):'')):'☎ NO RINGING PHONE';
  ab.style.fontSize=ab.textContent.length>24?'11px':'13px';
  /* v415: the HACK button carries its state — what a press pays
     when ready, WAIT Ns (disabled) while the picked screen cools
     down. The canvas HACK tile still answers a tap with the plain
     reason, so a disabled button here is never a dead end. */
  var hi=hackInfo(state,state.focus);
  hb.disabled=hi.cdLeft>0;
  hb.textContent=hi.cdLeft>0?('HACK WAIT '+Math.ceil(hi.cdLeft)+'s'):
    ('HACK +'+hi.gain+' DATA');}
function iconTap(k){
  /* v415: icon taps are canvas taps — their can't-afford paths
     no longer open the panel either (the NEED pops say it all). */
  if(k===0){if(emergency(state,'scramble')){panelMsg=lunaMsg('scramble',{screen:MONITORS[state.focus].name});save();}
    else if(state._emgReason){panelMsg=state._emgReason;state._emgReason=null;}
    else{panelMsg='LOWER DANGER costs 25 DATA. You have '+fmt(state.data)+'. Tap HACK to earn DATA.';
      pops.push({m:state.focus,text:'NEED 25 DATA',t:0,color:'#ffb340'});}}
  else if(k===1){menuOpen=!menuOpen;syncMenu(); /* v407: gear = MENU (was a second PANEL opener, duplicating the bar button) */}
  else if(k===2){if(prestige(state)){panelMsg='Started over for a permanent bonus.';save(true);}
    else{panelMsg='START OVER needs 10 people freed since your last start over. You have freed '+state.freed+' since then ('+state.totalFreed+' all time).';
      pops.push({m:state.focus,text:'NEED 10 FREED',t:0,color:'#ffb340'});}}
  else{var b=cheapestGen();
    if(b&&buyGen(state,b.id)){panelMsg='Bought help. It earns DATA on its own now.';save();}
    else if(b){panelMsg='BUY HELP costs '+fmt(b.c)+' DATA. You have '+fmt(state.data)+'. Tap HACK or guide a person to earn more.';
      pops.push({m:state.focus,text:'NEED '+fmt(b.c)+' DATA',t:0,color:'#ffb340'});}}
  renderPanel();}
var openSecs={};
/* v415: the panel is a short list of tappable header rows. Every
   section header carries a ONE-LINE summary of its state; the
   full content expands only when the header is tapped, and
   collapses on re-tap. Untouched sections start collapsed —
   except ASSIST, the picked screen's immediate actions. Nothing
   was removed: every feature and line still lives inside its
   section. (The sticky header, the ringing-phone box and the
   first-run START HERE guide stay outside sections on purpose:
   they are the always-now information, not reference text.) */
var B7_DEFAULT_OPEN_SEC='assist';
function sec(p,id,title,summary){var d=el('details','b7-sec');
  if(!(id in openSecs))openSecs[id]=(id===B7_DEFAULT_OPEN_SEC);
  d.open=!!openSecs[id];
  var sm=el('summary',null,title);
  if(summary)sm.appendChild(el('span','b7-sec-s',summary));
  d.appendChild(sm);
  d.ontoggle=function(){openSecs[id]=d.open;};p.appendChild(d);return d;}
/* v387 P0-1: the panel used to rebuild itself every 2s (and every
   ring second), resetting scrollTop and yanking the player to the
   top. Now timed refreshes update only live numbers in place via
   [data-b7live] spans; a full renderPanel() happens only after a
   player action or a real state change (ring start/end, line
   state change, AUTO stop). renderPanel() itself also preserves
   scroll position across any rebuild. */
function liveEl(tag,cls,text,key){var e=el(tag,cls,text);
  if(key)e.setAttribute('data-b7live',key);return e;}
function setLive(p,key,text){if(!p)return;
  var n=p.querySelector('[data-b7live="'+key+'"]');
  if(n&&n.textContent!==text)n.textContent=text;}
function panelSig(){ /* cheap state signature: rebuild only on change */
  var s=state,sum=switchSummary(s,s.focus),ri=anyRing(s);
  var rsecs=ringsList(s).map(function(ix){
    return ix+':'+Math.ceil(ringOf(s,ix).left);}).join(',');
  return [s.focus,s.monitors,sum.next,sum.running,sum.weak,sum.broken,
    sum.unknown,sum.found,sum.autoOn,sum.autoLeft,ri,rsecs,
    s.switch.screens[s.focus].extracts,s.guideDone,s.codeVision,soundOn,
    s.totalFreed,s.log[0]||'',ensureB3(s).floor,ensureB3(s).phase,
    ensureB3(s).patchIdx,ensureB3(s).blocked,b3Faults(s).length,
    ensureB4(s).phase,ensureB4(s).termIdx,b4HackedCount(ensureB4(s)),
    Math.ceil(ensureB4(s).clock),ensureB4(s).offline,ensureB4(s).door,
    ensureB4(s).surge,b4Faults(s).length,
    Math.ceil((s.hackCd||[])[s.focus]||0),Math.round(s.trace[s.focus]),
    s.totalLost||0,ensureVirus(s).stage,Math.ceil(ensureVirus(s).left),
    s.beat?Math.ceil(s.beat.left):0,s.lastFreed?s.lastFreed.total:0].join('|');} /* v415: HACK cooldown + danger feed the section summaries; v417: LOST + virus + beat join them */
/* v389 P1-1: ONE name for the one automation timer. AUTO HELP runs
   the workers, the line steps AND auto-HACK on a screen — when it
   stops, all three pause together. Same words everywhere. */
function autoHelpText(sum){return sum.autoOn?
  'AUTO HELP '+sum.autoLeft+'s left on this screen — one timer runs workers + line steps + auto-HACK here. It also answers a ringing phone ONLY in the last 3 seconds — answer sooner yourself for the bonus':
  'AUTO HELP STOPPED on this screen — workers + line steps + auto-HACK are ALL paused, and nobody auto-answers a ringing phone. Check lines + renew below';}
function autoHelpLine(sum){return sum.autoOn?
  'AUTO HELP: '+sum.autoLeft+'s left, then it STOPS and workers + line steps + auto-HACK all pause. Check + renew to keep it going. While it runs, it answers a ringing phone only in the last 3s — a miss can still cost the person if it has stopped.':
  'AUTO HELP STOPPED. Workers, line steps and auto-HACK are paused, and a ringing phone gets NO auto-answer. Check the lines and renew it by hand.';}
/* v389 P1-5: the panel ring box lists EVERY ringing screen. */
function ringListText(){var rl=ringsList(state);
  var parts=rl.map(function(ix){return monitorLabel(ix)+
    ' '+Math.ceil(ringOf(state,ix).left)+'s';});
  return '☎ RINGING: '+parts.join(' · ')+'. Tap a flashing phone, or '+
    'answer below — each button answers that screen. Fast answer = '+
    'bonus DATA. Wrong phone = danger up and that ring gets shorter. '+
    'The full ring time is yours — automation only answers in the '+
    'last '+RING_AUTO_LEFT+'s if you have not, for base DATA only.';}
function renderPanel(){
  var p=document.getElementById('b7Panel');if(!p)return;
  var keepScroll=p.scrollTop; /* v387 P0-1: never yank the reader */
  p.className='b7-panel'+(panelOpen?' open':'');p.innerHTML='';
  /* v407 fit: title + GOAL box live in a sticky header — they stay
     on screen while the panel scrolls, so the reader never loses
     context at the bottom (audit item). */
  var head=el('div','b7-phead');
  head.appendChild(el('div','b7-cap','BOARD 7 — HELP PEOPLE GET FREE'));
  ensureSwitch(state);
  head.appendChild(liveEl('div','b7-guide','GOAL: line running → answer ringing phone → free the person. Picked: '+monitorLabel(state.focus)+' · ☎ '+lineSummaryLabel(switchSummary(state,state.focus))+'. Use NEXT at the bottom.','goal'));
  if(panelMsg)head.appendChild(el('div','b7-msg',panelMsg));
  p.appendChild(head);
  var ringList=ringsList(state);
  if(ringList.length){
    p.appendChild(liveEl('div','b7-guide',ringListText(),'ringtext'));
    ringList.forEach(function(ringI2){
      var ab=liveEl('button','b7-btn b7-hackbtn',
        '☎ ANSWER — '+monitorLabel(ringI2)+' ('+Math.ceil(ringOf(state,ringI2).left)+'s)','ringbtn'+ringI2);
      ab.onclick=function(){var r=answerRing(state,ringI2,false,null);
        panelMsg=r.ok?('Answered: +'+fmt(r.reward)+' DATA'+
          (r.bonus?' (fast bonus +'+fmt(r.bonus)+')':'')+'. '+(state.lastFreed?('LUNA: '+state.lastFreed.luna):'Person is out.')):r.reason;
        pops.push({m:ringI2,t:0,big:true,color:'#46ff7a',
          text:'☎ ANSWERED +'+(r.reward||0)});
        state.focus=ringI2;save();renderPanel();};
      p.appendChild(ab);});}
  /* v417: the SHE'S OUT beat also lives in the panel while it
     holds — name, reaction, Luna's line, the milestone distance. */
  if(state.beat&&state.beat.left>0&&state.lastFreed){var lf2=state.lastFreed;
    var bb2=el('div','b7-guide');
    bb2.appendChild(el('div','b7-cap',(lf2.milestone?'★ MILESTONE — ':'')+'☎ '+lf2.name.toUpperCase()+' IS OUT'));
    bb2.appendChild(el('div',null,'\u201C'+lf2.reaction+'\u201D'));
    bb2.appendChild(el('div',null,'LUNA: '+lf2.luna));
    bb2.appendChild(el('div',null,'FREED '+fmtExact(lf2.total)+' of '+fmtExact(WIN_FREED)+' · '+lf2.toGo+' to the next milestone ('+fmtExact(lf2.next)+').'));
    if(isFinite(lf2.pg))bb2.appendChild(el('div',null,'PG ENERGY '+fmtPg(lf2.pg)+'% ▲'+(lf2.pgDelta>0?' (+'+fmtPg(lf2.pgDelta)+')':'')));
    p.appendChild(bb2);}
  if(!state.guideDone){
    ensureSwitch(state);var gsum=switchSummary(state,state.focus);
    var gnext=ringOf(state,state.focus).left>0?'ANSWER THE RINGING PHONE ☎':
      {find:'FIND A LINE',test:'TEST THE LINE',
      repair:'REPAIR '+repairWord(state.focus)+' LINE (5 DATA)',
      guide:'GUIDE PERSON ONWARD (no ring yet)',renew:'CHECK LINES + RENEW AUTO'}[gsum.next];
    var guide=el('div','b7-guide');
    guide.appendChild(el('div','b7-cap','START HERE — LUNA WILL WALK YOU THROUGH'));
    guide.appendChild(el('div',null,'1. TAP A SCREEN to pick a place. Picked now: '+monitorLabel(state.focus)+'.'));
    guide.appendChild(el('div',null,'2. Tap NEXT at the bottom — always the one right move.'));
    guide.appendChild(el('div',null,'3. Lines read GOOD / WEAK / BROKEN + % health. WEAK breaks if ignored; BROKEN cannot ring. NEXT repairs them.'));
    guide.appendChild(el('div',null,'4. Tap HACK for +DATA right away — but hacking is noisy: danger +4 on that screen, and that screen then needs 5s to cool down. DATA is points.'));
    guide.appendChild(el('div',null,'5. Spend DATA on help below, or open the next screen.'));
    guide.appendChild(el('div',null,'6. If a phone rings out, that person is LOST — and every person lost makes the System stronger. A virus will come for your systems now and then: Luna warns you first. PURGE it fast.'));
    var gdb=el('button','b7-btn','GOT IT — HIDE THIS GUIDE');
    gdb.onclick=function(){state.guideDone=true;panelMsg='';save();renderPanel();};
    guide.appendChild(gdb);p.appendChild(guide);}
  var hp=sec(p,'help','HELP + WORDS','HOW TO PLAY · Luna\u2019s read · what DATA is');
  var hb=el('button','b7-btn','HOW TO PLAY');
  hb.onclick=function(){var hw=document.getElementById('b7HowTo');
    if(hw)hw.className='b7-howto open';};hp.appendChild(hb);
  /* v398: CODE VIEW + SOUND moved to MENU on the bottom bar —
     one home, one switch each (syncMenu writes their labels). */
  hp.appendChild(el('div','b7-report','CODE VIEW + SOUND live in MENU (bottom bar).'));
  hp.appendChild(el('div','b7-report','Board 7 progress saves on THIS device. Cloud sync for Board 7 is not live yet — nothing is uploaded as a backup.'));
  var lstat=state.trace[state.focus]>70?'DANGER HIGH — tap shield to lower it.':
    state.staticS[state.focus]>0?'Screen fuzzy. Wait a moment.':
    'All clear. Tap HACK to earn DATA (noisy — danger rises on that screen).';
  hp.appendChild(el('div','b7-log','LUNA · OPERATOR — '+lstat));
  hp.appendChild(el('div','b7-report','DATA = points for helping people. Spend DATA to open screens and buy help.'));
  if(report)hp.appendChild(el('div','b7-report','LUNA: while you were gone ('+
    Math.round(report.cappedS/60)+' min counted) monitors earned +'+fmt(report.data)+
    ' DATA and freed '+report.freed+'. Automation did not run while you were gone — check the phone lines and renew it.'));
  hp.appendChild(el('div','b7-log','WRITE ACCESS '+state.writeAccess+
    ' = permanent bonus: you earn x'+mult(state).toFixed(2)+' DATA. Screens open '+state.monitors+'/6'+
    (state.win555?' · '+fmtExact(WIN_FREED)+' TEST WIN ONLY':'')));
  var fx=energyFx(state);
  var ge=sec(p,'goals','GOALS + ENERGY','PG '+fmtPg(fx.pg)+'% · SYS '+fmtPg(fx.system)+'% · freed '+fmtExact(state.totalFreed)+' / '+fmtExact(WIN_FREED)+' · lost '+fmtExact(state.totalLost||0)+' · next milestone '+fmtExact(nextMilestone(state))+' ('+milestoneToGo(state)+' to go)');
  ge.appendChild(el('div','b7-cap','PG = our power · SYS = enemy System'));
  ge.appendChild(el('div','b7-cap','ENERGY — FREED PEOPLE POWER PG'));
  ge.appendChild(el('div','b7-log','PG ENERGY '+fmtPg(fx.pg)+'% (our power, grows as people are FREED)'));
  var m1=el('div','b7-meter');var f1=el('div');f1.style.width=fx.pg+'%';
  f1.style.background='#46ff7a';m1.appendChild(f1);ge.appendChild(m1);
  ge.appendChild(el('div','b7-log','XTRIX SYSTEM '+fmtPg(fx.system)+'% (enemy power, weaker as PG grows)'));
  var m2=el('div','b7-meter');var f2=el('div');f2.style.width=fx.system+'%';
  f2.style.background='#ff5f6d';m2.appendChild(f2);ge.appendChild(m2);
  ge.appendChild(el('div','b7-log','Right now: +'+fx.dataBonus+'% DATA · goals +'+
    fx.goalBonus+'% faster · danger rises '+fx.traceSlow+'% slower · +'+
    fx.workerBonus+' workers. Free more people to raise PG energy.'));
  /* v417: LOST + NEXT MILESTONE, stated with the real numbers */
  ge.appendChild(el('div','b7-log','LOST '+fmtExact(state.totalLost||0)+
    ' — a person is lost when their phone rings out, or their Runner is caught at full danger. Every person lost gives the System +'+
    LOST_SYS_PER+'% strength (max +'+LOST_SYS_CAP+'%) — that comes straight off PG energy above. Right now the System holds +'+
    lostPenalty(state)+'% from the lost.'));
  ge.appendChild(el('div','b7-log','NEXT MILESTONE: '+fmtExact(nextMilestone(state))+
    ' freed — '+milestoneToGo(state)+' to go. Every '+MILESTONE_EVERY+' freed is a milestone. The goal is '+fmtExact(WIN_FREED)+'.'));
  ge.appendChild(el('div','b7-cap','5 GOALS FOR EACH PERSON'));
  NPC_GOALS.forEach(function(gd,gi){
    ge.appendChild(el('div','b7-log',(gi===state.npc[state.focus].goal?'▶ ':'✓ ')+
      gd.label+' — people finished this step x'+state.goalCounts[gi]));});
  ge.appendChild(liveEl('div','b7-log','PICKED PERSON ('+MONITORS[state.focus].name+'): '+
    NPC_GOALS[state.npc[state.focus].goal].label+' · '+
    Math.floor(state.npc[state.focus].prog*100)+'% · freed from here x'+
    state.npc[state.focus].done,'person'));
  for(var mi=0;mi<state.monitors;mi++)if(mi!==state.focus)
    ge.appendChild(el('div','b7-log',MONITORS[mi].name+' person: '+
      NPC_GOALS[state.npc[mi].goal].label+' · '+
      Math.floor(state.npc[mi].prog*100)+'%'));
  /* v417 VIRUS section (Cliff c5eccb6): the warning, the effect
     while it lasts, and the PURGE that ends it — one home. */
  var vv=ensureVirus(state);
  var vs=sec(p,'virus','VIRUS — SYSTEM ATTACK',
    vv.stage===1?('⚠ INCOMING — lands in '+Math.ceil(vv.left)+'s · PURGE '+VIRUS_PURGE_COST+' DATA stops it'):
    vv.stage===2?('IN YOUR SYSTEMS — half power · PURGE '+VIRUS_PURGE_COST+' DATA ends it · burns out in '+Math.ceil(vv.left)+'s'):
    'no virus — Luna warns you before one lands');
  vs.appendChild(el('div','b7-log','Now and then the System sends a virus at YOUR systems. Luna always warns you first — about '+VIRUS_WARN_S+' seconds before it lands.'));
  vs.appendChild(el('div','b7-log','While a virus is in: generator DATA runs at HALF, and people\u2019s goal progress runs at HALF. Nothing else changes, and only while the attack lasts.'));
  vs.appendChild(el('div','b7-log','PURGE ('+VIRUS_PURGE_COST+' DATA) kills it at once — during the warning (it never lands) or during the attack (the effect ends that second). Left alone, it burns out in '+VIRUS_BURN_S+'s.'));
  if(vv.stage>0){var pb2=el('button','b7-btn b7-hackbtn',
    vv.stage===1?('PURGE THE VIRUS BEFORE IT LANDS ('+VIRUS_PURGE_COST+' DATA)'):
    ('PURGE THE VIRUS NOW ('+VIRUS_PURGE_COST+' DATA)'));
    pb2.onclick=function(){var r=purgeVirus(state);
      panelMsg=r.ok?('LUNA: '+(r.luna||'Purged.')):r.reason;
      if(r.ok)pops.push({m:state.focus,t:0,big:true,color:'#46ff7a',text:'VIRUS PURGED'});
      save();renderPanel();};
    vs.appendChild(pb2);}
  else vs.appendChild(el('div','b7-log','No virus right now. The PURGE button appears here — and in the zoom row — the moment one is coming.'));

  /* v415: the HACK section — target / cost / cooldown / effect,
     from the ONE readout source (hackReadout). The header
     summary carries the short form; the body carries it all,
     plus the AUTO-HACK note so the two are never confused. */
  var hhi2=hackInfo(state,state.focus);
  var hk=sec(p,'hack','HACK — BY HAND',
    'on '+MONITORS[state.focus].name+' · '+(hhi2.cdLeft>0?
      'cooling down · '+Math.ceil(hhi2.cdLeft)+'s left':
      'ready · +'+hhi2.gain+' DATA · danger +'+hhi2.cost));
  hk.appendChild(liveEl('div','b7-log',hackReadout(state,state.focus),'hackread'));
  hk.appendChild(el('div','b7-log','AUTO-HACK (in AUTO HELP below) is different: it is the machine\u2019s own quiet trickle on the AUTO HELP timer — DATA only, no danger, no cooldown. The noise and the cooldown are only for YOUR hand on the HACK button.'));
  /* v379 ship switchboard: physical board graphic + line controls.
     v415: this block now lives inside its own tap-to-expand
     section like everything else (it used to sit open in the
     panel, a big part of the "too much text" complaint). */
  ensureSwitch(state);var sw=state.switch.screens[state.focus];
  var sum=switchSummary(state,state.focus);
  var ln=sec(p,'lines','PHONE LINES — '+monitorLabel(state.focus),
    '☎ '+lineSummaryLabel(sum)+' · '+(sum.autoOn?('AUTO HELP '+sum.autoLeft+'s left'):'AUTO HELP STOPPED'));
  ln.appendChild(el('div','b7-cap','LINES FOR PICKED SCREEN: '+monitorLabel(state.focus)+' (ship switchboard)'));
  /* v407 fit: one long paragraph became short lines that read in
     the narrow column. Same words, same rules. */
  ln.appendChild(el('div','b7-log','Physical board on the ship.'));
  ln.appendChild(el('div','b7-log','GOOD (60%+): can ring the phone.'));
  ln.appendChild(el('div','b7-log','WEAK (30-59%): repair soon — ignored, it breaks.'));
  ln.appendChild(el('div','b7-log','BROKEN (under 30%): cannot ring.'));
  ln.appendChild(el('div','b7-log','Tap NEXT to repair.'));
  ln.appendChild(liveEl('div','b7-log','☎ '+lineSummaryLabel(sum)+' on this screen · '+autoHelpText(sum),'sumline'));
  var simg=artImg('switchboard');
  if(simg){var wrap=el('div','b7-switchimg');
    var im=document.createElement('img');im.src=simg.src;
    im.alt='Theme-matched physical switchboard on the ship, gloved hands plugging in cords';
    wrap.appendChild(im);
    var lampPos=[[52,32],[58,32],[64,32]];
    sw.lines.forEach(function(L,li){var lamp=el('div','b7-lamp');
      lamp.style.left=lampPos[li][0]+'%';lamp.style.top=lampPos[li][1]+'%';
      lamp.style.background=L.state==='running'?'#46ff7a':L.state==='weak'?'#ffb340':
        L.state==='broken'?'#ff5f6d':L.state==='found'?'#37e0ff':'rgba(20,20,20,.85)';
      lamp.title='Line '+(li+1)+': '+lineLabel(L);wrap.appendChild(lamp);});
    ln.appendChild(wrap);}
  sw.lines.forEach(function(L,li){
    var row=liveEl('div','b7-log','☎ Line '+(li+1)+': '+lineLabel(L),'line'+li);
    row.style.color=lineColor(L.state);row.style.fontWeight='bold';
    ln.appendChild(row);});
  var autoBar=el('div','b7-meter');var autoFill=el('div');
  autoFill.style.width=(sum.autoOn?sum.autoLeft/AUTO_RUN_S*100:0)+'%';
  autoFill.style.background=sum.autoOn?'#c792ff':'#ff5f6d';
  autoBar.appendChild(autoFill);ln.appendChild(autoBar);
  ln.appendChild(liveEl('div','b7-log',autoHelpLine(sum),'autoline'));
var ms=sec(p,'manual','MANUAL LINE STEPS (or just tap NEXT below)','NEXT does these for you — or tap a step by hand');
    function swBtn(label,action,disabled){var b=el('button','b7-btn',label);
    /* v380: never dead-disabled; a tap explains plainly */
    b.onclick=function(){var r=switchAction(state,state.focus,action,null);
      panelMsg=r.ok?(action==='repair'?lunaMsg('repair',{screen:MONITORS[state.focus].name}):('Done on '+MONITORS[state.focus].name+'.')):(r.reason||'Not yet.');
      pops.push({m:state.focus,t:0,color:r.ok?'#ffb340':'#ff5f6d',
        text:r.ok?(action==='guide'?(r.guided?'GUIDED ONWARD — CLOSER TO PHONE':'☎ EXTRACTED +'+fmt(r.reward)+' DATA'):
          action.toUpperCase()+(r.reward?' +'+fmt(r.reward)+' DATA':'')):'NOT YET'});
      save();renderPanel();};
    ms.appendChild(b);return b;}
  var nextLabel={find:'NEXT: FIND A LINE',test:'NEXT: TEST THE LINE',
    repair:'NEXT: REPAIR '+repairWord(state.focus)+' LINE ('+REPAIR_COST+' DATA)',
    guide:'NEXT: GUIDE PERSON ONWARD (no ring yet)',renew:'NEXT: CHECK LINES + RENEW AUTO'}[sum.next];
  swBtn('1 · FIND A LINE (+DATA)','find',sum.unknown<1);
  swBtn('2 · TEST A LINE (+DATA)','test',sum.found<1);
  swBtn('3 · REPAIR WEAK/BROKEN LINE ('+REPAIR_COST+' DATA)','repair',(sum.weak+sum.broken)<1);
  swBtn('4 · GUIDE PERSON ONWARD (moves them closer)','guide',sum.running<1);
  swBtn('CHECK LINES + RENEW AUTO ('+AUTO_RUN_S+'s)','renew',false);
  ms.appendChild(liveEl('div','b7-log','Extracted on this screen: '+sw.extracts+
    ' · hand checks: '+sw.checks+' · automation stops so far: '+sw.expired,'extracts'));
var asSum=state.focus===0?('Runner: '+b1Status(state).label):
  state.focus===1?('Runner: '+b3Status(state).label):
  state.focus===2?('Runner: '+b4Status(state).label):
  state.focus===3?('Runner: '+b5Status(state).label):
  state.focus===4?('Runner: '+b6Status(state).label):
  state.focus===5?('Builder: '+modalStatus(state).label):
  ('Person: '+NPC_GOALS[state.npc[state.focus].goal].label+' · '+
   Math.floor(state.npc[state.focus].prog*100)+'%');
var as=sec(p,'assist','ASSIST PICKED SCREEN — '+monitorLabel(state.focus),asSum);
  if(state.focus===0){
  /* v390: Screen 1 = real Board 1 sim. Operator maintenance panel. */
  var bb=ensureB1(state),bst=b1Status(state);
  as.appendChild(el('div','b7-cap','BOARD 1 — HE PLAYS IT ALONE'));
  as.appendChild(el('div','b7-log','This is Board 1. He plays it alone. You watch one floor at a time — the view follows him. Your job: keep servers up, doors working, phone line alive. You never control the Runner — you look ahead and repair what is about to block him.'));
  as.appendChild(liveEl('div','b7-log','RUNNER: L'+bst.floor+' · '+bst.label+
    (bst.floor===2&&bst.phase==='work'?' · TERMINAL '+(bst.termIdx+1)+'/4':'')+
    (bst.phase==='work'?' · '+Math.floor(bst.objProg*100)+'%':'')+
    (bb.blocked?' · BLOCKED — '+(bb.blocked==='server'?'SERVER DOWN':bb.blocked==='door'?'DOOR JAMMED':'PHONE LINE BROKEN'):'')+
    ' · runs done '+bb.runs+' · caught '+bb.caught,'b1status'));
  bb.servers.forEach(function(sv,si){
    var srow=el('div','b7-log',(si===0?'L2 TERMINALS':'L3 SEARCH')+' SERVER: '+
      (sv.down?'DOWN — repair it':'UP · '+Math.round(sv.health)+'%'));
    srow.style.color=sv.down?'#ff5f6d':'#46ff7a';as.appendChild(srow);
    if(sv.down){var sbtn=el('button','b7-btn','REPAIR SERVER ('+B1_FAULT_COST+' DATA)');
      sbtn.onclick=function(){var r=b1Repair(state,'server',si);
        panelMsg=r.ok?lunaMsg('repair',{screen:MONITORS[state.focus].name}):r.reason;save();renderPanel();};
      as.appendChild(sbtn);}});
  bb.doors.forEach(function(jm,di){
    var drow=el('div','b7-log','DOOR L'+(di+1)+': '+(jm?'JAMMED — repair it':'WORKING'));
    drow.style.color=jm?'#ff5f6d':'#46ff7a';as.appendChild(drow);
    if(jm){var dbtn=el('button','b7-btn','UNJAM DOOR L'+(di+1)+' ('+B1_FAULT_COST+' DATA)');
      dbtn.onclick=function(){var r=b1Repair(state,'door',di);
        panelMsg=r.ok?lunaMsg('repair',{screen:MONITORS[state.focus].name}):r.reason;save();renderPanel();};
      as.appendChild(dbtn);}});
  as.appendChild(el('div','b7-log','The Lobby phone (L4) rings on this screen\u2019s phone lines below — a BROKEN line means it will not ring when he arrives. Keep one GOOD line running.'));
  }else if(state.focus===1){
  /* v398: Screen 2 = real Hotel sim. Operator maintenance panel. */
  var hb2=ensureB3(state),hst=b3Status(state);
  as.appendChild(el('div','b7-cap','HOTEL — SHE PLAYS IT ALONE'));
  as.appendChild(el('div','b7-log','This is the Hotel. She plays it alone. You watch one floor at a time — the view follows her. Your job: keep patch cables working, maintenance doors unjammed, cameras/drones reset, phone line alive. You never control the Runner — you look ahead and repair what is about to block her.'));
  as.appendChild(liveEl('div','b7-log','RUNNER: F'+hst.floor+' · '+hst.label+
    ' · floors patched '+hb2.patched.filter(Boolean).length+'/4'+
    (hb2.blocked?' · BLOCKED — '+(hb2.blocked==='cable'?'PATCH CABLES DOWN':hb2.blocked==='door'?'DOOR JAMMED':hb2.blocked==='detector'?b3DetectorWord(hb2.floor)+' LOCKED':'PHONE LINE BROKEN'):'')+
    ' · runs done '+hb2.runs+' · caught '+hb2.caught,'b3status'));
  var crow=el('div','b7-log','PATCH CABLES: '+
    (hb2.cable.down?'DOWN — repair them':'UP · '+Math.round(hb2.cable.health)+'%'));
  crow.style.color=hb2.cable.down?'#ff5f6d':'#46ff7a';as.appendChild(crow);
  if(hb2.cable.down){var cbtn=el('button','b7-btn','REPAIR PATCH CABLES ('+B3_FAULT_COST+' DATA)');
    cbtn.onclick=function(){var r=b3Repair(state,'cable',0);
      panelMsg=r.ok?lunaMsg('repair',{screen:MONITORS[state.focus].name}):r.reason;save();renderPanel();};
    as.appendChild(cbtn);}
  hb2.doors.forEach(function(jm,di){
    var drow=el('div','b7-log','MAINTENANCE DOOR F'+(di+1)+': '+(jm?'JAMMED — repair it':'WORKING'));
    drow.style.color=jm?'#ff5f6d':'#46ff7a';as.appendChild(drow);
    if(jm){var dbtn=el('button','b7-btn','UNJAM DOOR F'+(di+1)+' ('+B3_FAULT_COST+' DATA)');
      dbtn.onclick=function(){var r=b3Repair(state,'door',di);
        panelMsg=r.ok?lunaMsg('repair',{screen:MONITORS[state.focus].name}):r.reason;save();renderPanel();};
      as.appendChild(dbtn);}});
  var erow=el('div','b7-log',b3DetectorWord(hb2.floor)+': '+
    (hb2.detector?'LOCKED ON HER — reset it':'CLEAR'));
  erow.style.color=hb2.detector?'#ff5f6d':'#46ff7a';as.appendChild(erow);
  if(hb2.detector){var ebtn=el('button','b7-btn','RESET '+b3DetectorWord(hb2.floor)+' ('+B3_FAULT_COST+' DATA)');
    ebtn.onclick=function(){var r=b3Repair(state,'detector',0);
      panelMsg=r.ok?lunaMsg('repair',{screen:MONITORS[state.focus].name}):r.reason;save();renderPanel();};
    as.appendChild(ebtn);}
  as.appendChild(el('div','b7-log','The escape phone (F4) rings on this screen\u2019s phone lines below — it only rings when every floor is patched AND one GOOD line is running.'));
  }else if(state.focus===2){
  /* v409: Screen 3 = real Vault sim. Operator maintenance panel. */
  var vb2=ensureB4(state),vst=b4Status(state);
  as.appendChild(el('div','b7-cap','THE VAULT — SHE PLAYS IT ALONE'));
  as.appendChild(el('div','b7-log','This is the Vault (Board 4). She plays it alone: 4 terminals, each a 6-second hack — a hit pauses the hack, progress kept — enforcers she fights past, and a 90-second clock. Knockdowns buy +1s each (max +12). All 4 hacked = she runs to the escape phone. CLOCK AT ZERO = the Agent reaches the phone first: the run resets AND the hacked terminals reset with it. You never control her — you look ahead and repair what would stop her.'));
  as.appendChild(liveEl('div','b7-log','RUNNER: '+vst.label+
    ' · terminals '+vst.hacked+'/4'+
    (vb2.phase==='hack'?' · HACK '+Math.floor(vst.hackProg*100)+'%':'')+
    ' · CLOCK '+vst.clock+'s'+(vb2.bonus?' (+'+vb2.bonus+'s knockdown bonus)':'')+
    (vb2.surge?' · SURGE — CLOCK DRAINING DOUBLE':'')+
    (vb2.blocked?' · BLOCKED — '+(vb2.blocked==='offline'?'TERMINAL OFFLINE':vb2.blocked==='door'?'VAULT DOOR JAMMED':'PHONE LINE BROKEN'):'')+
    ' · runs done '+vb2.runs+' · clock-outs '+vb2.timeouts,'b4status'));
  B4_TERMS.forEach(function(tx2,ti2){
    var trow=el('div','b7-log','TERMINAL '+(ti2+1)+': '+
      (vb2.offline===ti2?'OFFLINE — repair it, then she must re-hack it':
       vb2.hacked[ti2]?'HACKED ✓':
       vb2.termIdx===ti2&&vb2.phase==='hack'?'HACKING '+Math.floor(vb2.prog[ti2]*100)+'%':
       'WAITING · '+Math.floor(vb2.prog[ti2]*100)+'%'));
    trow.style.color=vb2.offline===ti2?'#ff5f6d':vb2.hacked[ti2]?'#46ff7a':'#c8f5d2';
    as.appendChild(trow);});
  if(vb2.offline>=0){var obtn=el('button','b7-btn','REPAIR TERMINAL '+(vb2.offline+1)+' ('+B4_FAULT_COST+' DATA)');
    obtn.onclick=function(){var r=b4Repair(state,'offline',ensureB4(state).offline);
      panelMsg=r.ok?(lunaMsg('repair',{screen:MONITORS[state.focus].name})+' The terminal is back — she still has to hack it again.'):r.reason;save();renderPanel();};
    as.appendChild(obtn);}
  var drow2=el('div','b7-log','VAULT DOOR: '+(vb2.door?'JAMMED — repair it':'WORKING'));
  drow2.style.color=vb2.door?'#ff5f6d':'#46ff7a';as.appendChild(drow2);
  if(vb2.door){var ddbtn=el('button','b7-btn','UNJAM VAULT DOOR ('+B4_FAULT_COST+' DATA)');
    ddbtn.onclick=function(){var r=b4Repair(state,'door',0);
      panelMsg=r.ok?lunaMsg('repair',{screen:MONITORS[state.focus].name}):r.reason;save();renderPanel();};
    as.appendChild(ddbtn);}
  var srow2=el('div','b7-log','CLOCK SURGE: '+(vb2.surge?'ACTIVE — the clock drains DOUBLE':'NONE'));
  srow2.style.color=vb2.surge?'#ff5f6d':'#46ff7a';as.appendChild(srow2);
  if(vb2.surge){var ssbtn=el('button','b7-btn','STOP CLOCK SURGE ('+B4_FAULT_COST+' DATA)');
    ssbtn.onclick=function(){var r=b4Repair(state,'surge',0);
      panelMsg=r.ok?(lunaMsg('repair',{screen:MONITORS[state.focus].name})+' The clock runs normal again.'):r.reason;save();renderPanel();};
    as.appendChild(ssbtn);}
  as.appendChild(el('div','b7-log','The escape phone rings on this screen\u2019s phone lines below — it only rings when all 4 terminals are hacked AND one GOOD line is running.'));
  }else{
  /* v435: Screens 4/5/6 real sim panels (Roof/Grid/Modal) */
  var simCfg=[
   {cap:'THE ROOF — HE PLAYS IT ALONE',status:function(){return b5Status(state).label;},
    about:'This is the Roof (Board 5). He plays it alone: trapped PG signal, a fight wave on each of 5 roofs, slow gap jumps with frozen rain, then the transmit phone. You never control him — repair what would stop him.',
    faults:function(){return b5Faults(state);},repair:b5Repair,
    rows:function(){var b=ensureB5(state);return['ROOF '+(b.roof+1)+' OF 5 · SIGNAL '+(b.signal?'CARRIED':'IN THE RELAY'),
      'PG RELAY: '+(b.relay?'OFFLINE — repair it':'WORKING'),
      'ANTENNA: '+(b.antenna?'DRIFTED — repair it':'ALIGNED'),
      'STORM CELL: '+(b.storm?'OVER THE GAP — clear it':'CLEAR'),
      'Runs done '+b.runs];},
    phone:'The transmit phone rings on this screen\u2019s phone lines below — only when the signal is carried across AND one GOOD line is running.'},
   {cap:'THE GRID ROOM — SHE PLAYS IT ALONE',status:function(){return b6Status(state).label;},
    about:'This is the Grid Room (Board 6). She plays it alone: 5 stations in order, grid 100 to 0, PG stays lit. Enforcers enter after a time; Trace too high brings an unbeatable Agent and she hides. You never control her — repair what would stop her.',
    faults:function(){return b6Faults(state);},repair:b6Repair,
    rows:function(){var b=ensureB6(state);return['GRID '+b.grid+'% · STATION '+Math.min(5,b.station+1)+' OF 5',
      'STATION: '+(b.offline?'OFFLINE — repair it':'WORKING'),
      'GRID DOOR: '+(b.door?'JAMMED — repair it':'WORKING'),
      'TRACE SURGE: '+(b.surge?'ACTIVE — danger double':'NONE'),
      'Enforcers in room '+b.enf.filter(function(e){return e.down<=0;}).length+' · runs done '+b.runs];},
    phone:'The phone rings on this screen\u2019s phone lines below — only when the main is cut AND one GOOD line is running.'},
   {cap:'MODAL WORLD — A GRANTED USER BUILDS',status:function(){return modalStatus(state).label;},
    about:'Modal World is where granted users build the game as they see fit. Their Muse builds and packs it; our system informs them what is needed, checks the package, and takes the submit for review. Credit lands on the game credits page.',
    faults:function(){return modalFaults(state);},repair:modalRepair,
    rows:function(){var b=ensureModal(state);return['BUILD: '+b.idea+' · STAGE '+Math.min(5,b.stage+1)+' OF 5',
      'PACKAGE: '+(b.rejected?'REJECTED — repair it':'CHECKS PASSING'),
      'MUSE LINK: '+(b.link?'DROPPED — repair it':'CONNECTED'),
      'REVIEW QUEUE: '+(b.queue?'JAMMED — repair it':'CLEAR'),
      'Submitted '+b.shipped+' · runs done '+b.runs];},
    phone:'The phone rings on this screen\u2019s phone lines below — only after submit AND one GOOD line is running.'}
  ][state.focus-3];
  as.appendChild(el('div','b7-cap',simCfg.cap));
  as.appendChild(el('div','b7-log',simCfg.about));
  as.appendChild(liveEl('div','b7-log','NOW: '+simCfg.status(),'simstatus'+state.focus));
  simCfg.rows().forEach(function(rw){as.appendChild(el('div','b7-log',rw));});
  simCfg.faults().forEach(function(ft){
    var fbtn=el('button','b7-btn','REPAIR '+ft.label+' (10 DATA)');
    fbtn.onclick=function(){var r=simCfg.repair(state,ft.kind);
      panelMsg=r.ok?lunaMsg('repair',{screen:MONITORS[state.focus].name}):r.reason;
      save();renderPanel();};
    as.appendChild(fbtn);});
  as.appendChild(el('div','b7-log',simCfg.phone));
  }
var wk=sec(p,'workers','AUTO HELP — WORKERS + LINES + AUTO-HACK',
  (sum.autoOn?('AUTO HELP '+sum.autoLeft+'s left on this screen'):'AUTO HELP STOPPED on this screen')+
  ' · workers here: '+((state.auto&&state.auto.screens&&state.auto.screens[state.focus])?state.auto.screens[state.focus].workers:0));
    ensureAuto(state);var au=state.auto.screens[state.focus];
  /* v390 P2-7: no invented "people here" count — it was a made-up
     number (12 + screen×18 + totalFreed), not users or NPCs. */
  wk.appendChild(el('div','b7-cap','WORKERS — '+MONITORS[state.focus].name));
  wk.appendChild(el('div','b7-log','ONE timer runs ALL auto help on a screen: these workers, the line steps, and auto-HACK. When AUTO HELP stops, all three pause together — nothing hidden. Check the lines + renew to restart it.'));
  wk.appendChild(liveEl('div','b7-log',autoHelpText(sum),'autohelp'));
  wk.appendChild(el('div','b7-log','Workers help people do: '+
    SCREEN_TASKS[state.focus].join(' → ')+'.'));
  var onb=el('button','b7-btn','WORKERS HELPING: '+(au.on?'ON':'OFF'));
  onb.onclick=function(){au.on=!au.on;save();renderPanel();};wk.appendChild(onb);
  wk.appendChild(el('div','b7-log','Workers here '+au.workers+' of '+
    workersUsed(state)+'/'+workerPool(state)+' · jobs done '+au.done+
    ' · waiting '+au.queue.length+'/'+queueCap(au)));
  var wrow=el('div');wrow.style.display='flex';wrow.style.gap='6px';
  var wm=el('button','b7-btn','− WORKER');wm.style.flex='1';wm.style.textAlign='center';
  wm.onclick=function(){if(assignWorker(state,state.focus,-1)){save();}else panelMsg='No worker to take away here.';renderPanel();};
  var wp=el('button','b7-btn','+ WORKER');wp.style.flex='1';wp.style.textAlign='center';
  wp.onclick=function(){if(assignWorker(state,state.focus,1)){save();}else panelMsg='No free workers. Free people or buy RUNNERS to get more.';renderPanel();};
  wrow.appendChild(wm);wrow.appendChild(wp);wk.appendChild(wrow);
  var prb=el('button','b7-btn','WORKERS DO FIRST: '+au.priority.toUpperCase()+
    ' (tap to change)');
  prb.onclick=function(){cyclePriority(state,state.focus);save();renderPanel();};
  wk.appendChild(prb);
  if(au.queue.length)au.queue.slice(0,5).forEach(function(q,qi){
    wk.appendChild(el('div','b7-log',(qi===0?'▶ ':'· ')+q.label+' · '+
      Math.floor(Math.min(1,q.prog)*100)+'% done'));});
  else wk.appendChild(el('div','b7-log','Nothing waiting. New jobs come as people play.'));
  [['autoScramble','AUTO-SCRAMBLE — spends 25 DATA of YOUR DATA each time danger passes 75'],
   ['autoHack','Auto-HACK picked screen (runs on the AUTO HELP timer)'],
   ['autoBuy','Auto-buy cheapest help (keeps savings)']].forEach(function(r){
    var rb2=el('button','b7-btn',r[1]+': '+(state.auto[r[0]]?'ON':'OFF'));
    rb2.onclick=function(){state.auto[r[0]]=!state.auto[r[0]];
      if(r[0]==='autoScramble')panelMsg=state.auto.autoScramble?
        'AUTO-SCRAMBLE ON: it will spend 25 DATA each time danger passes 75, and log every spend. It never spends silently.':
        'AUTO-SCRAMBLE OFF: no DATA will be spent by that rule.';
      save();renderPanel();};
    wk.appendChild(rb2);});
var sh=sec(p,'shop','BUY HELP WITH DATA',state.monitors+'/6 screens open · cheapest help '+fmt(cheapestGen().c)+' DATA · you have '+fmt(state.data)+' DATA');
    sh.appendChild(el('div','b7-cap','BUY HELP WITH DATA'));
  GENS.forEach(function(x){var c=genCost(state,x.id);
    var b=el('button','b7-btn',x.name+' Lv'+state.gens[x.id]+' — '+fmt(c)+' DATA\n'+x.note);
    b.onclick=function(){if(buyGen(state,x.id)){panelMsg=x.name+' bought. It helps on its own.';save();}
      else panelMsg='Not enough DATA: '+x.name+' costs exactly '+fmtExact(c)+' DATA. Your balance is '+fmtExact(state.data)+' DATA. Tap HACK or guide a person to earn more.';
      renderPanel();};
    sh.appendChild(b);});
  if(state.monitors<6){var mc=monitorPrice(state);
    var mb=el('button','b7-btn','OPEN '+MONITORS[state.monitors].name+' — '+fmt(mc)+' DATA\n'+
      'Screen '+(state.monitors+1)+' of 6 · New screen AND +'+monitorBoostPct(state)+'% income on everything');
    mb.onclick=function(){buyNextMonitor(false);};
    sh.appendChild(mb);}
var qa=sec(p,'quick','QUICK ACTIONS + SCREEN','danger '+Math.round(state.trace[state.focus])+'% on '+MONITORS[state.focus].name+' · scramble / cut feed / extract / zoom');
    qa.appendChild(el('div','b7-cap','PICKED SCREEN: '+monitorLabel(state.focus)+
    ' — quick actions'));
  [['scramble','LOWER DANGER (25 DATA)'],['cut','PAUSE SCREEN (cool danger)'],
   ['extract','FREE THIS PERSON NOW ('+fmt(extractCost(state))+')']].forEach(function(a){
    var b=el('button','b7-btn',a[1]);
    b.onclick=function(){if(emergency(state,a[0])){panelMsg=a[0]==='extract'?(state.lastFreed?('LUNA: '+state.lastFreed.luna):'Freed.'):lunaMsg(a[0]==='cut'?'cut':'scramble',{screen:MONITORS[state.focus].name});save();}
      else if(state._emgReason){panelMsg=state._emgReason;state._emgReason=null;}
      else panelMsg='Not enough DATA for that yet. You have '+fmt(state.data)+' DATA. Tap HACK to earn.';
      renderPanel();};
    qa.appendChild(b);});
  var pg=prestigeGain(state);
  var pb=el('button','b7-btn','START OVER FOR BONUS +'+pg+' (needs 10 freed since last start over)');
  pb.onclick=function(){if(prestige(state)){panelMsg='Started over for a permanent bonus.';save(true);}
    /* v390 P2-6: one count everywhere — prestigeGain() counts
       freed SINCE the last start-over (s.freed), so the fail
       message cites that same number, not totalFreed. */
    else panelMsg='START OVER needs 10 people freed since your last start over. You have freed '+state.freed+' since then ('+state.totalFreed+' all time).';
    renderPanel();};
  qa.appendChild(pb);
  var zb=el('button','b7-btn',state.zoom?'SHOW ALL SCREENS':'ZOOM PICKED SCREEN');
  zb.onclick=function(){state.zoom=!state.zoom;renderPanel();};qa.appendChild(zb);
  var cb=el('button','b7-btn','CLOSE');
  cb.onclick=function(){panelOpen=false;renderPanel();};p.appendChild(cb);
  var xb=el('button','b7-btn','EXIT');xb.onclick=close;p.appendChild(xb);
  var rb=el('button','b7-btn',resetArm&&Date.now()<resetArmUntil?
    'TAP AGAIN TO ERASE EVERYTHING':'RESET SAVE');
  rb.onclick=function(){ /* v387 P0-3: two-tap arm, like force-update */
    if(resetArm&&Date.now()<resetArmUntil){resetArm=false;resetArmUntil=0;
      state=fresh();report=null;panelMsg='Save erased. Fresh start.';
      save();renderPanel();return;}
    resetArm=true;resetArmUntil=Date.now()+8000;
    panelMsg='RESET SAVE wipes ALL Board 7 progress on this device. '+
      'Tap RESET SAVE again within 8s to erase everything.';
    renderPanel();};
  p.appendChild(rb);
  if(state.log.length)p.appendChild(liveEl('div','b7-log','Latest: '+state.log[0],'latest'));
  var hist=sec(p,'log','EVENT HISTORY',state.log.length?('latest: '+state.log[0].slice(0,64)):'nothing yet');
  var lg=el('div','b7-log');lg.innerHTML=state.log.map(function(m){
    return m.replace(/</g,'&lt;');}).join('<br>');hist.appendChild(lg);
  /* v407 fit: scroll cue — pinned to the panel's bottom edge while
     more content sits below the fold; hides at the true bottom. */
  var cue=el('div','b7-scrollcue','▼ SCROLL FOR MORE ▼');cue.id='b7ScrollCue';
  p.appendChild(cue);
  p.onscroll=function(){var c=document.getElementById('b7ScrollCue');
    if(c)c.className='b7-scrollcue'+
      (p.scrollTop+p.clientHeight>=p.scrollHeight-8?' hide':'');};
  syncBar();syncMenu();
  applyTips(p); /* v409: every button carries its purpose (hover/hold) */
  p.scrollTop=keepScroll; /* v387 P0-1 */
  if(p.onscroll)p.onscroll();
  lastPanelSig=panelSig();
}
/* v387 P0-1: timed refresh — live numbers in place, scroll kept.
   Full rebuild only when panelSig() says a real state changed. */
var lastPanelSig='';
function livePanelTick(){
  var p=document.getElementById('b7Panel');if(!p||!state)return;
  syncMenu();
  if(panelSig()!==lastPanelSig){renderPanel();return;}
  var sum=switchSummary(state,state.focus),sw=state.switch.screens[state.focus];
  setLive(p,'goal','GOAL: line running → answer ringing phone → free the person. Picked: '+monitorLabel(state.focus)+' · ☎ '+lineSummaryLabel(sum)+'. Use NEXT at the bottom.');
  setLive(p,'sumline','☎ '+lineSummaryLabel(sum)+' on this screen · '+autoHelpText(sum));
  sw.lines.forEach(function(L,li){setLive(p,'line'+li,'☎ Line '+(li+1)+': '+lineLabel(L));});
  setLive(p,'autoline',autoHelpLine(sum));
  setLive(p,'autohelp',autoHelpText(sum));
  setLive(p,'person','PICKED PERSON ('+MONITORS[state.focus].name+'): '+NPC_GOALS[state.npc[state.focus].goal].label+' · '+Math.floor(state.npc[state.focus].prog*100)+'% · freed from here x'+state.npc[state.focus].done);
  if(state.focus===1){var hb3=ensureB3(state),hs3=b3Status(state);
    setLive(p,'b3status','RUNNER: F'+hs3.floor+' · '+hs3.label+
      ' · floors patched '+hb3.patched.filter(Boolean).length+'/4'+
      (hb3.blocked?' · BLOCKED':'')+' · runs done '+hb3.runs+' · caught '+hb3.caught);}
  if(state.focus===2){var vb3=ensureB4(state),vs3=b4Status(state);
    setLive(p,'b4status','RUNNER: '+vs3.label+' · terminals '+vs3.hacked+'/4'+
      ' · CLOCK '+vs3.clock+'s'+(vb3.surge?' · SURGE ×2':'')+
      (vb3.blocked?' · BLOCKED':'')+' · runs done '+vb3.runs+' · clock-outs '+vb3.timeouts);}
  setLive(p,'extracts','Extracted on this screen: '+sw.extracts+' · hand checks: '+sw.checks+' · automation stops so far: '+sw.expired);
  setLive(p,'hackread',hackReadout(state,state.focus)); /* v415: HACK readout counts down in place */
  if(state.log.length)setLive(p,'latest','Latest: '+state.log[0]);
  var rl2=ringsList(state);
  if(rl2.length){setLive(p,'ringtext',ringListText());
    rl2.forEach(function(ix){
      setLive(p,'ringbtn'+ix,'☎ ANSWER — '+monitorLabel(ix)+' ('+Math.ceil(ringOf(state,ix).left)+'s)');});}
}
function chip(text,x,y,color,alignRight,maxW){
  var fs=Math.max(9,Math.min(12,Math.round(22*layout.s)));
  ctx.font='bold '+fs+'px monospace';
  if(maxW){while(fs>8&&ctx.measureText(text).width+12>maxW){fs--;ctx.font='bold '+fs+'px monospace';}}
  var w=ctx.measureText(text).width+14;
  var bx=alignRight?x-w:x;
  ctx.fillStyle='rgba(1,10,6,.90)';ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(bx,y,w,20,6);else ctx.rect(bx,y,w,20);ctx.fill();
  ctx.strokeStyle=color||'rgba(70,255,122,.6)';ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle='#d6ffe0';ctx.fillText(text,bx+7,y+14);return w;}
/* v393: the locked monitor's centered OPEN chip is drawn by
   drawMonitorOverlay at (q[0]+6, q[1]+q[3]/2-10) with chip()'s own
   font-shrink + width math. This returns that exact rect in screen
   px so the tap handler can hit-test the SAME box that is drawn. */
function lockedChipX(q,w){var x=q[0]+6;
  /* v436: with the panel drawer open, clamp the chip so its
     right edge stays inside the visible wall (visW). */
  if(panelOpen&&canvas){var lim=visW({width:canvas.width})-4;
    if(x+w>lim)x=Math.max(4,lim-w);}
  return x;}
function lockedChipRect(i){var q=rectPx(MON_RECT[i]);
  var text='🔒 OPEN '+fmt(displayCost(state,i))+' DATA';
  var fs=Math.max(9,Math.min(12,Math.round(22*layout.s)));
  ctx.font='bold '+fs+'px monospace';
  var maxW=q[2]-12;
  while(fs>8&&ctx.measureText(text).width+12>maxW){fs--;ctx.font='bold '+fs+'px monospace';}
  var w=ctx.measureText(text).width+14;
  q[0]=lockedChipX(q,w)-6;
  return[q[0]+6,q[1]+q[3]/2-10,w,20];}
function lockedChipHit(px,py,i){var r=lockedChipRect(i);
  return px>=r[0]-HIT_PAD&&px<=r[0]+r[2]+HIT_PAD&&
         py>=r[1]-HIT_PAD&&py<=r[1]+r[3]+HIT_PAD;}
/* v393: ONE buy path for the next monitor — the panel BUY HELP
   button and the locked monitor's OPEN chip both call this, so
   cost, charge, success text and refusal text can never differ.
   buyMonitor() itself charges exactly once per call. */
function buyNextMonitor(fromChip){var mc=monitorPrice(state),bp=monitorBoostPct(state),
    nm=MONITORS[state.monitors].name,idx=state.monitors;
  if(buyMonitor(state)){
    panelMsg=lunaMsg('open',{screen:nm})+' ';
    panelMsg+='New screen open: '+nm+'. It cost exactly '+fmtExact(mc)+' DATA. It also boosted ALL income by +'+bp+'%. Tap it to pick it.';
    pops.push({m:idx,t:0,big:true,color:'#46ff7a',text:'OPEN: '+nm+' −'+fmt(mc)+' DATA'});
    save(true);}
  else{panelMsg='Not enough DATA: OPEN '+nm+' costs exactly '+fmtExact(mc)+' DATA. Your balance is '+fmtExact(state.data)+' DATA.';
    if(fromChip)pops.push({m:idx,t:0,big:true,color:'#ffb340',
      text:'NEED '+fmtExact(mc)+' DATA'});}
  /* v415: NEITHER path opens the drawer here. The panel-button
     path is already inside the open panel; the canvas path is a
     SCREEN TAP — D.L.: clicking screens must not open the panel.
     The buy pop + panelMsg (read next time the panel opens)
     confirm the purchase on their own. */
  renderPanel();}
/* v381 D.L.: screens were not labeled. Nameplate on every monitor,
   always: number + name top-left inside the frame; picked screen
   cyan-filled with a play marker; locked screens keep the plate
   plus a centered OPEN cost. Font scales with the console so it
   reads on SE, Ultra and desktop without covering NPCs (top strip,
   above the actors) or the counters (moved to the top strip). */
function screenLabel(i,q,big){
  var picked=state.focus===i&&i<state.monitors;
  var text=(picked?'▶ ':'')+monitorLabel(i);
  var fs=big?18:Math.max(11,Math.min(16,Math.round(26*layout.s)));
  ctx.font='bold '+fs+'px monospace';
  while(fs>9&&ctx.measureText(text).width+16>q[2]-12){fs--;ctx.font='bold '+fs+'px monospace';}
  var w=ctx.measureText(text).width+16,h=fs+9,bx=q[0]+6,by=q[1]+6;
  ctx.fillStyle=picked?'rgba(4,60,80,.94)':'rgba(1,10,6,.88)';
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(bx,by,w,h,6);else ctx.rect(bx,by,w,h);
  ctx.fill();
  ctx.strokeStyle=picked?'#37e0ff':MONITORS[i].hue;
  ctx.lineWidth=picked?2:1.2;ctx.stroke();
  ctx.fillStyle=picked?'#ffffff':'#d6ffe0';
  ctx.fillText(text,bx+8,by+fs+2);return w;}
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
  }else if(i===2){ /* server vault: racks + terminal */
    [0.08,0.30,0.52,0.74].forEach(function(fx,ri){rect(fx,0.30,0.16,0.58);
      for(var r2=0;r2<6;r2++){line(fx+0.02,0.38+r2*0.08,fx+0.14,0.38+r2*0.08);
        ctx.fillStyle=(r2+ri)%3?'rgba(70,255,122,.8)':'rgba(255,179,64,.9)';
        ctx.fillRect(x+w*(fx+0.115),y+h*(0.355+r2*0.08),Math.max(2,w*0.012),Math.max(2,h*0.012));}});
    /* Board 4 hack lines to terminals — no invented laser grid */
    ctx.strokeStyle='rgba(55,224,255,.8)';
    [0.16,0.38,0.60,0.82].forEach(function(fx){line(fx,0.30,0.5,0.16);rect(fx-0.035,0.20,0.07,0.10);});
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
    /* Board 5 trapped PG signal relay + transmit phone */
    ctx.strokeStyle=accent;rect(0.06,0.62,0.10,0.26);line(0.11,0.62,0.50,0.30);
    ctx.strokeStyle='rgba(70,255,122,.55)';
  }else if(i===4){ /* Board 6 isometric room: power core + five stations */
    ctx.beginPath();ctx.moveTo(x+w*0.5,y+h*0.14);ctx.lineTo(x+w*0.94,y+h*0.52);
    ctx.lineTo(x+w*0.5,y+h*0.94);ctx.lineTo(x+w*0.06,y+h*0.52);ctx.closePath();ctx.stroke();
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
  /* v410: sheet props of the represented board (painted in normal
     view, alpha-mask silhouettes in CODE VIEW — exception kept) */
  (B7_PROPS[i]||[]).forEach(function(pr){
    drawB7(pr[0],x+w*pr[1],floor,h*pr[2],false,state.codeVision?0.5:0.92,
      state.codeVision?'rgba(46,230,107,0.9)':null);});
  /* Cast matches the represented board: Board 4/5 enforcers, Board 6
     NO NPCs (D.L. v356), Modal test figures. Never generic guests. */
  if(i!==4){
  var n1x=x+w*(0.34+Math.sin(t*0.45+i*2.1)*0.10);
  var n2x=x+w*(0.66+Math.sin(t*0.38+i*1.3+2)*0.10);
  shadow(n1x,floor,nh*0.30);shadow(n2x,floor,nh*0.30);
  var cast=B7_NPC[i]||['npc-office-m','npc-office-f'];
  var castCol=(i===3)?SIL_COLOR.agent:SIL_COLOR.npc;
  if(state.codeVision){
    if(!drawB7(cast[0],n1x,floor,nh,Math.cos(t*0.45+i*2.1)<0,0.95,castCol)&&
       !drawMaskArt('npcM'+(Math.floor(t*3+i)%4),n1x,floor,nh,Math.cos(t*0.45+i*2.1)<0,0.95,SIL_COLOR.npc))
      drawSilhouette(n1x,floor,nh,(i===2||i===3)?'agent':'npc',Math.cos(t*0.45+i*2.1)<0,t*5+i,0.95);
    if(!drawB7(cast[1],n2x,floor,nh,Math.cos(t*0.38+i*1.3+2)<0,0.95,castCol)&&
       !drawMaskArt('npcF'+(Math.floor(t*3+i+2)%4),n2x,floor,nh,Math.cos(t*0.38+i*1.3+2)<0,0.95,SIL_COLOR.npc))
      drawSilhouette(n2x,floor,nh,(i===2||i===3)?'agent':'npc',Math.cos(t*0.38+i*1.3+2)<0,t*5+i+2,0.95);
  }else{
    if(!drawB7(cast[0],n1x,floor,nh,Math.cos(t*0.45+i*2.1)<0,0.95))
      drawArt('npcM'+(Math.floor(t*3+i)%4),n1x,floor,nh,Math.cos(t*0.45+i*2.1)<0,0.95);
    if(!drawB7(cast[1],n2x,floor,nh,Math.cos(t*0.38+i*1.3+2)<0,0.95))
      drawArt('npcF'+(Math.floor(t*3+i+2)%4),n2x,floor,nh,Math.cos(t*0.38+i*1.3+2)<0,0.95);
  }
  }
  /* Runner = this screen's tracked person (v389 P1-7). Position and
     pose come from their REAL goal progress, not a sine loop: they
     start left, walk toward the escape phone (right) as goals
     advance, and work at the phone on the last goal. What you see
     is what they have actually done — seen = earned. */
  var pn=state.npc&&state.npc[i]?state.npc[i]:{goal:0,prog:0};
  var pfrac=(pn.goal+Math.min(1,pn.prog))/5;
  var rx=x+w*(0.16+pfrac*0.64),flip=false;
  var atPhone=pn.goal>=4&&pn.prog>=0.85;
  var poseWanted=atPhone?'hack':state.trace[i]>70?'crouch':'walk';
  shadow(rx,floor,ph*0.32);
  var sex=i%2?'f':'m';
  if(state.codeVision){
    if(!drawB7Runner(sex,poseWanted,rx,floor,ph,flip,t,1,SIL_COLOR.runner)){
      var masked=false;
      if(i===0)masked=drawMaskArt(atPhone?'sprite-hack':'sprite'+(Math.floor(t*7)%8),rx,floor,ph,flip,1,SIL_COLOR.runner);
      else{var rs2=g.XtrixRunnerSprites&&(i%2?g.XtrixRunnerSprites.runnerF:g.XtrixRunnerSprites.runnerM);
        masked=drawMaskSprite(rs2&&sprite(rs2[poseWanted]||rs2.idle),rx,floor,ph,flip,1,228,SIL_COLOR.runner);}
      if(!masked)drawSilhouette(rx,floor,ph,'runner',flip,t*6+i,1);}
  }else if(!drawB7Runner(sex,poseWanted,rx,floor,ph,flip,t,1)){
    if(i===0){var fr=atPhone?'sprite-hack':'sprite'+(Math.floor(t*7)%8);
      drawArt(fr,rx,floor,ph,flip,1);}
    else{var rs=g.XtrixRunnerSprites&&(i%2?g.XtrixRunnerSprites.runnerF:g.XtrixRunnerSprites.runnerM);
      var rsp=rs&&sprite(rs[poseWanted]||rs.idle);
      drawSprite(rsp,rx,floor,ph,flip,1,228);}
  }
  /* goal badge over the Runner: the same numbers the panel shows */
  ctx.font='bold 9px monospace';ctx.textAlign='center';
  ctx.fillStyle='rgba(1,10,6,.82)';
  var badge='GOAL '+(pn.goal+1)+' · '+Math.floor(pn.prog*100)+'%';
  var bw2=ctx.measureText(badge).width+8;
  /* v407 fit: one badge per person (unchanged) and it clamps
     inside the tile instead of spilling past the frame. */
  var bcx2=Math.max(x+bw2/2+4,Math.min(x+w-bw2/2-4,rx));
  ctx.fillRect(bcx2-bw2/2,floor-ph-15,bw2,12);
  ctx.fillStyle='#37e0ff';ctx.fillText(badge,bcx2,floor-ph-5);ctx.textAlign='left';
  if(false&&state.trace[i]>35){ /* Agents live in Board 1/3 sims only */
    var ax=Math.max(x+w*0.06,rx-w*0.16); /* Agent trails the person's real position */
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
/* v390: Screen 1 draws the REAL Board 1 sim: 4 floor bands
   (L1 top -> L4 bottom), elevator shaft + doors on the left,
   servers on L2/L3, objectives, the automated Runner, the Agent
   on his floor, NPCs wandering. Faults carry plain tags and are
   tappable (tap a SERVER DOWN / DOOR JAMMED tag to repair it). */
/* v392: fault tap spots for the ONE visible floor: server tag sits
   on that floor's real server spot, door tag on the real elevator.
   Faults on OTHER floors get a labeled badge (with floor number)
   along the top of the monitor — also tappable — and NEXT/panel
   repair works for any floor. */
function b1OffBadges(q){var b=ensureB1(state),out=[];
  b1Faults(state).forEach(function(ft){if(ft.floor===b.floor)return;
    out.push(ft);});
  return out.map(function(ft,i){return{kind:ft.kind,idx:ft.idx,floor:ft.floor,
    x:q[0]+q[2]-58,y:q[1]+44+i*24,r:20,
    label:'\u26a0 L'+ft.floor+' '+(ft.kind==='server'?'SERVER DOWN':'DOOR JAMMED')};});}
function b1FaultSpots(q){var b=ensureB1(state),LV=B1_LEVELS[b.floor-1],out=[];
  var gy=q[1]+q[3]*B1_GROUND,rh=q[3]*B1_RUNNER_H;
  /* v394: camera transform (same math as drawScreen1). A fault whose
     real spot is off-camera clamps to the view edge so its tag stays
     visible + tappable instead of pointing into the void. */
  var cam=b1CamX(b,LV);
  function sx(wx){var px=q[0]+(wx-cam)/B1_VW*q[2];
    return Math.max(q[0]+18,Math.min(q[0]+q[2]-18,px));}
  b.servers.forEach(function(sv,i){if(sv.down&&(i+2)===b.floor)
    out.push({kind:'server',idx:i,
      x:sx(LV.serverX),y:gy-rh*1.25,r:Math.max(16,q[3]*0.085)});});
  if(b.doors[b.floor-1])out.push({kind:'door',idx:b.floor-1,
    x:sx(b.floor===4?150:LV.elevatorX),y:gy-rh*1.05,r:Math.max(16,q[3]*0.085)});
  return out.concat(b1OffBadges(q));}
/* v392 D.L.: Screen 1 draws ONE Board 1 floor at a time — the
   Runner's current floor, using the real level design (theme,
   rooms, spots, terminals, elevator, phone) with the whole level
   width fitted exactly into the monitor window: no stacking, no
   clipping, no stretch. Characters stand on the real Board 1
   ground line at the real Board 1 relative height. */

/* v401 D.L. design-match rule: CODE VIEW keeps the represented
   board's scene as line props (silhouettes only, no actual players,
   no game buttons — his specified exception). */
function drawCodeScene(i,q,t){
  var x=q[0],y=q[1],w=q[2],h=q[3];ctx.save();
  ctx.strokeStyle='rgba(70,255,122,.6)';ctx.lineWidth=Math.max(1,h*0.006);
  function R(fx,fy,fw,fh){ctx.strokeRect(x+w*fx,y+h*fy,w*fw,h*fh);}
  function L(a,b,c,d){ctx.beginPath();ctx.moveTo(x+w*a,y+h*b);ctx.lineTo(x+w*c,y+h*d);ctx.stroke();}
  function T(txt,fx,fy,col){ctx.font='bold '+Math.max(7,Math.round(h*0.038))+'px monospace';
    ctx.fillStyle=col||'rgba(190,255,210,.85)';ctx.fillText(txt,x+w*fx,y+h*fy);}
  if(i===0){[0.06,0.36,0.66].forEach(function(fx){R(fx,0.18,0.24,0.48);L(fx+0.12,0.18,fx+0.12,0.66);});
    R(0.02,0.52,0.07,0.36);T('ESCAPE',0.015,0.50,'#ffb340');
    [0.18,0.48,0.78].forEach(function(fx){R(fx,0.72,0.16,0.05);R(fx+0.04,0.62,0.08,0.09);});
    R(0.91,0.42,0.07,0.46);T('LIFT',0.915,0.40);}
  else if(i===2){[0.08,0.32,0.56,0.80].forEach(function(fx){R(fx,0.26,0.15,0.50);});
    R(0.455,0.20,0.09,0.56);T('DOOR',0.44,0.17,'#ffb340');
    R(0.90,0.30,0.07,0.46);T('PHONE',0.885,0.27,'#ffb340');
    L(0.02,0.76,0.98,0.76);T('VAULT',0.03,0.14,'#37e0ff');
    T('OPERATOR: she races the clock in there.',0.03,0.92,'#37e0ff');}
  else if(i===3){[0.04,0.24,0.44,0.64,0.84].forEach(function(fx,ri){
      R(fx,0.62,0.16,0.14);T('ROOF '+(ri+1),fx+0.02,0.60,ri<ensureB5(state).roof?'#46ff7a':null);});
    R(0.06,0.34,0.10,0.28);T('PG RELAY',0.03,0.31,'#ffb340');
    R(0.90,0.34,0.07,0.28);T('PHONE',0.885,0.31,'#ffb340');
    L(0.02,0.76,0.98,0.76);
    T('OPERATOR: carry the signal roof to roof.',0.03,0.92,'#8fd0ff');}
  else if(i===4){ctx.beginPath();ctx.moveTo(x+w*0.5,y+h*0.12);
    ctx.lineTo(x+w*0.94,y+h*0.52);ctx.lineTo(x+w*0.5,y+h*0.92);
    ctx.lineTo(x+w*0.06,y+h*0.52);ctx.closePath();ctx.stroke();
    ctx.beginPath();ctx.arc(x+w*0.5,y+h*0.46,h*0.13,0,7);ctx.stroke();
    T('GRID '+ensureB6(state).grid+'%',0.45,0.48,'#ff8f9a');
    B6_STATIONS.forEach(function(st,si){R(st.x-0.05,st.y-0.07,0.10,0.14);
      T(''+(si+1),st.x-0.01,st.y+0.02,si<ensureB6(state).station?'#46ff7a':'#ffb340');});
    T('OPERATOR: five stations, in order.',0.03,0.97,'#37e0ff');}
  else if(i===5){var cx2=x+w*0.5,cy2=y+h*0.44,R2=h*0.30;
    ctx.beginPath();
    for(var k2=0;k2<6;k2++){var a2=Math.PI/3*k2+Math.PI/6;
      var px2=cx2+Math.cos(a2)*R2*1.3,py2=cy2+Math.sin(a2)*R2;
      if(k2===0)ctx.moveTo(px2,py2);else ctx.lineTo(px2,py2);}
    ctx.closePath();ctx.stroke();
    MD_STAGES.forEach(function(lb,si){R(0.07+si*0.18,0.70,0.14,0.14);
      T(si<ensureModal(state).stage?'✓':''+(si+1),0.125+si*0.18,0.79,
        si<ensureModal(state).stage?'#46ff7a':'#c792ff');});
    T('OPERATOR: their Muse builds it.',0.03,0.14,'#c792ff');}
  else{[0.04,0.34,0.64].forEach(function(fx){ctx.beginPath();
      ctx.arc(x+w*(fx+0.13),y+h*0.34,w*0.13,Math.PI,0);ctx.stroke();
      L(fx,0.34,fx,0.72);L(fx+0.26,0.34,fx+0.26,0.72);L(fx+0.13,0.10,fx+0.13,0.20);
      ctx.beginPath();ctx.arc(x+w*(fx+0.13),y+h*0.23,Math.max(2,h*0.025),0,7);ctx.stroke();});
    L(0.02,0.76,0.98,0.76);[0.16,0.46,0.76].forEach(function(fx){T('☎',fx,0.74,'#ffb340');});
    [0.24,0.70].forEach(function(fx){for(var g2=0;g2<4;g2++)L(fx,0.86+g2*0.02,fx+0.10,0.86+g2*0.02);});
    R(0.86,0.48,0.10,0.40);T('MAINTENANCE',0.78,0.45,'#ffb340');
    T('GUEST',0.30,0.58);T('GUEST',0.58,0.58);
    T('◎ MAINTENANCE DOOR ▶',0.03,0.14,'#ffb340');
    T('OPERATOR: two of them in this hotel.',0.03,0.21,'#37e0ff');}
  ctx.restore();}
function drawScreen1(q,t,zoomed){
  var x=q[0],y=q[1],w=q[2],h=q[3],b=ensureB1(state);
  var LV=B1_LEVELS[b.floor-1],TH=LV.theme;
  var gy=y+h*B1_GROUND,rh=h*B1_RUNNER_H;
  /* v394: CAMERA SECTION at real Board 1 proportions. The real game
     canvas is 960x420 world units; the monitor shows a 960-unit
     slice of the floor, camera centred on the Runner and clamped
     at the level ends. Vertical scale: h px = 420 world units
     (FLOOR 356, GROUND 374, cast 114). Layout, prop kinds and
     positions come from levels/level1-4.js, drawn the way
     js/game.js draws them (booth, glass, doors, distinct props). */
  var u=h*(1/420),flY=y+356*u,cam=b1CamX(b,LV);
  function SX(wx){return x+(wx-cam)/B1_VW*w;}
  function SW(ww){return ww/B1_VW*w;}
  function SH(hh){return hh*u;}
  function hash(n){var v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v);}
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  var cv=state.codeVision;
  if(cv){drawCodeVision(q,t,0);drawCodeScene(0,q,t);}
  else{
    var grd=ctx.createLinearGradient(0,y,0,gy);
    grd.addColorStop(0,TH.wall);grd.addColorStop(.72,TH.wall2);grd.addColorStop(1,TH.wall);
    ctx.fillStyle=grd;ctx.fillRect(x,y,w,gy-y);
    ctx.fillStyle=TH.floor;ctx.fillRect(x,flY,w,y+h-flY);
    ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(x,flY-SH(10),w,SH(10));
    ctx.fillStyle=TH.light||'rgba(255,255,255,.10)';
    ctx.fillRect(x,gy,w,2);
    /* windows / backdrop by floor theme, at the real layout rhythm */
    if(LV.theme.win==='city'||LV.theme.win==='atrium'){
      var atr=LV.theme.win==='atrium',wstep=atr?460:380,ww2=atr?300:220,
          wtop=atr?24:40,wbot=356-(atr?120:168);
      for(var wx=80;wx<LV.world;wx+=wstep){
        var px=SX(wx),pw=SW(ww2),pt=y+wtop*u,ph2=(wbot-wtop)*u;
        if(px+pw<x-8||px>x+w+8)continue;
        ctx.fillStyle='#06120c';ctx.fillRect(px,pt,pw,ph2);
        for(var bk=0;bk<5;bk++){ /* code skyline inside the pane */
          var bw2=pw/5,bh2=ph2*(0.30+0.55*hash(wx*0.37+bk*3.1));
          ctx.fillStyle=bk%2?'#0d2e1c':'#0a2214';
          ctx.fillRect(px+bk*bw2,pt+ph2-bh2,bw2-1,bh2);
          ctx.fillStyle='rgba(70,255,122,.5)';
          for(var wy2=0;wy2<4;wy2++)for(var wx2=0;wx2<2;wx2++)
            if(hash(wx+bk*17+wy2*7+wx2*3)>0.55)
              ctx.fillRect(px+bk*bw2+3+wx2*bw2*0.45,pt+ph2-bh2+4+wy2*bh2*0.2,2,2);}
        ctx.fillStyle='rgba(8,26,18,.42)';ctx.fillRect(px,pt,pw,ph2);
        ctx.strokeStyle=atr?'#ffb340':TH.accent;ctx.globalAlpha=.55;
        ctx.lineWidth=Math.max(1,SW(2));ctx.strokeRect(px,pt,pw,ph2);
        ctx.beginPath();ctx.moveTo(px+pw/2,pt);ctx.lineTo(px+pw/2,pt+ph2);
        ctx.moveTo(px,pt+ph2*.45);ctx.lineTo(px+pw,pt+ph2*.45);ctx.stroke();
        ctx.globalAlpha=1;ctx.fillStyle='#1b2a1f';
        ctx.fillRect(px-SW(6),pt+ph2,pw+SW(12),Math.max(2,SH(6)));}
      if(atr){for(var colx=40;colx<LV.world;colx+=460){ /* marble columns */
        var csx=SX(colx),cw2=SW(34);if(csx+cw2<x||csx>x+w)continue;
        ctx.fillStyle='#2a2f28';ctx.fillRect(csx,y,cw2,flY-y);
        ctx.fillStyle='rgba(255,179,64,.35)';
        ctx.fillRect(csx,y,Math.max(1,SW(3)),flY-y);
        ctx.fillRect(csx+cw2-Math.max(1,SW(3)),y,Math.max(1,SW(3)),flY-y);}}
    }else if(LV.theme.win==='slit'){ /* SECURITY: slit windows */
      for(var mx3=120;mx3<LV.world;mx3+=520){
        var msx=SX(mx3),mw3=SW(340);if(msx+mw3<x||msx>x+w)continue;
        ctx.fillStyle='#0a0e14';ctx.fillRect(msx,y+34*u,mw3,SH(26));
        ctx.strokeStyle=TH.accent;ctx.globalAlpha=.4;
        ctx.strokeRect(msx,y+34*u,mw3,SH(26));ctx.globalAlpha=1;}
    }else if(LV.theme.win==='racks'){ /* SERVERS: backdrop rack rows */
      for(var kx2=60;kx2<LV.world;kx2+=300){
        var kpx=SX(kx2),kw2=SW(120);if(kpx+kw2<x||kpx>x+w)continue;
        ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(kpx,y+90*u,kw2,flY-(y+90*u));
        ctx.fillStyle='rgba(55,224,255,.35)';
        for(var kd=0;kd<6;kd++)if(hash(kx2+kd*5)>0.4)
          ctx.fillRect(kpx+4,(y+90*u)+kd*SH(22)+4,2,2);}}
    /* room labels on clear wall, like the real board (FLOOR-196 band) */
    ctx.font='bold '+Math.max(8,Math.round(SH(11)))+'px monospace';
    LV.rooms.forEach(function(rm){var lx=SX(rm[0]);
      if(lx<x-70||lx>x+w)return;
      var lw=ctx.measureText(rm[1]).width+10;
      ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(lx-5,y+160*u,lw,Math.max(10,SH(16)));
      ctx.fillStyle=TH.accent;ctx.fillRect(lx-5,y+160*u,2,Math.max(10,SH(16)));
      ctx.fillStyle='rgba(214,255,224,.9)';ctx.fillText(rm[1],lx,y+160*u+Math.max(9,SH(12)));});
    /* escape phone booth at the real escapeX (start of the floor) */
    function booth(bwx,label,col){
      var bx=SX(bwx),bw3=SW(76),bh3=SH(142);
      if(bx+bw3<x||bx-bw3>x+w)return;
      ctx.fillStyle='#10160f';ctx.fillRect(bx-bw3/2,gy-bh3,bw3,bh3);
      ctx.fillStyle='rgba(120,220,170,.22)';ctx.fillRect(bx-bw3/2+3,gy-bh3+3,bw3-6,bh3-6);
      ctx.fillStyle='rgba(255,179,64,.14)';ctx.fillRect(bx-bw3/2+3,gy-bh3+3,bw3-6,bh3*0.4);
      ctx.strokeStyle=col;ctx.lineWidth=Math.max(1,SW(2));
      ctx.strokeRect(bx-bw3/2,gy-bh3,bw3,bh3);
      ctx.fillStyle=col;ctx.font='bold '+Math.max(10,Math.round(SH(26)))+'px monospace';
      ctx.textAlign='center';ctx.fillText('\u260e',bx,gy-bh3*0.42);
      ctx.font='bold '+Math.max(7,Math.round(SH(9)))+'px monospace';
      var blw=ctx.measureText(label).width+8;
      ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(bx-blw/2,gy-bh3-SH(17),blw,Math.max(10,SH(13)));
      ctx.fillStyle=col;ctx.fillText(label,bx,gy-bh3-SH(7));ctx.textAlign='left';}
    booth(LV.escapeX,'ESCAPE','#ffb340');
    if(b.floor===4)booth(LV.phoneX,'PHONE',TH.accent);
    /* elevator at its real x (floors 1-3), doors like the real lift */
    if(b.floor<4){var ex=SX(LV.elevatorX),ew=SW(84),eh=SH(206);
      if(ex+ew>x&&ex-ew<x+w){
        ctx.fillStyle='#1b211c';ctx.fillRect(ex-ew/2,gy-eh,ew,eh);
        ctx.strokeStyle=b.doors[b.floor-1]?'#ff5f6d':'#46544a';
        ctx.lineWidth=Math.max(1,SW(2));ctx.strokeRect(ex-ew/2,gy-eh,ew,eh);
        ctx.beginPath();ctx.moveTo(ex,gy-eh);ctx.lineTo(ex,gy);ctx.stroke();
        ctx.fillStyle=b.doors[b.floor-1]?'#ff5f6d':'#7a5a16';
        ctx.fillRect(ex-SW(3),gy-eh-SH(12),SW(6),SH(6));
        ctx.fillStyle='rgba(214,255,224,.8)';
        ctx.font='bold '+Math.max(7,Math.round(SH(10)))+'px monospace';
        ctx.textAlign='center';ctx.fillText('LIFT',ex,gy-eh-SH(16));ctx.textAlign='left';}}
    /* hide doors at the real hide spots: a door, not a box */
    (LV.hides||[]).forEach(function(hx){
      var dx=SX(hx),dw=SW(54),dh=SH(162);
      if(dx+dw<x||dx-dw>x+w)return;
      ctx.fillStyle='#141a15';ctx.fillRect(dx-dw/2,gy-dh,dw,dh);
      ctx.strokeStyle='rgba(0,0,0,.65)';ctx.lineWidth=1;
      ctx.strokeRect(dx-dw/2+SW(5),gy-dh+SH(6),dw-SW(10),dh-SH(6));
      if(b.floor===4){ctx.fillStyle='rgba(255,179,64,.35)';
        ctx.fillRect(dx-dw/2,gy-dh,dw,Math.max(1,SH(4)));}
      ctx.fillStyle='#9db8a3';ctx.beginPath();
      ctx.arc(dx+dw/2-SW(10),gy-dh*0.45,Math.max(1.5,SW(3.5)),0,7);ctx.fill();});
    /* search spots: DISTINCT props, shaped like the real drawProp */
    function prop(px,kind){
      if(px<x-50||px>x+w+50)return;
      function R(rx2,ry2,rw2,rh2,fill){ctx.fillStyle=fill;ctx.fillRect(px+SW(rx2),gy-SH(ry2),SW(rw2),SH(rh2));}
      if(kind==='desk'){R(-44,54,88,8,'#55483a');R(-41,46,30,46,'#2a2018');R(12,46,28,46,'#2a2018');
        R(-20,86,40,27,'#0a0f0c');ctx.strokeStyle='#2f5a38';ctx.lineWidth=1;
        ctx.strokeRect(px-SW(20),gy-SH(86),SW(40),SH(27));
        ctx.fillStyle='#46ff7a';ctx.fillRect(px-SW(14),gy-SH(79),SW(22),2);
        ctx.fillRect(px-SW(14),gy-SH(73),SW(15),2);ctx.fillRect(px-SW(14),gy-SH(67),SW(19),2);}
      else if(kind==='copier'){R(-30,58,60,58,'#525e54');R(-24,78,50,10,'#232a25');
        R(-16,84,30,7,'#eef4e8');R(-20,50,40,11,'#141a15');R(-22,30,44,22,'#313a33');
        ctx.fillStyle='#46ff7a';ctx.fillRect(px+SW(12),gy-SH(63),SW(8),2);}
      else if(kind==='cabinet'){R(-20,84,40,84,'#4a524a');ctx.strokeStyle='#20261f';
        for(var dr2=0;dr2<4;dr2++){ctx.strokeRect(px-SW(16),gy-SH(80-dr2*20),SW(32),SH(16));
          ctx.fillStyle='#20261f';ctx.fillRect(px-SW(4),gy-SH(72-dr2*20),SW(8),Math.max(1,SH(3)));}}
      else if(kind==='safe'){R(-22,62,44,62,'#23282a');ctx.strokeStyle='#4a555a';
        ctx.strokeRect(px-SW(18),gy-SH(58),SW(36),SH(54));
        ctx.beginPath();ctx.arc(px,gy-SH(34),Math.max(3,SW(9)),0,7);ctx.stroke();
        ctx.fillStyle='#ffb340';ctx.fillRect(px-SW(2),gy-SH(56),SW(4),SH(4));}
      else if(kind==='plant'){R(-13,22,26,22,'#6b4a2f');ctx.strokeStyle='#2e8b47';
        ctx.lineWidth=Math.max(1,SW(3));
        for(var lj=-2;lj<=2;lj++){ctx.beginPath();ctx.moveTo(px,gy-SH(22));
          ctx.quadraticCurveTo(px+SW(lj*7),gy-SH(44),px+SW(lj*11),gy-SH(56-Math.abs(lj)*2));ctx.stroke();}
        ctx.lineWidth=1;}
      else if(kind==='server'){R(-24,96,48,96,'#141a16');ctx.strokeStyle='#2f5a38';
        ctx.strokeRect(px-SW(24),gy-SH(96),SW(48),SH(96));
        for(var rr=0;rr<6;rr++){ctx.fillStyle=(Math.floor(t*2)+rr)%3?'#1d7a38':'#46ff7a';
          ctx.fillRect(px-SW(18),gy-SH(88-rr*15),Math.max(2,SW(5)),Math.max(2,SH(5)));
          ctx.fillStyle='#223528';ctx.fillRect(px-SW(9),gy-SH(88-rr*15),SW(26),Math.max(1,SH(3)));}}
      else if(kind==='locker'){R(-24,88,48,88,'#3d4a42');ctx.strokeStyle='#1c231e';
        ctx.strokeRect(px-SW(20),gy-SH(84),SW(18),SH(80));
        ctx.strokeRect(px+SW(2),gy-SH(84),SW(18),SH(80));
        ctx.fillStyle='#141a16';ctx.fillRect(px-SW(16),gy-SH(76),SW(10),Math.max(1,SH(3)));
        ctx.fillRect(px+SW(6),gy-SH(76),SW(10),Math.max(1,SH(3)));}
      else{R(-30,30,60,5,'#39413a');R(-30,54,60,5,'#39413a');R(-30,78,60,5,'#39413a');
        R(-26,52,16,20,'#5a4632');R(-4,76,18,20,'#31435a');R(12,52,14,20,'#59323a');}
      if(b.floor!==2&&px===SX(LV.objX)){ /* objective spot glow */
        ctx.strokeStyle='#ffd778';ctx.lineWidth=1.6;
        ctx.beginPath();ctx.arc(px,gy-SH(104),Math.max(4,rh*0.13),0,7);ctx.stroke();
        ctx.fillStyle='#ffd778';ctx.font='bold '+Math.max(8,Math.round(h*0.04))+'px monospace';
        ctx.textAlign='center';ctx.fillText('\u25ce',px,gy-SH(100));ctx.textAlign='left';}}
    LV.spots.forEach(function(sp2){prop(SX(sp2[0]),sp2[1]);});
    /* terminals: post + screen with code lines, like the real board */
    LV.terminals.forEach(function(tx2,ti){
      var px2=SX(tx2);if(px2<x-40||px2>x+w+40)return;
      var done=b.floor===2&&ti<(b.termIdx||0);
      ctx.fillStyle='#2c352e';ctx.fillRect(px2-SW(3),gy-SH(42),SW(6),SH(42));
      ctx.fillStyle='#0d1710';ctx.fillRect(px2-SW(17),gy-SH(78),SW(34),SH(36));
      ctx.strokeStyle=done?'#46ff7a':TH.accent;ctx.lineWidth=1;
      ctx.strokeRect(px2-SW(17),gy-SH(78),SW(34),SH(36));
      if(done){ctx.fillStyle='#46ff7a';ctx.font='bold '+Math.max(8,Math.round(SH(10)))+'px monospace';
        ctx.textAlign='center';ctx.fillText('\u2713',px2,gy-SH(54));ctx.textAlign='left';}
      else{ctx.fillStyle=TH.accent;
        ctx.fillRect(px2-SW(12),gy-SH(72),SW(24),2);ctx.fillRect(px2-SW(12),gy-SH(65),SW(16),2);
        ctx.fillRect(px2-SW(12),gy-SH(58),SW(20),2);
        ctx.fillStyle='rgba(157,184,163,.85)';
        ctx.font='bold '+Math.max(7,Math.round(SH(10)))+'px monospace';
        ctx.textAlign='center';ctx.fillText('\u26a1',px2,gy-SH(84));ctx.textAlign='left';}});
  }
  /* server status tag on this floor's server spot (L2/L3) */
  var svIdx=b.floor-2;
  if(svIdx>=0&&svIdx<=1){var sv=b.servers[svIdx];
    var stx=Math.max(x+30,Math.min(x+w-30,x+(LV.serverX-cam)/B1_VW*w));
    ctx.font='bold '+Math.max(8,Math.round(h*0.042))+'px monospace';ctx.textAlign='center';
    ctx.fillStyle=sv.down?'#ff5f6d':'#46ff7a';
    ctx.fillText(sv.down?'SERVER DOWN':'SERVER OK',stx,gy-rh*1.28);ctx.textAlign='left';}
  if(b.doors[b.floor-1]){var ex2=Math.max(x+30,Math.min(x+w-30,
    x+(((b.floor===4?150:LV.elevatorX))-cam)/B1_VW*w));
    ctx.font='bold '+Math.max(8,Math.round(h*0.042))+'px monospace';ctx.textAlign='center';
    ctx.fillStyle='#ff5f6d';ctx.fillText('DOOR JAMMED',ex2,gy-rh*2.02);ctx.textAlign='left';}
  /* NPCs wandering this floor */
  [0.40,0.60].forEach(function(base,k){var nx=x+((base*LV.world+Math.sin(t*0.4+b.floor*2+k*2.4)*150)-cam)/B1_VW*w;
    shadow(nx,gy,rh*0.28);
    if(cv){if(!drawB7(k?'npc-office-f':'npc-office-m',nx,gy,rh*0.95,Math.cos(t*0.4+b.floor)<0,0.9,SIL_COLOR.npc))
      drawSilhouette(nx,gy,rh*0.95,'npc',Math.cos(t*0.4+b.floor)<0,t*5+b.floor+k,0.9);}
    else if(!drawB7(k?'npc-office-f':'npc-office-m',nx,gy,rh*0.95,Math.cos(t*0.4+b.floor)<0,0.9)&&
      !drawArt((k?'npcF':'npcM')+(Math.floor(t*3+b.floor+k)%4),nx,gy,rh*0.95,Math.cos(t*0.4+b.floor)<0,0.9))
      drawSilhouette(nx,gy,rh*0.95,'npc',Math.cos(t*0.4+b.floor)<0,t*5+b.floor+k,0.9);});
  /* Agent on the Runner's floor */
  var ax=x+(b.agentX*LV.world-cam)/B1_VW*w;shadow(ax,gy,rh*0.30);
  if(cv){if(!drawB7('agent-walk'+(Math.floor(t*7)%2),ax,gy,rh*1.03,b.agentX>b.x,1,SIL_COLOR.agent))
    drawSilhouette(ax,gy,rh*1.03,'agent',b.agentX>b.x,t*6,1);}
  else if(!drawB7('agent-walk'+(Math.floor(t*7)%2),ax,gy,rh*1.03,b.agentX>b.x,1)){
    var asp=g.XtrixAgentSprites&&sprite(g.XtrixAgentSprites.chase);
    if(!drawSprite(asp,ax,gy,rh*1.03,b.agentX>b.x,1,244))
      drawSilhouette(ax,gy,rh*1.03,'agent',b.agentX>b.x,t*6,1);}
  /* the automated Runner (in the elevator while riding) */
  var rx=x+(((b.phase==='ride'?(LV.elevatorX||b.x*LV.world):b.x*LV.world))-cam)/B1_VW*w;
  shadow(rx,gy,rh*0.30);
  var pose=b.hiding?'crouch':b.phase==='work'?'hack':b.blocked?'idle':'walk';
  if(cv){if(!drawB7Runner('m',pose,rx,gy,rh,false,t,1,SIL_COLOR.runner))
    drawSilhouette(rx,gy,rh,'runner',false,t*6,1);}
  else if(!drawB7Runner('m',pose,rx,gy,rh,false,t,1)){
    var rs=g.XtrixRunnerSprites&&g.XtrixRunnerSprites.runnerM;
    var rsp=rs&&sprite(rs[pose]||rs.walk||rs.idle);
    if(!drawSprite(rsp,rx,gy,rh,false,1,228))
      if(!drawArt('sprite'+(Math.floor(t*7)%8),rx,gy,rh,false,1))
        drawSilhouette(rx,gy,rh,'runner',false,t*6,1);}
  /* status tag over the Runner */
  var st=b1Status(state);
  var tag=b.phase==='ride'?'IN THE ELEVATOR \u25b2':
    b.blocked==='server'?'BLOCKED \u2014 SERVER DOWN':
    b.blocked==='door'?'BLOCKED \u2014 DOOR JAMMED':
    b.blocked==='line'?'PHONE DEAD \u2014 LINE BROKEN':
    b.hiding?'HIDING FROM AGENT':st.label+
      (b.floor===2&&b.phase==='work'?' '+(b.termIdx+1)+'/4':'');
  ctx.font='bold '+Math.max(8,Math.round(h*0.045))+'px monospace';
  ctx.textAlign='center';
  var tw=ctx.measureText(tag).width+10;
  ctx.fillStyle=b.blocked?'rgba(90,8,16,.92)':'rgba(1,10,6,.88)';
  ctx.fillRect(Math.max(x+2,Math.min(x+w-tw-2,rx-tw/2)),gy-rh-16,tw,13);
  ctx.fillStyle=b.blocked?'#ff8f9a':'#37e0ff';
  ctx.fillText(tag,Math.max(x+tw/2+2,Math.min(x+w-tw/2-2,rx)),gy-rh-6);ctx.textAlign='left';
  /* floor chip: which real floor you are watching */
  var fl='L'+b.floor+' \u00b7 FLOOR '+LV.floorNo+' \u2014 '+LV.short;
  ctx.font='bold '+Math.max(9,Math.round(h*0.05))+'px monospace';
  var fw=ctx.measureText(fl).width+10;
  ctx.fillStyle='rgba(1,10,6,.88)';ctx.fillRect(x+6,gy+4,fw,15);
  ctx.fillStyle=TH.accent;ctx.fillText(fl,x+11,gy+15);
  /* off-floor fault badges (tappable, floor number shown) */
  b1OffBadges(q).forEach(function(bg2){
    ctx.font='bold '+Math.max(8,Math.round(h*0.04))+'px monospace';
    var bw3=ctx.measureText(bg2.label).width+12;
    /* v407 fit: badge center clamps INSIDE the tile — the font
       scales with the tile but the old fixed anchor did not, so on
       desktop the badge ran past the right edge ('SERVER DOW'). */
    var bcx=Math.max(x+bw3/2+3,Math.min(x+w-bw3/2-3,bg2.x));
    ctx.fillStyle='rgba(90,8,16,.92)';ctx.fillRect(bcx-bw3/2,bg2.y-9,bw3,18);
    ctx.strokeStyle='#ff5f6d';ctx.lineWidth=1;ctx.strokeRect(bcx-bw3/2,bg2.y-9,bw3,18);
    ctx.fillStyle='#ffb3ba';ctx.textAlign='center';
    ctx.fillText(bg2.label,bcx,bg2.y+3);ctx.textAlign='left';});
  /* floor-change flash */
  if(b.floorFlash>0){ctx.font='bold '+Math.round(h*0.11)+'px monospace';
    ctx.textAlign='center';ctx.fillStyle='rgba(1,10,6,.72)';
    var ft2='FLOOR '+LV.floorNo+' \u2014 '+LV.short;
    var fw2=ctx.measureText(ft2).width+30;
    ctx.fillRect(x+w/2-fw2/2,y+h*0.36,fw2,h*0.17);
    ctx.fillStyle='#37e0ff';ctx.fillText(ft2,x+w/2,y+h*0.36+h*0.115);ctx.textAlign='left';}
  ctx.restore();
}

/* v398: Screen 2 draws the REAL Hotel sim, same method as
   Screen 1 (v394): a 960-unit CAMERA SECTION of her current floor
   at real proportions, camera follows her and clamps at the ends,
   one floor at a time with a floor-change flash. Layout numbers
   are js/board3.js B3_LAYOUTS (maintenance door, end phone, grate
   hides, terminals, cameras — drones on the roof, no cameras).
   CODE VIEW: code rain + silhouettes only, no actual players, no
   game buttons; fault tags stay readable like Screen 1. */
function b3OffBadges(q){var b=ensureB3(state),out=[];
  b3Faults(state).forEach(function(ft){
    if(ft.kind==='door'&&ft.floor!==b.floor)out.push(ft);});
  return out.map(function(ft,i){return{kind:ft.kind,idx:ft.idx,floor:ft.floor,
    x:q[0]+q[2]-58,y:q[1]+44+i*24,r:20,
    label:'\u26a0 F'+ft.floor+' DOOR JAMMED'};});}
function b3FaultSpots(q){var b=ensureB3(state),LV=B3_FLOORS[b.floor-1],out=[];
  var gy=q[1]+q[3]*B1_GROUND,rh=q[3]*B1_RUNNER_H,cam=b3CamX(b,LV);
  function sx(wx){var px=q[0]+(wx-cam)/B1_VW*q[2];
    return Math.max(q[0]+18,Math.min(q[0]+q[2]-18,px));}
  if(b.cable.down)out.push({kind:'cable',idx:0,
    x:sx(LV.doorX),y:gy-rh*1.45,r:Math.max(16,q[3]*0.085)});
  if(b.doors[b.floor-1])out.push({kind:'door',idx:b.floor-1,
    x:sx(LV.doorX),y:gy-rh*1.05,r:Math.max(16,q[3]*0.085)});
  if(b.detector)out.push({kind:'detector',idx:0,
    x:sx(b.x*B3_WORLD),y:gy-rh*1.35,r:Math.max(16,q[3]*0.085)});
  return out.concat(b3OffBadges(q));}
function b4FaultSpots(q){var b=ensureB4(state),out=[];
  var gy=q[1]+q[3]*B1_GROUND,rh=q[3]*B1_RUNNER_H,cam=b4CamX(b);
  function sx(wx){var px=q[0]+(wx-cam)/B1_VW*q[2];
    return Math.max(q[0]+18,Math.min(q[0]+q[2]-18,px));}
  if(b.offline>=0)out.push({kind:'offline',idx:b.offline,
    x:sx(B4_TERMS[b.offline]),y:gy-rh*1.25,r:Math.max(16,q[3]*0.085)});
  if(b.door)out.push({kind:'door',idx:0,
    x:sx(B4_DOOR_X),y:gy-rh*1.45,r:Math.max(16,q[3]*0.085)});
  if(b.surge)out.push({kind:'surge',idx:0,
    x:q[0]+q[2]/2,y:q[1]+Math.max(16,q[3]*0.075),r:Math.max(16,q[3]*0.085)});
  return out;}
/* v409: Screen 3 draws the REAL Vault sim, same method as
   Screens 1/2: a 960-unit CAMERA SECTION of the vault floor at
   real Board 4 proportions, camera follows her and clamps at the
   ends. Layout numbers are js/dev-fight.js BOARD4 (terminals
   430/1130/1830/2530, vault door at 1500, phone 2760).
   CODE VIEW: code rain + the vault line scene + silhouettes. */
function drawVault(q,t,zoomed){
  var x=q[0],y=q[1],w=q[2],h=q[3],b=ensureB4(state);
  var gy=y+h*B1_GROUND,rh=h*B1_RUNNER_H;
  var u=h*(1/420),flY=y+356*u,cam=b4CamX(b);
  function SX(wx){return x+(wx-cam)/B1_VW*w;}
  function SW(ww){return ww/B1_VW*w;}
  function SH(hh){return hh*u;}
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  var cv=state.codeVision;
  if(cv){drawCodeVision(q,t,2);drawCodeScene(2,q,t);}
  else{
    var grd=ctx.createLinearGradient(0,y,0,gy);
    grd.addColorStop(0,'#0a1a1e');grd.addColorStop(.72,'#0d2422');grd.addColorStop(1,'#08120f');
    ctx.fillStyle=grd;ctx.fillRect(x,y,w,gy-y);
    ctx.fillStyle='#12211b';ctx.fillRect(x,flY,w,y+h-flY);
    ctx.fillStyle='rgba(255,179,64,.35)';ctx.fillRect(x,gy,w,2);
    /* back-wall server racks every 300 world units */
    for(var wx2=Math.floor(cam/300)*300;wx2<cam+B1_VW+300;wx2+=300){
      var px=SX(wx2),pw=SW(150);
      if(px+pw<x-10||px>x+w+10)continue;
      ctx.fillStyle='rgba(55,224,255,.05)';ctx.fillRect(px,gy-SH(210),pw,SH(210));
      ctx.strokeStyle='rgba(55,224,255,.25)';ctx.lineWidth=1;
      ctx.strokeRect(px,gy-SH(210),pw,SH(210));
      for(var li=0;li<4;li++){
        ctx.fillStyle=(Math.floor(t*2)+li+wx2/300)%3?'rgba(29,122,56,.8)':'rgba(70,255,122,.8)';
        ctx.fillRect(px+SW(12),gy-SH(192-li*44),Math.max(2,SW(6)),Math.max(2,SH(6)));
        ctx.fillStyle='rgba(34,53,40,.9)';
        ctx.fillRect(px+SW(26),gy-SH(192-li*44),SW(100),Math.max(1,SH(4)));}}
    /* terminals: the real Board 4 hack spots */
    B4_TERMS.forEach(function(tx2,ti){
      var cx=SX(tx2);if(cx<x-60||cx>x+w+60)return;
      ctx.fillStyle='#0d2226';ctx.fillRect(cx-SW(52),gy-SH(168),SW(104),SH(168));
      ctx.strokeStyle=b.hacked[ti]?'#46ff7a':b.offline===ti?'#ff5f6d':'#37e0ff';
      ctx.lineWidth=Math.max(1,SW(2));
      ctx.strokeRect(cx-SW(52),gy-SH(168),SW(104),SH(168));
      ctx.fillStyle=b.hacked[ti]?'rgba(70,255,122,.8)':b.offline===ti?'rgba(255,95,109,.75)':'rgba(55,224,255,.7)';
      ctx.fillRect(cx-SW(38),gy-SH(150),SW(76),SH(52));
      ctx.fillStyle='#04140a';ctx.font='bold '+Math.max(9,Math.round(SH(26)))+'px monospace';
      ctx.textAlign='center';
      ctx.fillText(b.hacked[ti]?'\u2713':b.offline===ti?'\u2715':''+(ti+1),cx,gy-SH(112));
      ctx.textAlign='left';
      ctx.font='bold '+Math.max(7,Math.round(SH(11)))+'px monospace';ctx.textAlign='center';
      ctx.fillStyle=b.hacked[ti]?'#46ff7a':b.offline===ti?'#ff5f6d':'#9db8a3';
      ctx.fillText(b.hacked[ti]?'HACKED':b.offline===ti?'OFFLINE':'TERMINAL '+(ti+1),cx,gy-SH(178));
      ctx.textAlign='left';
      if(!b.hacked[ti]&&b.offline!==ti&&b.prog[ti]>0){
        ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(cx-SW(52),gy+SH(8),SW(104),Math.max(2,SH(9)));
        ctx.fillStyle='#37e0ff';ctx.fillRect(cx-SW(52),gy+SH(8),SW(104)*b.prog[ti],Math.max(2,SH(9)));}});
    /* the vault door between T2 and T3 */
    var dx=SX(B4_DOOR_X);
    if(dx>x-70&&dx<x+w+70){
      ctx.fillStyle='#1a2c2e';ctx.fillRect(dx-SW(46),gy-SH(215),SW(92),SH(215));
      ctx.strokeStyle=b.door?'#ff5f6d':'#ffb340';ctx.lineWidth=Math.max(1.5,SW(3));
      ctx.strokeRect(dx-SW(46),gy-SH(215),SW(92),SH(215));
      ctx.beginPath();ctx.arc(dx,gy-SH(105),Math.max(4,SH(26)),0,7);ctx.stroke();
      ctx.beginPath();ctx.moveTo(dx,gy-SH(105));ctx.lineTo(dx+SH(18),gy-SH(105));ctx.stroke();
      ctx.font='bold '+Math.max(7,Math.round(SH(11)))+'px monospace';ctx.textAlign='center';
      ctx.fillStyle=b.door?'#ff5f6d':'#ffb340';
      ctx.fillText(b.door?'DOOR JAMMED':'VAULT DOOR',dx,gy-SH(228));ctx.textAlign='left';}
    /* escape phone booth at the real phone spot */
    var phx=SX(B4_PHONE_X);
    if(phx>x-60&&phx<x+w+60){
      ctx.fillStyle='rgba(70,255,122,.12)';ctx.fillRect(phx-SW(44),gy-SH(190),SW(88),SH(190));
      ctx.strokeStyle='#46ff7a';ctx.lineWidth=1;
      ctx.strokeRect(phx-SW(44),gy-SH(190),SW(88),SH(190));
      ctx.font='bold '+Math.max(7,Math.round(SH(11)))+'px monospace';ctx.textAlign='center';
      ctx.fillStyle='#46ff7a';ctx.fillText('ESCAPE PHONE',phx,gy-SH(202));ctx.textAlign='left';}
  }
  /* enforcers: v410 sheet sprites (painted normal view, red mask
     silhouettes in CODE VIEW); down = takedown pose. */
  b.enf.forEach(function(e){
    var ex=SX(e.x*B4_WORLD);if(ex<x-50||ex>x+w+50)return;
    shadow(ex,gy,rh*0.28);
    if(e.down>0){if(!drawB7('enf-down',ex,gy,rh*0.55,e.x<b.x,0.95,cv?SIL_COLOR.agent:null))
      drawSilhouette(ex,gy,rh*0.35,'agent',e.x<b.x,t,0.9);
      ctx.font='bold '+Math.max(7,Math.round(h*0.04))+'px monospace';ctx.textAlign='center';
      ctx.fillStyle='#ffb340';ctx.fillText('DOWN',ex,gy-SH(30));ctx.textAlign='left';return;}
    if(!drawB7(b.phase==='fight'&&Math.abs(e.x-b.x)<=0.03?'enf-punch':'enf-walk',
        ex,gy,rh*1.0,e.x<b.x,1,cv?SIL_COLOR.agent:null))
      drawSilhouette(ex,gy,rh*1.0,'agent',e.x<b.x,t*6,1);
    if(b.phase==='fight'&&Math.abs(e.x-b.x)<=0.03&&e.struct>0){
      ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(ex-SW(30),gy-rh-SH(14),SW(60),Math.max(2,SH(7)));
      ctx.fillStyle='#ffb340';ctx.fillRect(ex-SW(30),gy-rh-SH(14),SW(60)*e.struct,Math.max(2,SH(7)));}});
  /* the Agent beat at clock zero */
  if(b.phase==='agent'){var ax2=SX(b.agentX*B4_WORLD);shadow(ax2,gy,rh*0.30);
    if(!drawB7('agent-glitch',ax2,gy,rh*1.03,false,1,cv?SIL_COLOR.agent:null)){
      if(cv)drawSilhouette(ax2,gy,rh*1.03,'agent',false,t*6,1);
      else{var asp2=g.XtrixAgentSprites&&sprite(g.XtrixAgentSprites.chase);
        if(!drawSprite(asp2,ax2,gy,rh*1.03,false,1,244))
          drawSilhouette(ax2,gy,rh*1.03,'agent',false,t*6,1);}}}
  /* her (female Runner, Lock #5 existing pair) */
  var rx=SX(b.x*B4_WORLD);shadow(rx,gy,rh*0.30);
  var pose=b.phase==='hack'?'hack':b.phase==='fight'?'fight':b.blocked?'idle':'walk';
  if(cv){if(!drawB7Runner('f',pose,rx,gy,rh,false,t,1,SIL_COLOR.runner))
    drawSilhouette(rx,gy,rh,'runner',false,t*6,1);}
  else if(!drawB7Runner('f',pose,rx,gy,rh,false,t,1)){
    var rs=g.XtrixRunnerSprites&&g.XtrixRunnerSprites.runnerF;
    var rsp=rs&&sprite(rs[pose]||rs.walk||rs.idle);
    if(!drawSprite(rsp,rx,gy,rh,false,1,228))
      drawSilhouette(rx,gy,rh,'runner',false,t*6,1);}
  /* status tag over her (Hotel pattern) */
  var st=b4Status(state);
  var tag=b.phase==='agent'?'AGENT HAS THE PHONE':
    b.blocked==='offline'?'BLOCKED \u2014 TERMINAL OFFLINE':
    b.blocked==='door'?'BLOCKED \u2014 VAULT DOOR JAMMED':
    b.blocked==='line'?'PHONE DEAD \u2014 LINE BROKEN':
    st.label+(b.phase==='hack'?' '+Math.round(st.hackProg*100)+'%':'');
  ctx.font='bold '+Math.max(8,Math.round(h*0.045))+'px monospace';
  ctx.textAlign='center';
  var tw=ctx.measureText(tag).width+10;
  ctx.fillStyle=b.blocked||b.phase==='agent'?'rgba(90,8,16,.92)':'rgba(1,10,6,.88)';
  ctx.fillRect(Math.max(x+2,Math.min(x+w-tw-2,rx-tw/2)),gy-rh-16,tw,13);
  ctx.fillStyle=b.blocked||b.phase==='agent'?'#ff8f9a':'#ffb340';
  ctx.fillText(tag,Math.max(x+tw/2+2,Math.min(x+w-tw/2-2,rx)),gy-rh-6);
  ctx.textAlign='left';
  /* the CLOCK chip — top RIGHT of the view, inside the clip.
     In zoom it sits just under the zoom frame's DANGER/GOAL bars
     (they own the first ~30px, nearly full width on SE). */
  var clkTxt=b.phase==='agent'?'AGENT AT THE PHONE':
    '\u23f1 CLOCK '+Math.max(0,Math.ceil(b.clock))+'s'+
    (b.bonus?' +'+b.bonus+'s':'')+(b.surge?' \u00b7 SURGE \u00d72':'');
  ctx.font='bold '+Math.max(9,Math.round(h*0.05))+'px monospace';
  var cw2=ctx.measureText(clkTxt).width+12;
  var cx0=Math.max(x+2,x+w-cw2-6),cy0=zoomed?y+36:y+5;
  ctx.fillStyle='rgba(1,10,6,.9)';ctx.fillRect(cx0,cy0,cw2,16);
  ctx.strokeStyle=(b.clock<=15||b.surge||b.phase==='agent')?'#ff5f6d':'#ffb340';
  ctx.lineWidth=1;ctx.strokeRect(cx0,cy0,cw2,16);
  ctx.fillStyle=ctx.strokeStyle;ctx.textAlign='center';
  ctx.fillText(clkTxt,cx0+cw2/2,cy0+12);ctx.textAlign='left';
  ctx.restore();
}

/* v403: Board 3 in CODE VIEW is drawn in the SAME 960-unit camera
   world as the Hotel sim — not fixed monitor fractions. That was why
   it read as Board 1: generic boxes at generic spots. Lobby arches,
   rain glass, sconces, chandeliers, the long counter with rotary
   phones, GUESTs over the actual wandering guests, real grates /
   terminals / cameras / maintenance door / end phone. Silhouettes
   only, no actual players, no game buttons (specified exception). */
/* v435: Screens 4/5/6 sim draws — same camera/tag/chip
   method as drawVault. CODE VIEW = silhouettes only. */
function simTag(q,rx,gy,rh,tag,bad){
  var x=q[0],w=q[2],h=q[3];
  ctx.font='bold '+Math.max(8,Math.round(h*0.045))+'px monospace';
  ctx.textAlign='center';var tw=ctx.measureText(tag).width+10;
  ctx.fillStyle=bad?'rgba(90,8,16,.92)':'rgba(1,10,6,.88)';
  ctx.fillRect(Math.max(x+2,Math.min(x+w-tw-2,rx-tw/2)),gy-rh-16,tw,13);
  ctx.fillStyle=bad?'#ff8f9a':'#ffb340';
  ctx.fillText(tag,Math.max(x+tw/2+2,Math.min(x+w-tw/2-2,rx)),gy-rh-6);
  ctx.textAlign='left';}
function simChip(q,zoomed,txt,bad){
  var x=q[0],y=q[1],w=q[2],h=q[3];
  ctx.font='bold '+Math.max(9,Math.round(h*0.05))+'px monospace';
  var cw=ctx.measureText(txt).width+12,cx0=Math.max(x+2,x+w-cw-6),cy0=zoomed?y+36:y+5;
  ctx.fillStyle='rgba(1,10,6,.9)';ctx.fillRect(cx0,cy0,cw,16);
  ctx.strokeStyle=bad?'#ff5f6d':'#8fd0ff';ctx.lineWidth=1;ctx.strokeRect(cx0,cy0,cw,16);
  ctx.fillStyle=ctx.strokeStyle;ctx.textAlign='center';
  ctx.fillText(txt,cx0+cw/2,cy0+12);ctx.textAlign='left';}
function simRunner(sex,pose,rx,gy,rh,cv,t){
  shadow(rx,gy,rh*0.30);
  if(cv){if(!drawB7Runner(sex,pose,rx,gy,rh,false,t,1,SIL_COLOR.runner))
    drawSilhouette(rx,gy,rh,'runner',false,t*6,1);}
  else if(!drawB7Runner(sex,pose,rx,gy,rh,false,t,1)){
    var rs=g.XtrixRunnerSprites&&(sex==='f'?g.XtrixRunnerSprites.runnerF:g.XtrixRunnerSprites.runnerM);
    var rsp=rs&&sprite(rs[pose]||rs.walk||rs.idle);
    if(!drawSprite(rsp,rx,gy,rh,false,1,228))drawSilhouette(rx,gy,rh,'runner',false,t*6,1);}}
function simEnf(ex,gy,rh,cv,t,down,fighting,flip){
  shadow(ex,gy,rh*0.28);
  if(down){if(!drawB7('enf-down',ex,gy,rh*0.55,flip,0.95,cv?SIL_COLOR.agent:null))
    drawSilhouette(ex,gy,rh*0.35,'agent',flip,t,0.9);return;}
  if(!drawB7(fighting?'enf-punch':'enf-walk',ex,gy,rh,flip,1,cv?SIL_COLOR.agent:null))
    drawSilhouette(ex,gy,rh,'agent',flip,t*6,1);}
function drawRoof(q,t,zoomed){
  var x=q[0],y=q[1],w=q[2],h=q[3],b=ensureB5(state);
  var gy=y+h*B1_GROUND,rh=h*B1_RUNNER_H,u=h/420,cam=b5CamX(b);
  function SX(wx){return x+(wx-cam)/B1_VW*w;}
  function SW(ww){return ww/B1_VW*w;} function SH(hh){return hh*u;}
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  var cv=state.codeVision;
  if(cv){drawCodeVision(q,t,3);drawCodeScene(3,q,t);}
  else{
    var grd=ctx.createLinearGradient(0,y,0,gy);
    grd.addColorStop(0,'#06121e');grd.addColorStop(.8,'#0a1c26');grd.addColorStop(1,'#081410');
    ctx.fillStyle=grd;ctx.fillRect(x,y,w,gy-y);
    /* skyline + rain (frozen mid-jump) */
    for(var wx2=Math.floor(cam/240)*240;wx2<cam+B1_VW+240;wx2+=240){
      var px=SX(wx2);if(px+SW(150)<x||px>x+w)continue;
      ctx.fillStyle='rgba(20,40,58,.8)';
      ctx.fillRect(px,gy-SH(150+((wx2/240)%3)*40),SW(150),SH(150+((wx2/240)%3)*40));}
    ctx.strokeStyle=b.phase==='jump'?'rgba(180,230,255,.9)':'rgba(143,208,255,.45)';
    ctx.lineWidth=1;ctx.beginPath();
    for(var rn=0;rn<36;rn++){var rx2=x+((rn*67)%Math.max(1,w-8)),ry2=y+((rn*41)%Math.max(1,h*0.7));
      ctx.moveTo(rx2,ry2);ctx.lineTo(rx2-(b.phase==='jump'?0:3),ry2+(b.phase==='jump'?3:12));}
    ctx.stroke();
    /* roofs + gaps with code-dissolve edges */
    B5_ROOFS.forEach(function(rf,ri){
      var ax=SX(rf.x0),bx=SX(rf.x1);if(bx<x-20||ax>x+w+20)return;
      ctx.fillStyle=ri===b.roof?'#16241e':'#101a16';
      ctx.fillRect(ax,gy,bx-ax,y+h-gy);
      ctx.fillStyle='rgba(143,208,255,.5)';ctx.fillRect(ax,gy,bx-ax,2);
      ctx.font='bold '+Math.max(7,Math.round(SH(11)))+'px monospace';ctx.textAlign='center';
      ctx.fillStyle=ri<b.roof?'#46ff7a':'#9db8a3';
      ctx.fillText('ROOF '+(ri+1)+(ri<b.roof?' ✓':''),(ax+bx)/2,gy+SH(22));ctx.textAlign='left';
      ctx.fillStyle='rgba(70,255,122,.8)';
      for(var gl=0;gl<6;gl++)ctx.fillRect(bx-2,gy+gl*SH(14),2,SH(7));});
    /* trapped PG relay */
    var relx=SX(B5_RELAY_X);
    if(relx>x-60&&relx<x+w+60){
      ctx.strokeStyle=b.relay?'#ff5f6d':b.signal?'#46ff7a':'#ffb340';ctx.lineWidth=2;
      ctx.strokeRect(relx-SW(40),gy-SH(150),SW(80),SH(150));
      ctx.beginPath();ctx.arc(relx,gy-SH(165),SH(26),Math.PI*0.1,Math.PI*0.9);ctx.stroke();
      ctx.font='bold '+Math.max(7,Math.round(SH(11)))+'px monospace';ctx.textAlign='center';
      ctx.fillStyle=ctx.strokeStyle;
      ctx.fillText(b.relay?'RELAY OFFLINE':b.signal?'SIGNAL TAKEN':'PG SIGNAL — TRAPPED',relx,gy-SH(200));
      ctx.textAlign='left';}
    /* transmit phone */
    var phx=SX(B5_PHONE_X);
    if(phx>x-60&&phx<x+w+60){
      ctx.fillStyle='rgba(70,255,122,.12)';ctx.fillRect(phx-SW(44),gy-SH(190),SW(88),SH(190));
      ctx.strokeStyle=b.antenna?'#ff5f6d':'#46ff7a';ctx.lineWidth=1;
      ctx.strokeRect(phx-SW(44),gy-SH(190),SW(88),SH(190));
      ctx.font='bold '+Math.max(7,Math.round(SH(11)))+'px monospace';ctx.textAlign='center';
      ctx.fillStyle=ctx.strokeStyle;
      ctx.fillText(b.antenna?'ANTENNA DRIFT':'PHONE — TRANSMIT',phx,gy-SH(202));ctx.textAlign='left';}
  }
  b.enf.forEach(function(e){var ex=SX(e.x*B5_WORLD);
    if(ex<x-50||ex>x+w+50)return;
    simEnf(ex,gy,rh,cv,t,e.down>0,b.phase==='fight',e.x<b.x);});
  var jumpLift=b.phase==='jump'?Math.sin(Math.min(1,b.jumpT)*Math.PI)*rh*0.55:0;
  var rx=SX(b.x*B5_WORLD);
  simRunner('m',b.phase==='fight'?'fight':b.blocked?'idle':'walk',rx,gy-jumpLift,rh,cv,t);
  if(b.signal){ctx.fillStyle='#46ff7a';ctx.beginPath();
    ctx.arc(rx+rh*0.22,gy-jumpLift-rh*0.72,Math.max(2.5,rh*0.045),0,7);ctx.fill();}
  var st=b5Status(state);
  simTag(q,rx,gy-jumpLift,rh,b.blocked?('BLOCKED — '+b.blocked.toUpperCase()):st.label,!!b.blocked);
  simChip(q,zoomed,'ROOF '+(b.roof+1)+'/5 · SIGNAL '+(b.signal?'CARRIED':'TRAPPED'),!!b.blocked);
  ctx.restore();}
function drawGrid(q,t,zoomed){
  var x=q[0],y=q[1],w=q[2],h=q[3],b=ensureB6(state);
  var gy=y+h*0.88,rh=h*0.30;
  function PX(fx){return x+w*fx;} function PY(fy){return y+h*fy;}
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  var cv=state.codeVision;
  if(cv){drawCodeVision(q,t,4);drawCodeScene(4,q,t);}
  else{
    var grd=ctx.createLinearGradient(0,y,0,y+h);
    grd.addColorStop(0,'#0a1410');grd.addColorStop(1,'#060d0a');
    ctx.fillStyle=grd;ctx.fillRect(x,y,w,h);
    /* isometric room diamond (Lock #4) + core */
    ctx.strokeStyle='rgba(70,255,122,.55)';ctx.lineWidth=Math.max(1,h*0.006);
    ctx.beginPath();ctx.moveTo(PX(0.5),PY(0.10));ctx.lineTo(PX(0.96),PY(0.52));
    ctx.lineTo(PX(0.5),PY(0.96));ctx.lineTo(PX(0.04),PY(0.52));ctx.closePath();ctx.stroke();
    for(var gi=1;gi<6;gi++){ctx.beginPath();
      ctx.moveTo(PX(0.5-gi*0.077),PY(0.10+gi*0.07));ctx.lineTo(PX(0.5+gi*0.077),PY(0.10+gi*0.07));
      ctx.moveTo(PX(0.04+gi*0.077),PY(0.52+gi*0.073));ctx.lineTo(PX(0.96-gi*0.077),PY(0.52+gi*0.073));
      ctx.stroke();}
    var coreR=h*(0.10+0.02*(b.grid/100));
    ctx.strokeStyle=b.grid>0?'#ff5f6d':'#46ff7a';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(PX(0.5),PY(0.46),coreR,0,7);ctx.stroke();
    ctx.font='bold '+Math.max(8,Math.round(h*0.045))+'px monospace';ctx.textAlign='center';
    ctx.fillStyle=ctx.strokeStyle;ctx.fillText('GRID '+b.grid+'%',PX(0.5),PY(0.46)+4);
    ctx.textAlign='left';
    /* doors north / far right / bottom right, padlocked */
    [[0.5,0.12],[0.93,0.40],[0.88,0.74]].forEach(function(d){
      ctx.strokeStyle='#ffb340';ctx.lineWidth=1.5;
      ctx.strokeRect(PX(d[0])-w*0.035,PY(d[1])-h*0.09,w*0.07,h*0.18);
      ctx.font=Math.max(9,Math.round(h*0.05))+'px monospace';ctx.textAlign='center';
      ctx.fillStyle='#ffb340';ctx.fillText('🔒',PX(d[0]),PY(d[1])+4);ctx.textAlign='left';});
    /* five stations in sequence */
    B6_STATIONS.forEach(function(st,si){
      var sx=PX(st.x),sy=PY(st.y),done=si<b.station,cur=si===b.station;
      ctx.fillStyle='#0d2226';ctx.fillRect(sx-w*0.05,sy-h*0.10,w*0.10,h*0.20);
      ctx.strokeStyle=done?'#46ff7a':cur&&(b.offline)?'#ff5f6d':cur?'#ffb340':'#37e0ff';
      ctx.lineWidth=cur?2.5:1.2;ctx.strokeRect(sx-w*0.05,sy-h*0.10,w*0.10,h*0.20);
      ctx.font='bold '+Math.max(7,Math.round(h*0.038))+'px monospace';ctx.textAlign='center';
      ctx.fillStyle=ctx.strokeStyle;
      ctx.fillText(done?'✓':''+(si+1),sx,sy+3);
      ctx.fillText(st.label,sx,sy-h*0.125);ctx.textAlign='left';
      if(cur&&b.phase==='hack'){
        ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(sx-w*0.05,sy+h*0.115,w*0.10,4);
        ctx.fillStyle='#37e0ff';ctx.fillRect(sx-w*0.05,sy+h*0.115,w*0.10*b.prog,4);}});
  }
  b.enf.forEach(function(e){
    simEnf(PX(e.x),PY(e.y)+rh*0.4,rh*0.92,cv,t,e.down>0,b.phase==='fight',e.x<b.x);});
  if(b.agent){var ax=PX(0.5),ay=PY(0.30)+rh*0.4;shadow(ax,ay,rh*0.3);
    if(!drawB7('agent-glitch',ax,ay,rh,false,1,cv?SIL_COLOR.agent:null))
      drawSilhouette(ax,ay,rh,'agent',false,t*6,1);}
  var rx=PX(b.x),ry=PY(b.y)+rh*0.4;
  simRunner('f',b.phase==='hack'?'hack':b.phase==='fight'?'fight':b.agent?'crouch':b.blocked?'idle':'walk',rx,ry,rh,cv,t);
  var st2=b6Status(state);
  simTag(q,rx,ry,rh,b.agent?'AGENT — UNBEATABLE':b.blocked?('BLOCKED — '+b.blocked.toUpperCase()):st2.label,!!b.blocked||b.agent);
  simChip(q,zoomed,'GRID '+b.grid+'%'+(b.enterT>0&&!b.enf.length?' · ENFORCERS '+Math.ceil(b.enterT)+'s':''),!!b.blocked||b.agent);
  ctx.restore();}
function drawModal(q,t,zoomed){
  var x=q[0],y=q[1],w=q[2],h=q[3],b=ensureModal(state);
  var gy=y+h*B1_GROUND,rh=h*B1_RUNNER_H;
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  var cv=state.codeVision;
  if(cv){drawCodeVision(q,t,5);drawCodeScene(5,q,t);}
  else{
    var grd=ctx.createLinearGradient(0,y,0,gy);
    grd.addColorStop(0,'#120a1e');grd.addColorStop(1,'#0a0814');
    ctx.fillStyle=grd;ctx.fillRect(x,y,w,gy-y);
    ctx.fillStyle='#141020';ctx.fillRect(x,gy,w,y+h-gy);
    /* simulation room: hexagon + Chair + orbiting test worlds */
    var cx=x+w*0.5,cy=y+h*0.44,R=h*0.30;
    ctx.strokeStyle='rgba(199,146,255,.7)';ctx.lineWidth=Math.max(1.2,h*0.007);
    ctx.beginPath();
    for(var k=0;k<6;k++){var a=Math.PI/3*k+Math.PI/6;
      var px=cx+Math.cos(a)*R*1.3,py=cy+Math.sin(a)*R;
      if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}
    ctx.closePath();ctx.stroke();
    ctx.beginPath();ctx.ellipse(cx,cy,R*1.5,R*0.42,-0.25,0,7);ctx.stroke();
    [0.16,0.84].forEach(function(fx,oi){
      ctx.strokeStyle=oi<b.stage?'#46ff7a':'rgba(199,146,255,.8)';
      ctx.beginPath();ctx.arc(x+w*fx,y+h*0.26,h*0.06,0,7);ctx.stroke();});
    /* five build stages as package checks */
    MD_STAGES.forEach(function(lb,si){
      var sx=x+w*(0.14+si*0.18),sy=gy-h*0.34,done=si<b.stage,cur=si===b.stage;
      ctx.fillStyle='#160f26';ctx.fillRect(sx-w*0.07,sy,w*0.14,h*0.20);
      ctx.strokeStyle=done?'#46ff7a':cur&&b.blocked?'#ff5f6d':cur?'#ffb340':'#c792ff';
      ctx.lineWidth=cur?2.5:1.2;ctx.strokeRect(sx-w*0.07,sy,w*0.14,h*0.20);
      ctx.font='bold '+Math.max(7,Math.round(h*0.036))+'px monospace';ctx.textAlign='center';
      ctx.fillStyle=ctx.strokeStyle;
      ctx.fillText(done?'✓':''+(si+1),sx,sy+h*0.07);
      lb.split(' ').forEach(function(word,wi){ctx.fillText(word,sx,sy+h*(0.12+wi*0.045));});
      ctx.textAlign='left';
      if(cur&&b.phase==='work'){
        ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(sx-w*0.07,sy+h*0.215,w*0.14,4);
        ctx.fillStyle='#c792ff';ctx.fillRect(sx-w*0.07,sy+h*0.215,w*0.14*b.prog,4);}});
    ctx.font='bold '+Math.max(8,Math.round(h*0.042))+'px monospace';ctx.textAlign='center';
    ctx.fillStyle='#c792ff';ctx.fillText('BUILD: '+b.idea,cx,y+h*0.12);ctx.textAlign='left';
  }
  var rx=x+w*(0.14+Math.min(4,b.stage)*0.18);
  simRunner('f',b.phase==='waitPhone'?'hack':b.blocked?'idle':'hack',rx,gy,rh,cv,t);
  var st3=modalStatus(state);
  simTag(q,rx,gy,rh,b.blocked?('BLOCKED — '+b.blocked.toUpperCase()):st3.label,!!b.blocked);
  simChip(q,zoomed,'STAGE '+Math.min(5,b.stage+1)+'/5 · SHIPPED '+b.shipped,!!b.blocked);
  ctx.restore();}

function drawHotelCodeScene(q,t,b,LV,TH,x,y,w,h,gy,rh,u,cam,SX,SW,SH,hash){
  ctx.save();
  var amber='rgba(255,179,64,.88)',teal='rgba(120,240,200,.82)',
      glass='rgba(90,190,230,.55)',dim='rgba(70,255,122,.42)';
  ctx.lineWidth=Math.max(1,SW(2));
  function line(a,b2,c,d,col){ctx.strokeStyle=col||dim;ctx.beginPath();
    ctx.moveTo(a,b2);ctx.lineTo(c,d);ctx.stroke();}
  function txt(str,px,py,col,size){ctx.font='bold '+Math.max(7,Math.round(size||SH(11)))+'px monospace';
    ctx.fillStyle=col||amber;ctx.fillText(str,px,py);}
  /* floor + lobby carpet runner */
  line(x,gy,x+w,gy,amber);line(x,gy+SH(18),x+w,gy+SH(18),dim);
  if(b.floor===1){ctx.fillStyle='rgba(180,40,60,.30)';
    ctx.fillRect(x,gy+SH(4),w,SH(12));}
  if(LV.theme.win==='lobby'||LV.theme.win==='skyline'){
    var step=LV.theme.win==='lobby'?460:380;
    for(var wx=80;wx<B3_WORLD;wx+=step){
      var px=SX(wx),pw=SW(300),pt=y+SH(42),pb=gy-SH(56);
      if(px+pw<x-10||px>x+w+10)continue;
      /* tall ARCHED rain window — the Hotel, not office glass */
      ctx.strokeStyle=amber;ctx.beginPath();
      ctx.moveTo(px,pb);ctx.lineTo(px,pt+pw/2);
      ctx.arc(px+pw/2,pt+pw/2,pw/2,Math.PI,0);
      ctx.lineTo(px+pw,pb);ctx.stroke();
      ctx.strokeStyle=glass;
      ctx.beginPath();ctx.moveTo(px+SW(14),pb);ctx.lineTo(px+SW(14),pt+pw/2);
      ctx.arc(px+pw/2,pt+pw/2,pw/2-SW(14),Math.PI,0);
      ctx.lineTo(px+pw-SW(14),pb);ctx.stroke();
      line(px+pw/2,pt+SH(8),px+pw/2,pb,glass);
      line(px,pt+SH(150),px+pw,pt+SH(150),glass);
      /* rain streaks running down the glass */
      ctx.strokeStyle='rgba(150,220,255,.50)';ctx.lineWidth=1;
      for(var rn=0;rn<16;rn++){var rx=px+SW(18)+hash(wx+rn*7.3)*(pw-SW(36));
        var ry=pt+SH(30)+((hash(wx*3+rn*11)*SH(190)+t*SH(46))%SH(210));
        ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-SW(3),ry+SH(26));ctx.stroke();}
      ctx.lineWidth=Math.max(1,SW(2));
      /* warm sconce on the pier between arches */
      var scx=px+pw+SW(58);
      if(scx>x&&scx<x+w){ctx.fillStyle=amber;
        ctx.beginPath();ctx.arc(scx,y+SH(168),Math.max(2,SW(6)),0,7);ctx.fill();
        line(scx,y+SH(150),scx,y+SH(162),amber);
        ctx.strokeStyle='rgba(255,179,64,.35)';
        ctx.beginPath();ctx.arc(scx,y+SH(168),Math.max(4,SW(20)),0,7);ctx.stroke();}
    }
    /* piers/columns between arches */
    for(var colx=40;colx<B3_WORLD;colx+=step){
      var csx=SX(colx);if(csx<x-SW(40)||csx>x+w)continue;
      line(csx,y,csx,gy,amber);line(csx+SW(30),y,csx+SW(30),gy,amber);}
  }else if(LV.theme.win==='doors'){
    for(var dx2=200;dx2<B3_WORLD;dx2+=340){
      var dpx=SX(dx2),dw2=SW(92),dh2=SH(210);
      if(dpx+dw2<x||dpx-dw2>x+w)continue;
      ctx.strokeStyle=amber;ctx.strokeRect(dpx-dw2/2,gy-dh2,dw2,dh2);
      ctx.strokeRect(dpx-dw2/2+SW(8),gy-dh2+SH(10),dw2-SW(16),dh2-SH(10));
      ctx.fillStyle=amber;ctx.beginPath();
      ctx.arc(dpx+dw2/2-SW(14),gy-dh2*0.45,Math.max(1.5,SW(4)),0,7);ctx.fill();
      txt(String(200+Math.floor(dx2/340)),dpx-SW(16),gy-dh2+SH(28),amber,SH(12));
      var sc2=dpx+SW(112);
      if(sc2>x&&sc2<x+w){ctx.fillStyle=amber;ctx.beginPath();
        ctx.arc(sc2,y+SH(168),Math.max(2,SW(6)),0,7);ctx.fill();}}
    ctx.fillStyle='rgba(180,40,60,.25)';ctx.fillRect(x,gy+SH(4),w,SH(12));
  }else{ /* roof */
    ctx.strokeStyle='rgba(143,208,255,.65)';
    [700,1900,3100].forEach(function(ax2){var apx=SX(ax2);
      if(apx<x-70||apx>x+w+70)return;
      line(apx,gy,apx,gy-SH(250),'rgba(143,208,255,.8)');
      line(apx-SW(38),gy-SH(198),apx+SW(38),gy-SH(198),'rgba(143,208,255,.8)');
      line(apx-SW(27),gy-SH(156),apx+SW(27),gy-SH(156),'rgba(143,208,255,.8)');
      ctx.fillStyle=(Math.floor(t*1.4)%2)?'#ff5f6d':'rgba(255,95,109,.35)';
      ctx.beginPath();ctx.arc(apx,gy-SH(256),Math.max(2,SW(6)),0,7);ctx.fill();});
    var wtx=SX(1300);
    if(wtx>x-100&&wtx<x+w+100){ctx.strokeStyle='rgba(143,208,255,.8)';
      ctx.strokeRect(wtx-SW(56),gy-SH(238),SW(112),SH(92));
      line(wtx-SW(44),gy-SH(146),wtx-SW(32),gy,'rgba(143,208,255,.8)');
      line(wtx+SW(44),gy-SH(146),wtx+SW(32),gy,'rgba(143,208,255,.8)');}
    ctx.strokeStyle='rgba(150,220,255,.45)';ctx.lineWidth=1;
    for(var rr=0;rr<22;rr++){var rrx=x+hash(rr*13.7)*w,
      rry=y+((hash(rr*7.1)*h+t*SH(90))%h);
      ctx.beginPath();ctx.moveTo(rrx,rry);ctx.lineTo(rrx-SW(4),rry+SH(30));ctx.stroke();}
    ctx.lineWidth=Math.max(1,SW(2));
  }
  if(b.floor===1){
    /* teal chandeliers over the lobby */
    [700,1500,2300,3100].forEach(function(cx3){var px3=SX(cx3);
      if(px3<x-50||px3>x+w+50)return;
      line(px3,y,px3,y+SH(48),teal);
      ctx.strokeStyle=teal;ctx.beginPath();
      ctx.arc(px3,y+SH(66),Math.max(3,SW(42)),0,Math.PI);ctx.stroke();
      ctx.beginPath();ctx.arc(px3,y+SH(66),Math.max(2,SW(24)),0,Math.PI);ctx.stroke();
      ctx.fillStyle=teal;
      [-34,-17,0,17,34].forEach(function(o){ctx.beginPath();
        ctx.arc(px3+SW(o),y+SH(66-Math.abs(o)*0.42),Math.max(1.5,SW(4.5)),0,7);ctx.fill();});});
    /* the LONG lobby counter + rotary phones on it */
    ctx.strokeStyle=amber;ctx.strokeRect(x,gy-SH(52),w,SH(52));
    line(x,gy-SH(58),x+w,gy-SH(58),amber);
    for(var cp=0;cp<10;cp++){var cpx=x+cp*w/9;
      line(cpx,gy-SH(52),cpx,gy,'rgba(255,179,64,.45)');}
    for(var ph2=420;ph2<B3_WORLD;ph2+=460){var ppx=SX(ph2);
      if(ppx<x-40||ppx>x+w+40)continue;
      ctx.strokeStyle=teal;
      ctx.beginPath();ctx.moveTo(ppx-SW(24),gy-SH(58));
      ctx.lineTo(ppx-SW(15),gy-SH(76));ctx.lineTo(ppx+SW(15),gy-SH(76));
      ctx.lineTo(ppx+SW(24),gy-SH(58));ctx.closePath();ctx.stroke();
      ctx.beginPath();ctx.arc(ppx,gy-SH(66),Math.max(2,SW(7)),0,7);ctx.stroke();
      ctx.beginPath();ctx.arc(ppx,gy-SH(80),SW(20),Math.PI*1.08,Math.PI*1.92);ctx.stroke();}
    /* opening objective + Operator warning, like the real board */
    ctx.fillStyle='rgba(1,10,6,.88)';
    ctx.fillRect(x+8,y+SH(18),Math.min(w-16,SW(470)),SH(46));
    txt('\u25ce MAINTENANCE DOOR \u25b6',x+14,y+SH(37),amber,SH(12));
    txt('OPERATOR: two of them in this hotel. Move.',x+14,y+SH(56),'#37e0ff',SH(11));
  }
  /* GUEST over the actual wandering guests (floors 1-3) */
  if(b.floor<4)[0.40,0.60].forEach(function(base,k){
    var gx2=x+((base*B3_WORLD+Math.sin(t*0.4+b.floor*2+k*2.4)*150)-cam)/B1_VW*w;
    if(gx2>x+SW(20)&&gx2<x+w-SW(20))
      txt('GUEST',gx2-SW(24),gy-rh*1.10,'rgba(220,255,232,.92)',SH(11));});
  /* real grates / terminals / cameras / drones */
  LV.grates.forEach(function(gx){var gpx=SX(gx);
    if(gpx<x-60||gpx>x+w+60)return;
    ctx.strokeStyle=teal;ctx.strokeRect(gpx-SW(38),gy-SH(3),SW(76),SH(11));
    for(var gb=0;gb<6;gb++)line(gpx-SW(32)+gb*SW(13),gy-SH(3),
      gpx-SW(32)+gb*SW(13),gy+SH(8),teal);});
  LV.terms.forEach(function(tx2){var px2=SX(tx2);
    if(px2<x-50||px2>x+w+50)return;
    line(px2,gy,px2,gy-SH(44),dim);
    ctx.strokeStyle=TH.accent;ctx.strokeRect(px2-SW(19),gy-SH(82),SW(38),SH(38));
    line(px2-SW(13),gy-SH(72),px2+SW(13),gy-SH(72),TH.accent);
    line(px2-SW(13),gy-SH(63),px2+SW(5),gy-SH(63),TH.accent);});
  LV.cams.forEach(function(cx2,ci){
    var cpx=SX(cx2+Math.sin(t*0.7+ci*2.1)*70);
    if(cpx<x-100||cpx>x+w+100)return;
    ctx.strokeStyle=b.detector?'rgba(255,95,109,.85)':'rgba(255,120,90,.55)';
    ctx.beginPath();ctx.moveTo(cpx,y+SH(32));
    ctx.lineTo(cpx-SW(76),gy);ctx.lineTo(cpx+SW(76),gy);ctx.closePath();ctx.stroke();
    ctx.strokeRect(cpx-SW(12),y+SH(4),SW(24),SH(28));
    ctx.fillStyle=(Math.floor(t*2+ci)%2)?'#ff5f6d':'rgba(255,95,109,.4)';
    ctx.beginPath();ctx.arc(cpx,y+SH(25),Math.max(2,SW(4)),0,7);ctx.fill();});
  LV.drones.forEach(function(dx3,di){
    var dpx=SX(dx3+Math.sin(t*0.45+di*2.4)*240),dpy=y+SH(82)+Math.sin(t*2+di)*SH(6);
    if(dpx<x-100||dpx>x+w+100)return;
    ctx.strokeStyle=b.detector?'rgba(255,95,109,.85)':'rgba(255,120,90,.55)';
    ctx.beginPath();ctx.moveTo(dpx,dpy+SH(10));
    ctx.lineTo(dpx-SW(76),gy);ctx.lineTo(dpx+SW(76),gy);ctx.closePath();ctx.stroke();
    ctx.strokeRect(dpx-SW(28),dpy-SH(10),SW(56),SH(20));
    line(dpx-SW(48),dpy-SH(16),dpx-SW(15),dpy-SH(16),'rgba(143,208,255,.8)');
    line(dpx+SW(15),dpy-SH(16),dpx+SW(48),dpy-SH(16),'rgba(143,208,255,.8)');});
  /* maintenance door + end phone at their real x */
  var mdx=SX(LV.doorX),mdw=SW(96),mdh=SH(212);
  if(mdx+mdw>x&&mdx-mdw<x+w){
    ctx.strokeStyle=b.doors[b.floor-1]?'#ff5f6d':b.patched[b.floor-1]?'#46ff7a':amber;
    ctx.strokeRect(mdx-mdw/2,gy-mdh,mdw,mdh);
    ctx.strokeRect(mdx-mdw/2+SW(8),gy-mdh+SH(9),mdw-SW(16),mdh-SH(9));
    for(var pl=0;pl<LV.need;pl++){
      ctx.fillStyle=pl<b.patchIdx||b.patched[b.floor-1]?'#46ff7a':'rgba(255,179,64,.55)';
      ctx.beginPath();
      ctx.arc(mdx-mdw/2+SW(17)+(pl%5)*SW(16),gy-mdh+SH(28)+Math.floor(pl/5)*SH(19),
        Math.max(2,SW(5)),0,7);ctx.fill();}
    ctx.textAlign='center';
    txt('MAINTENANCE',mdx,gy-mdh-SH(9),amber,SH(11));ctx.textAlign='left';}
  var phx=SX(LV.phoneX),phw=SW(80),phh=SH(148);
  if(phx+phw>x&&phx-phw<x+w){
    ctx.strokeStyle=b.patched[b.floor-1]?'#46ff7a':amber;
    ctx.strokeRect(phx-phw/2,gy-phh,phw,phh);
    ctx.textAlign='center';
    txt('\u260e',phx,gy-phh*0.42,b.patched[b.floor-1]?'#46ff7a':amber,SH(28));
    txt(b.floor===4&&b.patched[3]?'\u260e ESCAPE':
      b.patched[b.floor-1]?'\u260e EXIT':'\u260e SILENT',
      phx,gy-phh-SH(9),amber,SH(10));ctx.textAlign='left';}
  txt('B3 \u00b7 '+LV.short,x+10,y+SH(16),amber,SH(11));
  ctx.restore();
}
function drawHotel(q,t,zoomed){
  var x=q[0],y=q[1],w=q[2],h=q[3],b=ensureB3(state);
  var LV=B3_FLOORS[b.floor-1],TH=LV.theme;
  var gy=y+h*B1_GROUND,rh=h*B1_RUNNER_H;
  var u=h*(1/420),flY=y+356*u,cam=b3CamX(b,LV);
  function SX(wx){return x+(wx-cam)/B1_VW*w;}
  function SW(ww){return ww/B1_VW*w;}
  function SH(hh){return hh*u;}
  function hash(n){var v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v);}
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  var cv=state.codeVision;
  if(cv){drawCodeVision(q,t,1);drawHotelCodeScene(q,t,b,LV,TH,x,y,w,h,gy,rh,u,cam,SX,SW,SH,hash);}
  else{
    var grd=ctx.createLinearGradient(0,y,0,gy);
    grd.addColorStop(0,TH.wall);grd.addColorStop(.72,TH.wall2);grd.addColorStop(1,TH.wall);
    ctx.fillStyle=grd;ctx.fillRect(x,y,w,gy-y);
    ctx.fillStyle=TH.floor;ctx.fillRect(x,flY,w,y+h-flY);
    if(b.floor===1){ctx.fillStyle='rgba(180,40,60,.55)';ctx.fillRect(x,flY,w,Math.max(2,SH(10)));}
    ctx.fillStyle='rgba(255,210,130,.35)';ctx.fillRect(x,gy,w,2);
    if(LV.theme.win==='lobby'||LV.theme.win==='skyline'){
      var step=LV.theme.win==='lobby'?460:380;
      for(var wx=80;wx<B3_WORLD;wx+=step){
        var px=SX(wx),pw=SW(300),pt=y+SH(42),pb=gy-SH(56);
        if(px+pw<x-10||px>x+w+10)continue;
        /* tall ARCHED rain window, warm pier sconce — Hotel lobby,
           not Board 1 office glass with a code skyline */
        ctx.save();ctx.beginPath();
        ctx.moveTo(px,pb);ctx.lineTo(px,pt+pw/2);
        ctx.arc(px+pw/2,pt+pw/2,pw/2,Math.PI,0);
        ctx.lineTo(px+pw,pb);ctx.closePath();ctx.clip();
        var wg=ctx.createLinearGradient(0,pt,0,pb);
        wg.addColorStop(0,'#0a1c26');wg.addColorStop(.65,'#0d2a30');
        wg.addColorStop(1,'#07141c');
        ctx.fillStyle=wg;ctx.fillRect(px,pt,pw,pb-pt);
        if(LV.theme.win==='skyline'){ /* penthouse city, faint */
          for(var bk=0;bk<6;bk++){var bw2=pw/6,
            bh2=(pb-pt)*(0.22+0.38*hash(wx*0.37+bk*3.1));
            ctx.fillStyle='rgba(20,16,38,.85)';
            ctx.fillRect(px+bk*bw2,pb-bh2,bw2-1,bh2);
            ctx.fillStyle='rgba(255,210,130,.55)';
            for(var wy2=0;wy2<4;wy2++)if(hash(wx+bk*17+wy2*7)>0.5)
              ctx.fillRect(px+bk*bw2+4,pb-bh2+5+wy2*bh2*0.2,2,2);}}
        ctx.strokeStyle='rgba(165,225,255,.55)';ctx.lineWidth=1;
        for(var rn2=0;rn2<22;rn2++){
          var rx2=px+SW(14)+hash(wx+rn2*7.3)*(pw-SW(28));
          var ry2=pt+SH(24)+((hash(wx*3+rn2*11)*SH(210)+t*SH(52))%SH(230));
          ctx.beginPath();ctx.moveTo(rx2,ry2);
          ctx.lineTo(rx2-SW(3),ry2+SH(30));ctx.stroke();}
        ctx.restore();
        ctx.strokeStyle=TH.accent;ctx.globalAlpha=.75;
        ctx.lineWidth=Math.max(1,SW(3));ctx.beginPath();
        ctx.moveTo(px,pb);ctx.lineTo(px,pt+pw/2);
        ctx.arc(px+pw/2,pt+pw/2,pw/2,Math.PI,0);
        ctx.lineTo(px+pw,pb);ctx.stroke();ctx.globalAlpha=1;
        ctx.strokeStyle='rgba(255,207,138,.55)';ctx.lineWidth=1;
        ctx.beginPath();ctx.moveTo(px+pw/2,pt+SH(6));
        ctx.lineTo(px+pw/2,pb);ctx.stroke();
        ctx.beginPath();ctx.moveTo(px,pt+SH(150));
        ctx.lineTo(px+pw,pt+SH(150));ctx.stroke();
        var scx=px+pw+SW(58);
        if(scx>x&&scx<x+w){
          var sg=ctx.createRadialGradient(scx,y+SH(168),1,scx,y+SH(168),SW(44));
          sg.addColorStop(0,'rgba(255,196,110,.75)');
          sg.addColorStop(1,'rgba(255,196,110,0)');
          ctx.fillStyle=sg;ctx.beginPath();
          ctx.arc(scx,y+SH(168),SW(44),0,7);ctx.fill();
          ctx.fillStyle='#ffcf8a';ctx.beginPath();
          ctx.arc(scx,y+SH(168),Math.max(2,SW(6)),0,7);ctx.fill();
          ctx.strokeStyle='rgba(255,207,138,.8)';
          ctx.beginPath();ctx.moveTo(scx,y+SH(148));
          ctx.lineTo(scx,y+SH(160));ctx.stroke();}}
      if(LV.theme.win==='lobby')for(var colx=40;colx<B3_WORLD;colx+=460){
        var csx=SX(colx),cw2=SW(30);if(csx+cw2<x||csx>x+w)continue;
        ctx.fillStyle='#243528';ctx.fillRect(csx,y,cw2,flY-y);
        ctx.fillStyle='rgba(255,179,64,.35)';
        ctx.fillRect(csx,y,Math.max(1,SW(3)),flY-y);
        ctx.fillRect(csx+cw2-Math.max(1,SW(3)),y,Math.max(1,SW(3)),flY-y);}
    }else if(LV.theme.win==='doors'){ /* guest floors: room doors dressing */
      for(var dx2=200;dx2<B3_WORLD;dx2+=340){
        var dpx=SX(dx2),dw2=SW(86),dh2=SH(196);
        if(dpx+dw2<x||dpx-dw2>x+w)continue;
        ctx.fillStyle='#1c1409';ctx.fillRect(dpx-dw2/2,gy-dh2,dw2,dh2);
        ctx.strokeStyle='rgba(255,179,64,.45)';ctx.lineWidth=1;
        ctx.strokeRect(dpx-dw2/2+SW(6),gy-dh2+SH(8),dw2-SW(12),dh2-SH(8));
        ctx.fillStyle='#ffcf8a';ctx.beginPath();
        ctx.arc(dpx+dw2/2-SW(13),gy-dh2*0.45,Math.max(1.5,SW(3.5)),0,7);ctx.fill();
        ctx.fillStyle='rgba(255,207,138,.8)';
        ctx.font='bold '+Math.max(7,Math.round(SH(11)))+'px monospace';
        ctx.textAlign='center';
        ctx.fillText(String(200+Math.floor(dx2/340)),dpx,gy-dh2+SH(24));
        ctx.textAlign='left';}
    }else{ /* roof: night sky, antenna, water tower */
      ctx.fillStyle='rgba(190,220,255,.8)';
      for(var st2=0;st2<40;st2++){var stx=x+hash(st2*3.7)*w,sty=y+hash(st2*9.1)*h*0.4;
        ctx.fillRect(stx,sty,1.6,1.6);}
      [700,1900,3100].forEach(function(ax2){
        var apx=SX(ax2);if(apx<x-60||apx>x+w+60)return;
        ctx.strokeStyle='#3a4a5a';ctx.lineWidth=Math.max(1,SW(3));
        ctx.beginPath();ctx.moveTo(apx,gy);ctx.lineTo(apx,gy-SH(240));ctx.stroke();
        ctx.beginPath();ctx.moveTo(apx-SW(36),gy-SH(190));ctx.lineTo(apx+SW(36),gy-SH(190));
        ctx.moveTo(apx-SW(26),gy-SH(150));ctx.lineTo(apx+SW(26),gy-SH(150));ctx.stroke();
        ctx.fillStyle=(Math.floor(t*1.4)%2)?'#ff3b30':'#7a1d16';
        ctx.beginPath();ctx.arc(apx,gy-SH(246),Math.max(2,SW(5)),0,7);ctx.fill();});
      var wtx=SX(1300);
      if(wtx>x-90&&wtx<x+w+90){ctx.fillStyle='#1a2632';
        ctx.fillRect(wtx-SW(52),gy-SH(230),SW(104),SH(86));
        ctx.strokeStyle='#3a4a5a';ctx.strokeRect(wtx-SW(52),gy-SH(230),SW(104),SH(86));
        ctx.beginPath();ctx.moveTo(wtx-SW(40),gy-SH(144));ctx.lineTo(wtx-SW(30),gy);
        ctx.moveTo(wtx+SW(40),gy-SH(144));ctx.lineTo(wtx+SW(30),gy);ctx.stroke();}
    }
    if(b.floor===1){ /* real Board 3 opening: lobby counter phones,
       chandeliers, GUEST labels, objective + Operator warning */
      ctx.strokeStyle='rgba(120,240,200,.75)';
      [700,1500,2300,3100].forEach(function(cx3){var px3=SX(cx3);
        if(px3<x-40||px3>x+w+40)return;
        ctx.beginPath();ctx.moveTo(px3,y);ctx.lineTo(px3,y+SH(54));ctx.stroke();
        ctx.beginPath();ctx.arc(px3,y+SH(72),Math.max(3,SW(34)),0,Math.PI);ctx.stroke();
        ctx.fillStyle='rgba(140,255,220,.9)';
        [-24,0,24].forEach(function(o){ctx.beginPath();
          ctx.arc(px3+SW(o),y+SH(72-Math.abs(o)*0.35),Math.max(1.5,SW(4)),0,7);ctx.fill();});});
      ctx.fillStyle='#17251a';ctx.fillRect(x,gy-SH(52),w,SH(52));
      ctx.strokeStyle='rgba(255,179,64,.5)';ctx.strokeRect(x,gy-SH(52),w,SH(52));
      for(var ph2=420;ph2<B3_WORLD;ph2+=460){var ppx=SX(ph2);
        if(ppx<x-30||ppx>x+w+30)continue;ctx.fillStyle='#0a0f0c';
        ctx.beginPath();ctx.moveTo(ppx-SW(24),gy-SH(58));
        ctx.lineTo(ppx-SW(15),gy-SH(76));ctx.lineTo(ppx+SW(15),gy-SH(76));
        ctx.lineTo(ppx+SW(24),gy-SH(58));ctx.closePath();ctx.fill();
        ctx.strokeStyle='rgba(190,255,210,.65)';ctx.stroke();
        ctx.beginPath();ctx.arc(ppx,gy-SH(66),Math.max(2,SW(7)),0,7);ctx.stroke();
        ctx.beginPath();ctx.arc(ppx,gy-SH(80),SW(20),Math.PI*1.08,Math.PI*1.92);ctx.stroke();}
      ctx.font='bold '+Math.max(7,Math.round(SH(10)))+'px monospace';
      ctx.fillStyle='rgba(190,255,210,.85)';
      [0.40,0.60].forEach(function(base){var gx2=x+((base*B3_WORLD)-cam)/B1_VW*w;
        if(gx2>x&&gx2<x+w)ctx.fillText('GUEST',gx2-SW(22),gy-rh*1.08);});
      ctx.fillStyle='rgba(1,10,6,.88)';ctx.fillRect(x+8,y+34*u,Math.min(w-16,SW(430)),SH(44));
      ctx.fillStyle='#ffb340';ctx.fillText('◎ MAINTENANCE DOOR ▶',x+14,y+52*u);
      ctx.fillStyle='#37e0ff';
      ctx.fillText('OPERATOR: two of them in this hotel. Move.',x+14,y+70*u);}
    /* floor label on clear wall */
    ctx.font='bold '+Math.max(8,Math.round(SH(11)))+'px monospace';
    var flab=LV.name,flw=ctx.measureText(flab).width+10;
    ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(x+8,y+150*u,flw,Math.max(10,SH(16)));
    ctx.fillStyle=TH.accent;ctx.fillRect(x+8,y+150*u,2,Math.max(10,SH(16)));
    ctx.fillStyle='rgba(255,240,214,.92)';ctx.fillText(flab,x+13,y+150*u+Math.max(9,SH(12)));
    /* grate hides in the floor (unmarked in the real board) */
    LV.grates.forEach(function(gx){
      var gpx=SX(gx);if(gpx<x-50||gpx>x+w+50)return;
      ctx.fillStyle='#0a0f0c';ctx.fillRect(gpx-SW(34),gy-SH(4),SW(68),SH(10));
      ctx.strokeStyle='rgba(160,200,170,.5)';ctx.lineWidth=1;
      for(var gb=0;gb<5;gb++){ctx.beginPath();
        ctx.moveTo(gpx-SW(28)+gb*SW(14),gy-SH(4));
        ctx.lineTo(gpx-SW(28)+gb*SW(14),gy+SH(6));ctx.stroke();}});
    /* terminals: Trace relief in the real board, dressing here */
    LV.terms.forEach(function(tx2){
      var px2=SX(tx2);if(px2<x-40||px2>x+w+40)return;
      ctx.fillStyle='#2c352e';ctx.fillRect(px2-SW(3),gy-SH(42),SW(6),SH(42));
      ctx.fillStyle='#0d1710';ctx.fillRect(px2-SW(17),gy-SH(78),SW(34),SH(36));
      ctx.strokeStyle=TH.accent;ctx.lineWidth=1;
      ctx.strokeRect(px2-SW(17),gy-SH(78),SW(34),SH(36));
      ctx.fillStyle=TH.accent;
      ctx.fillRect(px2-SW(12),gy-SH(72),SW(24),2);
      ctx.fillRect(px2-SW(12),gy-SH(65),SW(16),2);
      ctx.fillRect(px2-SW(12),gy-SH(58),SW(20),2);});
    /* ceiling cameras + cones (floors 1-3) */
    LV.cams.forEach(function(cx2,ci){
      var cpx=SX(cx2+Math.sin(t*0.7+ci*2.1)*70);
      if(cpx<x-90||cpx>x+w+90)return;
      var hot=b.detector;
      ctx.fillStyle=hot?'rgba(255,59,48,.16)':'rgba(255,80,50,.07)';
      ctx.beginPath();ctx.moveTo(cpx,y+SH(30));
      ctx.lineTo(cpx-SW(72),gy);ctx.lineTo(cpx+SW(72),gy);ctx.closePath();ctx.fill();
      ctx.fillStyle='#22282a';ctx.fillRect(cpx-SW(11),y+SH(4),SW(22),SH(26));
      ctx.fillStyle=(Math.floor(t*2+ci)%2)?'#ff3b30':'#7a1d16';
      ctx.beginPath();ctx.arc(cpx,y+SH(24),Math.max(2,SW(4)),0,7);ctx.fill();});
    /* roof drones: patrol hover + sensor cone (no cameras up here) */
    LV.drones.forEach(function(dx3,di){
      var dpx=SX(dx3+Math.sin(t*0.45+di*2.4)*240),dpy=y+SH(80)+Math.sin(t*2+di)*SH(6);
      if(dpx<x-90||dpx>x+w+90)return;
      var hot=b.detector;
      ctx.fillStyle=hot?'rgba(255,59,48,.18)':'rgba(255,80,50,.08)';
      ctx.beginPath();ctx.moveTo(dpx,dpy+SH(10));
      ctx.lineTo(dpx-SW(72),gy);ctx.lineTo(dpx+SW(72),gy);ctx.closePath();ctx.fill();
      ctx.fillStyle='#232a2e';ctx.fillRect(dpx-SW(26),dpy-SH(9),SW(52),SH(18));
      ctx.strokeStyle='#4a5a66';ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(dpx-SW(44),dpy-SH(14));ctx.lineTo(dpx-SW(14),dpy-SH(14));
      ctx.moveTo(dpx+SW(14),dpy-SH(14));ctx.lineTo(dpx+SW(44),dpy-SH(14));ctx.stroke();
      ctx.fillStyle=(Math.floor(t*2+di)%2)?'#ff3b30':'#7a1d16';
      ctx.beginPath();ctx.arc(dpx,dpy+SH(4),Math.max(2,SW(5)),0,7);ctx.fill();});
    /* maintenance door: the switchboard objective */
    var mdx=SX(LV.doorX),mdw=SW(92),mdh=SH(206);
    if(mdx+mdw>x&&mdx-mdw<x+w){
      ctx.fillStyle='#191410';ctx.fillRect(mdx-mdw/2,gy-mdh,mdw,mdh);
      ctx.strokeStyle=b.doors[b.floor-1]?'#ff5f6d':
        b.patched[b.floor-1]?'#46ff7a':'#ffb340';
      ctx.lineWidth=Math.max(1,SW(2));ctx.strokeRect(mdx-mdw/2,gy-mdh,mdw,mdh);
      ctx.strokeStyle='rgba(0,0,0,.65)';ctx.lineWidth=1;
      ctx.strokeRect(mdx-mdw/2+SW(7),gy-mdh+SH(8),mdw-SW(14),mdh-SH(8));
      /* patch panel lights inside the door frame */
      for(var pl=0;pl<LV.need;pl++){
        ctx.fillStyle=pl<b.patchIdx||b.patched[b.floor-1]?'#46ff7a':
          pl===b.patchIdx&&b.phase==='patch'?(Math.floor(t*3)%2?'#ffb340':'#7a5a16'):'#3a2c14';
        ctx.beginPath();
        ctx.arc(mdx-mdw/2+SW(16)+(pl%5)*SW(15),gy-mdh+SH(26)+Math.floor(pl/5)*SH(18),
          Math.max(2,SW(4.5)),0,7);ctx.fill();}
      ctx.fillStyle=b.patched[b.floor-1]?'#46ff7a':'#ffb340';
      ctx.font='bold '+Math.max(7,Math.round(SH(10)))+'px monospace';
      ctx.textAlign='center';
      ctx.fillText('MAINTENANCE',mdx,gy-mdh-SH(8));ctx.textAlign='left';}
    /* end phone booth */
    var phx=SX(LV.phoneX),phw=SW(76),phh=SH(142);
    if(phx+phw>x&&phx-phw<x+w){
      var rings=b.floor===4&&b.patched[3];
      ctx.fillStyle='#10160f';ctx.fillRect(phx-phw/2,gy-phh,phw,phh);
      ctx.fillStyle='rgba(120,220,170,.22)';ctx.fillRect(phx-phw/2+3,gy-phh+3,phw-6,phh-6);
      ctx.strokeStyle=b.patched[b.floor-1]?'#46ff7a':'#ffb340';
      ctx.lineWidth=Math.max(1,SW(2));ctx.strokeRect(phx-phw/2,gy-phh,phw,phh);
      ctx.fillStyle=b.patched[b.floor-1]?'#46ff7a':'#ffb340';
      ctx.font='bold '+Math.max(10,Math.round(SH(26)))+'px monospace';
      ctx.textAlign='center';ctx.fillText('\u260e',phx,gy-phh*0.42);
      ctx.font='bold '+Math.max(7,Math.round(SH(9)))+'px monospace';
      ctx.fillText(rings?'\u260e ESCAPE':b.patched[b.floor-1]?'\u260e EXIT':'\u260e SILENT',
        phx,gy-phh-SH(7));ctx.textAlign='left';}
  }
  /* fault tags (readable in CODE VIEW too, like Screen 1) */
  ctx.font='bold '+Math.max(8,Math.round(h*0.042))+'px monospace';
  ctx.textAlign='center';
  if(b.cable.down){
    /* v407 fit: clamp by the MEASURED half-width, not a fixed 40px
       guess — the tag font scales with the tile. */
    var ctw=ctx.measureText('PATCH CABLES DOWN').width/2+4;
    var ctx2=Math.max(x+ctw,Math.min(x+w-ctw,x+(LV.doorX-cam)/B1_VW*w));
    ctx.fillStyle='#ff5f6d';ctx.fillText('PATCH CABLES DOWN',ctx2,gy-rh*1.52);}
  if(b.doors[b.floor-1]){
    var dtw=ctx.measureText('DOOR JAMMED').width/2+4;
    var dtx=Math.max(x+dtw,Math.min(x+w-dtw,x+(LV.doorX-cam)/B1_VW*w));
    ctx.fillStyle='#ff5f6d';ctx.fillText('DOOR JAMMED',dtx,gy-rh*1.18);}
  if(b.detector){
    var etx=Math.max(x+40,Math.min(x+w-40,x+(b.x*B3_WORLD-cam)/B1_VW*w));
    ctx.fillStyle='#ff5f6d';
    ctx.fillText(b3DetectorWord(b.floor)+' LOCKED',etx,gy-rh*1.42);}
  ctx.textAlign='left';
  /* hotel people wandering this floor (enforcers only on the roof) */
  [0.40,0.60].forEach(function(base,k){
    var nx=x+((base*B3_WORLD+Math.sin(t*0.4+b.floor*2+k*2.4)*150)-cam)/B1_VW*w;
    shadow(nx,gy,rh*0.28);
    var guest=b.floor===4?(k?'enf-idle':'enf-walk'):(k?'npc-hotel-f':'npc-hotel-m');
    if(cv){if(!drawB7(guest,nx,gy,rh*0.95,Math.cos(t*0.4+b.floor)<0,0.9,
        b.floor===4?SIL_COLOR.agent:SIL_COLOR.npc))
      drawSilhouette(nx,gy,rh*0.95,b.floor===4?'agent':'npc',
        Math.cos(t*0.4+b.floor)<0,t*5+b.floor+k,0.9);}
    else if(!drawB7(guest,nx,gy,rh*0.95,Math.cos(t*0.4+b.floor)<0,0.9)&&
      !drawArt((k?'npcF':'npcM')+(Math.floor(t*3+b.floor+k)%4),nx,gy,rh*0.95,
      Math.cos(t*0.4+b.floor)<0,0.9))
      drawSilhouette(nx,gy,rh*0.95,'npc',Math.cos(t*0.4+b.floor)<0,t*5+b.floor+k,0.9);});
  /* two Agents hunt on her floor */
  b.agentX.forEach(function(axf){
    var ax=x+(axf*B3_WORLD-cam)/B1_VW*w;shadow(ax,gy,rh*0.30);
    if(cv){if(!drawB7('agent-walk'+(Math.floor(t*7)%2),ax,gy,rh*1.03,axf>b.x,1,SIL_COLOR.agent))
      drawSilhouette(ax,gy,rh*1.03,'agent',axf>b.x,t*6,1);}
    else if(!drawB7('agent-walk'+(Math.floor(t*7)%2),ax,gy,rh*1.03,axf>b.x,1)){
      var asp=g.XtrixAgentSprites&&sprite(g.XtrixAgentSprites.chase);
      if(!drawSprite(asp,ax,gy,rh*1.03,axf>b.x,1,244))
        drawSilhouette(ax,gy,rh*1.03,'agent',axf>b.x,t*6,1);}});
  /* the automated Runner (female Runner, Lock #5 existing pair) */
  var rx=x+(b.x*B3_WORLD-cam)/B1_VW*w;
  shadow(rx,gy,rh*0.30);
  var pose=b.hiding?'crouch':b.phase==='patch'?'hack':b.blocked?'idle':'walk';
  if(cv){if(!drawB7Runner('f',pose,rx,gy,rh,false,t,1,SIL_COLOR.runner))
    drawSilhouette(rx,gy,rh,'runner',false,t*6,1);}
  else if(!drawB7Runner('f',pose,rx,gy,rh,false,t,1)){
    var rs=g.XtrixRunnerSprites&&g.XtrixRunnerSprites.runnerF;
    var rsp=rs&&sprite(rs[pose]||rs.walk||rs.idle);
    if(!drawSprite(rsp,rx,gy,rh,false,1,228))
      drawSilhouette(rx,gy,rh,'runner',false,t*6,1);}
  /* status tag over the Runner */
  var st=b3Status(state);
  var tag=b.blocked==='cable'?'BLOCKED \u2014 PATCH CABLES DOWN':
    b.blocked==='door'?'BLOCKED \u2014 DOOR JAMMED':
    b.blocked==='detector'?'PINNED \u2014 '+b3DetectorWord(b.floor)+' LOCKED':
    b.blocked==='line'?'PHONE DEAD \u2014 LINE BROKEN':
    b.hiding?'HIDING IN GRATE':st.label;
  ctx.font='bold '+Math.max(8,Math.round(h*0.045))+'px monospace';
  ctx.textAlign='center';
  var tw=ctx.measureText(tag).width+10;
  ctx.fillStyle=b.blocked?'rgba(90,8,16,.92)':'rgba(1,10,6,.88)';
  ctx.fillRect(Math.max(x+2,Math.min(x+w-tw-2,rx-tw/2)),gy-rh-16,tw,13);
  ctx.fillStyle=b.blocked?'#ff8f9a':'#ffb340';
  ctx.fillText(tag,Math.max(x+tw/2+2,Math.min(x+w-tw/2-2,rx)),gy-rh-6);
  ctx.textAlign='left';
  /* floor chip: which real floor you are watching */
  var fl='F'+b.floor+' \u00b7 '+LV.short+
    ' \u00b7 PATCHED '+b.patched.filter(Boolean).length+'/4 FLOORS';
  ctx.font='bold '+Math.max(9,Math.round(h*0.05))+'px monospace';
  var fw=ctx.measureText(fl).width+10;
  ctx.fillStyle='rgba(1,10,6,.88)';ctx.fillRect(x+6,gy+4,fw,15);
  ctx.fillStyle=TH.accent;ctx.fillText(fl,x+11,gy+15);
  /* off-floor jammed-door badges (tappable, floor number shown) */
  b3OffBadges(q).forEach(function(bg2){
    ctx.font='bold '+Math.max(8,Math.round(h*0.04))+'px monospace';
    var bw3=ctx.measureText(bg2.label).width+12;
    /* v407 fit: badge center clamps INSIDE the tile — the font
       scales with the tile but the old fixed anchor did not, so on
       desktop the badge ran past the right edge ('SERVER DOW'). */
    var bcx=Math.max(x+bw3/2+3,Math.min(x+w-bw3/2-3,bg2.x));
    ctx.fillStyle='rgba(90,8,16,.92)';ctx.fillRect(bcx-bw3/2,bg2.y-9,bw3,18);
    ctx.strokeStyle='#ff5f6d';ctx.lineWidth=1;ctx.strokeRect(bcx-bw3/2,bg2.y-9,bw3,18);
    ctx.fillStyle='#ffb3ba';ctx.textAlign='center';
    ctx.fillText(bg2.label,bcx,bg2.y+3);ctx.textAlign='left';});
  /* floor-change flash */
  if(b.floorFlash>0){ctx.font='bold '+Math.round(h*0.11)+'px monospace';
    ctx.textAlign='center';ctx.fillStyle='rgba(1,10,6,.72)';
    var ft2='FLOOR '+b.floor+' \u2014 '+LV.short;
    var fw2=ctx.measureText(ft2).width+30;
    ctx.fillRect(x+w/2-fw2/2,y+h*0.36,fw2,h*0.17);
    ctx.fillStyle='#ffb340';ctx.fillText(ft2,x+w/2,y+h*0.36+h*0.115);
    ctx.textAlign='left';}
  ctx.restore();
}

/* v374 D.L.: Operator assist = CODE vision. Green code lines and
   falling glyphs over EVERY screen, like pressing CODE in the game:
   the world is still there, the code shows through it. Lines link
   the people/props the Operator can act on. */
var CODE_GLYPHS='01<>/\\|=+*#%アイウエオカキクケコサシスセソ';
function codeRand(seed){var x=Math.sin(seed*127.1)*43758.5453;return x-Math.floor(x);}
function drawCodeVision(q,t,i){
  if(!state.codeVision)return;
  if(reducedMotion)t=0; /* v389 P1-8: static rain for reduced motion */
  var x=q[0],y=q[1],w=q[2],h=q[3];
  ctx.save();ctx.beginPath();ctx.rect(x+6,y+6,w-12,h-12);ctx.clip();
  ctx.fillStyle='rgba(0,6,3,.86)';ctx.fillRect(x,y,w,h); /* v385 lighter: people/labels/phone read over rain */
  var cols=Math.max(7,Math.floor(w/34)),cw=w/cols;
  ctx.font='bold '+Math.max(9,Math.min(15,cw*0.62))+'px monospace';
  for(var c=0;c<cols;c++){
    var speed=18+codeRand(i*31+c)*46,off=(t*speed+codeRand(c*7+i)*h)%(h+80)-40;
    for(var r2=0;r2<9;r2++){
      var gy=y+off-r2*17;if(gy<y||gy>y+h)continue;
      var a=r2===0?0.55:Math.max(0.10,0.42-r2*0.045);
      ctx.fillStyle='rgba(70,255,122,'+a+')';
      ctx.fillText(CODE_GLYPHS[Math.floor(codeRand(c*13+r2*3+Math.floor(t*3)+i)*CODE_GLYPHS.length)],
        x+c*cw+3,gy);}}
  /* code lines: floor grid + links between actable points */
  ctx.strokeStyle='rgba(70,255,122,.22)';ctx.lineWidth=1;
  for(var gl=1;gl<5;gl++){ctx.beginPath();
    ctx.moveTo(x+8,y+h*gl/5);ctx.lineTo(x+w-8,y+h*gl/5);ctx.stroke();}
  ctx.restore();
}
/* v404: in zoom the phone must sit in the VISIBLE window. For
   Screens 1-2 the old full-canvas spot landed at 90% of the full
   height — underneath the DOM bottom bar (and the open panel),
   so a real tap hit the bar buttons, never the canvas. The sim
   zoom window (below the top strip, above the bar, left of the
   open panel) is the phone's home there; other screens keep the
   full-canvas spot. Draw + tap hit-test share this one rect so
   they can never drift apart. */
/* v415: ONE zoom window for every zoom user (sim draw, generic
   phone, fault spots, tips, taps). It now also reserves the zoom
   ACTION band (B7_ZOOMBAR_H) above the bottom bar — the row of
   REPAIR / SCRAMBLE / CUT FEED / EXTRACT buttons lives in that
   band, so nothing in the window is ever covered by it: the
   Runner, the fault tags and the phone all sit above the band.
   Sims keep a +16 guard so the phone's full circle + glow clear
   the band (the v404 lesson: draw and hit-test share this rect). */
var B7_ZOOMBAR_H=46;
function zoomRect(w,h){
  if(state&&state.focus<=2) /* v409: Vault zoom is a sim window too */
    return[0,54,w,h-54-B7_BAR_H-B7_ZOOMBAR_H-16]; /* v411: full width, panel slides over */
  return[0,0,w,h-B7_BAR_H-B7_ZOOMBAR_H];}
function zoomPhoneRect(w,h){return zoomRect(w,h);}
/* v415: the compact HACK line inside zoom — target, payout,
   danger cost, ready/wait — pinned to the zoom window's bottom,
   above the action band. Same words as the panel HACK section. */
function drawHackLine(q){var hi=hackInfo(state,state.focus);
  var txt=hi.cdLeft>0?('HACK · '+MONITORS[state.focus].name+' · WAIT '+Math.ceil(hi.cdLeft)+'s'):
    ('HACK · '+MONITORS[state.focus].name+' · +'+hi.gain+' DATA · DANGER +'+hi.cost+' · READY');
  chip(txt,q[0]+10,q[1]+q[3]-28,hi.cdLeft>0?'#ffb340':'rgba(70,255,122,.7)',false,320);}
/* v382 phone in every open screen; flashing + countdown when ringing */
function phoneSpot(q,big,i){return[q[0]+q[2]*0.88,q[1]+q[3]*(i<=2?0.90:0.68),
  big?36:Math.max(13,Math.min(22,q[2]*0.09))];}
function drawPhone(i,q,t,big){
  var sp=phoneSpot(q,big,i),r=ringOf(state,i),ringing=r.left>0;
  /* v389 P1-8: gentler ~0.5Hz pulse (was ~5Hz strobe); reduced
     motion = steady outline, no pulse at all. */
  var flash=ringing&&(reducedMotion?true:Math.sin(t*3.2)>-0.3);
  ctx.save();
  if(ringing){ctx.strokeStyle=flash?'#46ff7a':'#37e0ff';ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(sp[0],sp[1],sp[2]+5+(reducedMotion?0:Math.sin(t*3.2)*2),0,7);ctx.stroke();}
  ctx.fillStyle=ringing?(flash?'rgba(6,80,40,.95)':'rgba(4,60,80,.95)'):'rgba(1,10,6,.82)';
  ctx.beginPath();ctx.arc(sp[0],sp[1],sp[2],0,7);ctx.fill();
  ctx.strokeStyle=ringing?'#46ff7a':'rgba(120,200,150,.55)';
  ctx.lineWidth=ringing?2.5:1.2;ctx.stroke();
  ctx.fillStyle=ringing?'#ffffff':'rgba(190,255,210,.75)';
  ctx.font='bold '+Math.round(sp[2]*1.15)+'px monospace';
  ctx.textAlign='center';ctx.fillText('☎',sp[0],sp[1]+sp[2]*0.42);ctx.textAlign='left';
  ctx.restore();
  if(ringing){var autoSoon=state.switch&&state.switch.screens[i].autoOn&&r.left<=RING_AUTO_LEFT+2;
    var txt='☎ RINGING '+Math.ceil(r.left)+'s — TAP PHONE'+
      (autoSoon?' · AUTO ANSWERS IN '+Math.max(0,Math.ceil(r.left-RING_AUTO_LEFT))+'s':'');
    ctx.font='bold 12px monospace';
    var w=ctx.measureText(txt).width+14;
    chip(txt,Math.max(q[0]+6,Math.min(q[0]+q[2]-w-6,sp[0]-w/2)),
      Math.max(q[1]+34,sp[1]-sp[2]-30),flash?'#46ff7a':'#37e0ff');}}
var ringAudio=null,lastRingSec=-1;
/* v395: real bell ringing while any Board 7 phone rings (shared
   XtrixPhoneRing engine; Board 7 SOUND toggle + Settings PHONE
   RING both mute it). Stops on answer/miss/close. */
function syncRingAudio(){
  if(!g.XtrixPhoneRing)return;
  if(soundOn&&anyRing(state)>=0)g.XtrixPhoneRing.start('board7');
  else g.XtrixPhoneRing.stop('board7');}
/* DANGER + GOAL bars for one screen. Used on the wall monitors
   and in zoom (v390 P2-8: zoom used to drop these bars, so
   danger could not be read in the view used for close calls). */
function drawDangerGoal(i,bx,by,bw){
  var warn=state.trace[i]>70,gFrac=goalFrac(state,i); /* v417: holds at 1 during the SHE'S OUT beat */
  ctx.fillStyle='rgba(0,0,0,.88)';ctx.fillRect(bx-2,by-3,bw+4,25);
  /* v407 fit: bars carry their % value (the audit: 'GOAL bar much
     shorter than red bar with no visible value'). If the strip is
     too narrow for values, labels shrink before the bars do. */
  ctx.font='bold 8.5px monospace';
  var dlab='DANGER '+Math.round(state.trace[i])+'%',
      glab='GOAL '+Math.round(gFrac*100)+'%';
  var labW=Math.max(ctx.measureText(dlab).width,ctx.measureText(glab).width)+6;
  if(bw-labW-4<26){ /* too narrow for word+value (SE wall): the
     VALUE alone — that is what the audit asked to see — and the
     bar keeps a readable width */
    dlab=Math.round(state.trace[i])+'%';glab=Math.round(gFrac*100)+'%';
    labW=Math.max(ctx.measureText(dlab).width,ctx.measureText(glab).width)+6;}
  if(bw-labW-4<18){dlab='DANGER';glab='GOAL';
    labW=Math.max(ctx.measureText(dlab).width,ctx.measureText(glab).width)+6;}
  var barX=bx+labW,barW=Math.max(20,bw-labW-4);
  ctx.fillStyle='#ffb340';ctx.fillText(dlab,bx,by+7);
  ctx.fillStyle=warn?'#ff5f6d':'#ffb340';
  ctx.fillRect(barX,by+2,barW*state.trace[i]/100,5);
  ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(barX+barW*state.trace[i]/100,by+2,barW*(1-state.trace[i]/100),5);
  ctx.fillStyle='#37e0ff';ctx.fillText(glab,bx,by+18);
  ctx.fillRect(barX,by+13,barW*gFrac,5);
  ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(barX+barW*gFrac,by+13,barW*(1-gFrac),5);}
function drawMonitorOverlay(i,t){
  var q=rectPx(MON_RECT[i]),locked=i>=state.monitors;
  if(locked){
    ctx.fillStyle='rgba(1,6,10,.82)';
    ctx.fillRect(q[0]+8,q[1]+8,q[2]-16,q[3]-16); /* dormant: no graph/activity */
    screenLabel(i,q);
    var lt='🔒 OPEN '+fmt(displayCost(state,i))+' DATA';
    ctx.font='bold 12px monospace';
    var lw=ctx.measureText(lt).width+14;
    chip(lt,lockedChipX(q,Math.min(lw,q[2]-12)),q[1]+q[3]/2-10,'#ffb340',false,q[2]-12);
    return;}
  if(state.staticS[i]>0){
    for(var n=0;n<160;n++){ctx.fillStyle='rgba(200,255,220,'+(Math.random()*0.5)+')';
      ctx.fillRect(q[0]+8+Math.random()*(q[2]-16),q[1]+8+Math.random()*(q[3]-16),2,2);}
    screenLabel(i,q);
    /* v407 fit: FUZZY pill sat ON the nameplate (audit). It now
       hangs below the label, clear of it at every scale. */
    chip('FUZZY — WAIT '+Math.ceil(state.staticS[i])+'s',q[0]+10,
      q[1]+19+Math.max(11,Math.min(16,Math.round(26*layout.s))),'#ff5f6d');
    return;}
  if(i===0)drawScreen1(q,t,false);
  else if(i===1)drawHotel(q,t,false); /* v398: Screen 2 = Hotel sim */
  else if(i===2)drawVault(q,t,false); /* v409: Screen 3 = Vault sim */
  else if(i===3)drawRoof(q,t,false); /* v435: Screen 4 = Roof sim */
  else if(i===4)drawGrid(q,t,false); /* v435: Screen 5 = Grid sim */
  else if(i===5)drawModal(q,t,false); /* v435: Screen 6 = Modal sim */
  else{drawCodeVision(q,t,i);drawActors(i,q,t);} /* silhouettes over code */
  if(ringOf(state,i).left>0){ctx.strokeStyle=reducedMotion?'#46ff7a':(Math.sin(t*3.2)>-0.3?'#46ff7a':'#ffffff');
    ctx.lineWidth=5;ctx.strokeRect(q[0]+4,q[1]+4,q[2]-8,q[3]-8);}
  /* focus / warning ring on pictured frame */
  var warn=state.trace[i]>70;
  if(state.focus===i||warn){
    ctx.strokeStyle=warn?(Math.sin(t*8)>0?'#ff5f6d':'#ffb340'):'#37e0ff';
    ctx.lineWidth=2.5;ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(q[0]+3,q[1]+3,q[2]-6,q[3]-6,14);
    else ctx.rect(q[0]+3,q[1]+3,q[2]-6,q[3]-6);
    ctx.stroke();}
  /* hack + trace bars along pictured frame bottom.
     v407 fit: the strip now stops LEFT of the phone button — the
     DANGER bar used to run underneath the ☎ circle. Width leaves
     the phone (center 0.88w, radius phr, plus ring) fully clear. */
  var phr=Math.max(13,Math.min(22,q[2]*0.09));
  drawDangerGoal(i,q[0]+8,q[1]+q[3]-26,Math.max(70,Math.round(q[2]*0.88)-phr-27));
  screenLabel(i,q);drawPhone(i,q,t,false);
  var sq=switchSummary(state,i);
  /* v407 fit: line chip clears the nameplate at every scale (the
     fixed +30 overlapped the label's bottom edge on desktop). */
  chip('☎ '+lineSummaryLabel(sq,q[2]<150),q[0]+6,
    q[1]+19+Math.max(11,Math.min(16,Math.round(26*layout.s))),lineSummaryColor(sq),false,q[2]-12);
}
/* v419 fit: canvas banners must live in the VISIBLE wall. The
   panel drawer is opaque (z-index 8) and overlays the right
   min(340px,40vw) of the canvas while open, but v417 centered the
   banners on the FULL canvas width — so at phone sizes their
   right-hand text ran under the drawer and was cut off (D.L.
   report, 27 Dec: "virus information is cut off — the bottom of
   screen. There are text cut off"). Measured on v418: SE attack
   banner text ran to x=576 with the visible wall ending at
   x=400; Ultra to x=700 vs 575. visW() is the one width every
   banner centers + fits against (panel closed = full width). */
function visW(r){var pw=0;
  if(panelOpen){var p=document.getElementById('b7Panel');
    if(p)pw=p.offsetWidth||0;}
  return Math.max(200,r.width-pw);}
function fitFont(lines,maxW,baseFs,minFs){
  var fs=baseFs,tw=0;
  var measure=function(){tw=0;ctx.font='bold '+fs+'px monospace';
    lines.forEach(function(L){tw=Math.max(tw,ctx.measureText(L).width);});};
  measure();
  while(fs>minFs&&tw>maxW){fs--;measure();}
  return{fs:fs,tw:tw};}
/* v417: the SHE'S OUT beat banner — name, reaction, Luna's line
   to the player, the running total and the distance to the next
   milestone. Drawn over the wall AND in zoom (top center, clear
   of the chips row). It never blocks taps: it is paint only, and
   tick() has already shortened it if another screen is ringing.
   v419: centered + fitted against the VISIBLE wall (visW), and a
   line that still cannot fit at 9px wraps at a word boundary —
   the banner grows downward, no word is ever clipped. */
function drawBeatBanner(r){
  if(!state||!state.beat||state.beat.left<=0||!state.lastFreed)return;
  var lf=state.lastFreed;
  var lines=[{t:(lf.milestone?'★ MILESTONE · ':'')+'☎ '+lf.name.toUpperCase()+' IS OUT',role:0},
    {t:'\u201C'+lf.reaction+'\u201D',role:1},
    {t:'LUNA: '+lf.luna,role:2},
    {t:'FREED '+fmtExact(lf.total)+' · '+lf.toGo+' TO '+fmtExact(lf.next),role:1}];
  /* v420: the beat names what the free did to PG — one decimal,
     so it moved even at low counts. Old saves' lastFreed has no
     pg field; those beats simply skip the line. */
  if(isFinite(lf.pg))lines.push({t:'PG '+fmtPg(lf.pg)+'% ▲',role:2});
  var vw=visW(r),maxW=vw-16;
  var texts=lines.map(function(L){return L.t;});
  var fit=fitFont(texts,maxW,13,9),fs=fit.fs,tw=fit.tw;
  if(tw>maxW){ /* wrap long lines at word boundaries, roles kept */
    var wrapped=[];
    lines.forEach(function(L){
      if(ctx.measureText(L.t).width<=maxW){wrapped.push(L);return;}
      var words=L.t.split(' '),cur='';
      words.forEach(function(wd){
        var t=cur?cur+' '+wd:wd;
        if(ctx.measureText(t).width>maxW&&cur){wrapped.push({t:cur,role:L.role});cur=wd;}
        else cur=t;});
      if(cur)wrapped.push({t:cur,role:L.role});});
    lines=wrapped;texts=lines.map(function(L){return L.t;});
    fit=fitFont(texts,maxW,fs,9);fs=fit.fs;tw=fit.tw;}
  var bw=Math.min(maxW,tw+28),bh=lines.length*17+16;
  var bx=(vw-bw)/2,by=B7_TOP_H+6;
  ctx.fillStyle=lf.milestone?'rgba(24,16,2,.94)':'rgba(2,20,10,.94)';
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(bx,by,bw,bh,10);else ctx.rect(bx,by,bw,bh);ctx.fill();
  ctx.strokeStyle=lf.milestone?'#ffb340':'#46ff7a';ctx.lineWidth=2;ctx.stroke();
  ctx.textAlign='center';
  lines.forEach(function(L,li){
    ctx.fillStyle=L.role===0?(lf.milestone?'#ffb340':'#46ff7a'):L.role===2?'#37e0ff':'#d6ffe0';
    ctx.fillText(L.t,vw/2,by+20+li*17);});
  ctx.textAlign='left';}
/* v417: the virus state is always readable at a glance — amber
   while it is incoming, red while it is in your systems.
   v419 fit (D.L. report above): centered + fitted against the
   VISIBLE wall, and anchored by its BOTTOM edge — in the wall it
   sits 8px above the bottom bar; in zoom it also clears the 46px
   zoom action bar (v417's zoom offset put the banner's lower
   14px, text included, under that bar at every size). If the
   one-line form cannot fit at a readable size it splits into
   two lines at the dash — same words, nothing dropped. */
function drawVirusBanner(r){
  if(!state||!state.virus||!state.virus.stage)return;
  var v=state.virus,warn=v.stage===1;
  var lines=warn?['⚠ VIRUS INCOMING — '+Math.ceil(v.left)+'s — PURGE READY ('+VIRUS_PURGE_COST+' DATA)']:
    ['VIRUS IN YOUR SYSTEMS — HALF POWER — PURGE ('+VIRUS_PURGE_COST+' DATA)'+(v.left>0?' · BURNS OUT '+Math.ceil(v.left)+'s':'')];
  var vw=visW(r),maxW=vw-16;
  var fit=fitFont(lines,maxW,12,10),fs=fit.fs,tw=fit.tw;
  if(tw>maxW){ /* two-line form: same words, split at the dash */
    lines=warn?['⚠ VIRUS INCOMING — '+Math.ceil(v.left)+'s','PURGE READY ('+VIRUS_PURGE_COST+' DATA)']:
      ['VIRUS IN YOUR SYSTEMS — HALF POWER','PURGE ('+VIRUS_PURGE_COST+' DATA)'+(v.left>0?' · BURNS OUT '+Math.ceil(v.left)+'s':'')];
    fit=fitFont(lines,maxW,12,9);fs=fit.fs;tw=fit.tw;}
  var lh=fs+5,bw=Math.min(maxW,tw+22),bh=lines.length*lh+9;
  var bx=(vw-bw)/2;
  var bottom=r.height-B7_BAR_H-(state.zoom?46+6:8);
  var by=bottom-bh;
  ctx.fillStyle=warn?'rgba(24,16,2,.92)':'rgba(26,2,4,.92)';
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(bx,by,bw,bh,6);else ctx.rect(bx,by,bw,bh);ctx.fill();
  ctx.strokeStyle=warn?'#ffb340':'#ff5f6d';ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle=warn?'#ffb340':'#ff5f6d';ctx.textAlign='center';
  lines.forEach(function(L,li){ctx.fillText(L,vw/2,by+lh-3+li*lh);});
  ctx.textAlign='left';}
function frame(ts){
  if(!rootEl)return;
  /* v389 P1-3: rAF stops in a hidden tab. If the gap since the last
     frame is >2.5s, the tab was backgrounded — run the capped
     half-rate away math for that interval (from lastSeen, which
     stopped advancing when frames stopped). tick() below only ever
     sees dt<=0.1, so nothing is double-counted. */
  if(lastT&&(ts-lastT)/1000>2.5){
    var hg=hiddenGain(state,Date.now());
    if(hg&&(hg.data>0||hg.freed>0)){
      log(state,'Luna: tab was in the background — monitors kept working: +'+
        fmt(hg.data)+' DATA, '+hg.freed+' freed (half rate, capped). '+
        'Check the phone lines and renew AUTO HELP.');
      pops.push({m:state.focus,t:0,big:true,color:'#37e0ff',
        text:'BACKGROUND +'+fmt(hg.data)+' DATA'});}}
  var dt=lastT?Math.min(0.1,(ts-lastT)/1000):0.016;lastT=ts;
  var ev=tick(state,dt);
  ev.forEach(function(e){
    if(e.type==='data')pops.push({m:e.monitor,text:'+'+e.amount,t:0,color:'#46ff7a'});
    if(e.type==='goal')pops.push({m:e.monitor,text:'GOAL '+(e.goal+1)+' ✓',t:0,color:'#37e0ff'});
    if(e.type==='freed')pops.push({m:e.monitor,text:'FREED +1',t:0,color:'#37e0ff'});
    if(e.type==='caught')pops.push({m:e.monitor,text:'CAUGHT',t:0,color:'#ff5f6d'});
    if(e.type==='screen1caught')pops.push({m:0,text:'AGENT GOT THEM',t:0,color:'#ff5f6d'});
    if(e.type==='auto')pops.push({m:e.monitor,text:e.label+' +'+e.amount,t:0,color:'#c792ff'});
    if(e.type==='autoscramble')pops.push({m:e.monitor,text:'AUTO-SCRAMBLE −25 DATA',t:0,color:'#37e0ff'});
    if(e.type==='autoexpired')pops.push({m:e.monitor,text:'AUTO STOPPED — CHECK LINES',t:0,color:'#ff5f6d'});
    if(e.type==='ring'){pops.push({m:e.monitor,text:'☎ RINGING!',t:0,color:'#46ff7a',big:true});
      /* v395: syncRingAudio starts the real ring */
      if(!state.ringTaught){state.ringTaught=true;panelOpen=true;
        panelMsg='☎ First ringing phone: it is in '+monitorLabel(e.monitor)+'. Tap the flashing phone there before '+
          'the countdown ends. Fast = bonus DATA. Wrong phone = danger up. '+
          'Too late = the phone rings out and that person is LOST — and every person lost makes the System stronger.';
        renderPanel();}}
    if(e.type==='answered')pops.push({m:e.monitor,t:0,big:true,color:'#46ff7a',
      text:'☎ EXTRACTED +'+e.amount+(e.bonus?' (fast +'+e.bonus+')':'')});
    if(e.type==='missed')pops.push({m:e.monitor,t:0,big:true,color:'#ff5f6d',
      text:'MISSED CALL'});
    if(e.type==='lost')pops.push({m:e.monitor,t:0,big:true,color:'#ff5f6d',
      text:'✖ PERSON LOST'});
    if(e.type==='viruswarn')pops.push({m:e.monitor,t:0,big:true,color:'#ffb340',
      text:'⚠ VIRUS INCOMING'});
    if(e.type==='virushit')pops.push({m:e.monitor,t:0,big:true,color:'#ff5f6d',
      text:'VIRUS IN YOUR SYSTEMS — PURGE IT'});
    if(e.type==='virusout')pops.push({m:e.monitor,t:0,big:true,color:'#37e0ff',
      text:'VIRUS BURNED OUT'});
    if(e.type==='wrongphone')pops.push({m:e.monitor,t:0,big:true,color:'#ff5f6d',
      text:'WRONG PHONE'});
    if(e.type==='line')pops.push({m:e.monitor,t:0,color:'#ffb340',
      text:e.action==='guide'?(e.amount>0?'☎ EXTRACTED +'+e.amount:'GUIDED ONWARD'):
        '☎ '+e.action.toUpperCase()+(e.amount?' +'+e.amount:'')});});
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
    /* v411: clip to the strip between the counters row and the
       bottom bar so the cropped art margins never show under them */
    ctx.save();ctx.beginPath();
    ctx.rect(0,B7_TOP_H,r.width,r.height-B7_TOP_H-B7_BAR_H);ctx.clip();
    ctx.drawImage(bg,layout.x,layout.y,layout.w,layout.h);
    ctx.restore();
  }
  /* v405: Luna window feed/still sits in the console cut-out (wall view
     only; zoom replaces the console). Drawn after the console so the
     bezel glass edge + scanlines read over the feed. */
  if(!state.zoom)drawLunaWindow();
  if(hackFlash>0)hackFlash=Math.max(0,hackFlash-dt*2);
  syncActions();syncBar();syncZoomBar();
  if(state.zoom&&state.focus<=5){
    var zq=zoomRect(r.width,r.height); /* v415: shared zoom window (action band reserved) */
    if(state.focus===0)drawScreen1(zq,t,true); /* v394: zoom window (panel excluded); camera section at real proportions, follows the Runner */
    else if(state.focus===1)drawHotel(zq,t,true); /* v398: Hotel zoom, same camera method */
    else if(state.focus===2)drawVault(zq,t,true); /* v409: Vault zoom, same camera method */
    else if(state.focus===3)drawRoof(zq,t,true);
    else if(state.focus===4)drawGrid(zq,t,true);
    else drawModal(zq,t,true);
    screenLabel(state.focus,[0,0,r.width,r.height],true);
    chip('☎ '+lineSummaryLabel(switchSummary(state,state.focus)),10,40,lineSummaryColor(switchSummary(state,state.focus)));
    drawDangerGoal(state.focus,10,64,Math.min(380,r.width-20)); /* v390 P2-8 */
    drawPhone(state.focus,zq,t,true); /* v404: visible sim window, not under the bar */
    drawHackLine(zq); /* v415 */
    chip('✕',r.width-14,10,'#37e0ff',true);
  }else if(state.zoom){
    var zi=artImg(MONITORS[state.focus].id);
    if(zi)ctx.drawImage(zi,0,0,r.width,r.height);
    drawCodeVision([0,0,r.width,r.height],t,state.focus);
    drawActors(state.focus,[0,0,r.width,r.height],t);
    screenLabel(state.focus,[0,0,r.width,r.height],true);
    chip('☎ '+lineSummaryLabel(switchSummary(state,state.focus)),10,40,lineSummaryColor(switchSummary(state,state.focus)));
    drawDangerGoal(state.focus,10,64,Math.min(380,r.width-20)); /* v390 P2-8 */
    drawPhone(state.focus,zoomRect(r.width,r.height),t,true); /* v415: phone lives above the zoom action band, same rect as taps */
    drawHackLine(zoomRect(r.width,r.height)); /* v415 */
    chip('✕',r.width-14,10,'#37e0ff',true);
  }else{
    for(var i=0;i<6;i++)drawMonitorOverlay(i,t);
    /* HACK glow + icon cost chips (numbers only) */
    var hq=rectPx(HACK_RECT);
    if(hackFlash>0){ctx.strokeStyle='rgba(120,255,170,'+hackFlash+')';ctx.lineWidth=3;
      ctx.beginPath();
      if(ctx.roundRect)ctx.roundRect(hq[0]+3,hq[1]+3,hq[2]-6,hq[3]-6,14);
      else ctx.rect(hq[0]+3,hq[1]+3,hq[2]-6,hq[3]-6);
      ctx.stroke();}
    /* v415: the HACK tile carries its state at its bottom edge,
       clear of the baked HACK word above it (v407 rule): WAIT Ns
       while the picked screen cools down, +N · DANGER +cost when
       a press is ready. */
    var hhi=hackInfo(state,state.focus);
    var htxt=hhi.cdLeft>0?('WAIT '+Math.ceil(hhi.cdLeft)+'s'):('+'+hhi.gain+' · DANGER +'+hhi.cost);
    ctx.font='bold '+Math.max(9,Math.min(12,Math.round(22*layout.s)))+'px monospace';
    var hw2=Math.min(hq[2]-6,ctx.measureText(htxt).width+14);
    chip(htxt,hq[0]+(hq[2]-hw2)/2,hq[1]+hq[3]-24,
      hhi.cdLeft>0?'#ffb340':'rgba(70,255,122,.65)',false,hq[2]-6);
    /* v388: icon cells are ~38px on Ultra, ~29px SE — full words
       overlapped neighbours. Short labels fit the cell; full words
       live in panel + (i) glossary. */
    /* v407 fit: gear cell label is MENU now — the gear opens the
       MENU sheet (it duplicated the bar's PANEL button before). */
    var costs=['⚠ 25','MENU',
      prestigeGain(state)>0?'+'+prestigeGain(state):'10',
      fmt(cheapestGen().c)];
    for(var k=0;k<4;k++){var iq=rectPx(ICON_RECT[k]);
      ctx.font='bold '+Math.max(9,Math.min(12,Math.round(22*layout.s)))+'px monospace';
      var cw2=Math.min(iq[2]-6,ctx.measureText(costs[k]).width+14);
      chip(costs[k],iq[0]+(iq[2]-cw2)/2,iq[1]+iq[3]-24,
        k===3&&state.data>=cheapestGen().c?'#46ff7a':'rgba(70,255,122,.6)',false,iq[2]-6);}
    /* v407 fit: NO 'HACK +DATA' chip on the HACK tile any more —
       it sat on the art's baked HACK word and hid its lower half
       (audit). The baked word + the bar's HACK +DATA button carry
       the label; the tile stays a clean tap target with the glow. */
    if(!panelOpen)chip('TAP A SCREEN · TAP LUNA FOR HELP',
      layout.x+layout.w/2,layout.y+layout.h-26,'#37e0ff',true);
    var cw=chip('DATA '+fmt(state.data)+' (+'+fmt(dps(state))+'/s) · FREED '+fmtExact(state.totalFreed)+' / '+fmtExact(WIN_FREED)+' · LOST '+fmtExact(state.totalLost||0),
      8,7,'rgba(70,255,122,.6)');
    /* v420: one-decimal PG/SYS + the ▲/▼ flash on change */
    var pgNowV420=pgEnergy(state);
    if(pgChipLast!==null&&pgNowV420!==pgChipLast){
      pgChipDir=pgNowV420>pgChipLast?1:-1;pgChipFlashT=1.4;}
    pgChipLast=pgNowV420;
    if(pgChipFlashT>0)pgChipFlashT=Math.max(0,pgChipFlashT-dt);
    if(r.width>=620)chip('PG our power '+fmtPg(pgNowV420)+'% · SYS enemy '+fmtPg(systemStrength(state))+'%'+
      (pgChipFlashT>0?(pgChipDir>0?' ▲':' ▼'):''),
      14+cw,7,pgChipFlashT>0?(pgChipDir>0?'#46ff7a':'#ff5f6d'):'rgba(55,224,255,.65)');
    chip('TEST',layout.x+layout.w-2,7,'#ffb340',true);
  }
  pops=pops.filter(function(p){p.t+=dt;return p.t<1.6;}).slice(-6);
  /* v407 fit: identical pops on the same monitor collapse into one
     (the audit saw 'GOAL 5' stacked six times on the Vault tile
     during fast automation) and every pop clamps inside its tile. */
  var seenPop={};pops=pops.filter(function(p){var k=p.m+'|'+p.text;
    if(seenPop[k])return false;seenPop[k]=1;return true;});
  pops.forEach(function(p,pi){var q=state.zoom?[0,0,r.width,r.height]:rectPx(MON_RECT[p.m]);
    ctx.fillStyle=p.color;ctx.font='bold '+(p.big?19:14)+'px monospace';
    ctx.shadowColor=p.color;ctx.shadowBlur=9;
    var lane=pi%3,col=Math.floor(pi/3);
    var ptw=ctx.measureText(p.text).width;
    var px2=Math.max(q[0]+4,Math.min(q[0]+q[2]*(0.30+col*0.22),q[0]+q[2]-ptw-4));
    ctx.fillText(p.text,px2,q[1]+q[3]*(0.34+lane*0.13)-p.t*26);
    ctx.shadowBlur=0;});
  drawBeatBanner(r);drawVirusBanner(r); /* v417 */
  var ri3=anyRing(state);
  if(ri3>=0){var sec=Math.ceil(ringOf(state,ri3).left);
    if(sec!==lastRingSec){lastRingSec=sec;
      /* v395: real ringing runs the whole ring window */
      if(panelOpen)livePanelTick(); /* v387 P0-1: no full rebuild */}}
  else lastRingSec=-1;
  syncRingAudio();
  saveT+=dt;if(saveT>2){saveT=0;save();if(panelOpen)livePanelTick();}
  raf=requestAnimationFrame(frame);
}
function start(){
  if(!canOpen())return false;
  if(rootEl)return true;
  state=load();report=offline(state,Date.now());
  if(report)log(state,'Luna: monitors kept running while you were gone.');
  panelOpen=true;build(); /* v380 panel open by default */document.body.classList.add('b7-open'); /* v407: hide the game gear while Board 7 is up */
  loadArt();loadSprites();loadLunaFeed();lunaFeedPlay();renderPanel();lastT=0;
  if(!state.seenHowTo){var hw=document.getElementById('b7HowTo');
    if(hw)hw.className='b7-howto open';}
  raf=requestAnimationFrame(frame);save(true); /* v389: open = sync point */
  return true;
}
function close(){document.body.classList.remove('b7-open');lunaFeedPause();if(g.XtrixPhoneRing)g.XtrixPhoneRing.stop('board7');save(true);if(raf)cancelAnimationFrame(raf);raf=0; /* v389: close = sync point */
  if(rootEl&&rootEl.parentNode)rootEl.parentNode.removeChild(rootEl);
  rootEl=null;canvas=null;ctx=null;}
g.XtrixBoard7={start:start,close:close,canOpen:canOpen,_pure:Pure,
  _state:function(){return state;},_layout:computeLayout,
  _rects:{MON_RECT:MON_RECT,LUNA_RECT:LUNA_RECT,HACK_RECT:HACK_RECT,ICON_RECT:ICON_RECT},
  _lunaFeed:function(){return{state:lunaVidState,win:lunaWin(),glass:LUNA_GLASS_ART,
    attrs:lunaVid?{muted:lunaVid.muted,loop:lunaVid.loop,playsInline:lunaVid.playsInline}:null};},
  _chipRect:function(i){return lockedChipRect(i);},_buyNext:function(){buyNextMonitor(true);},
  _actorScale:ACTOR_SCALE,_floorY:FLOOR_Y,_hitPad:HIT_PAD,
  _ui:function(){return{reducedMotion:reducedMotion,soundOn:soundOn};}};
})(typeof window!=='undefined'?window:this);
