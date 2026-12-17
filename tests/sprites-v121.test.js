/* XTRIX v121 sprite replacement (D.L., Dec 16 2026: new sprite
   sheets, "Put them in the whole game, art only"). Pins the art
   data contracts the engines already rely on - exact pose keys,
   true WebP data, anchors inside the image, preserved display
   heights, capability chamber set, untouched enforcers - and
   spot-checks that no gameplay number moved with the art. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
function load(f){const sb={window:{}};sb.globalThis=sb;vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(R,f),'utf8'),sb,{filename:f});
  return sb;}
function keys(o){return Object.keys(o||{}).sort().join(',')}
function same(o,list){return keys(o)===list.slice().sort().join(',')}
/* WebP dimensions from the container header, no decoder needed. */
function webp(uri){
  if(!/^data:image\/webp;base64,/.test(uri||''))return null;
  const b=Buffer.from(uri.split(',')[1],'base64');
  if(b.length<30||b.toString('ascii',0,4)!=='RIFF'||
     b.toString('ascii',8,12)!=='WEBP')return null;
  const kind=b.toString('ascii',12,16);
  if(kind==='VP8X')return{w:1+b.readUIntLE(24,3),h:1+b.readUIntLE(27,3)};
  if(kind==='VP8 ')return{w:b.readUInt16LE(26)&0x3fff,
    h:b.readUInt16LE(28)&0x3fff};
  if(kind==='VP8L'){const n=b.readUInt32LE(21);
    return{w:1+(n&0x3fff),h:1+((n>>14)&0x3fff)};}
  return null;
}
function anchored(p){const d=p&&webp(p.src);
  return !!d&&p.ax>0&&p.ay>0&&p.ax<d.w&&p.ay<=d.h;}

const runners=load('js/runner-sprites.js').window.XtrixRunnerSprites;
const agent=load('js/agent-sprites.js').window.XtrixAgentSprites;
const fight=load('js/fight-art.js').window.XtrixFightArt;
const capSb=load('js/capability-art.js');
const cap=capSb.window.XtrixCapabilityArt||capSb.XtrixCapabilityArt;

const gamePoses=['idle','walk','run','crouch','search','hack','caught'];
T('runner sets exact',same(runners,['runnerM','runnerF']));
for(const who of ['runnerM','runnerF']){
  T(who+' gameplay poses exact',same(runners[who],gamePoses));
  T(who+' gameplay WebP + anchors in bounds',
    gamePoses.every(p=>anchored(runners[who][p])));
}
T('male idle height preserved',runners.runnerM.idle.ay>=222&&
  runners.runnerM.idle.ay<=234);
T('female idle height preserved',runners.runnerF.idle.ay>=221&&
  runners.runnerF.idle.ay<=233);
T('crouch poses read low, not standing',
  ['runnerM','runnerF'].every(w=>
    runners[w].crouch.ay<runners[w].idle.ay*0.78));

const agentPoses=['idle','walk','chase','transform','grab'];
T('agent poses exact',same(agent,agentPoses));
T('agent WebP + anchors in bounds',agentPoses.every(p=>anchored(agent[p])));
T('agent idle height preserved',agent.idle.ay>=238&&agent.idle.ay<=250);
T('agent taller than runners',agent.idle.ay>runners.runnerM.idle.ay);

const fightPoses=['idle','walk','punch1','punch2','punch3','kick','jump',
  'jumpKick','block','grab','throwPose','hurt','down','getup'];
T('fight sets exact',
  same(fight,['runnerM','runnerF','enforcer','enforcer2']));
for(const who of ['runnerM','runnerF']){
  T(who+' fight poses exact',same(fight[who],fightPoses));
  T(who+' fight WebP + anchors in bounds',
    fightPoses.every(p=>anchored(fight[who][p])));
  T(who+' fight idle anchor sane',fight[who].idle.ay>=255&&
    fight[who].idle.ay<=272);
  T(who+' down is on the ground',fight[who].down.ay<fight[who].idle.ay*0.45);
}
const foePoses=['idle','walk','punch1','kick','hurt','down','getup','held'];
for(const who of ['enforcer','enforcer2']){
  T(who+' still present, 8 poses',same(fight[who],foePoses));
  T(who+' WebP + anchors in bounds',foePoses.every(p=>anchored(fight[who][p])));
}

const capRaw=fs.readFileSync(path.join(R,'js/capability-art.js'),'utf8');
T('capability exactly 7 WebP',
  (capRaw.match(/data:image\/webp;base64,/g)||[]).length===7);
T('capability room present',!!(cap&&webp(cap.room)));
T('capability cutouts exact',!!cap&&
  same(cap.runnerM,['idle','crouch'])&&same(cap.runnerF,['idle','crouch'])&&
  same(cap.agent,['idle','walk']));
T('capability shared 960 canvas',!!cap&&
  [cap.runnerM.idle,cap.runnerM.crouch,cap.runnerF.idle,cap.runnerF.crouch,
   cap.agent.idle,cap.agent.walk].every(u=>{const d=webp(u);
     return d&&d.h===960&&d.w>200;}));

/* Art only: the shared runner numbers did not move. */
const engine=fs.readFileSync(path.join(R,'js/runner-engine.js'),'utf8');
T('speeds unchanged 182/296/297/216',/walk:182,sprint:296/.test(engine)&&
  /agentChase:297,agentHunted:216/.test(engine));

const idx=fs.readFileSync(path.join(R,'index.html'),'utf8'),
  sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
T('v121 version/cache',idx.includes('VERSION v121')&&
  idx.includes('id="titleVersion">v121<')&&sw.includes('jack-in-v121'));
T('sprite files cache-busted v121',
  ['runner-sprites','agent-sprites','capability-art','fight-art']
    .every(f=>idx.includes('js/'+f+'.js?v=121')));
T('sprite files precached',
  ['runner-sprites','agent-sprites','capability-art','fight-art']
    .every(f=>sw.includes('js/'+f+'.js')));

console.log('sprites-v121 '+pass+'/'+(pass+fail.length)+
  (fail.length?' FAIL: '+fail.join('; '):''));
process.exit(fail.length?1:0);
