/* XTRIX Board 2 illusion (D.L., Dec 15 2026): normal board, at
   about 10-15s all NPCs turn to Agents, close in, freeze, code
   flows down, into the Chair. First entry only. */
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
  removeAttribute(k){delete this.attrs[k]}
  addEventListener(n,f){(this.listeners[n]=this.listeners[n]||[]).push(f)}
  removeEventListener(){}
  getBoundingClientRect(){return{left:0,top:0,width:800,height:300}}
  getContext(){const noop=()=>{};return new Proxy({createLinearGradient:()=>({addColorStop:noop})},
    {get:(o,k)=>k in o?o[k]:noop,set:()=>true})}
  click(e){(this.listeners.click||[]).forEach(f=>f(Object.assign({target:this},e||{})))}
}
function walk(e,out){out=out||[];if(!e)return out;out.push(e);e.children.forEach(c=>walk(c,out));return out}
function make(runner,reduced,stored){
  const body=new El('body');let rafCb=null;
  const document={body,head:new El('head'),readyState:'complete',documentElement:{},
    createElement:t=>new El(t),getElementById:()=>null,addEventListener:()=>{},removeEventListener:()=>{}};
  const store=stored||{};
  const characters={runnerId:()=>runner||'runnerM',
    runner:()=>({callsign:runner==='runnerF'?'RUNNER-02':'RUNNER-01'})};
  const root={document,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v)},
    matchMedia:()=>({matches:!!reduced}),XtrixCharacters:characters,
    JackSave:{boardDone:n=>n===1,best:()=>null},XtrixSfx:{play:()=>{}},
    requestAnimationFrame:cb=>{rafCb=cb;return 1},cancelAnimationFrame:()=>{rafCb=null}};
  const sb={window:root,document,localStorage:root.localStorage,console,setTimeout,clearTimeout,
    Promise,XtrixCharacters:characters,JackSave:root.JackSave};
  root.window=root;vm.createContext(sb);
  ['js/runner-engine.js','js/board2-illusion.js','js/capabilities.js','js/board2.js']
    .forEach(f=>vm.runInContext(fs.readFileSync(path.join(R,f),'utf8'),sb));
  const box=()=>body.children[0];
  return{B:root.XtrixBoard2,I:root.XtrixBoard2Illusion,E:root.XtrixRunner,store,box,
    text:()=>box()?box().textContent:'',
    btn:t=>walk(box()).find(e=>e.tagName==='BUTTON'&&e._text===t),
    cls:c=>walk(box()).filter(e=>e._cls.has(c)),
    frames:(n,start)=>{let t=start||0;for(let i=0;i<n&&rafCb;i++){const cb=rafCb;rafCb=null;t+=50;cb(t)}return t}};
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
/* Idle player */
let S=g.I.create({rng:()=>0.5});
T('seven people',S.people.length===7);
T('no host, no agent at start',!S.agent&&S.people.every(w=>!w.agent));
let ph=runTo(g.I,S,{},11.9);
T('still normal before trigger',S.phase==='run'&&S.people.every(w=>!w.agent));
T('people around idle player',S.people.every(w=>Math.abs(w.x-S.player.x)<=900));
T('trace never punishes',S.trace<10);
runTo(g.I,S,{},0.2);
T('all NPCs turn to Agents',S.phase==='glitch'&&S.people.every(w=>w.agent));
ph=runTo(g.I,S,{},10);
T('sequence closes, freezes, code, done',
  JSON.stringify(ph.map(p=>p[0]))===JSON.stringify(['close','freeze','code','done']));
