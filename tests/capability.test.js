/* XTRIX CAPABILITY choice chair (D.L., Dec 14 2026: "This is not
   a questionnaire... unlock one of the abilities for completing
   the board 1" / "User should be able to choose").
   Fake DOM, no dependencies: real js/capabilities.js + js/board2.js
   end to end, plus the shared-engine ability rules. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
class El{
  constructor(tag){this.tagName=String(tag).toUpperCase();this.children=[];this.parent=null;
    this._cls=new Set();this._text='';this._html='';this.listeners={};this.attrs={};
    this.style={setProperty:(k,v)=>{this.style[k]=v}};this.offsetWidth=800}
  get className(){return [...this._cls].join(' ')}
  set className(v){this._cls=new Set(String(v||'').split(/\s+/).filter(Boolean))}
  get classList(){const s=this._cls;return{add:(...c)=>c.forEach(x=>s.add(x)),
    remove:(...c)=>c.forEach(x=>s.delete(x)),contains:c=>s.has(c),
    toggle:(c,on)=>{on?s.add(c):s.delete(c)}}}
  get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
  set textContent(v){this._text=String(v==null?'':v);this.children=[]}
  get innerHTML(){return this._html}
  set innerHTML(v){this._html=String(v||'');if(!v){this.children=[];this._text=''}}
  appendChild(c){c.parent=this;this.children.push(c);return c}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this)}
  setAttribute(k,v){this.attrs[k]=String(v)}
  removeAttribute(k){delete this.attrs[k];if(k==='src')delete this.src}
  addEventListener(n,f){(this.listeners[n]=this.listeners[n]||[]).push(f)}
  getBoundingClientRect(){return{left:0,top:0,width:800,height:300}}
  click(e){(this.listeners.click||[]).forEach(f=>f(Object.assign({clientX:400},e||{})))}
}
function walk(e,out){out=out||[];out.push(e);e.children.forEach(c=>walk(c,out));return out}
function make(runner,reduced,stored,boards,opts){
  const body=new El('body');
  const document={body,head:new El('head'),readyState:'complete',documentElement:{},
    createElement:t=>new El(t),getElementById:()=>null,addEventListener:()=>{}};
  const store=stored||{};boards=boards||{1:true};opts=opts||{};
  const characters={runnerId:()=>runner,
    runner:()=>({callsign:runner==='runnerF'?'RUNNER-02':'RUNNER-01'})};
  const sprite=s=>({src:'data:image/webp;base64,'+s});
  const root={document,localStorage:{getItem:k=>store[k]||null,
      setItem:(k,v)=>store[k]=String(v)},
    matchMedia:()=>({matches:!!reduced}),XtrixCharacters:characters,
    JackSave:{boardDone:n=>!!boards[n],best:n=>opts.best4&&n===4?{time:1,score:1}:null,
      completeBoard:n=>{boards[n]=true}},XtrixSfx:{play:()=>{}},
    XtrixRunnerSprites:{runnerM:{idle:sprite('M-IDLE'),crouch:sprite('M-CROUCH')},
      runnerF:{idle:sprite('F-IDLE'),crouch:sprite('F-CROUCH')}},
    XtrixAgentSprites:{idle:sprite('A-IDLE'),walk:sprite('A-WALK'),chase:sprite('A-CHASE')},
    XtrixPropSprites:{hideDoorOffice:sprite('DOOR'),decoy:sprite('PUCK')},
    XtrixCapabilityArt:opts.noArt?undefined:{room:'data:image/webp;base64,ROOM',
      runnerM:{idle:'data:image/webp;base64,ART-M-IDLE',crouch:'data:image/webp;base64,ART-M-CROUCH'},
      runnerF:{idle:'data:image/webp;base64,ART-F-IDLE',crouch:'data:image/webp;base64,ART-F-CROUCH'},
      agent:{idle:'data:image/webp;base64,ART-A-IDLE',walk:'data:image/webp;base64,ART-A-WALK'}}};
  const sb={window:root,document,localStorage:root.localStorage,console,
    setTimeout,clearTimeout,Promise,XtrixCharacters:characters,JackSave:root.JackSave};
  root.window=root;vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(R,'js/capabilities.js'),'utf8'),sb);
  vm.runInContext(fs.readFileSync(path.join(R,'js/board2.js'),'utf8'),sb);
  const box=()=>body.children[0];
  return{B:root.XtrixBoard2,C:root.XtrixCapabilities,store,boards,box,
    all:()=>walk(box()),
    cls:c=>walk(box()).filter(e=>e._cls.has(c)),
    btn:t=>walk(box()).find(e=>e.tagName==='BUTTON'&&e._text===t),
    text:()=>box().textContent};
}

const caps=g=>JSON.parse(g.store['xtrix-capabilities-v1']);
function teachThrough(g){
  for(let i=0;i<6;i++){
    const b=g.btn('NEXT ▶')||g.btn('THE CHOICE ▶')||g.btn('YOUR REWARD ▶')||g.btn('FINISH ▶');
    if(!b)break;b.click();
  }
}
/* Male Runner, Board 1 done: cinematic, no questionnaire, choose
   POINT-BLANK, try it, unlock. Choosing it finishes the program
   for the Board 3 gate without granting THROW+. */
