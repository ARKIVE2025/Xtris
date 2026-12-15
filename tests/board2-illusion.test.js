/* XTRIX Board 2 illusion (D.L., Dec 15 2026): normal board, at
   about 10-15s all NPCs turn to Agents, close in, freeze, code
   flows down, into the Chair. First entry only.

   v118 (D.L.: graphics like the rest of the board, "Ui, buttons
   etc. should feel and look as if it were truly playable", and
   two Operator popups once the code runs): Board 1's shell,
   resize/DPR, floor 1 data and the shared engine, every button
   and key genuinely working until the trigger, and exactly one
   Board 2 open / one Operator card from CONTINUE or tap-anywhere. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
class El{
  constructor(tag){this.tagName=String(tag).toUpperCase();this.children=[];this.parent=null;
    this._cls=new Set();this._text='';this._html='';this.listeners={};this.attrs={};
    this.id='';this._rect={left:0,top:0,width:800,height:300};
    this.style={setProperty:(k,v)=>{this.style[k]=v}};this.offsetWidth=800}
  get className(){return [...this._cls].join(' ')}
  set className(v){this._cls=new Set(String(v||'').split(/\s+/).filter(Boolean))}
  get classList(){const s=this._cls;return{add:(...c)=>c.forEach(x=>s.add(x)),
    remove:(...c)=>c.forEach(x=>s.delete(x)),contains:c=>s.has(c),
    toggle:(c,on)=>{(on===undefined?!s.has(c):on)?s.add(c):s.delete(c)}}}
  get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
  set textContent(v){this._text=String(v==null?'':v);this.children=[]}
  get innerHTML(){return this._html}
  set innerHTML(v){this._html=String(v||'');if(!v){this.children=[];this._text=''}}
  appendChild(c){c.parent=this;this.children.push(c);return c}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);
    this.parent=null}
  setAttribute(k,v){this.attrs[k]=String(v);if(k==='id')this.id=String(v)}
  removeAttribute(k){delete this.attrs[k];if(k==='id')this.id=''}
  addEventListener(n,f){(this.listeners[n]=this.listeners[n]||[]).push(f)}
  removeEventListener(n,f){this.listeners[n]=(this.listeners[n]||[]).filter(x=>x!==f)}
  getBoundingClientRect(){return this._rect}
  setPointerCapture(){}
  focus(){this.focused=true}
  getContext(){if(this._ctx)return this._ctx;
    const noop=()=>{},self=this;
    this._ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop}),
      createRadialGradient:()=>({addColorStop:noop}),
      measureText:()=>({width:80}),
      setTransform:(a,b,c,d)=>{self._transform=[a,b,c,d]}},
      {get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>{o[k]=v;return true}});
    return this._ctx}
  querySelector(sel){
    const cls=sel.replace(/^\./,'');
    const found=walk(this).find(e=>e!==this&&e._cls.has(cls));
    if(found)return found;
    if(this._html.includes(cls)){ /* the button story.js put in innerHTML */
      const b=new El('button');b.className=cls;b._text='CONTINUE ▸';
      return this.appendChild(b)}
    return null}
  cloneNode(deep){const c=new El(this.tagName);c.className=this.className;
    c._text=this._text;c._html=this._html;c.id=this.id;c.attrs={...this.attrs};
    if(deep)this.children.forEach(k=>c.appendChild(k.cloneNode(true)));
    return c}
  click(e){fire(this,'click',e)}
}
function walk(e,out){out=out||[];if(!e)return out;out.push(e);
  e.children.forEach(c=>walk(c,out));return out}
/* real bubbling: a tap on CONTINUE reaches the box listener too */
function fire(e,type,ev){
  const event=Object.assign({target:e,preventDefault(){},stopPropagation(){}},ev||{});
  for(let n=e;n;n=n.parent)(n.listeners[type]||[]).slice().forEach(f=>f(event));
  return event}
