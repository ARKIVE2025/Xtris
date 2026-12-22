const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
global.localStorage={_:{},getItem(k){return this._[k]||null},setItem(k,v){this._[k]=v}};
const G=require(path.join(root,'js/gamepad.js'));
let pass=0,fail=0;const t=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n))};
const pad=btns=>({axes:[0,0],buttons:Array.from({length:16},(_,i)=>({pressed:!!btns[i],value:btns[i]?1:0}))});
t('defaults A confirm',G.padState(pad({0:1})).acts.confirm);
t('defaults RB scramble',G.padState(pad({5:1})).acts.scramble);
t('remap punch to RB swaps scramble to X',(()=>{G.remap('punch',5);
  const b=G.getBindings();return b.punch===5&&b.scramble===2;})());
t('padState follows remap',G.padState(pad({5:1})).acts.punch&&
  !G.padState(pad({5:1})).acts.scramble&&G.padState(pad({2:1})).acts.scramble);
t('remap saved locally',JSON.parse(global.localStorage._.xtrixPadSettings).bindings.punch===5);
t('remap rejects bad',G.remap('nope',1)===null&&G.remap('punch',99)===null);
t('normBindings dedupes',(()=>{const b=G.normBindings({confirm:0,grab:0});
  return new Set(Object.values(b)).size===10;})());
t('reset bindings',(()=>{G.setSettings({bindings:Object.assign({},G.DEFAULT_BINDINGS)});
  return G.getBindings().punch===2;})());
t('route arena Wire Fu intact',G.route('arena','scramble')==='KeyG');
t('route LT code intact',G.route('board4','code')==='KeyC');
const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const gp=fs.readFileSync(path.join(root,'js/gamepad.js'),'utf8');
t('markers v289',idx.includes('VERSION v289')&&idx.includes('>v289<')&&
  idx.includes('gamepad.js?v=289')&&sw.includes('jack-in-v289'));
t('no v287 icon mix',!idx.includes('v287')&&!sw.includes('v287'));
t('standard pad svg',gp.includes('pmSvg')&&gp.includes('pm-body')&&gp.includes('pm-xbox'));
t('leader lines', (gp.match(/call\(\d/g)||[]).length>=10&&gp.includes('polyline'));
t('callouts follow bindings',gp.includes('actionForButton')&&gp.includes('ACTION_TEXT'));
t('remap ui listening',gp.includes('data-remap')&&gp.includes('listening')&&
  gp.includes('tap to change'));
t('ABXY diamond',gp.includes('pm-a')&&gp.includes('pm-b')&&gp.includes('pm-x')&&gp.includes('pm-y'));
t('sticks+dpad',gp.includes('pm-stick')&&gp.includes('data-btn="12"'));
console.log(`v289-xbox-remap ${pass}/${pass+fail}`);
process.exit(fail?1:0);
