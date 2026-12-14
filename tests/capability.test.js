/* XTRIX CAPABILITY black-room runtime tests: node tests/capability.test.js
   Fake DOM, no dependencies: plays the real js/board2.js end to end. */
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
function make(runner,reduced,stored){
  const body=new El('body');
  const document={body,head:new El('head'),readyState:'complete',documentElement:{},
    createElement:t=>new El(t),getElementById:()=>null,addEventListener:()=>{}};
  const store=stored||{};
  const characters={runnerId:()=>runner,
    runner:()=>({callsign:runner==='runnerF'?'RUNNER-02':'RUNNER-01'})};
  const sprite=s=>({src:'data:image/webp;base64,'+s});
  const root={document,localStorage:{getItem:k=>store[k]||null,
      setItem:(k,v)=>store[k]=String(v)},
    matchMedia:()=>({matches:!!reduced}),XtrixCharacters:characters,
    JackSave:{boardDone:()=>true},
    XtrixRunnerSprites:{runnerM:{idle:sprite('M-IDLE'),crouch:sprite('M-CROUCH')},
      runnerF:{idle:sprite('F-IDLE'),crouch:sprite('F-CROUCH')}},
    XtrixAgentSprites:{idle:sprite('A-IDLE'),walk:sprite('A-WALK'),chase:sprite('A-CHASE')},
    XtrixPropSprites:{hideDoorOffice:sprite('DOOR'),decoy:sprite('PUCK')}};
  const sb={window:root,document,localStorage:root.localStorage,console,
    setTimeout,clearTimeout,Promise,XtrixCharacters:characters,JackSave:root.JackSave};
  root.window=root;vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(R,'js/board2.js'),'utf8'),sb);
  const box=()=>body.children[0];
  return{B:root.XtrixBoard2,store,box,
    all:()=>walk(box()),
    cls:c=>walk(box()).filter(e=>e._cls.has(c)),
    btn:t=>walk(box()).find(e=>e.tagName==='BUTTON'&&e._text===t),
    text:()=>box().textContent};
}
/* Male Runner: cinematic intro, every scene, tap the dark to throw. */
let g=make('runnerM',false);
g.B.open();g.B.start('build');
T('black room class',g.box()._cls.has('b2-capability'));
T('intro: runner in the dark, with reflection',g.cls('cap-intro-scene').length===1&&
  g.cls('cap-runner')[0].src.endsWith('M-IDLE')&&
  g.cls('cap-reflection')[0].src.endsWith('M-IDLE')&&g.text().includes('Black room. Just you.'));
T('intro has EXIT and SKIP',!!g.btn('EXIT')&&!!g.btn('SKIP'));
g.cls('cap-intro-scene')[0].click();
T('tap advances the Operator line',g.text().includes('Nothing in here can touch you'));
g.cls('cap-intro-scene')[0].click();g.cls('cap-intro-scene')[0].click();
T('HIDE scene with door and Agent holograms',g.cls('cap-hide').length===1&&
  g.cls('cap-door')[0].src.endsWith('DOOR')&&g.cls('cap-agent')[0].src.endsWith('A-CHASE'));
T('HIDE panel carries the real rules',g.text().includes('BYPASS 4s+ · TRACE −35')&&
  g.text().includes('EXIT GRACE 2.8s'));
g.btn('Stand still').click();
T('wrong answer teaches, stays in the room',g.cls('cap-hide').length===1&&
  g.text().includes('No game over'));
g.btn('Hide behind the door').click();
T('HIDE after: he walked past, Runner hidden',g.cls('is-after').length===1&&
  g.text().includes('HE WALKED PAST')&&g.cls('cap-runner')[0].src.endsWith('M-CROUCH'));
g.btn('CONTINUE ▶').click();
T('CODE scene: real nodes, item never marked',g.cls('cap-code').length===1&&
  g.cls('cap-node').length===6&&g.text().includes('TERMINAL')&&
  g.text().includes('THE ITEM IS NEVER MARKED')&&g.text().includes('TRACE +1.5/s'));