function make(runner,reduced,stored,opts){
  opts=opts||{};
  const body=new El('body'),rafs=new Map();let rafId=0,now=0;
  const docL={},winL={},ids={...(opts.ids||{})};
  const document={body,head:new El('head'),readyState:'complete',hidden:false,
    documentElement:new El('html'),createElement:t=>new El(t),
    getElementById:id=>ids[id]||null,
    addEventListener:(n,f)=>{(docL[n]=docL[n]||[]).push(f)},
    removeEventListener:(n,f)=>{docL[n]=(docL[n]||[]).filter(x=>x!==f)}};
  const store=stored||{};
  const characters={runnerId:()=>runner||'runnerM',
    runner:()=>({callsign:runner==='runnerF'?'RUNNER-02':'RUNNER-01',
      look:{coat:'#181d1a',pants:'#10130f',skin:'#e0ac82',hair:'#0d0d0d',
        accent:'#46ff7a',longHair:runner==='runnerF'}})};
  const root={document,devicePixelRatio:opts.dpr||2,
    localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v)},
    matchMedia:()=>({matches:!!reduced}),XtrixCharacters:characters,
    JackSave:{boardDone:n=>n===1,best:()=>null},XtrixSfx:{play:()=>{}},
    getComputedStyle:e=>({display:e._cls&&e._cls.has('b2i-rotate')&&opts.rotate?'grid':'none'}),
    addEventListener:(n,f)=>{(winL[n]=winL[n]||[]).push(f)},
    removeEventListener:(n,f)=>{winL[n]=(winL[n]||[]).filter(x=>x!==f)},
    requestAnimationFrame:cb=>{rafs.set(++rafId,cb);return rafId},
    cancelAnimationFrame:id=>rafs.delete(id)};
  const sb={window:root,document,localStorage:root.localStorage,console,
    setTimeout:()=>1,clearTimeout:()=>{},Promise,
    XtrixCharacters:characters,JackSave:root.JackSave};
  root.window=root;vm.createContext(sb);
  ['levels/level1.js','js/runner-engine.js','js/phone.js','js/board2-illusion.js',
   'js/capabilities.js','js/board2.js','js/story.js']
    .forEach(f=>vm.runInContext(fs.readFileSync(path.join(R,f),'utf8'),sb));
  const box=()=>body.children.find(e=>e._cls.has('b2'));
  const g={B:root.XtrixBoard2,I:root.XtrixBoard2Illusion,E:root.XtrixRunner,
    Story:root.XtrixStory,store,box,body,root,opts,rafs,docL,winL,
    text:()=>box()?box().textContent:'',
    btn:t=>walk(box()).find(e=>e.tagName==='BUTTON'&&e._text===t),
    btns:t=>walk(box()).filter(e=>e.tagName==='BUTTON'&&e._text===t),
    cls:c=>walk(box()).filter(e=>e._cls.has(c)),
    one:c=>walk(box()).find(e=>e._cls.has(c)),
    handle:()=>root.XtrixBoard2Illusion._active(),
    S:()=>root.XtrixBoard2Illusion._active().state,
    frames:n=>{for(let i=0;i<n;i++){now+=50;
      const cbs=[...rafs.values()];rafs.clear();cbs.forEach(cb=>cb(now))}},
    key:(code,down,extra)=>{const e=Object.assign({code,
        key:code==='Escape'?'Escape':code,repeat:false,
        target:{tagName:'BODY'},preventDefault(){},stopPropagation(){}},extra||{});
      (docL[down===false?'keyup':'keydown']||[]).slice().forEach(f=>f(e))},
    tapKey:c=>{g.key(c);g.key(c,false)},
    winFire:n=>(winL[n]||[]).slice().forEach(f=>f({}))};
  return g;
}
function runTo(I,S,input,seconds){
  const phases=[];let last=S.phase;
  for(let t=0;t<seconds;t+=0.05){I.step(S,input,0.05);
    if(S.phase!==last){phases.push([S.phase,Math.round(S.t*100)/100]);last=S.phase}}
  return phases;
}
let g=make();
T('trigger in D.L. window',g.I.TRIGGER>=10&&g.I.TRIGGER<=15);
T('trigger is 12s',g.I.TRIGGER===12);
/* Floor 1 itself, and the engine's numbers */
let S=g.I.create({rng:()=>0.5});
T('Board 1 floor 1 data',S.world===4140&&S.player.x===220&&S.spots.length===9&&
  S.hides.length===5&&S.terms.length===4&&S.cameras.length===3&&
  S.level.findText==='◎ FIND KEYCARD');
