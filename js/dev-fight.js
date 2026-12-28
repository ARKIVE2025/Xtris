/* XTRIX DEV test fight (D.L., Dec 16 2026): a small original
   belt-scrolling training simulation to feel out hand-to-hand
   combat before it is anywhere near the real game.

   Admin only, end to end: XtrixDevTest.canUse() (the server-
   verified admin check in js/devtools.js) gates entry and every
   API here, the only button lives in the admin DEV sheet, and if
   admin goes away mid-fight the loop closes itself. Session only:
   this file writes no storage, touches no save, mints no reward
   and talks to no backend - the fight exists in memory and is
   gone on exit or reload.

   Original Xtrix only: the selected Runner against training
   enforcers in a code-lit simulation arena. The NES beat-'em-up
   genre supplies the grammar (lanes, combos, knockdowns) and
   nothing else - no other game's names, characters, art or UI.

   The simulation is pure and exportable (the js/devtools.js
   pattern) so tests/dev-fight.test.js runs real runtime logic:
   create / step / action / artPose / camera, all admin-gated.
   Art (js/fight-art.js, window.XtrixFightArt) is read live and
   never required: a missing pose falls back to that fighter's
   idle, a missing enforcer2 to the enforcer, a missing female
   Runner to the male Runner (exposed as artFallback in state),
   and no art at all to a plain training hologram. Poses are
   right-facing with a feet anchor (ax/ay), like the board
   sprites; one scale per fighter comes from the idle anchor so
   cropped poses never change size mid-move.

   COMBAT DESIGN PASS (Dec 17 2026) - what changed and why:
   - DASH with i-frames (double-tap a direction, or the DASH
     button): the missing escape. Without it the only answers to
     a windup were walk or jump; a dash lets you phase a tell and
     reposition, the core beat-'em-up verb.
   - LAUNCHER + JUGGLES: the third punch now launches, the enemy
     hangs in an 'air' state, and air attacks (jump kick) and
     ground normals can juggle for bonus hits - the signature
     combo extender.
   - COMBO COUNTER: consecutive hits tally on screen with a 2.2s
     window; taking a hit or letting it expire ends the chain.
   - FOCUS meter + BURST: a panic button that rewards aggression
     (fills on give and take), spends all of it to knock back
     every enemy in range.
   - DIRECTIONAL THROW: forward / back / up-arc, so a grab is a
     positioning tool, not just a finisher.
   - DOWN PUMMEL: a grounded normal on a downed enemy stomps for
     bonus damage and refreshes their down timer.
   - WEIGHTED JUICE: hitstop, shake and the impact flash now
     scale with hit weight (light / heavy / knockdown / burst),
     and sparks fly in the direction of the blow instead of a
     circle. Burst and launch get their own tells.
   - ENEMY FLANK + READABILITY: a second enforcer may wind up
     while you are committed (attack / hurt / throw / dash / air)
     so it is not a parade, and the windup body now flashes
     orange-red at the commit frame, not just the ground ellipse.
   All admin-gated, pure+exportable, same art fallback chain,
   same test contract (create / step / action / artPose / camera).
   No weapon pickup in this test: the pose art has no hand anchor.

   BOARD 4 DEV TEST (Dec 16 2026, D.L. approved look + design):
   Server Vault. Same arena/combat, board4 mode only: hold HACK at
   four line terminals against a 90s countdown, enforcers pressure
   you, each knockdown adds +1s (max +12s total). Timer out = the Agent arrives
   (regenerates, attacks far faster, cannot be beaten) and the
   FLOW CAPABILITY PROTOTYPE (Dec 17 2026, D.L.): Sifu-style
   fighting as a capability unlocked after Board 4, learned in the
   Chair. Spec: docs/XTRIX_FLOW_CAPABILITY.md. Arena only here:
   parry window on BLOCK tap, enemy structure meter -> BROKEN ->
   takedown, flow target-switch while a chain is alive, and
   environmental throw bonus. FLOW/BASIC toggle compares against
   the exact pre-FLOW fight. Board 4 mode never enables FLOW yet.
   escape phone rings far right - reach it to jack out. Hack all
   four lines first and the phone rings with no Agent. Still
   admin-only, session-only, no save/reward.

   ARENA COMBAT v194 (Dec 19 2026, D.L. chose Cliff build):
   DEV test arena ONLY (never Board 4/5): OpenBOR lane/role
   grammar + Godot-style state log + MUGEN frame data pulled
   into our canvas engine. HIGH/LOW/GRAB tells, true dash
   avoid distinct from parry, directional/held combo routes
   with input buffer/cancels, blocker/grabber/rusher/armor
   variants, wall splat + ground
   bounce, focus partial spend, Runner structure UI/recovery,
   tutorial steps, grab vs takedown split. Existing poses /
   procedural only - no new art. Buttons unchanged. */
"use strict";
(function(root){
  var ARENA={w:1280,h:520,minX:70,maxX:1210,minY:348,maxY:492,
    horizon:302,laneHit:28};
  var PUNCHES=[null,
    {name:'punch1',pose:'punch1',combo:1,dur:.30,hitAt:.09,hitEnd:.20,
     cancelAt:.21,dmg:7,range:82,lane:24,knockback:150,lunge:80,stun:.38},
    {name:'punch2',pose:'punch2',combo:2,dur:.30,hitAt:.09,hitEnd:.20,
     cancelAt:.21,dmg:8,range:82,lane:24,knockback:160,lunge:80,stun:.40},
    /* punch3 is now the launcher: lighter knockback, but launch pops
       the enemy into the air for a juggle. dmg up to 14 so finishing
       the chain is worth committing to. */
    {name:'punch3',pose:'punch3',combo:3,dur:.42,hitAt:.12,hitEnd:.26,
     cancelAt:.42,dmg:14,range:88,lane:26,knockback:200,lunge:95,
     knockdown:true,launch:{vz:560,vx:70},stun:.55,heavy:true}];
  var KICK={name:'kick',pose:'kick',dur:.50,hitAt:.16,hitEnd:.30,
    cancelAt:.50,dmg:13,range:102,lane:26,knockback:320,lunge:40,
    stun:.55,heavy:true};
  /* jumpKick can hit at any height (air:true) and juggles (juggle:true),
     so it is the natural ender after a launcher. */
  var JUMPKICK={name:'jumpKick',pose:'jumpKick',dur:.55,hitAt:.03,
    hitEnd:.50,cancelAt:.55,dmg:15,range:108,lane:30,knockback:340,
    lunge:0,knockdown:true,air:true,juggle:true,heavy:true};
  var GRAV=1500;

  /* DASH: double-tap a direction within DASH.doubleTap, or tap the
     DASH button (dashes in facing). i-frames cover the first DASH.invuln
     so a well-timed dash phases a windup; the dash commits forward
     DASH.dist over DASH.dur, then a short cooldown so it is a dodge,
     not a walk. */
  var DASH={dur:.22,dist:340,invuln:.18,cd:.50,doubleTap:.30,pose:'walk'};
  /* FOCUS: fills as you give (perHit) and take (perHitTaken) damage,
     and on knockdowns you cause (perKnockdown). At full, BURST spends
     it all to damage + knock back every enemy in range - a panic
     button that rewards aggression. Slow decay so passive play loses
     it. */
  var FOCUS={max:100,perHit:7,perHitTaken:14,perKnockdown:18,
    burstCost:100,burstDmg:18,burstRange:205,burstKnock:520,
    burstKnockdown:true,decay:5};
  /* COMBO: the on-screen tally. Window is how long a gap keeps the
     chain alive; min is the count at which it first shows. */
  var COMBO={window:2.2,min:2};
  /* FLOW (see docs/XTRIX_FLOW_CAPABILITY.md): parry window on a
     BLOCK tap, structure meters both ways, broken -> takedown,
     target-switch steps, environmental throw fixtures. */
  var FLOW={parryWindow:.22,parryStructure:42,parryFocus:12,
    structureMax:90,heavyStructureMax:120,decay:7,decayDelay:2.5,
    brokenDur:2.2,takedownDur:.45,takedownRange:260,
    switchRange:300,switchStep:170,envBonus:14,
    envX:[70,1210],playerStructureMax:100,blockStructure:20,
    playerDecay:10,playerDecayDelay:1.5,guardBreakStun:.8,
    armCatch:{window:.45,release:.35,execute:.08,buffer:.15,
      perfectStructure:24,heldStructure:12,immunity:1.2,
      punch:{dmg:8,structure:18,knockback:180},
      kick:{dmg:10,structure:22,knockback:360},
      grab:{dmg:12,structure:26,knockback:300}},
    hitStructure:{punch1:26,punch2:30,punch3:44,kick:40,
      jumpKick:42,stomp:30,palm:34,elbow:36,sweep:38,knee:36,
      heavyPunch:52,heavyKick:56}};
  /* v194 arena-only combat layer. */
  var ARENA_COMBAT={avoidFocus:14,avoidStructure:20,buffer:.20,
    focusSpend:50,weaponDmg:5,weaponRange:28,weaponStructure:12,
    weaponDurability:6,wallDmg:8,groundBounceVz:300,
    structureDecayDelay:.6,structureDecay:24,takedownDur:.72};
  /* MUGEN-style frame data: startup/active/recovery seconds +
     hitstop. Moves below are the source; this table is the
     readable contract tests and Bruno can tune against. */
  var FRAME_DATA={
    punch1:{startup:.09,active:.11,recovery:.10,hitstop:.030},
    punch2:{startup:.09,active:.11,recovery:.10,hitstop:.034},
    punch3:{startup:.12,active:.14,recovery:.16,hitstop:.055},
    kick:{startup:.16,active:.14,recovery:.20,hitstop:.052},
    jumpKick:{startup:.03,active:.47,recovery:.05,hitstop:.052},
    palm:{startup:.11,active:.12,recovery:.13,hitstop:.040},
    elbow:{startup:.07,active:.10,recovery:.12,hitstop:.038},
    sweep:{startup:.14,active:.14,recovery:.18,hitstop:.050},
    knee:{startup:.10,active:.11,recovery:.15,hitstop:.045},
    heavyPunch:{startup:.20,active:.14,recovery:.24,hitstop:.070},
    heavyKick:{startup:.24,active:.16,recovery:.28,hitstop:.080},
    stomp:{startup:.08,active:.10,recovery:.12,hitstop:.045},
    takedown:{startup:.05,active:.30,recovery:.37,hitstop:.120}};
  /* v250 ARENA-ONLY frame data (D.L. spec, corrected): integers
     at 60fps, one source of truth for arena clones. Shared
     PUNCHES/KICK/JUMPKICK/route numbers above stay untouched so
     Board 4/5 feel cannot move; arenaMove() clones + derives
     hitAt=startup, hitEnd=startup+active, dur=+recovery.
     Elbow recovery is 10f (spec table; its sec.1 .13 was a typo).
     Stomp = the arena lowKick vs downed/broken/getup (the old
     STOMP dur/hitAt/hitEnd constants were dead code).
     Advantage = stun - (active+recovery), contact on first
     active frame: jabs +9/+11, kick +3, heavies +2. */
  var ARENA_FRAME_DATA={
    punch1:{startup:5,active:7,recovery:6,hitstop:2,stun:22,blockstun:11},
    punch2:{startup:5,active:7,recovery:6,hitstop:2,stun:24,blockstun:11},
    punch3:{startup:7,active:8,recovery:10,hitstop:4,stun:33,blockstun:13},
    kick:{startup:10,active:8,recovery:12,hitstop:3,stun:23,blockstun:13,whiffLag:4},
    palm:{startup:7,active:7,recovery:8,hitstop:2,stun:19,blockstun:11},
    elbow:{startup:4,active:6,recovery:10,hitstop:2,stun:21,blockstun:11},
    knee:{startup:6,active:7,recovery:10,hitstop:3,stun:21,blockstun:12},
    sweep:{startup:8,active:8,recovery:11,hitstop:3,stun:23,blockstun:13,whiffLag:4},
    heavyPunch:{startup:12,active:8,recovery:14,hitstop:4,stun:24,blockstun:13,whiffLag:4},
    heavyKick:{startup:14,active:10,recovery:17,hitstop:5,stun:29,blockstun:13,whiffLag:4},
    stomp:{startup:5,active:6,recovery:7,hitstop:2,stun:17,blockstun:11},
    takedown:{startup:3,active:18,recovery:22,hitstop:7,stun:43,blockstun:0},
    jumpKick:{startup:5,active:11,recovery:0,hitstop:3,stun:23,blockstun:13,
      landLagHit:3,landLagWhiff:12}};
  var ARENA_HITSTOP={launch:4,knockdown:5,burst:6,groundBounce:3};
  /* Enemy frame data, arena only. Hit check once at +4f into
     active; rusher x.78 floored at 18f windup (always reactable).
     blockstun = player blockT when blocking that tell. */
  var ENEMY_FRAME_DATA={
    punch:{windup:25,hitCheck:4,activeEnd:18,recovery:25,blockstun:11},
    kick:{windup:35,hitCheck:4,activeEnd:23,recovery:25,blockstun:13},
    grab:{windup:37,hitCheck:4,activeEnd:18,recovery:25,blockstun:0},
    agentPunch:{windup:11,hitCheck:4,activeEnd:18,recovery:10,blockstun:11},
    agentKick:{windup:16,hitCheck:4,activeEnd:23,recovery:10,blockstun:13}};
  var ARENA_DASH={dur:.22,invuln:8/60,endLag:6/60,cd:.45};
  /* v322 WIRE FU Option A (D.L. pick): specialty skill, ARENA
     ONLY for now - not a Chair capability yet, Board 4/5 refuse.
     No rig, no wires, nothing to catch: the Runner flips up and
     HANGS in the air up to 1.5s, Matrix-style. While hanging he
     SELECTS an enforcer (joystick left/right, tap the enforcer,
     or TARGET button); KICK dives at the selected man. Charge
     equation: dive instantly 18 dmg, full 1.5s hang 28 dmg +
     30 structure + knockdown - hang longer, hit harder, but
     after 1s the man below starts an anti-air tell. Enemies
     move at 60% during the hang (his perception). Full-meter
     gate: one use empties the recharge meter, ~6s grounded to
     refill, meter + button countdown always visible, so it
     cannot be spammed. Vault through a tell = REBOUND counter
     (+4 dmg, cap 32). Wall rebound stays, once per use. */
  var WIRE_FU={max:100,cost:100,wallCost:0,speed:540,vz:660,
    grav:2250,regen:100/6,regenDelay:.4,range:460,minRange:0,
    lane:170,landPast:150,freeDist:190,hang:1.5,hangGrav:0,
    diveSpeed:780,counterWindow:1.15,counterDmg:4,
    counterStructure:8,wallWindow:215,baseDmg:18,fullDmg:28,
    baseStructure:14,fullStructure:30,knockdownAt:1.2,
    antiAirAt:1.0,antiAirHitAt:1.38,enemySlow:.6};
  var VARIANTS={
    blocker:{label:'BLOCKER',speedMul:.88,cdMul:1.15,dmgMul:1},
    grabber:{label:'GRABBER',speedMul:1.02,cdMul:1.05,dmgMul:.9},
    rusher:{label:'RUSHER',speedMul:1.38,cdMul:.68,dmgMul:.85},
    armor:{label:'ARMOR',speedMul:.78,cdMul:1.25,dmgMul:1.15}};
  function arenaOnly(S){return !!(S&&!S.board4&&!S.rooftop);}
  function frameData(name){return FRAME_DATA[name]||null;}
  function arenaFrameData(name){return ARENA_FRAME_DATA[name]||null;}
  function advantage(name){var f=ARENA_FRAME_DATA[name];if(!f)return null;
    return f.stun-(f.active+f.recovery);}
  /* Clone a shared move and derive arena timing from the table.
     Board 4/5 never call this, so their numbers cannot drift. */
  function arenaMove(move,frameName){
    var m={},f=ARENA_FRAME_DATA[frameName||move.name];
    Object.keys(move).forEach(function(k){m[k]=move[k];});
    if(!f)return m;
    m.frameName=frameName||move.name;
    m.hitAt=f.startup/60;m.hitEnd=(f.startup+f.active)/60;
    m.dur=(f.startup+f.active+f.recovery)/60;
    m.stun=f.stun/60;m.blockstun=f.blockstun/60;
    m.hitstopFrames=f.hitstop;m.whiffLag=f.whiffLag||0;
    /* hit-confirm cancel opens right after active for chain
       moves; routes keep their later cancel point, heavies and
       sweep/kick play out (cancelAt=dur). */
    if(m.name==='punch1'||m.name==='punch2')m.cancelAt=m.hitEnd;
    else if(m.cancelAt==null||m.cancelAt>m.dur)m.cancelAt=m.dur;
    else m.cancelAt=Math.max(m.cancelAt,m.hitEnd);
    if(m.name==='jumpKick')m.dur=1; /* persists to landing;
      hitEnd still gates the hit, landing lag ends it */
    return m;
  }
  function setHitstop(S,frames){
    if(arenaOnly(S)&&frames)
      S.hitstopT=Math.max(S.hitstopT||0,frames/60);
  }
  /* Godot-style state transitions, logged (capped) for tests /
     Bruno tuning; mode strings stay the single source. */
  function noteState(S,o,who){
    if(!o)return;
    if(o.state!==o.mode){
      if(S&&S.stateLog){S.stateLog.push({who:who,from:o.state||null,
        to:o.mode,t:Math.round((S.time||0)*100)/100});
        if(S.stateLog.length>80)S.stateLog.splice(0,S.stateLog.length-80);}
      o.state=o.mode;
    }
  }
  /* STOMP: a grounded normal against a downed enemy. Short, modest
     damage, refreshes their down timer so it is a punish, not a loop. */
  var STOMP={dmgPunch:9,dmgKick:12,knockback:90,stun:.4,dur:.30,
    hitAt:.08,hitEnd:.18};
  /* BOARD 4 balance (first feel pass, D.L. phone decides):
     90s clock, four lines at 6s held hack each, knockdown +1s
     capped at +12s total (v152, D.L.: +3s uncapped farmed forever - every down counted, enforcers respawn),
     two enforcers kept on you (three once two lines are hacked),
     Agent regen 30hp/s and roughly double attack speed. */
  /* DECOY (v131, D.L. Dec 16: BURST/JUMP out of Board 4 for now,
     DECOY back): same rules as Boards 1/3 - 2 per board load,
     300px facing throw, 0.45s flight. v159 (D.L.): decoy works
     regardless of proximity on fighting boards - no 150px gate
     here (Boards 1/3 keep theirs in runner-engine). v154 (D.L.): actual decoy sprite (prop art,
     not placeholder dot) and +1.5s on fighting boards going
     forward - basic check 1.2->2.7s, THROW+ hold 4.5->6.0s.
     Boards 1/3 decoy rules unchanged (runner-engine).
     Active enforcers AND the Agent turn to the false signal; down /
     held / thrown / airborne / hurt enemies do not react. */
  var DECOY={count:2,dist:300,flight:.45,look:2.7,trap:6.0};
  /* v231 (D.L.): servers spread out - world 2560->2880, terminals
     700px apart (was 570-630), phone 230 clear of the last rack,
     so fight lanes between racks stay open and nobody has to
     squeeze through a rack to reach the Runner. */
  var BOARD4={time:90,hackDur:6,knockdownBonus:1,bonusCap:12,worldW:2880,
    hackRangeX:88,hackRangeY:54,
    phoneX:2760,phoneY:438,agentHp:300,agentRegen:30,
    lines:[{x:430,y:400},{x:1130,y:462},{x:1830,y:400},{x:2530,y:462}]};
  /* v234 (D.L. video): rack footprint = rack half-width 47 +
     body half-width ~42. Inside |dx|<92,|dy|<52 a body visually
     stands in/on the server. Old exclusion was 54x44 and ran
     AFTER pair separation, re-pinning both enforcers to the same
     rack-edge point (stacked health bars, climbing look). */
  var RACK={halfX:92,halfY:24,edge:96};
  function rackClearY(l,e){/* front lane: walk in FRONT of the
       rack (depth draw puts rack behind), never through it */
    return clamp(486+((e&&e.id%2)?6:0),348,492);}
  function inRack(x,y,l){return Math.abs(x-l.x)<RACK.halfX&&
    Math.abs(y-l.y)<RACK.halfY;}
  function rackSlot(S,e,tx,ty){if(!S.board4)return[tx,ty];
    for(var i=0;i<S.board4.lines.length;i++){var l=S.board4.lines[i];
      if(inRack(tx,ty,l)){/* slot in front face of rack */
        return[tx,clamp(l.y+30,348,492)];}}
    return[tx,ty];}
  /* BOARD 5 ROOF (v182, D.L.): the roof needs more space - a
     full 2560 world like Board 4, camera follows, trapped signal
     far right. v184 (D.L.): enforcers only on Board 5 - no
     witness/civilian NPCs on any roof. */
  /* v188 (D.L.): Board 5 is ONE continuous board - no break
     after a wave to move to a jump screen. Five fight roofs in
     one world with real gaps between them (Cliff Option A gaps
     180/220/260/300/340, D.L. verdict: wire all 5); clear a
     wave, keep running in the same board, jump the gap, land
     straight into the next wave. Final gap lands on the phone
     roof. Run speed builds 245->340, jump 800, gravity
     1750/fall 2363, coyote .12 - the v187 test-roof feel. */
  var ROOF={roofW:1700,gaps:[180,220,260,300,340],starts:[],
    runStart:245,runMax:340,runBuild:95,jumpVel:800,
    gravity:1750,fallGravity:2363,coyote:.12,ledgeTol:36};
  /* v236 final-gap dip: jumpVel 800 crossed the 340 gap ~43px
     below deck then snapped up. 875 lands above deck at runMax
     (range ~308px to ledgeTol) — belief jump reads clean. */
  ROOF.jumpVel=875;
  (function(){var x=0;for(var i=0;i<5;i++){ROOF.starts.push(x);
    x+=ROOF.roofW+ROOF.gaps[i];}
    ROOF.starts.push(x);ROOF.worldW=x+1000;
    ROOF.trappedX=x+430;ROOF.phoneX=x+660;})();
  /* v346 BOARD 5 STORY + LEVEL 2 (D.L. Dec 24): the end of
     Board 5 read as waves + a trapped figure with no reason.
     The dots, Boards 1-4: escaped the office (1), learned in
     the Chair (2), hid the signal through the switchboard (3),
     hacked the lines + earned Write Access and learned Xtrix
     rations PG's power (4). Board 5: the PG power-route signal
     is trapped in the rooftop relay - CARRY it roof to roof to
     the ringing phone and transmit it to the ship/PG. Waves are
     Xtrix stopping the transmission. HUD/text only on the board
     (Operator voice stays elevator/ship); no developer spoiler.
     LEVEL 2 is the same board with wider gaps, every one
     crossable with a normal running jump. v347 (D.L. Dec 24):
     Wire Fu jumping removed from Board 5 - Wire Fu combat
     stays arena-only, no capability gates these jumps. */
  var ROOF_L2_GAPS=[230,260,290,320,340];
  function roofGeo(level){
    var gaps=level===2?ROOF_L2_GAPS:ROOF.gaps,starts=[],x=0;
    for(var i=0;i<5;i++){starts.push(x);x+=ROOF.roofW+gaps[i];}
    starts.push(x);
    return {level:level===2?2:1,gaps:gaps,starts:starts,
      worldW:x+1000,trappedX:x+430,phoneX:x+660};}
  function geoOf(S){return (S&&S.roof&&S.roof.geo)||roofGeo(1);}
  var ROOF_STORY=[
    'SIGNAL TRAPPED IN THE RELAY — CARRY IT TO THE PHONE',
    'THEY KNOW YOU HAVE IT — KEEP THE SIGNAL MOVING',
    'HALFWAY. PG IS LISTENING FOR THIS ROUTE',
    'XTRIX IS JAMMING THE ROOFS — DO NOT STOP',
    'LAST ROOF — GET THE SIGNAL TO THE PHONE'];
  function roofObjective(S){
    if(!S||!S.rooftop||!S.roof)return '';
    var lv=S.roof.level===2?' · LEVEL 2':'';
    if(S.status==='won')return 'SIGNAL SENT — PG HAS THE POWER ROUTE';
    if(S.roof.phase==='phone')
      return 'PHONE RINGING — TRANSMIT THE SIGNAL'+lv;
    if(S.roof.phase==='run')
      return 'ROOF CLEAR — CARRY THE SIGNAL ACROSS'+lv;
    return ROOF_STORY[Math.min(S.wave,5)-1]+lv;}
  function roofBanner(S,n){
    return 'ROOF '+n+' / 5 — '+(n===1?
      'CARRY THE SIGNAL':n===5?'LAST ROOF':'STOP THE TRANSMISSION');}
  function roofSeg(S){return S&&S.roof?S.roof.seg:0;}
  function roofEdge(S){return geoOf(S).starts[roofSeg(S)]+ROOF.roofW;}
  function roofNext(S){return geoOf(S).starts[roofSeg(S)+1];}
  /* BOARD 5 RAIN (v340, D.L. Dec 24): viewing experience only.
     Rain falls over the roofs and FREEZES mid-air at clear time
     moments - impact hitstop, arm-catch/counter, takedown,
     FLOW parry, and the airborne gap jump. Rooftop edges at
     gap caps dissolve into rising code glyphs. Visual only:
     no gameplay, jump, movement or lock behavior reads this. */
  var RAIN_FX={fall:640,slant:-110,maxDrops:110,
    glyphs:'01<>/\\|=+XTRIX'};
  /* BOARD 5 JUMP TIME (v342, D.L. Dec 24): v340 rain was not
     noticeable during the jump. Every edge-to-edge gap jump now
     runs in slow time (sim dt scaled, trajectory/landing math
     identical in sim time) under a much denser frozen code
     rain. Camera zoom is ONLY for the 3rd jump (roof 3 -> 4),
     eased in/out in the UI loop, restored on landing.
     Reduced motion: no slow, no zoom, no rain boost. */
  var JUMP_FX={slow:.40,zoom:1.30,zoomJump:3,
    jumpDrops:260,jumpGlyphs:96};
  function roofJumpFx(S){
    var off={active:false,slowActive:false,jumpNo:0,
      timeScale:1,zoom:1,rainBoost:0};
    if(!S||!S.rooftop||!S.roof||S.roof.phase!=='run')return off;
    var p=S.player||{};
    if(p.mode!=='air')return off;
    var jumpNo=roofSeg(S)+1;
    var crossing=p.x>=roofEdge(S)-24&&p.x<=roofNext(S)+24;
    var reduced=!!S.reduced;
    return {active:true,slowActive:crossing&&!reduced,
      jumpNo:jumpNo,
      timeScale:crossing&&!reduced?JUMP_FX.slow:1,
      zoom:crossing&&!reduced&&jumpNo===JUMP_FX.zoomJump?
        JUMP_FX.zoom:1,
      rainBoost:reduced?0:1};}
  function rainFreezeTarget(S){
    if(!S||!S.rooftop)return 0;
    var p=S.player||{};
    if(S.hitstopT>0)return 1;
    if(p.mode==='armCatch'||p.armCatchT>0)return 1;
    if(p.mode==='takedown')return 1;
    if(S.roof&&S.roof.phase==='run'&&p.mode==='air')return 1;
    if(p.flowPose==='parry'&&p.flowPoseT>0)return .85;
    return 0;}
  function rainStep(state,dt,target){
    state=state||{phase:0,freeze:0};
    dt=Math.max(0,Math.min(.05,dt||0));
    var rate=target>state.freeze?11:3.2;
    state.freeze+=clamp(target-state.freeze,-rate*dt,rate*dt);
    state.freeze=clamp(state.freeze,0,1);
    state.phase+=dt*(1-state.freeze);
    return state;}
  /* Deterministic code glyphs peeling off one gap cap edge:
     dir -1 = takeoff edge (glyphs drift into the gap, right),
     dir +1 = landing edge (drift left into the gap). */
  function edgeCode(edgeX,top,bot,time,dir,seed,count){
    var out=[],n=count||16,h=Math.max(1,bot-top);
    for(var i=0;i<n;i++){
      var cyc=((i*37+seed*13)%100)/100;
      var rise=((time*.14+cyc)%1);
      var y=bot-rise*(h+90);
      var x=edgeX-dir*(6+rise*46)+Math.sin(i*2.7+time*1.6)*4;
      var gi=Math.abs(Math.floor(i*7+seed*3+time*6))%RAIN_FX.glyphs.length;
      out.push({x:x,y:y,ch:RAIN_FX.glyphs[gi],
        a:.55*(1-rise)*(y<top?.75:1)});}
    return out;}
  function worldW(S){return S&&S.board4?BOARD4.worldW:
    S&&S.rooftop?geoOf(S).worldW:ARENA.w;}
  /* Board 4 hack alignment (D.L. Dec 17): one source of truth for
     sim, floor marker, terminal highlight and HACK button, so what
     the player sees is exactly what the hack accepts. Assist range
     88x54 (was invisible 72x44); timer/hack duration unchanged. */
  function hackAlignment(S){
    if(!S||!S.board4||S.board4.phase!=='hack')return null;
    var p=S.player,best=null;
    S.board4.lines.forEach(function(l){
      if(l.done)return;
      var dx=p.x-l.x,dy=p.y-l.y;
      var score=Math.abs(dx)/BOARD4.hackRangeX+
        Math.abs(dy)/BOARD4.hackRangeY;
      if(!best||score<best.score)best={line:l,dx:dx,dy:dy,score:score,
        aligned:Math.abs(dx)<=BOARD4.hackRangeX&&
          Math.abs(dy)<=BOARD4.hackRangeY,
        near:Math.abs(dx)<=190&&Math.abs(dy)<=96};
    });
    return best;
  }
  function bMin(S){return S&&S.rooftop?
    geoOf(S).starts[roofSeg(S)]+70:ARENA.minX;}
  function bMax(S){
    if(S&&S.rooftop){
      if(S.roof&&S.roof.phase==='fight')return roofEdge(S)-70;
      return worldW(S)-70;}
    return worldW(S)-70;}

  function clamp(n,a,b){return Math.max(a,Math.min(b,n));}
  /* Floating joystick (v150, D.L.): drag vector -> analog move.
     Deadzone .18, magnitude rescaled so a gentle push walks and
     full tilt reaches exactly the old digital speed - never more.
     Diagonal magnitude clamps to 1, so lanes never speed up. */
  var JOY={radius:52,dead:.18};
  /* v183 Cliff arena layout: double-tap / flick the joystick =
     dash that way, no DASH button. Pure gesture read so the
     accidental guard is testable: a flick must travel far, fast
     and mostly one axis; a slow walk-drag never dashes. Samples
     are {t(ms),x,y} from pointerdown. Returns {dir,dy} or null. */
  function dashGesture(samples){
    if(!samples||samples.length<2)return null;
    var a=samples[0],b=samples[samples.length-1];
    var dt=b.t-a.t,dx=b.x-a.x,dy=b.y-a.y;
    if(dt<=0||dt>220)return null;
    var ax=Math.abs(dx),ay=Math.abs(dy);
    if(Math.max(ax,ay)<64)return null; /* deliberate travel */
    if(ax>=ay*1.6)return {dir:dx>0?1:-1,dy:0};
    if(ay>=ax*1.6)return {dir:0,dy:dy>0?1:-1};
    return null; /* diagonal = movement, not a dash */
  }
  function joyVector(dx,dy,radius){
    radius=radius||JOY.radius;
    var m=Math.sqrt(dx*dx+dy*dy)/radius;
    if(!(m>JOY.dead))return {x:0,y:0,mag:0};
    var mag=Math.min(1,(m-JOY.dead)/(1-JOY.dead));
    var ux=dx/(m*radius),uy=dy/(m*radius);
    return {x:ux*mag,y:uy*mag,mag:mag};
  }
  /* Board 4 real gate (v177, D.L. completed Board 3 and Board 4
     never loaded - it was DEV-only with no player door): the
     arena stays admin-only, but Board 4 opens for any player,
     guest or signed-in, whose Board 3 is complete. Proof is the
     save (cloud-merged when signed in) or the finished line
     chain itself, so a clear whose board record went missing
     still earns the door. */
  var playerMode=false;
  function adminUse(){
    return !!(root.XtrixDevTest&&root.XtrixDevTest.canUse&&
      root.XtrixDevTest.canUse());
  }
  function board4Unlocked(){
    if(adminUse())return true;
    var dev=root.XtrixDevTest&&root.XtrixDevTest.active&&
      root.XtrixDevTest.active()?root.XtrixDevTest:null;
    if(dev&&dev.boardDone&&dev.boardDone(3)!=null)return !!dev.boardDone(3);
    if(root.JackSave&&JackSave.boardDone&&JackSave.boardDone(3))return true;
    try{var lines=JSON.parse((root.localStorage&&
      root.localStorage.getItem('xtrix-board3-lines'))||'[]');
      return [1,2,3,4].every(function(n){return lines.indexOf(n)>=0;});
    }catch(e){return false;}
  }
  function canUse(){return adminUse()||playerMode;}
  /* ev now carries an optional extra bag (heavy/dir/kind) so the
     juice layer can scale hitstop/shake/sparks to the blow that
     caused it - a heavy kick and a jab should not feel the same. */
  function ev(S,type,x,y,extra){
    var o={type:type,x:x,y:y};
    if(extra)for(var k in extra)o[k]=extra[k];
    S.events.push(o);
  }

  /* v295 Xtrix Arts pose scale audit (D.L.: obtained sizes
     too large). Measured every FLOW pose visible body
     (alpha bbox top above feet at drawn scale, arena):
     standing Runner 230/231, enforcer 214. Flow uprights
     drew 225-257 (guardbreak 257 = +12% over standing),
     lows 136-155. Per-pose correction targets upright
     .97x standing (spread stance), leaning .92x, crouch
     .78x, low .60x; never upscales. Kling-intercepted
     poses (palm/elbow/sweep/parry/takedown/strike/etc)
     keep Kling scale; this table governs flow-art draw
     (dodge/guardbreak/flowstep + any Kling fallback). */
  var FLOW_POSE_SCALE={
    runnerM:{parry:.94,palm:.92,elbow:.96,sweep:1,dodge:1,
      takedown:.94,guardbreak:.87,flowstep:.91},
    runnerF:{parry:.95,palm:.97,elbow:1,sweep:.91,dodge:.90,
      takedown:.94,guardbreak:.97,flowstep:.97},
    enforcer:{guard:.96,strike:.97,broken:.99,kneel:.92,
      stagger:.99,windupLow:.85,parried:.98,chase:1}};
  function flowPoseScale(who,pose){
    var t=FLOW_POSE_SCALE[who];
    return t&&t[pose]!=null?t[pose]:1;
  }
  /* ---------- art resolution (pure) ---------- */
  function artPose(art,who,pose){
    if(!canUse()||!art)return null;
    var w=who;
    if(!art[w])w=who==='enforcer2'?'enforcer':
      who==='runnerF'?'runnerM':who;
    if(!art[w])return null;
    var flow=root.XtrixFlowArt;
    /* v295: enforcer2 flow set is the shared MALE enforcer
       sheet — never draw it on her; Kling/fight-art poses
       for enforcer2 are her own body at x.92 height. */
    if(flow&&who!=='enforcer2'&&flow[w]&&flow[w][pose])
      return {who:w,pose:pose,entry:flow[w][pose],flow:true,
        idle:art[w].idle||flow[w][pose]};
    var p=art[w][pose]?pose:'idle';
    if(!art[w][p])return null;
    return {who:w,pose:p,entry:art[w][p],idle:art[w].idle||art[w][p]};
  }

  /* ---------- simulation (pure, in memory only) ---------- */
  /* BOARD 5 ROOFTOP (v178, D.L.): rescue mission, 5 waves of
     enforcers on the roof, Xtrix Arts fight system. Waves grow;
     heal between waves in substep. */
  var ROOF_WAVES=[
    [{kind:'enforcer',side:-1,dx:-340,y:418,hp:42},{kind:'enforcer',side:1,dx:340,y:458,hp:42}],
    [{kind:'enforcer',side:-1,dx:-360,y:405,hp:48},{kind:'enforcer',side:1,dx:330,y:442,hp:48},{kind:'enforcer',side:1,dx:500,y:472,hp:42}],
    [{kind:'enforcer2',side:-1,dx:-370,y:418,hp:72},{kind:'enforcer',side:1,dx:340,y:458,hp:50},{kind:'enforcer',side:-1,dx:-520,y:472,hp:46}],
    [{kind:'enforcer',side:-1,dx:-350,y:405,hp:54},{kind:'enforcer2',side:1,dx:350,y:442,hp:78},{kind:'enforcer',side:1,dx:520,y:472,hp:50},{kind:'enforcer',side:-1,dx:-530,y:458,hp:46}],
    [{kind:'enforcer2',side:-1,dx:-370,y:418,hp:86},{kind:'enforcer2',side:1,dx:370,y:458,hp:86},{kind:'enforcer',side:1,dx:540,y:405,hp:54},{kind:'enforcer',side:-1,dx:-540,y:472,hp:54}]];
  function rooftopUnlocked(){
    if(adminUse())return true;
    var dev=root.XtrixDevTest&&root.XtrixDevTest.active&&root.XtrixDevTest.active()?root.XtrixDevTest:null;
    if(dev&&dev.boardDone&&dev.boardDone(4)!=null)return !!dev.boardDone(4);
    return !!(root.JackSave&&JackSave.boardDone&&JackSave.boardDone(4));
  }
  function spawnWave(S,n){
    var specs=S.rooftop?ROOF_WAVES[Math.min(n,5)-1]:n===1?
      [{kind:'enforcer',side:-1,dx:-350,y:418,hp:42},
       {kind:'enforcer',side:1,dx:350,y:458,hp:42}]:
      [{kind:'enforcer',side:-1,dx:-370,y:405,hp:50},
       {kind:'enforcer2',side:1,dx:330,y:442,hp:72},
       {kind:'enforcer',side:1,dx:510,y:472,hp:50}];
    S.enemies=specs.map(function(s,i){
      /* v236 spawn cluster: roofs 2-5 player lands at roof start,
         left specs clamped then flipped onto right specs (~20px
         apart, materialising in camera). Rooftop waves now spawn
         from spread roof-relative slots ahead of the landing. */
      var x=S.rooftop?clamp(geoOf(S).starts[Math.min(n,5)-1]+
        [780,1140,1440,980][i%4],bMin(S),bMax(S)-70):
        clamp(S.player.x+s.dx,bMin(S),bMax(S));
      /* never materialise on the Runner, even camped at a wall */
      if(Math.abs(x-S.player.x)<240)
        x=clamp(S.player.x-(s.dx<0?-1:1)*(310+i*50),
          bMin(S),bMax(S));
      return {id:S.nextId++,kind:s.kind,side:s.side,x:x,y:s.y,z:0,vx:0,vz:0,
        face:x<S.player.x?1:-1,hp:s.hp,maxHp:s.hp,mode:'chase',t:0,modeDur:0,
        cooldown:.55+i*.3,attacks:0,attackName:null,didHit:false,
        moving:false,deadT:0,pose:'idle',rank:0,thrownHit:null,
        structure:0,structureMax:s.kind==='enforcer2'?
          FLOW.heavyStructureMax:FLOW.structureMax,structureT:0,
        role:null,roleLabel:'',tell:null,blockT:0,wallHit:false};
    });
    if(arenaOnly(S)){
      var roles=n===1?['blocker','rusher']:
        ['grabber','armor','rusher'];
      S.enemies.forEach(function(e,i){
        e.role=roles[i%roles.length];
        e.roleLabel=VARIANTS[e.role].label;
        if(e.role==='armor'){e.hp+=26;e.maxHp+=26;
          e.structureMax=150;}
        if(e.role==='rusher')e.cooldown*=.7;
      });
    }
    S.wave=n;S.banner=S.rooftop?roofBanner(S,n):'WAVE '+n;S.bannerT=1.4;S.attackGap=.9;
    if(S.rooftop)S.npcs=[]; /* v184: enforcers only, no witnesses */
    ev(S,'wave',S.player.x,S.player.y);
  }
  function spawnFighter(S,kind,x,y,hp){
    var e={id:S.nextId++,kind:kind,side:x<S.player.x?-1:1,x:x,y:y,z:0,
      vx:0,vz:0,face:x<S.player.x?1:-1,hp:hp,maxHp:hp,mode:'chase',t:0,
      modeDur:0,cooldown:.8,attacks:0,attackName:null,didHit:false,
      moving:false,deadT:0,pose:'idle',rank:0,thrownHit:null,
      structure:0,structureMax:kind==='enforcer2'?
        FLOW.heavyStructureMax:FLOW.structureMax,structureT:0};
    S.enemies.push(e);return e;
  }
  function spawnPressure(S){
    /* enforcers enter from the vault doors, never on the Runner,
       never inside a server rack (v231: spawn clear of terminals
       and the phone, in a clear lane) */
    var left=S.player.x>BOARD4.worldW/2;
    var x=clamp(S.player.x+(left?-760:760),110,BOARD4.worldW-110),
      y=[372,438,486][S.nextId%3];
    for(var guard=0;guard<8;guard++){
      var bad=BOARD4.lines.some(function(l){
        return Math.abs(x-l.x)<175;})||Math.abs(x-BOARD4.phoneX)<130;
      if(!bad)break;
      x=clamp(x+(left?-190:190),110,BOARD4.worldW-110);
    }
    spawnFighter(S,S.board4.hacked>=2&&S.nextId%3===0?'enforcer2':
      'enforcer',x,y,46);
    ev(S,'wave',x,y);
  }
  function setupBoard4(S,opts){
    S.mode='board4';S.wave=0;
    S.player.x=240;S.player.y=438;
    S.board4={timer:BOARD4.time,bonusAdded:0,phase:'hack',hacked:0,hacking:false,
      hackId:-1,spawnT:0,agentIn:false,hackLockT:0,
      phone:{x:BOARD4.phoneX,y:BOARD4.phoneY,ringing:false},
      decoys:DECOY.count,decoyProj:null,decoyNoise:null,
      throwPlus:opts&&opts.throwPlus!==undefined?!!opts.throwPlus:
        !!(root.XtrixCapabilities&&XtrixCapabilities.has('throwPlus')),
      pointBlank:opts&&opts.pointBlank!==undefined?!!opts.pointBlank:
        !!(root.XtrixCapabilities&&XtrixCapabilities.has('pointBlank')),
      lines:BOARD4.lines.map(function(l,i){
        return {id:i,x:l.x,y:l.y,progress:0,done:false};})};
    S.banner='HACK THE LINES';S.bannerT=1.6;
    spawnPressure(S);spawnPressure(S);
    S.enemies[0].x=980;S.enemies[0].y=438;
    S.enemies[1].x=1500;S.enemies[1].y=486;
    S.enemies.forEach(function(e){e.side=1;e.face=-1;});
  }
  function spawnAgent(S){
    var b=S.board4;if(!b||b.agentIn)return;
    b.phase='agent';b.agentIn=true;b.phone.ringing=true;
    /* v158 (D.L. phone test: Agent never appeared): he spawned
       820px away, off-screen at phone view widths, and behind
       the Runner in the right half - so the phone was reached
       before he ever entered view. Spawn a visible intercept:
       460px ahead toward the phone, or 340px behind when the
       Runner is already near the phone. Both inside the
       narrowest phone camera (player at 42% of ~900 view). */
    var ahead=S.player.x<BOARD4.phoneX-520;
    var x=clamp(S.player.x+(ahead?460:-340),110,BOARD4.worldW-110);
    var a=spawnFighter(S,'agent',x,S.player.y,BOARD4.agentHp);
    a.cooldown=.4;a.rank=0;
    S.banner='AGENT INBOUND — GET TO THE PHONE';S.bannerT=3;
    ev(S,'agent',x,S.player.y);
  }
  function create(opts){
    opts=opts||{};
    if(!canUse()&&!(opts.board4&&board4Unlocked())&&!(opts.rooftop&&rooftopUnlocked()))return null;
    var runner=(opts.runner==='runnerF'||opts.runner==='runnerM')?opts.runner:
      (root.XtrixCharacters&&root.XtrixCharacters.runnerId?
        root.XtrixCharacters.runnerId():'runnerM');
    if(runner!=='runnerF'&&runner!=='runnerM')runner='runnerM';
    var art=opts.art!==undefined?opts.art:root.XtrixFightArt;
    var fallback=runner==='runnerF'&&!(art&&art.runnerF);
    var S={status:'fighting',wave:1,time:0,endT:0,intermission:0,
      banner:'',bannerT:0,attackGap:0,hits:0,knockdowns:0,nextId:1,
      reduced:!!opts.reduced,events:[],enemies:[],
      runner:runner,artRunner:fallback?'runnerM':runner,
      artFallback:fallback,
      enforcer2Available:!!(art&&art.enforcer2),
      /* combo tally: count, time-left on the window, and the best
         chain this fight - exposed for the end-of-fight readout. */
      combo:{count:0,t:0,window:COMBO.window,best:0},
      /* FLOW (v147, D.L. approved): arena on unless
         opts.flow===false; Board 4 only when learned in the
         Chair (opts.flow===true passed by open()). */
      flow:(opts.board4||opts.rooftop)?opts.flow===true:(opts.flow!==undefined?opts.flow===true:opts.flowLearned===true),rooftop:!!opts.rooftop,
      /* v183 D.L.: wave -> jump -> next roof. One wave per roof;
         roofWave n spawns wave n and clearing it wins the roof,
         Board 5 then runs the jump to roof n+1 (final: phone). */
      roofWave:opts.rooftop?clamp(opts.roofWave||1,1,5):0,
      roofLevel:opts.rooftop&&opts.roofLevel===2?2:1,
      maxWave:opts.rooftop?5:2,
      /* AUTO fighter test (v156, D.L.): arena only, default on.
         Tap engages; specials stay manual buttons. */
      auto:!opts.board4&&!opts.rooftop&&opts.auto!==false,autoEngage:0,
      autoStats:{taps:0,strikes:0,parries:0,approaches:0},
      flowLearned:opts.flowLearned===true||opts.flow===true,
      flowStats:{parries:0,breaks:0,takedowns:0,switches:0,
        envThrows:0,guardBreaks:0,avoids:0,weaponHits:0,
        weaponThrows:0,wallHits:0,groundHits:0,focusSpends:0,
        routes:0,buffered:0,wireFlips:0,wireWalls:0,wireHangs:0,
        wireKicks:0,wireCounters:0},
      arenaCombat:!opts.board4&&!opts.rooftop,hitstopT:0,
      stateLog:[],tutorialStep:0,
      /* v345: baton removed for good (D.L. v197, reappeared in
         arena video) - no props spawn, no pickup/throw/label. */
      props:[],
      player:{x:640,y:438,z:0,vx:0,vz:0,face:1,hp:100,maxHp:100,
        mode:'free',t:0,attack:null,buffer:null,combo:0,comboT:0,
        heldId:null,holdT:0,invuln:0,blocking:false,blockT:0,
        moving:false,pose:'idle',
        /* combat-pass state: focus meter, dash cooldown */
        focus:0,dashCd:0,parryT:0,structure:0,structureT:0,
        weapon:null,bufferAction:null,bufferT:0,avoidT:0,
        dashIFrameT:0,dashAvoided:false,
        wireStamina:WIRE_FU.max,wireFu:false,wireDir:1,
        wireWallUsed:false,wireRegenT:0,wirePhase:'',wireT:0,
        wireTargetId:null,wireStartX:0,wireStartY:0,wireLandX:0,
        wireLandY:0,wireHangUsed:false,
        wireCounterT:0,wireCrossed:false,wireWallPrompt:false,wireLandT:0,
        wireSelectLatch:0,wireAntiAirId:null,wireChargeT:0,wireDiveT:0,
        armCatchId:null,armCatchT:0,armCatchPerfect:false,
        armCounter:null,armCounterT:0,counterBuffer:null,
        counterBufferT:0,
        lastHitId:null}};
    S.mode='fight';S.board4=null;S.npcs=[];S.roof=null;
    if(opts.rooftop){
      var seg=(S.roofWave||1)-1;
      S.roof={phase:opts.runPhase?'run':'fight',seg:seg,
        level:S.roofLevel,geo:roofGeo(S.roofLevel),
        attempts:1,runSpeed:ROOF.runStart,coyote:0,buffer:0};
      S.player.x=S.roof.geo.starts[seg]+(opts.runPhase?ROOF.roofW-620:420);
      S.player.y=438;
      if(opts.runPhase){S.wave=seg+1;S.enemies=[];
        S.banner='ROOF '+(seg+1)+' CLEAR \u2014 CARRY THE SIGNAL ACROSS';
        S.bannerT=2.2;}
    }
    if(opts.board4)setupBoard4(S,opts);
    else if(!(opts.rooftop&&opts.runPhase))spawnWave(S,S.roofWave||1);
    updatePoses(S);
    return S;
  }
  function enemyById(S,id){
    for(var i=0;i<S.enemies.length;i++)
      if(S.enemies[i].id===id)return S.enemies[i];
    return null;
  }
  /* vulnerable now includes 'air' so juggles can connect. 'down' is
     still NOT vulnerable to normals - down pummel routes through its
     own flag in playerHits, so a stomp is a deliberate choice. */
  function vulnerable(e){
    return e.mode==='chase'||e.mode==='windup'||e.mode==='attack'||
      e.mode==='recover'||e.mode==='hurt'||e.mode==='air'||
      e.mode==='decoy';
  }
  /* FLOW structure: fill an enforcer's meter; full = BROKEN, open
     for a takedown. Agent is immune - FLOW never beats the Agent. */
  /* v225 (D.L. Board 4 video review): fight feel fixes.
     autoFace: strike turns to nearest in-reach enemy (front
     kick only, back-kick stays removed). separateEnemies:
     personal space every grounded mode, not chase-only, so a
     kneeling/down enforcer never merges with a standing one. */
  /* v348 Two-Way Directional Combat (D.L. defined): face
     left/right by movement or target, attacks hit the facing
     side only, enemies threaten from both sides, quick turn /
     auto-face nearest threat, block + counter both directions.
     autoFace answers the nearest THREAT (windup/attack first),
     either side. faceSide: held direction chooses the side -
     turn that way and take the nearest man on that side; no
     man there = strike that way anyway, never behind. */
  function autoFace(S,range,lane){
    var p=S.player,best=null,bestD=1e9;
    S.enemies.forEach(function(e){
      if(e.mode==='dead'||e.mode==='held')return;
      if(!(vulnerable(e)||e.mode==='down'||e.mode==='broken'))return;
      var dx=e.x-p.x,dy=Math.abs(e.y-p.y);
      if(Math.abs(dx)>(range||150)||dy>(lane||46))return;
      var d=Math.abs(dx)+dy*2-
        ((e.mode==='windup'||e.mode==='attack')?220:0);
      if(d<bestD){bestD=d;best=e;}
    });
    if(best&&Math.abs(best.x-p.x)>8)p.face=best.x>=p.x?1:-1;
    return best;
  }
  function faceSide(S,side,range,lane){
    var p=S.player;side=side<0?-1:1;p.face=side;
    var best=null,bestD=1e9;
    S.enemies.forEach(function(e){
      if(e.mode==='dead'||e.mode==='held')return;
      if(!(vulnerable(e)||e.mode==='down'||e.mode==='broken'))return;
      var dx=(e.x-p.x)*side,dy=Math.abs(e.y-p.y);
      if(dx<-8||dx>(range||190)||dy>(lane||60))return;
      var d=dx+dy*2-((e.mode==='windup'||e.mode==='attack')?220:0);
      if(d<bestD){bestD=d;best=e;}
    });
    return best;
  }
  /* v348 combo prompt: one readable line, always the next tap.
     Combo system is the base: TAP TAP TAP, TAP TAP KICK
     finisher, direction + TAP/KICK routes, block counter. */
  function comboPrompt(S){
    var p=S.player;
    if(!S||S.status!=='fighting')return '';
    if(p.mode==='armCatch')return 'COUNTER: TAP PUNCH \u00b7 KICK \u00b7 GRAB';
    if(p.wireFu&&p.wirePhase==='hang')
      return '\u25c0\u25b6 SELECT \u00b7 KICK = DIVE';
    if(S.flow&&brokenInReach(S))return 'TAKEDOWN! TAP GRAB';
    var c=p.attack&&p.attack.combo?p.attack.combo:
      (p.comboT>0?p.combo:0);
    if(c>=2)return 'KICK = FINISHER \u00b7 TAP = LAUNCH';
    if(c===1)return 'TAP \u25b8 TAP \u25b8 KICK FINISHER';
    if(p.blocking)return 'BLOCKING BOTH SIDES \u00b7 TAP = COUNTER';
    return '\u25c0\u25b6 AIM + TAP TAP TAP';
  }
  function separateEnemies(S){
    var list=S.enemies.filter(function(e){
      return e.mode!=='dead'&&e.mode!=='held'&&
        e.mode!=='air'&&e.mode!=='thrown'&&e.z<=20;});
    function pairs(){
    for(var i=0;i<list.length;i++)for(var j=i+1;j<list.length;j++){
      var a=list[i],b=list[j];
      var dx=b.x-a.x,dy=b.y-a.y;
      if(Math.abs(dx)>=78||Math.abs(dy)>=36)continue;
      var ox=78-Math.abs(dx),oy=36-Math.abs(dy);
      var sx=dx>=0?1:-1,sy=dy>=0?1:-1;
      var wa=(a.mode==='down'||a.mode==='broken')?.15:.5;
      var wb=(b.mode==='down'||b.mode==='broken')?.15:.5;
      var tot=wa+wb;wa/=tot;wb/=tot;
      a.x=clamp(a.x-sx*ox*wa,bMin(S),bMax(S));
      b.x=clamp(b.x+sx*ox*wb,bMin(S),bMax(S));
      a.y=clamp(a.y-sy*oy*wa*.6,ARENA.minY,ARENA.maxY);
      b.y=clamp(b.y+sy*oy*wb*.6,ARENA.minY,ARENA.maxY);
    }}
    function racks(){
      if(!S.board4)return;
      list.forEach(function(e){
        S.board4.lines.forEach(function(l){
          if(!inRack(e.x,e.y,l))return;
          var side=e.x>=l.x?1:-1;
          /* stagger by rank so two enforcers never share the
             rack-edge point; down/broken slide out too */
          var edge=RACK.edge+(e.rank===1?82:e.rank>1?164:0);
          e.x=clamp(l.x+side*edge,bMin(S),bMax(S));
          var cy=rackClearY(l,e);
          e.y=clamp(e.y+clamp(cy-e.y,-30,30),
            ARENA.minY,ARENA.maxY);
        });
      });
    }
    /* iterate: separation and rack exclusion must BOTH hold in
       the final state, neither may undo the other */
    for(var k=0;k<4;k++){pairs();racks();}
  }
  function addStructure(S,e,amt){
    if(!S.flow||!e||e.kind==='agent'||e.mode==='dead'||
      e.mode==='broken')return false;
    e.structure=Math.min(e.structureMax,(e.structure||0)+amt);
    e.structureT=0;
    if(e.structure>=e.structureMax){
      e.mode='broken';e.t=FLOW.brokenDur;e.attackName=null;
      e.vx=0;e.z=0;e.vz=0;S.flowStats.breaks++;
      S.banner='STRUCTURE BROKEN';S.bannerT=1.1;
      ev(S,'structureBreak',e.x,e.y-150,{heavy:true});
      return true;
    }
    return false;
  }
  function hurtEnemy(S,e,dmg,o){
    o=o||{};
    if(e.mode==='dead')return false;
    /* DOWN PUMMEL: a stomp on a downed enemy does not knock them
       again - it refreshes the down timer and counts as a combo
       hit, so you can punish but not infinitely lock. */
    e.hitFlashT=.14;
    if(o.pummel&&e.mode==='down'){
      if(arenaOnly(S)){S.flowStats.groundHits++;
        if(o.attack==='kick'&&e.hp>dmg){
          /* ground follow-up: kick bounces them for a juggle */
          e.hp=Math.max(0,e.hp-dmg);S.hits++;
          S.combo.count++;S.combo.t=S.combo.window;
          e.mode='air';e.z=24;e.vz=ARENA_COMBAT.groundBounceVz;
          e.vx=(o.dir||1)*90;e.thrownHit={};
          ev(S,'groundBounce',e.x,e.y-60,{heavy:true,dir:o.dir,
            kind:'kick',hitstop:ARENA_HITSTOP.groundBounce/60});
          setHitstop(S,ARENA_HITSTOP.groundBounce);
          return true;
        }}
      e.hp=Math.max(0,e.hp-dmg);S.hits++;
      if(o.byPlayer){
        S.combo.count++;S.combo.t=S.combo.window;
        S.player.focus=Math.min(FOCUS.max,
          S.player.focus+FOCUS.perHit);
      }
      e.t=.95;e.vx=(o.dir||1)*(o.knockback||80);
      setHitstop(S,(ARENA_FRAME_DATA[o.attack]||{}).hitstop||2);
      ev(S,'hit',e.x,e.y-60,{heavy:true,dir:o.dir,pummel:true,kind:o.attack||null});
      if(e.hp<=0){e.mode='dead';e.deadT=0;S.knockdowns++;
        ev(S,'knockdown',e.x,e.y,{heavy:true,kind:o.attack||null});}
      return true;
    }
    if(e.kind==='agent'){
      /* the Agent regenerates and cannot be beaten - hits only
         buy a breath. No knockdown, no launch, no death. */
      e.hp=Math.max(1,e.hp-dmg);S.hits++;
      if(o.byPlayer){S.combo.count++;S.combo.t=S.combo.window;
        S.combo.best=Math.max(S.combo.best,S.combo.count);}
      e.mode='hurt';e.t=.12;e.attackName=null;
      e.vx=(o.dir||1)*60;
      ev(S,'hit',e.x,e.y-120,{heavy:true,dir:o.dir,kind:o.attack||null});
      return true;
    }
    if(arenaOnly(S)&&o.byPlayer&&e.role==='blocker'&&e.blockT>0&&
       !o.heavy&&!o.pummel&&e.z<=20){
      /* BLOCKER guard stance (raised after first clean hit):
         light frontal hits chip only; heavy/kick/grab opens him */
      e.hp=Math.max(0,e.hp-1);e.blockT=0;e.mode='recover';e.t=.34;
      e.vx=(o.dir||1)*120;S.banner='BLOCKED — KICK, GRAB OR HEAVY';
      S.bannerT=.9;
      ev(S,'enemyBlock',e.x,e.y-120,{dir:o.dir,kind:o.attack||null});
      return true;
    }
    /* v225 anti-mash: repeated light hits on a stunlocked
       enforcer get guarded - chip only, no combo credit, he
       shoves back and can wind up. Kick/heavy/grab/launch and
       the punch1-2-3 chain (punch3 heavy) still open him. */
    e.mashHits=(e.mashHits||0)+1;e.mashT=1.4;
    if(o.byPlayer&&!o.heavy&&!o.launch&&!o.knockdown&&
       e.mashHits>=4&&e.z<=20&&e.hp>2){
      e.hp=Math.max(1,e.hp-1);e.mashHits=0;
      e.mode='recover';e.t=.34;e.attackName=null;
      e.cooldown=Math.min(e.cooldown,.35);
      e.vx=(o.dir||1)*210;
      S.player.vx=-(o.dir||1)*130;
      S.banner='GUARDED \u2014 KICK, GRAB OR DASH BEHIND';
      S.bannerT=.9;
      ev(S,'enemyBlock',e.x,e.y-120,{dir:o.dir,kind:o.attack||null});
      return true;
    }
    var airborne=e.z>20;
    /* juggled hits do 60% damage and never knock down again - the
       point is to extend the combo, not to re-launch for free. */
    var applied=(airborne&&o.juggle)?Math.max(1,Math.round(dmg*.6)):dmg;
    if(arenaOnly(S)&&e.role==='armor'&&o.byPlayer)
      applied=Math.max(1,Math.round(applied*.6)); /* ARMOR soaks */
    e.hp=Math.max(0,e.hp-applied);S.hits++;
    if(o.byPlayer&&!o.noFocus){
      S.combo.count++;S.combo.t=S.combo.window;
      S.combo.best=Math.max(S.combo.best,S.combo.count);
      S.player.focus=Math.min(FOCUS.max,
        S.player.focus+FOCUS.perHit);
      if(o.knockdown)S.player.focus=Math.min(FOCUS.max,
        S.player.focus+FOCUS.perKnockdown);
    }
    e.attackName=null;
    if(!airborne){e.z=0;e.vz=0;}
    var broke=S.flow&&o.byPlayer&&e.hp>0&&
      addStructure(S,e,(o.structure||10)*
        (arenaOnly(S)&&e.role==='armor'?.65:1));
    if(arenaOnly(S)&&e.role==='blocker'&&o.byPlayer&&e.hp>0&&!broke)
      e.blockT=.85; /* guard up after eating one */
    e.vx=(o.dir||1)*(o.knockback||150);
    if(e.hp<=0){
      e.mode='dead';e.deadT=0;S.knockdowns++;
      ev(S,'knockdown',e.x,e.y,{heavy:!!o.heavy,dir:o.dir,kind:o.attack||null});
    }else if(broke){
      /* BROKEN stands open; addStructure set mode/t already */
      e.z=0;e.vz=0;e.vx=(o.dir||1)*60;
    }else if(o.launch){
      /* LAUNCHER: enemy enters 'air' - falls under gravity, can be
         juggled, and lands as a knockdown. */
      e.mode='air';e.t=0;e.vz=o.launch.vz;
      e.vx=(o.dir||1)*o.launch.vx;e.z=Math.max(e.z,20);
      e.thrownHit={}; /* reuse the thrownHit bookkeeping so a juggle
         hit never double-counts an enemy already tagged this swing */
      setHitstop(S,ARENA_HITSTOP.launch);
      ev(S,'launch',e.x,e.y-120,{heavy:true,dir:o.dir,kind:o.attack||null,
        hitstop:ARENA_HITSTOP.launch/60});
    }else if(o.knockdown){
      e.mode='down';e.t=.95;S.knockdowns++;
      setHitstop(S,ARENA_HITSTOP.knockdown);
      ev(S,'knockdown',e.x,e.y,{heavy:!!o.heavy,dir:o.dir,kind:o.attack||null,
        hitstop:ARENA_HITSTOP.knockdown/60});
    }else{
      e.mode='hurt';e.t=(o.stun||.36)*
        Math.max(.45,1-.16*Math.max(0,(e.mashHits||1)-1));
      setHitstop(S,(ARENA_FRAME_DATA[o.attack]||{}).hitstop);
      ev(S,'hit',e.x,e.y-120,{heavy:!!o.heavy,dir:o.dir,kind:o.attack||null,
        hitstop:arenaOnly(S)?((ARENA_FRAME_DATA[o.attack]||{}).hitstop||0)/60:
          (FRAME_DATA[o.attack]||{}).hitstop});
    }
    return true;
  }
  /* v230 D.L. phantom Runner: staged two-character sheets must
     never outlive their action. Orphan held/holding states
     (interruption, Agent arrival, target gone) clean up here
     every substep so exactly one Runner is ever drawn. */
  function cleanupStaged(S){
    var p=S.player;
    if(p.mode==='holding'){
      var e=enemyById(S,p.heldId);
      if(!e||e.mode!=='held'){p.heldId=null;p.holdT=0;p.mode='free';}
    }
    if(p.mode==='armCatch'){
      var ae=enemyById(S,p.armCatchId);
      if(!ae||ae.mode!=='armcaught'){
        p.armCatchId=null;p.armCatchT=0;p.armCounter=null;p.mode='free';}}
    S.enemies.forEach(function(e){
      if(e.mode==='armcaught'&&p.armCatchId!==e.id){
        e.mode='recover';e.t=.45;e.cooldown=Math.max(e.cooldown,.9);}
      if(e.mode==='held'&&p.heldId!==e.id){
        e.mode='chase';e.z=0;e.cooldown=Math.max(e.cooldown,.6);}
      if(e.mode==='decoy'&&!(S.board4&&S.board4.decoyNoise)){
        e.mode='chase';e.decoyT=null;}
    });
  }
  function releaseHeld(S,cooldown){
    var e=enemyById(S,S.player.heldId);
    if(e&&e.mode==='held'){
      e.mode='chase';e.z=0;e.cooldown=Math.max(e.cooldown,cooldown||.6);
    }
    S.player.heldId=null;S.player.holdT=0;
  }
  /* v230 D.L.: LINES hack completed while an enforcer attacked
     at the terminal. Any landed/blocked hit interrupts, drops
     progress, and locks re-hack briefly. */
  function interruptHack(S){
    var b=S.board4;if(!b)return;
    if(b.hacking&&b.hackId>=0&&b.lines[b.hackId])
      b.lines[b.hackId].progress=
        Math.max(0,b.lines[b.hackId].progress-.35);
    b.hacking=false;b.hackLockT=Math.max(b.hackLockT||0,1.6);
  }
  /* v323 arm-catch: faced HIGH enforcer punch caught on BLOCK
     (perfect parry window or held). One buffered PUNCH/KICK/
     GRAB press auto-executes; no release/timing sequence. */
  function endArmCatch(S,counter){
    var p=S.player,e=enemyById(S,p.armCatchId);
    p.armCatchId=null;p.armCatchT=0;p.armCounter=null;p.armCounterT=0;
    p.counterBuffer=null;p.counterBufferT=0;p.blocking=false;
    if(p.mode==='armCatch')p.mode='free';
    if(!e||e.mode!=='armcaught')return false;
    e.armCatchCd=FLOW.armCatch.immunity;
    if(!counter){
      e.mode='recover';e.t=.45;e.attackName=null;
      e.cooldown=Math.max(e.cooldown,.9);p.blockT=.11;
      S.banner='ARM RELEASED';S.bannerT=.7;return true;}
    var c=FLOW.armCatch[counter]||FLOW.armCatch.punch;
    p.face=e.x>=p.x?1:-1;p.flowPose='parry';p.flowPoseT=.35;
    p.combo=1;p.comboT=.5;S.combo.count++;
    S.combo.t=S.combo.window;
    S.combo.best=Math.max(S.combo.best,S.combo.count);
    S.flowStats.armCounters=(S.flowStats.armCounters||0)+1;
    if(counter==='grab'){
      e.mode='thrown';e.vx=p.face*545;e.vz=365;e.z=28;
      e.thrownHit={};e.wallHit=false;e.face=p.face;
      hurtEnemy(S,e,c.dmg,{dir:p.face,knockback:c.knockback,
        byPlayer:true,heavy:true,structure:c.structure,
        attack:'grab'});
      if(e.mode!=='dead'&&e.mode!=='broken'){
        e.mode='thrown';e.vx=p.face*545;e.vz=365;e.z=28;}
    }else hurtEnemy(S,e,c.dmg,{dir:p.face,
      knockback:c.knockback,byPlayer:true,heavy:true,
      structure:c.structure,attack:counter});
    S.banner='COUNTER — '+counter.toUpperCase();S.bannerT=.9;
    ev(S,'armCounter',e.x,e.y-130,{heavy:true,dir:p.face,
      kind:counter});
    return true;
  }
  function startArmCatch(S,attacker,perfect,dir){
    var p=S.player;
    p.parryT=0;p.blockT=0;p.vx=0;p.mode='armCatch';
    p.armCatchId=attacker.id;p.armCatchT=FLOW.armCatch.window;
    p.armCatchPerfect=!!perfect;p.flowPose='parry';
    p.flowPoseT=FLOW.armCatch.window;
    p.invuln=Math.max(p.invuln,.55);
    p.armCounter=p.counterBufferT>0?p.counterBuffer:null;
    p.armCounterT=p.armCounter?FLOW.armCatch.execute:0;
    p.counterBuffer=null;p.counterBufferT=0;
    attacker.attackName=null;attacker.didHit=true;
    attacker.mode='armcaught';attacker.t=FLOW.armCatch.window;
    attacker.vx=0;attacker.face=-p.face;
    attacker.x=clamp(p.x+p.face*62,bMin(S),bMax(S));
    attacker.y=p.y;attacker.z=0;
    if(perfect){
      p.focus=Math.min(FOCUS.max,p.focus+FLOW.parryFocus);
      S.combo.count++;S.combo.t=S.combo.window;
      S.combo.best=Math.max(S.combo.best,S.combo.count);
      S.flowStats.parries++;if(S.auto)S.autoStats.parries++;
      if(addStructure(S,attacker,FLOW.armCatch.perfectStructure)){
        /* broke on the catch: takedown opens, no counter */
        p.armCatchId=null;p.armCatchT=0;p.armCounter=null;
        p.mode='free';p.blocking=false;return true;}
    }else{
      p.structure=Math.min(FLOW.playerStructureMax,
        p.structure+FLOW.armCatch.heldStructure);
      p.structureT=0;}
    S.flowStats.armCatches=(S.flowStats.armCatches||0)+1;
    S.banner='ARM CAUGHT — PUNCH / KICK / GRAB COUNTER';
    S.bannerT=.65;setHitstop(S,4); /* ~.06s */
    ev(S,'armCatch',p.x+p.face*46,p.y-130,
      {heavy:true,dir:dir,perfect:!!perfect});
    updatePoses(S);return true;
  }
  function damagePlayer(S,dmg,fromX,knockdown,attacker){
    var p=S.player;
    if(S.status!=='fighting'||p.invuln>0||p.mode==='down'||
      p.mode==='getup')return false;
    var dir=p.x>=fromX?1:-1;
    if(S.board4)interruptHack(S);
    var tell=attacker?attacker.tell:null; /* v225 tells all fight boards */
    if(tell==='GRAB'&&p.blocking){
      S.banner='GRAB — BLOCK WON\'T STOP IT. DASH TO AVOID';
      S.bannerT=1.1; /* falls through: unblockable */
    }else
    /* v348 two-way block: holding BLOCK turns you to the
       attacker, either side - block/parry/arm-catch/grab
       counter all work left and right. GRAB tell above stays
       unblockable. */
    if(p.blocking&&p.mode==='free'){
      if(Math.abs(fromX-p.x)>4)p.face=fromX>=p.x?1:-1;
      /* FLOW parry: a faced hit inside the tap window deflects -
         no damage, attacker staggers and their structure jumps,
         combo survives. Late/held block is a normal block, but
         blocked hits build the Runner's structure. */
      var armCatchOK=S.flow&&tell==='HIGH'&&attacker&&
        (attacker.kind==='enforcer'||attacker.kind==='enforcer1'||attacker.kind==='enforcer2')&&
        attacker.attackName==='punch1'&&!(attacker.armCatchCd>0)&&
        (p.parryT>0||p.structure+FLOW.armCatch.heldStructure<
          FLOW.playerStructureMax);
      if(armCatchOK)return startArmCatch(S,attacker,p.parryT>0,dir);
      if(S.flow&&p.parryT>0&&tell!=='LOW'&&attacker&&attacker.kind!=='agent'){
        p.parryT=0;p.blockT=.18;p.vx=dir*90;p.flowPose='parry';p.flowPoseT=.35;
        p.invuln=Math.max(p.invuln,.25);
        p.focus=Math.min(FOCUS.max,p.focus+FLOW.parryFocus);
        S.combo.count++;S.combo.t=S.combo.window;
        S.combo.best=Math.max(S.combo.best,S.combo.count);
        S.flowStats.parries++;if(S.auto)S.autoStats.parries++;
        attacker.attackName=null;attacker.didHit=true;
        attacker.flowPose='parried';attacker.flowPoseT=.65;
        if(!addStructure(S,attacker,FLOW.parryStructure)){
          attacker.mode='recover';attacker.t=.65;
          attacker.cooldown=Math.max(attacker.cooldown,.9);
          attacker.vx=-dir*190;
        }
        ev(S,'parry',p.x+p.face*46,p.y-130,{heavy:true,dir:dir});
        return true;
      }
      p.vx=dir*170;p.blockT=arenaOnly(S)?
        (tell==='LOW'?ENEMY_FRAME_DATA.kick.blockstun:
          ENEMY_FRAME_DATA.punch.blockstun)/60:.15;ev(S,'block',p.x+p.face*40,p.y-120,{dir:dir});
      if(tell==='LOW'){S.banner='LOW — BLOCKED, BUT DASH AVOID IS CLEANER';
        S.bannerT=.9;}
      if(S.flow){
        p.structure=Math.min(FLOW.playerStructureMax,
          p.structure+FLOW.blockStructure*(tell==='LOW'?1.6:1));
        p.structureT=0;
        if(p.structure>=FLOW.playerStructureMax){
          p.structure=0;p.blocking=false;p.mode='hurt';p.flowPose='guardbreak';p.flowPoseT=FLOW.guardBreakStun;
          p.t=FLOW.guardBreakStun;p.invuln=Math.max(p.invuln,.9);
          S.flowStats.guardBreaks++;
          S.banner='GUARD BROKEN';S.bannerT=1.1;
          ev(S,'guardBreak',p.x,p.y-150,{heavy:true,dir:dir});
        }
      }
      return true;
    }
    if(S.board4)interruptHack(S); /* hit interrupts the hack */
    p.hp=Math.max(0,p.hp-dmg);p.combo=0;p.comboT=0;p.attack=null;
    p.buffer=null;p.blocking=false;
    /* taking a hit breaks the combo chain and feeds focus - you
       get a panic button when you are losing, which is when you
       need it. */
    S.combo.count=0;S.combo.t=0;
    p.focus=Math.min(FOCUS.max,p.focus+FOCUS.perHitTaken);
    if(p.mode==='holding')releaseHeld(S,.8);
    p.vx=dir*(knockdown?280:170);p.z=0;p.vz=0;
    if(p.hp<=0){
      p.mode='down';p.t=99;S.status='lost';S.endT=0;
      S.banner=S.board4?'CAUGHT':'SIMULATION ENDED';S.bannerT=2;
      ev(S,'lose',p.x,p.y);
    }else if(knockdown){
      p.mode='down';p.t=.85;p.invuln=1.7;
      ev(S,'knockdown',p.x,p.y,{heavy:true,dir:dir});
    }else{
      p.mode='hurt';p.t=.30;p.invuln=.7;
      ev(S,'hurt',p.x,p.y-120,{dir:dir});
    }
    return true;
  }
  function startAttack(S,move){
    var p=S.player,a={t:0,hitIds:{}};
    Object.keys(move).forEach(function(k){a[k]=move[k];});
    p.attack=a;p.buffer=null;
    if(p.mode!=='air')p.mode='attack';
    ev(S,'swing',p.x+p.face*50,p.y-120);
    updatePoses(S);
    return true;
  }
  /* DASH: a committed forward slip with i-frames. Cannot dash while
     blocking, mid-attack, or on cooldown - it is a dodge, not a walk. */
  function startDash(S,dir,dy){
    var p=S.player;
    if(!canUse()||!S||S.status!=='fighting')return false;
    if(p.mode!=='free'||p.blocking||p.dashCd>0)return false;
    dir=dir===-1?-1:dir===1?1:p.face;
    p.mode='dash';p.t=DASH.dur;p.dashAvoided=false;
    p.dashIFrameT=arenaOnly(S)?ARENA_DASH.invuln:0;
    p.invuln=Math.max(p.invuln,arenaOnly(S)?ARENA_DASH.invuln:DASH.invuln);
    /* lane dodge (Cliff v183): up/down flick dashes a lane over */
    if(dy)p.y=clamp(p.y+dy*46,ARENA.minY,ARENA.maxY);
    p.vx=(dy&&dir===p.face&&arguments.length>2&&!arguments[3])?0:dir*DASH.dist/DASH.dur;
    if(!dy)p.face=dir;
    /* arena cooldown counts from dash END (set there) */
    if(!arenaOnly(S))p.dashCd=DASH.cd;
    p.combo=0;p.comboT=0;
    ev(S,'dash',p.x,p.y,{dir:dir});
    updatePoses(S);
    return true;
  }
  /* v322: every enforcer he could dive at from the hang. */
  function wireCandidates(S){
    if(!arenaOnly(S))return [];
    var p=S.player;
    return S.enemies.filter(function(e){
      return vulnerable(e)&&e.z<=35&&
        Math.abs(e.x-p.x)<=WIRE_FU.range&&
        Math.abs(e.y-p.y)<=WIRE_FU.lane;
    }).sort(function(a,b){
      return (Math.abs(a.x-p.x)+Math.abs(a.y-p.y)*2)-
        (Math.abs(b.x-p.x)+Math.abs(b.y-p.y)*2);});
  }
  /* v322 charge equation, one source for HUD/draw/damage. */
  function wireCharge(t){
    var frac=clamp((+t||0)/WIRE_FU.hang,0,1);
    return {frac:frac,
      dmg:Math.round(WIRE_FU.baseDmg+
        (WIRE_FU.fullDmg-WIRE_FU.baseDmg)*frac),
      structure:Math.round(WIRE_FU.baseStructure+
        (WIRE_FU.fullStructure-WIRE_FU.baseStructure)*frac),
      knockdown:(+t||0)>=WIRE_FU.knockdownAt};
  }
  function wireRechargeLeft(p){
    return Math.max(0,(WIRE_FU.cost-(p.wireStamina||0))/
      WIRE_FU.regen);
  }
  function selectWireTarget(S,id){
    var p=S.player;
    var ok=wireCandidates(S).some(function(e){return e.id===id;});
    if(!ok)return false;
    p.wireTargetId=id;
    var e=enemyById(S,id);
    if(e)p.face=e.x>=p.x?1:-1;
    ev(S,'wireSelect',p.x,p.y,{targetId:id});
    return true;
  }
  function cycleWireTarget(S,dir){
    var p=S.player,list=wireCandidates(S).slice()
      .sort(function(a,b){return a.x-b.x||a.y-b.y;});
    if(!list.length){p.wireTargetId=null;return false;}
    var i=-1;
    list.forEach(function(e,j){if(e.id===p.wireTargetId)i=j;});
    var n=list[(i+(dir<0?-1:1)+list.length)%list.length];
    return selectWireTarget(S,n.id);
  }
  function wirePreview(S,dir){
    if(!arenaOnly(S))return null;
    var p=S.player;
    dir=(dir===-1||dir===1)?dir:p.face;
    var list=wireCandidates(S);
    /* v338: default target is the nearest man in the flip
       direction, so the dive never silently reverses; only
       fall back to a man behind when nobody is ahead. */
    var e=list.filter(function(c){return (c.x-p.x)*dir>=-40;})[0]||
      list[0]||null;
    var landX=clamp(p.x+dir*WIRE_FU.freeDist,ARENA.minX,ARENA.maxX);
    return {dir:dir,targetId:e?e.id:null,target:e,
      candidates:list,landX:landX,landY:p.y,
      ready:p.mode==='free'&&!p.blocking&&
        p.wireStamina>=WIRE_FU.cost,
      stamina:p.wireStamina,cost:WIRE_FU.cost,
      rechargeLeft:wireRechargeLeft(p)};
  }
  function wireWallRebound(S,manual){
    var p=S.player;
    if(!p.wireFu||p.wireWallUsed)return false;
    p.wireWallUsed=true;
    p.wireDir*=-1;p.face=p.wireDir;p.wirePhase='rebound';
    p.wireStartX=p.x;p.wireStartY=p.y;
    p.wireLandX=clamp(p.x+p.wireDir*330,ARENA.minX,ARENA.maxX);
    p.wireLandY=p.y<420?468:372;p.y=p.wireLandY;
    p.vx=p.wireDir*WIRE_FU.speed;p.vz=Math.max(p.vz,455);
    p.invuln=Math.max(p.invuln,.5);S.flowStats.wireWalls++;
    S.banner='WALL REBOUND — KICK!';S.bannerT=.8;
    ev(S,'wireWall',p.x,p.y,{dir:p.wireDir});updatePoses(S);
    return true;
  }
  function startWireFu(S,opts){
    var p=S.player;
    if(!arenaOnly(S))return flowBanner(S,
      'WIRE FU IS ARENA TEST ONLY FOR NOW');
    if(p.wireFu){
      /* hanging: the button cycles the selected enforcer */
      if(p.wirePhase==='hang'){
        if(cycleWireTarget(S,1))
          return flowBanner(S,'KICK = DIVE');
        return flowBanner(S,'NO TARGET — KICK TO LAND');
      }
      var wallDist=p.wireDir>0?ARENA.maxX-p.x:p.x-ARENA.minX;
      if(wallDist<=WIRE_FU.wallWindow)
        return wireWallRebound(S,true);
      return flowBanner(S,'KICK AT THE TOP');
    }
    if(p.mode!=='free'||p.blocking)return flowBanner(S,
      p.blocking?'RELEASE BLOCK TO WIRE FU':'FINISH YOUR MOVE FIRST');
    if(p.wireStamina<WIRE_FU.cost)return flowBanner(S,
      'WIRE FU RECHARGING — '+
      wireRechargeLeft(p).toFixed(1)+'s');
    var dir=(opts&&(opts.dir===-1||opts.dir===1))?opts.dir:p.face;
    var pv=wirePreview(S,dir);
    /* one use empties the meter; ~6s grounded to recharge */
    p.wireStamina=0;p.wireRegenT=WIRE_FU.regenDelay;
    p.mode='air';p.wireFu=true;p.wirePhase='vault';p.wireT=0;
    p.wireChargeT=0;p.wireSelectLatch=0;p.wireAntiAirId=null;
    p.wireDir=dir;p.wireWallUsed=false;p.wireHangUsed=false;
    p.wireTargetId=pv.targetId;p.wireStartX=p.x;p.wireStartY=p.y;
    p.wireLandX=pv.landX;p.wireLandY=pv.landY;
    p.wireCrossed=false;
    p.wireWallPrompt=false;p.face=dir;p.z=1;p.vz=WIRE_FU.vz;
    p.vx=dir*clamp(Math.abs(pv.landX-p.x)/.60,300,460);
    p.invuln=Math.max(p.invuln,.62);
    p.combo=0;p.comboT=0;S.flowStats.wireFlips++;
    S.banner=pv.targetId!=null?'':'NO TARGET IN RANGE';
    S.bannerT=pv.targetId!=null?0:.8;
    ev(S,'wireFu',p.x,p.y,{dir:dir,targetId:pv.targetId});
    updatePoses(S);
    return true;
  }
  function startWireKick(S){
    var p=S.player;
    if(!arenaOnly(S)||!p.wireFu||p.attack)return false;
    var e=p.wireTargetId!=null?enemyById(S,p.wireTargetId):null;
    if(e&&(e.mode==='dead'||!vulnerable(e)))e=null;
    if(e)p.face=e.x>=p.x?1:-1;
    var counter=p.wireCounterT>0;
    var ch=wireCharge(p.wirePhase==='hang'?p.wireT:0);
    var move=arenaMove(JUMPKICK);
    move.name='wireKick';move.pose='jumpKick';move.dur=1;
    move.hitAt=.02;move.hitEnd=.55;move.range=150;move.lane=58;
    move.dmg=Math.min(32,ch.dmg+(counter?WIRE_FU.counterDmg:0));
    move.wireStructure=ch.structure;
    move.wireCharge=ch.frac;
    move.knockdown=ch.knockdown;
    move.knockback=ch.knockdown?460:350;move.heavy=true;
    move.wireCounter=counter;
    p.wirePhase='dive';p.wireDir=p.face;p.wireDiveT=0;
    /* dive AT the selected enforcer, not straight ahead */
    /* v338: close target = short dive onto him. The old forced
       300px/s minimum overshot a man already under the hang. */
    p.vx=e?clamp((e.x-p.x)/.32,-WIRE_FU.diveSpeed,WIRE_FU.diveSpeed)
      :p.face*WIRE_FU.diveSpeed;
    if(e&&Math.abs(e.x-p.x)>120&&Math.abs(p.vx)<300)
      p.vx=p.face*300;
    p.vz=Math.min(p.vz,-260);
    p.invuln=Math.max(p.invuln,.35);S.flowStats.wireKicks++;
    if(counter){S.flowStats.wireCounters++;p.wireCounterT=0;
      S.banner='REBOUND KICK!';S.bannerT=.7;}
    else{S.banner=ch.knockdown?'KNOCKDOWN!':'';
      S.bannerT=ch.knockdown?.7:0;}
    ev(S,'wireKick',p.x,p.y,{dir:p.face,heavy:counter});
    return startAttack(S,move);
  }
  /* BURST: spends a full FOCUS meter to damage + knock back every
     enemy in range. Gives i-frames for the animation so it is a
     true panic button. */
  function startBurst(S){
    var p=S.player;
    if(!canUse()||!S||S.status!=='fighting')return false;
    var cost=arenaOnly(S)?ARENA_COMBAT.focusSpend:FOCUS.burstCost;
    if(p.focus<cost||p.mode!=='free'||p.blocking){
      if(arenaOnly(S))return flowBanner(S,
        'FOCUS '+Math.floor(p.focus)+'/'+cost+' — LAND HITS, PARRY OR AVOID');
      return false;}
    p.focus-=cost;if(arenaOnly(S))S.flowStats.focusSpends++;
    p.mode='burst';p.t=.42;
    p.invuln=Math.max(p.invuln,.42);
    S.enemies.forEach(function(e){
      if(e.mode==='dead'||e.mode==='held')return;
      var dx=Math.abs(e.x-p.x);
      if(dx>FOCUS.burstRange)return;
      hurtEnemy(S,e,FOCUS.burstDmg,{dir:e.x>=p.x?1:-1,
        knockback:FOCUS.burstKnock,knockdown:FOCUS.burstKnockdown,
        byPlayer:true,heavy:true,noFocus:true});
    });
    setHitstop(S,ARENA_HITSTOP.burst);
    ev(S,'burst',p.x,p.y-100,{heavy:true,hitstop:ARENA_HITSTOP.burst/60});
    updatePoses(S);
    return true;
  }
  function throwHeld(S,dir){
    var p=S.player,e=enemyById(S,p.heldId);
    if(!e)return false;
    /* dir: absolute 1 right / -1 left / 0 up-arc; unspecified
       means FORWARD = p.face (v159: defaulting to 1 threw the
       held NPC right/backwards when facing left). Up-arc trades
       distance for height so a thrown enforcer clears the pack and
       lands behind them - a positioning throw, not just a finisher. */
    dir=(dir===-1||dir===0||dir===1)?dir:p.face;
    p.throwKind=e.kind; /* v294 staged-sheet gender gate */
    p.heldId=null;p.holdT=0;p.mode='throw';p.t=.36;
    var vx=dir===0?p.face*180:dir*545;
    var vz=dir===0?560:365;
    e.mode='thrown';e.vx=vx;e.vz=vz;e.z=28;e.thrownHit={};e.wallHit=false;
    e.face=dir===0?p.face:dir;
    ev(S,'throw',e.x,e.y-100,{heavy:true,dir:dir===0?p.face:dir});
    updatePoses(S);
    return true;
  }
  function throwDecoy(S){
    var p=S.player,b=S.board4;
    if(!b||p.mode!=='free'||p.blocking||b.decoyProj)return false;
    if(b.decoys<=0){S.banner='NO SCRAMBLERS';S.bannerT=1.0;
      ev(S,'noDecoys',p.x,p.y-120);return false;}
    b.decoys--;
    /* v159 (D.L.): fighting boards - decoy pulls regardless of
       proximity, close or far. Boards 1/3 keep the 150px rule. */
    b.decoyProj={x0:p.x,y:p.y,
      x1:clamp(p.x+p.face*DECOY.dist,bMin(S),bMax(S)),t:0,pull:true};
    ev(S,'decoy',p.x,p.y-80,{dir:p.face});
    updatePoses(S);
    return true;
  }
  function updateDecoy(S,dt){
    var b=S.board4;if(!b)return;
    if(b.decoyProj){
      var pr=b.decoyProj;pr.t+=dt/DECOY.flight;
      if(pr.t>=1){
        b.decoyNoise={x:pr.x1,y:pr.y,pull:pr.pull};
        b.decoyProj=null;
        ev(S,'noise',b.decoyNoise.x,b.decoyNoise.y-40);
        if(b.decoyNoise.pull){S.banner='TRACE SCRAMBLED';S.bannerT=1.0;
          S.enemies.forEach(function(e){
          if(e.mode==='chase'||e.mode==='windup'||
              e.mode==='attack'||e.mode==='recover'){
            e.mode='decoy';e.attackName=null;
            /* v230 D.L.: decoy held them forever - decoyT only
               ticked on arrival and v225 separation kept two
               enforcers from ever arriving. Finite hold starts
               at the pulse and ticks wherever they are. */
            e.decoyT=b.throwPlus?DECOY.trap:DECOY.look;
            /* Scramble pulse (D.L. Dec 19): technical weapon - it
               jams their targeting and builds enforcer structure
               (basic 18 / THROW+ 30). Agent lock breaks onto the
               false signal but his structure is never touched. */
            addStructure(S,e,b.throwPlus?30:18);}});}
      }
    }
    if(b.decoyNoise&&!S.enemies.some(function(e){
        return e.mode==='decoy';})&&!b.decoyProj)
      b.decoyNoise=null;
  }
  /* FLOW takedown: finish a BROKEN enforcer in reach. Committed,
     brief i-frames, counts on the chain. */
  function brokenInReach(S){
    var p=S.player,best=null,bestD=1e9;
    S.enemies.forEach(function(e){
      if(e.mode!=='broken')return;
      var d=Math.abs(e.x-p.x)+Math.abs(e.y-p.y)*2;
      if(Math.abs(e.x-p.x)<=FLOW.takedownRange&&
        Math.abs(e.y-p.y)<=90&&d<bestD){bestD=d;best=e;}
    });
    return best;
  }
  function flowBanner(S,msg){
    S.banner=msg;S.bannerT=1.25;
    ev(S,'takedownMiss',S.player.x,S.player.y-140);
    return false;
  }
  function doTakedown(S){
    var p=S.player,e=brokenInReach(S);
    if(S.board4&&!S.flow)return flowBanner(S,
      'XTRIX ARTS UNLOCKS AFTER BOARD 4 — BASIC FIGHT HERE');
    if(!S.flow)return flowBanner(S,
      'XTRIX ARTS OFF — TAP BASIC TO CYCLE TO XTRIX ARTS');
    if(e&&p.blocking)return flowBanner(S,
      'BROKEN — RELEASE BLOCK, THEN TAKEDOWN');
    if(e&&p.mode!=='free')return flowBanner(S,
      'BROKEN — FINISH YOUR MOVE, THEN TAKEDOWN');
    if(!e){
      var broken=null,bestPct=0;
      S.enemies.forEach(function(en){
        if(en.mode==='broken'&&!broken)broken=en;
        if(en.mode!=='dead'&&en.kind!=='agent')
          bestPct=Math.max(bestPct,
            Math.round(100*(en.structure||0)/(en.structureMax||100)));
      });
      if(broken){
        var far=Math.abs(broken.x-p.x)>FLOW.takedownRange;
        var lane=Math.abs(broken.y-p.y)>90;
        return flowBanner(S,'BROKEN — '+(far&&lane?
          'GET CLOSER + SAME LANE':far?'GET CLOSER':'SAME LANE'));
      }
      return flowBanner(S,'BREAK STRUCTURE FIRST — '+bestPct+'%');
    }
    p.face=e.x>=p.x?1:-1;
    p.x=clamp(e.x-p.face*46,bMin(S),bMax(S));p.y=e.y;
    var tdDur=arenaOnly(S)?ARENA_COMBAT.takedownDur:FLOW.takedownDur;
    p.takedownKind=e.kind; /* v294 staged-sheet gender gate */
    p.mode='takedown';p.t=tdDur;
    p.invuln=Math.max(p.invuln,tdDur+.15);
    if(arenaOnly(S)){S.banner='TAKEDOWN';S.bannerT=1.0;}
    p.combo=0;p.comboT=0;
    S.flowStats.takedowns++;
    setHitstop(S,ARENA_FRAME_DATA.takedown.hitstop);
    hurtEnemy(S,e,999,{dir:p.face,knockback:260,knockdown:true,
      byPlayer:true,heavy:true,structure:0});
    ev(S,'takedown',e.x,e.y-120,{heavy:true,dir:p.face,
      zoom:arenaOnly(S)?1.16:1,hitstop:arenaOnly(S)?
        ARENA_FRAME_DATA.takedown.hitstop/60:FRAME_DATA.takedown.hitstop});
    updatePoses(S);
    return true;
  }
  /* FLOW target-switch: chain alive, next strike steps to the
     nearest other enforcer (windups first) instead of whiffing. */
  function flowSwitch(S){
    var p=S.player;
    if(!S.flow||S.combo.count<1)return false;
    /* v143 intent guard (Cliff review, improved): FLOW switching
       is the capability's identity, so it still flows - but it
       never abandons a target whose structure is nearly broken
       (finish the break), and never switches backward to a
       non-threatening enforcer behind the Runner. A windup
       behind still gets answered. */
    var cur=null,threat=false;
    S.enemies.forEach(function(e){
      if(e.id===p.lastHitId&&vulnerable(e)&&e.z<=20&&
        (e.structure||0)>=(e.structureMax||100)*.75&&
        Math.abs(e.x-p.x)<=130&&Math.abs(e.y-p.y)<=50)cur=e;
      if(e.id!==p.lastHitId&&(e.mode==='windup'||e.mode==='attack')&&
        Math.abs(e.x-p.x)<=FLOW.switchRange&&Math.abs(e.y-p.y)<=90)
        threat=true;
    });
    if(cur&&!threat)return false;
    var best=null,bestScore=1e9;
    S.enemies.forEach(function(e){
      if(e.id===p.lastHitId||!vulnerable(e)||e.z>20)return;
      var dx=Math.abs(e.x-p.x),dy=Math.abs(e.y-p.y);
      if(dx>FLOW.switchRange||dy>90)return;
      if((e.x-p.x)*p.face<-30&&e.mode!=='windup'&&
        e.mode!=='attack')return; /* no backward flow */
      var score=dx+dy*2-((e.mode==='windup'||e.mode==='attack')?160:0);
      if(score<bestScore){bestScore=score;best=e;}
    });
    if(!best)return false;
    var dir=best.x>=p.x?1:-1;
    var want=clamp(best.x-dir*72,bMin(S),bMax(S));
    var step=clamp(want-p.x,-FLOW.switchStep,FLOW.switchStep);
    if(Math.abs(step)<24&&Math.abs(best.y-p.y)<20)return false;
    p.x=clamp(p.x+step,bMin(S),bMax(S));
    p.y=clamp(p.y+clamp(best.y-p.y,-40,40),ARENA.minY,ARENA.maxY);
    p.face=dir;S.flowStats.switches++;p.flowPose='flowstep';p.flowPoseT=.30;
    ev(S,'flowSwitch',p.x,p.y-120,{dir:dir});
    return true;
  }
  /* v194 routes: directional / held variants from existing
     poses. dir: 1 forward, -1 back, 0 neutral (relative facing);
     lane: -1 up / 1 down. Held = slower, heavier, more structure. */
  function routeMove(S,name,opts){
    opts=opts||{};var p=S.player;
    var base=name==='kick'?KICK:PUNCHES[1],m={};
    Object.keys(base).forEach(function(k){m[k]=base[k];});
    m.combo=0;
    if(opts.held){
      if(name==='kick'){m.name='heavyKick';m.pose='kick';m.dur=.56;
        m.hitAt=.24;m.hitEnd=.40;m.cancelAt=.56;m.dmg=20;m.range=126;
        m.knockback=430;m.knockdown=true;m.heavy=true;m.stun=.7;}
      else{m.name='heavyPunch';m.pose='punch3';m.dur=.50;m.hitAt=.20;
        m.hitEnd=.34;m.cancelAt=.50;m.dmg=17;m.range=106;
        m.knockback=300;m.heavy=true;m.stun=.65;}
      S.flowStats.routes++;return arenaOnly(S)?arenaMove(m):m;
    }
    if(name==='punch'&&opts.dir===1){m.name='palm';m.pose='punch1';
      m.dur=.36;m.hitAt=.11;m.hitEnd=.23;m.cancelAt=.27;m.dmg=10;
      m.range=116;m.lunge=150;m.knockback=240;S.flowStats.routes++;}
    else if(name==='punch'&&opts.dir===-1){m.name='elbow';
      m.pose='punch2';m.dur=.34;m.hitAt=.07;m.hitEnd=.17;
      m.cancelAt=.24;m.dmg=11;m.range=84;m.lunge=-30;
      m.knockback=280;m.stun=.55;S.flowStats.routes++;}
    else if(opts.lane){m.name='sweep';m.pose='kick';m.dur=.46;
      m.hitAt=.14;m.hitEnd=.28;m.cancelAt=.46;m.dmg=11;m.range=112;
      m.lane=44;m.knockdown=true;m.knockback=200;
      S.flowStats.routes++;}
    else if(name==='kick'&&opts.dir===1){m.name='knee';m.pose='kick';
      m.dur=.38;m.hitAt=.10;m.hitEnd=.21;m.cancelAt=.38;m.dmg=14;
      m.range=88;m.lunge=120;m.knockback=260;S.flowStats.routes++;}
    else if(name==='kick'&&opts.dir===-1){m.name='sweep';
      m.pose='kick';m.dur=.46;m.hitAt=.14;m.hitEnd=.28;m.cancelAt=.46;
      m.dmg=12;m.range=104;m.knockdown=true;S.flowStats.routes++;}
    return arenaOnly(S)?arenaMove(m):m;
  }
  /* v348 TAP TAP KICK finisher: launching kick ending the
     simple tap sequence, every fight board. */
  function comboKick(S){
    var m={name:'kick',pose:'kick',combo:0,dur:.52,hitAt:.14,
      hitEnd:.30,cancelAt:.52,dmg:16,range:118,lane:52,
      knockback:340,knockdown:true,heavy:true,stun:.7,lunge:120,
      launch:{vx:300,vz:430},sound:'kick'};
    return arenaOnly(S)?arenaMove(m,'kick'):m;
  }
  function nearProp(S){return null;} /* v345 baton removed */
  function pickupWeapon(S){return false;}
  function throwWeapon(S){return false;}
  function updateProps(S,dt){}
  function simAllowed(S){
    return canUse()||(S&&((S.rooftop&&rooftopUnlocked())||
      (S.board4&&board4Unlocked())));
  }
  function action(S,name,opts){
    if(!simAllowed(S)||!S)return false;
    var p=S.player;
    if(S.status!=='fighting'||S.intermission>0){
      if(name==='flowToggle'||name==='takedown'||name==='tap')
        return flowBanner(S,S.intermission>0?'WAVE CLEAR — NEXT WAVE INCOMING':
          S.status==='won'?'SIMULATION CLEAR — RESTART TO FIGHT AGAIN':
          'SIMULATION ENDED — RESTART TO FIGHT AGAIN');
      return false;
    }
    if(S.board4)S.board4.hacking=false;
    if(name==='autoToggle'){
      if(S.board4||S.rooftop)return flowBanner(S,'AUTO IS ARENA TEST ONLY');
      /* cycle AUTO -> FLOW -> BASIC -> AUTO for comparison */
      if(S.auto){S.auto=false;S.flow=true;S.autoEngage=0;
        S.banner='XTRIX ARTS — MANUAL FIGHT';}
      else if(S.flow){S.flow=false;S.banner='BASIC — MANUAL FIGHT';}
      else{S.auto=true;S.flow=true;
        S.banner='AUTO — TAP TO FIGHT, SPECIALS ARE BUTTONS';}
      S.bannerT=1.4;ev(S,'flowToggle',p.x,p.y-140);return true;
    }
    if(name==='tap'){
      if(S.board4||S.rooftop)return false;
      S.auto=true;S.flow=true;S.autoEngage=3;
      S.autoStats.taps++;
      S.banner='AUTO FIGHT';S.bannerT=.7;
      ev(S,'flowToggle',p.x,p.y-140);return true;
    }
    if(name==='flowToggle'){
      if((S.board4||S.rooftop)&&!S.flow&&!S.flowLearned)return flowBanner(S,
        'XTRIX ARTS UNLOCKS AFTER BOARD 4 — BASIC FIGHT HERE');
      S.auto=false;S.autoEngage=0;S.flow=!S.flow;
      S.banner=S.flow?'XTRIX ARTS ON — BREAK STRUCTURE, THEN TAKEDOWN':
        'XTRIX ARTS OFF — BASIC FIGHT';S.bannerT=1.25;
      ev(S,'flowToggle',p.x,p.y-140);
      return true;
    }
    if(name==='takedown')return doTakedown(S);
    if(S.flow&&(name==='punch'||name==='kick'||name==='grab')){
      if(p.mode==='armCatch'){
        if(!p.armCounter){p.armCounter=name;
          p.armCounterT=FLOW.armCatch.execute;}
        return true;}
      if(p.blocking&&p.mode==='free'){
        p.counterBuffer=name;
        p.counterBufferT=FLOW.armCatch.buffer;return true;}}
    if(name==='dash')return startDash(S,opts&&opts.dir,opts&&opts.dy,opts&&opts.dir);
    if(name==='wirefu')return startWireFu(S,opts);
    if(name==='wireSelect'){
      if(!arenaOnly(S)||!p.wireFu||p.wirePhase!=='hang')return false;
      return (opts&&opts.id!=null)?selectWireTarget(S,opts.id)
        :cycleWireTarget(S,(opts&&opts.dir)||1);
    }
    /* Board 4 (D.L. Dec 16): no BURST, no JUMP for now - the
       actions reject cleanly, not just the buttons. The DEV
       test fight keeps both. */
    if(S.board4&&(name==='burst'||name==='jump'))return false;
    if(name==='decoy')return throwDecoy(S);
    if(name==='burst')return startBurst(S);
    if(name==='punch'||name==='kick'){
      /* v348 direction chooses side; no direction = auto-face
         nearest threat. relDir: +1 toward facing (forward
         route), -1 held away (turning route hits that side). */
      var faceBefore=p.face,side=(opts&&(opts.side===-1||opts.side===1))?
        opts.side:0,relDir=side?(side===faceBefore?1:-1):0;
      if((p.mode==='free'||p.mode==='air')&&!p.wireFu){
        if(side)faceSide(S,side,190,60);else autoFace(S,190,60);}
      if(p.mode==='air'){
        if(p.attack)return false;
        if(p.wireFu){
          /* v338: KICK is the dive verb, exactly as prompted.
             PUNCH used to dive too, undocumented. */
          if(name!=='kick')return flowBanner(S,
            'KICK = DIVE');
          return startWireKick(S);}
        p.vx=p.face*305; /* commit to the jump kick */
        return startAttack(S,arenaOnly(S)?arenaMove(JUMPKICK):JUMPKICK);
      }
      if(p.mode==='holding')return throwHeld(S,(opts&&opts.dir));
      if(p.mode==='attack'){
        /* tap through the combo: a press after the hit lands is
           buffered and cancels the recovery into the next hit.
           v194 arena: any punch/kick buffers (route cancels). */
        if(p.attack.t>=p.attack.hitAt){
          if(arenaOnly(S)){p.bufferAction={name:name,opts:opts||{}};
            p.bufferT=ARENA_COMBAT.buffer;S.flowStats.buffered++;
            return true;}
          /* v348 tap sequence buffers on every board:
             TAP TAP TAP and TAP TAP KICK finisher */
          if(name==='punch'&&p.attack.combo&&p.attack.combo<3){
            p.buffer='punch';return true;}
          if(name==='kick'&&p.attack.combo&&p.attack.combo>=1){
            p.buffer='kick';return true;}
        }
        if(arenaOnly(S))return flowBanner(S,
          'TOO EARLY — TAP AS THE HIT LANDS TO BUFFER');
        return false;
      }
      if(p.mode!=='free'||p.blocking){
        if(arenaOnly(S))return flowBanner(S,p.blocking?
          'RELEASE BLOCK TO STRIKE':'FINISH YOUR MOVE FIRST');
        return false;}
      /* FLOW: a strike near a BROKEN enforcer is the takedown */
      if(S.flow&&!(opts&&opts.auto)&&brokenInReach(S))return doTakedown(S);
      flowSwitch(S);
      /* v230 D.L.: NPC on the ground = LOW KICK animation aimed
         at ground level, not a high kick over them. Downed /
         kneeling-BROKEN / getup-low in kick reach triggers the
         low sweep (punch input too); BROKEN takedown above keeps
         priority when FLOW takedown is available. */
      var downed=null;
      if(!p.blocking){
        for(var i=0;i<S.enemies.length;i++){
          var e=S.enemies[i];
          if(e.mode!=='down'&&e.mode!=='broken'&&
             e.mode!=='getup')continue;
          var dx=(e.x-p.x)*p.face,dy=Math.abs(e.y-p.y);
          if(dx<-10||dx>102||dy>34)continue;
          downed=e;break;
        }
      }
      if(downed){
        var stomp={t:0,hitIds:{},name:'lowKick',pose:'sweep',combo:0,
          dur:.46,hitAt:.14,hitEnd:.30,
          cancelAt:.46,
          dmg:name==='kick'?STOMP.dmgKick:STOMP.dmgPunch,sound:'kick',
          range:104,lane:34,knockback:STOMP.knockback,lunge:26,
          stun:STOMP.stun,downPummel:true,heavy:true,lowKick:true};
        p.combo=0;p.comboT=0;
        return startAttack(S,arenaOnly(S)?arenaMove(stomp,'stomp'):stomp);
      }
      /* v348 TAP TAP KICK: kick inside the tap window is the
         finisher, not a plain kick */
      if(name==='kick'&&p.comboT>0&&p.combo>=2){
        p.combo=0;p.comboT=0;return startAttack(S,comboKick(S));}
      /* mid-sequence taps continue TAP TAP TAP - direction
         aims the combo, it does not break it into a route */
      if(opts&&(opts.held||opts.lane||relDir)&&
         !(name==='punch'&&p.comboT>0&&p.combo>=1)){
        var ro={held:!!opts.held,lane:opts.lane||0,
          dir:opts.dir||relDir};
        if(ro.held&&!arenaOnly(S))ro.held=false;
        if(ro.dir||ro.lane||ro.held){p.combo=0;p.comboT=0;
          var rm=routeMove(S,name,ro);
          /* direction+TAP is tap 1 of the sequence */
          if(name==='punch'&&!ro.held)rm.combo=1;
          return startAttack(S,rm);}}
      if(name==='kick'){p.combo=0;p.comboT=0;
        return startAttack(S,arenaOnly(S)?arenaMove(KICK):KICK);}
      var n=p.comboT>0&&p.combo>=1&&p.combo<3?p.combo+1:1;
      if(arenaOnly(S)&&p.weapon&&n===1)
        return startAttack(S,routeMove(S,'punch',{}));
      return startAttack(S,arenaOnly(S)?arenaMove(PUNCHES[n]):PUNCHES[n]);
    }
    if(name==='jump'){
      if(p.blocking)return false;
      if(S.rooftop&&S.roof&&S.roof.phase!=='fight'){
        if(p.mode==='air'&&S.roof.coyote>0){
          p.vz=ROOF.jumpVel;p.vx=Math.max(p.vx,S.roof.runSpeed);
          S.roof.coyote=0;ev(S,'jump',p.x,p.y);return true;}
        if(p.mode!=='free'){S.roof.buffer=.15;return true;}
        p.mode='air';p.z=1;p.vz=ROOF.jumpVel;
        p.vx=p.face>0?S.roof.runSpeed:-245;
        p.combo=0;p.comboT=0;
        ev(S,'jump',p.x,p.y);updatePoses(S);return true;
      }
      if(p.mode!=='free')return false;
      p.mode='air';p.z=1;p.vz=645;p.combo=0;p.comboT=0;
      ev(S,'jump',p.x,p.y);updatePoses(S);
      return true;
    }
    if(name==='grab'){
      if(p.mode==='holding')return throwHeld(S,(opts&&opts.dir));
      if(p.mode!=='free'||p.blocking)return false;
      var best=null,bestD=1e9;
      var gSide=(opts&&(opts.side===-1||opts.side===1))?opts.side:0;
      S.enemies.forEach(function(e){
        if(e.kind==='agent')return; /* you do not grab the Agent */
        if(!(e.mode==='chase'||e.mode==='hurt'||e.mode==='recover'||
          e.mode==='windup')||e.z>10)return;
        if(gSide&&(e.x-p.x)*gSide<-8)return; /* direction picks side */
        var dx=Math.abs(e.x-p.x),dy=Math.abs(e.y-p.y);
        if(dx>84||dy>34)return;
        var d=Math.abs(e.x-p.x)+dy*2;
        if(d<bestD){bestD=d;best=e;}
      });
      if(!best){
        if(arenaOnly(S))return flowBanner(S,
          'GRAB NEEDS THEM CLOSE + SAME LANE — OR A PROP AT YOUR FEET');
        return false;}
      p.face=best.x>=p.x?1:-1;
      p.mode='holding';p.heldId=best.id;p.holdT=2.6;
      if(arenaOnly(S)){S.banner='GRABBED — PUNCH/KICK THROWS HIM';
        S.bannerT=.9;}
      p.combo=0;p.comboT=0;
      best.mode='held';best.vx=0;best.attackName=null;
      placeHeld(S);ev(S,'grab',best.x,best.y-100);updatePoses(S);
      return true;
    }
    if(name==='throw')return p.mode==='holding'?
      throwHeld(S,(opts&&opts.dir)):false;
    return false;
  }
  function placeHeld(S){
    var p=S.player,e=enemyById(S,p.heldId);
    if(!e)return;
    e.x=clamp(p.x+p.face*52,bMin(S),bMax(S));
    e.y=p.y;e.z=16;e.face=-p.face;
  }
  function slide(S,o,dt,friction){
    o.x=clamp(o.x+o.vx*dt,bMin(S),bMax(S));
    o.vx*=Math.max(0,1-(friction||6)*dt);
    if(Math.abs(o.vx)<4)o.vx=0;
  }
  /* playerHits now handles three hit cases on top of the original:
     - air attacks (a.air) can connect at any enemy height (anti-air);
     - ground normals cannot re-hit an airborne enemy (no a.juggle),
       preventing accidental infinite loops;
     - downPummel attacks only hit 'down' enemies.
     Juggle hits do reduced knockback and never re-launch. */
  function playerHits(S){
    var p=S.player,a=p.attack;
    if(!a||a.t<a.hitAt||a.t>a.hitEnd)return;
    S.enemies.forEach(function(e){
      if(a.hitIds[e.id])return;
      if(a.downPummel){
        if(e.mode!=='down'&&e.mode!=='broken'&&
           e.mode!=='getup')return;
      }else{
        if(!vulnerable(e))return;
        if(e.z>20&&!(a.air||a.juggle))return;
        if(e.z>55&&!a.air)return;
      }
      var dx=(e.x-p.x)*p.face;
      /* wire flip kick connects through the pass, even just
         past them - unorthodox angle is the point */
      if(dx<(p.wireFu?-70:10)||dx>a.range||
         Math.abs(e.y-p.y)>a.lane)return;
      a.hitIds[e.id]=true;
      var isJuggle=!a.downPummel&&e.z>20;
      p.lastHitId=e.id;
      hurtEnemy(S,e,a.dmg,{dir:p.wireFu?(e.x>=p.x?1:-1):p.face,
        structure:(a.wireStructure!=null?a.wireStructure:
          (FLOW.hitStructure[a.frameName||a.name]||10))+
          (a.wireCounter?WIRE_FU.counterStructure:0),
        knockback:isJuggle?a.knockback*.4:a.knockback,
        knockdown:!isJuggle&&a.knockdown,
        launch:!isJuggle&&a.launch,
        stun:a.stun,juggle:isJuggle,byPlayer:true,
        heavy:a.heavy,pummel:a.downPummel,attack:a.sound||a.name});
    });
  }
  function endAttack(S){
    var p=S.player,a=p.attack;
    p.attack=null;p.buffer=null;
    if(arenaOnly(S)){p.bufferAction=null;p.bufferT=0;}
    if(a&&a.combo){
      if(a.combo>=3){p.combo=0;p.comboT=0;}
      else{p.combo=a.combo;p.comboT=.5;}
    }
    if(p.mode==='attack')p.mode='free';
  }
  function updatePlayer(S,dt,input){
    var p=S.player;
    p.invuln=Math.max(0,p.invuln-dt);
    p.blockT=Math.max(0,p.blockT-dt);
    p.dashCd=Math.max(0,p.dashCd-dt);
    p.dashIFrameT=Math.max(0,(p.dashIFrameT||0)-dt);
    p.parryT=Math.max(0,(p.parryT||0)-dt);
    p.landT=Math.max(0,(p.landT||0)-dt);
    p.wireCounterT=Math.max(0,(p.wireCounterT||0)-dt);
    p.wireLandT=Math.max(0,(p.wireLandT||0)-dt);
    if(p.counterBufferT>0){p.counterBufferT-=dt;
      if(p.counterBufferT<=0)p.counterBuffer=null;}
    if(arenaOnly(S)&&!p.wireFu&&p.mode!=='air'&&p.z<=0){
      p.wireRegenT=Math.max(0,(p.wireRegenT||0)-dt);
      if(p.wireRegenT<=0)p.wireStamina=Math.min(WIRE_FU.max,
        (p.wireStamina||0)+WIRE_FU.regen*dt);}
    p.flowPoseT=Math.max(0,(p.flowPoseT||0)-dt);
    if(S.flow&&p.structure>0){
      p.structureT+=dt;
      var sDelay=arenaOnly(S)?ARENA_COMBAT.structureDecayDelay:
        FLOW.playerDecayDelay;
      var sRate=arenaOnly(S)&&!p.blocking?
        ARENA_COMBAT.structureDecay:FLOW.playerDecay;
      if(p.structureT>sDelay)
        p.structure=Math.max(0,p.structure-sRate*dt);
    }
    if(p.bufferT>0){p.bufferT-=dt;
      if(p.bufferT<=0)p.bufferAction=null;}
    /* FOCUS slowly decays when you stop pressing the issue, so
       passive play cannot bank a burst forever. */
    if(p.mode==='free'||p.mode==='attack')
      p.focus=Math.max(0,p.focus-FOCUS.decay*dt);
    if(p.comboT>0){p.comboT-=dt;if(p.comboT<=0)p.combo=0;}
    p.moving=false;
    var mx=(typeof input.mx==='number')?clamp(input.mx,-1,1):
      (input.right?1:0)-(input.left?1:0);
    var my=(typeof input.my==='number')?clamp(input.my,-1,1):
      (input.down?1:0)-(input.up?1:0);
    if(p.mode==='free'){
      if(S.board4&&input.hack&&!input.block&&!(S.board4.hackLockT>0)&&
        Math.abs(mx)<.1&&Math.abs(my)<.1&&
        S.board4.phase==='hack'){
        var align=hackAlignment(S);
        var line=align&&align.aligned?align.line:null;
        if(line){
          S.board4.hacking=true;S.board4.hackId=line.id;
          p.face=line.x>=p.x?1:-1;p.blocking=false;
          /* v230: hack cannot finish under a committed attack -
             progress freezes while an enforcer winds up/strikes
             in range; clear them or scramble first. */
          var threatened=S.enemies.some(function(e){
            return (e.mode==='windup'||e.mode==='attack')&&
              Math.abs(e.x-p.x)<170&&Math.abs(e.y-p.y)<60;});
          if(!threatened)
            line.progress=Math.min(1,line.progress+dt/BOARD4.hackDur);
          if(line.progress>=1&&!line.done){
            line.done=true;S.board4.hacked++;S.board4.hacking=false;
            ev(S,'hack',line.x,line.y-120);
            if(S.board4.hacked>=S.board4.lines.length){
              S.board4.phase='escape';S.board4.phone.ringing=true;
              S.banner='LINES HACKED — JACK OUT';S.bannerT=2.2;
              ev(S,'phone',S.board4.phone.x,S.board4.phone.y);
            }else{
              S.banner='LINE '+S.board4.hacked+'/'+
                S.board4.lines.length+' HACKED';S.bannerT=1.2;
            }
          }
          slide(S,p,dt,8);return;
        }
      }
      if(S.board4)S.board4.hacking=false;
      /* FLOW: BLOCK press (not hold) opens the parry window */
      if(S.flow&&input.block&&!p.blocking)p.parryT=FLOW.parryWindow;
      p.blocking=!!input.block;
      if(p.blocking||p.blockT>0){slide(S,p,dt,8);return;}
      if(mx){if(Math.abs(mx)>.25)p.face=mx>0?1:-1;
        var spd=245;
        if(S.rooftop&&S.roof&&S.roof.phase!=='fight'){
          if(mx>0)S.roof.runSpeed=Math.min(ROOF.runMax,
            S.roof.runSpeed+ROOF.runBuild*dt);
          else S.roof.runSpeed=Math.max(ROOF.runStart,
            S.roof.runSpeed-260*dt);
          spd=S.roof.runSpeed;}
        p.x=clamp(p.x+mx*spd*dt,bMin(S),bMax(S));p.moving=true;
        if(S.rooftop&&S.roof&&S.roof.phase==='run'&&
           p.x>roofEdge(S)&&p.x<roofNext(S)-ROOF.ledgeTol){
          p.mode='air';p.z=0;p.vz=0;p.vx=S.roof.runSpeed;
          S.roof.coyote=ROOF.coyote;}}
      if(my){p.y=clamp(p.y+my*155*dt,ARENA.minY,ARENA.maxY);
        p.moving=true;}
      slide(S,p,dt,8);
    }else if(p.mode==='dash'){
      /* committed slip: no steering, no block, i-frames active */
      p.blocking=false;
      p.t-=dt;
      p.x=clamp(p.x+p.vx*dt,bMin(S),bMax(S));
      if(p.t<=0){p.vx=0;
        if(arenaOnly(S)){p.dashCd=ARENA_DASH.cd;
          /* 6f end-lag: no attack/dash, block allowed; a
             successful avoid cancels it (reward the read) */
          if(p.dashAvoided){p.mode='free';p.dashAvoided=false;}
          else{p.mode='dashlag';p.t=ARENA_DASH.endLag;}}
        else p.mode='free';}
    }else if(p.mode==='dashlag'||p.mode==='landlag'){
      if(S.flow&&input.block&&!p.blocking)p.parryT=FLOW.parryWindow;
      p.blocking=!!input.block;
      slide(S,p,dt,8);p.t-=dt;
      if(p.t<=0&&S.status==='fighting')p.mode='free';
    }else if(p.mode==='burst'){
      p.blocking=false;p.t-=dt;slide(S,p,dt,4);
      if(p.t<=0)p.mode='free';
    }else if(p.mode==='attack'){
      p.blocking=false;
      var a=p.attack;a.t+=dt;
      if(a.t<=.14)p.x=clamp(p.x+p.face*a.lunge*dt,bMin(S),bMax(S));
      playerHits(S);
      var connected=Object.keys(a.hitIds).length>0;
      if(arenaOnly(S)&&a.whiffLag&&!a.whiffChecked&&a.t>=a.hitEnd){
        a.whiffChecked=true;
        if(!connected){a.dur+=a.whiffLag/60;a.cancelAt=a.dur;}}
      /* hit-confirm: cancel only if the move connected;
         whiff plays full recovery (jabs lock to 18f) */
      if(arenaOnly(S)&&p.bufferAction&&a.t>=a.cancelAt&&connected){
        var ba=p.bufferAction;p.bufferAction=null;p.bufferT=0;
        p.mode='free';p.attack=null;
        /* v348 buffered tap keeps the sequence count so
           TAP TAP KICK finisher fires from the buffer */
        if(a.combo){p.combo=a.combo;p.comboT=.5;}
        if(ba.name==='punch'&&a.combo&&a.combo<3&&
           !(ba.opts&&(ba.opts.held||ba.opts.lane)))
          startAttack(S,arenaMove(PUNCHES[a.combo+1]));
        else action(S,ba.name,ba.opts);
      }
      else if(p.buffer==='kick'&&a.combo&&a.t>=a.cancelAt&&
          (!arenaOnly(S)||connected)){
        autoFace(S,190,60);p.combo=0;p.comboT=0;
        startAttack(S,comboKick(S));}
      else if(p.buffer==='punch'&&a.combo&&a.combo<3&&a.t>=a.cancelAt&&
          (!arenaOnly(S)||connected)){
        autoFace(S,190,60);
        startAttack(S,arenaOnly(S)?arenaMove(PUNCHES[a.combo+1]):
          PUNCHES[a.combo+1]);}
      else if(a.t>=a.dur)endAttack(S);
    }else if(p.mode==='air'){
      p.blocking=false;
      if(p.attack){
        p.attack.t+=dt;playerHits(S);
        if(p.attack.t>=p.attack.dur)p.attack=null;
      }else if(mx&&!p.wireFu&&S.rooftop&&S.roof&&S.roof.phase!=='fight'){
        /* capped air steer */ p.vx=clamp(p.vx+mx*300*dt,-ROOF.runMax,ROOF.runMax);
        if(Math.abs(mx)>.25)p.face=mx>0?1:-1;}
      else if(mx&&!p.wireFu){if(Math.abs(mx)>.25)p.face=mx>0?1:-1;p.vx=mx*245;}
      if(p.wireFu){
        p.wireT+=dt;
        if(p.wirePhase==='dive')p.wireDiveT=(p.wireDiveT||0)+dt;
        var wt=p.wireTargetId!=null?enemyById(S,p.wireTargetId):null;
        if(wt&&!p.wireCrossed&&
           (p.x-wt.x)*p.wireDir>=0&&Math.abs(p.y-wt.y)<=62){
          p.wireCrossed=true;
          if(wt.mode==='windup'||wt.mode==='attack'){
            p.wireCounterT=WIRE_FU.counterWindow;
            S.banner='REBOUND — KICK!';S.bannerT=.8;
            ev(S,'wireCounter',p.x,p.y,{dir:p.wireDir,heavy:true});
          }
        }
        if(p.wirePhase==='vault'&&!p.wireHangUsed&&
           p.vz<=85&&p.z>88){
          p.wirePhase='hang';p.wireHangUsed=true;
          p.wireT=0;p.vz=0;p.invuln=Math.min(p.invuln,.2);
          S.flowStats.wireHangs++;
          if(p.wireTargetId==null||!enemyById(S,p.wireTargetId)){
            var c0=wireCandidates(S)[0];
            p.wireTargetId=c0?c0.id:null;}
          S.banner=p.wireCounterT>0?'REBOUND — KICK!':'';
          S.bannerT=p.wireCounterT>0?.8:0;ev(S,'wireHang',p.x,p.y,{dir:p.wireDir});
        }
        if(p.wirePhase==='hang'){
          /* suspended: no rig holds him, gravity waits */
          p.vx=p.wireDir*16;p.vz=0;
          if(my)p.y=clamp(p.y+my*70*dt,ARENA.minY,ARENA.maxY);
          /* joystick left/right cycles the selected enforcer */
          if(Math.abs(mx)<.25)p.wireSelectLatch=0;
          else if(mx>.55&&p.wireSelectLatch<=0){
            p.wireSelectLatch=1;cycleWireTarget(S,1);}
          else if(mx<-.55&&p.wireSelectLatch>=0){
            p.wireSelectLatch=-1;cycleWireTarget(S,-1);}
          /* overstay: the man below starts an anti-air tell */
          if(p.wireT>=WIRE_FU.antiAirAt&&p.wireAntiAirId==null){
            var aa=null;
            S.enemies.forEach(function(en){
              if(!aa&&vulnerable(en)&&en.z<=20&&
                 Math.abs(en.x-p.x)<=190&&
                 Math.abs(en.y-p.y)<=80&&
                 (en.mode==='chase'||en.mode==='recover'))aa=en;});
            if(aa){p.wireAntiAirId=aa.id;aa.mode='windup';
              aa.attackName='kick';aa.tell='HIGH';aa.didHit=false;
              aa.modeDur=aa.t=.38;aa.face=p.x>=aa.x?1:-1;
              S.banner='ANTI-AIR — DIVE NOW';S.bannerT=.7;
              ev(S,'tell',aa.x,aa.y-150,{tell:'HIGH'});}
          }
          if(p.wireT>=WIRE_FU.antiAirHitAt&&
             p.wireAntiAirId!=null){
            var ae=enemyById(S,p.wireAntiAirId);
            if(ae&&(ae.mode==='windup'||ae.mode==='attack')&&
               Math.abs(ae.x-p.x)<=215&&Math.abs(ae.y-p.y)<=95){
              p.wireFu=false;p.wirePhase='';p.wireTargetId=null;
              p.wireAntiAirId=null;p.invuln=0;
              S.banner='ANTI-AIR — HUNG TOO LONG';S.bannerT=1.0;
              damagePlayer(S,8,ae.x,false,ae);
              ae.mode='recover';ae.t=.42;ae.attackName=null;
              return;
            }
            p.wireAntiAirId=null;
          }
          if(p.wirePhase==='hang'&&p.wireT>=WIRE_FU.hang){
            p.wirePhase='fall';
            p.vx=p.wireDir*WIRE_FU.speed*.55;}
        }else if(p.wirePhase==='dive'){
          var de=p.wireTargetId!=null?
            enemyById(S,p.wireTargetId):null;
          if(de)p.y=clamp(p.y+clamp(de.y-p.y,-280*dt,280*dt),
            ARENA.minY,ARENA.maxY);
        }else if(p.wirePhase!=='dive'){
          /* steer the landing lane a little; arc stays committed */
          if(my)p.y=clamp(p.y+my*72*dt,ARENA.minY,ARENA.maxY);
          p.vx=p.wireDir*Math.max(430,Math.abs(p.vx));
        }
        var wallDist=p.wireDir>0?ARENA.maxX-p.x:p.x-ARENA.minX;
        if(!p.wireWallUsed&&wallDist<=WIRE_FU.wallWindow&&
           p.wirePhase!=='dive'&&p.wirePhase!=='hang'&&
           !p.wireWallPrompt){
          p.wireWallPrompt=true;
          if(S.bannerT<=0){S.banner='TAP WIRE — WALL REBOUND';
            S.bannerT=.8;}
        }
        var nx=p.x+p.vx*dt;
        if((nx<=bMin(S)||nx>=bMax(S))&&p.wirePhase!=='dive'&&
           p.wirePhase!=='hang')
          wireWallRebound(S,false);
      }
      p.x=clamp(p.x+p.vx*dt,bMin(S),bMax(S));
      var grav=p.wireFu?(p.wirePhase==='hang'?WIRE_FU.hangGrav:WIRE_FU.grav):
        (S.rooftop&&S.roof&&S.roof.phase!=='fight')?
        (p.vz>0?ROOF.gravity:ROOF.fallGravity):GRAV;
      p.z+=p.vz*dt;p.vz-=grav*dt;
      if(S.rooftop&&S.roof&&S.roof.phase==='run'&&p.z<=0&&
         p.x>roofEdge(S)&&p.x<roofNext(S)-ROOF.ledgeTol){
        if(p.z<-170){
          S.roof.attempts++;p.x=roofEdge(S)-620;p.z=0;p.vz=0;p.vx=0;
          p.mode='free';p.attack=null;p.wireFu=false;p.wirePhase='';
          S.roof.runSpeed=ROOF.runStart;
          S.banner='LEDGE \u2014 RUN IT AGAIN. MORE SPEED';
          S.bannerT=1.8;ev(S,'ledge',p.x,p.y);}
      }else if(p.z<=0){
        var wasRun=S.rooftop&&S.roof&&S.roof.phase==='run';
        var jkLag=0;
        if(arenaOnly(S)&&!p.wireFu&&p.attack&&p.attack.name==='jumpKick')
          jkLag=(Object.keys(p.attack.hitIds).length?
            ARENA_FRAME_DATA.jumpKick.landLagHit:
            ARENA_FRAME_DATA.jumpKick.landLagWhiff)/60;
        var wireMiss=p.wireFu&&p.attack&&
          p.attack.name==='wireKick'&&
          !Object.keys(p.attack.hitIds).length;
        p.z=0;p.vz=0;p.attack=null;
        if(p.wireFu){ev(S,'wireLand',p.x,p.y,{dir:p.wireDir});
          p.wireLandT=.45;p.wireRegenT=WIRE_FU.regenDelay;}
        p.wireFu=false;p.wirePhase='';p.wireTargetId=null;
        p.wireAntiAirId=null;
        p.mode=(jkLag||wireMiss)?'landlag':'free';
        if(jkLag||wireMiss)p.t=jkLag||.35;
        ev(S,'land',p.x,p.y);p.landT=.45; /* v206 landing-roll visual */
        if(wasRun&&p.x>=roofNext(S)-ROOF.ledgeTol){
          if(p.x<roofNext(S))p.x=roofNext(S)+24;
          S.roof.seg++;S.roof.runSpeed=ROOF.runStart;
          if(S.roof.seg>=5){S.roof.phase='phone';
            S.banner='PHONE RINGING — TRANSMIT THE SIGNAL';
            S.bannerT=2.4;ev(S,'phone',geoOf(S).phoneX,p.y);}
          else{S.roof.phase='fight';
            spawnWave(S,S.roof.seg+1);}
        }
        p.vx=0;
        if(S.rooftop&&S.roof&&S.roof.buffer>0){
          S.roof.buffer=0;action(S,'jump');}
      }
    }else if(p.mode==='armCatch'){
      var ace=enemyById(S,p.armCatchId);
      if(!ace||ace.mode!=='armcaught'){cleanupStaged(S);}
      else{
        ace.x=clamp(p.x+p.face*62,bMin(S),bMax(S));ace.y=p.y;
        p.armCatchT-=dt;
        if(p.armCounter){
          p.armCounterT-=dt;
          if(p.armCounterT<=0)endArmCatch(S,p.armCounter);
        }else if(p.armCatchT<=FLOW.armCatch.window-
            FLOW.armCatch.release)endArmCatch(S,null);
      }
    }else if(p.mode==='holding'){
      p.blocking=false;p.holdT-=dt;
      if(mx){if(Math.abs(mx)>.25)p.face=mx>0?1:-1;
        p.x=clamp(p.x+mx*95*dt,bMin(S),bMax(S));p.moving=true;}
      if(my){p.y=clamp(p.y+my*72*dt,ARENA.minY,ARENA.maxY);
        p.moving=true;}
      placeHeld(S);
      if(p.holdT<=0){releaseHeld(S,.6);p.mode='free';}
    }else{ /* throw / hurt / down / getup */
      p.blocking=false;slide(S,p,dt,5);p.t-=dt;
      if(p.t<=0&&S.status==='fighting'){
        if(p.mode==='down'){p.mode='getup';p.t=.38;
          p.invuln=Math.max(p.invuln,.8);}
        else p.mode='free';
      }
    }
  }
  function startWindup(S,e){
    e.attacks++;
    e.attackName=e.attacks%3===0?'kick':'punch1';
    e.mode='windup';
    /* v194 arena tells: HIGH parry it, LOW dash/jump avoid,
       GRAB unblockable - dash avoid. Grabber grabs oftener. */
    /* v225: readable tells on arena/Board 4/Board 5, not
       arena-only. HIGH block/parry, LOW dash/jump, GRAB dash. */
    e.tell=e.role==='grabber'&&e.attacks%2===0?'GRAB':
      e.attackName==='kick'?'LOW':
      e.attacks%(arenaOnly(S)?4:5)===0?'GRAB':'HIGH';
    if(e.tell==='GRAB')e.attackName='grab';
    /* the Agent attacks much faster than any enforcer */
    if(arenaOnly(S)){
      var ef=ENEMY_FRAME_DATA[e.kind==='agent'?
        (e.attackName==='kick'?'agentKick':'agentPunch'):
        e.attackName==='kick'?'kick':
        e.attackName==='grab'?'grab':'punch'];
      e.frameData=ef;e.modeDur=e.t=ef.windup/60;
      if(e.role==='rusher')
        e.modeDur=e.t=Math.max(18,ef.windup*.78)/60;
    }else{
      e.modeDur=e.t=e.kind==='agent'?
        (e.attackName==='kick'?.26:.18):
        (e.attackName==='kick'?.58:e.attackName==='grab'?.62:.42);
    }
    e.face=S.player.x>=e.x?1:-1; /* locked: change lanes to dodge */
    ev(S,'tell',e.x,e.y-150,{tell:e.tell});
  }
  function enemyHit(S,e){
    if(e.didHit)return;
    e.didHit=true;
    var p=S.player,kick=e.attackName==='kick';
    var dx=(p.x-e.x)*e.face;
    if(e.tell&&dx>=-16&&dx<=(kick?118:104)&&
       Math.abs(p.y-e.y)<=30&&
       (p.wireFu||(p.mode==='dash'&&(!arenaOnly(S)||p.dashIFrameT>0))||
        (e.tell==='LOW'&&p.z>30))){
      /* TRUE AVOID: dash (or jump the LOW) through the tell -
         distinct from parry: no block, focus + structure reward,
         attacker left open. */
      S.flowStats.avoids++;if(p.mode==='dash')p.dashAvoided=true;
      p.focus=Math.min(FOCUS.max,p.focus+ARENA_COMBAT.avoidFocus);
      S.banner='AVOIDED — COUNTER NOW';S.bannerT=.9;
      e.mode='recover';e.t=.55;e.attackName=null;
      e.cooldown=Math.max(e.cooldown,.8);
      addStructure(S,e,ARENA_COMBAT.avoidStructure);
      ev(S,'avoid',p.x,p.y-130,{heavy:true,tell:e.tell,
        dir:p.face});
      return;
    }
    if(p.z>55||dx<-16||dx>(kick?118:104)||
      Math.abs(p.y-e.y)>30)return;
    var dmgMul=arenaOnly(S)&&e.role?VARIANTS[e.role].dmgMul:1;
    if(e.kind==='agent')damagePlayer(S,kick?18:14,e.x,kick,e);
    else damagePlayer(S,Math.round((kick?10:
      e.attackName==='grab'?9:7)*dmgMul),e.x,kick,e);
  }
  /* v231 (D.L.): server-aware steering. A rack is an obstacle in
     its lane: crossing to the other side routes via the clear
     lane (front 486 for back racks y400, back 356 for front
     racks y462) instead of grinding into the rack edge, where
     the old terminal exclusion froze enforcers forever. A stuck
     detector sidesteps to a clear lane if anything still pins
     an enforcer, so no equilibrium can hold an NPC. */
  function moveToward(S,e,tx,ty,spd,spdY,dt){
    var slot=rackSlot(S,e,tx,ty);tx=slot[0];ty=slot[1];
    var gx=tx,gy=ty;
    if(S.board4){
      for(var i=0;i<S.board4.lines.length;i++){
        var l=S.board4.lines[i];
        var sideE=e.x>=l.x?1:-1,sideT=tx>=l.x?1:-1;
        var segT=(tx!==e.x)?(l.x-e.x)/(tx-e.x):0;
        var yAt=e.y+(ty-e.y)*clamp(segT,0,1);
        var crosses=sideE!==sideT&&Math.abs(yAt-l.y)<RACK.halfY+14;
        var inside=inRack(e.x,e.y,l);
        /* route latch: stay in clear lane until past the rack,
           else diagonal approach oscillates at the corner */
        if(e.rackRoute===l.x&&sideE!==sideT)crosses=true;
        if(crosses||inside){
          e.rackRoute=l.x;
          var clearY=rackClearY(l,e);
          if(Math.abs(e.y-clearY)>14||inside){
            gx=l.x+sideE*128;gy=clearY;
          }else{gx=tx;gy=clearY;}
          break;
        }
        if(e.rackRoute===l.x&&sideE===sideT&&
           Math.abs(e.x-l.x)>140)e.rackRoute=null;
      }
    }
    if(e.sidestepT>0){
      e.sidestepT-=dt;
      gy=e.sidestepY||gy;
      gx=e.x+(tx>=e.x?70:-70);
    }
    var dx=gx-e.x,dy=gy-e.y,moved=false;
    if(Math.abs(dx)>4){e.x+=clamp(dx,-spd*dt,spd*dt);moved=true;}
    if(Math.abs(dy)>3){e.y+=clamp(dy,-spdY*dt,spdY*dt);moved=true;}
    if(moved)e.moving=true;
    e.x=clamp(e.x,bMin(S),bMax(S));
    e.y=clamp(e.y,ARENA.minY,ARENA.maxY);
    /* stuck detector: wants to travel but is not travelling */
    var want=Math.abs(tx-e.x)+Math.abs(ty-e.y);
    if(want>30&&!(e.sidestepT>0)){
      if(e.stuckX==null){e.stuckX=e.x;e.stuckY=e.y;e.stuckT=0;}
      e.stuckT+=dt;
      if(e.stuckT>=.5){
        if(Math.abs(e.x-e.stuckX)+Math.abs(e.y-e.stuckY)<7){
          e.sidestepT=.45;
          e.sidestepY=e.y<420?486:356;
        }
        e.stuckX=e.x;e.stuckY=e.y;e.stuckT=0;
      }
    }else{e.stuckX=e.x;e.stuckY=e.y;e.stuckT=0;}
  }
  function updateEnemy(S,e,dt,canAttack){
    var p=S.player;
    if(e.kind==='agent'&&e.hp<e.maxHp)
      e.hp=Math.min(e.maxHp,e.hp+BOARD4.agentRegen*dt);
    e.cooldown=Math.max(0,e.cooldown-dt);
    e.armCatchCd=Math.max(0,(e.armCatchCd||0)-dt);
    e.hitFlashT=Math.max(0,(e.hitFlashT||0)-dt);
    if(e.mashT>0){e.mashT-=dt;if(e.mashT<=0)e.mashHits=0;}
    e.blockT=Math.max(0,(e.blockT||0)-dt);
    e.moving=false;
    if(e.mode==='dead'){slide(S,e,dt,5);e.deadT+=dt;return;}
    if(S.flow&&e.structure>0&&e.mode!=='broken'){
      e.structureT=(e.structureT||0)+dt;
      if(e.structureT>FLOW.decayDelay)
        e.structure=Math.max(0,e.structure-FLOW.decay*dt);
    }
    if(e.mode==='broken'){
      slide(S,e,dt,6);e.t-=dt;
      if(e.t<=0){e.mode='chase';e.structure=0;
        e.cooldown=Math.max(e.cooldown,.7);}
      return;
    }
    if(e.mode==='held'){placeHeld(S);return;}
    if(e.mode==='armcaught'){
      e.x=clamp(p.x+p.face*62,bMin(S),bMax(S));e.y=p.y;return;}
    /* AIR (juggle) state: an enemy launched by punch3 or a throw
       arcs under gravity; they can be juggled while airborne and
       land as a knockdown. */
    if(e.mode==='air'){
      e.x=clamp(e.x+e.vx*dt,bMin(S),bMax(S));
      e.z+=e.vz*dt;e.vz-=GRAV*dt;
      e.vx*=Math.max(0,1-2*dt);
      if(e.z<=0){
        e.z=0;e.vz=0;e.vx=0;
        e.mode='down';e.t=.95;S.knockdowns++;
        ev(S,'knockdown',e.x,e.y,{heavy:true,dir:e.vx<0?-1:1});
      }
      return;
    }
    if(e.mode==='thrown'){
      var nx=e.x+e.vx*dt;
      if(arenaOnly(S)&&!e.wallHit&&Math.abs(e.vx)>260&&
         (nx<=ARENA.minX+8||nx>=ARENA.maxX-8)){
        e.wallHit=true;S.flowStats.wallHits++;
        e.x=clamp(nx,ARENA.minX,ARENA.maxX);
        e.vx=-e.vx*.34;e.vz=Math.max(e.vz,180);
        S.banner='WALL SPLAT';S.bannerT=.8;
        ev(S,'wallHit',e.x,e.y-120,{heavy:true,
          dir:e.vx<0?-1:1,hitstop:.06});
        hurtEnemy(S,e,ARENA_COMBAT.wallDmg,{dir:e.vx<0?-1:1,
          knockback:80,byPlayer:true,structure:30,attack:'kick'});
        if(e.mode==='dead')return;
        e.mode='thrown';
      }else e.x=clamp(nx,bMin(S),bMax(S));
      if(e.x<=ARENA.minX||e.x>=ARENA.maxX)e.vx=0;
      e.z+=e.vz*dt;e.vz-=GRAV*dt;
      S.enemies.forEach(function(o){ /* a thrown enforcer is a weapon */
        if(o===e||e.thrownHit[o.id]||!vulnerable(o))return;
        if(Math.abs(o.x-e.x)<52&&Math.abs(o.y-e.y)<=34){
          e.thrownHit[o.id]=true;
          hurtEnemy(S,o,10,{dir:e.vx<0?-1:1,knockback:300,
            knockdown:true});
        }
      });
      if(e.z<=0){
        e.z=0;
        /* FLOW environmental throw: landing into a fixture
           (arena doors/walls) hits harder and breaks structure */
        /* Board 4 fixtures: hack terminals/racks + escape desk.
           Arena: end walls. Agent never structure-broken. */
        var fixtures=S.board4?S.board4.lines.map(function(l){return l.x;})
          .concat([S.board4.phone.x]):FLOW.envX;
        var env=S.flow&&e.kind!=='agent'&&fixtures.some(function(x){
          return Math.abs(e.x-x)<=70;});
        if(env){S.flowStats.envThrows++;
          ev(S,'envThrow',e.x,e.y-120,{heavy:true,
            dir:e.vx<0?-1:1});}
        hurtEnemy(S,e,18+(env?FLOW.envBonus:0),
          {dir:e.vx<0?-1:1,knockback:120,knockdown:true,
           byPlayer:true,structure:env?100:14});
      }
      return;
    }
    if(e.mode==='hurt'||e.mode==='down'||e.mode==='getup'||
      e.mode==='recover'){
      slide(S,e,dt,6);e.t-=dt;
      if(e.t<=0){
        if(e.mode==='down'){e.mode='getup';e.t=.38;}
        else{
          if(e.mode==='getup')e.cooldown=Math.max(e.cooldown,.55);
          e.mode='chase';
        }
      }
      return;
    }
    if(e.mode==='windup'){
      e.t-=dt;
      if(e.t<=0){
        e.mode='attack';e.didHit=false;
        e.modeDur=e.t=arenaOnly(S)&&e.frameData?
          e.frameData.activeEnd/60:
          e.attackName==='kick'?.38:.30;
      }
      return;
    }
    if(e.mode==='attack'){
      if(e.modeDur-e.t>=(arenaOnly(S)&&e.frameData?
          e.frameData.hitCheck/60:.07))enemyHit(S,e);
      e.t-=dt;
      if(e.t<=0){
        e.mode='recover';
        e.t=arenaOnly(S)&&e.frameData?e.frameData.recovery/60:
          e.kind==='agent'?.16:.42;
        e.attackName=null;
        e.cooldown=e.kind==='agent'?.30:
          (.85+(e.id%3)*.15)*(arenaOnly(S)&&e.role?
            VARIANTS[e.role].cdMul:1);
        S.attackGap=Math.max(S.attackGap,e.kind==='agent'?.12:.45);
      }
      return;
    }
    if(e.mode==='decoy'){
      var nz=S.board4&&S.board4.decoyNoise;
      if(!nz){e.mode='chase';e.decoyT=null;}
      else{
        /* v230: hold timer always ticks; each enforcer takes an
           offset slot around the noise so separation cannot
           deadlock arrival; release to normal AI at zero. */
        if(e.decoyT==null)e.decoyT=S.board4.throwPlus?
          DECOY.trap:DECOY.look;
        e.decoyT-=dt;
        if(e.decoyT<=0){e.mode='chase';e.decoyT=null;
          e.cooldown=Math.max(e.cooldown,.6);return;}
        var slot=(e.id%4),tx2=nz.x+(slot-1.5)*52,
          ty2=clamp(nz.y+((slot%2)?26:-26),ARENA.minY,ARENA.maxY);
        e.face=nz.x>=e.x?1:-1;
        var dsp=e.kind==='agent'?305:152,dspY=e.kind==='agent'?195:102;
        if(Math.abs(tx2-e.x)>10||Math.abs(ty2-e.y)>8)
          moveToward(S,e,tx2,ty2,dsp,dspY,dt);
      }
      return;
    }
    /* chase: take your side, line up with the Runner's lane, and
       wait your turn - one enforcer attacks at a time, or two when
       the Runner is committed (attack / hurt / throw / dash / air). */
    e.face=p.x>=e.x?1:-1;
    var flank=e.rank===1&&S.committed;
    var tx=clamp(p.x+e.side*(flank?118:
      e.rank?178+e.rank*46:80),bMin(S),bMax(S));
    var ty=clamp(p.y+(e.rank?(e.id%2?1:-1)*(flank?40:64):0),
      ARENA.minY,ARENA.maxY);
    var spd=e.kind==='agent'?305:152,spdY=e.kind==='agent'?195:102;
    if(arenaOnly(S)&&e.role){spd*=VARIANTS[e.role].speedMul;
      spdY*=VARIANTS[e.role].speedMul;}
    moveToward(S,e,tx,ty,spd,spdY,dt);
    if(canAttack&&S.attackGap<=0&&e.cooldown<=0&&e.rank<2&&
      p.mode!=='down'&&p.mode!=='getup'&&p.z<=50&&
      Math.abs(p.x-e.x)<=104&&Math.abs(p.x-e.x)>=24&&
      Math.abs(p.y-e.y)<=(e.kind==='agent'?34:26)&&
      (p.x-e.x)*e.face>0)
      startWindup(S,e);
  }
  function updatePoses(S){
    var p=S.player,flow=S.flow;
    noteState(S,p,'player');
    S.enemies.forEach(function(e){noteState(S,e,e.role||e.kind);});
    p.pose=p.mode==='down'?'down':p.mode==='getup'?'getup':
      flow&&p.flowPoseT>0&&(p.mode==='hurt'||p.mode==='free')?p.flowPose:
      p.mode==='hurt'?'hurt':p.mode==='throw'?'throwPose':
      p.mode==='armCatch'?'parry':
      p.mode==='holding'?'grab':
      p.mode==='dash'?(flow?'dodge':DASH.pose):
      p.mode==='burst'?'punch3':
      p.mode==='takedown'?(flow&&p.takedownKind!=='enforcer2'?
        'takedown':'grab'):
      p.mode==='air'?(p.wireFu?(p.attack?'jumpKick':
        p.wirePhase==='hang'?'wireHang':'wireVault'):
        p.attack?'jumpKick':'jump'):
      p.mode==='attack'&&p.attack?
        (p.attack.downPummel?(flow?'sweep':'kick'):
          flow&&p.attack.pose==='punch1'?'palm':
          flow&&p.attack.pose==='punch2'?'elbow':
          flow&&p.attack.pose==='kick'?'sweep':p.attack.pose):
      (S.board4&&S.board4.hacking)?'hack':
      flow&&p.parryT>0?'parry':
      p.blocking?'block':p.moving?'walk':'idle';
    S.enemies.forEach(function(e){
      e.pose=e.mode==='dead'||e.mode==='down'?'down':
        e.mode==='getup'?'getup':
        flow&&e.mode==='broken'?(e.t<1.1?'kneel':'broken'):
        flow&&e.flowPoseT>0&&e.mode==='recover'?e.flowPose:
        e.mode==='hurt'?(flow?'stagger':'hurt'):
        e.mode==='thrown'||e.mode==='air'?'hurt':
        e.mode==='held'||e.mode==='armcaught'?'held':
        e.mode==='broken'?'hurt':
        e.mode==='windup'?(e.tell==='GRAB'?'grab':flow&&e.attackName==='kick'?'windupLow':
          e.attackName==='kick'?'kickWind':'punchWind'):
        e.mode==='attack'?(flow&&e.attackName==='punch1'?'strike':
          e.attackName||'punch1'):
        e.mode==='recover'?(e.attackName==='kick'?'kickRecover':'punchRecover'):
        e.moving?'walk':'idle';
    });
  }
  /* AUTO fighter (v156): while engaged, Runner approaches and
     lane-aligns to nearest enemy, auto-combos in range, and
     auto-parries a faced windup about to land. Specials
     (TAKEDOWN/BURST/GRAB/DECOY) stay manual; a broken enemy is
     never auto-taken-down. Joystick/keys override movement. */
  function autoControl(S,dt,input){
    if(!S.auto||S.board4||S.autoEngage<=0)return input;
    S.autoEngage=Math.max(0,S.autoEngage-dt);
    var p=S.player;
    var mx=(typeof input.mx==='number')?input.mx:
      (input.right?1:0)-(input.left?1:0);
    var my=(typeof input.my==='number')?input.my:
      (input.down?1:0)-(input.up?1:0);
    if(Math.abs(mx)>.25||Math.abs(my)>.25)return input; /* manual override */
    if(p.mode==='attack'){
      /* buffer next combo hit like a tap through */
      if(p.attack&&p.attack.combo&&p.attack.combo<3&&
        p.attack.t>=p.attack.hitAt&&!p.buffer){
        p.buffer='punch';S.autoStats.strikes++;}
      return {mx:0,my:0};
    }
    if(p.mode!=='free')return {mx:0,my:0};
    if(p.blocking){
      /* hold block through the strike: parry window may expire
         before the hit lands (windup-end +0.07s), normal block
         must still be up. Release once no threat is swinging. */
      var swinging=S.enemies.some(function(e){
        return (e.mode==='windup'||e.mode==='attack')&&
          Math.abs(e.x-p.x)<=150&&Math.abs(e.y-p.y)<=44;});
      return swinging?{mx:0,my:0,block:true}:{mx:0,my:0};
    }
    /* auto-parry: trigger late enough that the .22 window still
       covers hit landing (windup t<=.15, hit at t=-.07) */
    var threat=null;
    S.enemies.forEach(function(e){
      if(e.mode==='windup'&&e.t<=FLOW.parryWindow-.07&&
        Math.abs(e.x-p.x)<=135&&Math.abs(e.y-p.y)<=36)threat=e;});
    if(threat){
      p.face=threat.x>=p.x?1:-1;p.parryT=FLOW.parryWindow;
      p.blocking=true;
      return {mx:0,my:0,block:true};
    }
    var best=null,bestD=1e9,broken=null;
    S.enemies.forEach(function(e){
      if(e.mode==='broken'){broken=e;return;}
      if(!vulnerable(e)&&e.mode!=='down')return;
      if(e.z>20)return;
      var d=Math.abs(e.x-p.x)+Math.abs(e.y-p.y)*2;
      if(d<bestD){bestD=d;best=e;}
    });
    if(broken){
      /* specials matter: AUTO never takes down. Close to prompt
         range, face it, hold strikes, pause engage decay. */
      S.autoEngage=Math.min(3,S.autoEngage+dt);
      p.face=broken.x>=p.x?1:-1;
      if(S.bannerT<=0){S.banner='BROKEN — TAP TAKEDOWN';S.bannerT=1;}
      var bdx=broken.x-p.x,bdy=broken.y-p.y;
      if(Math.abs(bdx)<=140&&Math.abs(bdy)<=40)return {mx:0,my:0};
      var bwant=broken.x-p.face*110;
      return {mx:clamp((bwant-p.x)/60,-1,1),my:clamp(bdy/40,-1,1)};
    }
    if(!best)return {mx:0,my:0};
    var dx=best.x-p.x,dy=best.y-p.y;
    p.face=dx>=0?1:-1;
    var inRange=Math.abs(dx)<=78&&Math.abs(dy)<=28;
    if(inRange){
      S.autoStats.strikes++;
      /* every 4th auto strike is a kick for variety/structure */
      action(S,S.autoStats.strikes%4===0?'kick':'punch',{auto:true});
      return {mx:0,my:0};
    }
    S.autoStats.approaches++;
    var wantX=best.x-p.face*64;
    return {mx:clamp((wantX-p.x)/60,-1,1),
      my:clamp(dy/40,-1,1)};
  }
  function substep(S,dt,input){
    S.time+=dt;
    S.bannerT=Math.max(0,S.bannerT-dt);
    /* combo window decay: when it runs out, the chain ends and the
       best count is locked in for the end-of-fight readout. */
    if(S.combo.t>0){S.combo.t-=dt;
      if(S.combo.t<=0)S.combo.count=0;}
    if(S.status!=='fighting'){
      S.endT+=dt;
      S.enemies.forEach(function(e){
        if(e.mode==='dead')e.deadT+=dt;});
      updatePoses(S);return;
    }
    S.attackGap=Math.max(0,S.attackGap-dt);
    if(S.roof){S.roof.coyote=Math.max(0,S.roof.coyote-dt);
      S.roof.buffer=Math.max(0,S.roof.buffer-dt);}
    S.enemies.forEach(function(e){e.flowPoseT=Math.max(0,(e.flowPoseT||0)-dt);});
    var kdBefore=S.knockdowns;
    input=autoControl(S,dt,input);
    cleanupStaged(S);
    updatePlayer(S,dt,input);
    if(S.board4&&S.player.z<=20)S.board4.lines.forEach(function(l){
      if(inRack(S.player.x,S.player.y,l))
        S.player.y=clamp(l.y+30,ARENA.minY,ARENA.maxY);});
    updateProps(S,dt);
    if(arenaOnly(S)){
      /* v284: tutorial teaches the wire move itself, in order:
         vault -> hang kick -> rebound counter -> wall rebound. */
      S.tutorialStep=S.flowStats.wireWalls>0?5:
        S.flowStats.wireCounters>0?4:S.flowStats.wireKicks>0?3:
        S.flowStats.wireFlips>0?2:1; /* v322 hang/select/dive */
    }
    if(S.rooftop&&S.roof&&S.roof.phase!=='fight')
      S.enemies=S.enemies.filter(function(e){
        return !(e.mode==='dead'&&(e.deadT+=dt)>2.5);});
    if(S.board4)updateDecoy(S,dt);
    if(S.board4){
      var b=S.board4;
      b.hackLockT=Math.max(0,(b.hackLockT||0)-dt);
      if(b.phase==='hack'){
        b.timer-=dt;
        if(b.timer<=0){b.timer=0;spawnAgent(S);}
      }
    }
    if(S.board4){
      var b4=S.board4;
      /* keep the pressure on while hacking; stop feeding the
         arena once the phone is ringing */
      if(b4.phase==='hack'){
        var alive=S.enemies.filter(function(e){
          return e.mode!=='dead';}).length;
        var want=b4.hacked>=2?3:2;
        if(alive<want){
          b4.spawnT-=dt;
          if(b4.spawnT<=0){spawnPressure(S);b4.spawnT=2.5;}
        }else b4.spawnT=2.5;
      }
    }else if(S.intermission>0){
      S.intermission-=dt;
      S.enemies.forEach(function(e){e.deadT+=dt;});
      if(S.intermission<=0){
        S.player.hp=Math.min(S.player.maxHp,S.player.hp+(S.rooftop?18:20));
        spawnWave(S,S.wave+1);
      }
      updatePoses(S);return;
    }
    /* ranks per side: the closest lines up to fight, the rest
       hover off-lane instead of stacking into one body */
    [-1,1].forEach(function(side){
      S.enemies.filter(function(e){
        return e.side===side&&e.mode==='chase';})
      .sort(function(a,b){
        /* v158: the Agent always takes the fight slot on his
           side - enforcers never out-rank him into hovering */
        if((a.kind==='agent')!==(b.kind==='agent'))
          return a.kind==='agent'?-1:1;
        return Math.abs(a.x-S.player.x)-Math.abs(b.x-S.player.x);})
      .forEach(function(e,i){e.rank=i;});
    });
    /* FLANK: while the Runner is committed to a move, a second
       enforcer may wind up - so a long combo is risky and you must
       dash or block to break the surround. While free, only one
       attacks at a time (the original feel). */
    var p=S.player;
    var committed=(S.board4&&S.board4.hacking)||
      p.mode==='attack'||p.mode==='hurt'||
      p.mode==='throw'||p.mode==='holding'||p.mode==='dash'||
      p.mode==='burst'||p.mode==='air';
    S.committed=committed;
    var maxAttackers=committed?2:1;
    var attackerCount=0;
    var eDt=(arenaOnly(S)&&p.wireFu&&p.wirePhase==='hang')?
      dt*WIRE_FU.enemySlow:dt;
    S.enemies.slice().sort(function(a,b){
      return (b.kind==='agent')-(a.kind==='agent');
    }).forEach(function(e){
      updateEnemy(S,e,eDt,attackerCount<maxAttackers);
      if(e.mode==='windup'||e.mode==='attack')attackerCount++;
    });
    separateEnemies(S); /* v225 all grounded modes */
    if(S.board4&&S.board4.phase==='hack'&&S.knockdowns>kdBefore){
      /* knockdowns buy a little time back, capped total so
         farming downs cannot keep the clock alive forever */
      var add=Math.min(BOARD4.knockdownBonus*(S.knockdowns-kdBefore),
        Math.max(0,BOARD4.bonusCap-(S.board4.bonusAdded||0)));
      if(add>0){S.board4.timer+=add;S.board4.bonusAdded=
        (S.board4.bonusAdded||0)+add;
        ev(S,'timebonus',S.player.x,S.player.y-170);}
    }
    if(S.board4){
      /* cull faded bodies so long Board 4 runs don't accumulate
         updated/drawn corpses (arena keeps them for wave check) */
      S.enemies=S.enemies.filter(function(e){
        return !(e.mode==='dead'&&e.deadT>2);});
      var ph=S.board4.phone;
      if(ph.ringing&&Math.abs(p.x-ph.x)<=58&&
        Math.abs(p.y-ph.y)<=48){
        S.status='won';S.endT=0;
        S.banner=S.board4.hacked>=S.board4.lines.length?
          'JACKED OUT':'ESCAPED';
        S.bannerT=2.2;ev(S,'win',ph.x,ph.y);
      }
    }else if(S.rooftop&&S.roof&&S.roof.phase==='phone'&&
      Math.abs(p.x-geoOf(S).phoneX)<=58&&Math.abs(p.y-438)<=60){
      S.status='won';S.endT=0;S.banner='SIGNAL SENT — PG HAS THE ROUTE';
      S.bannerT=2.4;ev(S,'win',geoOf(S).phoneX,p.y);
    }else if(S.enemies.length&&S.enemies.every(function(e){
      return e.mode==='dead';})){
      if(S.rooftop&&S.roof&&S.roof.phase==='fight'){
        S.roof.phase='run';S.roof.runSpeed=ROOF.runStart;
        S.player.hp=Math.min(S.player.maxHp,S.player.hp+18);
        S.banner=S.wave>=5?'LAST WAVE DOWN — FINAL JUMP TO THE PHONE':
          'ROOF '+S.wave+' CLEAR — CARRY THE SIGNAL ACROSS';
        S.bannerT=2.4;ev(S,'clear',S.player.x,S.player.y);
      }else if(S.rooftop){
        /* run/phone phase: dead wave behind you, keep playing */
      }else if(S.wave<(S.maxWave||2)){
        S.intermission=1.3;S.banner='WAVE '+S.wave+' CLEAR';S.bannerT=1.3;
        ev(S,'clear',S.player.x,S.player.y);
      }else{
        S.status='won';S.endT=0;S.banner=S.rooftop?('ROOF '+S.wave+' CLEAR'):'SIMULATION CLEAR';
        S.bannerT=2.2;ev(S,'win',S.player.x,S.player.y);
      }
    }
    updatePoses(S);
  }
  function step(S,dt,input){
    if(!simAllowed(S)||!S)return null;
    input=input||{};
    /* sim hitstop, arena only: attacker+defender freeze.
       Board 4 clock/hack and roof timers never see this. */
    if(arenaOnly(S)&&S.hitstopT>0){
      S.hitstopT=Math.max(0,S.hitstopT-(+dt||0));
      return S;
    }
    /* v342: gap-jump slow time scales sim dt only; physics,
       animation and rain all read sim time, landing unchanged */
    var left=clamp(+dt||0,0,2)*roofJumpFx(S).timeScale;
    while(left>0){
      var d=Math.min(left,1/60);
      substep(S,d,input);left-=d;
    }
    return S;
  }
  function cameraFor(S,viewW){
    if(!canUse()||!S)return 0;
    var w=worldW(S);
    if(viewW>=w)return (w-viewW)/2;
    if(S.board4){
      /* D.L. Dec 17: fight buttons covered the end phone/desk and
         the last hacking server. Board 4 camera keeps the Runner
         and objective left of the right-hand button cluster and
         may overscroll past the world end by that safe zone, so
         the phone (2760) and last terminal (2530) sit in clear
         view at phone landscape instead of under the buttons.
         Camera only: positions/mechanics unchanged. */
      var safe=Math.min(380,viewW*.30);
      return clamp(S.player.x-viewW*.42,-safe*.35,w-viewW+safe);
    }
    if(S.rooftop)return clamp(S.player.x-viewW*.42,0,
      Math.max(0,w-viewW));
    return clamp(S.player.x-viewW/2,0,w-viewW);
  }

  var api={canUse:canUse,board4Unlocked:board4Unlocked,rooftopUnlocked:rooftopUnlocked,ROOF_WAVES:ROOF_WAVES,create:create,step:step,action:action,
    artPose:artPose,camera:cameraFor,joyVector:joyVector,JOY:JOY,dashGesture:dashGesture,
    hackAlignment:hackAlignment,
    ARENA:ARENA,BOARD4:BOARD4,ROOF:ROOF,FLOW:FLOW,
    FRAME_DATA:FRAME_DATA,frameData:frameData,kickFrameFor:kickFrameFor,
    ARENA_FRAME_DATA:ARENA_FRAME_DATA,arenaFrameData:arenaFrameData,
    ENEMY_FRAME_DATA:ENEMY_FRAME_DATA,ARENA_DASH:ARENA_DASH,
    ARENA_HITSTOP:ARENA_HITSTOP,advantage:advantage,arenaMove:arenaMove,
    ARENA_COMBAT:ARENA_COMBAT,VARIANTS:VARIANTS,WIRE_FU:WIRE_FU,
    FLOW_POSE_SCALE:FLOW_POSE_SCALE,flowPoseScale:flowPoseScale,
    wirePreview:wirePreview,wireCandidates:wireCandidates,
    wireCharge:wireCharge,wireRechargeLeft:wireRechargeLeft,
    wirePrompt:wirePrompt,wireAnim:wireAnim,wirePoseFor:wirePoseFor,RAIN_FX:RAIN_FX,
    rainFreezeTarget:rainFreezeTarget,rainStep:rainStep,edgeCode:edgeCode,
    JUMP_FX:JUMP_FX,roofJumpFx:roofJumpFx,roofGeo:roofGeo,
    ROOF_L2_GAPS:ROOF_L2_GAPS,ROOF_STORY:ROOF_STORY,
    roofObjective:roofObjective,comboPrompt:comboPrompt,
    cycleWireTarget:cycleWireTarget,
    selectWireTarget:selectWireTarget,
    open:function(){return false;},close:function(){return false;},
    restart:function(){return false;},state:function(){return null;}};
  root.XtrixDevFight=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(!root.document)return;

  /* ---------- phone UI: built on open, removed on exit ---------- */
  var doc=root.document,live=null,imgCache={};
  function el(tag,cls,text){var e=doc.createElement(tag);
    if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function btn(cls,text,label){
    var b=el('button',cls,text);b.type='button';
    if(label)b.setAttribute('aria-label',label);return b;
  }
  function sfx(name){
    try{if(root.XtrixSfx)root.XtrixSfx.play(name);}catch(e){}
  }
  function cachedImg(who,pose,src){
    var k=who+':'+pose;
    if(!imgCache[k]){
      var im=new root.Image();im.src=src;imgCache[k]=im;
    }
    return imgCache[k];
  }
  /* v154: actual decoy sprite - D.L.'s prop art (same puck as
     Boards 1/3), true alpha. Returns false until loaded so the
     caller can keep a fallback dot. */
  function drawDecoySprite(g,cx,bottom,h,rot){
    var p=root.XtrixPropSprites&&root.XtrixPropSprites.decoy;
    if(!p||!p.src)return false;
    var im=cachedImg('prop','decoy',p.src);
    if(!im.complete||!im.naturalWidth)return false;
    var w=h*im.naturalWidth/im.naturalHeight;
    g.save();g.translate(cx,bottom-h/2);
    if(rot)g.rotate(rot);
    g.drawImage(im,-w/2,-h/2,w,h);g.restore();
    return true;
  }

  function open(opts){
    opts=opts||{};var board4=!!opts.board4;var rooftop=!!opts.rooftop;
    if((board4||rooftop)&&!adminUse()){
      if(board4&&!board4Unlocked())return false;
      if(rooftop&&!rooftopUnlocked())return false;
      playerMode=true; /* real player board, not the DEV arena */
    }else if(!canUse())return false;
    if(live)return true;
    var reduced=!!(root.matchMedia&&
      root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var flowLearned=!!(root.XtrixCapabilities&&
      root.XtrixCapabilities.has&&root.XtrixCapabilities.has('flow'));
    var U={S:create({reduced:reduced,board4:board4,rooftop:rooftop,
      roofWave:opts.roofWave,runPhase:opts.runPhase,
      roofLevel:opts.roofLevel,
      flow:(board4||rooftop)?flowLearned:opts.flow,flowLearned:flowLearned}),
      board4:board4,rooftop:rooftop,roofWave:opts.roofWave||1,
      roofLevel:opts.roofLevel===2?2:1,
      onWin:opts.onWin||null,runPhase:!!opts.runPhase,
      flowLearned:flowLearned,
      reduced:reduced,paused:false,
      keys:{},touch:{},pointers:{},sparks:[],cam:null,raf:0,last:0,
      joy:{id:null,cx:0,cy:0,x:0,y:0,mag:0},joyOn:true,
      shake:0,hitstop:0,flash:0,flashColor:'#9dffbe',
      endShown:false,hintT:7,V:{w:960,h:420},
      lastTap:{left:0,right:0,up:0,down:0}};
    if(!U.S){playerMode=false;return false;}
    U.roofImgs={};
    /* v206 Kling sheets: lazy per board/action, never precached.
       Only the selected Runner + enforcers (+Agent) for this board. */
    if(root.XtrixKling){try{
      var kg=U.S.artRunner==='runnerF'?'female':'male';
      /* v251 preloadFight wraps the same 16/17-sheet list.
         No open-wait: fallback art paints, sheets pop in. */
      if(root.XtrixKling.preloadFight)root.XtrixKling.preloadFight(kg);
      else root.XtrixKling.preload([kg+'-punch',kg+'-kick']);
    }catch(e){/* Kling art is optional: fallback sprites paint */}}
    if(rooftop){
      var loadRoof=function(data){
        if(!data)return;
        Object.keys(data).forEach(function(k){
          var im=new root.Image();im.src=data[k];U.roofImgs[k]=im;});};
      if(root.XTRIX_ROOFTOP_SPRITES)loadRoof(root.XTRIX_ROOFTOP_SPRITES);
      else{var sc=doc.createElement('script');
        sc.src='assets/rooftop-sprites/sprites-data.js?v=221';
        sc.onload=function(){loadRoof(root.XTRIX_ROOFTOP_SPRITES);};
        doc.head.appendChild(sc);}
      var loadBg=function(){
        if(!root.XTRIX_BOARD5_BG)return;
        U.roofBg={};
        if(typeof root.XTRIX_BOARD5_BG==='string'){
          var bim=new root.Image();bim.src=root.XTRIX_BOARD5_BG;
          U.roofBg.sky=bim;U.roofBgImg=bim;return;}
        Object.keys(root.XTRIX_BOARD5_BG).forEach(function(k){
          var im=new root.Image();im.src=root.XTRIX_BOARD5_BG[k];
          U.roofBg[k]=im;});
        U.roofBgImg=U.roofBg.sky;};
      /* v211: Cliff v201 painted layers restored. If a stale SW
         answers the lazy script, retry once cache-busted instead
         of leaving the old fallback skyline up. */
      var loadBgScript=function(retry){
        var bsc=doc.createElement('script');
        bsc.src='assets/board5-background/bg-data.js?v=221'+
          (retry?'&retry=1':'');
        bsc.onload=loadBg;
        bsc.onerror=function(){if(!retry)loadBgScript(true);};
        doc.head.appendChild(bsc);};
      if(root.XTRIX_BOARD5_BG&&typeof root.XTRIX_BOARD5_BG==='object')
        loadBg();
      else loadBgScript(false);
    }
    if(root.XtrixSfx&&root.XtrixSfx.preloadFight)
      try{root.XtrixSfx.preloadFight();}catch(e){}
    /* decode every pose now so a move never flashes a hologram */
    if(root.XtrixFightArt)Object.keys(root.XtrixFightArt).forEach(function(k){
      Object.keys(root.XtrixFightArt[k]).forEach(function(pose){
        var e=root.XtrixFightArt[k][pose];
        if(e&&e.src)cachedImg(k,pose,e.src);
      });
    });

    var box=el('div','dev-fight'+(board4?' df-board4':rooftop?' df-roof':' df-arena'));box.id='xtrixDevFight';
    box.setAttribute('role','dialog');
    box.setAttribute('aria-label',rooftop?'Board 5 — Carry the Signal':board4?(playerMode?'Board 4 — Server Vault':'Developer Board 4 Write Access test'):'Developer test fight');
    /* Inject styles only for the NEW combat-pass elements (focus
       bar, burst/dash button states, combo flash). The original
       df-* classes stay styled by the page stylesheet; anything
       not defined there is left alone. */
    var css=doc.createElement('style');css.id='xtrixDevFightCSS';
    css.textContent=[
      '.df-focus{margin-left:auto;width:120px;height:12px;',
      'background:rgba(0,0,0,.55);border:1px solid rgba(70,255,122,.30);',
      'position:relative;overflow:hidden;flex:0 0 auto;}',
      '.df-focus i{display:block;height:100%;width:0;',
      'background:linear-gradient(90deg,#37e0ff,#46ff7a);',
      'transition:width .08s linear;}',
      '.df-focus.ready{border-color:rgba(255,210,74,.85);',
      'box-shadow:0 0 10px rgba(255,210,74,.45);}',
      '.df-focus.ready i{background:linear-gradient(90deg,#ffd24a,#ff6b60);',
      'animation:dfxpulse 1s infinite;}',
      '@keyframes dfxpulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.4)}}',
      '.df-burst{position:relative;}',
      '.df-burst[disabled]{opacity:.42;pointer-events:none;}',
      '.df-structure{width:110px;height:12px;background:rgba(0,0,0,.55);',
      'border:1px solid rgba(55,224,255,.45);position:relative;',
      'overflow:hidden;flex:0 0 auto;}',
      '.df-structure i{display:block;height:100%;width:0;',
      'background:linear-gradient(90deg,#37e0ff,#ffd24a,#ff6b60);}',
      '.df-structure.hot{border-color:#ff6b60;',
      'box-shadow:0 0 10px rgba(255,107,96,.55);}',
      '.df-wire{width:138px;height:16px;background:rgba(0,0,0,.55);',
      'border:1px solid rgba(55,224,255,.7);position:relative;',
      'overflow:hidden;flex:0 0 auto;}',
      '.df-wire i{display:block;height:100%;width:100%;',
      'background:linear-gradient(90deg,#b8860b,#ffd24a);',
      'transition:width .08s linear;}',
      '.df-wire span{position:absolute;inset:0;display:flex;',
      'align-items:center;justify-content:center;font:700 10px',
      'Rajdhani,system-ui,sans-serif;letter-spacing:.08em;',
      'color:#eafff2;text-shadow:0 1px 3px #000;pointer-events:none;}',
      '.df-wire.ready{border-color:#46ff7a;',
      'box-shadow:0 0 12px rgba(70,255,122,.65);}',
      '.df-wire.ready i{background:linear-gradient(90deg,#37e0ff,#46ff7a);}',
      '.df-wire.low{border-color:#ff6b60;}',
      '.df-wire.low i{background:#ff6b60;}',
      '.df-arena .df-wire-btn{grid-column:span 2;height:48px;',
      'border-color:rgba(55,224,255,.8);color:#bdf3ff;}',
      '.df-wire-btn.ready{box-shadow:0 0 14px rgba(55,224,255,.65);}',
      '.df-wire-btn.low{opacity:.48;}',
      '.df-combo{position:absolute;top:56px;left:50%;',
      'transform:translateX(-50%);z-index:6;',
      'font:700 13px Rajdhani,system-ui,sans-serif;',
      'letter-spacing:.08em;color:#eafff2;background:rgba(2,12,7,.82);',
      'border:1px solid rgba(70,255,122,.65);border-radius:999px;',
      'padding:5px 12px;text-align:center;white-space:nowrap;}',
      '.df-burst.ready{box-shadow:0 0 12px rgba(255,210,74,.55);',
      'border-color:#ffd24a;color:#ffd24a;}'
    ].join('');
    box.appendChild(css);

    var hud=el('div','df-hud');
    var exitBtn=btn('df-btn df-exit','EXIT','Exit to developer options');
    var restartBtn=btn('df-btn','RESTART','Restart the test fight');
    var pauseBtn=btn('df-btn df-pause','❚❚','Pause');
    hud.appendChild(exitBtn);hud.appendChild(restartBtn);
    hud.appendChild(pauseBtn);
    hud.appendChild(el('span','df-title',rooftop?('BOARD 5 — CARRY THE SIGNAL'+(opts.roofLevel===2?' · LEVEL 2':'')):board4?(playerMode?'BOARD 4 — WRITE ACCESS':'DEV · BOARD 4 — WRITE ACCESS'):'DEV · TEST FIGHT'));
    var health=el('div','df-health');
    health.setAttribute('aria-label','Runner health');
    var healthBar=el('i','');health.appendChild(healthBar);
    hud.appendChild(health);
    var focus=el('div','df-focus');
    focus.setAttribute('aria-label','Focus meter — fills as you fight');
    var focusBar=el('i','');focus.appendChild(focusBar);
    hud.appendChild(focus);
    var structure=el('div','df-structure');
    structure.setAttribute('aria-label',
      'Runner structure — blocked hits fill it, it recovers when you stop blocking');
    structure.title='STRUCTURE';
    var structureBar=el('i','');structure.appendChild(structureBar);
    if(!board4&&!rooftop)hud.appendChild(structure);
    var wire=el('div','df-wire');
    wire.setAttribute('aria-label','Wire Fu recharge meter — full meter to use, about six seconds to recharge');
    wire.title='WIRE FU RECHARGE';
    var wireBar=el('i','');wire.appendChild(wireBar);
    var wireLabel=el('span','','WIRE FU READY');
    wire.appendChild(wireLabel);
    if(!board4&&!rooftop)hud.appendChild(wire);
    var waveEl=el('span','df-wave','');hud.appendChild(waveEl);
    var msgEl=el('span','df-msg','');hud.appendChild(msgEl);
    box.appendChild(hud);

    var wrap=el('div','df-wrap');box.appendChild(wrap);
    var cv=doc.createElement('canvas');cv.className='df-canvas';
    cv.width=960;cv.height=420;
    cv.setAttribute('aria-label','Training simulation arena');
    wrap.appendChild(cv);
    /* v215 D.L. screenshot: instruction wall covered play.
       One concise line, tap ✕ to dismiss, auto-hides. */
    var hint=el('div','df-hint');
    var hintText=el('span','',rooftop?
      'The PG power-route signal is trapped in the relay. Carry it roof to roof to the ringing phone — Xtrix will try to stop the transmission.':
      board4?
      'Hold HACK in the green zone \u00b7 knockdowns +1s \u00b7 SCRAMBLE breaks their lock \u00b7 timer out: reach the phone':
      '\u25c0\u25b6 AIM \u00b7 TAP TAP TAP \u00b7 TAP TAP KICK \u00b7 HOLD BLOCK');
    var hintX=btn('df-hint-x','\u2715','Dismiss instructions');
    hintX.addEventListener('click',function(){hint.classList.add('hidden');});
    hint.appendChild(hintText);hint.appendChild(hintX);
    setTimeout(function(){hint.classList.add('hidden');},rooftop?7000:4000);
    wrap.appendChild(hint);
    /* v256 Operator HUD (Luna portrait): Board 4/5 beats are
       text-only; voice stays elevator + ship. */
    var opHud=el('div','df-opHud op-hud hidden');
    opHud.setAttribute('role','status');
    opHud.setAttribute('aria-label','Operator Luna — tap to dismiss');
    opHud.innerHTML=root.OperatorHud?root.OperatorHud.html('df-opFrom','df-opBody'):
      '<div class="df-opFrom">OPERATOR</div><p class="df-opBody"></p>';
    wrap.appendChild(opHud);
    var opTimer=null;
    function showOp(text){
      var body=opHud.querySelector('.df-opBody');
      if(body)body.textContent=text;
      opHud.classList.remove('hidden');
      if(root.OperatorHud)root.OperatorHud.pulse(opHud);
      if(opTimer)clearTimeout(opTimer);
      opTimer=setTimeout(function(){opHud.classList.add('hidden');},5600);
    }
    opHud.addEventListener('pointerdown',function(e){
      if(e&&e.preventDefault)e.preventDefault();
      opHud.classList.add('hidden');});
    U.showOp=showOp;
    var legend=el('div','df-legend',rooftop?
      'WASD/ARROWS MOVE · J PUNCH · K KICK · SPACE JUMP · L GRAB / THROW · SHIFT TAP PARRY / HOLD BLOCK · E TAKEDOWN · DOUBLE-TAP DASH · P PAUSE':
      board4?
      'WASD/ARROWS MOVE · J PUNCH · K KICK · T SCRAMBLE · '+
      'L GRAB / THROW · SHIFT BLOCK · DOUBLE-TAP DASH · '+
      'HOLD E HACK · P PAUSE · R RESTART':
      'WASD/ARROWS MOVE · DOUBLE-TAP/FLICK DASH · J PUNCH · K KICK · '+
      'L GRAB/TAKEDOWN · SHIFT TAP PARRY / HOLD BLOCK · SPACE JUMP · '+
      'F BURST · G WIRE FU / SELECT TARGET · \u2190\u2192 SELECT IN HANG · K KICK DIVE · P PAUSE · R RESTART');
    legend.setAttribute('aria-hidden','true');
    wrap.appendChild(legend);
    var rotate=el('div','df-rotate');rotate.setAttribute('aria-hidden','true');
    var rotateIn=el('div','');
    rotateIn.appendChild(el('div','rot-ico','90°'));
    rotateIn.appendChild(el('p','','ROTATE · LANDSCAPE'));
    rotate.appendChild(rotateIn);wrap.appendChild(rotate);

    var controls=el('div','df-controls');
    var pad=el('div','df-pad');
    var padBtns={};
    [['up','▲','Move up a lane'],['left','◀','Move left'],
     ['right','▶','Move right'],['down','▼','Move down a lane']]
    .forEach(function(d){
      padBtns[d[0]]=btn('df-'+d[0],d[1],d[2]);
      pad.appendChild(padBtns[d[0]]);
    });
    controls.appendChild(pad);
    /* Floating joystick zone: left thumb anywhere in the lower-left
       area; base appears under the thumb, knob follows the drag.
       Fight buttons stay right and keep their own pointers, so
       move + punch/block work at the same time (multi-touch). */
    var joyZone=el('div','df-joyzone');
    joyZone.setAttribute('aria-label','Move - drag left thumb');
    var joyBase=el('div','df-joybase');
    var joyKnob=el('div','df-joyknob');
    var joyLabel=el('span','df-joylabel','MOVE');
    joyBase.appendChild(joyKnob);joyZone.appendChild(joyBase);
    joyZone.appendChild(joyLabel);
    wrap.appendChild(joyZone);
    var acts=el('div','df-acts');
    var blockBtn=btn('df-act','BLOCK','Block — hold');
    var dashBtn=btn('df-act df-dash','DASH','Dash — double-tap, or tap');
    var grabBtn=btn('df-act','GRAB','Grab, or throw who you hold');
    var jumpBtn=btn('df-act','JUMP','Jump');
    var burstBtn=btn('df-act df-burst','BURST','Focus burst — when the meter is full');
    var decoyBtn=btn('df-act','SCRAMBLE ×2',
      'Throw trace scrambler — breaks their lock onto a false signal, jams targeting, builds structure');
    /* v314 Option A: Board 4 SCRAMBLE is its own shoulder pill
       (RB mirror), always visible with count; diamond bottom
       is HACK only. */
    var scrambleBtn=btn('df-act df-shoulder','SCRAMBLE ×2',
      'Throw trace scrambler — breaks their lock onto a false signal, jams targeting, builds structure');
    var hackBtn=btn('df-act df-main','HACK','Hack — hold at a terminal');
    var punchBtn=btn('df-act df-main df-punch','TAP','Tap — tap three times for the combo; the third launches');
    var kickBtn=btn('df-act df-main','KICK','Kick — heavy; stomps a downed enforcer');
    var flowBtn=btn('df-act df-flow','XTRIX ARTS','Toggle Xtrix Arts fighting style / basic fight');
    var takedownBtn=btn('df-act df-takedown','TAKEDOWN','Takedown — finish a structure-broken enforcer');
    var tapBtn=btn('df-act df-main df-tap','TAP TO FIGHT','Tap — automated fighter engages');
    var wireBtn=btn('df-act df-wire-btn','WIRE FU','Wire Fu specialty: flip up and hang, select an enforcer, KICK to dive. Full recharge meter to use.');
    /* v183 Cliff: mode toggle out of combat - lives in the HUD,
       only shown while paused. Context button appears only when
       relevant (arena: BURST ready; Board 4 keeps HACK/DECOY). */
    var autoBtn=btn('df-btn df-mode','MODE: AUTO','Cycle AUTO / XTRIX ARTS / BASIC');
    autoBtn.style.display='none';hud.appendChild(autoBtn);
    var contextBtn=btn('df-act df-burst df-context','BURST','Context action — burst when ready');
    contextBtn.style.display='none';
    /* Board 4 layout (D.L. Dec 16): HACK BLOCK DASH GRAB DECOY
       PUNCH KICK - no JUMP, no BURST. Test fight unchanged. */
    /* v193 D.L.: new fight controls on ALL fighting boards.
       4 big buttons BLOCK/GRAB/PUNCH/KICK, GRAB->TAKEDOWN when
       BROKEN, flick/double-tap dash (no DASH button). Board 4
       context button = HACK near terminal (hold), else DECOY.
       Board 5 traversal keeps JUMP only. */
    /* v314 Option A Xbox-parity diamond (D.L. pick): KICK top (Y),
       PUNCH left (X), GRAB->TAKEDOWN right (B), context bottom (A):
       HACK Board 4 / JUMP Board 5 / BURST arena. BLOCK +
       SCRAMBLE/WIRE FU fixed shoulder pills (LB/RB mirror);
       TAP TO FIGHT small arena pill, AUTO only. Diamond positions
       remappable in Settings BUTTON MAP — FIGHTING (swap-only);
       only grid-area moves, IDs/bindings/labels follow action.
       Board 5 traversal: fight buttons fade, JUMP stays in place. */
    wireBtn.classList.add('df-shoulder');tapBtn.classList.add('df-shoulder');
    var shoulders=el('div','df-shoulders');
    /* v348 fewer buttons: TAP TO FIGHT pill removed (AUTO lives
       in pause MODE); BLOCK + one special shoulder only */
    /* v431 LOCK #7 (D.L. Dec 27, supersedes the v314 bottom
       slot): BLOCK leaves the shoulders and takes the diamond's
       bottom slot, low with the diamond. Shoulders keep only the
       board special: SCRAMBLE (Board 4) / WIRE FU (arena);
       Board 5 has none. The context button (HACK Board 4 /
       BURST arena) and Board 5's JUMP become overlays in the
       SAME bottom cell, painted above BLOCK and shown only
       while needed — HACK appears when a terminal is in range,
       never greyed in place (D.L.: "Hack shows up when hacking
       is needed"); JUMP shows in rooftop traversal, BURST when
       the meter can pay. The overlay is not a remap action. */
    (rooftop?[]:board4?[scrambleBtn]:[wireBtn])
      .forEach(function(b){shoulders.appendChild(b);});
    acts.appendChild(shoulders);
    var diamond=el('div','df-diamond');
    [[kickBtn,'kick','top'],[punchBtn,'punch','left'],
     [grabBtn,'grab','right'],[blockBtn,'block','bottom']]
     .forEach(function(d){
       d[0].classList.add('df-diamond-btn');
       d[0].setAttribute('data-fight-diamond',d[1]);
       d[0].style.gridArea=d[2];diamond.appendChild(d[0]);});
    var ctxOverlay=rooftop?jumpBtn:contextBtn;
    ctxOverlay.classList.add('df-diamond-btn');
    ctxOverlay.classList.add('df-context-overlay');
    ctxOverlay.style.gridArea='bottom';
    diamond.appendChild(ctxOverlay);
    var comboEl=el('div','df-combo','\u25c0\u25b6 AIM + TAP TAP TAP');
    comboEl.setAttribute('aria-live','polite');
    acts.appendChild(comboEl);
    acts.appendChild(diamond);
    if(root.XtrixFightButtonMap&&XtrixFightButtonMap.apply)
      XtrixFightButtonMap.apply(acts);
    controls.appendChild(acts);
    wrap.appendChild(controls);

    var end=el('div','df-end hidden');
    end.setAttribute('role','dialog');end.setAttribute('aria-label','Test fight result');
    var endTitle=el('b','','');end.appendChild(endTitle);
    var endText=el('p','','');end.appendChild(endText);
    var endRow=el('div','df-end-row');
    var retryBtn=btn('df-btn df-main-btn','RETRY');
    var endExitBtn=btn('df-btn','EXIT');
    var endNextBtn=btn('df-btn df-main-btn','RETURN TO PG ▸');
    endNextBtn.classList.add('hidden');
    endNextBtn.addEventListener('click',function(){
      var cb=U.rooftop?U.onWin:null;var winInfo={level:U.roofLevel,time:U.S.time,hits:U.S.hits,knockdowns:U.S.knockdowns,attempts:U.S.roof?U.S.roof.attempts:1};dispose();
      if(cb)cb(winInfo);
      else if(root.XtrixBoard5&&XtrixBoard5.start)XtrixBoard5.start();
    });
    /* v292 (D.L.): controller options on every board - fight
       pause (Board 4/5/arena) gets a real pause menu with
       RESUME + CONTROLLER, same padMap as Board 1/3/settings. */
    var pauseMenu=el('div','pause-menu df-pauseMenu hidden');
    pauseMenu.setAttribute('role','dialog');pauseMenu.setAttribute('aria-label','Paused');
    var pauseBox=el('div','pause-box');
    pauseBox.appendChild(el('div','status','❚❚ PAUSED'));
    var resumeBtn=btn('btn primary','▶ RESUME','Resume');
    var padBtn=btn('btn','🎮 CONTROLLER','Xbox controller options');
    padBtn.setAttribute('data-padmap','');
    pauseBox.appendChild(resumeBtn);pauseBox.appendChild(padBtn);
    pauseMenu.appendChild(pauseBox);wrap.appendChild(pauseMenu);
    U.pauseMenu=pauseMenu;
    endRow.appendChild(endNextBtn);
    endRow.appendChild(retryBtn);endRow.appendChild(endExitBtn);
    end.appendChild(endRow);wrap.appendChild(end);

    U.box=box;U.wrap=wrap;U.cv=cv;U.rotate=rotate;U.hint=hint;
    U.healthBar=healthBar;U.health=health;U.focusBar=focusBar;
    U.structureBar=structureBar;U.structureEl=structure;U.zoomT=0;U.jumpZoom=1;
    U.wireBar=wireBar;U.wireEl=wire;U.wireBtn=wireBtn;
    U.wireLabel=wireLabel;
    U.focus=focus;U.waveEl=waveEl;U.msgEl=msgEl;U.hint=hint;
    U.end=end;U.endTitle=endTitle;U.endText=endText;U.pauseBtn=pauseBtn;U.endNextBtn=endNextBtn;
    U.burstBtn=(board4||rooftop)?null:contextBtn;
    U.flowBtn=(board4||rooftop)?null:autoBtn;U.tapBtn=(board4||rooftop)?null:tapBtn;
    U.arena=!board4&&!rooftop;U.grabBtn=grabBtn;U.kickBtn=kickBtn;U.contextBtn=contextBtn;
    U.jumpBtn=rooftop?jumpBtn:null;U.comboEl=comboEl;
    U.roofFightBtns=rooftop?[blockBtn,grabBtn,punchBtn,kickBtn]:[];
    U.manualBtns=board4||rooftop?[]:[blockBtn,punchBtn,kickBtn];
    U.takedownBtn=null; /* v193 GRAB spot is TAKEDOWN */
    U.decoyBtn=board4?scrambleBtn:null;U.hackBtn=null; /* v314 scramble shoulder */
    if(board4||rooftop)focus.style.display='none'; /* no BURST, no dead meter */
    doc.body.appendChild(box);
    live=U;

    function clearInput(){
      U.keys={};U.touch={};U.pointers={};
      U.joy={id:null,cx:0,cy:0,x:0,y:0,mag:0};joyPending=null;
      joyBase.classList.remove('active');
      joyKnob.style.transform='translate(-50%,-50%)';
      [padBtns.up,padBtns.left,padBtns.right,padBtns.down,blockBtn,hackBtn]
        .forEach(function(b){b.classList.remove('held');});
    }
    U.clearInput=clearInput;
    function doAction(name,opts){
      if(!canUse())return;
      if(U.paused){
        if(name==='autoToggle'){action(U.S,name,opts);drain();paintHud(U);return;}
        if(name==='flowToggle'||name==='takedown'){
          U.S.banner='PAUSED — TAP ▶ TO RESUME';U.S.bannerT=1.25;
          drain();render(U);
        }
        return;
      }
      action(U.S,name,opts);drain();
    }
    U.doAction=doAction;
    function setPaused(v){
      U.paused=!!v;clearInput();
      pauseBtn.textContent=U.paused?'▶':'❚❚';
      if(U.pauseMenu)U.pauseMenu.classList.toggle('hidden',!U.paused);
      if(U.arena)autoBtn.style.display=U.paused?'':'none';
      render(U);
    }
    U.setPaused=setPaused;
    function restart(){
      if(!canUse())return false;
      U.S=create({reduced:U.reduced,board4:U.board4,rooftop:U.rooftop,
        roofWave:U.roofWave,roofLevel:U.roofLevel,
        flow:U.S?U.S.flow:undefined,flowLearned:U.flowLearned});U.sparks=[];U.cam=null;
      U.endShown=false;U.hintT=7;hint.classList.remove('hidden');
      end.classList.add('hidden');U.paused=false;
      if(U.pauseMenu)U.pauseMenu.classList.add('hidden');
      pauseBtn.textContent='❚❚';clearInput();drain();paintHud(U);
      render(U);return true;
    }
    U.restart=restart;
    function dispose(){
      if(U.raf&&root.cancelAnimationFrame)root.cancelAnimationFrame(U.raf);
      doc.removeEventListener('keydown',kd);
      doc.removeEventListener('keyup',ku);
      doc.removeEventListener('visibilitychange',onVis);
      if(root.removeEventListener){
        root.removeEventListener('resize',onResize);
        root.removeEventListener('blur',clearInput);
        root.removeEventListener('xtrix-joystick',onJoySetting);
        root.removeEventListener('pointermove',joyMove);
        root.removeEventListener('pointerup',joyOff);
        root.removeEventListener('pointercancel',joyOff);
      }
      if(box.remove)box.remove();
      doc.body.style.overflow='';if(doc.documentElement&&doc.documentElement.style)doc.documentElement.style.overflow='';doc.body.style.touchAction=''; /* v191 backing out must never freeze page scroll */
      if(root.XtrixPhoneRing){root.XtrixPhoneRing.stop('board4');root.XtrixPhoneRing.stop('board5');}
      if(live===U)live=null;
      playerMode=false;
    }
    U.dispose=dispose;
    function exitToDev(){
      var wasPlayer=playerMode;
      dispose();
      if(opts.onExit)try{opts.onExit();}catch(e){}
      if(!wasPlayer&&canUse()&&root.XtrixDevTools)root.XtrixDevTools.open();
      if(root.refreshBoard4Gate)root.refreshBoard4Gate();
    }
    exitBtn.addEventListener('click',exitToDev);
    endExitBtn.addEventListener('click',exitToDev);
    restartBtn.addEventListener('click',function(){restart();});
    retryBtn.addEventListener('click',function(){restart();});
    pauseBtn.addEventListener('click',function(){setPaused(!U.paused);});
    resumeBtn.addEventListener('click',function(){setPaused(false);});

    /* --- floating joystick --- */
    function joySetting(){
      /* settings plug-in owns persistence; fight reads it live */
      try{
        if(root.XtrixSfx&&root.XtrixSfx.joystickOn)
          return root.XtrixSfx.joystickOn()!==false;
      }catch(e){}
      return true;
    }
    function applyJoySetting(){
      U.joyOn=joySetting();
      joyZone.style.display=U.joyOn?'':'none';
      pad.style.display=U.joyOn?'none':'';
      if(!U.joyOn)clearInput();
    }
    function onJoySetting(){if(live===U)applyJoySetting();}
    if(root.addEventListener)
      root.addEventListener('xtrix-joystick',onJoySetting);
    var joyZr=null,joyPending=null,joyRaf=0,joyLastSeen=0,joyPointerAt=0;
    function joyVectorAt(dx,dy){
      var v=joyVector(dx,dy,JOY.radius);
      U.joy.x=v.x;U.joy.y=v.y;U.joy.mag=v.mag;
      var km=Math.sqrt(dx*dx+dy*dy),cap=JOY.radius;
      var kx=km>cap?dx/km*cap:dx,ky=km>cap?dy/km*cap:dy;
      joyKnob.style.transform='translate(calc(-50% + '+kx+'px),'+
        'calc(-50% + '+ky+'px))';
    }
    function joyPlace(cx,cy,dx,dy){
      /* base position only on press: reading layout + writing
         left/top on every pointermove was frame-stall fuel */
      joyBase.style.left=(cx-joyZr.left)+'px';
      joyBase.style.top=(cy-joyZr.top)+'px';
      joyVectorAt(dx,dy);
    }
    /* v380 anti-stall: latest point only, painted/emitted once per
       frame; zone rect refreshed then so a layout shift mid-drag
       cannot leave the base centre stale under the thumb. */
    function joyFlush(){
      joyRaf=0;
      if(U.joy.id==null||!joyPending)return;
      var zr=joyZone.getBoundingClientRect();
      if(joyZr){U.joy.cx+=zr.left-joyZr.left;U.joy.cy+=zr.top-joyZr.top;
        joyBase.style.left=(U.joy.cx-zr.left)+'px';
        joyBase.style.top=(U.joy.cy-zr.top)+'px';}
      joyZr=zr;
      var pt=joyPending;joyPending=null;
      joyVectorAt(pt.x-U.joy.cx,pt.y-U.joy.cy);
    }
    function joySchedule(){
      if(joyRaf)return;
      joyRaf=root.requestAnimationFrame?root.requestAnimationFrame(joyFlush)
        :(joyFlush(),0);}
    var joySamples=[],joyTap={side:0,t:0},joyDashAt=0;
    function joyDown(e){
      var now=Date.now();
      if(!U.joyOn)return;
      /* stale-id takeover: a lost up/cancel never wedges the stick */
      if(U.joy.id!=null&&now-joyLastSeen<1200)return;
      joySamples=[{t:now,x:e.clientX,y:e.clientY}];joyPending=null;
      if(e&&e.preventDefault)e.preventDefault();
      if(e.pointerId!=null&&typeof e.pointerId==='number'){
        joyPointerAt=now;
        try{joyZone.setPointerCapture(e.pointerId);}catch(err){}}
      joyZr=joyZone.getBoundingClientRect();
      /* clamp the floating base inside the zone so the knob
         never slides under the fight buttons or off-screen */
      var cx=clamp(e.clientX,joyZr.left+62,joyZr.right-62);
      var cy=clamp(e.clientY,joyZr.top+62,joyZr.bottom-62);
      U.joy.id=e.pointerId;U.joy.cx=cx;U.joy.cy=cy;joyLastSeen=now;
      joyBase.classList.add('active');
      joyPlace(cx,cy,e.clientX-cx,e.clientY-cy);
    }
    function joyMove(e){
      if(U.joy.id==null||e.pointerId!==U.joy.id)return;
      if(e&&e.preventDefault)e.preventDefault();
      var pt=e;
      try{var co=e.getCoalescedEvents&&e.getCoalescedEvents();
        if(co&&co.length)pt=co[co.length-1];}catch(err){}
      joyLastSeen=Date.now();
      joySamples.push({t:joyLastSeen,x:pt.clientX,y:pt.clientY});
      /* origin + recent tail only: a long hold used to grow this
         array every pointermove until GC hitched the frame */
      if(joySamples.length>24)
        joySamples=[joySamples[0]].concat(joySamples.slice(-23));
      joyPending={x:pt.clientX,y:pt.clientY};joySchedule();
    }
    function joyOff(e){
      if(U.joy.id==null||(e&&e.pointerId!=null&&e.pointerId!==U.joy.id))return;
      /* v183 dash gesture (arena + roof; Board 4 layout untouched
         until D.L. approves): flick = dash that way. Quick small
         taps on same side twice = double-tap dash. Guards: flick
         travel/speed/axis in dashGesture, 650ms between dashes,
         tap must be short and near-still so walking never dashes. */
      if(e&&e.clientX!=null){ /* v193 flick dash all boards */
        var now=Date.now();
        joySamples.push({t:now,x:e.clientX,y:e.clientY});
        var g=dashGesture(joySamples),a=joySamples[0];
        var moved=Math.hypot(e.clientX-a.x,e.clientY-a.y);
        if(g&&now-joyDashAt>650){joyDashAt=now;joyTap={side:0,t:0};
          doAction('dash',g.dy?{dy:g.dy}:{dir:g.dir});}
        else if(now-a.t<200&&moved<26){
          var zr=joyZone.getBoundingClientRect();
          var side=e.clientX<zr.left+zr.width/2?-1:1;
          var vside=e.clientY<zr.top+zr.height/2?-1:1;
          var key=Math.abs(e.clientY-(zr.top+zr.height/2))>
            Math.abs(e.clientX-(zr.left+zr.width/2))?'v'+vside:'h'+side;
          if(joyTap.side===key&&now-joyTap.t>70&&now-joyTap.t<320&&
             now-joyDashAt>650){joyDashAt=now;joyTap={side:0,t:0};
            if(key[0]==='v')doAction('dash',{dy:vside});
            else doAction('dash',{dir:side});}
          else joyTap={side:key,t:now};
        }
      }
      joySamples=[];joyPending=null;
      U.joy={id:null,cx:0,cy:0,x:0,y:0,mag:0};
      joyBase.classList.remove('active');
      joyKnob.style.transform='translate(-50%,-50%)';
    }
    /* v380: capture loss alone never releases; window tracking
       below follows the still-down finger to a real up/cancel. */
    function joyLost(e){if(e.pointerId===U.joy.id){
      try{joyZone.setPointerCapture(e.pointerId);}catch(err){}}}
    function joyTouch(e){
      var ts=e.changedTouches||[];
      for(var i=0;i<ts.length;i++)
        if(U.joy.id==null||'t'+ts[i].identifier===U.joy.id)return ts[i];
      return null;}
    function joyTDown(e){
      if(U.joy.id!=null||Date.now()-joyPointerAt<700)return;
      var t=joyTouch(e);if(!t)return;
      joyDown({pointerId:'t'+t.identifier,clientX:t.clientX,
        clientY:t.clientY,preventDefault:function(){e.preventDefault();}});}
    function joyTMove(e){var t=joyTouch(e);
      if(!t||U.joy.id!=='t'+t.identifier)return;
      joyMove({pointerId:U.joy.id,clientX:t.clientX,clientY:t.clientY,
        preventDefault:function(){e.preventDefault();}});}
    function joyTUp(e){var t=joyTouch(e);
      if(!t||U.joy.id!=='t'+t.identifier)return;
      joyOff({pointerId:U.joy.id,clientX:t.clientX,clientY:t.clientY,
        preventDefault:function(){e.preventDefault();}});}
    joyZone.addEventListener('pointerdown',joyDown);
    joyZone.addEventListener('pointermove',joyMove);
    joyZone.addEventListener('pointerup',joyOff);
    joyZone.addEventListener('pointercancel',joyOff);
    joyZone.addEventListener('lostpointercapture',joyLost);
    joyZone.addEventListener('touchstart',joyTDown,{passive:false});
    joyZone.addEventListener('touchmove',joyTMove,{passive:false});
    joyZone.addEventListener('touchend',joyTUp,{passive:false});
    joyZone.addEventListener('touchcancel',joyTUp,{passive:false});
    if(root.addEventListener){
      root.addEventListener('pointermove',joyMove);
      root.addEventListener('pointerup',joyOff);
      root.addEventListener('pointercancel',joyOff);}
    applyJoySetting();

    /* js/controls.js, mirrored: pointer capture per finger, a hold
       survives another finger lifting, taps fire on pointerdown */
    function bindHold(b,prop){
      function on(e){if(e&&e.preventDefault)e.preventDefault();
        try{b.setPointerCapture(e.pointerId);}catch(err){}
        (U.pointers[prop]||(U.pointers[prop]={}))[e&&e.pointerId]=true;
        U.touch[prop]=true;b.classList.add('held');}
      function off(e){var m=U.pointers[prop];
        if(m&&e&&e.pointerId!=null)delete m[e.pointerId];
        if(m&&Object.keys(m).length)return;
        U.touch[prop]=false;b.classList.remove('held');}
      b.addEventListener('pointerdown',on);
      b.addEventListener('pointerup',off);
      b.addEventListener('pointercancel',off);
      b.addEventListener('lostpointercapture',off);
    }
    function bindTap(b,fn){
      var lastDown=0;
      b.addEventListener('pointerdown',function(e){
        if(e&&e.preventDefault)e.preventDefault();
        lastDown=Date.now();fn();});
      b.addEventListener('click',function(){
        if(Date.now()-lastDown<600)return;fn();});
    }
    /* double-tap on the left/right pad buttons also fires a dash,
       mirroring the keyboard gesture so touch players get the same
       escape verb without a dedicated button. */
    function bindDashTap(b,dir){
      var last=0;
      b.addEventListener('pointerdown',function(e){
        if(e&&e.preventDefault)e.preventDefault();
        var now=Date.now();
        if(now-last<DASH.doubleTap*1000)doAction('dash',{dir:dir});
        last=now;
        (U.pointers[dir>0?'right':'left']||(U.pointers[dir>0?'right':'left']={}))
          [e&&e.pointerId]=true;
        U.touch[dir>0?'right':'left']=true;b.classList.add('held');
      });
      b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);
      b.addEventListener('lostpointercapture',off);
      function off(e){var prop=dir>0?'right':'left';
        var m=U.pointers[prop];
        if(m&&e&&e.pointerId!=null)delete m[e.pointerId];
        if(m&&Object.keys(m).length)return;
        U.touch[prop]=false;b.classList.remove('held');}
    }
    if(true){
      /* v193 all boards: double-tap pad up/down = lane dodge */
      [['up',-1],['down',1]].forEach(function(d){
        var last=0,b=padBtns[d[0]];
        b.addEventListener('pointerdown',function(){
          var now=Date.now();
          if(now-last<DASH.doubleTap*1000)doAction('dash',{dy:d[1]});
          last=now;});
        bindHold(b,d[0]);});
    }
    bindDashTap(padBtns.left,-1);
    bindDashTap(padBtns.right,1);
    bindHold(blockBtn,'block');
    bindHold(hackBtn,'hack');
    function dirOpts(){
      /* v348 every board: held direction chooses the side */
      var inp=U.readInput?U.readInput():{};
      var mx=typeof inp.mx==='number'?inp.mx:0;
      var my=typeof inp.my==='number'?inp.my:0;
      var face=U.S.player.face;
      return {side:Math.abs(mx)>.35?(mx>0?1:-1):0,
        dir:Math.abs(mx)>.35?(mx*face>0?1:-1):0,
        lane:board4||rooftop?0:(Math.abs(my)>.55?(my>0?1:-1):0)};
    }
    function bindHoldTap(b,name){
      if(board4||rooftop){bindTap(b,function(){doAction(name,dirOpts());});return;}
      var timer=0,fired=false,downAt=0;
      b.addEventListener('pointerdown',function(e){
        if(e&&e.preventDefault)e.preventDefault();
        /* v338: KICK dive fires on the press in Wire Fu, not on
           release - the hang clock/anti-air does not wait. */
        if(name==='kick'&&U.S.player.wireFu&&
           U.S.player.wirePhase!=='dive'){
          fired=true;doAction('kick');paintHud(U);return;}
        fired=false;downAt=Date.now();
        timer=(root.setTimeout||(typeof setTimeout!=='undefined'?setTimeout:null))&&
          (root.setTimeout||setTimeout)(function(){fired=true;
          var o=dirOpts();o.held=true;doAction(name,o);paintHud(U);},280);});
      function up(){
        if(timer&&(root.clearTimeout||typeof clearTimeout!=='undefined'))
          (root.clearTimeout||clearTimeout)(timer);timer=0;
        if(!fired&&Date.now()-downAt<600)doAction(name,dirOpts());
        fired=false;}
      b.addEventListener('pointerup',up);
      b.addEventListener('pointercancel',function(){
        if(timer&&(root.clearTimeout||typeof clearTimeout!=='undefined'))
          (root.clearTimeout||clearTimeout)(timer);timer=0;fired=false;});
    }
    bindHoldTap(punchBtn,'punch');
    bindHoldTap(kickBtn,'kick');
    if(!board4)bindTap(jumpBtn,function(){doAction('jump');});
    bindTap(dashBtn,function(){doAction('dash');});
    if(!board4&&!rooftop)bindTap(wireBtn,function(){
      var d=(U.keys.ArrowLeft||U.keys.KeyA)?-1:
        (U.keys.ArrowRight||U.keys.KeyD)?1:U.S.player.face;
      doAction('wirefu',{dir:d});paintHud(U);});
    if(!board4&&!rooftop)cv.addEventListener('pointerdown',
      function(e){
        var pp=U.S.player;
        if(!pp.wireFu||pp.wirePhase!=='hang')return;
        var r=cv.getBoundingClientRect();
        var scale=(U.V?U.V.h:ARENA.h)/ARENA.h;
        var wx=(U.cam||0)+(e.clientX-r.left)/scale;
        var wy=(e.clientY-r.top)/scale;
        var best=null,bd=1e9;
        wireCandidates(U.S).forEach(function(en){
          if(Math.abs(en.x-wx)<=78&&wy>=en.y-245&&wy<=en.y+24){
            var d=Math.abs(en.x-wx);
            if(d<bd){bd=d;best=en;}}});
        if(best){doAction('wireSelect',{id:best.id});
          paintHud(U);}
      });
    if(board4){
      bindTap(scrambleBtn,function(){doAction('decoy');paintHud(U);});
      /* v314 diamond bottom: hold = HACK near terminal only;
         SCRAMBLE lives on its shoulder pill. */
      contextBtn.addEventListener('pointerdown',function(e){
        if(e&&e.preventDefault)e.preventDefault();
        var ha=hackAlignment(U.S);
        if(ha&&ha.near){U.touch.hack=true;contextBtn.classList.add('held');}});
      ['pointerup','pointercancel','lostpointercapture'].forEach(function(ev){
        contextBtn.addEventListener(ev,function(){
          U.touch.hack=false;contextBtn.classList.remove('held');});});
    }
    else if(!rooftop)bindTap(contextBtn,function(){
      var pp=U.S.player;
      doAction('burst'); /* v345: no baton pickup/throw */
      paintHud(U);});
    function flashBtn(b){
      b.classList.add('tap-flash');
      if(root.setTimeout)root.setTimeout(function(){
        b.classList.remove('tap-flash');},190);
    }
    if(!board4){bindTap(autoBtn,function(){flashBtn(autoBtn);
      doAction('autoToggle');paintHud(U);});
      bindTap(tapBtn,function(){flashBtn(tapBtn);
        doAction('tap');paintHud(U);});}
    if(!board4||U.flowLearned)bindTap(takedownBtn,function(){
      flashBtn(takedownBtn);doAction('takedown');paintHud(U);});
    bindTap(grabBtn,function(){
      /* v183 arena: same spot - BROKEN enemy turns GRAB into
         TAKEDOWN (glowing, paintHud). Else grab / throw held. */
      var broken=U.S.flow&&U.S.enemies.some(function(en){
        return en.mode==='broken';});
      if(broken){flashBtn(grabBtn);doAction('takedown');paintHud(U);}
      else if(U.S.player.mode==='holding')doAction('throw');
      else doAction('grab',dirOpts());
    });

    function kd(e){
      if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||''))return;
      if(live!==U)return;
      if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space']
        .indexOf(e.code)>=0&&e.preventDefault)e.preventDefault();
      if((e.code==='KeyP'||e.key==='Escape')&&!e.repeat){
        setPaused(!U.paused);return;
      }
      if(e.code==='KeyR'&&!e.repeat){restart();return;}
      var autoArena=!board4&&U.S.auto;
      /* double-tap dash on keyboard: A/D or arrows, non-repeat only.
         AUTO parity: manual dash/kick/jump/block stay off, same
         as touch; specials (F/E/L) and V cycle stay live. */
      if(!e.repeat&&!autoArena){
        var now=Date.now();
        if(e.code==='ArrowLeft'||e.code==='KeyA'){
          if(now-U.lastTap.left<DASH.doubleTap*1000)
            doAction('dash',{dir:-1});
          U.lastTap.left=now;
        }else if(e.code==='ArrowRight'||e.code==='KeyD'){
          if(now-U.lastTap.right<DASH.doubleTap*1000)
            doAction('dash',{dir:1});
          U.lastTap.right=now;
        }else if((e.code==='ArrowUp'||e.code==='KeyW')){
          if(now-U.lastTap.up<DASH.doubleTap*1000)
            doAction('dash',{dy:-1});
          U.lastTap.up=now;
        }else if((e.code==='ArrowDown'||e.code==='KeyS')){
          if(now-U.lastTap.down<DASH.doubleTap*1000)
            doAction('dash',{dy:1});
          U.lastTap.down=now;
        }
      }
      if(e.code==='KeyF'&&!e.repeat&&!board4&&!rooftop){doAction('burst');return;}
      if(e.code==='KeyG'&&!e.repeat&&!board4&&!rooftop){ /* v347: Wire Fu arena only */
        doAction('wirefu',{dir:(U.keys.ArrowLeft||U.keys.KeyA)?-1:
          (U.keys.ArrowRight||U.keys.KeyD)?1:U.S.player.face});return;}
      if(e.code==='KeyV'&&!e.repeat&&!board4&&!rooftop){doAction('autoToggle');paintHud(U);return;}
      if(e.code==='KeyJ'&&!e.repeat&&!board4&&U.S.auto){doAction('tap');return;}
      if(e.code==='KeyE'&&!e.repeat&&rooftop){doAction('takedown');return;}
      if(e.code==='KeyT'&&!e.repeat&&board4){doAction('decoy');return;}
      U.keys[e.code]=true;
      if(U.paused||e.repeat)return;
      var kSide=(U.keys.ArrowLeft||U.keys.KeyA)?-1:
        (U.keys.ArrowRight||U.keys.KeyD)?1:0;
      if(e.code==='KeyJ')doAction('punch',{side:kSide});
      else if(e.code==='KeyK'&&!autoArena){
        /* KICK while holding a direction after a grab = throw that
           way; otherwise a heavy kick. */
        if(U.S.player.mode==='holding'){
          var d=0;
          if(U.keys.ArrowUp||U.keys.KeyW)d=0;
          else if(U.keys.ArrowLeft||U.keys.KeyA)d=-1;
          else if(U.keys.ArrowRight||U.keys.KeyD)d=1;
          else d=U.S.player.face;
          doAction('throw',{dir:d});
        }else doAction('kick',{side:kSide});
      }
      else if(e.code==='Space'&&!board4&&!autoArena)doAction('jump');
      else if(e.code==='KeyL'){
        if(U.S.flow&&U.S.enemies.some(function(en){
          return en.mode==='broken';}))doAction('takedown');
        else if(U.S.player.mode==='holding'){
          var d2=U.S.player.face;
          if(U.keys.ArrowUp||U.keys.KeyW)d2=0;
          else if(U.keys.ArrowLeft||U.keys.KeyA)d2=-1;
          else if(U.keys.ArrowRight||U.keys.KeyD)d2=1;
          doAction('throw',{dir:d2});
        }else doAction('grab',{side:kSide});
      }
    }
    function ku(e){U.keys[e.code]=false;}
    function onResize(){if(live===U){resize(U);render(U);}}
    function onVis(){
      if(doc.hidden&&live===U){clearInput();setPaused(true);}
    }
    doc.addEventListener('keydown',kd);
    doc.addEventListener('keyup',ku);
    doc.addEventListener('visibilitychange',onVis);
    if(root.addEventListener){
      root.addEventListener('resize',onResize);
      root.addEventListener('blur',clearInput);
    }
    U.readInput=function(){
      var k=U.keys,t=U.touch;
      var dx=(k.ArrowRight||k.KeyD||t.right?1:0)-
        (k.ArrowLeft||k.KeyA||t.left?1:0);
      var dy=(k.ArrowDown||k.KeyS||t.down?1:0)-
        (k.ArrowUp||k.KeyW||t.up?1:0);
      var analog=U.joyOn&&U.joy.id!=null;
      return {
        mx:analog?U.joy.x:dx,my:analog?U.joy.y:dy,
        left:dx<0||(analog&&U.joy.x<-.25),
        right:dx>0||(analog&&U.joy.x>.25),
        up:dy<0||(analog&&U.joy.y<-.25),
        down:dy>0||(analog&&U.joy.y>.25),
        block:!(!board4&&U.S.auto)&&!!(k.ShiftLeft||k.ShiftRight||t.block),
        hack:!!(k.KeyE||t.hack)};
    };
    function drain(){drainEvents(U);}
    U.drain=drain;
    function showStory(U,kind){
      var imgs=root.XTRIX_BOARD4_STORY_IMAGES;if(!imgs)return;
      var sex=U.S.artRunner==='runnerF'?'female':'male';
      var keys=kind==='intro'?
        [(sex==='female'?'board4-v2-02-writing-code-female':
          'board4-v2-01-writing-code-male'),
         'board4-v2-03-fight-upload-'+sex]:
        ['board4-v2-04-developer-access-'+sex];
      keys=keys.filter(function(k){return !!imgs[k];});
      if(!keys.length)return; /* never a blank opaque overlay */
      var lines=kind==='intro'?
        ["OPERATOR: Write Access. Clock's running, enforcers know it. Hack the lines, I'll call trouble.",
         "OPERATOR: Hold it... hold it... they're not happy about this. Keep going."]:
        ["OPERATOR: That's all of them — phone's ringing. Run, I'll hold the line open."];
      var ov=el('div','df-story');ov.setAttribute('role','dialog');
      ov.style.cssText='position:absolute;inset:0;z-index:9;background:rgba(2,8,6,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;text-align:center';
      var img=doc.createElement('img');img.alt='Board 4 story panel';
      img.style.cssText='max-width:min(92vw,760px);max-height:62vh;object-fit:contain;border:1px solid rgba(70,255,122,.4)';
      var cap=el('p','',lines[0]);
      cap.style.cssText='color:#d6ffe0;font:600 16px Rajdhani,system-ui,sans-serif;margin:0';
      var nx=btn('df-btn df-main-btn','CONTINUE');
      var i=0;img.src=imgs[keys[0]]||''; /* v256 story beats text-only */
      nx.addEventListener('click',function(){
        i++;if(i<keys.length){img.src=imgs[keys[i]]||'';cap.textContent=lines[i]||'';}
        else{U.paused=false;ov.remove();}});
      ov.appendChild(img);ov.appendChild(cap);ov.appendChild(nx);
      U.wrap.appendChild(ov);U.paused=true;U.storyOv=ov;
    }
    U.showStory=showStory;

    if(board4)showStory(U,'intro');
    resize(U);drain();paintHud(U);render(U);
    U.last=root.performance&&root.performance.now?
      root.performance.now():0;
    U.raf=root.requestAnimationFrame(function(ts){loop(U,ts);});
    return true;
  }

  /* drainEvents now scales hitstop / shake / flash to the weight of
     the blow (a jab vs a launcher vs a burst feel different), and
     bias sparks in the direction of the hit instead of a uniform
     ring. launch and burst get their own particle shapes. */
  function drainEvents(U){
    var sounds={hit:'deny',hurt:'deny',knockdown:'hide',block:'click',
      throw:'throwFx',grab:'click',wave:'warn',clear:'success',
      win:'success',lose:'caught',dash:'click',burst:'throwFx',
      decoy:'throwFx',noise:'warn',tooClose:'deny',noDecoys:'deny',
      launch:'deny',hack:'hackDone',agent:'caught',phone:'warn',
      parry:'click',structureBreak:'warn',takedown:'hide',
      envThrow:'throwFx',guardBreak:'caught',flowSwitch:'click',
      avoid:'click',pickup:'click',weaponThrow:'throwFx',
      wallHit:'hide',groundBounce:'hide',enemyBlock:'click',
      wireFu:'throwFx',wireHang:'click',wireWall:'click',
      wireCounter:'warn',wireKick:'throwFx',wireLand:'click',
      timebonus:'click'};
    U.S.events.splice(0).forEach(function(e){
      /* v148 sampled impact replaces the synth thock on landed
         punch/kick only (whiffs stay silent); kick is the same
         crop pitched down/heavier in settings-sfx.js. */
      /* v256: same beats, HUD text instead of voice. */
      /* v277: immediate Operator info = text on capability phone;
         normal beats stay on separate Modal Operator HUD. */
      var opText=function(t){
        if(root.XtrixCapabilityHud&&root.XtrixCapabilityHud.text)
          root.XtrixCapabilityHud.text(t);
        else if(U.showOp)U.showOp(t);};
      if(U.rooftop&&e.type==='clear'){
        if(U.S.wave>=5)opText("Last one. Phone's ringing for you. Jump.");
        else if(U.showOp)U.showOp("Roof's clear. Run, jump, next one. I've got you.");}
      else if(U.rooftop&&e.type==='ledge')U.showOp&&U.showOp('Grabbed it — good hands. Run it up again.');
      else if(U.rooftop&&e.type==='phone')opText("Last one. Phone's ringing for you. Jump.");
      else if(U.rooftop&&e.type==='win')U.showOp&&U.showOp("You brought them home. Hear that quiet? That's us winning.");
      else if(U.board4&&e.type==='hack'&&!U.pgPowerReveal){U.pgPowerReveal=true;opText('See that draw? Xtrix rations PG power to run itself. Ship lessons — learn what solar fully charges their batteries.');}
      else if(U.board4&&e.type==='agent')opText("He's in. You can't beat him, hear me? Phone. Only the phone.");
      else if(U.board4&&e.type==='win')opText("That's all of them — phone's ringing. Run, I'll hold the line open.");
      if(/^punch/.test(e.kind||''))sfx('punchHit');
      else if(e.kind==='kick'||e.kind==='jumpKick')sfx('kickHit');
      else if(sounds[e.type])sfx(sounds[e.type]);
      /* v143 haptics (Cliff feel layer): distinct buzz per FLOW
         beat, gated by the player's vibration setting inside
         XtrixSfx.buzz - reduced motion still kills shake/flash
         below, haptics follow their own setting. */
      var buzz={parry:35,structureBreak:[45,30,45],
        takedown:[70,40,120],guardBreak:[80,40,80],avoid:25,
        wallHit:55,groundBounce:45,wireCounter:45,wireWall:35,
        envThrow:50,knockdown:40}[e.type]||
        (e.type==='hurt'&&e.heavy?70:0);
      if(buzz&&root.XtrixSfx&&root.XtrixSfx.buzz)
        try{root.XtrixSfx.buzz(buzz);}catch(err){}
      if(e.type==='agent'){U.shake=Math.max(U.shake,9);
        U.flash=Math.max(U.flash,.12);U.flashColor='#ff3b30';}
      if(e.zoom&&e.zoom>1)U.zoomT=.45;
      if(U.reduced)return; /* no shake, hitstop, flash or sparks */
      var uiArena=!U.board4&&!U.rooftop;
      var dir=e.dir||(e.x>=U.S.player.x?1:-1);
      if(e.type==='hit'||e.type==='hurt'){
        var w=e.heavy?1.7:1;
        if(!uiArena)U.hitstop=Math.max(U.hitstop,e.hitstop||(e.heavy?.052:.030));
        U.shake=Math.max(U.shake,3.4*w);
        U.flash=Math.max(U.flash,e.heavy?.06:.04);
        U.flashColor=e.type==='hurt'?'#ff6b60':'#9dffbe';
        spawnHitSparks(U,e,dir,e.heavy?11:8,
          e.type==='hurt'?'#ff6b60':'#9dffbe');
      }else if(e.type==='parry'||e.type==='structureBreak'||
          e.type==='takedown'||e.type==='envThrow'||
          e.type==='avoid'||e.type==='wallHit'||
          e.type==='groundBounce'){
        if(!uiArena)U.hitstop=Math.max(U.hitstop,e.hitstop||.07);
        U.shake=Math.max(U.shake,e.type==='takedown'?9:6);
        U.flash=Math.max(U.flash,.06);U.flashColor='#ffd24a';
        spawnHitSparks(U,e,dir,14,'#ffd24a');
      }else if(e.type==='block'){
        if(!uiArena)U.hitstop=Math.max(U.hitstop,.022);
        U.shake=Math.max(U.shake,2.4);
        U.flash=Math.max(U.flash,.03);U.flashColor='#37e0ff';
        spawnHitSparks(U,e,dir,6,'#37e0ff');
      }else if(e.type==='knockdown'){
        if(!uiArena)U.hitstop=Math.max(U.hitstop,.085);
        U.shake=Math.max(U.shake,7.6);
        U.flash=Math.max(U.flash,.07);U.flashColor='#ffd24a';
        spawnHitSparks(U,e,dir,14,'#ffd24a');
      }else if(e.type==='launch'){
        /* launch sparks shoot upward to sell the pop */
        if(!uiArena)U.hitstop=Math.max(U.hitstop,.06);
        U.shake=Math.max(U.shake,5.5);
        U.flash=Math.max(U.flash,.05);U.flashColor='#9dffbe';
        for(var i=0;i<10;i++){
          U.sparks.push({x:e.x,y:e.y,
            vx:(Math.random()-.5)*220+dir*60,
            vy:-220-Math.random()*180,t:.42,color:'#9dffbe'});
        }
      }else if(e.type==='wireLand'){
        /* v345 touchdown: dust burst along the floor + thump */
        U.shake=Math.max(U.shake,4);
        for(var li=0;li<14;li++){
          var la=li/14*Math.PI*2;
          U.sparks.push({x:e.x,y:e.y-4,
            vx:Math.cos(la)*(90+Math.random()*130),
            vy:-Math.abs(Math.sin(la))*46,t:.38,
            color:li%2?'#37e0ff':'#9dffbe'});}
      }else if(e.type==='wireFu'||e.type==='wireHang'||
          e.type==='wireWall'||e.type==='wireCounter'){
        spawnHitSparks(U,e,dir,e.type==='wireCounter'?14:7,
          e.type==='wireCounter'?'#ffd24a':'#37e0ff');
      }else if(e.type==='burst'){
        if(!uiArena)U.hitstop=Math.max(U.hitstop,.10);
        U.shake=Math.max(U.shake,11);
        U.flash=Math.max(U.flash,.11);U.flashColor='#ffd24a';
        for(var i=0;i<26;i++){
          var a=i/26*Math.PI*2;
          U.sparks.push({x:e.x,y:e.y,
            vx:Math.cos(a)*(220+Math.random()*120),
            vy:Math.sin(a)*(220+Math.random()*120)-60,
            t:.5,color:i%2?'#ffd24a':'#ff6b60'});
        }
      }
    });
  }
  function spawnHitSparks(U,e,dir,n,color){
    for(var i=0;i<n;i++){
      var a=i/n*Math.PI*2+U.S.time;
      /* bias outward in the hit direction; the ring is just the
         spread, so the cone reads as "the blow sent them flying" */
      U.sparks.push({x:e.x,y:e.y,
        vx:Math.cos(a)*(120+i*18)+dir*140,
        vy:Math.sin(a)*150-70,t:.30,color:color});
    }
  }
  /* v338: one live step at a time, in the player's words.
     The old tutorial line never changed with the actual state,
     so hang/select/dive had to be remembered, not read. */
  function wirePrompt(S){
    var p=S.player;
    /* v345: one short prompt; dmg lives on KICK button + charge
       bar, banners no longer stack over the fight (D.L. video). */
    if(p.wirePhase==='hang')return p.wireTargetId!=null?
      (p.wireT>=WIRE_FU.antiAirAt?'ANTI-AIR — KICK NOW!':
       '◀▶ SELECT · KICK = DIVE'):
      'NO TARGET · KICK TO LAND';
    if(p.wirePhase==='vault')return 'FLIP… KICK = DIVE';
    if(p.wirePhase==='rebound')return 'WALL REBOUND — KICK!';
    if(p.wirePhase==='dive')return 'WIRE FU DIVE';
    if(p.wireStamina>=WIRE_FU.cost)return 'WIRE FU READY';
    return 'RECHARGE '+wireRechargeLeft(p).toFixed(1)+'s';
  }
  function paintHud(U){
    var S=U.S,p=S.player;
    U.healthBar.style.width=Math.max(0,p.hp)+'%';
    U.health.classList.toggle('low',p.hp<=30);
    var focusPct=p.focus/FOCUS.max;
    U.focusBar.style.width=(focusPct*100)+'%';
    var ready=p.focus>=(U.arena?ARENA_COMBAT.focusSpend:
      FOCUS.burstCost);
    if(U.structureBar){
      U.structureBar.style.width=
        clamp(p.structure/FLOW.playerStructureMax*100,0,100)+'%';
      U.structureEl.classList.toggle('hot',p.structure>=70);
    }
    U.focus.classList.toggle('ready',ready);
    if(U.wireBar){U.wireBar.style.width=
      clamp((p.wireStamina||0)/WIRE_FU.max*100,0,100)+'%';
      var wReady=!p.wireFu&&p.wireStamina>=WIRE_FU.cost;
      U.wireEl.classList.toggle('ready',wReady);
      U.wireEl.classList.toggle('low',
        !p.wireFu&&(p.wireStamina||0)<35);
      if(U.wireLabel)U.wireLabel.textContent=
        p.wirePhase==='hang'?
        'CHARGE '+wireCharge(p.wireT).dmg+' DMG':
        p.wireFu?'WIRE FU — KICK = DIVE':
        wReady?'WIRE FU READY':
        'RECHARGE '+wireRechargeLeft(p).toFixed(1)+'s';}
    if(U.arena&&U.wireBtn){
      var wallNear=p.wireFu&&p.wirePhase!=='hang'&&
        !p.wireWallUsed&&
        (p.wireDir>0?ARENA.maxX-p.x:p.x-ARENA.minX)<=WIRE_FU.wallWindow;
      var chNow=wireCharge(p.wirePhase==='hang'?p.wireT:0);
      U.wireBtn.textContent=p.wirePhase==='hang'?
        (p.wireTargetId!=null?'TARGET \u25b8 NEXT':'NO TARGET'):
        p.wireCounterT>0?'KICK — REBOUND!':
        wallNear?'WALL REBOUND':
        p.wireFu?'WIRE FU\u2026':
        p.wireStamina>=WIRE_FU.cost?'WIRE FU READY':
        'WIRE FU '+wireRechargeLeft(p).toFixed(1)+'s';
      U.wireBtn.classList.toggle('ready',
        p.wireCounterT>0||p.wirePhase==='hang'||wallNear||
        (!p.wireFu&&p.wireStamina>=WIRE_FU.cost));
      U.wireBtn.classList.toggle('low',
        !p.wireFu&&p.wireStamina<WIRE_FU.cost);
      /* v338: the dive verb lights up where the thumb must go */
      if(U.kickBtn){
        var diveNow=p.wireFu&&p.wirePhase!=='dive';
        U.kickBtn.textContent=diveNow?
          'KICK — DIVE '+chNow.dmg:'KICK';
        U.kickBtn.classList.toggle('ready',!!diveNow);}
    }
    if(U.burstBtn){
      U.burstBtn.disabled=!ready||p.mode!=='free';
      U.burstBtn.classList.toggle('ready',ready);
    }
    var left=S.enemies.filter(function(e){
      return e.mode!=='dead';}).length;
    if(S.board4){
      var b=S.board4,t=Math.max(0,Math.ceil(b.timer));
      U.waveEl.textContent=(b.phase==='agent'?'AGENT INBOUND':
        b.phase==='escape'?'JACK OUT':
        '⏱ '+Math.floor(t/60)+':'+('0'+(t%60)).slice(-2))+
        ' · LINES '+b.hacked+'/'+b.lines.length+
        ' · SCRAMBLE ×'+b.decoys;
      if(U.decoyBtn){U.decoyBtn.textContent='SCRAMBLE ×'+b.decoys;
        U.decoyBtn.disabled=b.decoys<=0;}
      U.waveEl.style.color=b.phase==='hack'&&b.timer<=15?
        '#ff6b60':'';
      if(U.hackBtn){
        var ha=hackAlignment(S),aligned=!!(ha&&ha.aligned);
        U.hackBtn.textContent=aligned?'HACK!':'HACK';
        U.hackBtn.classList.toggle('ready',aligned);
        U.hackBtn.classList.toggle('unavailable',!aligned);
      }
    }else U.waveEl.textContent=S.rooftop?
      ('ROOF '+Math.min(S.wave,5)+'/5 · '+roofObjective(S)+
       (S.roof&&S.roof.phase==='fight'?' · '+left+' LEFT':'')):
      'WAVE '+S.wave+'/'+(S.maxWave||2)+' · '+left+' LEFT · '+
      (S.auto?'AUTO':S.flow?'XTRIX ARTS':'BASIC');
    if(U.manualBtns)U.manualBtns.forEach(function(b){
      b.style.display=S.auto?'none':'';});
    if(U.tapBtn)U.tapBtn.style.display=S.auto?'':'none';
    if(U.flowBtn){U.flowBtn.disabled=false;
      U.flowBtn.textContent='MODE: '+(S.auto?'AUTO':S.flow?'XTRIX ARTS':'BASIC');
      U.flowBtn.classList.toggle('ready',!!(S.auto||S.flow));
      U.flowBtn.classList.toggle('unavailable',!(S.auto||S.flow));}
    if(U.board4&&U.contextBtn){
      var ha2=hackAlignment(S),near=!!(ha2&&ha2.near);
      /* v431 LOCK #7: HACK shows up only when hacking is
         needed (a terminal in range); away from terminals the
         bottom slot is BLOCK */
      U.contextBtn.style.display=near?'':'none';
      U.contextBtn.textContent=(near&&ha2.aligned)?'HACK!':'HACK';
      U.contextBtn.classList.toggle('ready',near&&ha2.aligned);
      U.contextBtn.classList.toggle('unavailable',!near);
      if(U.decoyBtn){U.decoyBtn.textContent='SCRAMBLE ×'+
        (S.board4?S.board4.decoys:0);
        U.decoyBtn.classList.toggle('unavailable',
          !!(S.board4&&S.board4.decoys<=0));}
    }
    if(U.arena&&U.contextBtn){
      var ctxReady=p.focus>=ARENA_COMBAT.focusSpend;
      U.contextBtn.style.display=ctxReady?'':'none';
      U.contextBtn.textContent='BURST! ('+Math.floor(p.focus)+')';
      U.contextBtn.classList.toggle('ready',true);
    }
    if(U.comboEl){var cp=comboPrompt(S);
      if(U.comboEl.textContent!==cp)U.comboEl.textContent=cp;
      U.comboEl.style.display=cp?'':'none';}
    if(U.grabBtn){ /* v193 all boards */
      var anyBroken=S.flow&&S.enemies.some(function(e){return e.mode==='broken';});
      U.grabBtn.textContent=anyBroken?'TAKEDOWN!':'GRAB';
      U.grabBtn.classList.toggle('ready',!!anyBroken);
      U.grabBtn.classList.toggle('df-takedown',!!anyBroken);
    }
    if(U.takedownBtn){
      var ready=S.flow&&S.enemies.some(function(e){
        return e.mode==='broken'&&
          Math.abs(e.x-p.x)<=FLOW.takedownRange&&
          Math.abs(e.y-p.y)<=90;});
      U.takedownBtn.disabled=false;
      U.takedownBtn.textContent=ready?'TAKEDOWN!':'TAKEDOWN';
      U.takedownBtn.classList.toggle('ready',!!ready);
      U.takedownBtn.classList.toggle('unavailable',!ready);
    }
    if(U.roofFightBtns&&U.roofFightBtns.length){
      /* v190: traversal = MOVE + JUMP only; fight buttons return
         on landing into the wave (phase fight). */
      var trav=S.roof&&S.roof.phase!=='fight';
      U.roofFightBtns.forEach(function(b){b.style.display=trav?'none':'';});
      /* v431 LOCK #7: JUMP is contextual like HACK — it owns
         the bottom slot during traversal; in a fight wave the
         slot is BLOCK */
      if(U.jumpBtn)U.jumpBtn.style.display=trav?'':'none';
    }
    if(U.hint&&p.wireFu)U.hint.classList.add('hidden');
    U.msgEl.textContent=S.artFallback?
      'FEMALE FIGHT ART PENDING — MALE SHOWN':
      U.arena?wirePrompt(S):S.rooftop?roofObjective(S):'';
  }
  /* Board 1's resizeGame: full stage, DPR capped at 2, no letterbox */
  function resize(U){
    var r=U.wrap.getBoundingClientRect?U.wrap.getBoundingClientRect():
      {width:960,height:420};
    var w=Math.max(300,Math.floor(r.width));
    var h=Math.max(260,Math.floor(r.height));
    var dpr=Math.min(2,root.devicePixelRatio||1);
    U.cv.width=Math.round(w*dpr);U.cv.height=Math.round(h*dpr);
    var g=U.cv.getContext&&U.cv.getContext('2d');
    if(g&&g.setTransform)g.setTransform(dpr,0,0,dpr,0,0);
    U.V={w:w,h:h,dpr:dpr};
  }
  function rotateBlocking(U){
    return !!(root.getComputedStyle&&
      root.getComputedStyle(U.rotate).display!=='none');
  }
  function loop(U,ts){
    if(live!==U)return;
    if(!canUse()){U.dispose();return;} /* admin gone: fight gone */
    U.raf=root.requestAnimationFrame(function(t){loop(U,t);});
    if(U.paused||rotateBlocking(U)||(root.XtrixGamepad&&root.XtrixGamepad.isOpen&&root.XtrixGamepad.isOpen())||(root.XtrixCapabilityHud&&root.XtrixCapabilityHud.isOpen())){if(root.XtrixPhoneRing){root.XtrixPhoneRing.stop('board4');root.XtrixPhoneRing.stop('board5');}U.last=ts;return;}
    var dt=Math.max(0,Math.min(.05,(ts-U.last)/1000||.016));
    U.last=ts;
    if(U.hintT>0){
      U.hintT-=dt;
      if(U.hintT<=0)U.hint.classList.add('hidden');
    }
    var simDt=dt;
    if(U.hitstop>0){U.hitstop-=dt;simDt=dt*.12;}
    step(U.S,simDt,U.readInput());
    drainEvents(U);
    /* v395: Board 4 escape phone / Board 5 transmit phone really
       ring while ringing and unanswered (Settings PHONE RING) */
    if(root.XtrixPhoneRing){
      var b4ring=!!(U.board4&&U.S.board4&&U.S.board4.phone&&
        U.S.board4.phone.ringing&&U.S.status==='fighting');
      var b5ring=!!(U.rooftop&&U.S.roof&&U.S.roof.phase==='phone'&&
        U.S.status==='fighting');
      if(b4ring)root.XtrixPhoneRing.start('board4');
      else root.XtrixPhoneRing.stop('board4');
      if(b5ring)root.XtrixPhoneRing.start('board5');
      else root.XtrixPhoneRing.stop('board5');}
    U.shake=Math.max(0,U.shake-dt*34);
    U.zoomT=Math.max(0,(U.zoomT||0)-dt);
    /* v342: 3rd-jump camera zoom eases on real dt (sim is
       slowed), restored after landing; other jumps stay 1 */
    var jfx=roofJumpFx(U.S),jzT=U.reduced?1:jfx.zoom;
    U.jumpZoom=U.jumpZoom==null?1:U.jumpZoom+
      clamp(jzT-U.jumpZoom,-dt*4.2,dt*3.2);
    U.flash=Math.max(0,U.flash-dt*6);
    U.sparks=U.sparks.filter(function(s){
      s.t-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=620*dt;return s.t>0;});
    var scale=U.V.h/ARENA.h,viewW=U.V.w/scale;
    var target=cameraFor(U.S,viewW);
    if(U.jumpZoom>1.01){
      /* keep Runner at 42% of the zoomed view so the landing
         edge/pad stay readable in frame */
      var visW=viewW/U.jumpZoom;
      target=clamp(U.S.player.x+visW*.08-viewW/2,
        -(viewW-visW)/2,Math.max(0,geoOf(U.S).worldW-viewW)+
        (viewW-visW)/2);}
    U.cam=U.cam==null?target:U.cam+(target-U.cam)*Math.min(1,dt*5);
    if(U.S.rooftop&&U.S.status==='lost')U.roofWave=U.S.wave;
    if(U.S.status!=='fighting'&&U.S.endT>.65&&!U.endShown){
      U.endShown=true;
      U.endTitle.textContent=U.S.rooftop?
        (U.S.status==='won'?(U.S.roofLevel===2?'LEVEL 2 — SIGNAL SENT':'BOARD 5 — SIGNAL SENT'):'DOWN ON THE ROOF'):
        U.S.board4?
        (U.S.status==='won'?
          (U.S.board4.hacked>=U.S.board4.lines.length?
            'LINES HACKED — JACKED OUT':'ESCAPED'):'CAUGHT'):
        (U.S.status==='won'?'SIMULATION CLEAR':'SIMULATION ENDED');
      U.endText.textContent=(U.S.rooftop?
        (U.S.status==='won'?('You carried the PG power-route signal across five roofs and transmitted it from the phone. The ship has the route — PG can build toward its own power. '+
          (U.S.roofLevel===2?'Level 2 cleared. ':'Level 2 unlocked: wider gaps, normal jumps. ')):
          'The enforcers hold this roof. The signal is still trapped in the relay — PG is still waiting on the route. '):
        U.S.board4?
        ('Lines hacked '+U.S.board4.hacked+'/'+
          U.S.board4.lines.length+' · time left '+
          Math.max(0,Math.ceil(U.S.board4.timer))+'s. '):
        (U.S.status==='won'?
        'Both waves down. ':'The enforcers keep the arena. '))+
        U.S.hits+' hits landed · '+U.S.knockdowns+
        ' knockdowns · best combo '+U.S.combo.best+
        (U.S.flow?(' · parries '+U.S.flowStats.parries+
          ' · takedowns '+U.S.flowStats.takedowns):'')+
        ' · health '+Math.ceil(U.S.player.hp)+
        (U.S.rooftop?(U.S.status==='won'?'. Bring them home to PG.':'. Retry this roof.'):
          U.S.board4&&U.S.status==='won'&&
          U.S.board4.hacked>=U.S.board4.lines.length?
          '. The ship is waiting. PG is home.':
          playerMode?'. Board 4 not complete — hack every line and jack out.':
          '. Test only — nothing was saved.');
      if(U.S.board4&&U.S.status==='won'){
        /* Earn path (v147): full clear (all lines + jack out)
           completes Board 4 in the real save unless a DEV test
           preset is driving - then it stays test memory. */
        if(U.S.board4.hacked>=U.S.board4.lines.length&&
          root.JackSave&&JackSave.completeBoard){
          var preset=root.XtrixDevTest&&XtrixDevTest.state&&
            XtrixDevTest.state().preset;
          JackSave.completeBoard(4,!preset);
        }
        U.showStory(U,'outro');
      }
      if(U.endNextBtn){
        var full4=U.S.board4&&U.S.status==='won'&&U.S.board4.hacked>=U.S.board4.lines.length;
        U.endNextBtn.textContent=full4?'RETURN TO PG ▸':(U.rooftop&&U.S.status==='won'&&U.roofLevel!==2?'LEVEL 2 ▸':'RETURN ▸');
        U.endNextBtn.classList.toggle('hidden',!(full4||(U.S.rooftop&&U.S.status==='won')));
      }
      U.end.classList.remove('hidden');
    }
    paintHud(U);render(U);
  }

  /* ---------- drawing: the training simulation ---------- */
  function drawArena(g,U,x0,x1){
    var S=U.S,H=ARENA.horizon;
    var bg=g.createLinearGradient(0,0,0,ARENA.h);
    bg.addColorStop(0,'#020a06');bg.addColorStop(.55,'#071510');
    bg.addColorStop(1,'#030805');
    g.fillStyle=bg;g.fillRect(x0,0,x1-x0,ARENA.h);
    /* subtle code rain on the back wall, still if reduced motion */
    g.font='15px "Share Tech Mono",monospace';g.textAlign='center';
    for(var c=Math.floor(x0/46);c*46<x1;c++){
      var seed=Math.abs(Math.sin(c*127.1)*43758.5)%1;
      var speed=U.reduced?0:26+seed*44;
      for(var i=0;i<7;i++){
        var y=((seed*340+i*34+S.time*speed)%330)-10;
        g.fillStyle='rgba(70,255,122,'+(0.05+ (i===6?.16:.05))+')';
        g.fillText(String((c*7+i*3)%10),c*46+18,y);
      }
    }
    /* wall panels, columns and light strips */
    for(var x=Math.floor(x0/160)*160;x<x1;x+=160){
      g.fillStyle='rgba(10,24,15,.72)';g.fillRect(x+6,34,148,H-34);
      g.strokeStyle='rgba(70,255,122,.14)';g.lineWidth=1;
      g.strokeRect(x+6.5,34.5,148,H-34);
      g.fillStyle='#0c1a10';g.fillRect(x-9,0,18,H);
      g.fillStyle='rgba(55,224,255,.55)';g.fillRect(x-1.5,22,3,H-46);
      g.fillStyle='rgba(214,255,224,.8)';g.fillRect(x+38,14,84,4);
      g.fillStyle='rgba(70,255,122,.07)';
      g.beginPath();g.moveTo(x+38,18);g.lineTo(x+122,18);
      g.lineTo(x+158,H);g.lineTo(x+2,H);g.closePath();g.fill();
    }
    /* the simulation seal */
    g.save();g.translate(640,168);
    g.strokeStyle='rgba(55,224,255,.34)';g.lineWidth=2;
    g.beginPath();g.arc(0,0,104,0,7);g.stroke();
    g.strokeStyle='rgba(70,255,122,.22)';
    g.beginPath();g.arc(0,0,82,0,7);g.stroke();
    for(var t=0;t<24;t++){
      var a=t/24*Math.PI*2;
      g.beginPath();
      g.moveTo(Math.cos(a)*88,Math.sin(a)*88);
      g.lineTo(Math.cos(a)*98,Math.sin(a)*98);g.stroke();
    }
    g.fillStyle='rgba(157,255,190,.62)';
    g.font='700 27px Rajdhani,system-ui,sans-serif';
    g.fillText('X T R I X',0,-4);
    g.font='13px "Share Tech Mono",monospace';
    g.fillStyle='rgba(55,224,255,.66)';
    g.fillText('TRAINING SIMULATION',0,22);
    g.restore();
    /* enforcer doors at the arena ends */
    [46,1234].forEach(function(dx){
      g.fillStyle='#05100a';g.fillRect(dx-38,92,76,H-92);
      g.strokeStyle='rgba(255,179,64,.5)';g.lineWidth=2;
      g.strokeRect(dx-38,92,76,H-92);
      g.beginPath();g.moveTo(dx,92);g.lineTo(dx,H);g.stroke();
      g.fillStyle='rgba(255,179,64,.85)';g.fillRect(dx-18,78,36,5);
    });
    /* floor with lane depth */
    var fl=g.createLinearGradient(0,H,0,ARENA.h);
    fl.addColorStop(0,'#0d1d12');fl.addColorStop(1,'#060d08');
    g.fillStyle=fl;g.fillRect(x0,H,x1-x0,ARENA.h-H);
    g.fillStyle='rgba(70,255,122,.75)';g.fillRect(x0,H-1.5,x1-x0,3);
    g.strokeStyle='rgba(70,255,122,.10)';g.lineWidth=1;
    for(var gx=Math.floor(x0/80)*80;gx<x1;gx+=80){
      g.beginPath();g.moveTo(gx,H);
      g.lineTo(gx+(gx-640)*.10,ARENA.h);g.stroke();
    }
    [348,396,444,492].forEach(function(y,i){
      g.strokeStyle='rgba(70,255,122,'+(i%2?.10:.18)+')';
      g.beginPath();g.moveTo(x0,y);g.lineTo(x1,y);g.stroke();
    });
    g.strokeStyle='rgba(55,224,255,.30)';g.lineWidth=2;
    g.beginPath();g.ellipse(640,426,308,60,0,0,7);g.stroke();
    g.strokeStyle='rgba(55,224,255,.13)';
    g.beginPath();g.ellipse(640,426,238,44,0,0,7);g.stroke();
    /* glowing boundary posts */
    [ARENA.minX-28,ARENA.maxX+28].forEach(function(px){
      [360,426,492].forEach(function(y){
        g.fillStyle='rgba(55,224,255,.85)';
        g.fillRect(px-2,y-42,4,42);
        g.beginPath();g.arc(px,y-46,5,0,7);g.fill();
      });
    });
  }
  /* Board 4 sprites (D.L. via Cliff): bottom-center anchor,
     anatomical scale to target height h (sheet-2/green-rack
     smaller sources scale up). Returns true if drawn. */
  function drawB4(g,key,x,y,h,flip){
    var set=root.XTRIX_BOARD4_SPRITES,src=set&&set[key];
    if(!src)return false;
    var img=cachedImg('board4',key,src);
    if(!img||!img.complete||!img.naturalWidth)return false;
    var w=img.naturalWidth*h/img.naturalHeight;
    g.save();g.translate(x,y);if(flip)g.scale(-1,1);
    g.drawImage(img,-w/2,-h,w,h);g.restore();return true;
  }
  function b4RunnerKey(S,pose){
    var pre=S.artRunner==='runnerF'?'runner-f-':'runner-m-';
    var map={kick:'high-kick',jumpKick:'jump-kick',hack:'hologram',
      idle:'idle'};
    return map[pose]?pre+map[pose]:null;
  }
  function drawVault(g,U){
    var S=U.S,b=S.board4;
    /* Server-floor panorama (D.L. approved): long wall, clear
       reflective floor band. Drawn aspect-true at arena height
       (never stretched to world width) and repeated across the
       2880 scrolling world; image horizon ~57% lands on ARENA
       horizon 302/520, so lane feet stay on the painted floor
       and depthScale (.88 back to 1.06 front) matches depth. */
    var bgSrc=root.XTRIX_BOARD4_SERVER_FLOOR_BG;
    var bg=bgSrc?cachedImg('board4bg','serverfloor',bgSrc):null;
    if(bg&&bg.complete&&bg.naturalWidth){
      /* Parallax (D.L. approved, Cliff plan): the baked painting
         splits at its natural horizontal breaks — ceiling/far
         racks 0.32, glass wall/rack row 0.70, reflective floor
         exact 1.0 with the lanes — feathered seams, no fake
         whole-background slide. Reduced motion: all layers 1.0.
         Composes with the v138 camera safe zone/overscroll:
         tiles are placed in screen space from U.cam/U.viewW. */
      var bh=ARENA.h,bw=bh*bg.naturalWidth/bg.naturalHeight;
      var cam=U.cam||0,viewW=U.viewW||1280;
      var bands=[[0,.13,.32],[.13,.57,.70],[.57,1,1]];
      bands.forEach(function(band){
        var f=U.reduced?1:band[2],off=cam*f;
        var sy=band[0]*bg.naturalHeight,
            sh=(band[1]-band[0])*bg.naturalHeight;
        var dy=band[0]*bh,dh=(band[1]-band[0])*bh;
        var first=Math.floor(off/bw)-1;
        for(var ti=first;ti*bw-off<viewW+bw;ti++)
          g.drawImage(bg,0,sy,bg.naturalWidth,sh,
            cam+ti*bw-off,dy,bw,dh);
      });
      [.13,.57].forEach(function(seam){
        var sy2=seam*bh,gr=g.createLinearGradient(0,sy2-7,0,sy2+7);
        gr.addColorStop(0,'rgba(2,10,8,0)');
        gr.addColorStop(.5,'rgba(2,10,8,.38)');
        gr.addColorStop(1,'rgba(2,10,8,0)');
        g.fillStyle=gr;g.fillRect(cam-80,sy2-7,viewW+160,14);
      });
      g.fillStyle='rgba(2,10,8,.14)';
      g.fillRect(cam-80,0,viewW+160,bh);
    }
    /* D.L. Dec 17: no metal door graphic on Board 4 at all -
       start, end, or wall. Background wall stays clean. */
    var alignNow=hackAlignment(S);
    b.lines.forEach(function(l,i){
      var ha=alignNow,isTarget=ha&&ha.line===l;
      var aligned=isTarget&&ha.aligned,near=isTarget&&ha.near;
      var col=(l.done||aligned)?'#46ff7a':(b.hacking&&b.hackId===i?
        '#ffd24a':'#37e0ff');
      /* v233 (D.L. phone: too large in height): rack 316->255,
         just above Runner 234 head, uniform scale (width follows
         natural ratio, no squash), base floor line, spread kept. */
      var rackState=l.done?'hacked':
        (b.hacking&&b.hackId===i)?'core':
        b.phase==='agent'?'damaged':'normal';
      /* Alignment floor zone: exact hack range, green when the
         Runner is aligned, cyan when near, faint when far. */
      g.save();g.translate(l.x,l.y+10);
      var pulse=U.reduced?0:.5+.5*Math.sin(S.time*6);
      g.beginPath();g.ellipse(0,0,BOARD4.hackRangeX,20,0,0,7);
      g.fillStyle=l.done?'rgba(70,255,122,.10)':
        aligned?'rgba(70,255,122,'+(.30+.18*pulse)+')':
        near?'rgba(55,224,255,.20)':'rgba(55,224,255,.07)';
      g.fill();
      g.lineWidth=aligned?4:2;
      g.strokeStyle=l.done?'rgba(70,255,122,.45)':
        aligned?'#46ff7a':near?'#37e0ff':'rgba(55,224,255,.45)';
      if(near&&!aligned&&g.setLineDash)g.setLineDash([8,6]);
      g.stroke();if(g.setLineDash)g.setLineDash([]);
      g.beginPath();g.ellipse(0,0,BOARD4.hackRangeX*.55,11,0,0,7);
      g.strokeStyle=aligned?'rgba(255,255,255,.85)':
        'rgba(55,224,255,.35)';g.lineWidth=2;g.stroke();
      g.restore();
    });
    /* Escape phone + desk sprite at the end (D.L. Dec 17):
       proper prop-desk-phone sprite (true alpha, game art style),
       not drawn shapes and no booth. Bottom-center anchor at the
       phone lane; total height 154 = waist-high desk + handset
       against the ~232 Runner. Ringing shake/arcs/label only. */
    var ph=b.phone,ring=ph.ringing;
    var shake=(ring&&!U.reduced)?Math.sin(S.time*42)*1.6:0;
    g.save();g.translate(ph.x,ph.y);
    g.fillStyle='rgba(0,0,0,.45)';
    g.beginPath();g.ellipse(0,6,92,10,0,0,7);g.fill();
    g.restore();
    drawB4(g,'prop-desk-phone',ph.x+shake,ph.y+4,154,false);
    g.save();g.translate(ph.x,ph.y);
    if(ring&&!U.reduced){
      var pulse=.5+.5*Math.sin(S.time*10);
      g.strokeStyle='rgba(255,210,74,'+(.35+.5*pulse)+')';
      g.lineWidth=3;
      [-1,1].forEach(function(side){
        g.beginPath();
        g.arc(side*52,-128,16+pulse*8,
          side<0?2.4:-.7,side<0?3.9:.8);g.stroke();
      });
    }
    g.fillStyle=ring?'#ffd24a':'rgba(157,255,190,.85)';
    g.font='700 13px "Share Tech Mono",monospace';
    g.textAlign='center';
    g.shadowColor='rgba(0,0,0,.85)';g.shadowBlur=6;
    g.fillText(ring?'JACK OUT':'PHONE',0,-168);
    g.restore();
    /* v234: no canvas timer - HUD top bar already shows
       timer + LINES (duplicate in D.L. video). */
  }
  /* v234: rack sprite+label depth-sorted with fighters by base
     y - behind-lane bodies are covered by the rack, front-lane
     bodies cover its base. Was: racks always behind fighters,
     so same-lane enforcers read as climbing the server. */
  function rackDraw(g,U,l,i){
    var S=U.S,b=S.board4,alignNow=hackAlignment(S);
    var ha=alignNow,isTarget=ha&&ha.line===l;
    var aligned=isTarget&&ha.aligned,near=isTarget&&ha.near;
    var col=(l.done||aligned)?'#46ff7a':(b.hacking&&b.hackId===i?
      '#ffd24a':'#37e0ff');
    var rackState=l.done?'hacked':
      (b.hacking&&b.hackId===i)?'core':
      b.phase==='agent'?'damaged':'normal';
    (function(){var set=root.XTRIX_SERVER_SPRITES,src=set&&set[rackState];
      var img=src?cachedImg('server',rackState,src):null;
      if(img&&img.complete&&img.naturalWidth){
        var rh=255,rw=rh*img.naturalWidth/img.naturalHeight;
        g.drawImage(img,l.x-rw/2,l.y+6-rh,rw,rh);
      }else{g.fillStyle='rgba(10,20,24,.8)';g.fillRect(l.x-47,l.y+6-255,94,255);}})();
    g.save();g.translate(l.x,l.y);
    g.fillStyle='rgba(2,16,22,.55)';
    g.fillRect(-44,-287,88,26);
    g.strokeStyle=col;g.lineWidth=2;g.strokeRect(-44,-287,88,26);
    g.fillStyle=col;g.globalAlpha=.25+.55*l.progress;
    g.fillRect(-40,-283,80*l.progress,18);g.globalAlpha=1;
    g.font='700 13px "Share Tech Mono",monospace';
    g.textAlign='center';g.fillStyle=col;
    g.fillText(l.done?'HACKED':aligned?'HOLD HACK':near?'GET IN ZONE':'LINE '+(i+1),0,-269);
    if(!l.done){
      g.beginPath();g.arc(0,-305,13,-Math.PI/2,
        -Math.PI/2+l.progress*Math.PI*2);
      g.lineWidth=4;g.strokeStyle=col;g.stroke();
      g.fillStyle='rgba(214,255,224,.9)';
      g.font='700 12px "Share Tech Mono",monospace';
      g.fillText(Math.floor(l.progress*100)+'%',0,-301);
    }
    g.restore();
  }
  function depthScale(y,rooftop){
    var t=(y-ARENA.minY)/(ARENA.maxY-ARENA.minY);
    /* v211: Board 5 lane depth is visually compressed (.62), so
       scale depth compresses too — a front-lane enforcer was 20%
       larger than a back-lane Runner and read as a giant. */
    /* v215: Board 4/arena depth compressed like Board 5 —
       .88-1.06 made front enforcers 20% larger than Runner. */
    return .95+t*.08;
  }
  function drawHologram(g,o,h,accent){
    /* no art yet: a plain code hologram, never a broken image */
    g.strokeStyle=accent;g.lineWidth=5;g.lineCap='round';
    g.fillStyle='rgba(4,18,10,.82)';
    if(o.pose==='down'){
      g.beginPath();g.ellipse(0,-12,h*.34,13,0,0,7);g.fill();g.stroke();
      return;
    }
    var lean=/punch|kick|grab|throw/i.test(o.pose)?16:
      o.pose==='hurt'?-14:o.pose==='block'?-5:0;
    g.beginPath();
    g.moveTo(-h*.10,0);g.lineTo(0,-h*.46);g.lineTo(h*.13,0);
    g.moveTo(0,-h*.46);g.lineTo(lean,-h*.80);
    g.moveTo(lean,-h*.74);
    g.lineTo(lean+(/punch|grab/.test(o.pose)?h*.34:h*.15),
      -h*(o.pose==='block'?.66:.58));
    g.moveTo(lean,-h*.74);g.lineTo(lean-h*.14,-h*.56);
    if(/kick/i.test(o.pose)){
      g.moveTo(0,-h*.46);g.lineTo(h*.40,-h*.50);
    }
    g.stroke();
    g.beginPath();g.arc(lean+4,-h*.90,h*.075,0,7);g.fill();g.stroke();
  }

  /* Option B animation (visual only, D.L. approved): windup /
     strike / follow-through + walk/idle cycles built from the
     existing single poses via offset/lean/squash. Numbers,
     hitboxes, timing, speeds, feet anchor and scale unchanged.
     Returns {x: forward offset px, rot, scaleY} in facing space. */
  function animPose(S,o,isPlayer){
    var a={x:0,rot:0,scaleY:1};
    if(isPlayer&&o.wireFu&&!o.attack){
      var wa2=wireAnim(S,o); /* v345 same motion on fallback art */
      a.rot=wa2.rot/(o.face||1);a.scaleY=wa2.scaleY;return a;
    }
    if(isPlayer&&o.attack&&(o.mode==='attack'||o.mode==='air')){
      var at=o.attack,t=at.t||0;
      if(t<at.hitAt){var w=at.hitAt?t/at.hitAt:1; /* windup: coil back */
        a.x=-14*w;a.rot=-0.09*w;a.scaleY=1-0.05*w;}
      else if(t<=at.hitEnd){var k=(t-at.hitAt)/Math.max(.01,at.hitEnd-at.hitAt);
        a.x=16*Math.sin(k*Math.PI);a.rot=0.10*Math.sin(k*Math.PI);
        a.scaleY=1+0.03*Math.sin(k*Math.PI);} /* strike lunge */
      else{var r=(t-at.hitEnd)/Math.max(.01,at.dur-at.hitEnd);
        a.x=8*(1-r);a.rot=0.05*(1-r);a.scaleY=1-0.02*Math.sin(r*Math.PI);}
      return a;
    }
    if(!isPlayer&&o.mode==='windup'&&o.modeDur){
      var wp=1-clamp(o.t/o.modeDur,0,1); /* coil deeper as tell ends */
      a.x=-16*wp;a.rot=-0.11*wp;a.scaleY=1-0.07*wp;return a;
    }
    if(!isPlayer&&o.mode==='attack'&&o.modeDur){
      var ap=1-clamp(o.t/o.modeDur,0,1);
      a.x=18*Math.sin(Math.min(1,ap*1.6)*Math.PI*.5)*(1-ap*.4);
      a.rot=0.11*Math.sin(ap*Math.PI);a.scaleY=1+0.03*Math.sin(ap*Math.PI);
      return a;
    }
    if(o.mode==='recover'){a.x=6;a.rot=0.04;a.scaleY=0.98;return a;}
    if(o.mode==='hurt'){a.x=-10;a.rot=-0.08;a.scaleY=0.96;return a;}
    if(o.mode==='getup'){a.scaleY=0.94;a.rot=0.03;return a;}
    if(o.moving){var ph=o.x*.055+o.y*.01;
      a.rot=Math.sin(ph)*0.03;a.scaleY=1-Math.pow(Math.abs(Math.cos(ph)),3)*0.04;
      a.x=Math.sin(ph)*2;return a;}
    if(o.pose==='idle'){a.scaleY=1+Math.sin(S.time*2.4+o.x)*0.01;
      a.rot=Math.sin(S.time*1.2+o.x)*0.008;}
    return a;
  }
  /* v206 Kling frame selection. Returns {name,frame,anchor,staged}
     or null to keep existing art. staged = sheet contains the
     opponent too, so renderFrame suppresses that enemy's body. */
  /* v226 kick smoothness: 18-frame arc, eased playback.
     Windup+strike frames 0-8 land extension exactly at hitAt
     (.16/.50=.32 progress), extension holds 8-11 through the
     active window (hitEnd .30=.60), recover 11-17. Same map
     serves sweep/knee/heavy/jumpKick by progress. */
  function kickFrameFor(pr){
    pr=clamp(pr||0,0,1);
    var f=pr<.32?pr/.32*8:pr<.60?8+(pr-.32)/.28*3:11+(pr-.60)/.40*6;
    return Math.round(f);
  }
  /* v230 dense punch: segment by combo step, extension (local
     3) lands exactly at hitAt, follow at hitEnd, recover at end. */
  function punchFrameFor(pr,at){
    pr=clamp(pr||0,0,1);
    var seg=at&&(at.name==='punch3'||at.name==='heavyPunch')?12:
      at&&(at.name==='punch2'||at.name==='elbow')?6:0;
    var hit=at&&at.dur?at.hitAt/at.dur:.3,
        end=at&&at.dur?at.hitEnd/at.dur:.67;
    var local=pr<hit?pr/hit*3:pr<end?3+(pr-hit)/(end-hit):
      4+(pr-end)/Math.max(.01,1-end);
    return seg+Math.round(clamp(local,0,5));
  }
  /* v285 D.L. Wire Fu sheets: dedicated pose per phase.
     launch crouch -> tucked flip -> hang arms up -> dive kick;
     wall plant on rebound, landing crouch on wire touchdown. */
  function wirePoseFor(S,o){
    if(!arenaOnly(S))return null;
    if(o.wireFu){
      if(o.wirePhase==='dive')return 'kick';
      if(o.wirePhase==='hang')return 'hang';
      if(o.wirePhase==='rebound')return 'wall';
      var wp=clamp(Math.abs(o.x-o.wireStartX)/
        Math.max(1,Math.abs(o.wireLandX-o.wireStartX)),0,1);
      return wp<.16?'launch':'flip';
    }
    if(o.wireLandT>0&&o.mode==='free')return 'land';
    return null;
  }
  /* v345 Wire Fu animation (D.L. video Dec 24): single poses
     read stiff/static - arms-up hang froze, dive unclear.
     Procedural motion over the same D.L. sheets, both Runners:
     launch squash -> tucked spin -> hang pendulum sway + bob +
     settle wobble -> dive spin into extended kick, stretch and
     ghost trail -> landing squash/recover. Pose crossfades hide
     the cuts. Visual only: physics, hitboxes, timing, feet
     anchor and scale unchanged; reduced-motion draws still. */
  function wireAnim(S,o){
    var a={rot:0,bob:0,scaleX:1,scaleY:1,blend:null,blendA:0,
      ghost:0};
    if(!arenaOnly(S))return a;
    var f=o.face||1,t=o.wireT||0;
    function ease(x){x=clamp(x,0,1);return x*x*(3-2*x);}
    if(o.wireFu&&o.wirePhase==='vault'){
      var vp=ease(t/.30);
      a.rot=f*(-.18+vp*5.55); /* tucked spin, ends leaned back */
      a.scaleY=1-.10*Math.sin(Math.min(1,t/.12)*Math.PI)+
        .06*vp;a.scaleX=2-a.scaleY>1.12?1.12:2-a.scaleY;
      a.ghost=vp>.25?2:0;
      if(t<.14){a.blend='launch';a.blendA=1-t/.14;}
      else if(t>.20){a.blend='hang';a.blendA=(t-.20)/.10;}
    }else if(o.wireFu&&o.wirePhase==='hang'){
      /* pendulum sway + breathing bob + entry settle; sway
         tightens into a shake as anti-air closes in */
      var danger=clamp((t-.75)/.45,0,1);
      a.rot=f*(-.16+Math.sin(t*2.7)*(.19-.07*danger)+
        Math.sin(t*9.5)*.16*Math.exp(-t*3.6)+
        Math.sin(t*26)*.035*danger);
      a.bob=Math.sin(t*3.4)*9-3+Math.sin(t*7)*1.6;
      a.scaleY=1+Math.sin(t*3.4+1.2)*.022;
      a.scaleX=1-Math.sin(t*3.4+1.2)*.014;
      if(t<.18){a.blend='flip';a.blendA=(1-t/.18)*.85;}
    }else if(o.wireFu&&o.wirePhase==='dive'){
      var dt2=o.wireDiveT||0,dp=ease(dt2/.34);
      /* spin out of the hang, then lock into the extended kick
         angled down at the target; stretch sells the speed */
      a.rot=f*(Math.sin(Math.min(1,dt2/.20)*Math.PI)*-.85+
        dp*.42);
      a.scaleX=1+.10*dp;a.scaleY=1-.07*dp;
      a.ghost=3;
      if(dt2<.13){a.blend='hang';a.blendA=(1-dt2/.13)*.9;}
    }else if(o.wireFu&&o.wirePhase==='rebound'){
      var rp=ease(t/.38);
      a.rot=f*(.38-rp*.85);a.scaleX=1+.07*Math.sin(rp*Math.PI);
      a.scaleY=1-.05*Math.sin(rp*Math.PI);a.ghost=2;
      if(t<.15){a.blend='flip';a.blendA=(1-t/.15)*.8;}
    }else if(o.wireFu){ /* fall after full hang */
      a.rot=f*(.25+Math.min(.8,t*.9));a.ghost=2;
      a.scaleY=1.04;a.scaleX=.97;
    }else if(o.wireLandT>0&&o.mode==='free'){
      /* touchdown squash then spring back to standing */
      var lp=1-clamp(o.wireLandT/.45,0,1);
      var sq=Math.sin(Math.min(1,lp*1.15)*Math.PI);
      a.scaleY=1-.20*sq*(1-lp*.55);a.scaleX=1+.13*sq*(1-lp*.55);
      a.rot=f*.05*sq;
    }
    a.blendA=clamp(a.blendA,0,1);
    return a;
  }
  function klingFor(S,o,isPlayer){
    if(!root.XtrixKling)return null;
    var K=root.XtrixKling,ff=K.frameFor;
    if(isPlayer){
      var g=S.artRunner==='runnerF'?'female':'male';
      /* v294 D.L.: grabbing the female enforcer (enforcer2)
         briefly turned her male. Cause: grab-throw/takedown
         staged sheets bake in the MALE enforcer1 opponent and
         stagedSkip suppressed her real body. Gate staged
         sheets to enforcer1 targets only; enforcer2 targets
         use the single-body fallback pair (Runner grab pose +
         her own held pose, both at the shared human height,
         enforcer x.92) so gender and scale never pop.
         Measured visible bodies (arena h234): staged holding
         frame Runner 220/208, baked opponent 234 (=player,
         +9% over enforcer standing 215); fallback pair scaled
         in drawFighter to Runner ~218/214, held ~214. */
      var stagedKind=o.mode==='holding'?
        (enemyById(S,o.heldId)||{}).kind:
        o.mode==='armCatch'?
        (enemyById(S,o.armCatchId)||{}).kind:
        o.mode==='throw'?o.throwKind:
        o.mode==='takedown'?o.takedownKind:null;
      if(stagedKind==='enforcer2'&&o.mode==='armCatch')
        return {name:g+'-block-parry',
          frame:g==='female'?3:7,anchor:g==='female'?.62:.5,
          staged:false};
      if(stagedKind==='enforcer2'&&
        (o.mode==='holding'||o.mode==='throw'||
         o.mode==='takedown'))return null;
      if(o.mode==='armCatch')
        return {name:g==='female'?'female-block-parry':
          'male-arm-catch',anchor:.62,staged:true,
          frame:o.armCounter&&o.armCounterT<=.02?5:
            o.armCatchT>.38?2:3};
      if(o.mode==='takedown')
        return {name:g+'-takedown',frame:ff(1-o.t/.72),anchor:.34,staged:true};
      if(o.mode==='holding'||o.mode==='throw')
        return {name:g+'-grab-throw',anchor:.34,staged:true,
          frame:ff(o.mode==='throw'?1-o.t/.36:.45)};
      if(o.mode==='attack'&&o.attack){
        var pr=o.attack.dur?(o.attack.t||0)/o.attack.dur:0;
        if(o.pose==='sweep'&&o.attack.lowKick)
          /* low arc segment + crouch in drawFighter: contact at
             downed body height, distinct from standing high kick */
          return {name:g+'-kick',anchor:.30,lowKick:true,
            frame:2+Math.round(clamp(pr,0,1)*5)};
        if(o.pose==='kick')
          /* v251 kick-only frame sync from the move's own
             hitAt/hitEnd/dur: extension (female 13 / male 11,
             measured) lands on the first active frame on every
             board — leg was late vs the hit. Board timing
             itself unchanged. Sweep/jumpKick/lowKick keep the
             progress curve below. */
          return {name:g+'-kick',anchor:.30,
            frame:K.frameForMove
              ?K.frameForMove(g+'-kick','kick',o.attack.t||0,o.attack)
              :kickFrameFor(pr)};
        if(o.pose==='sweep'||o.pose==='jumpKick')
          return {name:g+'-kick',frame:kickFrameFor(pr),anchor:.30};
        return {name:g+'-punch',frame:punchFrameFor(pr,o.attack),anchor:.43};
      }
      if(o.flowPose==='parry'&&o.flowPoseT>0)
        return g==='female'
          ?{name:'female-block-parry',frame:ff(1-o.flowPoseT/.35),anchor:.62,staged:true}
          :{name:'male-block-parry',frame:ff(1-o.flowPoseT/.35),anchor:.5};
      if(o.blocking)
        return {name:g+'-block-parry',frame:2,anchor:g==='female'?.62:.5,
          staged:g==='female'};
      if(o.mode==='down')
        return {name:g+'-hurt-down-getup',anchor:.5,
          frame:ff(clamp(1-o.t/.85,0,1),g==='male'?2:0,5)};
      if(o.mode==='getup')
        return {name:g+'-hurt-down-getup',anchor:.5,
          frame:ff(clamp(1-o.t/.38,0,1),5,9)};
      if(o.mode==='hurt'&&g==='male')
        return {name:'male-hurt-reaction',frame:ff(1-o.t/.30,2,9),anchor:.5};
      if(o.mode==='hurt'&&g==='female')
        /* v236 female hurt fallback: no female hurt sheet exists;
           early hurt-down-getup frames are her recoil at player
           scale instead of popping to fallback art. Missing clip
           still named for Flow generation. */
        return {name:'female-hurt-down-getup',anchor:.5,
          frame:ff(clamp(1-o.t/.30,0,1),0,2)};
      if(o.wireFu&&!o.attack)
        return {name:g+'-landing-roll',anchor:.5,
          frame:o.wirePhase==='hang'?5:o.wirePhase==='rebound'?7:
            1+Math.round(clamp((o.x-o.wireStartX)/
              Math.max(1,o.wireLandX-o.wireStartX),0,1)*5)};
      if(o.landT>0&&o.mode==='free')
        return {name:g+'-landing-roll',anchor:.5,
          frame:ff(1-o.landT/.45,g==='male'?2:0,9)};
      return null;
    }
    if(o.kind==='agent'){
      if(o.mode==='attack'&&S.artRunner!=='runnerF')
        return {name:'agent-grab',anchor:.36,stagedPlayer:true,
          frame:ff(o.modeDur?1-o.t/o.modeDur:0)};
      return null;
    }
    var e=o.kind==='enforcer2'?'enforcer2':'enforcer1';
    /* v294: held body is the fight-art held pose (same gender,
       x.92 height). Kling has no held clip; falling through
       drew the walk guard frame standing upright. When the
       staged grab sheet is active this body is suppressed
       anyway; when gated off / not decoded, held pose shows. */
    if(o.mode==='held'||o.mode==='armcaught')return null;
    /* v220 D.L. gameplay video: hurt/juggle used kneel frame 3
       (e1 giant hunched close-up), broken played through to
       standing recovery, down/dead was standing frame 9 shrunk
       x.85. Now: hurt/air = recoil pose, broken = kneel hold
       (e1 2-5 / e2 4-7, scale-corrected in kling-frames to
       ~0.65 standing height), down/dead = kneel-collapse. */
    if(o.mode==='broken')
      return {name:e+'-hurt-broken',anchor:.5,
        frame:e==='enforcer2'
          ?ff(clamp(1-o.t/2.2,0,1),4,7)
          :ff(clamp(1-o.t/2.2,0,1),2,5)};
    if(o.mode==='down'||o.mode==='dead')
      return {name:e+'-hurt-broken',anchor:.5,
        frame:e==='enforcer2'?5:4};
    if(o.mode==='getup')
      /* v236 getup pop: was kneel sheet -> fallback full height.
         Rise through full-body frames at matched scale. */
      return e==='enforcer2'
        ?{name:'enforcer2-hurt-broken',anchor:.5,
          frame:ff(clamp(1-o.t/.38,0,1),8,9)}
        :(o.t>.19?{name:'enforcer1-hurt-broken',anchor:.5,frame:5}
                 :{name:'enforcer1-punch-kick',anchor:.5,frame:6});
    if(o.mode==='hurt'||o.mode==='thrown'||o.mode==='air')
      /* v224: e1 hurt-broken 6 was shin-cropped giant close-up;
         hurt/air = full-body guard 6 + hurt lean pose instead. */
      return e==='enforcer2'
        ?{name:'enforcer2-hurt-broken',anchor:.5,
          frame:o.mode==='air'?2:3}
        :{name:'enforcer1-punch-kick',anchor:.5,frame:6};
    if(o.mode==='windup'||o.mode==='attack'||o.mode==='recover'){
      /* v223 D.L. Google Flow test: enforcer1 punch clip is
         full head-to-boots every frame, so the real extended
         punch is back (skin recolored to original darker brown,
         magenta keyed, sheet enforcer1-flow-punch 398x360).
         Frames: 0-3 guard/coil, 4 strike blur, 5-6 extended,
         7 retract, 8-9 guard. Enforcer2 punch stays v221
         guard+lunge (its Kling punch is leg-cropped); kick =
         full-body punch-kick 5-9. Legs always visible. */
      var kick=o.attackName==='kick';
      var pr2=o.mode==='windup'?(o.modeDur?1-o.t/o.modeDur:0)*.4:
        o.mode==='attack'?.4+(o.modeDur?1-o.t/o.modeDur:0)*.4:.85;
      if(kick)return {name:e+'-punch-kick',anchor:.5,
        frame:ff(pr2,5,9)};
      if(e==='enforcer1'){
        var mp=o.modeDur?clamp(1-o.t/o.modeDur,0,1):0;
        var fr=o.mode==='windup'?[0,1,2,3][Math.min(3,Math.floor(mp*4))]:
          o.mode==='attack'?[4,5,5,6][Math.min(3,Math.floor(mp*4))]:
          [7,8,9][Math.min(2,Math.floor(mp*3))];
        return {name:'enforcer1-flow-punch',anchor:.5,frame:fr};
      }
      return {name:e+'-punch-kick',anchor:.5,
        frame:[5,5,6,6,9][Math.min(4,Math.floor(pr2*5))]};
    }
    if(o.moving)
      return {name:e+'-walk',anchor:.5,
        frame:Math.floor(Math.abs(o.x)/26)%10};
    /* v236 stationary enforcer: walk guard frame, no fallback pop */
    return {name:e+'-walk',anchor:.5,frame:0};
  }
  function drawWireFu(g,U){
    if(!U.arena)return;
    var S=U.S,p=S.player;
    /* v322: no rig, no wires, no arc - brackets on the men he
       can dive at, gold on the selected one, charge over him. */
    function bracket(e,selected,label){
      g.save();
      g.strokeStyle=selected?'#ffd24a':'rgba(55,224,255,.55)';
      g.lineWidth=selected?4:2.5;
      var tx=e.x,ty=e.y;
      [[-48,-218],[48,-218],[-48,-8],[48,-8]].forEach(function(c){
        g.beginPath();
        g.moveTo(tx+c[0],ty+c[1]+(c[1]<-100?24:-24));
        g.lineTo(tx+c[0],ty+c[1]);
        g.lineTo(tx+c[0]+(c[0]<0?24:-24),ty+c[1]);g.stroke();});
      if(label){g.font='700 16px Rajdhani,system-ui,sans-serif';
        g.textAlign='center';g.fillStyle=selected?'#ffd24a':'#bdf3ff';
        g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=6;
        g.fillText(label,tx,ty-232);}
      g.restore();
    }
    if(!p.wireFu){
      if(p.mode==='free'&&!p.blocking&&
         p.wireStamina>=WIRE_FU.cost){
        var pv0=wirePreview(S,p.face);
        wireCandidates(S).forEach(function(e){
          bracket(e,pv0&&e.id===pv0.targetId,null);});
      }
      return;
    }
    if(p.wirePhase==='hang'||p.wirePhase==='vault'){
      wireCandidates(S).forEach(function(e){
        bracket(e,e.id===p.wireTargetId,null);});
    }
    if(p.wirePhase==='hang'){
      var ch=wireCharge(p.wireT);
      var bx=p.x-55,by=p.y-p.z-292;
      g.save();
      g.fillStyle='rgba(0,0,0,.6)';g.fillRect(bx,by,110,12);
      g.fillStyle=ch.knockdown?'#ff6b60':'#ffd24a';
      g.fillRect(bx,by,110*ch.frac,12);
      g.strokeStyle='rgba(255,210,74,.8)';g.lineWidth=1.5;
      g.strokeRect(bx,by,110,12);
      /* v338: danger ticks on the charge bar itself - red zone
         from the 1s anti-air tell, white tick at knockdown. */
      g.fillStyle='rgba(255,90,70,.55)';
      g.fillRect(bx+110*WIRE_FU.antiAirAt/WIRE_FU.hang,by,
        110*(1-WIRE_FU.antiAirAt/WIRE_FU.hang),12);
      g.fillStyle='#fff';
      g.fillRect(bx+110*WIRE_FU.knockdownAt/WIRE_FU.hang-1,by-3,2,18);
      g.font='700 16px Rajdhani,system-ui,sans-serif';
      g.textAlign='center';g.fillStyle='#ffe9a8';
      g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=6;
      g.fillText(ch.dmg+' DMG'+(ch.knockdown?' · KNOCKDOWN':''),
        p.x,by-8);
      g.restore();
    }
    /* code-ripple speed trail, never a wire or a ghost body */
    if(!U.reduced){g.save();g.lineCap='round';
      g.strokeStyle='rgba(55,224,255,.5)';g.lineWidth=3;
      for(var i=0;i<3;i++){var yy=p.y-p.z-70-i*42;
        g.beginPath();g.moveTo(p.x-p.wireDir*24,yy);
        g.lineTo(p.x-p.wireDir*(78+i*18),yy+10);g.stroke();}
      g.restore();}
  }
  function drawFighter(g,U,o,isPlayer){
    var S=U.S;
    /* v211 match-player scale (D.L. screenshot): ONE human height
       for Runner/enforcers/Agent — Board 5 168, arena/Board 4 234.
       180 + full depth spread made front enforcers giant beside
       the downed Runner; props were tiny by comparison. */
    /* v201 visual lane compression restored: gameplay lane
       348-492 draws at 348-437 so deck lip + facade show below
       the feet like D.L. target. Hits/lane rules unchanged. */
    var vy=S.rooftop?348+(o.y-348)*.62:o.y;
    var ds=depthScale(o.y,S.rooftop);
    /* v222 D.L. v221 verdict: enforcer still slightly too big.
       Enforcers draw at 0.92 of Runner height (bulk stays,
       height a clear step under) every action/board; feet sole
       and kneel/down contact stay on the floor line because
       every draw anchors at the bottom. Agent/Runner unchanged. */
    var h=(S.rooftop?168:234)*ds*
      ((o.kind==='enforcer'||o.kind==='enforcer2')?.92:1);
    g.save();
    if(o.mode==='dead')g.globalAlpha=clamp(1.5-o.deadT,0,1);
    /* shadow stays on the floor while the body is in the air */
    g.fillStyle='rgba(0,0,0,'+clamp(.5-o.z/420,.14,.5)+')';
    g.beginPath();
    g.ellipse(o.x,vy+2,(o.pose==='down'?74:38)*ds,
      8*ds,0,0,7);
    g.fill();
    if(!isPlayer&&o.mode==='windup'){
      var left=o.modeDur?o.t/o.modeDur:0;
      /* commit flash: the ground ring pulses and turns red in the
         final third of the windup so the "you cannot dodge now"
         frame is obvious. */
      var commit=left>.66;
      g.strokeStyle=commit?'rgba(255,90,70,.95)':'rgba(255,179,64,.9)';
      g.lineWidth=2.5+left*2;
      g.beginPath();
      g.ellipse(o.x,vy+5,26+left*30,7+left*6,0,0,7);g.stroke();
      if(commit){ /* body halo sells the same beat in the air */
        g.fillStyle='rgba(255,90,70,.18)';
        g.beginPath();
        g.ellipse(o.x,vy-h*.5,42,h*.5,0,0,7);g.fill();
      }
    }
    if(U.stagedSkip&&U.stagedSkip.indexOf(o)>=0){
      /* opponent is inside the staged Kling sheet; shadow only */
      g.restore();return;
    }
    var bob=0;
    if(!U.reduced&&o.moving)bob=Math.abs(Math.sin(o.x*.055+o.y*.01))*5;
    else if(!U.reduced&&o.pose==='idle')bob=Math.sin(S.time*2.4+o.x)*1.6;
    /* v230: invuln reads as a ring, never a translucent body */
    /* v206 Kling action frames take precedence when decoded;
       until then (or on failure) existing art below is untouched. */
    if(!isPlayer&&o.hitFlashT>0&&!U.reduced){
      g.save();g.fillStyle='rgba(255,255,255,.14)';
      g.beginPath();g.ellipse(o.x,vy-o.z-h*.52,26*ds,h*.46,0,0,7);
      g.fill();g.restore();
    }
    /* v285 dedicated Wire Fu poses replace rotated placeholders */
    if(isPlayer&&root.XtrixWireFuArt){
      var wpose=wirePoseFor(S,o);
      if(wpose){
        /* v345: full procedural Wire Fu motion (wireAnim) -
           spin/sway/bob/stretch/crossfade/ghost trail over the
           same sheets. Rotation is around body centre in the
           air, feet anchor on landing; reduced-motion still. */
        var wa=U.reduced?{rot:0,bob:0,scaleX:1,scaleY:1,
          blend:null,blendA:0,ghost:0}:wireAnim(S,o);
        var wsex=S.artRunner==='runnerF'?'female':'male';
        var drawWire=function(pose,alpha,ox,oy){
          g.save();g.globalAlpha=alpha;
          g.translate(o.x+ox,vy-o.z+wa.bob+oy);
          if(o.z>0){g.translate(0,-h*.48);g.rotate(wa.rot);
            g.scale(wa.scaleX,wa.scaleY);g.translate(0,h*.48);}
          else g.scale(wa.scaleX,wa.scaleY);
          var ok=root.XtrixWireFuArt.drawPose(g,wsex,pose,
            0,0,h,o.face);
          g.restore();return ok;};
        var wdrew=false;
        if(wa.ghost&&o.z>0){
          for(var gi=wa.ghost;gi>=1;gi--)
            drawWire(wpose,.10/gi,-o.vx*.028*gi,
              Math.max(-26,-o.vz*.02*gi));}
        if(wa.blend&&wa.blendA>0)
          drawWire(wa.blend,wa.blendA,0,0);
        wdrew=drawWire(wpose,1-(wa.blend?wa.blendA*.55:0),0,0);
        if(wdrew){g.restore();return;}}
    }
    var kf=klingFor(S,o,isPlayer);
    /* v230: staged sheet contains a second Runner - draw it only
       when its opponent is present and suppressed, else fall
       back to single-body art. Exactly one Runner, always. */
    if(kf&&kf.staged&&!U.stagedOk)kf=null;
    if(kf&&kf.stagedPlayer&&!U.stagedPlayerOk)kf=null;
    if(kf&&root.XtrixKling.ready(kf.name)){
      g.save();
      g.shadowColor=isPlayer?'rgba(70,255,170,.35)':'rgba(255,90,70,.30)';
      g.shadowBlur=10;
      /* v216 D.L. screenshot: downed Runner oversized vs
         enforcers. Measured cell body 365-421px vs 340 standing,
         so v211 x1.18 drew 296-342 long beside a 234 enforcer.
         x.85 puts downed length at ~standing height. */
      var kp=(!kf.staged&&!kf.stagedPlayer&&!U.reduced)?
        animPose(S,o,isPlayer):{x:0,rot:0,scaleY:1};
      /* v224 contact: rotating around the feet origin dipped
         sprite corners below the floor line (hurt rot -.08 over
         ~200px width = ~8-16px sink, D.L. 'foot still off').
         Lift by |sin rot| x half-width so sole/knee contact
         never goes below vy; shadow sits on the same line. */
      g.translate(o.x+kp.x*o.face,
        vy-o.z-Math.abs(Math.sin(kp.rot))*h*.38);
      g.rotate(kp.rot*o.face);
      g.scale(1,kp.scaleY*(kf.lowKick?.80:1));
      var kd=root.XtrixKling.draw(g,kf.name,kf.frame,
        0,0,h*((isPlayer&&(o.mode==='down'||o.mode==='dead'))?.85:1),
        o.face,kf.anchor);
      g.restore();
      if(kd){
        if(!isPlayer&&o.mode!=='dead'){
          var kw=88*ds,ktop=vy-o.z-h*((o.mode==='broken'||o.mode==='down'||o.mode==='dead')?.62:o.mode==='getup'?.82:1)-18; /* v237 bar over kneel/down body */
          g.save();
          g.fillStyle='rgba(0,0,0,.72)';g.fillRect(o.x-kw/2-1,ktop-1,kw+2,12);
          g.fillStyle=o.hp/o.maxHp<=.3?'#ff3b30':'#ffb340';
          g.fillRect(o.x-kw/2,ktop,kw*clamp(o.hp/o.maxHp,0,1),10);
          if(S.flow&&o.kind!=='agent'){
            g.fillStyle='rgba(0,0,0,.72)';g.fillRect(o.x-kw/2-1,ktop+11,kw+2,7);
            g.fillStyle=o.mode==='broken'?'#ffd24a':'#37e0ff';
            g.fillRect(o.x-kw/2,ktop+12,kw*clamp((o.structure||0)/(o.structureMax||100),0,1),5);
            if(o.mode==='broken'){
              g.font='700 17px Rajdhani,system-ui,sans-serif';
              g.textAlign='center';g.fillStyle='#ffd24a';
              g.fillText('BROKEN \u2014 TAKEDOWN',o.x,ktop-10);
            }
          }
          if(o.mode==='windup'&&o.tell){
            g.font='700 21px Rajdhani,system-ui,sans-serif';
            g.textAlign='center';
            g.fillStyle=o.tell==='GRAB'?'#ff5a46':
              o.tell==='LOW'?'#ffd24a':'#ffb340';
            g.fillText(o.tell+' !',o.x,ktop-10);
          }
          g.restore();
        }
        g.restore();return;
      }
    }
    /* Board 4: D.L. kick/hack/idle sprites; variants in code -
       down-pummel=sweep, close kick=knee, else high-kick.
       v222 D.L.: player back-kick sprite removed from action -
       it never worked correctly in gameplay. Enemy behind gets
       the normal front high-kick; existing turn/facing logic
       owns direction. No back-kick frame is ever selected. */
    if(isPlayer){
      var bk=null,pre=S.artRunner==='runnerF'?'runner-f-':'runner-m-';
      if(o.pose==='hack')bk=pre+'hologram';
      else if(o.pose==='idle')bk=pre+'idle';
      else if(o.pose==='jumpKick')bk=pre+'jump-kick';
      else if(o.pose==='kick'){
        var close=S.enemies.some(function(e){return e.mode!=='dead'&&
          (e.x-o.x)*o.face>0&&Math.abs(e.x-o.x)<70;});
        bk=pre+((o.attack&&o.attack.downPummel)?'sweep':
          close?'knee':'high-kick');
      }
      if(bk){var ba=U.reduced?{x:0,rot:0,scaleY:1}:animPose(S,o,true);
        g.save();g.translate(o.x+ba.x*o.face,vy-o.z-bob);
        g.rotate(ba.rot*o.face);g.scale(1,ba.scaleY);
        var drew=drawB4(g,bk,0,0,
          o.pose==='kick'&&bk.indexOf('sweep')>=0?h*.55:h,o.face<0);
        g.restore();
        if(drew){g.restore();return;}
      }
    }
    /* v191 (Cliff v189 note): Board 5/4 fight movement uses the
       real walk/run cycles, phase from ground position. */
    var mf=isPlayer&&o.moving&&o.pose==='walk'&&root.XtrixMotion?
      root.XtrixMotion.frame(S.artRunner,
        (S.roof&&S.roof.phase==='run')?'run':'walk',o.x):null;
    var art=mf?{who:S.artRunner,pose:mf._key,entry:mf,idle:mf}:
      o.kind==='agent'&&root.XtrixAgentSprites?
      artPose({agent:root.XtrixAgentSprites},'agent',
        o.mode==='attack'?'grab':o.moving?'chase':'idle'):
      artPose(root.XtrixFightArt,
        isPlayer?S.artRunner:o.kind,o.pose);
    var img=art&&art.entry.src?
      cachedImg(art.who,art.pose,art.entry.src):null;
    var ap2=U.reduced?{x:0,rot:0,scaleY:1}:animPose(S,o,isPlayer);
    g.translate(o.x+ap2.x*o.face,
      vy-o.z-bob-Math.abs(Math.sin(ap2.rot))*h*.38);
    g.rotate(ap2.rot*o.face);g.scale(o.face,ap2.scaleY);
    if(img&&img.complete&&img.naturalWidth){
      var base=art.idle.ay||art.entry.ay||img.naturalHeight;
      /* v294 grab size, measured visible bodies (alpha bbox):
         fallback grab/held poses crouch/lean, so at plain
         h/idle-ay they drew Runner 202/218 and held 200 vs
         standing 234/215 (arena) — a shrink pop on grab.
         Per-pose correction lands Runner ~218/214 and held
         ~214 = enforcer standing height (.92 of Runner),
         feet anchor unchanged. */
      var grabSc=1;
      if(isPlayer&&(o.mode==='holding'||o.mode==='throw'))
        grabSc=S.artRunner==='runnerF'?.98:1.08;
      else if(!isPlayer&&o.mode==='held')grabSc=1.07;
      var sc=h/base*grabSc*
        (art.flow?flowPoseScale(art.who,art.pose):1);
      g.shadowColor=isPlayer?'rgba(70,255,170,.45)':
        o.mode==='windup'?'rgba(255,90,70,.8)':'rgba(255,90,70,.30)';
      g.shadowBlur=o.mode==='windup'?20:12;
      g.drawImage(img,-art.entry.ax*sc,-art.entry.ay*sc,
        img.naturalWidth*sc,img.naturalHeight*sc);
      g.shadowBlur=0;
    }else drawHologram(g,o,h,isPlayer?'#46ff7a':'#ff8a70');
    /* v230 D.L. ghost duplicate: dash trail is speed lines only,
       never a second translucent Runner body. */
    if(isPlayer&&!U.reduced&&o.mode==='dash'){
      g.save();g.strokeStyle='rgba(70,255,170,.55)';g.lineWidth=3;
      g.lineCap='round';
      for(var dl=0;dl<3;dl++){
        var dy2=vy-o.z-h*(.35+dl*.22);
        g.beginPath();g.moveTo(-o.face*18,dy2);
        g.lineTo(-o.face*(58+dl*14),dy2);g.stroke();}
      g.restore();
    }
    g.restore();
    if(!isPlayer&&o.mode!=='dead'){
      var w=88*ds,top=vy-o.z-h*((o.mode==='broken'||o.mode==='down'||o.mode==='dead')?.62:o.mode==='getup'?.82:1)-18;
      g.save();
      g.fillStyle='rgba(0,0,0,.72)';g.fillRect(o.x-w/2-1,top-1,w+2,12);
      g.fillStyle=o.kind==='agent'?'#ff3b30':
        o.hp/o.maxHp<=.3?'#ff3b30':'#ffb340';
      g.fillRect(o.x-w/2,top,w*clamp(o.hp/o.maxHp,0,1),10);
      if(S.flow&&o.kind!=='agent'){
        g.fillStyle='rgba(0,0,0,.72)';
        g.fillRect(o.x-w/2-1,top+11,w+2,7);
        g.fillStyle=o.mode==='broken'?'#ffd24a':'#37e0ff';
        g.fillRect(o.x-w/2,top+12,
          w*clamp((o.structure||0)/(o.structureMax||100),0,1),5);
        /* structure ticks: meter reads by segments, not color alone */
        g.fillStyle='rgba(0,0,0,.85)';
        for(var ti=1;ti<4;ti++)g.fillRect(o.x-w/2+w*ti/4,top+12,2,5);
        if(o.mode==='broken'){
          g.font='700 17px Rajdhani,system-ui,sans-serif';
          g.textAlign='center';g.fillStyle='#ffd24a';
          g.fillText('BROKEN — TAKEDOWN',o.x,top-10);
          /* ground ring at the feet (static under reduced motion) */
          var rp=U.reduced?46:46+Math.sin(S.time*9)*7;
          g.strokeStyle='rgba(255,210,74,.9)';g.lineWidth=3;
          g.beginPath();g.ellipse(o.x,vy+2,rp,rp*.30,0,0,7);
          g.stroke();
        }
      }
      if(o.mode==='windup'){
        g.fillStyle=o.tell==='GRAB'?'#ff5a46':
          o.tell==='LOW'?'#ffd24a':'#ffb340';
        g.font='700 21px Rajdhani,system-ui,sans-serif';
        g.textAlign='center';
        g.fillText((o.tell||'')+' !',o.x,top-8);
      }
      g.restore();
    }
  }
  function drawRooftop(g,U){
    var S=U.S;
    /* v199 repair: v192 scene replaced drawArena/Vault/Fighter and
       used undefined V, so render threw and players stayed on the
       cached old build (no new background). Geometry per Cliff v201. */
    /* v247 D.L.: props not attached to rooftop + sizes must
       differ by what they are. Root: every prop shared base
       356, above ALL fighter feet lines (vy 383 back lane to
       425 front lane), so bases floated on the back wall.
       Real-world visible heights vs 168 Runner, bases on the
       same deck/lane geometry as feet (vy=348+(y-348)*.62):
       AC 116 (.69 chest, wide) base398, vent 76 (.45 waist)
       base390, pipes 98/62 (.58/.37) base402, crates 88
       (.52 stack) base410, skylight 30 (.18 low flat)
       base426, water tower 292 (1.74) + antenna 312 (1.86)
       tall background base374. No uniform prop height. */
    var V={deckTop:320,deckBot:452,parapetTop:288,
      acH:116,acBase:398,ventH:76,ventBase:390,
      pipeH:98,pipeBase:402,cratesH:88,cratesBase:410,
      skylightH:30,skylightBase:426,
      towerH:292,antennaH:312,bgBase:374};
    /* v201 background: painted skyline/deck/facade layers matching D.L. demo image
       (dense green towers, teal fog, red beacons, bridge) as a
       mirrored parallax backdrop; procedural mid towers add a
       second depth layer. No UI/runner/roof baked into the art. */
    var bg=g.createLinearGradient(0,0,0,ARENA.h);
    bg.addColorStop(0,'#0a2e2a');bg.addColorStop(.55,'#06231c');
    bg.addColorStop(1,'#020a07');
    g.fillStyle=bg;g.fillRect(U.cam-70,0,U.viewW+140,ARENA.h);
    var RI=U.roofImgs||{};
    function roofImg(key,x,yBottom,h,alpha){
      var im=RI[key];
      if(!im||!im.complete||!im.naturalWidth)return false;
      /* v211: prop sprites carry transparent padding, so drawing
         the full image at h made the visible prop far smaller
         (crates ~half). Trim to the alpha bbox once, then draw
         the visible content at exactly h, base on the deck. */
      if(im._trim===undefined){
        im._trim=null;
        try{
          var tc=doc.createElement('canvas');
          tc.width=im.naturalWidth;tc.height=im.naturalHeight;
          var tg=tc.getContext('2d');tg.drawImage(im,0,0);
          var px=tg.getImageData(0,0,tc.width,tc.height).data;
          var x0=tc.width,y0=tc.height,x1=-1,y1=-1;
          for(var yy=0;yy<tc.height;yy+=2)
            for(var xx=0;xx<tc.width;xx+=2)
              if(px[(yy*tc.width+xx)*4+3]>12){
                if(xx<x0)x0=xx;if(xx>x1)x1=xx;
                if(yy<y0)y0=yy;if(yy>y1)y1=yy;}
          if(x1>=x0&&y1>=y0)
            im._trim={x:x0,y:y0,w:x1-x0+2,h:y1-y0+2};
        }catch(e){im._trim=null;}
      }
      var tw=im._trim?h*im._trim.w/im._trim.h:
        h*im.naturalWidth/im.naturalHeight;
      /* v247 contact: shadow + plinth sized to the prop's real
         drawn width, centered under its base on the deck line */
      g.save();g.fillStyle='rgba(0,0,0,.45)';g.beginPath();
      g.ellipse(x,yBottom+3,tw*.52,7,0,0,7);g.fill();
      g.fillStyle='rgba(0,0,0,.35)';
      g.fillRect(x-tw*.46,yBottom-3,tw*.92,5);g.restore();
      if(alpha!=null){g.save();g.globalAlpha=alpha;}
      if(im._trim){
        g.drawImage(im,im._trim.x,im._trim.y,im._trim.w,im._trim.h,
          x-tw/2,yBottom-h,tw,h);
      }else{
        g.drawImage(im,x-tw/2,yBottom-h,tw,h);
      }
      if(alpha!=null)g.restore();
      return true;}
    var bim=U.roofBgImg;
    if(bim&&bim.complete&&bim.naturalWidth){
      /* backdrop covers sky to below deck; mirrored tiling so
         parallax never shows a seam; 0.22 = far layer */
      var bw=1500,bh=bw*bim.naturalHeight/bim.naturalWidth;
      var off=-((U.cam*.22)%(bw*2));
      for(var bx=U.cam+off-bw;bx<U.cam+U.viewW+bw;bx+=bw){
        var seg=Math.round((bx-U.cam-off)/bw);
        g.save();
        if(((seg%2)+2)%2===1){g.translate(bx+bw,0);g.scale(-1,1);
          g.drawImage(bim,0,-40,bw,bh);}
        else g.drawImage(bim,bx,-40,bw,bh);
        g.restore();}
      /* teal atmosphere wash ties backdrop to deck grade */
      var wash=g.createLinearGradient(0,0,0,V.deckTop+30);
      wash.addColorStop(0,'rgba(6,40,34,.18)');
      wash.addColorStop(1,'rgba(10,60,44,.30)');
      g.fillStyle=wash;
      g.fillRect(U.cam-70,0,U.viewW+140,V.deckTop+30);
    }else{
      /* fallback until backdrop loads: old skyline sprites */
      if(RI['skyline-far']&&RI['skyline-far'].complete){
        var fx=U.cam-(U.cam*.18)%1600;
        g.save();g.globalAlpha=.55;
        g.drawImage(RI['skyline-far'],fx,6,1600,393);
        g.drawImage(RI['skyline-far'],fx+1600,6,1600,393);
        g.restore();}
      if(RI['skyline-mid']&&RI['skyline-mid'].complete){
        var mx2=U.cam-(U.cam*.42)%1600;
        g.save();g.globalAlpha=.78;
        g.drawImage(RI['skyline-mid'],mx2,150,1600,244);
        g.drawImage(RI['skyline-mid'],mx2+1600,150,1600,244);
        g.restore();}
    }
    /* mid layer 0.48: dark tower silhouettes + lit windows +
       red beacons, deterministic, bases behind the parapet */
    (function(){if(bim&&bim.complete&&bim.naturalWidth)return;
      var par=.48,span=2600;
      var base=Math.floor((U.cam*par)/span)*span;
      for(var rep=-1;rep<3;rep++){
        var ox=U.cam*(1-par)+base+rep*span;
        for(var ti=0;ti<14;ti++){
          var tx=ox+((ti*197)%span),tw=90+((ti*67)%110),
            th=150+((ti*113)%210),ty=V.deckTop+6-th;
          if(tx+tw<U.cam-80||tx>U.cam+U.viewW+80)continue;
          g.fillStyle='rgba(3,18,14,.82)';
          g.fillRect(tx,ty,tw,th);
          g.fillRect(tx+tw*.32,ty-14,tw*.36,14);
          g.strokeStyle='rgba(90,255,190,.20)';g.lineWidth=2;
          g.beginPath();g.moveTo(tx+2,ty);g.lineTo(tx+2,V.deckTop);
          g.stroke();
          for(var wy=ty+16;wy<V.deckTop-8;wy+=18)
            for(var wx=tx+10;wx<tx+tw-10;wx+=16)
              if(((wx*7+wy*11+ti*31)%7)<2){
                g.fillStyle=((wx+wy)%3)?'rgba(120,255,190,.55)':
                  'rgba(255,220,150,.5)';
                g.fillRect(wx,wy,6,8);}
          if(ti%3===0){
            var bp=.55+.45*Math.sin(S.time*2.4+ti*1.7);
            g.fillStyle='rgba(255,60,60,'+bp+')';
            g.beginPath();g.arc(tx+tw/2,ty-20,3.4,0,7);g.fill();
            g.fillStyle='rgba(255,60,60,'+(.16*bp)+')';
            g.beginPath();g.arc(tx+tw/2,ty-20,11,0,7);g.fill();}
        }
      }
    })();
    var fog=g.createLinearGradient(0,250,0,V.deckTop+8);
    fog.addColorStop(0,'rgba(120,255,190,0)');
    fog.addColorStop(1,'rgba(120,255,190,.14)');
    g.fillStyle=fog;g.fillRect(U.cam-70,250,U.viewW+140,V.deckTop-242);
    function facadeFace(x,w,top){
      /* v201 painted facade below lip/gap faces, mirrored tile */
      var fim=U.roofBg&&U.roofBg.facade;
      if(fim&&fim.complete&&fim.naturalWidth&&w>40){
        g.save();g.beginPath();g.rect(x,top,w,ARENA.h-top);g.clip();
        for(var fx=x,fi=0;fx<x+w;fx+=850,fi++){
          if(fi%2){g.save();g.translate(fx+850,0);g.scale(-1,1);
            g.drawImage(fim,0,top-160,850,474);g.restore();}
          else g.drawImage(fim,fx,top-160,850,474);}
        g.restore();
        g.fillStyle='rgba(2,10,7,.25)';g.fillRect(x,top,w,ARENA.h-top);
        return;}
      g.fillStyle='#04120c';g.fillRect(x,top,w,ARENA.h-top);
      g.fillStyle='rgba(255,210,120,.75)';
      for(var wy=top+18;wy<ARENA.h-10;wy+=26)
        for(var wx=x+7;wx<x+w-8;wx+=16)
          if(((wx*7+wy*13)%5)<2)g.fillRect(wx,wy,7,10);
      g.fillStyle='rgba(70,255,170,.25)';g.fillRect(x,top,w,3);}
    var gapMarks=[];
    for(var si=0;si<6;si++){
      var sx0=geoOf(S).starts[si],
        sx1=si<5?sx0+ROOF.roofW:geoOf(S).worldW;
      if(sx1<U.cam-80||sx0>U.cam+U.viewW+80)continue;
      /* skyline dressing behind parapet */
      /* parapet wall behind the back lane */
      var pg=g.createLinearGradient(0,V.parapetTop,0,V.deckTop);
      pg.addColorStop(0,'#123c2a');pg.addColorStop(1,'#071f16');
      g.fillStyle=pg;g.fillRect(sx0,V.parapetTop,sx1-sx0,V.deckTop-V.parapetTop);
      g.fillStyle='rgba(170,255,205,.65)';
      g.fillRect(sx0,V.parapetTop,sx1-sx0,4);
      g.fillStyle='rgba(0,0,0,.35)';
      for(var ppx=sx0+90;ppx<sx1;ppx+=180)
        g.fillRect(ppx,V.parapetTop+4,5,V.deckTop-V.parapetTop-4);
      if(RI['roof-parapet']&&RI['roof-parapet'].complete){
        for(var ptx=sx0;ptx<sx1;ptx+=420)
          g.drawImage(RI['roof-parapet'],ptx,V.parapetTop-6,
            Math.min(420,sx1-ptx),V.deckTop-V.parapetTop+10);}
      /* railing behind the Runner + green deck lights (D.L. ref) */
      g.strokeStyle='rgba(20,60,45,.95)';g.lineWidth=4;
      [V.parapetTop-34,V.parapetTop-14].forEach(function(ry){
        g.beginPath();g.moveTo(sx0,ry);g.lineTo(sx1,ry);g.stroke();});
      for(var rpx=sx0+40;rpx<sx1;rpx+=150){
        g.fillStyle='rgba(16,48,36,.95)';
        g.fillRect(rpx,V.parapetTop-38,5,42);
        var lg=g.createRadialGradient(rpx+2,V.parapetTop-10,1,
          rpx+2,V.parapetTop-10,26);
        lg.addColorStop(0,'rgba(80,255,170,.85)');
        lg.addColorStop(1,'rgba(80,255,170,0)');
        g.fillStyle=lg;g.fillRect(rpx-24,V.parapetTop-36,52,52);
        g.fillStyle='#5cffaa';g.fillRect(rpx-2,V.parapetTop-14,9,7);}
      /* deck: ONE roof material edge-to-edge (Cliff addendum) */
      var dg=g.createLinearGradient(0,V.deckTop,0,V.deckBot);
      dg.addColorStop(0,'#2b3a35');dg.addColorStop(.45,'#1d2b26');
      dg.addColorStop(1,'#111b17');
      g.fillStyle=dg;g.fillRect(sx0,V.deckTop,sx1-sx0,V.deckBot-V.deckTop);
      var dim=U.roofBg&&U.roofBg.deck;
      if(dim&&dim.complete&&dim.naturalWidth){
        /* v201 wet painted roof, entire ground, mirrored tile */
        g.save();g.beginPath();
        g.rect(sx0,V.deckTop,sx1-sx0,V.deckBot-V.deckTop);g.clip();
        for(var stx=sx0,di=0;stx<sx1;stx+=850,di++){
          if(di%2){g.save();g.translate(stx+850,0);g.scale(-1,1);
            g.drawImage(dim,0,V.deckTop,850,V.deckBot-V.deckTop);g.restore();}
          else g.drawImage(dim,stx,V.deckTop,850,V.deckBot-V.deckTop);}
        g.restore();
        var dshade=g.createLinearGradient(0,V.deckTop,0,V.deckBot);
        dshade.addColorStop(0,'rgba(2,12,8,.38)');
        dshade.addColorStop(.5,'rgba(2,12,8,0)');
        dshade.addColorStop(1,'rgba(2,12,8,.30)');
        g.fillStyle=dshade;
        g.fillRect(sx0,V.deckTop,sx1-sx0,V.deckBot-V.deckTop);
      }else if(RI['roof-slab-mid']&&RI['roof-slab-mid'].complete){
        g.save();g.globalAlpha=.5;
        for(var stx=sx0;stx<sx1;stx+=560)
          g.drawImage(RI['roof-slab-mid'],0,18,900,150,
            stx,V.deckTop,Math.min(560,sx1-stx),V.deckBot-V.deckTop);
        g.restore();}
      /* gravel speckle, deterministic */
      for(var gi=0;gi<260;gi++){
        var gx2=sx0+((gi*173+si*97)%Math.max(1,(sx1-sx0))),
          gy2=V.deckTop+6+((gi*89)%(V.deckBot-V.deckTop-12));
        g.fillStyle=gi%3?'rgba(200,230,210,.10)':'rgba(0,0,0,.30)';
        g.fillRect(gx2,gy2,2.4,1.6);}
      g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=2;
      [356,388,420,452].forEach(function(ly){
        g.beginPath();g.moveTo(sx0,ly);g.lineTo(sx1,ly);g.stroke();});
      g.strokeStyle='rgba(0,0,0,.35)';
      for(var vx=sx0+160;vx<sx1;vx+=320){
        g.beginPath();g.moveTo(vx,V.deckTop);g.lineTo(vx-44,V.deckBot);g.stroke();}
      g.fillStyle='rgba(0,0,0,.18)';
      for(var pax=sx0+240;pax<sx1;pax+=640)
        g.fillRect(pax,V.deckTop+54,190,64);
      g.fillStyle='rgba(140,230,200,.07)';
      for(var shx=sx0+200;shx<sx1;shx+=520){
        g.beginPath();g.ellipse(shx+70,V.deckTop+96,86,13,0,0,7);g.fill();}
      /* wet reflective deck: light streaks toward viewer (D.L. ref) */
      for(var wx2=sx0+42;wx2<sx1;wx2+=150){
        var wg=g.createLinearGradient(0,V.deckTop+26,0,V.deckBot);
        wg.addColorStop(0,'rgba(80,255,170,.20)');
        wg.addColorStop(1,'rgba(80,255,170,0)');
        g.fillStyle=wg;g.fillRect(wx2,V.deckTop+26,7,V.deckBot-V.deckTop-26);}
      g.fillStyle='rgba(190,255,225,.10)';
      g.fillRect(sx0,V.deckBot-46,sx1-sx0,3);
      /* thick front lip + painted facade below it (target) */
      facadeFace(sx0,sx1-sx0,V.deckBot);
      g.fillStyle='#0a1712';g.fillRect(sx0,V.deckBot-6,sx1-sx0,10);
      g.fillStyle='rgba(170,255,205,.55)';
      g.fillRect(sx0,V.deckBot-6,sx1-sx0,2);
      /* v237 prop layout audit: roofImg draws its own centered
         contact shadow; the old propShadow ellipses sat 20-70px
         off-center (double shadow, floating look) - removed.
         Layout shifts per roof so five roofs do not read as one
         repeated set; phone roof (si 5, 1000 wide) gets no props
         past its edge (crates/tower used to float over facade). */
      var po=[0,60,-50,80,30][si%5];
      var ps=[1,.96,1.04,.94,1.02][si%5]; /* slight per-roof scale */
      if(si<5){
        if(si%2===0)roofImg('roof-water-tower',sx0+1460-po*.4,V.bgBase,V.towerH*ps);
        else roofImg('roof-antenna',sx0+1460-po*.4,V.bgBase,V.antennaH*ps);}
      if(!roofImg('roof-ac-unit',sx0+300+po,V.acBase,V.acH*ps)){
        g.fillStyle='#1b4a34';g.fillRect(sx0+300+po-86,V.acBase-V.acH*ps,172,V.acH*ps);}
      if(!roofImg('roof-vent',sx0+700-po,V.ventBase,V.ventH*ps)){
        g.fillStyle='#1b4a34';g.fillRect(sx0+700-po-30,V.ventBase-V.ventH*ps,60,V.ventH*ps);}
      /* pipes: two varied heights, bases on deck */
      (function(px){g.save();
        g.fillStyle='rgba(0,0,0,.45)';g.beginPath();
        g.ellipse(px,V.pipeBase+3,44,6,0,0,7);g.fill();
        [[-22,V.pipeH*ps,17],[12,V.pipeH*.63*ps,13]].forEach(function(pp){
          var pg2=g.createLinearGradient(px+pp[0],0,px+pp[0]+pp[2],0);
          pg2.addColorStop(0,'#16241f');pg2.addColorStop(.45,'#4d6a5e');
          pg2.addColorStop(1,'#101b17');g.fillStyle=pg2;
          g.fillRect(px+pp[0],V.pipeBase-pp[1],pp[2],pp[1]);
          g.fillStyle='#2c443a';
          g.fillRect(px+pp[0]-3,V.pipeBase-pp[1]-7,pp[2]+6,9);});
        g.restore();})(sx0+930+po*.5);
      /* skylight: low flat, wide, on deck */
      (function(px){g.save();
        g.fillStyle='rgba(0,0,0,.45)';g.beginPath();
        g.ellipse(px,V.skylightBase+3,86,7,0,0,7);g.fill();
        g.fillStyle='#1d332a';g.beginPath();
        g.moveTo(px-78,V.skylightBase);g.lineTo(px-58,V.skylightBase-V.skylightH*ps);
        g.lineTo(px+58,V.skylightBase-V.skylightH*ps);
        g.lineTo(px+78,V.skylightBase);g.closePath();g.fill();
        g.fillStyle='rgba(120,230,255,.34)';g.beginPath();
        g.moveTo(px-52,V.skylightBase-4);
        g.lineTo(px-40,V.skylightBase-V.skylightH*ps+5);
        g.lineTo(px+40,V.skylightBase-V.skylightH*ps+5);
        g.lineTo(px+52,V.skylightBase-4);g.closePath();g.fill();
        g.strokeStyle='rgba(170,255,205,.5)';g.lineWidth=2;
        g.beginPath();g.moveTo(px,V.skylightBase-V.skylightH*ps+4);
        g.lineTo(px,V.skylightBase-4);g.stroke();g.restore();})(sx0+1120-po*.5);
      if(si<5&&!roofImg('roof-crates',sx0+1310+po*.6,V.cratesBase,V.cratesH*ps)){
        g.fillStyle='#245c3e';g.fillRect(sx0+1310+po*.6-52,V.cratesBase-V.cratesH*ps,104,V.cratesH*ps);}
      if(si<5){
        var nx=geoOf(S).starts[si+1];
        /* gap: open air, city far below, building side-faces */
        var gg=g.createLinearGradient(0,V.deckTop,0,ARENA.h);
        gg.addColorStop(0,'rgba(4,20,16,.25)');
        gg.addColorStop(1,'rgba(2,8,6,.92)');
        g.fillStyle=gg;g.fillRect(sx1,V.deckTop,nx-sx1,ARENA.h-V.deckTop);
        g.fillStyle='rgba(255,214,130,.8)';
        for(var gy=V.deckBot+6;gy<ARENA.h-6;gy+=14)
          for(var gx=sx1+16;gx<nx-12;gx+=30)
            if(((gx*11+gy*7)%4)<2)g.fillRect(gx,gy,4,3);
        facadeFace(sx1-30,30,V.deckTop);
        facadeFace(nx,30,V.deckTop);
        /* readable takeoff / landing edges: caps + chevrons */
        var run=S.roof&&S.roof.phase==='run'&&S.roof.seg===si;
        var pulse=run?.65+.35*Math.sin(S.time*7):.8;
        g.fillStyle='rgba(255,210,74,'+pulse+')';
        g.fillRect(sx1-4,V.deckTop-2,4,V.deckBot-V.deckTop+2);
        g.fillStyle='rgba(55,224,255,'+pulse+')';
        g.fillRect(nx,V.deckTop-2,4,V.deckBot-V.deckTop+2);
        g.fillStyle='rgba(255,210,74,.9)';
        for(var ch=0;ch<3;ch++){
          var cx=sx1-58+ch*20,cy=V.deckBot-26;
          g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+12,cy+9);
          g.lineTo(cx,cy+18);g.lineTo(cx+5,cy+9);g.closePath();g.fill();}
        /* landing pad marker on the next roof */
        g.strokeStyle='rgba(55,224,255,'+pulse+')';g.lineWidth=3;
        g.beginPath();g.ellipse(nx+92,438,58,13,0,0,7);g.stroke();
        gapMarks.push({sx1:sx1,nx:nx,pulse:pulse});
        if(run){
          g.font='700 17px "Share Tech Mono",monospace';
          g.textAlign='center';g.fillStyle='#ffd24a';
          g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=8;
          g.fillText('JUMP AT THE EDGE',sx1-170,V.parapetTop-14);
          g.shadowBlur=0;}}
    }
    /* gap caps/pad redrawn last so next roof deck cannot paint over */
    gapMarks.forEach(function(m){
      g.fillStyle='rgba(255,210,74,'+m.pulse+')';
      g.fillRect(m.sx1-4,V.deckTop-2,4,V.deckBot-V.deckTop+2);
      g.fillStyle='rgba(55,224,255,'+m.pulse+')';
      g.fillRect(m.nx,V.deckTop-2,4,V.deckBot-V.deckTop+2);
      g.strokeStyle='rgba(55,224,255,'+m.pulse+')';g.lineWidth=3;
      g.beginPath();g.ellipse(m.nx+92,438,58,13,0,0,7);g.stroke();});
    /* v340: edges dissolve into code at the gap caps - glyphs
       peel off both faces into the gap air and rise, fading.
       Caps/chevrons/pad stay readable under them; feet line
       and deck material untouched. */
    if(!U.reduced){
      g.save();g.font='700 12px "Share Tech Mono",monospace';
      g.textAlign='center';
      gapMarks.forEach(function(m,mi){
        [[m.sx1,-1,'255,210,74'],[m.nx,1,'55,224,255']].forEach(function(ed){
          edgeCode(ed[0],V.deckTop,V.deckBot,S.time,ed[1],mi*2+(ed[1]>0?1:0),
            roofJumpFx(S).active?34:16)
            .forEach(function(gl){
              g.fillStyle='rgba('+ed[2]+','+gl.a.toFixed(3)+')';
              g.fillText(gl.ch,gl.x,gl.y);});});});
      g.restore();}
    /* v237: phone ring + trapped figure on the visual lane line
       (fighters at y438 draw feet at 348+90*.62=404) at full
       168 human height with legs. Was: ring/figure at raw 438,
       34px below Runner feet, legless 143px torso. */
    var laneY=348+(438-348)*.62;
    if(geoOf(S).phoneX>U.cam-80&&geoOf(S).phoneX<U.cam+U.viewW+80){
      var pp=.6+.4*Math.sin(S.time*6);
      g.save();g.strokeStyle='rgba(255,210,74,'+(.4+.5*pp)+')';
      g.lineWidth=3;g.beginPath();
      g.ellipse(geoOf(S).phoneX,laneY+2,44+pp*10,13+pp*3,0,0,7);g.stroke();
      g.fillStyle='#ffd24a';g.font='700 15px "Share Tech Mono",monospace';
      g.textAlign='center';g.fillText('PHONE — TRANSMIT',geoOf(S).phoneX,laneY-178);
      g.restore();}
    var tx=geoOf(S).trappedX,ty=laneY,pulse2=.6+.4*Math.sin(S.time*4);
    g.save();
    g.fillStyle='rgba(0,0,0,.45)';g.beginPath();
    g.ellipse(tx,ty+2,38,8,0,0,7);g.fill();
    g.strokeStyle='rgba(55,224,255,'+(.5*pulse2+.3)+')';g.lineWidth=2;
    for(var i=0;i<3;i++){g.beginPath();
      g.ellipse(tx,ty-84,34+i*12,(34+i*12)*1.9,0,0,7);g.stroke();}
    g.fillStyle='#0b1a12';g.strokeStyle='rgba(157,255,190,.9)';
    g.beginPath();g.arc(tx,ty-152,15,0,7);g.fill();g.stroke();
    g.fillRect(tx-16,ty-138,32,76);g.strokeRect(tx-16,ty-138,32,76);
    g.fillRect(tx-15,ty-62,12,62);g.strokeRect(tx-15,ty-62,12,62);
    g.fillRect(tx+3,ty-62,12,62);g.strokeRect(tx+3,ty-62,12,62);
    g.fillStyle='rgba(55,224,255,.9)';g.font='700 13px "Share Tech Mono",monospace';
    g.textAlign='center';g.fillText(S.status==='won'?'SIGNAL SENT':'PG SIGNAL — TRAPPED IN RELAY',tx,ty-182);
    g.restore();
    /* vignette grade */
    var vg=g.createRadialGradient(U.cam+U.viewW/2,260,240,
      U.cam+U.viewW/2,260,U.viewW*.72);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.42)');
    g.fillStyle=vg;g.fillRect(U.cam-70,0,U.viewW+140,ARENA.h);
  }
  /* v340 Board 5 rain: thin slanted streaks over the scene,
     under banner/HUD. Freeze eases in at rainFreezeTarget
     moments - streaks shorten, brighten and hang as droplets.
     One batched path, capped drops: phone-cheap. */
  function drawRain(g,U){
    var S=U.S;
    if(!U.rain)U.rain={phase:0,freeze:0,lastT:S.time};
    var dt=S.time-U.rain.lastT;U.rain.lastT=S.time;
    rainStep(U.rain,dt,rainFreezeTarget(S));
    var f=U.rain.freeze,ph=U.rain.phase;
    var boost=roofJumpFx(S).rainBoost;
    var n=boost?Math.min(JUMP_FX.jumpDrops,
        Math.max(150,Math.round(U.viewW/4.5))):
      Math.min(RAIN_FX.maxDrops,Math.max(40,Math.round(U.viewW/11)));
    var spanX=U.viewW+120,spanY=ARENA.h+80;
    g.save();g.lineCap='round';
    for(var pass=0;pass<2;pass++){
      g.beginPath();
      for(var i=pass;i<n;i+=2){
        var x=U.cam-60+(((i*197.3+ph*RAIN_FX.slant)%spanX)+spanX)%spanX;
        var y=-40+(((i*89.7+ph*RAIN_FX.fall*(0.82+(i%5)*0.09))%spanY)+spanY)%spanY;
        var len=(13+(i%4)*4)*(1-f*.6)*(boost?1.9:1);
        g.moveTo(x,y);g.lineTo(x+len*.17,y+len);}
      g.strokeStyle=pass?'rgba(170,255,215,'+
          ((boost?.34:.10)+f*(boost?.30:.20)).toFixed(3)+')'
        :'rgba(140,240,255,'+
          ((boost?.42:.16)+f*(boost?.32:.24)).toFixed(3)+')';
      g.lineWidth=pass?(boost?1.6:1):(boost?2.4:1.6);g.stroke();}
    if(f>.35){ /* frozen droplets hang at streak heads */
      g.fillStyle='rgba(200,255,230,'+
        ((boost?.62:.35)*f).toFixed(3)+')';
      for(var j=0;j<n;j+=(boost?2:3)){
        var dx=U.cam-60+(((j*197.3+ph*RAIN_FX.slant)%spanX)+spanX)%spanX;
        var dy=-40+(((j*89.7+ph*RAIN_FX.fall*(0.82+(j%5)*0.09))%spanY)+spanY)%spanY;
        g.beginPath();g.arc(dx,dy,boost?2.7:1.8,0,7);g.fill();}}
    if(boost){ /* v342: frozen code glyphs hang in the jump air */
      g.textAlign='center';
      for(var k=0;k<JUMP_FX.jumpGlyphs;k++){
        var gx=U.cam-40+(((k*173.9+ph*RAIN_FX.slant)%spanX)+spanX)%spanX;
        var gy=-20+(((k*97.3+ph*RAIN_FX.fall*.9)%spanY)+spanY)%spanY;
        g.font='700 '+(14+(k%4)*3)+'px "Share Tech Mono",monospace';
        g.fillStyle='rgba(120,255,170,'+
          (.30+.34*((k*37)%10)/10).toFixed(3)+')';
        g.fillText(RAIN_FX.glyphs[k%RAIN_FX.glyphs.length],gx,gy);}}
    g.restore();
  }
  function render(U){
    /* v200: one bad sprite/frame must never blank a whole board. */
    try{renderFrame(U);}catch(err){
      try{var g2=U.cv.getContext('2d');
        g2.setTransform(1,0,0,1,0,0);
        g2.fillStyle='#04100a';g2.fillRect(0,0,U.cv.width,U.cv.height);
        g2.fillStyle='#46ff7a';g2.font='700 20px monospace';
        g2.textAlign='center';
        g2.fillText('SIGNAL RECOVERING…',U.cv.width/2,U.cv.height/2);
      }catch(e){}
      if(root.console&&console.warn)console.warn('render',err);
    }
  }
  function renderFrame(U){
    var g=U.cv.getContext&&U.cv.getContext('2d');
    if(!g)return;
    var S=U.S,scale=U.V.h/ARENA.h,viewW=U.V.w/scale;
    if(U.cam==null)U.cam=cameraFor(S,viewW);
    g.save();
    var zoom=Math.max(U.zoomT>0&&!U.reduced?1+.16*(U.zoomT/.45):1,
      U.reduced?1:(U.jumpZoom||1));
    g.translate(U.V.w/2,U.V.h/2);g.scale(scale*zoom,scale*zoom);
    g.translate(-U.V.w/(2*scale),-U.V.h/(2*scale));
    var sx=U.shake?Math.sin(S.time*95)*U.shake:0;
    var sy=U.shake?Math.cos(S.time*83)*U.shake*.55:0;
    g.translate(-U.cam+sx,sy);
    U.viewW=viewW;
    if(S.board4){drawVault(g,U);}else if(S.rooftop){drawRooftop(g,U);}else{drawArena(g,U,U.cam-70,U.cam+viewW+70);
      /* v142: arena parallax far layer (0.32) + grade, matching
         Boards 1/3/4 latest look; gameplay stays exact 1.0 */
      if(!U.reduced){g.save();g.globalAlpha=.5;
        var fx=U.cam*.68;
        for(var px=Math.floor((U.cam-fx)/260)*260;px<U.cam+viewW+260;px+=260){
          g.fillStyle='rgba(55,224,255,.10)';
          g.fillRect(px+fx,26,10,ARENA.horizon-26);
          g.fillStyle='rgba(70,255,122,.06)';
          g.fillRect(px+fx+40,60,150,ARENA.horizon-60);}
        g.restore();}}
    /* v206 staged Kling sheets contain the opponent: suppress
       that enemy's own body (and the player for Agent grab). */
    U.stagedSkip=[];
    var pkf=klingFor(S,S.player,true);
    if(pkf&&pkf.staged&&root.XtrixKling&&root.XtrixKling.ready(pkf.name)){
      var tgt=null,bd=1e9;
      S.enemies.forEach(function(e){
        if(e.mode==='dead')return;
        var want=S.player.mode==='armCatch'?
            e.id===S.player.armCatchId:
          S.player.mode==='takedown'?e.mode==='broken':
          S.player.mode==='holding'||S.player.mode==='throw'?
            (e.mode==='held'||Math.abs(e.x-S.player.x)<170):
            (e.mode==='windup'||e.mode==='attack');
        if(!want)return;
        var d=Math.abs(e.x-S.player.x);
        if(d<bd){bd=d;tgt=e;}
      });
      if(tgt)U.stagedSkip.push(tgt);
      U.stagedOk=!!tgt;
    }else U.stagedOk=false;
    U.stagedPlayerOk=false;
    S.enemies.forEach(function(e){
      var ekf=klingFor(S,e,false);
      if(ekf&&ekf.stagedPlayer&&root.XtrixKling&&
         root.XtrixKling.ready(ekf.name)&&
         Math.abs(e.x-S.player.x)<190&&Math.abs(e.y-S.player.y)<70){
        U.stagedPlayerOk=true;U.stagedSkip.push(S.player);}
    });
    drawWireFu(g,U);
    S.enemies.map(function(e){return {o:e,p:false};})
      .concat([{o:S.player,p:true}])
      .concat(S.board4?S.board4.lines.map(function(l,i){
        return {o:{y:l.y+6},rack:l,ri:i};}):[])
      .sort(function(a,b){return a.o.y-b.o.y;})
      .forEach(function(f){if(f.rack)rackDraw(g,U,f.rack,f.ri);
        else drawFighter(g,U,f.o,f.p);});
    if(S.board4&&(S.board4.decoyProj||S.board4.decoyNoise)){
      var pr=S.board4.decoyProj,nz=S.board4.decoyNoise;
      g.save();
      if(pr){
        var dx=pr.x0+(pr.x1-pr.x0)*pr.t;
        var dy=pr.y-70-Math.sin(pr.t*Math.PI)*90;
        if(!drawDecoySprite(g,dx,dy+17,34,pr.t*Math.PI*4)){
          g.fillStyle='#ffd24a';g.beginPath();
          g.arc(dx,dy,7,0,7);g.fill();}
        g.strokeStyle='rgba(255,210,74,.5)';g.lineWidth=2;
        g.beginPath();g.arc(pr.x1,pr.y-6,16,0,7);g.stroke();
      }
      if(nz){
        var pulse=.5+.5*Math.sin(S.time*9);
        g.strokeStyle=nz.pull?'rgba(255,210,74,'+(.45+.45*pulse)+')':
          'rgba(255,107,96,.55)';
        g.lineWidth=3;
        [18,34,50].forEach(function(r){
          g.beginPath();g.ellipse(nz.x,nz.y-4,r+pulse*8,
            (r+pulse*8)*.32,0,0,7);g.stroke();});
        if(!drawDecoySprite(g,nz.x,nz.y+2,36)){
          g.fillStyle='#ffd24a';g.beginPath();
          g.arc(nz.x,nz.y-10,6,0,7);g.fill();}
      }
      g.restore();
    }
    U.sparks.forEach(function(s){
      g.globalAlpha=clamp(s.t/.28,0,1);g.fillStyle=s.color;
      g.fillRect(s.x-2,s.y-2,5,5);g.globalAlpha=1;
    });
    if(S.rooftop&&!U.reduced)drawRain(g,U);
    if(S.board4&&!U.reduced){
      /* Foreground parallax 1.22: sparse rack-edge pillars at the
         screen edges only, fading out before they can cover the
         Runner, enforcers, prompts or controls. Canvas only —
         never blocks taps. */
      for(var fi=0;fi<4;fi++){
        var span=viewW+480;
        var fx=((fi*980-U.cam*1.22)%span+span)%span-240;
        var edge=Math.min(fx,viewW-fx);
        if(edge>86)continue;
        var fa=.34*Math.max(0,1-edge/86);
        g.fillStyle='rgba(2,8,10,'+fa+')';
        g.fillRect(U.cam+fx-17,0,34,ARENA.h);
        g.fillStyle='rgba(55,224,255,'+(fa*.5)+')';
        g.fillRect(U.cam+fx+(fx<viewW/2?15:-17),0,2,ARENA.h);
      }
    }
    /* v158: off-screen Agent arrow - timer-out arrival can
       never be missed, even if the Runner runs the other way */
    if(S.board4&&S.board4.phase==='agent'){
      var ag=null;S.enemies.forEach(function(e){
        if(e.kind==='agent'&&e.mode!=='dead')ag=e;});
      if(ag&&(ag.x<U.cam+30||ag.x>U.cam+viewW-30)){
        var left=ag.x<U.cam+viewW/2;
        var ax=U.cam+(left?44:viewW-44);
        g.save();g.textAlign='center';
        g.fillStyle='#ff3b30';g.shadowColor='rgba(255,59,48,.9)';
        g.shadowBlur=14;
        g.font='700 34px Rajdhani,system-ui,sans-serif';
        g.fillText(left?'◀':'▶',ax,150);
        g.font='700 15px "Share Tech Mono",monospace';
        g.fillText('AGENT',ax,172);
        g.restore();
      }
    }
    if(S.bannerT>0&&S.banner){
      g.save();
      g.globalAlpha=clamp(S.bannerT/.35,0,1);
      g.textAlign='center';
      g.font='700 '+(S.arenaCombat?32:46)+
        'px Rajdhani,system-ui,sans-serif';
      g.shadowColor='rgba(70,255,122,.8)';g.shadowBlur=22;
      g.fillStyle='#d6ffe0';
      g.fillText(S.banner,U.cam+viewW/2,S.arenaCombat?92:120);
      g.restore();
    }
    /* on-screen combo counter: pops in for COMBO.min hits and
       fades as the window runs out, so a chain ending feels
       like a chain ending. */
    if(S.combo.count>=COMBO.min&&S.combo.t>0){
      g.save();
      g.globalAlpha=clamp(S.combo.t/.45,0,1);
      g.textAlign='center';
      g.font='700 34px Rajdhani,system-ui,sans-serif';
      g.shadowColor='rgba(70,255,122,.8)';g.shadowBlur=16;
      g.fillStyle='#d6ffe0';
      g.fillText(S.combo.count+' HIT',U.cam+viewW/2,168);
      g.font='700 15px "Share Tech Mono",monospace';
      g.fillStyle='rgba(157,255,190,.8)';g.shadowBlur=6;
      g.fillText('COMBO',U.cam+viewW/2,186);
      g.restore();
    }
    /* impact flash: a single brief tinted veil over the whole
       view, scaled to the blow's weight. Subtle, never blinding. */
    if(U.flash>0){
      g.globalAlpha=clamp(U.flash*.6,0,.22);
      g.fillStyle=U.flashColor;
      g.fillRect(U.cam,0,viewW,ARENA.h);
      g.globalAlpha=1;
    }
    if(U.paused){
      g.fillStyle='rgba(1,6,4,.62)';
      g.fillRect(U.cam,0,viewW,ARENA.h);
      g.fillStyle='#37e0ff';g.textAlign='center';
      g.font='700 42px Rajdhani,system-ui,sans-serif';
      g.fillText('❚❚ PAUSED',U.cam+viewW/2,240);
      g.font='15px "Share Tech Mono",monospace';
      g.fillStyle='#b9e8c8';
      g.fillText('▶ or P to keep fighting · EXIT goes back to DEV',
        U.cam+viewW/2,274);
    }
    g.restore();
  }

  api.open=open;
  api.openBoard4=function(){return open({board4:true});};
  api.openRooftop=function(opts){opts=opts||{};opts.rooftop=true;return open(opts);};
  api.close=function(){
    if(!canUse()||!live)return false;
    live.dispose();return true;
  };
  api.restart=function(){
    return !!(canUse()&&live&&live.restart());
  };
  api.state=function(){return canUse()&&live?live.S:null;};
})(typeof window!=='undefined'?window:globalThis);
