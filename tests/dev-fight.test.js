/* XTRIX DEV test fight (D.L., Dec 16 2026): a small original
   belt-scrolling training simulation, admin only and session only.

   Runtime wherever it is feasible: the pure simulation in
   js/dev-fight.js is created, stepped and fought for real -
   lanes, the three-hit combo, kick, jump kick, block, grab and
   throw, enforcer AI, waves, win and lose - and the phone UI runs
   against a fake DOM with a hand-driven clock (touch holds,
   multi-touch, keys, pause, restart, exit back to DEV, admin
   revoked mid-fight). Storage is both scanned for and faked with
   a counter that must stay at zero.

   Static only where runtime is unreasonable: phone CSS, the v130
   version/cache/precache, script order, and "no other game's
   names". Admin itself (server profile to XtrixDevTest.canUse)
   is the devtools suite's job; here canUse is the switch and
   every API must refuse when it is off. No real browser or phone
   is involved, so feel still needs D.L.'s phone. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
const read=f=>fs.readFileSync(path.join(R,f),'utf8');

/* ---------- the admin switch and the selected Runner ---------- */
let admin=false,selected='runnerM',storageTouches=0;
global.XtrixDevTest={canUse:()=>admin};
global.XtrixCharacters={runnerId:()=>selected};
global.localStorage={getItem(){storageTouches++;return null},
  setItem(){storageTouches++},removeItem(){storageTouches++}};
delete global.XtrixFightArt;
const F=require(path.join(R,'js/dev-fight.js'));
function run(S,sec,input){
  let left=sec;
  while(left>0){const d=Math.min(left,.05);F.step(S,d,input||{});left-=d;}
  return S;
}
function until(S,fn,sec,input){
  let t=0;
  while(t<(sec||4)&&!fn()){F.step(S,.02,input||{});t+=.02;}
  return fn();
}
/* one enforcer, lined up, in no hurry to hit back */
function duel(opts={}){
  const S=F.create(opts.create||{}),p=S.player,e=S.enemies[0];
  S.enemies=opts.keepBoth?S.enemies:[e];
  p.x=640;p.y=438;p.face=1;
  Object.assign(e,{x:720,y:438,side:1,mode:'chase',cooldown:99,
    hp:100,maxHp:100},opts.enemy||{});
  S.attackGap=99;S.events.length=0;
  return {S,p,e};
}

/* ================= admin gate: every API refuses ================= */
T('guest/ordinary/Freed: create refuses',F.create()===null);
T('step refuses',F.step({player:{}},.1,{})===null);
T('action refuses',F.action({status:'fighting',player:{mode:'free'}},'punch')===false);
T('artPose refuses',F.artPose({enforcer:{idle:{}}},'enforcer','idle')===null);
T('camera refuses',F.camera({player:{x:640}},800)===0);
T('open/close/restart/state refuse',
  F.open()===false&&F.close()===false&&F.restart()===false&&F.state()===null);
admin=true;
T('admin creates a fight',!!F.create());

/* ================= Runner selection and art fallback ================= */
selected='runnerM';
let S=F.create({art:null});
T('male Runner selected',S.runner==='runnerM'&&S.artRunner==='runnerM'&&!S.artFallback);
selected='runnerF';
S=F.create({art:null});
T('female Runner, no art: male shown and exposed',
  S.runner==='runnerF'&&S.artRunner==='runnerM'&&S.artFallback===true);
const fakeArt={runnerM:{idle:{ax:1,ay:2,src:'m'},punch1:{ax:1,ay:2,src:'mp'}},
  runnerF:{idle:{ax:1,ay:2,src:'f'}},
  enforcer:{idle:{ax:1,ay:2,src:'e'},kick:{ax:1,ay:2,src:'ek'}}};
S=F.create({art:fakeArt});
T('female Runner with art: herself, no fallback',
  S.artRunner==='runnerF'&&!S.artFallback&&S.enforcer2Available===false);
S=F.create({art:Object.assign({},fakeArt,{enforcer2:{idle:{ax:1,ay:2,src:'e2'}}})});
T('enforcer2 availability exposed',S.enforcer2Available===true);
T('missing pose falls back to idle',
  F.artPose(fakeArt,'runnerF','jumpKick').pose==='idle');
T('present pose is used',F.artPose(fakeArt,'enforcer','kick').pose==='kick');
T('missing enforcer2 falls back to enforcer',
  F.artPose(fakeArt,'enforcer2','kick').who==='enforcer');
T('missing female art falls back to male',
  F.artPose({runnerM:fakeArt.runnerM},'runnerF','punch1').who==='runnerM');
T('no art at all is graceful',F.artPose(null,'runnerM','idle')===null);
selected='runnerM';
if(fs.existsSync(path.join(R,'js/fight-art.js'))){
  const sb={window:{}};vm.createContext(sb);
  vm.runInContext(read('js/fight-art.js'),sb,{filename:'js/fight-art.js'});
  const A=sb.window.XtrixFightArt;
  const runnerPoses=['idle','walk','punch1','punch2','punch3','kick','jump',
    'jumpKick','block','grab','throwPose','hurt','down','getup'];
  const foePoses=['idle','walk','punch1','kick','hurt','down','getup','held'];
  T('real art: both Runners, every pose',
    ['runnerM','runnerF'].every(k=>A[k]&&runnerPoses.every(p=>A[k][p])));
  T('real art: enforcers, every pose',
    ['enforcer','enforcer2'].every(k=>!A[k]||foePoses.every(p=>A[k][p]))&&!!A.enforcer);
  T('real art: feet anchors and WebP data',
    Object.values(A).every(c=>Object.values(c).every(p=>
      p.ax>0&&p.ay>0&&/^data:image\/webp;base64,/.test(p.src))));
}else T('fight art not landed yet: fallback path covered above',true);

/* ================= lanes, movement, camera ================= */
({S}=duel());
let p=S.player;
run(S,.5,{right:true});
T('walk right, facing right',p.x>740&&p.face===1&&p.pose==='walk');
run(S,.5,{left:true});
T('walk left, facing left',p.face===-1&&p.x<680);
run(S,2,{up:true});
T('lane up clamps at the back',p.y===F.ARENA.minY);
run(S,2,{down:true});
T('lane down clamps at the front',p.y===F.ARENA.maxY);
run(S,3,{right:true});
T('arena wall clamps',p.x===F.ARENA.maxX);
p.x=640;
T('camera follows a narrow stage',F.camera(S,800)===240);
p.x=1210;T('camera clamps at the wall',F.camera(S,800)===480);
T('wide stage centres the arena, no letterbox',F.camera(S,1500)===-110);
{ const d=duel({enemy:{y:498}}); /* 60 below the Runner's lane */
  F.action(d.S,'punch');run(d.S,.4);
  T('punch misses a different lane',d.e.hp===100); }
{ const d=duel({enemy:{x:560,side:-1}});
  F.action(d.S,'punch');run(d.S,.4);
  T('punch misses behind you',d.e.hp===100); }
{ const d=duel();
  F.action(d.S,'punch');run(d.S,.4);
  T('punch lands in lane for 7',d.e.hp===93&&d.S.hits===1); }

