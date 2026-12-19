/* XTRIX OPERATOR // HOW TO PLAY tests: node tests/howto.test.js
   Fake DOM plays the real js/phone.js pause/resume wiring; the
   briefing copy is checked against the live rules in js/game.js. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
const html=fs.readFileSync(path.join(R,'index.html'),'utf8');
const css=fs.readFileSync(path.join(R,'css/main.css'),'utf8');
const phone=fs.readFileSync(path.join(R,'js/phone.js'),'utf8');
const game=fs.readFileSync(path.join(R,'js/game.js'),'utf8');
const eng=fs.readFileSync(path.join(R,'js/runner-engine.js'),'utf8');
const main=fs.readFileSync(path.join(R,'js/main.js'),'utf8');
const brief=(html.match(/<div id="howtoBrief"[\s\S]*?BACK TO THE FLOOR/)||[''])[0];
class El{
  constructor(id){this.id=id;this._cls=new Set();this.listeners={};this.textContent='';this.focused=false}
  get classList(){const s=this._cls;return{add:(...c)=>c.forEach(x=>s.add(x)),
    remove:(...c)=>c.forEach(x=>s.delete(x)),contains:c=>s.has(c),
    toggle:(c,on)=>{on?s.add(c):s.delete(c)}}}
  addEventListener(n,f){(this.listeners[n]=this.listeners[n]||[]).push(f)}
  fire(n,e){(this.listeners[n]||[]).forEach(f=>f(e||{target:this,preventDefault(){},stopPropagation(){}}))}
  focus(){this.focused=true}
}
function make(){
  const ids={};['phoneHud','phoneFrom','phoneBody','howtoBtn','pauseHowto','howtoBrief','howtoClose']
    .forEach(id=>ids[id]=new El(id));
  ids.howtoBtn._cls.add('howto-cue');ids.howtoBrief._cls.add('hidden');
  const docListeners={};
  const document={readyState:'complete',getElementById:id=>ids[id]||null,
    addEventListener:(n,f,c)=>{(docListeners[n]=docListeners[n]||[]).push({f,c:!!c})}};
  let fetches=0,paused=false;
  const root={document,
    JackPause:{get paused(){return paused},pause(){paused=true},resume(){paused=false}}};
  const sb={window:root,document,console,setTimeout,clearTimeout,
    gameRunning:true,fetch(){fetches++;return Promise.reject(new Error('no'))}};
  root.window=root;vm.createContext(sb);
  vm.runInContext(phone,sb);
  return {P:root.JackPhone,ids,sb,docListeners,
    paused:()=>paused,setPaused:v=>paused=v,fetches:()=>fetches};
}
/* On screen at the start, not buried on the title page */
const phaseIn=html.slice(html.indexOf('id="phaseIn"'),html.indexOf('id="phaseEnd"'));
T('Operator button inside the game screen, not hidden',
  /<button id="howtoBtn" class="howto-cue"/.test(phaseIn)&&
  phaseIn.includes('☎ OPERATOR // HOW TO PLAY')&&!phaseIn.includes('howtoBtn" class="hidden'));
T('also in the pause menu',phaseIn.includes('id="pauseHowto"'));
T('44px cue under CODE, briefing above pause/rotate, scrollable',
  /#howtoBtn\{position:absolute;top:54px[\s\S]*?min-height:44px/.test(css)&&
  /#howtoBrief\{position:absolute;inset:0;z-index:35/.test(css)&&
  css.includes('#howtoBrief,#howtoBrief *{touch-action:auto}')&&css.includes('overflow:auto'));
T('portrait, short landscape, reduced motion',
  css.includes('@media (orientation:portrait),(max-width:640px)')&&
  /max-height:520px\)\{[\s\S]*?\.howto-brief-grid/.test(css)&&
  css.includes('@media (prefers-reduced-motion:reduce){#howtoBtn.howto-cue{animation:none}}'));
/* Opens, pauses, closes, resumes — with a live phone message held */
let g=make();
g.P.send('diveStart',{runner:'runnerM',trace:0});
T('live Operator line still works',!!g.P.current());
g.ids.howtoBtn.fire('click');
T('tap opens briefing and pauses play',g.P.howtoOpen()&&g.paused()&&
  !g.ids.howtoBrief._cls.has('hidden')&&g.ids.howtoClose.focused);
