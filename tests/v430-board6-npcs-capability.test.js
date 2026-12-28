/* v430 — Board 6: NPC workers (Part B), capability-gated
   fighting (Part C + D.L. rule "Fighting depends on user's
   capability choices"), shared fighting controls (D.L.
   correction: same system as Boards 4/5, no new controls). */
const assert=require('assert');
const fs=require('fs');
const L=require('../js/board6.js');
const src=fs.readFileSync(__dirname+'/../js/board6.js','utf8');
const fcSrc=fs.readFileSync(__dirname+'/../js/fight-controls.js','utf8');
const dfSrc=fs.readFileSync(__dirname+'/../js/dev-fight.js','utf8');
const gpSrc=fs.readFileSync(__dirname+'/../js/gamepad.js','utf8');
const npcSrc=fs.readFileSync(__dirname+'/../js/npc-sprites.js','utf8');
const idx=fs.readFileSync(__dirname+'/../index.html','utf8');

/* ---------- Part B: NPC workers ---------- */
let S=L.newState('runnerM');
assert.strictEqual(S.npcs.length,5,'five NPC workers in the room');
assert.strictEqual(new Set(S.npcs.map(n=>n.key)).size,5,'no clone cast — every NPC a different person');
S.npcs.forEach(n=>assert(npcSrc.includes('"'+n.key+'"'),
  'NPC key '+n.key+' is an existing XtrixNpcSprites cast member (Lock #5)'));
assert(S.npcs.every(n=>n.hp===undefined&&n.down===undefined),
  'NPCs carry no hp/down — they are not fighters');
assert(S.foes.every(f=>f.kind==='enforcer'),'NPCs are not in the foe list');
/* work cycle: an NPC eventually strolls to another spot, on the floor */
let n0=S.npcs[0],spot0=n0.spot,moved=false;
for(let i=0;i<3000&&!moved;i++){L.stepNpcs(S,0.1);
  if(n0.spot!==spot0||n0.state==='walk')moved=true;}
assert(moved,'NPC leaves its spot to walk to the next (work cycle)');
for(let i=0;i<600;i++)L.stepNpcs(S,0.1);
assert(S.npcs.every(n=>L.inFloor(n.x,n.y)),'NPCs stay on the pictured floor');
/* yield: the Runner standing on an NPC moves it aside */
S=L.newState('runnerM');n0=S.npcs[0];
S.player.x=n0.x;S.player.y=n0.y;
const d0=Math.hypot(S.player.x-n0.x,S.player.y-n0.y);
for(let i=0;i<10;i++)L.stepNpcs(S,0.1);
assert(Math.hypot(S.player.x-n0.x,S.player.y-n0.y)>d0+0.1,
  'NPC steps out of the Runner\'s way');
/* scatter: a foe windup beside an NPC sends it fleeing */
S=L.newState('runnerM');n0=S.npcs[1];
let foe=S.foes[0];foe.x=n0.x+1;foe.y=n0.y;foe.state='windup';
for(let i=0;i<20&&n0.state!=='flee'&&n0.state!=='shelter';i++)L.stepNpcs(S,0.1);
assert(n0.state==='flee'||n0.state==='shelter','NPC flees a fight breaking out beside it');
for(let i=0;i<200;i++)L.stepNpcs(S,0.1);
assert(n0.state==='shelter','NPC reaches its own scatter point and shelters');
foe.state='idle';foe.x=15;foe.y=3;
for(let i=0;i<1200&&n0.state!=='work';i++)L.stepNpcs(S,0.1);
assert(n0.state==='work','NPC returns to work once the room is calm');
/* Agent in the room scatters everyone */
S=L.newState('runnerM');L.spawnAgent(S);
for(let i=0;i<30;i++)L.stepNpcs(S,0.1);
assert(S.npcs.every(n=>n.state==='flee'||n.state==='shelter'),
  'every NPC scatters when the Agent enters');
