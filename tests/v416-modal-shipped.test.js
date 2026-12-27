/* v416 Modal completion (D.L.: "complete it all"): the loop is
   closed end to end — submit → Admin review → SHIP → the build
   goes LIVE in the game → builder credited → Admin can UNSHIP.
   1. Backend shipped channel: public read returns ONLY shipped,
      re-validates on read, skips + reports invalid, no uid/email.
   2. Game-side player: shipped BOARD packages play on a data-only
      runner (objective completes → builder credited on finish).
   3. Shipped mechanics join the fighting-copy preview list;
      shipped features are listed with honest wording.
   4. Credits read the same shipped channel; unship removes both
      the game listing and the credit.
   5. Rollback safety: corrupt shipped package skipped, list fine. */
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const idx=fs.readFileSync('index.html','utf8'),adm=fs.readFileSync('admin.html','utf8'),
      m=fs.readFileSync('js/modal.js','utf8'),pk=fs.readFileSync('js/modal-package.js','utf8'),
      sh=fs.readFileSync('js/shipped.js','utf8'),cr=fs.readFileSync('js/credits.js','utf8'),
      aj=fs.readFileSync('js/admin.js','utf8'),
      lib=fs.readFileSync('backend/functions/lib.js','utf8'),
      bidx=fs.readFileSync('backend/functions/index.js','utf8');
let n=0;const ok=(c,x)=>{assert(c,x);n++;};

/* --- pins / static --- */
ok(fs.readFileSync('js/version.js','utf8').includes("'v416'"),'version v416');
ok(idx.includes('js/shipped.js?v=416'),'shipped.js loaded v416');
ok(idx.includes('js/modal.js?v=416'),'modal query v416');
ok(idx.includes('js/credits.js?v=416'),'credits query v416');
ok(adm.includes('js/admin.js?v=416'),'admin query v416');
ok(fs.readFileSync('sw.js','utf8').includes("'js/shipped.js'"),'shipped.js in SW precache');
ok(idx.indexOf('js/shipped.js')<idx.indexOf('js/modal.js'),'shipped loads before modal');
ok(idx.indexOf('js/shipped.js')<idx.indexOf('js/credits.js'),'shipped loads before credits');

/* --- 1. backend channel (source + lib logic) --- */
ok(bidx.includes('listShippedModalBuilds'),'backend exposes the shipped channel action');
ok(bidx.indexOf('listShippedModalBuilds')<bidx.indexOf('sign_in_required'),'shipped channel is a PUBLIC read (before the auth gate)');
ok(bidx.includes('.where("status","==","shipped")'),'channel query is shipped-only');
ok(lib.includes('function shippedModalList('),'lib builds the shipped list');
ok(lib.includes('function shippedModalView('),'lib builds a shipped view');
ok(lib.includes('modalShippedInvalid'),'lib flags shipped-but-invalid for Admin');
ok(bidx.includes('view.shippedInvalid=true'),'admin list flags invalid shipped packages');
const L=require('../backend/functions/lib.js');
function boardPkg(over){
  const p={schema:'xtrix.modal.board',version:1,kind:'board',id:'test-board',title:'TEST BOARD',
    creator:{name:'TEST BUILDER'},
    brief:{goal:'',controls:'',assets:'',rules:'',locks:'',proof:''},
    board:{type:'side-scroller',theme:'office',length:1200,floors:1,objective:'escape',exit:'phone',
      npcs:3,enforcers:0,agent:false,props:['desk'],notes:'One clear route across the floor.'},
    mechanics:[],fragments:['SHELL','LAYOUT','OBJECTIVE','EXIT'],
    proof:{creatorCompleted:true,playtested:true,before:'',after:''},
    rights:{original:true,notes:'Original work.'}};
  return Object.assign(p,over||{});
}
let docs=[
  {id:'a1',status:'shipped',uid:'SECRETUID',freedName:'SECRETNAME',package:boardPkg()},
  {id:'a2',status:'approved',package:boardPkg()},
  {id:'a3',status:'pending',package:boardPkg()},
  {id:'a4',status:'rejected',package:boardPkg()},
  {id:'a5',status:'shipped',package:{schema:'nope'}},
  {id:'a6',status:'shipped',package:boardPkg({title:'SECOND BUILD',creator:{name:'SECOND BUILDER'}})}
];
let out=L.shippedModalList(docs);
ok(out.items.length===2,'only shipped + valid packages are listed (got '+out.items.length+')');
ok(out.invalid.length===1&&out.invalid[0]==='a5','invalid shipped package skipped and reported by id');
ok(out.items[0].creatorName==='TEST BUILDER','creator name carried for credit');
ok(!('uid' in out.items[0])&&!('freedName' in out.items[0]),'shipped view carries NO uid / freedName');
ok(!JSON.stringify(out.items).includes('SECRET'),'no account identity leaks into the public list');
ok(L.shippedModalView(docs[1])===null,'approved (not shipped) never views as shipped');
ok(L.modalShippedInvalid(docs[4])===true,'shipped-but-invalid flagged');
ok(L.modalShippedInvalid(docs[0])===false,'valid shipped not flagged');
/* unship = status leaves "shipped" → gone from the channel */
docs[0].status='approved';
out=L.shippedModalList(docs);
ok(out.items.length===1&&out.items[0].id==='a6','unshipped build leaves the channel on the next read');

