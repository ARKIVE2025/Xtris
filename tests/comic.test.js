/* XTRIX comic intro tests: node tests/comic.test.js */
"use strict";
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..')+'/';
let pass=0;const fail=[];
function ctx2d(){return new Proxy({},{get:(t,k)=>k in t?t[k]:
  (String(k).startsWith('create')?()=>({addColorStop(){}}):()=>{}),
  set:(t,k,v)=>{t[k]=v;return true}})}
class El{constructor(id){this.id=id||'';this.style={};this.children=[];this._cls=new Set();
  this.listeners={};this.textContent='';this.innerHTML='';this.value='';this.parentElement=this;
  this.classList={add:(...c)=>c.forEach(x=>this._cls.add(x)),
   remove:(...c)=>c.forEach(x=>this._cls.delete(x)),contains:c=>this._cls.has(c),
   toggle:(c,f)=>{f===undefined?(this._cls.has(c)?this._cls.delete(c):this._cls.add(c)):
     (f?this._cls.add(c):this._cls.delete(c))}};}
 get className(){return [...this._cls].join(' ')}
 set className(v){this._cls=new Set(String(v).split(/\s+/).filter(Boolean))}
 addEventListener(e,f){(this.listeners[e]=this.listeners[e]||[]).push(f)}
 appendChild(c){this.children.push(c);c.parentNode=this;return c}
 insertBefore(c){this.children.push(c);return c}
 setAttribute(k,v){this[k]=v} getAttribute(k){return this[k]}
 getContext(){return ctx2d()} getBoundingClientRect(){return {width:900,height:380}}
 setPointerCapture(){} querySelector(s){return this._q=this._q||{},this._q[s]||(this._q[s]=new El(s))} querySelectorAll(){return []}}

function makeSandbox(opts){
  opts=opts||{};
  const els={},store={},timers=[];
  const sandbox={console,Math,JSON,Date,Promise,Event:class{constructor(t){this.type=t}},
    performance:{now:()=>0},
    setTimeout:(fn,ms)=>{timers.push({fn,ms:ms||0});return timers.length},
    clearTimeout(){},setInterval:()=>0,clearInterval(){},
    requestAnimationFrame:()=>0,cancelAnimationFrame(){},navigator:{},screen:{},
    localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v)},
    XTRIX_FIREBASE_CONFIG:{projectId:'test'},
    XTRIX_FREED_ENDPOINT:'https://example.invalid/xtrixFreed',
    fetch:opts.fetch||(()=>Promise.reject(new Error('offline'))),
    document:{readyState:'complete',hidden:false,body:new El('body'),head:new El('head'),
      documentElement:new El('html'),
      getElementById:id=>els[id]||(els[id]=new El(id)),
      createElement:()=>new El(),
      querySelector:sel=>els['q:'+sel]||(els['q:'+sel]=new El(sel)),
      querySelectorAll:()=>[],addEventListener(){}}};
  sandbox.Image=class{constructor(){this.style={}}};sandbox.innerWidth=900;sandbox.innerHeight=400;sandbox.window=sandbox;sandbox.window.addEventListener=()=>{};
  sandbox.window.devicePixelRatio=1;
  sandbox.window.getComputedStyle=()=>({display:'none'});
  sandbox.__els=els;sandbox.__timers=timers;
  sandbox.__runTimers=max=>{const due=timers.filter(t=>t.ms<=max);
    due.forEach(t=>{timers.splice(timers.indexOf(t),1);t.fn();});};
  if(opts.firebase)sandbox.firebase=opts.firebase;
  vm.createContext(sandbox);
  const files=['js/save.js','js/freed.js','js/characters.js','js/phone.js',
    'levels/level1.js','levels/level2.js','levels/level3.js','levels/level4.js',
    'js/overlay.js','js/runner-engine.js','js/game.js','js/controls.js','js/pause.js',
    'js/levelselect.js','js/comic-art.js','js/comic.js','js/main.js'];
  sandbox.__code=files.map(f=>fs.readFileSync(R+f,'utf8')).join('\n;\n');
  return sandbox;
}

function collect(r){pass+=r.pass;fail.push(...r.fail)}
async function run(code){
  const s=makeSandbox();
  const full=s.__code+`\nlet __pass=0,__fail=[];function T(n,c){c?__pass++:__fail.push(n)}
  window.__done=(async()=>{ ${code} ;return {pass:__pass,fail:__fail}; })();`;
  vm.runInContext(full,s); return s.__done;
}
(async()=>{
 collect(await run(`
  T('9 panels',XtrixComic.panels.length===9);
  T('13 art',Object.keys(XtrixComicArt).length===13);
  T('all webp',Object.values(XtrixComicArt).every(v=>v.startsWith('data:image/webp;base64,')));
  T('exact first line',XtrixComic.panels[0].line.startsWith("Easy. I am your Operator."));
  T('exact final',XtrixComic.panels[8].line==="Don't let him touch you. You're in. Find the keycard."&&XtrixComic.panels[8].hint==='FIND KEYCARD');
  // female full run through PLAY flow
  XtrixCharacters.setRunner('runnerF');
  T('female keys',XtrixComic.artKey(XtrixComic.panels[1])==='02-chair-female'&&XtrixComic.artKey(XtrixComic.panels[8])==='09-fully-in-female');
  openJackIn(); await Promise.resolve(); await Promise.resolve();
  T('comic opens on Floor 14',XtrixComic._state().active&&XtrixComic._state().idx===0&&!gameRunning);
  var box=document.body.children[document.body.children.length-1];
  var seen=[];
  for(var i=0;i<9;i++){seen.push(box.querySelector('img').src);box.listeners.click[0]();}
  T('9 distinct female panels shown',new Set(seen).size===9);
  T('female chair used',seen[1]===XtrixComicArt['02-chair-female']);
  T('final tap starts gameplay',!XtrixComic._state().active&&gameRunning===true&&LV.id===1);
  // retry bypasses comic
  retryGame(); T('retry direct',gameRunning&&!XtrixComic._state().active);
  closeOverlay();
  // male + SKIP
  XtrixCharacters.setRunner('runnerM'); JackLevels.setCurrent(1);
  openJackIn(); await Promise.resolve(); await Promise.resolve();
  T('male comic',XtrixComic._state().active);
  box.listeners.click[0]();
  T('male chair used',box.querySelector('img').src===XtrixComicArt['02-chair-male']);
  box.querySelector('#comicSkip').listeners.click[0]({stopPropagation(){}});
  T('skip starts gameplay',!XtrixComic._state().active&&gameRunning===true);
  closeOverlay();
  // level select 2 keeps seat sequence, no comic
  JackSave.unlock(2); JackLevels.setCurrent(2); openJackIn();
  await Promise.resolve();
  T('L2 no comic',!XtrixComic._state().active);
  closeOverlay(); JackLevels.setCurrent(1);
  // Freed developer dive keeps direct/seat flow
  var real=XtrixFreed.developerMode; XtrixFreed.developerMode=()=>true;
  openJackIn(); await Promise.resolve();
  T('freed dev no comic',!XtrixComic._state().active);
  XtrixFreed.developerMode=real; closeOverlay();
 `));
 console.log('comic: '+pass+' passed, '+fail.length+' failed');
 fail.forEach(f=>console.log('FAIL',f));
 if(fail.length)process.exit(1);
})();