T('seven people',S.people.length===7);
T('no host, no agent at start',!S.agent&&S.people.every(w=>!w.agent));
T('2 basic decoys, full CODE',S.throws===2&&S.code.charge===100&&!S.code.on);
let ph=runTo(g.I,S,{},11.9);
T('still normal before trigger',S.phase==='run'&&S.people.every(w=>!w.agent));
T('idle Trace is engine base only',S.trace>5&&S.trace<10&&!S.hunted);
runTo(g.I,S,{},0.2);
T('all NPCs turn to Agents',S.phase==='glitch'&&S.people.every(w=>w.agent));
ph=runTo(g.I,S,{},10);
T('sequence closes, freezes, code, done',
  JSON.stringify(ph.map(p=>p[0]))===JSON.stringify(['close','freeze','code','done']));
T('freeze before touch',S.people.every(w=>Math.abs(w.x-S.player.x)>=100));
T('agents both sides, idle at spawn',S.people.some(w=>w.x<S.player.x)&&
  S.people.some(w=>w.x>S.player.x));
T('no capture ever',!S.caught);
T('nearest agent 110px',Math.min(...S.people.map(w=>Math.abs(w.x-S.player.x)))===110);
T('no stacked agents at spawn',
  new Set(S.people.map(w=>w.x)).size===7);
/* Edges: the ring still holds, both sides, nobody on the player */
[28,4112].forEach(x=>{
  const e=g.I.create({rng:()=>0.5});e.player.x=x;
  e.people.forEach((w,i)=>w.x=Math.max(40,Math.min(4100,x+[-170,-90,150,300,480,680,900][i])));
  e.t=11.99;runTo(g.I,e,{},10);
  T('edge '+x+' ring both sides, no touch',e.phase==='done'&&!e.caught&&
    e.people.some(w=>w.x<e.player.x)&&e.people.some(w=>w.x>e.player.x)&&
    e.people.every(w=>Math.abs(w.x-e.player.x)>=100));
});
/* Sprinting player, shared engine speeds and real Trace */
S=g.I.create({rng:()=>0.5});const x0=S.player.x;
runTo(g.I,S,{mv:1,sprint:true},6);
T('sprint is engine 296',Math.abs((S.player.x-x0)-g.E.RULES.sprint*6)<15);
T('sprint heat is real Trace, not a fake bar',S.trace>50);
runTo(g.I,S,{mv:1,sprint:true},5.9);
T('people kept up with sprinter',S.people.every(w=>Math.abs(w.x-S.player.x)<=1000));
runTo(g.I,S,{mv:1,sprint:true},10);
T('sprinter scene completes, no capture',S.phase==='done'&&!S.caught);
T('sprinter freeze ring intact',S.people.every(w=>Math.abs(w.x-S.player.x)>=100)&&
  S.people.some(w=>w.x<S.player.x)&&S.people.some(w=>w.x>S.player.x));
S=g.I.create({rng:()=>0.5});runTo(g.I,S,{mv:1},2);
T('walk is engine 182',Math.abs(S.player.x-220-g.E.RULES.walk*2)<10);
/* The objective cannot complete: fastest possible route */
S=g.I.create({rng:()=>0.5});
for(let i=0;i<400&&S.phase==='run';i++)
  g.I.step(S,S.player.x>=3329?{search:true}:{mv:1,sprint:true},0.05);
T('flat-out sprint + hold still cannot get the keycard',
  !S.player.hasObj&&S.phase==='glitch'&&!S.player.searching);
T('keycard math: 10.5s run + 2.1s hold > 12s',
  (3400-71-220)/g.E.RULES.sprint+g.E.RULES.searchTime>12);
/* CODE VISION: engine drain, recharge, Trace, low-charge gate */
S=g.I.create({rng:()=>0.5});
T('code on',g.I.toggleCode(S)===true);
runTo(g.I,S,{},2);
T('code drains 25/s and adds Trace',Math.abs(S.code.charge-50)<2&&S.trace>3.5);
runTo(g.I,S,{},2.2);
T('code empties and switches itself off',!S.code.on&&S.code.charge<5);
T('code needs 25 to restart',g.I.toggleCode(S)===false);
runTo(g.I,S,{},4);
T('code recharges 8/s',S.code.charge>30&&g.I.toggleCode(S)===true);
/* Cameras */
S=g.I.create({rng:()=>0.5});S.player.x=1400;runTo(g.I,S,{},1);
T('camera cone raises Trace and warns',S.trace>2&&
  S.events.some(e=>e.phone==='camera'||e.flash==='⚠ CAM'));
