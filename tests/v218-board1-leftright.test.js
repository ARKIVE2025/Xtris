"use strict";
/* v218: Board 1 left/right only (D.L.). Cliff v217 fight
   controller added up/down lanes Board 1/3/illusion; Board 1
   and illusion (Board 1 replica) locked horizontal again.
   Board 3 / fight boards keep lanes. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const game=read('js/game.js'),ill=read('js/board2-illusion.js'),
  ctl=read('js/controls.js'),b3=read('js/board3.js'),
  idx=read('index.html'),sw=read('sw.js');
ok(!/keys\.ArrowUp\|\|keys\.KeyW\)my/.test(game),'Board1 keyboard no vertical');
ok(!/my=touch\.jy/.test(game),'Board1 joystick no vertical');
ok(/if\(!mv\)mv=touch\.jx/.test(game),'Board1 joystick horizontal');
ok(/E\.dashPlayer\(S,x,0\)/.test(ctl)&&/if\(x\)withEngine/.test(ctl),
  'Board1 dash horizontal only, vertical flick no dash');
ok(!/keys\.ArrowUp\|\|keys\.KeyW\)my/.test(ill),'illusion keyboard no vertical');
ok(!/my=touch\.jy/.test(ill),'illusion joystick no vertical');
ok(/dashPlayer\(S,x,0\)/.test(ill),'illusion dash horizontal');
ok(/my=\(\(kb\.ArrowDown/.test(b3),'Board3 lanes kept');
ok(idx.includes('VERSION v218')&&idx.includes('>v218<')&&
  idx.includes('?v=218')&&!idx.includes('?v=217'),'version displays/queries v218');
ok(sw.includes('jack-in-v218'),'SW cache v218');
ok(idx.includes('Board 1 is left/right only'),'howto copy');
/* engine: horizontal move keeps laneY on player line */
require(R+'js/runner-engine.js');const E=globalThis.XtrixRunner;
const S={player:{x:500,dir:1,laneY:13,hidden:false},world:2600,margin:28};
E.movePlayer(S,1,false,0.5,0);
ok(S.player.x>500&&S.player.laneY===13,'engine horizontal, lane fixed');
ok(E.dashPlayer(S,0,1)===true,'engine dash API unchanged (Board3)');
console.log(`v218-board1-leftright ${n-f}/${n}`);
process.exit(f?1:0);
