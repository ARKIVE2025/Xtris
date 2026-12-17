"use strict";const fs=require('fs'),vm=require('vm'),path=require('path');const R=path.join(__dirname,'..');
let n=0,f=0;const T=(m,c)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const sb={console,Math};sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(R,'js/runner-engine.js'),'utf8'),sb);const E=sb.XtrixRunner;
function mk(speeds){const S={world:2600,floor:1,player:{x:2000,dir:1,hidden:false,moving:false,sprinting:false,phase:0},
 people:speeds.map((sp,i)=>({x:500+i*8,dir:1,phase:0,target:2400,pauseT:0,speed:sp,moving:false,lane:0})),
 hides:[],trace:0,hunted:false,noise:null,proj:null,throws:2,code:{on:false,charge:100},working:false,freed:false,upgraded:true,trap:'place',margin:40,intercept:null,dash:0,cooldown:0};
 E.possess(S,S.people[speeds.length-1]);S.agent.x=2400;return S;}
let S=mk([50,50,50,50]);for(let i=0;i<60;i++)E.updatePeople(S,1/60);
T('slow NPC phase ~speed/17.3 not 11/s',S.people[0].phase>2&&S.people[0].phase<3.6);
T('per-person strideMul differs',new Set(S.people.map(w=>w.strideMul)).size>2);
T('crowded people depth-offset apart',S.people.some(w=>w.yOff<-3)&&S.people.some(w=>w.yOff>3));
let S2=mk([100,50,50,50]);for(let i=0;i<60;i++)E.updatePeople(S2,1/60);
T('faster walker higher cadence',S2.people[0].phase>S2.people[1].phase*1.5);
const css=fs.readFileSync(path.join(R,'css/main.css'),'utf8');
T('search pill top+pointer-events none',/#searchWrap[^{]*\{[^}]*top:8px[^}]*pointer-events:none/.test(css));
T('music toggle hidden fixed circle gone',css.includes('#musicToggle{display:none'));
const set=fs.readFileSync(path.join(R,'js/settings-sfx.js'),'utf8');
T('fullscreen inside settings panel',set.includes('panel.appendChild(fsBtn)')&&set.includes('FULLSCREEN'));
T('gear at right 10',set.includes("right:calc(env(safe-area-inset-right,0px) + 10px)"));
const b3=fs.readFileSync(path.join(R,'js/board3.js'),'utf8');
T('label declutter',b3.includes('crowded')&&b3.includes('run.codeOn||!crowded'));
console.log(`v140 ${n-f}/${n}`);process.exit(f?1:0);
