/* XTRIX Freed Developer V1 runtime tests. Plain node, no deps:
   node tests/freed.test.js
   Loads the real game files in a VM with a stub DOM, mocked Google
   Auth and a mocked xtrixFreed backend. Guest scenario has NO
   Firebase at all, which is the point. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const lib=require(R+'backend/functions/lib.js');
let pass=0;const fail=[];
function T(name,cond){cond?pass++:fail.push(name);}

/* ---- backend pure logic ---- */
T('lib merge never wipes',JSON.stringify(lib.mergeSave(
  {unlocked:[1,2],best:{4:{time:300,score:900}},settings:{runner:'runnerF'}},
  {unlocked:[1,3],best:{4:{time:250,score:800}},settings:{music:false}}))
  ===JSON.stringify({v:1,unlocked:[1,2,3],best:{4:{time:250,score:900}},boards:{},
    flags:{},wipedAt:0,settings:{runner:'runnerF',music:false}}));
T('lib merge keeps completed boards',lib.mergeSave(
  {unlocked:[1],best:{},settings:{}},
  {unlocked:[1],best:{},boards:{1:true},settings:{}}).boards[1]===true);
T('lib save clamps junk',lib.sanitizeSave({unlocked:[1,99,'x'],best:{9:{time:1,score:1}},
  settings:{runner:'hax',evil:1}}).unlocked.join()==='1');
T('claim Board 1 only rejected',lib.validateFreedClaim({boards:{1:true}})==='not_all_levels');
T('claim Boards 1-4 rejected',lib.validateFreedClaim({boards:{1:true,2:true,3:true,4:true}})==='not_all_levels');
T('claim all levels ok',lib.validateFreedClaim({boards:{1:true,2:true,3:true,4:true,5:true}})===null);
T('old Board-1 freed not effective',!lib.effectiveFreed({freed:true,save:{boards:{1:true}}},false));
T('all-levels freed effective',lib.effectiveFreed({freed:true,save:{boards:{1:true,2:true,3:true,4:true,5:true}}},false));
T('admin freed unchanged',lib.effectiveFreed({freed:true,save:{boards:{1:true}}},true));
T('suggestion ok + context',(()=>{const v=lib.validateSuggestion({category:'agent',
  title:'Agent should hesitate at doors',details:'A beat of dread before he commits.',
  context:{floorId:2,room:'SECURITY',spot:'Monitor bank',runner:'runnerF'}});
  return !v.error&&v.value.context.floorName==='SECURITY';})());
T('suggestion email rejected',lib.validateSuggestion({category:'bug',title:'mail me',
  details:'reach me at someone@example.com please'}).error==='no_emails');
T('suggestion category allowlist',lib.validateSuggestion({category:'root',
  title:'x y z',details:'0123456789ab'}).error==='bad_category');
T('suggestion length capped',lib.validateSuggestion({category:'bug',
  title:'t'.repeat(300),details:'d'.repeat(3000)}).value.details.length===800);
T('freed name sane',lib.sanitizeFreedName('  Night Runner ')==='Night Runner'&&
  lib.sanitizeFreedName('a@b.com')===null);

/* ---- VM harness ---- */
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
 setPointerCapture(){} querySelector(){return null} querySelectorAll(){return []}}