/* --- client channel + runner (vm, no DOM) --- */
const store={};
const sb={console,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}},
  CustomEvent:function(){},document:undefined,fetch:()=>Promise.reject(new Error('offline'))};
sb.window=sb;sb.self=sb;vm.createContext(sb);
vm.runInContext(pk,sb);vm.runInContext(sh,sb);
const S=sb.window.XtrixShipped,P=sb.window.XtrixModalPackage;
ok(S&&typeof S.fetchBuilds==='function','shipped api present');
ok(typeof S.newSim==='function'&&typeof S.stepSim==='function','data-only runner sim present');

/* local mirror: only SHIPPED records list; approval alone does not */
store['xtrix-modal-submissions-v1']=JSON.stringify([
  {option:5,status:'PENDING',package:boardPkg()},
  {option:5,status:'SHIPPED',package:boardPkg()},
  {option:5,status:'SHIPPED',package:{bad:1}}]);
let mir=S.mirrorBuilds();
ok(mir.builds.length===1&&mir.builds[0].title==='TEST BOARD','mirror lists shipped only');
ok(mir.invalidCount===1,'mirror skips + counts a corrupt shipped package instead of crashing');

/* --- 2. shipped board plays end to end (sim) --- */
function playToEnd(pkg,input){
  const sim=S.newSim(P.validate(pkg).package);
  let guard=0;
  while(!sim.done&&guard++<60*180)S.stepSim(sim,input,1/60);
  return sim;
}
let sim=playToEnd(boardPkg(),{right:true});
ok(sim.done&&sim.won,'escape board: runner reaches the exit and wins');
ok(sim.pkg.creator.name==='TEST BUILDER','finish state carries the builder name for credit');
{
  const hp=P.validate(boardPkg({board:{type:'side-scroller',theme:'hotel',length:1200,floors:1,objective:'hack',exit:'door',npcs:2,enforcers:0,agent:false,props:[],notes:'Hack every terminal then leave.'}})).package;
  const hs=S.newSim(hp);let g=0;
  while(!hs.done&&g++<60*240){
    const near=hs.terms.some((tm,i)=>!hs.hacked[i]&&Math.abs(tm.x-hs.x)<40);
    S.stepSim(hs,near?{hack:true}:{right:true},1/60);
  }
  sim=hs;
}
ok(sim.done&&sim.won,'hack board: terminals hacked en route, exit reached');
sim=playToEnd(boardPkg({board:{type:'side-scroller',theme:'office',length:1200,floors:1,objective:'rescue',exit:'phone',npcs:3,enforcers:0,agent:false,props:[],notes:'Free everyone then leave.'}}),{right:true});
ok(sim.done&&sim.won&&Object.keys(sim.freedNpc).length===3,'rescue board: all people freed, then exit');
/* the Agent is a hard wall: with the Agent on, standing still loses */
sim=S.newSim(P.validate(boardPkg({board:{type:'side-scroller',theme:'office',length:2600,floors:1,objective:'escape',exit:'phone',npcs:3,enforcers:0,agent:true,props:[],notes:'The Agent hunts this one.'}})).package);
{let g2=0;while(!sim.done&&g2++<60*60)S.stepSim(sim,{},1/60);}
ok(sim.done&&!sim.won,'Agent catches an idle runner — unkillable, unhurried, final');
/* bullet-time slows the WORLD, never the runner */
let pkgBt=P.validate(boardPkg({mechanics:[P.bulletTime()]} )).package;
let simBt=S.newSim(pkgBt);simBt.x=600;
S.stepSim(simBt,{bt:true},1/60);
ok(simBt.btUntil>simBt.t,'bullet time triggers from bounded data');
let simBt2=S.newSim(pkgBt);simBt2.agent={x:0};simBt2.x=600;simBt2.btUntil=1e9;
S.stepSim(simBt2,{},1);
ok(Math.abs(simBt2.agent.x-300*0.5)<1,'bullet time: Agent moves at slowPct (50%) of 300');
/* firearm downs an enforcer; NPCs are never in the line of fire logic */
let pkgGun=P.validate(boardPkg({board:{type:'fight',theme:'vault',length:1200,floors:1,objective:'escape',exit:'door',npcs:1,enforcers:1,agent:false,props:[],notes:'Fight through to the door.'},mechanics:[P.firearm()]})).package;
let simG=S.newSim(pkgGun);simG.enfs[0].x=simG.x+120;
{let g3=0;while(!simG.enfs[0].down&&g3++<600)S.stepSim(simG,{fire:true},1/60);}
ok(simG.enfs[0].down,'firearm downs the enforcer it was bounded to hit');
ok(simG.npcs.length===1,'NPC still standing — never a target');

