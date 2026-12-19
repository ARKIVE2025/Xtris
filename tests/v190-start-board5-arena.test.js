/* v190 D.L.: start descriptions out, Board 5 human scale +
   traversal buttons, arena button setup approved. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const R=path.join(__dirname,'..');let n=0;
const t=(c,m)=>{assert(c,m);n++;};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const idx=read('index.html'),df=read('js/dev-fight.js'),sw=read('sw.js');
const start=idx.split('class="title-screen"')[1].split('id="capladder"')[0];
t(!start.includes('Steal the manifest'),'tagline removed');
t(!/<button class="jackin[^>]*>[^<]*<small>/.test(idx),'board sublines removed');
t(start.includes('XTRIX')&&start.includes('JACK IN')&&
  start.includes('DEVELOPER')&&start.includes('HIGHEST SCORE'),'kept title/dev/scores');
t(idx.includes('VERSION v190')&&sw.includes('jack-in-v190'),'v190 bump');
t(df.includes('isPlayer?180:o.kind===\'enforcer2\'?176:172'),'board5 ~180 scale');
t(df.includes("roof-crates',sx0+1180,ARENA.minY+36,62")&&
  df.includes("roof-water-tower',sx0+1450,ARENA.minY+34,250"),'props rescaled');
t(df.includes('traversal = MOVE + JUMP only')&&
  df.includes("S.roof.phase!=='fight'"),'traversal buttons');
t(JSON.stringify([180,220,260,300,340])&&df.includes('gaps:[180,220,260,300,340]')&&
  df.includes('jumpVel:800'),'jump physics unchanged');
/* arena setup already v183 + v190 lane double-tap */
t(df.includes('[contextBtn,tapBtn,blockBtn,grabBtn,punchBtn,kickBtn]'),'arena 4 big + context');
t(df.includes("anyBroken?'TAKEDOWN!':'GRAB'"),'grab becomes takedown');
t(df.includes('double-tap pad up/down = lane dodge')&&
  df.includes("doAction('dash',{dy:-1})"),'up/down lane dodge');
t(df.includes('650')&&df.includes('dashGesture'),'accidental dash guard');
const sb={console,Math};sb.window=sb;sb.globalThis=sb;
sb.XtrixDevTest={active:()=>true,canUse:()=>true};
vm.createContext(sb);vm.runInContext(df,sb);
const F=sb.XtrixDevFight;
t(F.dashGesture([{t:0,x:0,y:0},{t:100,x:90,y:5}]).dir===1,'flick dash right');
t(F.dashGesture([{t:0,x:0,y:0},{t:100,x:5,y:-90}]).dy===-1,'flick lane up');
t(!F.dashGesture([{t:0,x:0,y:0},{t:400,x:90,y:0}]),'slow drag no dash');
let S=F.create({rooftop:true,flow:true,roofWave:1,runPhase:true});
t(S.roof.phase==='run','traversal phase');
console.log('v190-start-board5-arena',n+'/'+n);