/* SEARCH: hold, empty, decay, nothing-here */
S=g.I.create({rng:()=>0.5});S.player.x=600;
runTo(g.I,S,{search:true},1);
T('search hold progresses, feet planted',S.player.searchP>0.4&&S.player.x===600);
runTo(g.I,S,{},1);
T('released hold decays like Board 1',S.player.searchP<0.4);
runTo(g.I,S,{search:true},2.5);
T('spot searched, EMPTY, no objective',S.spots[0].searched&&!S.player.hasObj&&
  S.events.some(e=>e.flash==='EMPTY'));
S=g.I.create({rng:()=>0.5});g.I.step(S,{search:true},0.05);
T('search with nothing here says so',S.events.some(e=>e.flash==='NOTHING HERE'));
/* HACK: terminal, Trace cut, item room, Operator */
S=g.I.create({rng:()=>0.5});S.player.x=820;S.trace=60;
runTo(g.I,S,{search:true},2.6);
T('terminal hacked',S.terms[0].hacked&&S.hacks===1);
T('hack cuts Trace 22 and points to the room',S.trace<45&&
  S.events.some(e=>/KEYCARD → BREAK/.test(e.flash||''))&&
  S.events.some(e=>e.phone==='hacked'));
/* HIDE: door only, behind it, movement comes out */
S=g.I.create({rng:()=>0.5});
T('no hiding in the open',g.I.toggleHide(S)===false&&
  S.events.some(e=>e.flash==='NO HIDING HERE'));
S.player.x=520;
T('hide at a door snaps behind it',g.I.toggleHide(S)===true&&
  S.player.hidden&&S.player.x===500);
g.I.step(S,{mv:1},0.05);
T('moving comes out',!S.player.hidden);
/* THROW: 2 basic, nearest ordinary person investigates, then clears */
S=g.I.create({rng:()=>0.5});
T('throw one',g.I.throwDecoy(S)===true&&S.throws===1&&!!S.proj);
runTo(g.I,S,{},0.5);
T('decoy lands as noise ahead',!!S.noise&&S.noise.x===520&&!!S.noiseBy);
const inv=S.noiseBy,invX=inv.x;
T('investigator is the nearest person',
  S.people.every(w=>Math.abs(w.x-520)>=Math.abs(invX-520)-40));
runTo(g.I,S,{},3);
T('person checks the noise and it clears',!S.noise&&Math.abs(inv.x-520)<160);
T('throw two',g.I.throwDecoy(S)===true&&S.throws===0);
runTo(g.I,S,{},0.6);
T('no third decoy',g.I.throwDecoy(S)===false&&
  S.events.some(e=>e.engine==='noDecoys'));
S=g.I.create({rng:()=>0.5});S.player.hidden=true;
T('no throw from behind a door',g.I.throwDecoy(S)===false&&S.throws===2);
/* Every live state at the trigger cancels/reveals cleanly */
[['hidden',s=>{s.player.x=500;s.player.hidden=true}],
 ['searching',s=>{s.player.x=600;s.player.searching=true;s.player.searchP=0.7;
   s.player.searchTarget=s.spots[0]}],
 ['code',s=>{s.code.on=true}],
 ['throw flight',s=>{g.I.throwDecoy(s)}],
 ['noise out',s=>{g.I.throwDecoy(s);runTo(g.I,s,{},0.5)}]
].forEach(([name,setup])=>{
  const e=g.I.create({rng:()=>0.5});setup(e);e.t=11.99;
  g.I.step(e,{search:true},0.05);
  T(name+' at trigger: clean reveal',e.phase==='glitch'&&!e.player.hidden&&
    !e.player.searching&&e.player.searchP===0&&!e.code.on&&!e.proj&&!e.noise&&
    e.people.every(w=>w.agent));
  runTo(g.I,e,{},10);
  T(name+' at trigger: scene still completes, no capture',
    e.phase==='done'&&!e.caught&&
    e.people.every(w=>Math.abs(w.x-e.player.x)>=100));
});
/* Reduced motion */
S=g.I.create({rng:()=>0.5,reduced:true});runTo(g.I,S,{},12.1);
const t0=S.t;runTo(g.I,S,{},10);
T('reduced motion short version',S.phase==='done'&&S.t-t0<8);
/* Operator copy */
T('explains simulation',/simulation/.test(g.I.LINES.join(' '))&&/None of that was real/.test(g.I.LINES.join(' ')));
T('explains Board 2 purpose',/Files\. Terminal\. Code\. Capability/.test(g.I.LINES.join(' ')));
T('aligns rebuild storyline',/rebuild it/.test(g.I.LINES.join(' ')));
T('no borrowed names',!/Matrix|Neo|Morpheus|Smith/.test(g.I.LINES.join(' ')));