/* never a target: a swing through an NPC hits nothing */
S=L.newState('runnerM');
S.foes.forEach(f=>{f.x=1;f.y=2;});
n0=S.npcs[0];S.player.x=n0.x-0.8;S.player.y=n0.y;
S.player.face=1;S.player.faceY=0;
assert.strictEqual(L.targetInFront(S,1.55),null,
  'targetInFront ignores NPCs entirely');
L.playerTap(S,{x:1,y:0});
assert(S.npcs.every(n=>n.hp===undefined&&n.state!=='flee'),
  'a punch through an NPC does it no harm and starts no fight with it');

/* ---------- Part C: capability gating ---------- */
const ARTS_ON={on:true,owned:true,selected:true,known:true};
const ARTS_NOT_SELECTED={on:false,owned:true,selected:false,known:true};
const ARTS_NOT_LEARNED={on:false,owned:false,selected:false,known:true};
/* Arts on: structure rises, BROKEN foe can be taken down */
S=L.newState('runnerM',{arts:ARTS_ON});foe=S.foes[0];
S.player.x=foe.x-1;S.player.y=foe.y;S.player.face=1;S.player.faceY=0;
L.playerTap(S,{x:1,y:0});
assert(foe.structure>0,'Arts on: hits build structure');
foe.structure=80;S.player.attackT=0;
assert.strictEqual(L.playerGrab(S,{x:1,y:0}),'takedown','Arts on: GRAB on a BROKEN foe is a takedown');
assert(foe.down,'takedown drops the foe');
/* Arts on: BLOCK parry-catches into a counter window */
S=L.newState('runnerM',{arts:ARTS_ON});foe=S.foes[0];
foe.x=S.player.x+1.2;foe.y=S.player.y;foe.state='idle';foe.cool=0;foe.windup=0.01;
S.player.blocking=true;
L.stepFoes(S,0.05);
assert(S.player.catchT>0,'Arts on: blocked strike opens the parry/counter window');
assert.strictEqual(S.player.hp,100,'Arts on: blocked strike deals no damage');
/* Arts owned but NOT selected: base moves only */
S=L.newState('runnerF',{arts:ARTS_NOT_SELECTED});foe=S.foes[0];
assert(/NOT SELECTED/.test(S.message)&&/Chair/.test(S.message),
  'opening message says plainly why Arts moves are off');
assert(/BASE MOVES/.test(L.comboPrompt(S)),'prompt pill names the base-moves state');
S.player.x=foe.x-1;S.player.y=foe.y;S.player.face=1;S.player.faceY=0;
const hp0=foe.hp;
L.playerTap(S,{x:1,y:0});
assert(foe.hp<hp0,'base TAP still deals HP damage');
assert.strictEqual(foe.structure,0,'no Arts: structure never rises');
foe.structure=80;S.player.attackT=0;
assert.strictEqual(L.playerGrab(S,{x:1,y:0}),'grab','no Arts: GRAB stays a plain grab, never a takedown');
assert(!foe.down,'plain grab does not drop a foe');
assert(/PLAIN GRAB/.test(S.message)&&/NOT SELECTED/.test(S.message),
  'the grab explains itself in the phone');
/* Arts off: BLOCK is plain — hit stopped, no catch window */
S=L.newState('runnerM',{arts:ARTS_NOT_SELECTED});foe=S.foes[0];
foe.x=S.player.x+1.2;foe.y=S.player.y;foe.state='idle';foe.cool=0;foe.windup=0.01;
S.player.blocking=true;
L.stepFoes(S,0.05);
assert.strictEqual(S.player.hp,100,'plain BLOCK stops the hit');
assert.strictEqual(S.player.catchT,0,'plain BLOCK opens no parry window');
assert(/BLOCKED/.test(S.message),'blocked hit says why no counter followed');
/* Arts not learned: the other plain reason */
S=L.newState('runnerM',{arts:ARTS_NOT_LEARNED});
assert(/NOT LEARNED/.test(S.message)&&/Chair/.test(S.message),
  'not-learned reason is stated, not silent');
