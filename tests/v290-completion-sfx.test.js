const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..');
let pass=0,fail=0;const t=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n))};
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
/* runtime: mock WebAudio + DOM, load real settings-sfx.js */
const oscs=[],noises=[],buzzes=[],observers={};
function param(v){return {value:v||0,setValueAtTime(x){this.value=x},exponentialRampToValueAtTime(x){this.value=x}}}
function node(extra){return Object.assign({connect(){},start(){},stop(){}},extra||{})}
class AC{
  constructor(){this.currentTime=10;this.sampleRate=8000;this.state='running';this.destination={};}
  resume(){}
  createDynamicsCompressor(){return node({threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()});}
  createGain(){return node({gain:param(1)});}
  createConvolver(){return node({buffer:null});}
  createBuffer(ch,len){return {getChannelData:()=>new Float32Array(len)};}
  createDelay(){return node({delayTime:param()});}
  createBiquadFilter(){return node({type:'',frequency:param(),Q:param()});}
  createStereoPanner(){return node({pan:param()});}
  createOscillator(){const o=node({type:'',frequency:param(),detune:param()});
    const start=o.start;o.start=when=>{oscs.push({type:o.type,freq:o.frequency.value,when});};return o;}
  createBufferSource(){const s=node({buffer:null,loop:false,playbackRate:param(1)});
    s.start=when=>{noises.push({when});};return s;}
}
function el(){return {style:{},classList:{contains:()=>true,add(){},toggle:()=>true},
  setAttribute(){},addEventListener(){},appendChild(){},contains:()=>false,
  querySelector:()=>({checked:false,addEventListener(){}}),textContent:'',innerHTML:''};}
const gameMsg=el();gameMsg.textContent='';
const document={readyState:'complete',head:el(),body:el(),documentElement:el(),
  createElement:()=>el(),addEventListener(){},
  getElementById:id=>id==='gameMsg'?gameMsg:el()};
class MO{constructor(cb){this.cb=cb;}observe(target){observers[target===gameMsg?'gameMsg':'other']=this;}}
const ctx={console,document,MutationObserver:MO,AudioContext:AC,
  navigator:{vibrate:p=>buzzes.push(p)},
  localStorage:{getItem:()=>null,setItem(){}},
  CustomEvent:function(){},setTimeout,clearTimeout};
ctx.window=ctx;ctx.globalThis=ctx;
vm.createContext(ctx);
vm.runInContext(read('js/settings-sfx.js'),ctx);
t('XtrixSfx exposed',!!ctx.XtrixSfx);
function signature(name){oscs.length=0;noises.length=0;buzzes.length=0;
  ctx.XtrixSfx.play(name);
  return {osc:oscs.map(o=>o.type+':'+Math.round(o.freq)).join(','),
    noise:noises.length,buzz:JSON.stringify(buzzes)};}
const hack=signature('hackDone'),found=signature('searchDone'),empty=signature('searchEmpty');
t('hackDone schedules digital burst+chord',hack.noise>=6&&hack.osc.includes('1568'));
t('searchDone warm pickup, no burst',found.noise===2&&found.osc.includes('988')&&!found.osc.includes('1568'));
t('searchEmpty descending thock',empty.osc.includes('392')&&empty.osc.includes('294'));
t('all three distinct',new Set([hack.osc,found.osc,empty.osc]).size===3);
t('distinct buzz cues',hack.buzz!==found.buzz&&found.buzz!==empty.buzz);
t('hack alias = hackDone',signature('hack').osc===hack.osc);
/* observer must not double-play direct completion cues */
oscs.length=0;noises.length=0;gameMsg.textContent='HACKED ✓';observers.gameMsg.cb();
t('observer no double hack',oscs.length===0&&noises.length===0);
gameMsg.textContent='EMPTY';observers.gameMsg.cb();
t('observer no double empty',oscs.length===0&&noises.length===0);
gameMsg.textContent='KEYCARD ✓ → ELEVATOR ▶';observers.gameMsg.cb();
t('observer no double search found',oscs.length===0&&noises.length===0);
/* wiring at real completion sites */
const game=read('js/game.js'),b3=read('js/board3.js'),df=read('js/dev-fight.js');
t('board1 search found cue',game.includes("play('searchDone')"));
t('board1 search empty cue',game.includes("play('searchEmpty')"));
t('board1 hack cue every variant',/term\.hacked=true;hacks\+\+;totalHacks\+\+;if\(window\.XtrixSfx\)XtrixSfx\.play\('hackDone'\)/.test(game));
t('board3 hack cue',b3.includes("XtrixSfx.play('hackDone')")&&!b3.includes("run.hackDoneT=run.t+1.6;\n        if(root.XtrixSfx)XtrixSfx.play('success')"));
t('board4 line hack cue',df.includes("hack:'hackDone'"));
const idx=read('index.html'),sw=read('sw.js'),main=read('js/main.js');
t('markers v290',idx.includes('VERSION v290')&&idx.includes('>v290<')&&
  idx.includes('settings-sfx.js?v=290')&&idx.includes('js/game.js?v=290')&&
  idx.includes('js/board3.js?v=290')&&main.includes('js/dev-fight.js?v=290')&&
  sw.includes('jack-in-v290'));
t('no v287 icon mix',!idx.includes('v287')&&!sw.includes('v287'));
console.log(`v290-completion-sfx ${pass}/${pass+fail}`);
process.exit(fail?1:0);