let g=make('runnerM',false);
g.B.open();g.B.start('build');
T('black room class',g.box()._cls.has('b2-capability'));
T('intro: runner in the dark, with reflection',g.cls('cap-intro-scene').length===1&&
  g.cls('cap-runner')[0].src.endsWith('M-IDLE')&&
  g.cls('cap-reflection')[0].src.endsWith('M-IDLE')&&g.text().includes('Black room. Just you.'));
T('intro has EXIT and SKIP',!!g.btn('EXIT')&&!!g.btn('SKIP'));
g.cls('cap-intro-scene')[0].click();
T('tap advances the Operator line',g.text().includes('Nothing in here can touch you'));
g.cls('cap-intro-scene')[0].click();
T('no questions promised',g.text().includes('No questions in here'));
g.cls('cap-intro-scene')[0].click();
T('HIDE shown working, real rules',g.cls('cap-hide').length===1&&g.cls('is-after').length===1&&
  g.cls('cap-door')[0].src.endsWith('DOOR')&&g.text().includes('HE WALKED PAST')&&
  g.text().includes('BYPASS 4s+ · TRACE −35')&&g.text().includes('EXIT GRACE 2.8s'));
T('painted chamber + hi-res cutouts in the room',g.cls('cap-room').length===1&&
  g.cls('cap-room')[0].src.endsWith('ROOM')&&g.cls('cap-cone').length===1&&
  g.cls('cap-dust').length===1&&g.cls('cap-agent')[0].src.includes('ART-A-'));
T('teaching kicker renders, no v105 break',g.text().includes('WATCH 1 / 6')&&
  !/NaN|MISSION 1 \/ 0|undefined/.test(g.text()));
T('no questionnaire in the room',g.cls('b2-option').length===0&&
  !g.btn('Hide behind the door')&&!!g.btn('NEXT ▶')&&!!g.btn('SKIP TO CHOICE'));
g.btn('NEXT ▶').click();
T('CODE shown: nodes, item never marked',g.cls('cap-code').length===1&&
  g.cls('cap-node').length===6&&g.text().includes('THE ITEM IS NEVER MARKED')&&
  g.text().includes('TRACE +1.5/s'));
g.btn('NEXT ▶').click();
T('THROW shown: basic level 1, choose-one gate',g.cls('cap-throw').length===1&&
  g.text().includes('LEVEL 1 · TRACE SCRAMBLER')&&g.text().includes('BOARD 1 · CHOOSE ONE')&&
  g.text().includes('2 SCRAMBLERS A FLOOR')&&g.cls('cap-puck')[0].src.endsWith('PUCK'));
g.cls('cap-scene')[0].click(); /* tap the dark advances too */
T('NOISE shown: he turns, walk by',g.cls('cap-noise').length===1&&
  g.text().includes('FALSE SIGNAL')&&g.text().includes('TRACE −18'));