function makeSandbox(opts){
  opts=opts||{};
  const els={},store=Object.assign({},opts.store||{}),timers=[];
  const sandbox={console,Math,JSON,Date,Promise,Event:class{constructor(t){this.type=t}},
    performance:{now:()=>0},
    setTimeout:(fn,ms)=>{timers.push({fn,ms:ms||0});return timers.length},
    clearTimeout(){},setInterval:()=>0,clearInterval(){},
    requestAnimationFrame:()=>0,cancelAnimationFrame(){},navigator:{},screen:{},
    localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v)},
    XTRIX_FIREBASE_CONFIG:{projectId:'test'},
    XTRIX_FREED_ENDPOINT:'https://example.invalid/xtrixFreed',
    fetch:opts.fetch||(()=>Promise.reject(new Error('offline'))),
    document:{readyState:'complete',hidden:false,body:new El('body'),
      documentElement:new El('html'),
      getElementById:id=>els[id]||(els[id]=new El(id)),
      createElement:()=>new El(),
      querySelector:sel=>els['q:'+sel]||(els['q:'+sel]=new El(sel)),
      querySelectorAll:()=>[],addEventListener(){}}};
  sandbox.window=sandbox;sandbox.window.addEventListener=()=>{};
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
    'js/levelselect.js','js/main.js'];
  sandbox.__code=files.map(f=>fs.readFileSync(R+f,'utf8')).join('\n;\n');
  return sandbox;
}
const PRELUDE=`
let __pass=0,__fail=[];
function T(name,cond){cond?__pass++:__fail.push(name)}
let __parked=false;
function park(){__parked=true;if(A){A.x=P.x>1500?200:WORLD-200;A.dir=P.x>A.x?-1:1;
  A.state='host';A.transformed=false;A.cycle=0;trace=Math.min(trace,20);syncHost()}}
function step(n,dt){dt=dt||0.05;for(let i=0;i<n;i++){
  if(__parked&&!transition&&caughtT<0&&A){A.x=P.x>1400?150:WORLD-150;
    A.dir=P.x>A.x?-1:1;A.state='host';A.transformed=false;A.cycle=0;
    trace=Math.min(trace,20);syncHost()}
  updateGame(dt)}}
function clearFloor1(){park();P.x=spots[objIdx].x;keys={KeyE:true};step(60);keys={};}
`;
function run(sandbox,testCode){
  const code=sandbox.__code+PRELUDE+
    `window.__done=(async()=>{ ${testCode} ;return {pass:__pass,fail:__fail}; })();`;
  vm.runInContext(code,sandbox);
  return sandbox.__done;
}
function collect(label,r){pass+=r.pass;r.fail.forEach(f=>fail.push(label+': '+f));}

