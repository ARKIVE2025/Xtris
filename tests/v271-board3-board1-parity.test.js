const fs=require('fs'),assert=require('assert');
const b3=fs.readFileSync('js/board3.js','utf8'),b1=fs.readFileSync('js/game.js','utf8'),
 il=fs.readFileSync('js/board2-illusion.js','utf8'),cap=require('../js/capabilities.js');
let n=0;const t=(name,fn)=>{fn();n++;console.log('ok',name)};
// movement: no vertical input path on Board 3
t('b3 my fixed 0 lane 13',()=>{assert(b3.includes('var my=0;run.laneY=13;'))});
t('b3 joystick y ignored',()=>{assert(b3.includes('runKeys.jy=0'))});
t('b3 dash horizontal',()=>{assert(b3.includes('E.dashPlayer(S,x,0)'));assert(!b3.includes("'ArrowUp':[0,-1]"))});
t('illusion horizontal',()=>{assert(il.includes('var mv=0,my=0;'))});
// decoy parity config
t('trap door both',()=>{assert(b3.includes("trap:'door'"));assert(b1.includes("trap:'door'"))});
t('margin 28 both',()=>{assert(b3.includes('margin:28'));assert(b1.includes('margin:28'))});
t('upgraded helper freed bypass',()=>{assert(b3.includes('throwUpgraded3'));assert(b3.includes('XtrixFreed.isFreed'))});
t('decoy draw size',()=>{assert(b3.includes("drawProp(g,'decoy',ddx,ry+2,14,24)"))});
// capability logic exact
const store={};const st={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v};
t('basic throw start, none owned',()=>{const s=cap.status({1:false,3:false},st);assert(!s.throwPlus&&!s.pointBlank&&!s.canChoose)});
t('board1 choose one only',()=>{cap.choose('throwPlus',{1:true,3:false},st);const s=cap.status({1:true,3:false},st);assert(s.throwPlus&&!s.pointBlank&&!s.canChoose)});
t('other after board3',()=>{assert(cap.status({1:true,3:true},st).board3Ability==='pointBlank');cap.claimBoard3({1:true,3:true},st);const s=cap.status({1:true,3:true},st);assert(s.throwPlus&&s.pointBlank)});
console.log(n+'/'+n);