/* ================= combo, kick, jump kick ================= */
{ const d=duel({create:{flow:false}}); /* basic launcher; FLOW chain breaks instead (v142) */
  T('punch 1 starts',F.action(d.S,'punch')&&d.p.pose==='punch1');
  run(d.S,.16);
  T('punch 1 landed',d.e.hp===93);
  T('second tap buffers',F.action(d.S,'punch')===true);
  run(d.S,.12);
  T('recovery cancels into punch 2',d.p.pose==='punch2');
  run(d.S,.10);
  T('punch 2 landed for 8',d.e.hp===85);
  F.action(d.S,'punch');run(d.S,.12);
  T('third hit comes out',d.p.pose==='punch3');
  run(d.S,.25);
  T('punch 3: 14 launcher',d.e.hp===71&&(d.e.mode==='air'||d.e.mode==='down'));
  T('down enforcer can be stomped',
    (until(d.S,()=>d.e.mode==='down',2),d.p.x=d.e.x-40,d.p.y=d.e.y,d.p.face=1,run(d.S,.3),F.action(d.S,'punch'),run(d.S,.3),d.e.hp<71));
  T('he gets up, then chases',
    until(d.S,()=>d.e.mode==='getup',2)&&d.e.pose==='getup'&&
    until(d.S,()=>d.e.mode==='chase',2)); }
{ const d=duel();
  F.action(d.S,'punch');run(d.S,.38); /* attack over, window open */
  T('combo window: late tap still chains',
    F.action(d.S,'punch')&&d.p.pose==='elbow'); }
{ const d=duel();
  F.action(d.S,'punch');run(d.S,1.2);
  T('combo window expires back to punch 1',
    F.action(d.S,'punch')&&d.p.pose==='palm'); }
{ const d=duel({enemy:{x:752,mode:'recover',t:99}}); /* out of punch range, in kick range */
  F.action(d.S,'punch');run(d.S,.4);
  const missed=d.e.hp===100;
  d.e.x=d.p.x+112;d.e.y=d.p.y;
  F.action(d.S,'kick');
  T('kick pose',d.p.pose==='sweep');
  run(d.S,.5);
  T('kick reaches further, 13, heavy stun',
    missed&&d.e.hp===87&&(d.e.mode==='hurt'||d.e.mode==='chase'));
  T('v148 landed kick event carries kind, whiff punch none',
    d.S.events.some(e=>e.kind==='kick')&&
    !d.S.events.some(e=>/^punch/.test(e.kind||''))); }
{ const d=duel({enemy:{x:740}});
  T('jump leaves the floor',F.action(d.S,'jump')&&d.p.pose==='jump');
  run(d.S,.18);
  T('airborne',d.p.z>60&&d.p.mode==='air');
  T('kick in the air is the jump kick',
    F.action(d.S,'kick')&&d.p.pose==='jumpKick');
  run(d.S,.35);
  T('jump kick: 15 and a knockdown',d.e.hp===85&&d.e.mode==='down');
  T('lands back on his feet',until(d.S,()=>d.p.mode==='free',2)&&d.p.z===0); }
{ const d=duel();
  F.action(d.S,'jump');run(d.S,.1);
  T('punch in the air also jump-kicks',
    F.action(d.S,'punch')&&d.p.pose==='jumpKick'); }

/* ================= block ================= */
function attacker(opts={}){
  const d=duel(opts);
  d.e.cooldown=0;d.S.attackGap=0;d.S.events.length=0;
  return d;
}
{ const d=attacker();
  run(d.S,.2,{block:true});
  T('windup tell before any damage',
    d.e.mode==='windup'&&d.p.hp===100&&(d.p.pose==='block'||d.p.pose==='parry')&&
    d.S.events.some(e=>e.type==='tell'));
  run(d.S,.8,{block:true});
  T('block negates a faced hit',
    d.p.hp===100&&d.S.events.some(e=>e.type==='block')); }
{ const d=attacker({enemy:{x:560,side:-1}});
  run(d.S,1,{block:true});
  T('block does not cover your back: 7 through',d.p.hp===93); }
{ const d=attacker();
  run(d.S,1);
  T('unblocked enforcer punch is a fair 7',d.p.hp===93); }
{ const d=duel();
  const x=d.p.x;run(d.S,.5,{block:true,right:true});
  T('no walking through a block',d.p.x===x&&d.p.pose==='block'); }

/* ================= grab and throw ================= */
{ const d=duel({keepBoth:true});
  const other=d.S.enemies[1];
  Object.assign(other,{x:880,y:438,side:1,mode:'chase',cooldown:99,
    hp:100,maxHp:100});
  d.e.x=702;
  T('grab a close enforcer',F.action(d.S,'grab')&&
    d.p.mode==='holding'&&d.p.pose==='grab'&&
    d.e.mode==='held'&&d.e.pose==='held');
  run(d.S,.3,{right:true});
  T('carry him slowly, still held in front',
    d.e.mode==='held'&&d.e.x>d.p.x&&d.p.x<690);
  T('GRAB again throws him',F.action(d.S,'grab')&&
    d.e.mode==='thrown'&&d.p.pose==='throwPose');
  run(d.S,.9);
  T('thrown enforcer lands hard: 18, down',
    d.e.hp===82&&(d.e.mode==='down'||d.e.mode==='getup'));
  T('and knocks his friend down for 10',
    other.hp===90&&(other.mode==='down'||other.mode==='getup'||
      other.mode==='chase')); }
{ const d=duel({enemy:{x:820}});
  T('grab whiffs at range',F.action(d.S,'grab')===false); }
{ const d=duel({enemy:{x:700,mode:'down',t:.9}});
  T('no grabbing a down enforcer',F.action(d.S,'grab')===false); }
{ const d=duel({enemy:{x:700,mode:'hurt',t:.3}});
  T('stunned enforcer can be grabbed',F.action(d.S,'grab')===true);
  run(d.S,2.9);
  T('hold times out and lets go',
    d.p.mode==='free'&&d.e.mode!=='held'); }

/* ================= enforcer AI, knockdown, fairness ================= */
S=F.create();
T('wave 1: two enforcers, both sides',
  S.enemies.length===2&&S.enemies[0].side===-1&&S.enemies[1].side===1&&
  S.enemies[0].x<S.player.x&&S.enemies[1].x>S.player.x);
{ const before=S.enemies.map(e=>Math.abs(e.x-S.player.x));
  run(S,1.6);
  T('enforcers close in and line up',
    S.enemies.every((e,i)=>Math.abs(e.x-S.player.x)<before[i])); }
{ const d=duel({keepBoth:true});
  Object.assign(d.S.enemies[1],{x:560,y:438,side:-1,mode:'chase',
    cooldown:0,hp:100,maxHp:100});
  d.e.cooldown=0;d.S.attackGap=0;
  let worst=0;
  for(let i=0;i<70;i++){F.step(d.S,.05,{});
    worst=Math.max(worst,d.S.enemies.filter(e=>
      e.mode==='windup'||e.mode==='attack').length);}
  T('flank AI: at most two attackers at once',worst>=1&&worst<=2);
  T('the Runner is not melted',d.p.hp>=72); }
{ const d=attacker();
  d.e.attacks=2; /* his next is the kick */
  T('enforcer kick knocks the Runner down for 10',
    until(d.S,()=>d.p.mode==='down',2)&&d.p.hp===90&&d.p.pose==='down');
  T('Runner gets up protected',
    until(d.S,()=>d.p.mode==='getup',2)&&d.p.invuln>0&&
    until(d.S,()=>d.p.mode==='free',2)); }
{ const d=attacker({enemy:{y:498}});
  d.e.y=498;run(d.S,.4);
  T('enforcer changes lanes toward you',d.e.y<498); }

/* ================= waves, win, lose ================= */
{ const S2=F.create(),p2=S2.player;
  p2.hp=80;
  S2.enemies[0].mode='dead';S2.enemies[0].hp=0;
  const last=S2.enemies[1];
  Object.assign(last,{x:p2.x+76,y:p2.y,mode:'chase',cooldown:99,hp:5});
  S2.attackGap=99;
  F.action(S2,'punch');run(S2,.3);
  T('wave 1 clear banner and breather',
    S2.intermission>0&&S2.banner==='WAVE 1 CLEAR'&&S2.status==='fighting');
  run(S2,1.5);
  T('wave 2: three enforcers, one heavier, +20 health',
    S2.wave===2&&S2.enemies.length===3&&
    S2.enemies.some(e=>e.kind==='enforcer2'&&e.maxHp===72)&&p2.hp===100);
  S2.enemies.slice(0,2).forEach(e=>{e.mode='dead';e.hp=0});
  const fin=S2.enemies[2];
  Object.assign(fin,{x:p2.x+76,y:p2.y,mode:'chase',cooldown:99,hp:5});
  S2.attackGap=99;p2.face=1;
  F.action(S2,'punch');run(S2,.4);
  T('clearing wave 2 wins the simulation',
    S2.status==='won'&&S2.events.some(e=>e.type==='win'));
  T('no fighting after the win',F.action(S2,'punch')===false); }
{ const d=attacker();
  d.p.hp=5;run(d.S,1.2);
  T('health gone: simulation ended',
    d.S.status==='lost'&&d.p.hp===0&&d.p.pose==='down'&&
    d.S.events.some(e=>e.type==='lose'));
  T('no fighting after the loss',F.action(d.S,'jump')===false); }
{ const a=F.create(),b=F.create();
  T('a fresh fight is a clean restart state',
    a.wave===1&&a.player.hp===100&&a.enemies.length===2&&a.time===0&&
    JSON.stringify(a.enemies.map(e=>[e.x,e.y,e.hp]))===
    JSON.stringify(b.enemies.map(e=>[e.x,e.y,e.hp]))); }
