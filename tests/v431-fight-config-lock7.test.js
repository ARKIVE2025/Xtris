"use strict";
/* v431 — LOCK #7 fighting button configuration (D.L. Dec 27).
   One shared fighting system on all fighting boards from
   Board 4: diamond TAP/KICK/GRAB/BLOCK, HACK (and JUMP /
   BURST / USE) contextual in the bottom slot, BLOCK low with
   the diamond, combo pill out of the fight area, same BUTTON
   MAP remap + gamepad everywhere. */
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const R=function(p){return fs.readFileSync(__dirname+'/../'+p,'utf8');};
const dfSrc=R('js/dev-fight.js'),fcSrc=R('js/fight-controls.js'),
  b6Src=R('js/board6.js'),bmSrc=R('js/button-map.js'),
  lock=R('docs/LOCK_LIST.md');

/* ---------- the remap contract (js/button-map.js) ---------- */
let saved={},store={};
const sb1={console,localStorage:{getItem:k=>store[k]||null,
  setItem:(k,v)=>{store[k]=v;}},
  JackSave:{getSetting:k=>saved[k]||null,
    setSetting:(k,v)=>{saved[k]=v;}}};
sb1.window=sb1;vm.createContext(sb1);vm.runInContext(bmSrc,sb1);
const F=sb1.XtrixFightButtonMap;
assert.strictEqual(JSON.stringify(F.ACTIONS),
  JSON.stringify(['kick','punch','grab','block']),
  'fighting remap actions are kick/punch/grab/block — no context action');
assert.strictEqual(F.LABELS.punch,'TAP','punch action reads TAP');
assert.strictEqual(F.LABELS.block,'BLOCK','block label');
assert.strictEqual(JSON.stringify(F.DEFAULTS),
  JSON.stringify({top:'kick',left:'punch',right:'grab',bottom:'block'}),
  'defaults: KICK top, TAP left, GRAB right, BLOCK bottom');
const legacy=F.norm({top:'kick',left:'punch',right:'grab',bottom:'context'});
assert.strictEqual(legacy.bottom,'block',
  'a saved v314-era map migrates: context drops out, BLOCK takes the bottom');
assert.strictEqual(new Set(Object.values(legacy)).size,4,
  'migrated map is a clean permutation');
for(const name of Object.keys(F.PRESETS))
  assert.strictEqual(new Set(Object.values(F.PRESETS[name])).size,4,
    'preset '+name+' is a clean permutation of the Lock #7 actions');
const swapped=F.swap(F.DEFAULTS,'block','top');
assert.strictEqual(swapped.top,'block','BLOCK remaps to the top');
assert.strictEqual(swapped.bottom,'kick',
  'the swap moves KICK to the bottom — no action is lost');

/* ---------- dev-fight (Boards 4/5/arena) ---------- */
assert(/df-punch','TAP'/.test(dfSrc),'Board 4/5 punch button reads TAP');
assert(/\[blockBtn,'block','bottom'\]/.test(dfSrc),
  'BLOCK is built into the diamond bottom slot');
assert(!/\['context','bottom'\]|'context','bottom'/.test(dfSrc),
  'no context action is built into the diamond');
assert(/ctxOverlay=rooftop\?jumpBtn:contextBtn/.test(dfSrc)&&
  /df-context-overlay/.test(dfSrc),
  'HACK/JUMP/BURST are an overlay in the bottom cell');
assert(/contextBtn\.style\.display=near\?'':'none'/.test(dfSrc),
  'Board 4: HACK appears only when a terminal is in range');
assert(/jumpBtn\.style\.display=trav\?'':'none'/.test(dfSrc),
  'Board 5: JUMP owns the bottom slot in traversal, BLOCK in a fight wave');
assert(/board4\?\[scrambleBtn\]/.test(dfSrc),
  'SCRAMBLE keeps its Board 4 shoulder pill');
assert(!/\[blockBtn,scrambleBtn\]|\[blockBtn,wireBtn\]|rooftop\?\[blockBtn\]/.test(dfSrc),
  'BLOCK is on no shoulder row anymore');
assert(/\.df-combo\{position:absolute;top:56px;left:50%;/.test(dfSrc),
  'combo pill is pinned top-center, out of the fight area');

/* ---------- the shared module (Board 6) ---------- */
assert(/diamondBtn\('TAP','punch','left'/.test(fcSrc),
  'shared module: TAP left');
assert(/setAttribute\('data-fight-diamond','block'\)/.test(fcSrc)&&
  /blockBtn\.style\.gridArea='bottom'/.test(fcSrc),
  'shared module: BLOCK is the remappable bottom diamond button');
assert((fcSrc.match(/data-fight-diamond/g)||[]).length===2,
  'only the four diamond actions carry the remap attribute (builder + BLOCK); the context overlay does not');
assert(/df-context-overlay/.test(fcSrc)&&
  /context\.style\.display='none'/.test(fcSrc),
  'shared module: context overlay starts hidden');
assert(!/df-shoulders/.test(fcSrc),
  'shared module has no shoulder row — BLOCK is not a shoulder anymore');
assert(/useBtn\.style\.display=near\|\|S\.hack\?'':'none'/.test(b6Src),
  'Board 6: USE appears only while a station/door is in range (or channeling)');

/* shared module behavior: build a real surface on a fake DOM */
function mkEl(){const e={children:[],style:{},attrs:{},textContent:'',
  classList:{add(){},remove(){},toggle(){}},
  setAttribute(k,v){e.attrs[k]=v;},getAttribute(k){return e.attrs[k];},
  appendChild(c){e.children.push(c);return c;},
  addEventListener(){}};return e;}
let appliedTo=null;
const sb2={console,document:{createElement:mkEl},
  XtrixFightButtonMap:{apply:function(acts){appliedTo=acts;}}};
sb2.window=sb2;vm.createContext(sb2);vm.runInContext(fcSrc,sb2);
const wrap=mkEl();
const fc=sb2.XtrixFightControls.build(wrap,{
  onKick(){},onPunch(){},onGrab(){},onContext(){},onBlock(){},
  contextLabel:'USE'});
assert.strictEqual(fc.buttons.punch.textContent,'TAP','surface punch reads TAP');
assert.strictEqual(fc.buttons.block.style.gridArea,'bottom','BLOCK sits at the bottom of the diamond');
assert.strictEqual(fc.buttons.block.attrs['data-fight-diamond'],'block','BLOCK is remappable');
assert.strictEqual(fc.buttons.context.style.display,'none','context overlay hidden until needed');
assert.strictEqual(fc.buttons.context.attrs['data-fight-diamond'],undefined,
  'context overlay is NOT a remap action');
assert.strictEqual(fc.buttons.context.style.gridArea,'bottom',
  'context overlay shares the bottom cell with BLOCK');
assert(appliedTo,'the shared remap apply() ran on the surface');

/* ---------- the lock itself ---------- */
assert(/Lock #7/.test(lock)&&/Fighting button configuration/.test(lock),
  'docs/LOCK_LIST.md records Lock #7');
assert(R('js/version.js').includes("'v431'"),'version v431');
console.log('v431 fight config + Lock #7 PASS');