g.btn('NEXT ▶').click();
T('THROW+ shown: trap, 150px kept',g.cls('cap-trap').length===1&&
  g.text().includes('FEEDBACK LOOP 4.5s')&&g.text().includes('STILL NEEDS 150px')&&
  g.cls('cap-count')[0]._text==='4.5s');
g.btn('NEXT ▶').click();
T('POINT-BLANK shown: any distance, no trap',g.cls('cap-pointblank').length===1&&
  g.text().includes('ANY DISTANCE, BASIC SCRAMBLER TOO')&&g.text().includes('NO FEEDBACK LOOP')&&
  g.text().includes('FASTER RUN')&&g.text().includes('LEARN IN CHAIR · AFTER BOARD 3'));
g.btn('THE CHOICE ▶').click();
T('two ability cards, faster run not a button',g.cls('cap-ability').length===4&&g.cls('cap-ability-locked').length===2&&
  g.cls('cap-locked')[0].tagName==='DIV'&&g.text().includes('One capability. You choose.')&&
  g.text().includes('The other waits after Board 3'));
T('choice holograms stand in the room',g.cls('cap-choice-holo').length===2&&
  g.text().includes('LOOP 4.5s')&&g.text().includes('ANY DISTANCE'));
T('each card says what it does not do',g.text().includes('Does not work close in')&&
  g.text().includes('No feedback loop. He hunts the false signal'));
g.cls('cap-ability-pointBlank')[0].click();
T('confirm screen',!!g.btn('CONFIRM — POINT-BLANK')&&!!g.btn('BACK'));
g.btn('BACK').click();
T('back returns to the choice',g.cls('cap-ability').length===4&&g.cls('cap-ability-locked').length===2);
g.cls('cap-ability-pointBlank')[0].click();g.btn('CONFIRM — POINT-BLANK').click();
T('point-blank claimed once, throw+ not granted',caps(g).pointBlank===true&&
  caps(g).throwPlus===false&&caps(g).claimed[1]==='pointBlank');
T('capability program done for Board 3 gate',
  JSON.parse(g.store['xtrix-board2-v1']).done.join()==='build');
T('hands-on try, tappable',g.cls('cap-live').length===1&&g.cls('cap-tappable').length===1&&
  g.text().includes('TAP THE DARK TO THROW')&&g.text().includes('right on you'));
g.cls('cap-scene')[0].click({clientX:100});
T('tap throws the way the Runner faces',g.B._state().session.capThrow.dir===-1&&
  g.cls('cap-throw-flight').length===1&&!!g.btn('SKIP DEMO'));
g.btn('SKIP DEMO').click();
T('unlock: pass-by, no trap door',g.cls('cap-throw-passby').length===1&&
  g.cls('cap-door').length===0&&g.text().includes('POINT-BLANK — YOURS')&&
  g.text().includes('UPLOAD COMPLETE')&&g.cls('cap-beam').length===1&&g.cls('cap-surge').length===1);
g.btn('BACK TO THE CHAIR').click();
T('back at the Chair hub',g.box()._cls.has('b2-ship'));
/* Repeat visit (v181): demonstration does not auto-start again -
   straight to summary, no re-choosing, no farm. Manual replay. */
g.B.start('build');
T('repeat visit summary, demo not auto-started',g.cls('cap-ability').length===0&&
  g.text().includes('POINT-BLANK is yours')&&g.text().includes('THROW+ waits after Board 3')&&
  caps(g).throwPlus===false&&!!g.btn('↺ REPLAY DEMONSTRATION'));
g.btn('↺ REPLAY DEMONSTRATION').click();
T('manual replay shows teaching',g.cls('cap-hide').length===1);
teachThrough(g);
T('replay returns to summary',g.text().includes('POINT-BLANK is yours'));

