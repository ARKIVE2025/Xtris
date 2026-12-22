/* v288 Xbox button map: routing, settings, map data, markers. */
"use strict";
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const G=require(path.join(root,'js/gamepad.js'));
let pass=0,fail=0;
function t(name,cond){if(cond){pass++;}else{fail++;console.log('FAIL',name);}}
t('RB arena Wire Fu KeyG',G.route('arena','scramble')==='KeyG');
t('RB board4 scramble KeyT',G.route('board4','scramble')==='KeyT');
t('RB board5 burst KeyF',G.route('board5','scramble')==='KeyF');
t('RB board1 scrambler KeyF',G.route('board1','scramble')==='KeyF');
['menus','board1','board3','board4','board5','arena'].forEach(b=>
  t('LT Code Vision '+b,G.route(b,'code')==='KeyC'));
t('punch fight KeyJ',G.route('arena','punch')==='KeyJ');
t('punch running KeyF',G.route('board1','punch')==='KeyF');
t('kick fight KeyK',G.route('board5','kick')==='KeyK');
t('grab fight KeyL',G.route('board4','grab')==='KeyL');
t('grab running code KeyC',G.route('board3','grab')==='KeyC');
t('map tabs',Object.keys(G.MAP).join()=== 'menus,board1,board3,board4,board5,arena');
t('arena map Wire Fu',JSON.stringify(G.MAP.arena).includes('Wire Fu'));
t('board4 map LT',JSON.stringify(G.MAP.board4).includes('Code Vision'));
const pad=(axes,btns)=>({axes,buttons:btns});
const btns=v=>Array.from({length:16},(_,i)=>({pressed:false,value:v[i]||0}));
t('deadzone default blocks 0.3',!G.padState(pad([0.3,0],btns({}))).dir.right);
t('deadzone setting 0.15 allows 0.3',
  G.padState(pad([0.3,0],btns({})),{deadzone:0.15}).dir.right);
t('trigger default blocks 0.3',!G.padState(pad([0,0],btns({6:0.3}))).acts.code);
t('trigger setting 0.2 allows 0.3',
  G.padState(pad([0,0],btns({6:0.3})),{trigger:0.2}).acts.code);
t('settings clamp',G.normSettings({deadzone:9,trigger:-1}).deadzone===0.5&&
  G.normSettings({deadzone:9,trigger:-1}).trigger===0.1);
t('vibration default on',G.normSettings({}).vibration===true);
t('vibration off kept',G.normSettings({vibration:false}).vibration===false);
const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const gp=fs.readFileSync(path.join(root,'js/gamepad.js'),'utf8');
t('markers v288',idx.includes('VERSION v288')&&idx.includes('>v288<')&&
  idx.includes('gamepad.js?v=288')&&sw.includes('jack-in-v288'));
t('no v287 icon mix',!idx.includes('v287')&&!sw.includes('v287'));
t('controller buttons', (idx.match(/data-padmap/g)||[]).length===2);
t('screen settings ui',gp.includes('pmDead')&&gp.includes('pmVib')&&gp.includes('pmReset'));
t('live highlight',gp.includes('highlight(pad)')&&gp.includes('pm-btn'));
t('LT gate removed',!gp.includes("!fight)tap('KeyC')"));
console.log(`v288-xbox-button-map ${pass}/${pass+fail}`);
process.exit(fail?1:0);