/* --- 3. feature / mechanic honesty --- */
ok(sh.includes('needs a game update'),'feature wording is honest: needs a game update');
ok(sh.includes('NOT faked'),'feature is never faked live');
ok(sh.includes('SHIPPED BUILDS — PLAY WHAT THE COMMUNITY BUILT'),'shipped section heading in Modal');
ok(sh.includes('PREVIEW IN THE FIGHTING COPY'),'shipped mechanic joins the preview list');
ok(m.includes('XtrixShipped.section()'),'Modal renders the shipped section');
ok(m.includes('previewMechanic'),'fighting copy can preview a shipped mechanic');
ok(m.includes("['Shipped','live in the game"),'glossary gains SHIPPED in plain words');
ok(m.includes('SHIPPED means LIVE IN THE GAME'),'Luna teaches submit → review → SHIP = live');
ok(pk.includes('When a reviewer SHIPS your build'),'the Muse brief teaches the shipped ending too');

/* --- 4. credits on the same channel --- */
ok(cr.includes('XtrixShipped.fetchBuilds'),'credits read the shipped channel');
ok(cr.includes('unshipping removes the credit'),'credits note: unship removes the credit');

/* --- 5. admin ship / unship --- */
ok(aj.includes('SHIP — GO LIVE IN THE GAME'),'Admin gains the SHIP action');
ok(aj.includes('UNSHIP — TAKE OUT OF THE GAME'),'Admin gains the UNSHIP action');
ok(aj.includes("data-modal-review=\"shipped\""),'SHIP rides the existing review path (status shipped)');
ok(aj.includes('SHIPPED BUT INVALID'),'Admin sees shipped-but-invalid packages');
ok(aj.includes('SHIP this build? It goes LIVE in the game'),'SHIP confirms in plain words first');
console.log('v416 modal-shipped: '+n+' checks PASS');
