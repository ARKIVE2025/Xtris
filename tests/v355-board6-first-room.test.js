/* v355 Board 6 first room: isometric movement, circled stations,
   three locked doors, combo/two-way fight, both Runners. */
const fs=require('fs'),path=require('path');
const B=require('../js/board6.js');
let pass=0,fail=0;
function ok(name,cond){if(cond){pass++;console.log('ok -',name);}
  else{fail++;console.log('FAIL -',name);}}
/* doors: north, far right (east), bottom right (south-east) */
ok('three doors',B.DOORS.length===3);
ok('door ids north/east/southeast',
  B.DOORS.map(d=>d.id).join(',')==='north,east,southeast');
ok('east + southeast on far-right wall',
  B.DOORS[1].x===B.ROOM.w&&B.DOORS[2].x===B.ROOM.w&&B.DOORS[2].y>B.DOORS[1].y);
ok('north door on north wall',B.DOORS[0].y===0);
/* circled stations all interactive targets */
ok('five circled stations',B.STATIONS.length===5);
ok('station ids',B.STATIONS.map(s=>s.id).join(',')===
  'leftDesk,locker,crate,rightDesk,wallTerm');
B.STATIONS.forEach(s=>{
  const near=B.nearestStation({x:s.x,y:s.y+1.2});
  ok('station reachable: '+s.id,!!near&&near.id===s.id);
  ok('station has readout: '+s.id,s.line.length>20);});
ok('door prompt zone',B.nearestDoor({x:11.4,y:2.6}).id==='east');
ok('no station in open floor',B.nearestStation({x:6,y:4.6})===null);
/* isometric movement mapping */
let g=B.screenToGrid(1,0); /* screen right */
ok('screen right = +x/-y diagonal',g.x>0&&g.y<0);
g=B.screenToGrid(0,1); /* screen down */
ok('screen down = +x/+y diagonal',g.x>0&&g.y>0);
g=B.screenToGrid(-1,0);
ok('screen left = -x/+y diagonal',g.x<0&&g.y>0);
const s1=B.gridToScreen(1,0,100,50),s2=B.gridToScreen(0,1,100,50);
ok('iso projection axes',s1.x===50&&s1.y===25&&s2.x===-50&&s2.y===25);
/* collision: walls + props */
let p=B.collide({x:-5,y:99},0.34);
ok('walls clamp',p.x>=0.45&&p.y<=B.ROOM.h-0.45);
p=B.collide({x:2.5,y:0.7},0.34); /* inside left desk */
ok('desk solid pushes out',!(p.x>1.2&&p.x<3.8&&p.y>0.25&&p.y<1.2));
/* both runners */
ok('male runner state',B.newState('runnerM').runner==='runnerM');
ok('female runner state',B.newState('runnerF').runner==='runnerF');
/* combo: TAP TAP TAP, TAP TAP KICK finisher */
let S=B.newState('runnerM');
S.player.x=5;S.player.y=4;S.foes[0].x=6;S.foes[0].y=4;S.foes[1].down=true;
const hp0=S.foes[0].hp;
ok('tap1 lands',B.playerTap(S,{x:1,y:0})==='tap1'&&S.foes[0].hp<hp0);
S.player.attackT=0;S.foes[0].x=S.player.x+1;S.foes[0].y=S.player.y;
ok('tap2 lands',B.playerTap(S,{x:1,y:0})==='tap2');
S.player.attackT=0;S.foes[0].x=S.player.x+1;S.foes[0].y=S.player.y;
const hpBefore=S.foes[0].hp;
ok('TAP TAP KICK finisher',B.playerKick(S,{x:1,y:0})==='finisher'&&
  hpBefore-S.foes[0].hp>=18);
/* no hit behind; direction aims the side */
S=B.newState('runnerF');
S.player.x=5;S.player.y=4;S.foes[0].x=4;S.foes[0].y=4;S.foes[1].down=true;
const hpB=S.foes[0].hp;
B.playerTap(S,{x:1,y:0}); /* aiming east, foe west */
ok('no hit behind',S.foes[0].hp===hpB);
S.player.attackT=0;
B.playerTap(S,{x:-1,y:0}); /* aim west */
ok('direction aims left side',S.foes[0].hp<hpB);
/* block from behind -> arm catch -> grab counter */
S=B.newState('runnerM');
S.player.x=5;S.player.y=4;S.player.blocking=true;
S.foes[0].x=4;S.foes[0].y=4;S.foes[0].windup=0.01;S.foes[1].down=true;
B.stepFoes(S,0.05);
ok('block behind catches, no damage',S.player.hp===100&&S.player.catchT>0);
ok('grab counter fires',B.playerGrab(S,null)==='grabCounter');
/* unblocked hit damages */
S=B.newState('runnerM');
S.player.x=5;S.player.y=4;S.foes[0].x=6;S.foes[0].y=4;
S.foes[0].windup=0.01;S.foes[1].down=true;
B.stepFoes(S,0.05);
ok('unblocked strike damages',S.player.hp<100);
/* takedown when broken */
S=B.newState('runnerM');
S.player.x=5;S.player.y=4;S.foes[0].x=6;S.foes[0].y=4;
S.foes[0].structure=80;S.foes[1].down=true;
ok('prompt calls takedown',/TAKEDOWN/.test(B.comboPrompt(S)));
ok('grab takedown downs foe',B.playerGrab(S,{x:1,y:0})==='takedown'&&
  S.foes[0].down&&S.won);
/* wiring */
const root=path.join(__dirname,'..');
const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
const main=fs.readFileSync(path.join(root,'js/main.js'),'utf8');
const pad=fs.readFileSync(path.join(root,'js/gamepad.js'),'utf8');
const ver=fs.readFileSync(path.join(root,'js/version.js'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
ok('version v355',/XTRIX_VERSION='v355'/.test(ver));
ok('board6 script + button wired',/board6\.js\?v=355/.test(idx)&&
  /id="board6Btn"/.test(idx)&&/BOARD 6 — FIRST ROOM/.test(idx));
ok('main gate + jack-in',/refreshBoard6Gate/.test(main)&&/XtrixBoard6\.start/.test(main));
ok('gamepad board6 map + route',/board6:\{label:'BOARD 6'/.test(pad)&&
  /board6.*KeyJ|KeyJ.*board6/.test(pad.replace(/\n/g,' ')));
ok('sw precaches board6',/'js\/board6\.js'/.test(sw));
const b6=fs.readFileSync(path.join(root,'js/board6.js'),'utf8');
ok('doors locked, no fake rooms',/LOCKED\. The next room is not built yet/.test(b6));
ok('goals not invented copy',/Goals beyond interact/.test(b6));
console.log(`\n${pass}/${pass+fail} passed`);
process.exit(fail?1:0);