T('reduced motion is carried in state',F.create({reduced:true}).reduced===true);
T('pure logic touched no storage',storageTouches===0);

/* ================= phone UI against a fake DOM ================= */
function ctx2d(){return new Proxy({},{get:(t,k)=>k in t?t[k]:
    k==='measureText'?()=>({width:80}):
    String(k).startsWith('create')?()=>({addColorStop(){}}):()=>{},
  set:(t,k,v)=>{t[k]=v;return true}})}
class El{
  constructor(tag){this.tagName=String(tag||'div').toUpperCase();
    this.style={};this.children=[];this.parentNode=null;
    this._cls=new Set();this.listeners={};this.attrs={};this._text='';
    this.id='';this.width=0;this.height=0}
  get className(){return [...this._cls].join(' ')}
  set className(v){this._cls=new Set(String(v||'').split(/\s+/).filter(Boolean))}
  get classList(){const s=this._cls;return{add:(...c)=>c.forEach(x=>s.add(x)),
    remove:(...c)=>c.forEach(x=>s.delete(x)),contains:c=>s.has(c),
    toggle:(c,f)=>{(f===undefined?!s.has(c):f)?s.add(c):s.delete(c)}}}
  get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
  set textContent(v){this._text=String(v==null?'':v);this.children=[]}
  appendChild(c){if(c.parentNode)c.remove();c.parentNode=this;this.children.push(c);return c}
  remove(){if(this.parentNode){this.parentNode.children=
    this.parentNode.children.filter(x=>x!==this);this.parentNode=null}}
  setAttribute(k,v){this.attrs[k]=String(v);if(k==='id')this.id=String(v)}
  addEventListener(n,f){(this.listeners[n]=this.listeners[n]||[]).push(f)}
  removeEventListener(n,f){this.listeners[n]=(this.listeners[n]||[]).filter(x=>x!==f)}
  getContext(){return this._ctx||(this._ctx=ctx2d())}
  getBoundingClientRect(){return {width:900,height:380,left:0,top:0}}
  setPointerCapture(){}
}
function walk(e,out=[]){if(!e)return out;out.push(e);
  (e.children||[]).forEach(c=>walk(c,out));return out}
{
  let uiAdmin=false,reduced=false,devOpened=0,now=0,rafCb=null,rafId=0;
  const docL={},winL={},sounds=[];
  const body=new El('body');
  const document={readyState:'complete',hidden:false,body,
    createElement:t=>new El(t),
    getElementById:id=>walk(body).find(e=>e.id===id)||null,
    addEventListener:(n,f)=>{(docL[n]=docL[n]||[]).push(f)},
    removeEventListener:(n,f)=>{docL[n]=(docL[n]||[]).filter(x=>x!==f)}};
  const sb={console,Math,JSON,Date,document,devicePixelRatio:2,
    performance:{now:()=>now},
    requestAnimationFrame:cb=>{rafCb=cb;return ++rafId},
    cancelAnimationFrame:()=>{rafCb=null},
    Image:class{constructor(){this.complete=false;this.naturalWidth=0}},
    matchMedia:()=>({matches:reduced}),
    getComputedStyle:()=>({display:'none'}),
    addEventListener:(n,f)=>{(winL[n]=winL[n]||[]).push(f)},
    removeEventListener:(n,f)=>{winL[n]=(winL[n]||[]).filter(x=>x!==f)},
    localStorage:{getItem(){storageTouches++;return null},
      setItem(){storageTouches++},removeItem(){storageTouches++}},
    XtrixDevTest:{canUse:()=>uiAdmin},
    XtrixCharacters:{runnerId:()=>'runnerF'},
    XtrixDevTools:{open:()=>{devOpened++;return true}},
    XtrixSfx:{play:n=>sounds.push(n)}};
  sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
  vm.runInContext(read('js/dev-fight.js'),sb,{filename:'js/dev-fight.js'});
  const U=sb.XtrixDevFight;
  const frame=(n=1)=>{for(let i=0;i<n;i++){now+=50;
    const cb=rafCb;rafCb=null;if(cb)cb(now)}};
  const box=()=>document.getElementById('xtrixDevFight');
  const btn=t=>walk(box()).find(e=>e.tagName==='BUTTON'&&e._text===t);
  const fire=(e,n,ev={})=>(e.listeners[n]||[]).slice()
    .forEach(f=>f(Object.assign({preventDefault(){},pointerId:1},ev)));
  const key=(code,down=true)=>(docL[down?'keydown':'keyup']||[]).slice()
    .forEach(f=>f({code,key:code,repeat:false,preventDefault(){},target:body}));

  T('UI: non-admin sees nothing at all',
    U.open()===false&&!box()&&body.children.length===0);
  uiAdmin=true;
  T('UI: admin opens the arena',U.open()===true&&!!box());
  T('UI: selected female Runner, fallback exposed without art',
    U.state().runner==='runnerF'&&U.state().artFallback===true&&
    walk(box()).some(e=>e._cls.has('df-msg')&&/PENDING/.test(e._text)));
  T('UI: EXIT, RESTART, pause and every fight button',
    ['EXIT','RESTART','❚❚','BLOCK','GRAB','JUMP','PUNCH','KICK','AUTO','TAP TO FIGHT','TAKEDOWN','BURST']
      .every(t=>!!btn(t))&&
    ['▲','◀','▶','▼'].every(t=>!!btn(t)));
  T('UI: controls documented on screen',
    walk(box()).some(e=>/J PUNCH/.test(e._text)&&/SHIFT TAP PARRY/.test(e._text))&&
    walk(box()).some(e=>/BROKEN ring = Runner closes in/.test(e._text)));
  { const cv=walk(box()).find(e=>e.tagName==='CANVAS');
    T('UI: full stage at DPR 2, like the boards',
      cv.width===1800&&cv.height===760); }
  T('UI: rotate hint present',
    walk(box()).some(e=>e._cls.has('df-rotate')));
  U.state().attackGap=99; /* controls here; AI is covered above */
  U.state().enemies.forEach(e=>e.cooldown=99);
  frame(4);
  T('UI: the loop fights',U.state().time>.15);
  /* touch: hold right with two fingers, lift one */
  const right=btn('▶'),x0=U.state().player.x;
  fire(right,'pointerdown',{pointerId:1});
  fire(right,'pointerdown',{pointerId:2});
  fire(right,'pointerup',{pointerId:1});
  frame(6);
  T('UI: multi-touch hold survives one finger lifting',
    U.state().player.x>x0+40);
  fire(right,'pointerup',{pointerId:2});
  fire(btn('PUNCH'),'pointerdown');
  T('UI: PUNCH button punches on pointerdown',
    U.state().player.pose==='palm');
  frame(14);
  key('KeyV');key('KeyV',false); /* AUTO -> FLOW: manual keys live */
  key('KeyK');
  T('UI: K kicks',U.state().player.pose==='sweep');
  key('KeyK',false);frame(14);
  key('Space');
  T('UI: Space jumps',U.state().player.mode==='air');
  key('Space',false);frame(20);
  key('ShiftLeft');frame(2);
  T('UI: Shift blocks',U.state().player.pose==='block'||U.state().player.pose==='parry');
  key('ShiftLeft',false);
  T('UI: sound went through the settings hooks',sounds.length>0);
  /* pause really pauses */
  fire(btn('❚❚'),'click');
  const t0=U.state().time;frame(6);
  T('UI: pause holds the simulation',U.state().time===t0);
  fire(btn('▶'),'click');frame(3);
  T('UI: resume fights on',U.state().time>t0);
  /* restart is a clean session state */
  U.state().player.hp=31;U.state().wave=2;
  fire(btn('RESTART'),'click');
  T('UI: RESTART resets health, wave and enforcers',
    U.state().player.hp===100&&U.state().wave===1&&
    U.state().enemies.length===2&&U.state().status==='fighting');
  /* exit removes everything and goes back to DEV */
  fire(btn('EXIT'),'click');
  T('UI: EXIT removes the arena and reopens DEV',
    !box()&&U.state()===null&&devOpened===1);
  /* reduced motion, then admin revoked mid-fight */
  reduced=true;
  T('UI: reduced motion honoured',U.open()===true&&U.state().reduced===true);
  uiAdmin=false;frame(1);
  T('UI: admin gone mid-fight, fight gone',!box());
  T('UI: no storage touched either',storageTouches===0);
}


