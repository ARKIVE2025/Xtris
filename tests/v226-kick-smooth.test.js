"use strict";
/* v226: Runner kick smoothness (D.L. phone feedback).
   Old: 10 frames sampled across whole 5s clip, linear in .44s.
   New: 18-frame kick-arc sheets, eased map, extension at hitAt. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
global.XtrixDevTest={canUse:()=>true};
global.XtrixCharacters={runnerId:()=>'runnerM'};
delete global.XtrixFightArt;
const F=require(path.join(R,'js/dev-fight.js'));
const K=require(path.join(R,'js/kling-frames.js'));
const df=fs.readFileSync(path.join(R,'js/dev-fight.js'),'utf8');
const kf=fs.readFileSync(path.join(R,'js/kling-frames.js'),'utf8');
/* sheet geometry: 18 frames 6x3, cell heights, widths */
T('female kick 18f',K.frames['female-kick']===18);
T('male kick 18f',K.frames['male-kick']===18);
T('kick cols 6',K.cols['female-kick']===6&&K.cols['male-kick']===6);
T('kick cell h 400',K.heights['female-kick']===400&&K.heights['male-kick']===400);
T('kick widths',K.widths['female-kick']===459&&K.widths['male-kick']===470);
T('safeFrame clamps 17',K.safeFrame('female-kick',99)===17);
T('safeFrame other sheets 9',K.safeFrame('female-punch',99)===9);
/* webp sheet pixel size = cols*cellW x 3*400 (VP8L/VP8 header) */
function webpSize(p){
  const b=Buffer.from(fs.readFileSync(p,'utf8').replace(/\s/g,''),'base64');
  const tag=b.toString('ascii',12,16);
  if(tag==='VP8L')return[1+((b[22]|(b[23]<<8)|((b[24]&63)<<16))&16383),
    1+(((b[24]>>6)|(b[25]<<2)|((b[26]&15)<<10))&16383)];
  if(tag==='VP8 ')return[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];
  if(tag==='VP8X')return[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];
  return[0,0];
}
let s=webpSize(path.join(R,'assets/kling-frames/female-kick.webp.b64'));
T('female sheet 2754x1200',s[0]===2754&&s[1]===1200);
s=webpSize(path.join(R,'assets/kling-frames/male-kick.webp.b64'));
T('male sheet 2820x1200',s[0]===2820&&s[1]===1200);
/* eased timing: monotonic, extension frame 8 at hitAt progress .32,
   hold through active to .60, recover to 17 */
const seq=[0,.08,.16,.24,.32,.45,.60,.75,.9,1].map(p=>F.kickFrameFor(p));
T('frame map monotonic',seq.every((v,i)=>i===0||v>=seq[i-1]));
T('starts guard frame 0',F.kickFrameFor(0)===0);
T('extension at hitAt',F.kickFrameFor(.16/.50)===8);
T('extension holds active',F.kickFrameFor(.30/.50)===11);
T('ends recover 17',F.kickFrameFor(1)===17);
T('dense windup frames',F.kickFrameFor(.16)>=3&&F.kickFrameFor(.24)>=5);
/* kick timing contract */
T('frame data kick',F.FRAME_DATA.kick.startup===.16&&
  F.FRAME_DATA.kick.active===.14&&F.FRAME_DATA.kick.recovery===.20);
T('anchor support foot .30',df.includes("frame:kickFrameFor(pr),anchor:.30"));
T('no linear kick ff(pr)',!df.includes("g+'-kick',frame:ff(pr)"));
/* gameplay: kick still lands honest range + auto-face (v225 kept) */
function run(S,sec){let l=sec;while(l>0){const d=Math.min(l,.02);
  F.step(S,d,{});l-=d;}}
function board4(){const S=F.create({art:null,board4:true});
  S.auto=false;const p=S.player;
  Object.assign(p,{x:640,y:438,face:1,hp:100,focus:0,structure:0});
  S.enemies.forEach(e=>Object.assign(e,{hp:300,maxHp:300,
    structure:0,cooldown:99,side:1}));
  S.attackGap=99;S.events.length=0;return{S,p};}
let {S,p}=board4();let a=S.enemies[0];S.enemies=[a];
Object.assign(a,{x:568,y:438,mode:'chase',cooldown:99});
F.action(S,'kick');run(S,.55);
T('kick auto-faces + lands behind',p.face===-1&&a.hp<300);
({S,p}=board4());a=S.enemies[0];S.enemies=[a];
Object.assign(a,{x:900,y:438,mode:'chase',cooldown:99});
F.action(S,'kick');run(S,.55);
T('kick whiff out of range no combo',a.hp===300&&S.combo.count===0);
/* preserved + version */
T('enforcer x.92 kept',df.includes(
  "(o.kind==='enforcer'||o.kind==='enforcer2')?.92:1"));
T('lazy fetch v226',kf.includes(".webp.b64?v=226"));
T('version v226',fs.readFileSync(path.join(R,'index.html'),'utf8')
  .includes('VERSION v226'));
T('sw v226',fs.readFileSync(path.join(R,'sw.js'),'utf8')
  .includes('jack-in-v226'));
const man=JSON.parse(fs.readFileSync(
  path.join(R,'assets/kling-frames/manifest.json'),'utf8'));
T('manifest kick 18f 6x3',man['female-kick'].frames===18&&
  man['male-kick'].grid==='6x3 row-major');
console.log(pass+'/'+(pass+fail.length)+' v226-kick-smooth'+
  (fail.length?' FAIL: '+fail.join('; '):''));
process.exit(fail.length?1:0);