T('freeze before touch',S.people.every(w=>Math.abs(w.x-S.player.x)>=100));
T('agents both sides',S.people.some(w=>w.x<S.player.x)&&S.people.some(w=>w.x>S.player.x));
T('no capture ever',!S.caught);
T('nearest agent 110px',Math.min(...S.people.map(w=>Math.abs(w.x-S.player.x)))===110);
/* Sprinting player, shared engine speeds */
S=g.I.create({rng:()=>0.5});const x0=S.player.x;
runTo(g.I,S,{mv:1,sprint:true},11.9);
T('sprint is engine 296',Math.abs((S.player.x-x0)-g.E.RULES.sprint*11.9)<25);
T('people kept up with sprinter',S.people.every(w=>Math.abs(w.x-S.player.x)<=950));
runTo(g.I,S,{mv:1,sprint:true},10);
T('sprinter scene completes',S.phase==='done'&&!S.caught);
T('sprinter freeze ring intact',S.people.every(w=>Math.abs(w.x-S.player.x)>=100));
S=g.I.create({rng:()=>0.5});runTo(g.I,S,{mv:1},2);
T('walk is engine 182',Math.abs(S.player.x-900-g.E.RULES.walk*2)<10);
/* Reduced motion */
S=g.I.create({rng:()=>0.5,reduced:true});runTo(g.I,S,{},12.1);
const t0=S.t;runTo(g.I,S,{},10);
T('reduced motion short version',S.phase==='done'&&S.t-t0<8);
/* Operator copy */
T('explains simulation',/simulation/.test(g.I.LINES.join(' '))&&/None of that was real/.test(g.I.LINES.join(' ')));
T('explains Board 2 purpose',/Files\. Terminal\. Code\. Capability/.test(g.I.LINES.join(' ')));
T('aligns rebuild storyline',/rebuild it/.test(g.I.LINES.join(' ')));
T('no Matrix names',!/Matrix|Neo|Morpheus|Smith/.test(g.I.LINES.join(' ')));
/* Entry paths: direct, Board 1 clear, Board 3 return */
[['direct',x=>x.B.open()],['board1 clear',x=>x.B.returnToChair(1)],
 ['board3 return',x=>x.B.returnToChair(3)]].forEach(([name,fn])=>{
  const x=make();fn(x);
  T(name+' first entry plays illusion',x.box()._cls.has('b2-illusion'));
  T(name+' looks like normal board',/REACH THE ELEVATOR/.test(x.text())&&/TRACE/.test(x.text())&&!!x.btn('RUN'));
});
/* Full play-through, flag only on completion, then straight to Chair */
g=make('runnerF');g.B.open();
T('female runner entry',g.box()._cls.has('b2-illusion'));
g.frames(100);
T('flag not set mid-scene',!g.store[g.I.KEY]);
g.frames(600,5000);
T('operator card after code',g.cls('b2-ill-operator').length===1);
T('operator first line',/None of that was real/.test(g.text()));
T('flag not set before explanation ends',!g.store[g.I.KEY]);
for(let i=0;i<4;i++){const b=g.btn('NEXT ▶')||g.btn('THE CHAIR ▶');if(b)b.click()}
T('lands in current Chair',g.box()._cls.has('b2-ship')&&/BOARD 2 — THE CHAIR/.test(g.text()));
T('flag set on completion',!!g.store[g.I.KEY]);
g.B.close();g.B.open();
T('second entry straight to Chair',g.box()._cls.has('b2-ship')&&!g.box()._cls.has('b2-illusion'));
g.B.returnToChair(1);
T('later return also skips',g.box()._cls.has('b2-ship'));
/* Quit mid-illusion keeps it */
g=make();g.B.open();g.frames(40);g.btn('EXIT').click();
T('quit mid-scene no flag',!g.store[g.I.KEY]);
g.B.open();
T('illusion replays after quit',g.box()._cls.has('b2-illusion'));
/* Existing save without flag sees it once */
g=make('runnerM',false,{'xtrix-board2-v1':JSON.stringify({v:1,done:['files']})});
g.B.open();
T('existing save sees it once',g.box()._cls.has('b2-illusion'));
/* Wiring */
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8'),sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
T('script loaded before board2',idx.indexOf('board2-illusion.js')<idx.indexOf('js/board2.js'));
T('precached',sw.includes('js/board2-illusion.js'));
T('v117',idx.includes('VERSION v117')&&sw.includes('jack-in-v117'));
console.log('board2-illusion '+pass+'/'+(pass+fail.length)+(fail.length?' FAIL '+fail.join('; '):''));
process.exit(fail.length?1:0);