/* ================= Board 4 DEV test: Server Vault ================= */
admin=true;
function board4(){
  const S=F.create({board4:true});
  S.enemies.forEach(e=>{e.x=1120;e.cooldown=99;});
  S.attackGap=99;S.events.length=0;
  return S;
}
{ const S=board4();
  T('board4: vault setup, 90s, four lines, two enforcers',
    S.mode==='board4'&&S.board4.timer===90&&
    S.board4.lines.length===4&&S.enemies.length===2&&
    !S.board4.phone.ringing);
  S.player.x=S.board4.lines[0].x;S.player.y=S.board4.lines[0].y;
  run(S,3,{hack:true});
  T('board4: holding HACK progresses the line',
    S.board4.hacking&&S.board4.lines[0].progress>.4&&
    S.board4.lines[0].progress<.6);
  run(S,3.2,{hack:true});
  T('board4: line hacked after 6s held',
    S.board4.hacked===1&&S.board4.lines[0].done);
  T('board4: timer counted down while hacking',
    S.board4.timer<84&&S.board4.timer>83);
}
{ const S=board4(),l=S.board4.lines[1];
  S.player.x=l.x;S.player.y=l.y;run(S,2,{hack:true});
  const prog=l.progress;
  const e=S.enemies[0];
  Object.assign(e,{x:S.player.x+70,y:S.player.y,mode:'chase',
    cooldown:0,side:1,rank:0});
  S.attackGap=0;S.player.invuln=0;
  until(S,()=>S.player.hp<100,3,{hack:true});
  T('board4: a hit interrupts the hack, progress kept',
    S.player.hp<100&&!S.board4.hacking&&l.progress>=prog);
}
{ const S=board4();
  S.board4.timer=50;
  const e=S.enemies[0];
  Object.assign(e,{x:S.player.x+72,y:S.player.y,mode:'chase',
    cooldown:99,hp:10,maxHp:46,side:1});
  S.player.face=1;
  F.action(S,'kick');run(S,.6,{});
  T('board4: knockdown adds +1s back',
    S.knockdowns>=1&&S.board4.timer>50.2&&S.board4.timer<=51);
  S.board4.bonusAdded=12;const t0=S.board4.timer;
  const e2=S.enemies.find(x=>x.mode!=='dead')||S.enemies[0];
  Object.assign(e2,{x:S.player.x+72,y:S.player.y,mode:'chase',
    cooldown:99,hp:10,side:1});S.player.face=1;
  F.action(S,'kick');run(S,.6,{});
  T('board4: time bonus capped at +12s total',
    S.board4.timer<=t0);
}
{ const S=board4();
  S.board4.lines.forEach((l,i)=>{if(i<3){l.done=true;}});
  S.board4.hacked=3;
  const l=S.board4.lines[3];
  S.player.x=l.x;S.player.y=l.y;run(S,6.2,{hack:true});
  T('board4: all lines hacked rings the phone, no Agent',
    S.board4.phase==='escape'&&S.board4.phone.ringing&&
    !S.enemies.some(e=>e.kind==='agent'));
  S.player.x=S.board4.phone.x;S.player.y=S.board4.phone.y;
  run(S,.1,{});
  T('board4: reaching the phone jacks out, won',
    S.status==='won');
}
{ const S=board4();
  S.board4.timer=.05;run(S,.2,{});
  const a=S.enemies.find(e=>e.kind==='agent');
  T('board4: timer out spawns the Agent, phone rings',
    S.board4.phase==='agent'&&!!a&&S.board4.phone.ringing);
  Object.assign(a,{x:S.player.x+72,y:S.player.y,mode:'chase',
    cooldown:99,hp:5});
  S.player.face=1;F.action(S,'kick');run(S,.5,{});
  T('board4: Agent cannot be beaten, regenerates',
    a.mode!=='dead'&&a.hp>1);
  T('board4: Agent cannot be grabbed',
    (Object.assign(a,{x:S.player.x+60,y:S.player.y,mode:'chase'}),
     F.action(S,'grab')===false));
  S.player.x=S.board4.phone.x;S.player.y=S.board4.phone.y;
  run(S,.1,{});
  T('board4: escaping the Agent at the phone wins',
    S.status==='won'&&S.banner==='ESCAPED');
}
{ /* v158: Agent spawn is a visible intercept at phone widths,
     wherever the Runner is when the timer runs out */
  let vis=true;
  [900,1100,1280].forEach(vw=>{
    [240,700,1280,1800,2000,2260,2400].forEach(px=>{
      const S2=F.create({board4:true});
      S2.player.x=px;S2.board4.timer=.01;run(S2,.05,{});
      const ag=S2.enemies.find(e=>e.kind==='agent');
      const cam=F.camera(S2,vw);
      if(!ag||S2.board4.phase!=='agent'||!S2.board4.phone.ringing||
        ag.x<cam||ag.x>cam+vw)vis=false;
    });});
  T('board4 v158: timer-out Agent spawns on-screen everywhere',vis);
  const S3=F.create({board4:true,flow:true,flowLearned:true});
  S3.board4.timer=.01;run(S3,.05,{});
  T('board4 v158: FLOW learned still gets the Agent',
    S3.enemies.some(e=>e.kind==='agent')&&S3.board4.phase==='agent');
  const S4=F.create({board4:true});
  S4.board4.timer=.01;run(S4,.05,{});
  const ag4=S4.enemies.find(e=>e.kind==='agent');
  let wind=false;
  for(let t=0;t<15&&S4.status==='fighting';t+=1/60){
    F.step(S4,1/60,{});
    if(ag4.mode==='windup'||ag4.mode==='attack')wind=true;}
  T('board4 v158: Agent takes fight slot and attacks',
    wind&&ag4.rank===0&&S4.player.hp<100);
}
{ const S=board4();
  S.enemies.forEach(e=>{e.mode='dead';e.hp=0;});
  run(S,3,{});
  T('board4: enforcer pressure respawns while hacking',
    S.enemies.some(e=>e.mode!=='dead'&&e.kind!=='agent'));
}

{ const S=board4(),l=S.board4.lines[0];
  S.player.x=l.x+80;S.player.y=l.y+50;
  let a=F.hackAlignment(S);
  T('board4 align: inside assist zone reads aligned',
    a&&a.line===l&&a.aligned&&a.near);
  run(S,.5,{hack:true});
  T('board4 align: aligned edge still hacks',S.board4.hacking&&l.progress>0);
  S.player.x=l.x+150;S.player.y=l.y;a=F.hackAlignment(S);
  T('board4 align: near but not aligned is distinct',
    a&&a.near&&!a.aligned);
  S.player.x=l.x+400;a=F.hackAlignment(S);
  T('board4 align: far is neither',a&&!a.near&&!a.aligned);
  const src=read('js/dev-fight.js');
  T('board4 align: floor zone + HOLD HACK + HACK! button states',
    src.includes('Alignment floor zone')&&src.includes("'HOLD HACK'")&&
    src.includes("'GET IN ZONE'")&&src.includes("aligned?'HACK!':'HACK'"));
}
{ const S=board4();
  T('board4: scrolling world wider than screen, terminals spread',
    F.BOARD4.worldW===2560&&S.board4.lines[3].x-S.board4.lines[0].x>1500&&
    S.board4.phone.x>2300);
  S.player.x=2400;const cam=F.camera(S,900);
  T('board4: camera follows to far end + button safe overscroll',cam>1500&&cam<=2560-900+270);
  S.player.x=2500;run(S,.1,{right:true});
  T('board4: player can walk the long board',S.player.x>2480); }