/* ---------- the shell in the DOM ---------- */
g=make();g.B.open();
T('Board 1 shell classes',!!g.one('game-hud')&&!!g.one('hud-top')&&
  !!g.one('game-wrap')&&!!g.one('touch-controls')&&!!g.one('pause-menu')&&
  !!g.one('trace-wrap')&&g.cls('tc-cluster').length===2);
T('controls over the canvas, not in layout flow',
  g.one('touch-controls').parent===g.one('game-wrap')&&
  g.one('b2i-canvas').parent===g.one('game-wrap'));
T('overlays all present',!!g.one('b2i-rotate')&&!!g.one('b2i-searchWrap')&&
  !!g.one('b2i-codeWrap')&&!!g.one('b2i-phoneHud')&&!!g.one('b2i-termHud')&&
  !!g.one('b2i-howtoBtn')&&!!g.one('b2i-howtoBrief'));
T('HUD like floor 1',/L1 · OFFICE/.test(g.text())&&/◎ FIND KEYCARD/.test(g.text())&&
  /TRACE/.test(g.text())&&!!g.btn('❚❚')&&!!g.btn('RESTART')&&!!g.btn('EXIT'));
T('button row like floor 1',['◀','▶','CODE','RUN','SEARCH','HIDE','THROW']
  .every(t=>!!g.btn(t)));
T('progress list',/▢ ⚡0\/4 ◉2/.test(g.one('b2i-objList').textContent));
T('Operator phone rings at the start',
  !g.one('b2i-phoneHud')._cls.has('hidden')&&
  /CODE vision/.test(g.one('b2i-phoneBody').textContent));
fire(g.one('b2i-phoneHud'),'pointerdown',{pointerId:1});
T('phone tap dismisses',g.one('b2i-phoneHud')._cls.has('hidden'));
/* Resize/DPR: Board 1's rule, number for number */
T('canvas is stage x DPR, capped at 2',
  g.one('b2i-canvas').width===1600&&g.one('b2i-canvas').height===600&&
  g.handle().view.floor===236);
g.one('game-wrap')._rect={left:0,top:0,width:1000,height:400};
g.root.devicePixelRatio=1.5;g.winFire('resize');
T('resize re-sizes bitmap, transform and floor',
  g.one('b2i-canvas').width===1500&&g.one('b2i-canvas').height===600&&
  g.handle().view.w===1000&&g.handle().view.floor===336&&
  JSON.stringify(g.one('b2i-canvas')._transform)==='[1.5,0,0,1.5]');
g.one('game-wrap')._rect={left:0,top:0,width:200,height:200};
g.root.devicePixelRatio=3;g.winFire('resize');
T('Board 1 minimums and DPR cap',g.handle().view.w===300&&
  g.handle().view.h===260&&g.one('b2i-canvas').width===600);
/* Touch: holds, multi-touch, sprint */
g=make();g.B.open();
fire(g.btn('▶'),'pointerdown',{pointerId:1});
fire(g.btn('▶'),'pointerdown',{pointerId:2});
g.frames(20);
const moved=g.S().player.x;
T('touch hold walks',moved>350);
fire(g.btn('▶'),'pointerup',{pointerId:1});
g.frames(10);
T('second finger still holds it',g.S().player.x>moved+50);
fire(g.btn('▶'),'pointerup',{pointerId:2});
fire(g.btn('▶'),'pointerdown',{pointerId:3});
fire(g.btn('RUN'),'pointerdown',{pointerId:4});
const sx=g.S().player.x;g.frames(20);
T('RUN hold sprints',g.S().player.x-sx>250&&g.S().player.sprinting);
/* Touch CODE: pointerdown fires once, the click after is swallowed */
g=make();g.B.open();
fire(g.btn('CODE'),'pointerdown',{pointerId:1});g.btn('CODE').click();
T('CODE button on, exactly once',g.S().code.on&&g.btn('CODE')._cls.has('held'));
g.frames(20);
T('CODE bar drains on screen',parseFloat(g.one('b2i-codeBar').style.width)<80);
/* Touch SEARCH / HACK / HIDE / THROW */
g=make();g.B.open();g.S().player.x=600;g.frames(1);
T('SEARCH button lights at a spot',g.btn('SEARCH')._cls.has('ready'));
fire(g.btn('SEARCH'),'pointerdown',{pointerId:1});g.frames(50);
T('held SEARCH searches the spot',g.S().spots[0].searched);
g=make();g.B.open();g.S().player.x=820;g.frames(1);
T('button becomes HACK at a terminal',!!g.btn('HACK'));
fire(g.btn('HACK'),'pointerdown',{pointerId:1});g.frames(20);
T('terminal overlay while hacking',!g.one('b2i-termHud')._cls.has('hidden')&&
  /MERIDIAN/.test(g.one('b2i-termHud').textContent));
