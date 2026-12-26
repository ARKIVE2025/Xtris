/* v395 real phone ringing — behavior (fake AudioContext/DOM) +
   wiring assertions. Run: node tests/v395-phone-ring.test.js */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');

/* ---- fake audio graph ---- */
let oscCount=0,started=0,stopped=0;
function param(v){return{value:v||0,setValueAtTime(){},exponentialRampToValueAtTime(){}};}
function node(extra){return Object.assign({connect(){},disconnect(){},
  start(){started++;},stop(){stopped++;}},extra||{});}
class FakeCtx{
  constructor(){this.currentTime=0;this.sampleRate=8000;this.state='running';
    this.destination=node();}
  resume(){this.state='running';}
  createGain(){return node({gain:param(1)});}
  createOscillator(){oscCount++;return node({type:'sine',frequency:param(440),detune:param(0)});}
  createBiquadFilter(){return node({type:'lowpass',frequency:param(1000),Q:param(1)});}
  createDynamicsCompressor(){return node({threshold:param(0),knee:param(0),
    ratio:param(1),attack:param(0),release:param(0)});}
  createConvolver(){return node({buffer:null});}
  createBuffer(ch,len){return{getChannelData:()=>new Float32Array(len)};}
  createBufferSource(){return node({buffer:null,loop:false,playbackRate:param(1)});}
  createDelay(){return node({delayTime:param(0)});}
  createStereoPanner(){return node({pan:param(0)});}
  decodeAudioData(){return Promise.reject(new Error('no'));}
}
const store={};
const listeners={};
const sandbox={
  console,setTimeout,clearTimeout,setInterval,clearInterval,
  localStorage:{getItem:k=>k in store?store[k]:null,
    setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},
  navigator:{},
  MutationObserver:class{observe(){}},
  CustomEvent:class{constructor(t){this.type=t;}},
  document:{hidden:false,readyState:'complete',body:null,
    createElement:()=>({style:{},classList:{add(){},toggle(){},contains:()=>true},
      setAttribute(){},addEventListener(){},querySelector:()=>null,appendChild(){}}),
    head:{appendChild(){}},
    getElementById:()=>null,
    addEventListener:(t,f)=>{(listeners[t]=listeners[t]||[]).push(f);}},
};
sandbox.window=sandbox;sandbox.self=sandbox;
sandbox.AudioContext=FakeCtx;
sandbox.window.addEventListener=()=>{};
sandbox.window.dispatchEvent=()=>{};
vm.createContext(sandbox);
vm.runInContext(read('js/settings-sfx.js'),sandbox);

const R=sandbox.XtrixPhoneRing;
assert(R,'XtrixPhoneRing exposed');
assert.strictEqual(R.enabled(),true,'ring on by default');
R.start('board7');
let st=R._state();
assert.strictEqual(st.playing,true,'ring loop playing');
assert.strictEqual(st.sources.join(','),'board7');
assert(oscCount>=12,'dual-bell partials + clappers scheduled, got '+oscCount);
assert(started>=12,'oscillators started');
R.start('board1'); /* overlap shares one ring */
assert.strictEqual(R._state().sources.length,2);
R.stop('board7');
assert.strictEqual(R._state().playing,true,'still ringing for board1');
R.stop('board1');
assert.strictEqual(R._state().playing,false,'stops when last phone answered/left');
/* mute setting */
R.setEnabled(false);
assert.strictEqual(R.enabled(),false);
R.start('board3');
assert.strictEqual(R._state().playing,false,'PHONE RING off = silent');
R.setEnabled(true);
assert.strictEqual(R._state().playing,true,'unmute resumes a ringing phone');
/* hidden tab pauses, visible resumes */
sandbox.document.hidden=true;
(listeners.visibilitychange||[]).forEach(f=>f());
assert.strictEqual(R._state().playing,false,'hidden tab = no ring');
sandbox.document.hidden=false;
(listeners.visibilitychange||[]).forEach(f=>f());
assert.strictEqual(R._state().playing,true,'visible again = ring resumes');
R.stopAll();
assert.strictEqual(R._state().playing,false);
/* SOUND FX off mutes too */
sandbox.XtrixSfx.setSfx(false);R.start('board5');
assert.strictEqual(R._state().playing,false,'SOUND FX off = silent');
sandbox.XtrixSfx.setSfx(true);
assert.strictEqual(R._state().playing,true,'SOUND FX on resumes');
R.stopAll();

/* ---- wiring ---- */
const sfx=read('js/settings-sfx.js');
assert(/1\.7s ring, 1\.3s silence/.test(sfx),'real ring cadence');
assert(/frequency\.value=20/.test(sfx),'20Hz clapper');
assert(/PHONE RING <input/.test(sfx),'Settings PHONE RING toggle');
assert(/get\('phoneRing',true\)/.test(sfx),'persisted setting');
const b7=read('js/board7.js');
assert(/syncRingAudio/.test(b7)&&/start\('board7'\)/.test(b7),'Board 7 rings');
assert(!/ringBeep/.test(b7),'old beep gone');
assert(/SOUND \(phone ring\)/.test(b7),'Board 7 toggle relabeled');
assert(/start\('board1'\)/.test(read('js/game.js')),'Board 1 rings');
assert(/start\('board3'\)/.test(read('js/board3.js')),'Board 3 rings');
const df=read('js/dev-fight.js');
assert(/start\('board4'\)/.test(df)&&/start\('board5'\)/.test(df),'Boards 4+5 ring');
assert(/v395/.test(read('js/version.js')),'version v395');
const idx=read('index.html');
['game','board3','board7','settings-sfx'].forEach(n=>
  assert(idx.includes('js/'+n+'.js?v=395'),n+' query v395'));
assert(read('js/main.js').includes("dev-fight.js?v=395"),'dev-fight query v395');
console.log('v395 phone-ring PASS (oscillators scheduled: '+oscCount+')');