/* ================= FLOW capability prototype (v141) ================= */
T('flow: arena defaults FLOW, Board 4 stays basic',
  F.create().flow===true&&F.create({board4:true}).flow===false);
{ const d=duel();
  T('flow: toggle to BASIC and back',
    F.action(d.S,'flowToggle')&&d.S.flow===false&&
    F.action(d.S,'flowToggle')&&d.S.flow===true); }
{ const d=duel({create:{flow:false}});
  F.action(d.S,'punch');run(d.S,.4);
  T('basic mode: no structure builds',d.e.hp===93&&!d.e.structure); }
{ const d=attacker();
  run(d.S,.40); /* windup nearly done, strike about to land */
  run(d.S,.25,{block:true}); /* BLOCK tap = parry window */
  T('flow parry: no damage, attacker staggered, structure jumps',
    d.p.hp===100&&d.S.flowStats.parries===1&&
    d.e.structure>=42&&(d.e.mode==='recover'||d.e.mode==='broken')); }
{ const d=attacker();
  d.p.structure=90;
  run(d.S,1,{block:true}); /* held block: window expires, meter fills */
  T('flow guard break: held block is not forever safe',
    d.S.flowStats.guardBreaks===1&&d.p.hp===100); }
{ const d=duel();
  d.e.structure=95;
  F.action(d.S,'punch');run(d.S,.35);
  T('flow structure break: enforcer stands BROKEN',
    d.e.mode==='broken'&&d.S.flowStats.breaks===1);
  T('flow takedown finishes a broken enforcer',
    F.action(d.S,'takedown')&&d.e.mode==='dead'&&
    d.S.flowStats.takedowns===1&&d.p.mode==='takedown'); }
{ const d=duel();
  Object.assign(d.e,{mode:'broken',t:.1,structure:100});
  run(d.S,.25);
  T('flow broken window expires: recovers, structure reset',
    d.e.mode==='chase'&&d.e.structure===0); }
{ const d=duel({keepBoth:true});
  const other=d.S.enemies[1];
  Object.assign(other,{x:900,y:470,side:1,mode:'chase',cooldown:99,
    hp:100,maxHp:100});
  F.action(d.S,'punch');run(d.S,.38); /* hit e, chain alive */
  const x0=d.p.x;
  F.action(d.S,'punch'); /* next strike switches target */
  T('flow target-switch: steps to the next enforcer',
    d.S.flowStats.switches===1&&d.p.x>x0+40&&d.p.face===1); }
{ const d=duel({enemy:{x:1110}});
  d.p.x=1050;d.p.face=1;
  F.action(d.S,'grab');
  F.action(d.S,'throw',{dir:1});
  run(d.S,1);
  T('flow environmental throw: door bonus + structure break',
    d.S.flowStats.envThrows===1&&d.e.hp===68&&
    (d.e.mode==='broken'||d.e.mode==='down'||d.e.mode==='getup')); }
selected='runnerF';
T('flow: both Runners get it',F.create({art:fakeArt}).flow===true);
selected='runnerM';
T('flow spec doc landed',
  read('docs/XTRIX_FLOW_CAPABILITY.md').includes('unlocked after Board 4')&&
  read('docs/XTRIX_FLOW_CAPABILITY.md').includes('learned in the Chair'));

{ const d=duel({enemy:{hp:42,maxHp:42}});
  F.action(d.S,'punch');run(d.S,.35);
  d.e.x=d.p.x+76;d.e.y=d.p.y;d.e.mode='chase';
  F.action(d.S,'punch');run(d.S,.35);
  d.e.x=d.p.x+76;d.e.y=d.p.y;if(d.e.mode!=='broken')d.e.mode='chase';
  F.action(d.S,'punch');run(d.S,.5);
  T('v142 structure breaks before hp death (real hp42)',
    d.e.mode==='broken'&&d.e.hp>0); }
{ const d=duel();
  T('v142 takedown tap with nothing broken gives feedback',
    F.action(d.S,'takedown')===false&&/BREAK STRUCTURE/.test(d.S.banner));
  Object.assign(d.e,{mode:'broken',t:2,x:d.p.x+220,y:d.p.y+60});
  T('v142 takedown lunges from 220px / lane offset',
    F.action(d.S,'takedown')&&d.e.mode==='dead'); }
T('v142 buttons never disabled + FLOW state label',
  src0().includes("U.takedownBtn.disabled=false")&&
  src0().includes("S.auto?'AUTO':S.flow?'XTRIX ARTS':'BASIC'"));
function src0(){return read('js/dev-fight.js');}
/* ================= static: wiring, CSS, originality ================= */
const idx=read('index.html'),sw=read('sw.js'),css=read('css/main.css'),
  src=read('js/dev-fight.js'),dev=read('js/devtools.js');
T('v141 on title and intro',idx.includes('id="titleVersion">v177<')&&
  idx.includes('VERSION v177'));
T('v141 cache',sw.includes("jack-in-v177"));
T('DEV art lazy-loaded, not in index or precache',
  !idx.includes('fight-art.js')&&!idx.includes('dev-fight.js')&&
  !sw.includes("'js/fight-art.js'")&&!sw.includes("'js/dev-fight.js'")&&
  dev.includes('loadDevArt')&&dev.includes('js/fight-art.js?v=177')&&
  dev.indexOf('js/fight-art.js?v=177')<dev.indexOf('js/dev-fight.js?v=177')&&
  sw.includes('isDev'));
T('changed files v141',['devtools','game','main','board2','board3']
  .every(f=>idx.includes('js/'+f+'.js?v=177'))&&
  idx.includes('css/main.css?v=177')&&!idx.includes('?v=156'));
T('the only door is the admin DEV sheet',
  dev.includes("group('FIGHTING TEST')")&&
  dev.includes('TEST FIGHT — TRAINING SIM')&&
  dev.includes('XtrixDevFight.open()'));
T('board4 door is the admin DEV sheet too',
  dev.includes("group('BOARD 4 — WRITE ACCESS')")&&
  dev.includes('XtrixDevFight.openBoard4()')&&
  src.includes('openBoard4'));