g.frames(40);
T('held HACK hacks it',g.S().terms[0].hacked&&/⚡1\/4/.test(g.one('b2i-objList').textContent));
g=make();g.B.open();g.S().player.x=500;g.frames(1);
T('HIDE button lights at a door',g.btn('HIDE')._cls.has('ready'));
fire(g.btn('HIDE'),'pointerdown',{pointerId:1});
T('HIDE button hides',g.S().player.hidden);
fire(g.btn('HIDE'),'pointerdown',{pointerId:1});
T('HIDE button comes out',!g.S().player.hidden);
fire(g.btn('THROW'),'pointerdown',{pointerId:1});g.frames(12);
T('THROW button throws a real decoy',g.S().throws===1&&!!g.S().noise&&
  /◉1/.test(g.one('b2i-objList').textContent));
/* Pause holds the 12s timer; restart restarts the illusion */
g=make();g.B.open();g.frames(40);
const tPaused=g.S().t;
g.btn('❚❚').click();g.frames(300);
T('pause menu up, timer held',!g.one('pause-menu')._cls.has('hidden')&&
  g.S().t===tPaused&&g.S().phase==='run');
g.btn('▶ RESUME').click();g.frames(10);
T('resume runs again',g.S().t>tPaused);
g.S().player.x=2000;g.S().throws=0;
g.btn('RESTART').click();
T('HUD restart restarts the illusion',g.S().t===0&&g.S().player.x===220&&
  g.S().throws===2&&g.S().phase==='run');
g.frames(40);g.btn('❚❚').click();
g.btns('RESTART')[1].click();
T('pause restart too, unpaused',g.S().t===0&&!g.handle().paused());
/* How to Play pauses, closes back to where you were */
g=make();g.B.open();g.frames(20);
const tHowto=g.S().t;
g.one('b2i-howtoBtn').click();g.frames(200);
T('How to Play opens and holds the timer',
  !g.one('b2i-howtoBrief')._cls.has('hidden')&&g.S().t===tHowto&&
  /HOW TO PLAY/.test(g.one('b2i-howtoBrief').textContent));
g.tapKey('KeyR');
T('R under the briefing cannot restart',g.S().t===tHowto&&g.handle().howtoOpen());
g.btn('▶ BACK TO THE FLOOR').click();g.frames(5);
T('close returns to play',g.S().t>tHowto&&!g.handle().paused());
g.btn('❚❚').click();
g.btns('☎ OPERATOR // HOW TO PLAY')[1].click();
T('briefing from pause, one dialog at a time',
  g.handle().howtoOpen()&&g.one('pause-menu')._cls.has('hidden'));
g.btn('▶ BACK TO THE FLOOR').click();
T('close returns to the pause menu',g.handle().paused()&&
  !g.one('pause-menu')._cls.has('hidden'));
/* The real briefing is cloned, ids stripped */
{const src=new El('div');src.id='howtoBrief';src.className='hidden';
 const inner=new El('div');inner.className='howto-brief-box';
 inner.appendChild(Object.assign(new El('b'),{_text:'HOW TO PLAY — REAL'}));
 const close=new El('button');close.id='howtoClose';close._text='▶ BACK TO THE FLOOR';
 inner.appendChild(close);src.appendChild(inner);
 g=make('runnerM',false,null,{ids:{howtoBrief:src}});g.B.open();
 T('briefing cloned from Board 1, no duplicate ids',
   /HOW TO PLAY — REAL/.test(g.one('b2i-howtoBrief').textContent)&&
   walk(g.one('b2i-howtoBrief')).every(e=>!e.id));
 g.one('b2i-howtoBtn').click();g.btn('▶ BACK TO THE FLOOR').click();
 T('cloned close works',!g.handle().howtoOpen());}