T('cue pulse stops once seen, button stays',!g.ids.howtoBtn._cls.has('howto-cue'));
T('no API call to read it',g.fetches()===0&&!/fetch\(|XMLHttpRequest|xtrixOperator/.test(phone));
let stopped=0;
g.docListeners.keydown.filter(x=>x.c).forEach(x=>x.f({key:'r',code:'KeyR',target:{},
  preventDefault(){},stopPropagation(){stopped++}}));
T('R under the briefing cannot restart behind it',stopped===1&&g.P.howtoOpen()&&g.paused());
g.docListeners.keydown.filter(x=>x.c).forEach(x=>x.f({key:'Escape',code:'Escape',target:{},
  preventDefault(){},stopPropagation(){}}));
T('Esc closes and resumes exactly',!g.P.howtoOpen()&&!g.paused()&&
  g.ids.howtoBrief._cls.has('hidden')&&!!g.P.current());
/* From the pause menu it returns to the pause menu */
g.setPaused(true);g.ids.pauseHowto.fire('click');
T('opens from pause',g.P.howtoOpen()&&g.paused());
g.ids.howtoClose.fire('click');
T('close from pause stays paused',!g.P.howtoOpen()&&g.paused());
g.sb.gameRunning=false;g.setPaused(false);
T('never opens when no game is running',g.P.openHowto()===false&&!g.P.howtoOpen());
/* Copy matches the code that is actually live */
T('THROW basic then trap, 2 a floor, facing',
  brief.includes('THROW → THROW+')&&brief.includes('Level 1: trace scrambler')&&brief.includes('Trace −18')&&
  brief.includes('Complete Board 1 and choose one capability in the Chair')&&brief.includes('POINT-BLANK')&&brief.includes('The other waits after Board 3')&&brief.includes('2 a floor, thrown the way you face')&&
  game.includes('function throwUpgraded()')&&!game.includes('LV.id<2')&&
  eng.includes('decoysPerFloor:2')&&eng.includes('throwDist:300')&&game.includes('E.throwDecoy'));
T('trap is the full 4.5s, no touch in there',
  brief.includes('feedback loop 4.5s')&&brief.includes('cannot touch you in there')&&eng.includes('trapTime:4.5'));
T('no locked THROW copy anywhere',!/THROW LOCKED|throwLocked|FLOOR 1 · LOCKED|unlocks at level 2/.test(game+phone+html));
T('capture as coded, no dead decoy penalty claimed',
  brief.includes('Trace 85, +30s')&&brief.includes('Floor 14 resets')&&
  !/decoy gone|dive is over/.test(brief)&&eng.includes('caughtClock:30')&&eng.includes('caughtTrace:85')&&!game.includes('carryThrows')&&brief.includes('floor grates can hide you'));
T('escape vs ringing phone',brief.includes('Trace capped at 60')&&
  brief.includes('ringing lobby phone is the only real exit')&&
  brief.includes('glitching or transformed')&&game.includes('trace=Math.min(trace,60)'));
T('hide, code, trace, hold, objective numbers',
  brief.includes('4s+, Trace −35')&&brief.includes('Trace +1.5/s')&&
  brief.includes('never marked')&&brief.includes('hold SEARCH / HACK')&&
  brief.includes('hack 3 terminals')&&brief.includes('At 100% you are FOUND')&&
  eng.includes('hideBypassMin:4.0')&&eng.includes('traceCode:1.5'));
T('no host or item locations leaked',!/objIdx|pickHost|roomName|spots\[/.test(phone+brief));
T('title tutorial no longer contradicts it',
  !html.includes('the dive is over')&&html.includes('choose one capability'));
/* Comic skip and every level start still land in startGame */
T('comic flow untouched',main.includes('XtrixComic.play(function(){')&&
  main.includes("lvlNow===1&&!devNow")&&!main.includes('howto'));
T('level select starts still generic',game.includes("JackLevels.current())||1")&&
  game.includes('resetGame(startId);gameRunning=true'));
T('game loop pause gate is the one used',
  game.includes('window.JackPause&&JackPause.paused')&&phone.includes('window.JackPause.pause()'));
console.log('howto '+pass+'/'+(pass+fail.length)+(fail.length?' FAIL: '+fail.join('; '):''));
process.exit(fail.length?1:0);