assert(/NOT LEARNED/.test(L.artsReason(S)));
/* enforcers stay beatable on HP alone, no Arts anywhere */
S=L.newState('runnerM',{arts:ARTS_NOT_SELECTED});foe=S.foes[0];
S.player.x=foe.x-1;S.player.y=foe.y;S.player.face=1;S.player.faceY=0;
for(let i=0;i<30&&!foe.down;i++){S.player.attackT=0;S.player.comboT=0;
  foe.x=S.player.x+1;foe.y=S.player.y; /* player closes the knockback gap */
  L.playerTap(S,{x:1,y:0});}
assert(foe.down,'base moves alone can drop an enforcer (HP route)');
/* the whole board completes with NO fight capability at all:
   stealth/avoid only — stations never gated by a foe */
S=L.newState('runnerM',{arts:ARTS_NOT_LEARNED});
S.foes.forEach(f=>{f.x=1;f.y=2;});
for(const st of L.STATIONS){
  S.player.x=st.x;S.player.y=st.y;S.trace=10;
  let r=L.startHack(S,st.id);
  assert.strictEqual(r,'start','hack starts at '+st.id);
  let guard=0;
  while(r==='start'||r==='working'){r=L.stepHack(S,0.25,{});assert(++guard<40,'hack finishes');}
}
assert(S.complete&&S.power===0,'cut-the-grid completes end to end with no Arts and no fighting');
assert.strictEqual(S.npcs.length,5,'NPCs present throughout, sequence unbroken');

/* ---------- player animation states (existing sheets) ---------- */
S=L.newState('runnerM');S.player.attackKind='tap1';S.player.attackT=0.29;
const fi0=L.animState(S).index;
S.player.attackT=0.03;const fi1=L.animState(S).index;
assert(L.animState(S).kind==='fight'&&fi1>fi0,'fight frames advance across the strike');
S.player.attackT=0;S.player.moving=true;S.player.walk=0;
const wi0=L.animState(S).index;S.player.walk=Math.PI;
assert(L.animState(S).index!==wi0,'walk cycle frames advance');
S.player.moving=false;S.player.blocking=true;
assert.strictEqual(L.animState(S).kind,'block','block pose state exists');

/* ---------- shared fighting controls (D.L. correction) ---------- */
assert(!/getGamepads/.test(src),'Board 6 has NO private gamepad polling (XtrixGamepad routes the pad)');
assert(!/pollPad/.test(src),'Board 6 pollPad fork is gone');
assert(!/el\('div','df-diamond'\)/.test(src),'Board 6 does not build its own diamond');
assert(!/mkBtn/.test(src),'Board 6 button-builder fork is gone');
assert(/XtrixFightControls\.build\(wrap/.test(src),'Board 6 builds its surface from the shared module');
assert(/XtrixFightControls\.attachJoystick/.test(src),'Board 6 uses the shared joystick');
assert(/XtrixFightButtonMap\.apply/.test(fcSrc),'shared module calls the fighting remap — the same call Board 4 makes');
assert(/XtrixFightButtonMap\.apply/.test(dfSrc),'dev-fight (Boards 4/5) calls the same remap module');
assert(/'board6'/.test(gpSrc)&&/KeyJ/.test(gpSrc)&&/KeyK/.test(gpSrc)&&/KeyL/.test(gpSrc),
  'XtrixGamepad routes Board 6 pad actions to the fight keys, same as Boards 4/5');
assert(/data-fight-diamond/.test(fcSrc),'shared diamond carries the data-fight-diamond remap contract');
assert(/'TAKEDOWN':'GRAB'/.test(src),'GRAB reads TAKEDOWN over a BROKEN foe, fight-board parity');
/* v431 supersession (D.L.-directed Lock #7 config): the
   index pins and the version moved to v431 in the same change
   that reshaped the shared diamond — see
   tests/v431-fight-config-lock7.test.js */
assert(idx.includes('js/fight-controls.js'),'index loads the shared controls before Board 6');
assert(idx.includes('js/board6.js'),'index pins board6');
console.log('v430 board6 npcs + capability + shared controls PASS');