/* Female Runner, reduced motion, SKIP lands on the choice, THROW+. */
g=make('runnerF',true);
g.B.open();g.B.start('build');
T('female Runner in the middle',g.cls('cap-runner')[0].src.endsWith('F-IDLE'));
g.btn('SKIP').click();
T('skip lands on the unmade choice, never past it',g.cls('cap-ability').length===4&&g.cls('cap-ability-locked').length===2);
g.cls('cap-ability-throwPlus')[0].click();g.btn('CONFIRM — THROW+').click();
g.btn('THROW').click();
T('reduced motion: trapped result at once',g.cls('cap-throw-trapped').length===1&&
  g.cls('cap-door').length===1&&g.text().includes('THROW+ — YOURS'));
T('throw+ only',caps(g).throwPlus===true&&caps(g).pointBlank===false);
g.btn('BACK TO THE CHAIR').click();

/* Old best[4] opens the door, mints nothing: teaching, locked choice. */
g=make('runnerM',true,{},{},{best4:true});
g.B.open();g.B.start('build');g.btn('SKIP').click();
T('locked player still sees the teaching',g.cls('cap-hide').length===1&&!g.btn('SKIP TO CHOICE'));
teachThrough(g);
T('choice locked with clear copy',g.text().includes('The choice is locked')&&
  g.text().includes('Complete Board 1')&&g.cls('cap-ability').length===0);
T('nothing minted, program not done',caps(g).throwPlus===false&&caps(g).pointBlank===false&&
  !g.store['xtrix-board2-v1']);

/* Board 3 earns the other, once, with its own try. */
g=make('runnerM',true,
  {'xtrix-capabilities-v1':JSON.stringify({v:1,throwPlus:false,pointBlank:true,claimed:{1:'pointBlank'}}),
   'xtrix-board2-v1':JSON.stringify({v:1,done:['build'],signal:null})},
  {1:true,3:true});
g.B.open();g.B.start('build'); /* demo seen: straight to reward */
T('board 3 claim is the one that waited',g.text().includes('the one that waited')&&
  !!g.btn('TAKE THROW+ ▶'));
g.btn('TAKE THROW+ ▶').click();g.btn('CONFIRM — THROW+').click();g.btn('THROW').click();
T('both yours after board 3',caps(g).throwPlus===true&&caps(g).pointBlank===true&&
  caps(g).claimed[3]==='throwPlus'&&g.text().includes('THROW+ — YOURS'));
g.btn('BACK TO THE CHAIR').click();g.B.start('build');
T('no third reward',g.text().includes('Both capabilities are yours')&&g.cls('cap-ability').length===0);

/* Boards 1+3 already done on a fresh device: one choice, then the
   Board 3 reward in the same visit - never both from Board 1. */
g=make('runnerM',true,{},{1:true,3:true});
g.B.open();g.B.start('build');g.btn('SKIP').click();
g.cls('cap-ability-throwPlus')[0].click();g.btn('CONFIRM — THROW+').click();g.btn('THROW').click();
T('board 1 gave one, board 3 reward offered',caps(g).pointBlank===false&&!!g.btn('BOARD 3 REWARD ▶'));
g.btn('BOARD 3 REWARD ▶').click();g.btn('TAKE POINT-BLANK ▶').click();
g.btn('CONFIRM — POINT-BLANK').click();g.btn('THROW').click();
T('second claim completes the pair',caps(g).pointBlank===true&&caps(g).claimed[3]==='pointBlank');

/* Existing saves and progression, pure. */
const C=require(path.join(R,'js/capabilities.js'));
function st(store){return{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v)}}
let s=st({'xtrix-board2-v1':JSON.stringify({done:['build']}),'xtrix-cap-pointblank':'1'});
T('legacy both kept, rewards claimed',(()=>{const a=C.status({1:true,3:true},s);
  return a.throwPlus&&a.pointBlank&&!a.canChoose&&!a.canClaimBoard3})());
s=st({'xtrix-board2-v1':JSON.stringify({done:['build']})});
T('legacy throw+ only, point-blank after board 3',(()=>{const a=C.status({1:true},s);
  const b=C.status({1:true,3:true},s);
  return a.throwPlus&&!a.pointBlank&&!a.canClaimBoard3&&b.canClaimBoard3&&b.board3Ability==='pointBlank'})());