/* Rotate hint blocks like Board 1 */
g=make('runnerM',false,null,{rotate:true});g.B.open();g.frames(100);
T('portrait rotate hint holds the timer',g.S().t===0);
/* Keyboard: every Board 1 key */
g=make();g.B.open();
g.key('ArrowRight');g.key('ShiftLeft');g.frames(20);
T('arrows + Shift sprint',g.S().player.x>450&&g.S().player.sprinting);
g.key('ArrowRight',false);g.key('ShiftLeft',false);
g.tapKey('KeyC');T('C code vision',g.S().code.on);
g.tapKey('KeyV');T('V code vision off',!g.S().code.on);
g.tapKey('KeyF');T('F throws',g.S().throws===1);
g.S().player.x=500;g.tapKey('ArrowDown');
T('Down hides',g.S().player.hidden);
g.tapKey('KeyS');T('S comes out',!g.S().player.hidden);
g.S().player.x=600;g.key('KeyE');g.frames(50);g.key('KeyE',false);
T('hold E searches',g.S().spots[0].searched);
g.key('KeyA');g.frames(10);g.key('KeyA',false);
T('A walks left',g.S().player.x<600);
g.tapKey('Escape');
T('Esc pauses, Board 2 does not close over it',
  g.handle().paused()&&g.box()._cls.has('b2-illusion')&&
  !g.box()._cls.has('hidden'));
g.tapKey('KeyP');T('P resumes',!g.handle().paused());
g.tapKey('KeyR');T('R restarts the illusion',g.S().t===0&&g.S().player.x===220);

/* ---------- the double Operator popup ---------- */
[['CONTINUE tap',x=>{
    const story=x.body.children.find(e=>e._cls.has('xtrix-story'));
    story.querySelector('.xtrix-story-btn').click();}],
 ['tap anywhere',x=>{
    x.body.children.find(e=>e._cls.has('xtrix-story')).click();}],
 ['double CONTINUE',x=>{
    const b=x.body.children.find(e=>e._cls.has('xtrix-story'))
      .querySelector('.xtrix-story-btn');b.click();b.click();}]
].forEach(([name,act])=>{
  const x=make();let opens=0;
  x.Story.transition(1,2,()=>{opens++;x.B.open()});
  act(x);
  T(name+': Board 2 opened exactly once',opens===1&&x.box()._cls.has('b2-illusion'));
  T(name+': one illusion loop',x.rafs.size===1);
  x.frames(700);
  T(name+': exactly one Operator card',x.cls('b2-ill-operator').length===1);
  for(let i=0;i<4;i++){const b=x.btn('NEXT ▶')||x.btn('THE CHAIR ▶');if(b)b.click()}
  T(name+': normal Chair hub afterward',
    x.box()._cls.has('b2-ship')&&/BOARD 2 — THE CHAIR/.test(x.text()));
});
g=make();g.B.open();
const live=g.handle();
g.B.open();g.B.returnToChair(1);
T('second Board 2 open refused mid-illusion',g.handle()===live&&g.rafs.size===1);
T('second play() returns the live illusion',g.I.play(g.box(),{})===live);
g.frames(700);
T('still one Operator card',g.cls('b2-ill-operator').length===1);
g.B.open();
T('open over the card refused too',g.cls('b2-ill-operator').length===1);