T('v177 save calls: Board4 completion + B3 gate read, no backend',
  !/sessionStorage|fetch\(|XMLHttpRequest|firebase|syncSave|onWin/i
    .test(src)&&src.includes('JackSave.completeBoard(4,!preset)')&&
  src.includes("localStorage.getItem('xtrix-board3-lines')")&&
  !/localStorage\.setItem/.test(src));
T('v148 punch/kick sample wiring + bottom credit',(()=>{
  const sfx=read('js/settings-sfx.js');
  return src.includes("sfx('punchHit')")&&src.includes("sfx('kickHit')")&&
    src.includes('preloadFight')&&sfx.includes('punchHit:function')&&
    sfx.includes('kickHit:function')&&sfx.includes('playbackRate.value=kick?0.76:1.03')&&
    idx.includes('id="xtrixCredits"')&&idx.includes('Guilherme Silveira Miotto')&&
    idx.includes('Leonardo Felix Costa')&&idx.includes('Gabriel Reynaud Barbosa Reis')&&
    idx.includes('freesound.org/people/posdesigndesom/sounds/847838/')&&
    idx.includes('creativecommons.org/licenses/by/4.0/');})());
T('original Xtrix only',
  !/double dragon|matrix|\bneo\b|morpheus|trinity|billy|jimmy lee/i.test(src));
T('no weapon pickup in this test (no hand anchor in the art)',
  !/baton|pickup/i.test(src.replace(/\/\*[\s\S]*?\*\//g,'')));
T('phone CSS: full stage, D-pad, fight buttons, 44px floor',
  /\.dev-fight\{position:fixed;inset:0/.test(css)&&
  css.includes('.df-pad{display:grid')&&css.includes('.df-acts{display:grid')&&
  /\.df-pad button\{width:44px;height:44px\}/.test(css)&&
  /\.df-btn\{min-height:44px/.test(css));
T('phone CSS: portrait rotate, safe areas, coarse controls',
  /orientation:portrait\) and \(pointer:coarse\)\{\.df-rotate\{display:grid\}\}/.test(css)&&
  css.includes('safe-area-inset-bottom')&&
  /@media \(pointer:coarse\)\{\.df-controls\{display:flex\}\}/.test(css));
T('phone CSS: reduced motion and short landscape',
  /prefers-reduced-motion:reduce\)\{\s*\.df-rotate/.test(css)&&
  css.includes('@media (orientation:landscape) and (max-height:520px)'));
T('enemy health bars and windup tell are drawn',
  src.includes('o.hp/o.maxHp')&&src.includes("g.fillText('!'"));
T('depth sorting and shadows',
  src.includes('sort(function(a,b){return a.o.y-b.o.y;})')&&
  src.includes('shadow stays on the floor'));
T('sound through the existing settings hooks',
  src.includes('root.XtrixSfx.play(name)'));

T('board4 sprites lazy-loaded before fight code',
  !idx.includes('sprites-data.js')&&
  dev.indexOf('assets/board4-sprites/sprites-data.js?v=177')>=0&&
  dev.indexOf('assets/board4-sprites/sprites-data.js?v=177')<
    dev.indexOf('js/dev-fight.js?v=177'));
T('board4 sprite wiring: kicks hack racks, desk phone no booth',
  ['high-kick','back-kick','knee','sweep','jump-kick','hologram',
   'prop-server-rack-normal','prop-server-rack-core',
   'prop-server-rack-green','prop-server-rack-damaged']
   .every(k=>src.includes(k)));
T('board4: no metal door graphic anywhere, desk phone (v146)',
  !src.includes('prop-server-door')&&
  !src.includes('prop-phone-booth')&&
  src.includes('Escape phone + desk sprite')&&
  src.includes("ring?'JACK OUT':'PHONE'"));
{ const S=board4(),viewW=1290; /* phone landscape logical width */
  S.player.x=S.board4.phone.x;
  const phoneFrac=(S.board4.phone.x-F.camera(S,viewW))/viewW;
  S.player.x=S.board4.lines[3].x;
  const termFrac=(S.board4.lines[3].x-F.camera(S,viewW))/viewW;
  T('board4: phone + last terminal clear of right buttons (v138)',
    phoneFrac>0.4&&phoneFrac<0.70&&termFrac>0.3&&termFrac<0.70); }
T('board4: desk+phone is a sprite, controls smaller/translucent (v138)',
  src.includes("drawB4(g,'prop-desk-phone'")&&
  read('assets/board4-sprites/sprites-data.js').includes('"prop-desk-phone"')&&
  src.includes("' df-board4'")&&
  css.includes('.df-board4 .df-acts{grid-template-columns:repeat(3,58px)')&&
  css.includes('.df-board4 .df-controls button'));

T('board4 server-floor bg + story wired, lazy-loaded',
  !idx.includes('board4-server-floor-bg-data.js')&&
  dev.includes('board4-server-floor-bg-data.js?v=177')&&
  dev.includes('story-images-data.js?v=177')&&
  src.includes('XTRIX_BOARD4_SERVER_FLOOR_BG')&&
  src.includes('XTRIX_BOARD4_STORY_IMAGES')&&
  src.includes('fight-upload-')&&src.includes('developer-access-'));

T('replacement NPC cycles wired, enforcer set consistent v133',
  src.includes('kickWind')&&src.includes('punchRecover')&&
  read('js/cycle-sprites.js').includes('"bellhop"')&&
  read('js/cycle-sprites.js').includes('"housekeeping"')&&
  read('js/cycle-sprites.js').includes('"guest04"')&&
  read('js/cycle-fight.js').includes('consistentEnforcers')&&
  !read('js/cycle-fight.js').includes('.install('));
T('v130 alpha guard: opaque cycle sets do not install',
  read('js/cycle-sprites.js').includes('SAFE_NPC')&&
  !read('js/cycle-sprites.js').includes('install(root.XtrixAgentSprites')&&
  !read('js/cycle-fight.js').includes('XtrixFightArt.enforcer'));

/* ================= v133: Board 4 controls + DECOY ================= */
{ const S=board4();S.player.focus=100;
  T('board4: BURST and JUMP actions reject cleanly',
    F.action(S,'burst')===false&&F.action(S,'jump')===false&&
    S.player.mode==='free'&&S.player.focus===100&&S.player.z===0);
  T('board4: decoy count starts at 2',S.board4.decoys===2);
  S.player.x=240;S.player.face=1;
  S.enemies.forEach(e=>{e.x=900;e.y=438;e.mode='chase';e.cooldown=99;});
  T('board4: eligible decoy throws 300 facing, spends one',
    F.action(S,'decoy')===true&&S.board4.decoys===1&&
    S.board4.decoyProj.x1===540&&S.board4.decoyProj.pull===true);
  run(S,.5,{});
  T('board4: landed decoy pulls active enforcers to noise',
    S.enemies.every(e=>e.mode==='decoy'));
  const e0=S.enemies[0];
  T('board4: enforcer travels to and checks the noise',
    until(S,()=>e0.decoyT!=null,4)&&Math.abs(e0.x-540)<=30);
  run(S,2,{});
  T('board4: basic check still holding at 2s (v154 2.7s)',
    e0.mode==='decoy');
  run(S,1.2,{});
  T('board4: basic check ends ~2.7s, back to chase',
    e0.mode==='chase'); }
{ const S=board4();S.player.x=240;S.player.face=1;
  S.enemies.forEach(e=>{e.x=340;e.y=438;e.mode='chase';});
  F.action(S,'decoy');run(S,.5,{});
  T('board4 v159: close decoy pulls regardless of proximity',
    S.board4.decoys===1&&S.enemies.every(e=>e.mode==='decoy')&&
    !S.events.some(e=>e.type==='tooClose')); }
{ /* v159: grab/throw parity both facings - forward is facing */
  const grabThrow=face=>{const S=F.create({board4:true});
    S.enemies=S.enemies.slice(0,1);const e=S.enemies[0],p=S.player;
    p.x=1000;p.y=438;p.face=face;S.attackGap=99;
    Object.assign(e,{x:1000+face*62,y:438,mode:'chase',cooldown:99,hp:100});
    const grabbed=F.action(S,'grab');
    const heldSide=Math.sign(e.x-p.x);
    const thrown=F.action(S,'grab'); /* GRAB again = throw forward */
    return{grabbed,heldSide,thrown,vx:e.vx,mode:e.mode};};
  const r=grabThrow(1),l=grabThrow(-1);
  T('v159: grab facing right holds+throws right',
    r.grabbed&&r.heldSide===1&&r.thrown&&r.vx===545&&r.mode==='thrown');
  T('v159: grab facing left holds+throws left (parity)',
    l.grabbed&&l.heldSide===-1&&l.thrown&&l.vx===-545&&l.mode==='thrown');
  const S=F.create({board4:true});S.enemies=S.enemies.slice(0,1);
  const e=S.enemies[0],p=S.player;p.x=1000;p.y=438;p.face=-1;S.attackGap=99;
  Object.assign(e,{x:938,y:438,mode:'chase',cooldown:99,hp:100});
  F.action(S,'grab');F.action(S,'throw',{dir:1});
  T('v159: explicit back-throw still absolute',e.vx===545); }
{ const S=F.create({board4:true,pointBlank:true});
  S.player.x=240;S.player.face=1;S.attackGap=99;
  S.enemies.forEach(e=>{e.x=340;e.y=438;e.mode='chase';e.cooldown=99;});
  F.action(S,'decoy');run(S,.5,{});
  T('board4: POINT-BLANK decoy pulls at any distance',
    S.enemies.every(e=>e.mode==='decoy')); }
{ const S=F.create({board4:true,throwPlus:true});
  S.player.x=240;S.player.face=1;S.attackGap=99;
  S.enemies.forEach(e=>{e.x=900;e.y=438;e.mode='chase';e.cooldown=99;});
  F.action(S,'decoy');
  const e0=S.enemies[0];
  until(S,()=>e0.decoyT!=null,5);
  run(S,2,{});
  T('board4: THROW+ check still holding at 2s (6.0s trap)',
    e0.mode==='decoy');
  run(S,3.5,{});
  T('board4: THROW+ still holding at 5.5s (v154 +1.5s)',
    e0.mode==='decoy');
  run(S,1,{});
  T('board4: THROW+ check releases after 6.0s',e0.mode==='chase'); }
{ const S=board4();S.player.x=240;S.player.face=1;
  S.enemies[0].x=900;S.enemies[0].mode='down';S.enemies[0].t=99;
  S.enemies[1].x=950;S.enemies[1].mode='chase';S.enemies[1].cooldown=99;
  F.action(S,'decoy');run(S,.5,{});
  T('board4: downed enforcer does not react, active one does',
    S.enemies[0].mode==='down'&&S.enemies[1].mode==='decoy');
  S.board4.decoys=0;S.board4.decoyProj=null;
  T('board4: empty decoys refuse with NO DECOYS',
    F.action(S,'decoy')===false&&S.banner==='NO DECOYS');
  const S2=F.create({board4:true});
  T('board4: restart/load resets decoys to 2',S2.board4.decoys===2); }
{ const S=board4();
  S.board4.timer=.01;run(S,.1,{});
  const ag=S.enemies.find(e=>e.kind==='agent');
  S.player.x=240;S.player.face=1;S.attackGap=99;
  S.enemies.forEach(e=>{if(e!==ag){e.mode='dead';}});
  ag.x=900;ag.y=438;ag.mode='chase';ag.cooldown=99;
  F.action(S,'decoy');run(S,.5,{});
  T('board4: Agent turns to the decoy too',ag.mode==='decoy'); }
T('board4: actual decoy sprite wired, +1.5s durations',
  src.includes('drawDecoySprite')&&src.includes('XtrixPropSprites.decoy')&&
  src.includes('look:2.7,trap:6.0'));
T('board4: button layout HACK BLOCK DASH GRAB DECOY PUNCH KICK',
  src.includes('[hackBtn,blockBtn,dashBtn,grabBtn,decoyBtn,punchBtn,kickBtn]')&&
  src.includes("'WASD/ARROWS MOVE · J PUNCH · K KICK · T DECOY · '")&&
  !/board4\?[^:]*SPACE JUMP/.test(src));
T('test fight keeps JUMP and BURST',
  src.includes('[autoBtn,tapBtn,grabBtn,burstBtn,takedownBtn,blockBtn,dashBtn,jumpBtn,punchBtn,kickBtn]'));


T('parallax factors far/mid/foreground all boards (v141)',
  src.includes('[0,.13,.32],[.13,.57,.70],[.57,1,1]')&&
  read('js/board3.js').includes('[0,.15,.32],[.15,.80,.70],[.80,1,1]')&&
  read('js/game.js').includes('{f:.25')&&
  read('js/game.js').includes('{f:.38')&&
  (src.includes('cam*1.22')||src.includes('U.cam*1.22')));
T('parallax foreground edges only + reduced motion (v141)',
  src.includes('edge>86')&&read('js/board3.js').includes('edge>80')&&
  read('js/game.js').includes('edge>80')&&
  src.includes('U.reduced?1:band[2]')&&
  read('js/board3.js').includes('reduced?1:band[2]')&&
  read('js/game.js').includes('REDUCED_MOTION'));

/* v143 Cliff review slice: intent guard, spacing, haptics, cues */
{ const d=duel({keepBoth:true});const S=d.S,p=d.p,e=d.e,o=S.enemies[1];
  S.flow=true;S.combo.count=3;p.lastHitId=e.id;
  Object.assign(e,{x:p.x+76,y:p.y,mode:'chase',cooldown:99,hp:100,structure:160,structureMax:200});
  Object.assign(o,{x:p.x-160,y:p.y,mode:'chase',cooldown:99,hp:100,side:-1});
  const px=p.x;F.action(S,'punch');
  T('v143 flowSwitch does not abandon near-broken target',
    p.x===px&&S.flowStats.switches===0);
  o.mode='windup';o.t=9;o.modeDur=9;run(S,.4);p.mode='free';p.attack=null;
  F.action(S,'punch');
  T('v143 flowSwitch answers a windup threat',S.flowStats.switches>=1); }
{ const d=duel({keepBoth:true});const S=d.S,a=S.enemies[0],b=S.enemies[1];
  S.player.x=300;S.attackGap=99;
  Object.assign(a,{x:800,y:438,mode:'chase',cooldown:99,side:1});
  Object.assign(b,{x:812,y:440,mode:'chase',cooldown:99,side:1});
  run(S,1,{});
  T('v143 chase bodies separate, no stacking',
    Math.abs(a.x-b.x)>=40||Math.abs(a.y-b.y)>=24); }
T('v143 haptics wired + vibration-setting gated',
  src.includes('XtrixSfx.buzz')&&src.includes('structureBreak:[45,30,45]')&&
  read('js/settings-sfx.js').includes('buzz:function(p){buzz(p);}'));
T('v143 BROKEN ring + structure ticks (not color-only)',
  src.includes('BROKEN — TAKEDOWN')&&src.includes('g.ellipse(o.x,o.y+6')&&
  src.includes('structure ticks'));
T('v143 spec: unlock settled, wiring gated',
  read('docs/XTRIX_FLOW_CAPABILITY.md').includes('FLOW unlocks AFTER Board 4')&&
  read('docs/XTRIX_FLOW_CAPABILITY.md').includes('gated'));

/* v145 FLOW feedback: no silent FLOW/TAKEDOWN taps */
{ const d=duel(); d.e.structure=45;
  T('v145 takedown before BROKEN shows structure %',
    F.action(d.S,'takedown')===false&&/BREAK STRUCTURE FIRST — 50%/.test(d.S.banner)); }
{ const d=duel(); Object.assign(d.e,{mode:'broken',t:2,x:d.p.x+320,y:d.p.y});
  T('v145 BROKEN too far says get closer',
    F.action(d.S,'takedown')===false&&/BROKEN — GET CLOSER/.test(d.S.banner)); }
{ const d=duel(); Object.assign(d.e,{mode:'broken',t:2,x:d.p.x+80,y:d.p.y+120});
  T('v145 BROKEN wrong lane says same lane',
    F.action(d.S,'takedown')===false&&/BROKEN — SAME LANE/.test(d.S.banner)); }
{ const d=duel(); Object.assign(d.e,{mode:'broken',t:2}); d.p.blocking=true;
  T('v145 BROKEN while blocking says release BLOCK',
    F.action(d.S,'takedown')===false&&/RELEASE BLOCK/.test(d.S.banner)); }
{ const d=duel(); Object.assign(d.e,{mode:'broken',t:2}); d.p.mode='attack';
  T('v145 BROKEN mid-move says finish move',
    F.action(d.S,'takedown')===false&&/FINISH YOUR MOVE/.test(d.S.banner)); }
{ const d=duel({create:{flow:false}});
  T('v145 FLOW off takedown explains enable',
    F.action(d.S,'takedown')===false&&/XTRIX ARTS OFF/.test(d.S.banner));
  T('v145 FLOW toggle banners ON with next step',
    F.action(d.S,'flowToggle')&&/XTRIX ARTS ON — BREAK STRUCTURE/.test(d.S.banner)); }
{ const S=F.create({board4:true});
  T('v145 Board 4 FLOW explains unlock after Board 4',
    F.action(S,'flowToggle')===false&&/UNLOCKS AFTER BOARD 4/.test(S.banner)&&
    F.action(S,'takedown')===false&&/BASIC FIGHT HERE/.test(S.banner)); }
{ const d=duel(); d.S.intermission=1;
  T('v145 wave-clear FLOW tap gives feedback',
    F.action(d.S,'takedown')===false&&/WAVE CLEAR/.test(d.S.banner)); }
{ const d=duel(); d.S.status='won';
  T('v145 won FLOW tap gives feedback',
    F.action(d.S,'flowToggle')===false&&/SIMULATION CLEAR/.test(d.S.banner)); }
{ const d=duel(); d.S.status='lost';
  T('v145 lost takedown tap gives feedback',
    F.action(d.S,'takedown')===false&&/SIMULATION ENDED/.test(d.S.banner)); }
T('v145 ready/unavailable/flash CSS + label fit + tutorial hints',
  css.includes('.df-act.ready')&&css.includes('.df-act.unavailable')&&
  css.includes('.df-act.tap-flash')&&css.includes('.df-act.df-takedown')&&
  src.includes("classList.toggle('unavailable'")&&
  src.includes('flashBtn(autoBtn)')&&src.includes('flashBtn(takedownBtn)')&&
  src.includes('BROKEN ring = Runner closes in')&&src.includes('you tap TAKEDOWN')&&
  src.includes('XTRIX ARTS unlocks after Board 4 — basic fight here')&&
  src.includes("U.flowBtn.disabled=false"));

/* v145 FLOW sprite sheets wired (D.L. art) */
{ const flowSrc=read('js/flow-art.js');
  T('v145 flow art sets + poses present',
    flowSrc.includes('window.XtrixFlowArt')&&
    ['parry','palm','elbow','sweep','dodge','takedown',
     'guardbreak','flowstep','broken','kneel','stagger',
     'windupLow','parried'].every(k=>flowSrc.includes('"'+k+'"'))&&
    read('js/devtools.js').includes('js/flow-art.js?v=177')); }
{ const d=duel(); F.action(d.S,'punch');
  T('v145 FLOW punch1 uses palm pose',d.p.pose==='palm'); }
{ const d=duel({create:{flow:false}}); F.action(d.S,'punch');
  T('v145 BASIC punch pose unchanged',d.p.pose==='punch1'); }
{ const d=duel(); Object.assign(d.e,{mode:'broken',t:2,structure:100});
  F.step(d.S,.02,{});
  const brokenPose=d.e.pose; d.e.t=.5; F.step(d.S,.02,{});
  T('v145 broken then kneel enforcer poses',
    brokenPose==='broken'&&d.e.pose==='kneel');
  T('v145 takedown pose distinct from grab',
    F.action(d.S,'takedown')&&d.p.pose==='takedown'); }
{ const S=F.create({board4:true}); S.player.mode='takedown';
  F.step(S,.02,{});
  T('v145 Board 4 FLOW poses off',S.player.pose!=='takedown'); }
{ const S=F.create({board4:true});
  T('v147 Board4 basic before FLOW learned',S.flow===false&&
    F.action(S,'takedown')===false); }
{ const S=F.create({board4:true,flow:true});
  T('v147 Board4 FLOW when learned',S.flow===true&&S.flowLearned);
  const e=S.enemies[0];Object.assign(e,{mode:'broken',t:2,x:S.player.x+80,y:S.player.y});
  T('v147 Board4 takedown works',F.action(S,'takedown')===true); }
{ const S=F.create({board4:true,flow:true});
  const e=S.enemies[0],lx=S.board4.lines[0].x;
  Object.assign(e,{mode:'thrown',x:lx,y:438,z:1,vz:-10,vx:0,thrownHit:{}});
  F.step(S,.05,{});
  T('v147 Board4 env throw into rack/terminal',S.flowStats.envThrows===1); }
{ const S=F.create({board4:true,flow:true});
  const e=S.enemies[0];e.kind='agent';e.structure=0;
  F.action(S,'punch');F.step(S,.5,{});
  T('v147 Agent never structure-broken',e.mode!=='broken'); }

/* v150 floating joystick */
{ const v=F.joyVector(4,0,52);
  T('v150 joy deadzone',v.x===0&&v.mag===0); }
{ const v=F.joyVector(52,0,52);
  T('v150 joy full tilt =1',Math.abs(v.x-1)<1e-9&&v.mag===1); }
{ const v=F.joyVector(200,200,52);
  T('v150 joy diagonal clamped',Math.abs(Math.hypot(v.x,v.y)-1)<1e-9); }
{ const half=F.joyVector(26,0,52),full=F.joyVector(52,0,52);
  T('v150 joy magnitude walk<sprint',half.x>0&&half.x<full.x); }
{ const S=F.create({});const x0=S.player.x;
  F.step(S,.5,{mx:.5,my:0});
  const slow=S.player.x-x0;
  const S2=F.create({});const x2=S2.player.x;
  F.step(S2,.5,{right:true});
  T('v150 analog half speed, digital unchanged',
    Math.abs(slow-(S2.player.x-x2)/2)<2&&Math.abs((S2.player.x-x2)-122.5)<2); }
{ const S=F.create({});const y0=S.player.y;
  F.step(S,.5,{mx:0,my:-1});
  T('v150 analog lane up',S.player.y<y0-70); }
{ const src2=require('fs').readFileSync(__dirname+'/../js/dev-fight.js','utf8');
  const css2=require('fs').readFileSync(__dirname+'/../css/main.css','utf8');
  const set2=require('fs').readFileSync(__dirname+'/../js/settings-sfx.js','utf8');
  T('v150 joyzone+multitouch+setting wired',
    src2.includes('df-joyzone')&&src2.includes('setPointerCapture')&&
    src2.includes('xtrix-joystick')&&css2.includes('.df-joyknob')&&
    set2.includes('xsJoystick')); }
{ const css3=require('fs').readFileSync(__dirname+'/../css/main.css','utf8');
  T('v151 fight cluster pinned right when pad hidden',
    /\.df-acts\{[^}]*margin-left:auto/.test(css3)); }


T('option B animation: windup strike recover cycles',
  src.includes('function animPose')&&src.includes('windup: coil back')&&
  src.includes('strike lunge'));

/* v156 AUTO fighter (D.L.): tap engages, specials manual */
{ const d=duel(); T('v156 arena AUTO default on, FLOW on',
    d.S.auto===true&&d.S.flow===true&&!d.S.board4); }
{ const d=duel(); d.e.x=d.p.x+420;d.e.y=d.p.y+60;d.e.mode='chase';
  F.action(d.S,'tap');
  for(let i=0;i<240;i++)F.step(d.S,1/60,{});
  T('v156 tap: auto approach + lane align + strikes land',
    d.S.autoStats.taps===1&&d.S.hits>0&&Math.abs(d.e.y-d.p.y)<60); }
{ const d=duel(); d.e.x=d.p.x+90;d.e.y=d.p.y;
  Object.assign(d.e,{mode:'windup',t:.1,attackName:'punch1',face:-1});
  F.action(d.S,'tap'); const hp=d.p.hp;
  for(let i=0;i<90;i++)F.step(d.S,1/60,{});
  T('v156 auto-parry faced windup, no damage',
    d.S.flowStats.parries>0&&d.p.hp===hp); }
{ const d=duel(); Object.assign(d.e,{mode:'broken',t:2,
    x:d.p.x+60,y:d.p.y}); F.action(d.S,'tap');
  for(let i=0;i<60;i++)F.step(d.S,1/60,{});
  T('v156 broken never auto-takedown (special button)',
    d.e.mode==='broken'&&/TAKEDOWN/.test(d.S.banner)); }
{ const d=duel(); const x0=d.p.x; F.action(d.S,'tap');
  for(let i=0;i<30;i++)F.step(d.S,1/60,{mx:-1,my:0});
  T('v156 joystick manual override moves Runner left',
    d.p.x<x0-40); }
{ const d=duel(); F.action(d.S,'autoToggle');
  const a=!d.S.auto&&d.S.flow; F.action(d.S,'autoToggle');
  const b=!d.S.auto&&!d.S.flow; F.action(d.S,'autoToggle');
  T('v156 cycle AUTO->FLOW->BASIC->AUTO',a&&b&&d.S.auto&&d.S.flow); }

console.log('dev-fight '+pass+'/'+(pass+fail.length)+
  (fail.length?' FAIL '+fail.join('; '):''));
process.exit(fail.length?1:0);
