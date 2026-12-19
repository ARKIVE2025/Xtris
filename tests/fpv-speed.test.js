/* v90: FPV elevator, faster Agent, locked FASTER RUN (D.L. Dec 14). */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
let n=0,f=0;const T=(m,c)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const sb={console,Math};sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
vm.runInContext(read('js/runner-engine.js'),sb);
const E=sb.XtrixRunner;
function state(opts){
  const S=Object.assign({world:3000,floor:1,
    player:{x:1000,dir:1,hidden:false,moving:false,sprinting:false,phase:0},
    people:[400,1400,1900,2400].map(x=>({x,dir:1,phase:0,target:x,pauseT:9,speed:50,moving:false,host:false})),
    hides:[{x:1490}],trace:10,hunted:false,noise:null,proj:null,throws:2,
    code:{on:false,charge:100},working:false,freed:false,upgraded:true,pointBlank:true,
    trap:'place',margin:40,intercept:null,dash:0,cooldown:0,events:[],
    onEvent:name=>S.events.push(name)},opts||{});
  E.possess(S,S.people[3]);return S;
}
const step=(S,sec)=>{for(let i=0;i<Math.round(sec*20);i++)E.updateAgent(S,.05)};

/* speeds: chase 297 (D.L. Dec 14), hunted 216, player/host untouched */
T('chase 297 hunted 216',E.RULES.agentChase===297&&E.RULES.agentHunted===216);
T('player walk/sprint unchanged',E.RULES.walk===182&&E.RULES.sprint===296);
T('chase 1 faster than sprint, hunted unchanged below it',
  E.RULES.agentChase===E.RULES.sprint+1&&E.RULES.agentHunted>182&&E.RULES.agentHunted<296);
T('host speeds untouched',[58,64,78,72].every((v,i)=>E.RULES.floors[i+1].hostSpeed===v));
{const S=state();Object.assign(S.agent,{x:700,transformed:true,state:'chase',lastSeen:1000,dir:1});
 E.updateAgent(S,.05);T('chase moves at 297',Math.abs(S.agent.x-(700+297*.05))<.01);}
{const S=state({hunted:true,trace:100});Object.assign(S.agent,{x:700,transformed:true,state:'chase',lastSeen:1000,dir:1});
 E.updateAgent(S,.05);T('hunted moves at 216',Math.abs(S.agent.x-(700+216*.05))<.01);}
/* straight sprint no longer opens distance (297 vs 296); walking does not */
{const S=state();Object.assign(S.agent,{x:800,transformed:true,state:'chase',lastSeen:1000,dir:1});
 for(let i=0;i<40;i++){E.movePlayer(S,1,true,.05);S.agent.lastSeen=S.player.x;E.updateAgent(S,.05);}
 T('2s sprint gap shrinks, not caught from 200',!S.caught&&S.player.x-S.agent.x<200&&S.player.x-S.agent.x>190);}
{const S=state();Object.assign(S.agent,{x:900,transformed:true,state:'chase',lastSeen:1000,dir:1});
 for(let i=0;i<80&&!S.caught;i++){E.movePlayer(S,1,false,.05);S.agent.lastSeen=S.player.x;E.updateAgent(S,.05);}
 T('walking away gets caught',!!S.caught);}
/* hide and trap windows survive the speed-up */
{const S=state();S.trace=80;S.player.x=1490;S.player.hidden=true;
 Object.assign(S.agent,{x:1200,transformed:true,state:'chase'});
 E.updateAgent(S,.05);T('hide bypass still starts, Trace -35',!!S.agent.bypass&&S.trace===45);
 step(S,2);T('hidden player never caught',!S.caught);}
{const S=state();Object.assign(S.agent,{x:1200,transformed:true,state:'trapped',trapT:3});
 S.player.x=1210;step(S,2.9);T('full 3s trap holds',S.agent.state==='trapped'&&!S.caught);
 step(S,.2);T('trap ends after 3s',S.agent.state!=='trapped');}

/* FPV elevator: art, order, timing, terminal, fallback */
const game=read('js/game.js'),idx=read('index.html'),sw=read('sw.js'),art=read('js/elevator-art.js');
T('art is one FPV car, no baked floor text',art.includes('XtrixElevatorArt')&&!art.includes('B-12'));
T('art size reasonable',art.length<200000);
T('art loads before game, precached',
  idx.indexOf('js/elevator-art.js')<idx.indexOf('js/game.js')&&sw.includes("'js/elevator-art.js'"));
T('FPV only for elevator rides',game.includes("tr.kind==='elevator'&&drawFpvElevator(tr,close)"));
T('code-drawn fallback kept',game.includes("gx.fillStyle='#141a16'"));
T('real counter from state',game.includes('tr.from.floorNo+(to.floorNo-tr.from.floorNo)*cp'));
T('doors slide from painted panels',game.includes('gap*lw*0.94')&&game.includes('gap*rw*0.94'));
T('reduced motion respected',game.includes('!REDUCED_MOTION'));
T('ride timing unchanged',game.includes("kind==='elevator'?3.0:1.2")&&
  game.includes("var swapAt=transition.kind==='elevator'?1.1:0.5")&&
  game.includes('transition.t>=0.65')&&game.includes('dur:devRide?86400'));
T('Operator lines kept',game.includes('UPLOADING FLOOR PLAN'));

/* FASTER RUN v173/v174: visible, Chair after Board 3, sprint never past Agent */
const B=require(path.join(R,'js/board2.js'));
T('locked capability exported',Array.isArray(B.CAP_LOCKED)&&B.CAP_LOCKED.length===1&&
  B.CAP_LOCKED[0].name==='FASTER RUN'&&B.CAP_LOCKED[0].locked===true);
T('no faster-run lesson step',!B.level('build').steps.some(s=>/FASTER RUN/i.test(s.teach+s.q)));
T('capability cinematic, no steps',B.level('build').steps.length===0&&B.CAP_SCENES.length===7);
{const p=B.complete(B.fresh(),'build',{},'R');
 T('completion writes no faster-run unlock',!JSON.stringify(p).includes('faster'));}
const b2=read('js/board2.js'),eng=read('js/runner-engine.js');
T('locked chip rendered, not a button',b2.includes("el('div','cap-locked')"));
T('engine sprint 296 kept, faster walk 198',eng.includes('fasterWalk:198')&&eng.includes('sprint:296')&&!eng.includes('302'));
T('v121 version/cache',idx.includes('VERSION v158')&&sw.includes("jack-in-v158"));

console.log('fpv-speed '+(n-f)+'/'+n);
process.exit(f?1:0);