s=st({'xtrix-cap-pointblank':'1'});
T('legacy point-blank only kept symmetrically',(()=>{const a=C.status({1:true,3:true},s);
  return a.pointBlank&&!a.throwPlus&&a.board3Ability==='throwPlus'})());
s=st({});
T('synced boards[1] alone grants one choice',C.status({1:true},s).canChoose===true);
C.choose('pointBlank',{1:true},s);
T('replay cannot re-choose or mint',C.choose('throwPlus',{1:true},s)===null&&
  C.status({1:true},s).throwPlus===false);
T('board 3 claim needs board 3',C.claimBoard3({1:true},s)===null);
C.claimBoard3({1:true,3:true},s);
T('board 3 claim once',C.claimBoard3({1:true,3:true},s)===null&&C.status({1:true,3:true},s).throwPlus);
s=st({});
T('no board, no choice',C.choose('throwPlus',{},s)===null&&!C.status({},s).canChoose);
const main=fs.readFileSync(path.join(R,'js/main.js'),'utf8');
T('developer dive writes no boards[1]',main.includes('fullBoard&&!devDive')&&
  main.includes('mint nothing'));
const b2=fs.readFileSync(path.join(R,'js/board2.js'),'utf8');
T('questionnaire gone from capability',g.B.level('build').steps.length===0&&
  !/Hide behind the door|Traps him anyway|wrong-answer|xtrix-cap-pointblank','1'\)/.test(b2));
T('files terminal code keep their lessons',g.B.level('files').steps.length===5&&
  g.B.level('terminal').steps.length===6&&g.B.level('code').steps.length===7&&
  g.B.validate('files',0,'documents').ok&&g.B.validate('terminal',0,'pwd').ok);

/* Shared-engine ability rules at close range. */
const sb={console,Math};sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(R,'js/runner-engine.js'),'utf8'),sb);
const E=sb.XtrixRunner,DT=1/60;
function state(opts){
  const S=Object.assign({world:4000,floor:1,
    player:{x:1500,dir:1,hidden:false,moving:true,sprinting:true,phase:0},
    people:[300,2200,2800,3400].map(x=>({x,dir:1,phase:0,target:x,pauseT:9,speed:50,moving:false,host:false})),
    hides:[{x:1800}],trace:10,hunted:false,noise:null,proj:null,throws:3,
    code:{on:false,charge:100},working:false,freed:false,upgraded:false,pointBlank:false,
    trap:'door',margin:40,intercept:null,dash:0,cooldown:0,events:[],
    onEvent:name=>S.events.push(name)},opts||{});
  E.possess(S,S.people[3]);
  Object.assign(S.agent,{x:1580,dir:-1,transformed:true,state:'chase',lastSeen:1500});
  return S;
}
function run(S,sec,move){
  let crossed=false,prev=S.player.x-S.agent.x,trapped=false;
  for(let i=0;i<Math.round(sec*60)&&!S.caught;i++){
    if(move)move(S);E.updateDecoy(S,DT);E.updateAgent(S,DT);
    if(S.agent.state==='trapped')trapped=true;
    const d=S.player.x-S.agent.x;
    if(prev!==0&&d!==0&&(prev<0)!==(d<0))crossed=true;
    if(d!==0)prev=d;
  }
  return{crossed,trapped};
}
{const S=state({pointBlank:true});E.throwDecoy(S);
 T('point-blank basic eligible at 80px',S.proj.pull===true&&!S.events.includes('tooClose'));
 const r=run(S,2.5,x=>E.movePlayer(x,1,false,DT));
 T('point-blank: walk by, check, NO trap',r.crossed&&!S.caught&&!r.trapped);}
{const S=state({upgraded:true});E.throwDecoy(S);
 T('throw+ alone keeps the 150px rule',S.proj.pull===false&&S.events.includes('tooClose'));}
{const S=state({upgraded:true,pointBlank:true});E.throwDecoy(S);
 const r=run(S,2.5,x=>E.movePlayer(x,1,true,DT));
 T('both together: any-distance trap',r.trapped&&!S.caught);}
{const S=state();E.throwDecoy(S);
 T('neither: too close, no pass-by',S.proj.pull===false&&!E.decoyDistracted(S));}
{const S=state({upgraded:true});S.agent.x=1800;E.throwDecoy(S);
 const r=run(S,3,x=>E.movePlayer(x,1,true,DT));
 T('throw+ at range still traps 4.5s',r.trapped&&E.RULES.trapTime===4.5);}