/* Entry paths: direct, Board 1 clear, Board 3 return */
[['direct',x=>x.B.open()],['board1 clear',x=>x.B.returnToChair(1)],
 ['board3 return',x=>x.B.returnToChair(3)]].forEach(([name,fn])=>{
  const x=make();fn(x);
  T(name+' first entry plays illusion',x.box()._cls.has('b2-illusion'));
  T(name+' looks like normal board',/◎ FIND KEYCARD/.test(x.text())&&
    /TRACE/.test(x.text())&&!!x.btn('RUN')&&!!x.one('game-hud'));
});
/* Full play-through, both Runners, flag only on completion */
['runnerM','runnerF'].forEach(runner=>{
  g=make(runner);g.B.open();
  T(runner+' entry, selection kept',g.box()._cls.has('b2-illusion')&&
    g.S().runner===runner);
  g.frames(100);
  T(runner+' flag not set mid-scene',!g.store[g.I.KEY]);
  g.frames(600);
  T(runner+' operator card after code',g.cls('b2-ill-operator').length===1);
  T(runner+' operator first line',/None of that was real/.test(g.text()));
  T(runner+' flag not set before explanation ends',!g.store[g.I.KEY]);
  for(let i=0;i<4;i++){const b=g.btn('NEXT ▶')||g.btn('THE CHAIR ▶');if(b)b.click()}
  T(runner+' lands in current Chair',g.box()._cls.has('b2-ship')&&
    /BOARD 2 — THE CHAIR/.test(g.text()));
  T(runner+' flag set on completion',!!g.store[g.I.KEY]);
});
g.B.close();g.B.open();
T('second entry straight to Chair',g.box()._cls.has('b2-ship')&&!g.box()._cls.has('b2-illusion'));
g.B.returnToChair(1);
T('later return also skips',g.box()._cls.has('b2-ship'));
/* Quit mid-illusion keeps it, from HUD and from pause */
g=make();g.B.open();g.frames(40);g.btn('EXIT').click();
T('quit mid-scene no flag',!g.store[g.I.KEY]&&!g.handle());
g.B.open();
T('illusion replays after quit',g.box()._cls.has('b2-illusion'));
g.btn('❚❚').click();g.btn('QUIT TO SHIP').click();
T('pause quit keeps it unseen',!g.store[g.I.KEY]);
g.B.open();
T('and it replays again',g.box()._cls.has('b2-illusion')&&g.rafs.size===1);
/* Existing save without flag sees it once */
g=make('runnerM',false,{'xtrix-board2-v1':JSON.stringify({v:1,done:['files']})});
g.B.open();
T('existing save sees it once',g.box()._cls.has('b2-illusion'));
/* Wiring and shared CSS, Board 1 rules intact */
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8'),
  sw=fs.readFileSync(path.join(R,'sw.js'),'utf8'),
  main=fs.readFileSync(path.join(R,'css/main.css'),'utf8'),
  b2css=fs.readFileSync(path.join(R,'css/board2.css'),'utf8'),
  ill=fs.readFileSync(path.join(R,'js/board2-illusion.js'),'utf8'),
  game=fs.readFileSync(path.join(R,'js/game.js'),'utf8');
T('script loaded before board2',idx.indexOf('board2-illusion.js')<idx.indexOf('js/board2.js'));
T('precached',sw.includes('js/board2-illusion.js'));
const v=(sw.match(/jack-in-(v\d+)/)||[])[1];
T('version display matches SW',!!v&&idx.includes('VERSION '+v));
T('shared main.css rules, not lookalike',
  main.includes('#objText,.b3-objText,.b2i-objText')&&
  main.includes('#phoneHud,.b3-phoneHud,.b2i-phoneHud')&&
  main.includes('#termHud,.b3-termHud,.b2i-termHud')&&
  main.includes('#codeWrap,.b3-codeWrap,.b2i-codeWrap')&&
  main.includes('#searchWrap,.b3-searchWrap,.b2i-searchWrap')&&
  main.includes('#rotateHint,.b2i-rotate'));
T('no old fixed-bitmap illusion CSS left',
  !b2css.includes('b2-ill-controls')&&!b2css.includes('b2-ill-stage')&&
  !b2css.slice(b2css.indexOf('Board 2 illusion')).includes('object-fit:contain'));
T('resize rule is Board 1 verbatim',
  ['Math.max(300,Math.floor(r.width))','Math.max(260,Math.floor(r.height))',
   'Math.min(2,window.devicePixelRatio||1)'].every(s=>game.includes(s))&&
  ill.includes('Math.max(300,Math.floor(r.width))')&&
  ill.includes('Math.max(260,Math.floor(r.height))')&&
  ill.includes('Math.min(2,root.devicePixelRatio||1)')&&
  ill.includes('V.floor=h-64')&&game.includes('FLOOR=h-64'));
T('engine owns the numbers, no copies',
  ill.includes('e.updateTrace(S,dt')&&ill.includes('e.updateCode(S,dt)')&&
  ill.includes('E().throwDecoy(S)')&&ill.includes('e.RULES.searchTime')&&
  !/walk:182|sprint:296|agentChase:297/.test(ill));
T('Board 1 game.js not rewired for the illusion',
  !game.includes('b2i')&&!game.includes('Illusion'));
console.log('board2-illusion '+pass+'/'+(pass+fail.length)+(fail.length?' FAIL '+fail.join('; '):''));
process.exit(fail.length?1:0);