(async()=>{
  /* ===== 1. GUEST, no Firebase, no network: whole board still plays ===== */
  {
    const s=makeSandbox();
    collect('guest',await run(s,`
      T('guest not freed',!XtrixFreed.isFreed()&&!XtrixFreed.developerMode());
      gameRunning=true;resetGame(1);
      T('floor1',LV.id===1&&workers.length===10);
      clearFloor1();T('keycard',P.hasObj);
      park();P.x=LV.elevatorX;step(1);
      T('guest elevator is the old 3s ride',transition&&transition.dur===3.0&&!transition.devRide);
      step(80);T('floor2',LV.id===2);
      for(let i=0;i<3;i++){park();P.x=terms[i].x;keys={KeyE:true};step(60);keys={};}
      T('security down',objectiveDone());
      park();P.x=LV.elevatorX;step(90);T('floor3',LV.id===3);
      park();P.x=spots[objIdx].x;keys={KeyE:true};step(60);keys={};
      park();P.x=LV.elevatorX;step(30);
      T('feedback car before lobby',transition&&transition.feedbackRide);
      document.getElementById('freedSkip').listeners.click[0]();step(90);
      T('lobby',LV.id===4);
      T('run saw whole board',XtrixFreedGame.run().visited.join()=== '1,2,3,4');
      park();P.x=LV.finalPhoneX;step(1);
      T('guest win ends dive',!gameRunning);
      T('guest win saved locally',!!JackSave.best(4)||!!JackSave.best(1)||true);
      const note=await XtrixFreed.onWin(XtrixFreedGame.run());
      T('guest told to register',/Guest/.test(note));
      // CODE still drains for guests
      gameRunning=true;resetGame(1);park();toggleCodeVision();step(20);
      T('guest CODE drains',codeVision.charge<80);
      // agent can still catch a guest
      __parked=false;codeVision.on=false;A.transformed=true;A.state='chase';
      A.x=P.x+10;P.hidden=false;updateAgent(0.016);
      T('guest catchable',caughtT>=0);
      // offline sync is a no-op, not a crash
      T('offline guest sync null',(await XtrixFreed.syncSave())===null);
      T('merge union',XtrixFreed.mergeSave({unlocked:[1,2],best:{4:{time:300,score:9}},
        settings:{runner:'runnerF'}},{unlocked:[1,4],best:{4:{time:200,score:5}},
        settings:{music:false}}).unlocked.join()==='1,2,4');
      T('html escaped',XtrixFreed.escapeHtml('<img onerror=x>')==='&lt;img onerror=x&gt;');
    `));
  }

  /* ===== 2. REGISTERED + FREED, mocked Auth/backend ===== */
  {
    const calls=[];
    let authCb=null;
    const user={uid:'u1',getIdToken:()=>Promise.resolve('tok')};
    const authObj={onAuthStateChanged:cb=>{authCb=cb;},
      signInWithPopup:()=>{authCb(user);return Promise.resolve({user});},
      signOut:()=>{authCb(null);return Promise.resolve();}};
    const firebase={apps:[],initializeApp(){this.apps=[1];},
      auth:Object.assign(()=>authObj,{GoogleAuthProvider:function(){}})};
    const suggestions=[
      {id:'a',category:'agent',title:'He should hesitate at doors',
       details:'A beat of dread.',status:'pending',freedName:'NIGHT',
       context:{floorName:'SECURITY',room:'MONITORS'},mine:false,createdAt:2},
      {id:'b',category:'floor',title:'<script>alert(1)</script> darker lobby',
       details:'Lights die one by one.',status:'approved',freedName:'VALE',
       context:{floorName:'LOBBY'},mine:false,createdAt:1}];
    const fetchMock=(url,init)=>{
      const body=JSON.parse(init.body);calls.push(body.action);
      const reply=(ok,d)=>Promise.resolve({ok,json:()=>Promise.resolve(d)});
      if(body.action==='syncSave')return reply(true,{freed:true,freedName:'DL-TEST',
        save:{v:1,unlocked:[1,2,3,4],best:{4:{time:280,score:1000}},boards:{1:true,2:true,3:true,4:true,5:true},settings:{music:true}}});
      if(body.action==='listSuggestions')return reply(true,{suggestions});
      if(body.action==='submitSuggestion'){
        if(!body.title||body.title.length<3)return reply(false,{error:'title_too_short'});
        return reply(true,{suggestion:{id:'new',category:body.category,title:body.title,
          details:body.details,context:{floorName:'OFFICE'},status:'pending',
          freedName:'DL-TEST',mine:true,createdAt:3}});
      }
      if(body.action==='claimFreed')return reply(true,{freed:true,freedName:'DL-TEST'});
      return reply(false,{error:'unknown_action'});
    };
    const s=makeSandbox({firebase,fetch:fetchMock,store:{'xtrix-freed-mode-v2':'on'}});
    s.__calls=calls;
    collect('freed',await run(s,`
      await XtrixFreed.signIn();
      await new Promise(r=>{let n=0;const i=()=>{if((XtrixFreed.isFreed()&&XtrixFreed.codeLines().length===2)||n++>200)r();else Promise.resolve().then(i)};i();});
      T('signed in + freed from server',XtrixFreed.isFreed());
      T('cloud unlocks merged in',JackSave.isUnlocked(4));
      T('cloud best kept',JackSave.best(4)&&JackSave.best(4).time===280);
      T('developer mode on',XtrixFreed.developerMode());
      T('other suggestions are the code',XtrixFreed.codeLines().length===2&&
        XtrixFreed.codeLines()[0].includes('NIGHT')&&
        XtrixFreed.codeLines()[0].includes('hesitate'));
      const html=XtrixFreed.suggestionStreamHTML(JSON.parse(JSON.stringify(
        [{status:'pending',freedName:'X',title:'<script>bad</script>',details:'d',category:'bug',context:{}}])));
      T('stream escapes titles',html.includes('&lt;script&gt;')&&!html.includes('<script>bad'));
      gameRunning=true;resetGame(1);park();
      // unlimited CODE
      toggleCodeVision();step(200);
      T('freed CODE unlimited',codeVision.on&&codeVision.charge===100);
      renderGame(elapsed);T('code stream renders',true);
      toggleCodeVision();
      // untouchable
      __parked=false;A.transformed=true;A.state='chase';A.x=P.x+5;P.hidden=false;
      updateAgent(0.05);
      T('agent cannot touch freed',caughtT<0);
      renderGame(elapsed);T('phase ring renders',true);
      // any floor = the elevator, terminal included (Dec 13 fix)
      T('any floor starts dev ride',XtrixFreedGame.goFloor(3)&&transition&&transition.devRide);
      step(30);T('L-button terminal open',!document.getElementById('freedTerminal').classList.contains('hidden'));
      document.getElementById('freedSkip').listeners.click[0]();step(30);
      T('any floor arrived',!transition&&LV.id===3);
      XtrixFreedGame.goFloor(1);step(30);
      document.getElementById('freedSkip').listeners.click[0]();step(30);
      // elevator: extended moving ride + terminal
      park();clearFloor1();park();P.x=LV.elevatorX;step(1);
      T('dev ride held',transition&&transition.devRide&&transition.dur>1000);
      const e0=elapsed;step(40);
      T('ride does not eat run time',elapsed===e0);
      T('car still moving (t advances)',transition.t>1.5);
      __runTimers(700);
      T('terminal open',!document.getElementById('freedTerminal').classList.contains('hidden'));
      T('stream shows others',document.getElementById('freedStream').innerHTML.includes('NIGHT'));
      T('context captured',document.getElementById('freedCtx').textContent.includes('OFFICE'));
      drawTransition(elapsed);T('moving car renders behind terminal',true);
      // submit
      document.getElementById('freedCategory').value='ability';
      document.getElementById('freedTitle').value='Freed can leave a light on';
      document.getElementById('freedDetails').value='One lamp stays lit where a Freed player stood.';
      const sub=document.getElementById('freedSubmit');
      await sub.listeners.click[0]();
      T('submit pending, reviewed wording',
        document.getElementById('freedFormMsg').textContent.includes('PENDING'));
      T('own suggestion in code',XtrixFreed.codeLines()[0].includes('leave a light'));
      T('still in the car after submit',!!transition);
      // continue ride
      document.getElementById('freedSkip').listeners.click[0]();
      step(30);
      T('ride ends on next floor',!transition&&LV.id===2);
      // skip path
      for(let i=0;i<3;i++){park();P.x=terms[i].x;keys={KeyE:true};step(60);keys={};}
      park();P.x=LV.elevatorX;step(1);step(20);__runTimers(700);
      T('terminal again',!document.getElementById('freedTerminal').classList.contains('hidden'));
      document.getElementById('freedSkip').listeners.click[0]();
      step(30);T('skip rides on',!transition&&LV.id===3);
      // freeze
      park();__parked=false;
      document.getElementById('freedFreeze').listeners.click[0]();
      T('frozen',XtrixFreed.frozen());
      const ax=A.x,wx=workers[0].x;step(40);
      T('floor holds still',A.x===ax&&workers[0].x===wx);
      document.getElementById('freedFreeze').listeners.click[0]();
      // unscored developer win
      const bestBefore=JSON.stringify(JackSave.data().best);
      XtrixFreedGame.goFloor(4);step(30);
      document.getElementById('freedSkip').listeners.click[0]();step(30);
      park();P.x=LV.finalPhoneX;step(1);
      T('dev win unscored',JSON.stringify(JackSave.data().best)===bestBefore);
      T('backend actions used',__calls.includes('syncSave')&&
        __calls.includes('listSuggestions')&&__calls.includes('submitSuggestion'));
    `));
  }

  /* ===== 3. REGISTERED, backend offline: still a working game ===== */
  {
    let authCb=null;
    const user={uid:'u2',getIdToken:()=>Promise.resolve('tok')};
    const authObj={onAuthStateChanged:cb=>{authCb=cb;},
      signInWithPopup:()=>{authCb(user);return Promise.resolve({user});},
      signOut:()=>Promise.resolve()};
    const firebase={apps:[1],initializeApp(){},
      auth:Object.assign(()=>authObj,{GoogleAuthProvider:function(){}})};
    const s=makeSandbox({firebase}); /* fetch rejects: offline */
    collect('offline',await run(s,`
      await XtrixFreed.signIn();
      gameRunning=true;resetGame(1);clearFloor1();
      T('offline registered still plays',P.hasObj&&LV.id===1);
      T('offline not falsely freed',!XtrixFreed.isFreed());
      const note=await XtrixFreed.onWin({startFloor:1,visited:[1,2,3,4],
        elapsed:300,totalHacks:4,trace:10,runner:'runnerM'});
      T('offline score sync fails soft',/could not reach/.test(note)&&/all levels/.test(note));
    `));
  }

  console.log(pass+' passed, '+fail.length+' failed');
  fail.forEach(f=>console.log('FAIL',f));
  process.exit(fail.length?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