g.btn('Data nodes and the code').click();g.btn('CONTINUE ▶').click();
T('THROW scene: basic level 1, trap gate, puck',g.cls('cap-throw').length===1&&
  g.text().includes('LEVEL 1 · BASIC')&&g.text().includes('PASS IT · TRAP')&&g.text().includes('2 DECOYS A FLOOR')&&
  g.cls('cap-puck')[0].src.endsWith('PUCK'));
g.btn('Level 1 — from the start').click();g.btn('CONTINUE ▶').click();
T('NOISE scene: trajectory, rings, Agent',g.cls('cap-noise').length===1&&
  g.cls('cap-arc').length===1&&g.cls('cap-noise-rings').length===1&&g.cls('cap-agent').length===1);
g.btn('Investigates the noise').click();g.btn('CONTINUE ▶').click();
T('TRAP scene: nearest door, 3s',g.cls('cap-trap').length===1&&
  g.text().includes('CONTACT → NEAREST DOOR')&&g.cls('cap-count')[0]._text==='3s');
g.btn('Behind the nearest door, 3s').click();g.btn('CONTINUE ▶').click();
T('POINT-BLANK scene (v87)',g.cls('cap-pointblank').length===1&&
  g.text().includes('FASTER RUN')&&g.text().includes('LOCKED UNTIL FURTHER NOTICE'));
g.btn('Traps him anyway').click();g.btn('CONTINUE ▶').click();
T('final scene is tappable',g.cls('cap-live').length===1&&g.cls('cap-tappable').length===1&&
  g.text().includes('TAP THE DARK TO THROW'));
g.cls('cap-scene')[0].click({clientX:100}); /* left side: face left, fixed throw */
T('tap throws the way the Runner faces',g.B._state().session.capThrow.dir===-1&&
  g.cls('cap-throw-flight').length===1&&!!g.btn('SKIP DEMO'));
g.btn('SKIP DEMO').click();
T('demo ends trapped behind the door',g.cls('cap-throw-trapped').length===1&&
  g.cls('cap-door').length===1&&g.text().includes('TRAPPED — 3s. RUN.'));
g.btn('BACK TO THE CHAIR').click();
const saved=JSON.parse(g.store['xtrix-board2-v1']);
T('same save key and build id, no page made',saved.done.join()==='build'&&saved.signal===null);
T('back at the Chair hub',g.box()._cls.has('b2-ship'));
/* Female Runner, reduced motion, SKIP: straight through, instant throw. */
g=make('runnerF',true);
g.B.open();g.B.start('build');
T('female Runner in the middle',g.cls('cap-runner')[0].src.endsWith('F-IDLE'));
g.btn('SKIP').click();
T('skip lands on step 1',g.cls('cap-hide').length===1);
['Hide behind the door','Data nodes and the code','Level 1 — from the start',
 'Investigates the noise','Behind the nearest door, 3s','Traps him anyway'].forEach(a=>{
  g.btn(a).click();g.btn('CONTINUE ▶').click();});
g.btn('THROW').click();
T('reduced motion: no flight, result at once',g.cls('cap-throw-trapped').length===1&&
  !!g.btn('BACK TO THE CHAIR'));
g.btn('BACK TO THE CHAIR').click();
T('reduced-motion run completes',JSON.parse(g.store['xtrix-board2-v1']).done.join()==='build');
/* An older local signal is never deleted by the new room. */
const old={'xtrix-board2-v1':JSON.stringify({v:1,done:['files'],
  signal:{name:'RUNNER-01',line:'old line',button:'RUN',color:'#37e0ff',localOnly:true}})};
g=make('runnerM',true,old);g.B.open();
T('older local data preserved',g.B._state().progress.signal.line==='old line'&&
  g.B._state().progress.done.join()==='files');
T('no signal page UI in the hub',!/SIGNAL PAGE|signal page is saved/.test(g.text()));
/* The other three programs still render their own stages. */
[['files','b2-stage-files'],['terminal','b2-stage-terminal'],['code','b2-stage-code']]
.forEach(([id,cls])=>{delete g.store['xtrix-chair-visit'];g.B.start(id);T(id+' stage untouched',g.cls(cls).length===1&&
  !g.box()._cls.has('b2-capability'))});
console.log('capability '+pass+'/'+(pass+fail.length)+(fail.length?' FAIL: '+fail.join('; '):''));
process.exit(fail.length?1:0);
