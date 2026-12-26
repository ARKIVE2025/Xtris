/* v356 Board 6: no NPCs/enforcers, no top-right minimap, same
   game UI, fight controls remain for later, stations/doors/move. */
const fs=require('fs'),path=require('path');
const B=require('../js/board6.js');
let pass=0,fail=0;
function ok(name,cond){if(cond){pass++;console.log('ok -',name);}
  else{fail++;console.log('FAIL -',name);}}
const src=fs.readFileSync(path.join(__dirname,'../js/board6.js'),'utf8');
const idx=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const ver=fs.readFileSync(path.join(__dirname,'../js/version.js'),'utf8');
/* no NPCs/enforcers in the room */
ok('no foes spawned (male)',B.newState('runnerM').foes.length===0);
ok('no foes spawned (female)',B.newState('runnerF').foes.length===0);
ok('no enforcer spawn positions in source',
  !/newFighter\(3\.4/.test(src)&&!/newFighter\(9\.2/.test(src));
let S=B.newState('runnerM');
B.stepFoes(S,0.05);
ok('stepFoes no-op, player unhurt',S.player.hp===100&&!S.over);
/* no minimap / portrait concept UI */
ok('no minimap drawing',!/minimap, like/.test(src)&&!/var mw=118/.test(src)&&
  !/function dot\(/.test(src));
ok('no portrait drawing',!/c\.arc\(52,104/.test(src));
/* same game UI remains: title/EXIT/message/prompt/joystick */
ok('title + EXIT hud',/BOARD 6 — CUT THE GRID/.test(src)&&/'EXIT'/.test(src));
ok('message + prompt',/b6-msg/.test(src)&&/b6-prompt/.test(src));
ok('joystick remains',/b6-joy/.test(src));
/* fight controls remain for later */
ok('TAP/KICK/GRAB/BLOCK buttons remain',
  /mkBtn\('TAP'/.test(src)&&/mkBtn\('KICK'/.test(src)&&
  /mkBtn\('GRAB'/.test(src)&&/mkBtn\('BLOCK'/.test(src));
ok('USE button remains',/mkBtn\('USE'/.test(src));
S=B.newState('runnerM');
ok('tap combo still fires with no foe',B.playerTap(S,{x:1,y:0})==='tap1');
S.player.attackT=0;
ok('tap2 still fires',B.playerTap(S,{x:1,y:0})==='tap2');
S.player.attackT=0;
ok('TAP TAP KICK finisher still fires',
  B.playerKick(S,{x:1,y:0})==='finisher');
S=B.newState('runnerF');
ok('grab still fires',B.playerGrab(S,{x:1,y:0})==='grab');
ok('combo prompt still readable',/TAP TAP TAP/.test(B.comboPrompt(S)));
/* interactives / doors / movement remain */
ok('five circled stations',B.STATIONS.length===5);
B.STATIONS.forEach(s=>{
  const near=B.nearestStation({x:s.x,y:s.y+1.2});
  ok('station reachable: '+s.id,!!near&&near.id===s.id);});
ok('three doors north/east/southeast',
  B.DOORS.map(d=>d.id).join(',')==='north,east,southeast');
ok('door prompt zone',B.nearestDoor({x:12.4,y:1.65}).id==='east');
let g=B.screenToGrid(1,0);
ok('iso movement mapping intact',g.x>0&&g.y<0);
let p=B.collide({x:-5,y:99},0.34);
ok('walls clamp intact',p.x>=0.45&&p.y<=B.ROOM.h-0.45);
/* version wiring */
ok('version single source',/'v\d+'/.test(ver));
ok('index board6 query',/board6\.js\?v=\d+/.test(idx));
console.log(pass+'/'+(pass+fail));
process.exit(fail?1:0);