T('numbers D.L. set stay put',E.RULES.agentChase===297&&E.RULES.agentHunted===216&&
  E.RULES.walk===182&&E.RULES.sprint===296&&E.RULES.decoyGate===150&&
  E.RULES.decoyPassClear===90&&E.RULES.decoyPassGrace===1.0);
T('faster run plain unlock after Board 3 (v173)',g.B.CAP_LOCKED[0].locked===true&&
  g.B.CAP_LOCKED[0].status.includes('AFTER BOARD 3')&&
  fs.readFileSync(path.join(R,'js/runner-engine.js'),'utf8').includes('fasterWalk:198'));

/* An older local signal is never deleted by the new room. */
const old={'xtrix-board2-v1':JSON.stringify({v:1,done:['files'],
  signal:{name:'RUNNER-01',line:'old line',button:'RUN',color:'#37e0ff',localOnly:true}})};
g=make('runnerM',true,old);g.B.open();
T('older local data preserved',g.B._state().progress.signal.line==='old line'&&
  g.B._state().progress.done.join()==='files');
[['files','b2-stage-files'],['terminal','b2-stage-terminal'],['code','b2-stage-code']]
.forEach(([id,cls])=>{delete g.store['xtrix-chair-visit'];g.B.start(id);T(id+' stage untouched',g.cls(cls).length===1&&
  !g.box()._cls.has('b2-capability'))});
/* Art missing: black stage + gameplay sprites still teach. */
g=make('runnerF',true,{},{1:true},{noArt:true});
g.B.open();g.B.start('build');g.btn('SKIP').click();
T('fallback: no painting, choice still works',g.cls('cap-room').length===0&&
  g.cls('cap-runner')[0].src.endsWith('F-IDLE')&&g.cls('cap-ability').length===4&&g.cls('cap-ability-locked').length===2);
{const idx=fs.readFileSync(path.join(R,'index.html'),'utf8'),
  sw=fs.readFileSync(path.join(R,'sw.js'),'utf8'),
  css=fs.readFileSync(path.join(R,'css/board2.css'),'utf8'),
  art=fs.readFileSync(path.join(R,'js/capability-art.js'),'utf8');
 T('capability art loaded + precached',idx.includes('js/capability-art.js')&&
   sw.includes('js/capability-art.js')&&art.includes('XtrixCapabilityArt')&&
   (art.match(/data:image\/webp;base64,/g)||[]).length>=7);
 T('reduced motion still kills chamber animation',
   css.includes('prefers-reduced-motion:reduce')&&css.includes('.cap-room'));
 T('no stale 3s trap claim player-facing',
   !/TRAPPED — 3s|FULL 3 SECONDS|full 3 seconds|traps him for 3 seconds|full 3s/.test(
     idx+b2+fs.readFileSync(path.join(R,'js/game.js'),'utf8')+
     fs.readFileSync(path.join(R,'js/board3.js'),'utf8')));}
{ const st={};const C2=require('../js/capabilities.js');
  const mem={getItem:k=>st[k]||null,setItem:(k,v)=>st[k]=String(v)};
  T('v147 FLOW locked before Board4',C2.claimFlow({4:false},mem)===null&&!C2.has('flow',mem));
  T('v147 FLOW claim after Board4',!!C2.claimFlow({4:true},mem)&&C2.has('flow',mem));
  T('v147 FLOW persists + no double claim',C2.status({4:true},mem).flow&&
    C2.claimFlow({4:true},mem)===null); }
console.log('capability '+pass+'/'+(pass+fail.length)+(fail.length?' FAIL: '+fail.join('; '):''));
process.exit(fail.length?1:0);
