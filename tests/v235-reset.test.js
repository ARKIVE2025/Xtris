"use strict";
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..');let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
function storage(init){const m=new Map(Object.entries(init||{}));
  return{getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),
    removeItem:k=>m.delete(k),key:i=>[...m.keys()][i],
    get length(){return m.size},_m:m};}

/* save + capabilities in fake window */
const ls=storage({'xtrix-gate':'1','xtrix-board3-lines':'[1,2,3,4]',
  'xtrix-board2-v1':JSON.stringify({done:['build','files']}),
  'xtrix-capabilities-v1':JSON.stringify({throwPlus:true,pointBlank:true,
    faster:true,flow:true,claimed:{1:'throwPlus',3:'pointBlank'}}),
  'jackin-music-muted':'1'});
const win={localStorage:ls,sessionStorage:storage({'xtrix-gate':'1'}),
  dispatchEvent:()=>{},addEventListener:()=>{},Event:class{}};
win.window=win;
const ctx=vm.createContext({window:win,localStorage:ls,console,Event:win.Event});
vm.runInContext(fs.readFileSync(path.join(R,'js/save.js'),'utf8'),ctx);
win.JackSave.completeBoard(1);win.JackSave.completeBoard(3);
win.JackSave.recordWin(1,100,5000);win.JackSave.setSetting('sfx',false);
T('setup progress exists',win.JackSave.boardDone(3)&&win.JackSave.best(1));

/* settings reset only */
T('resetSettings exists',typeof win.JackSave.resetSettings==='function');
if(win.JackSave.resetSettings){win.JackSave.resetSettings();
  T('settings defaults',win.JackSave.getSetting('sfx')===undefined||
    win.JackSave.getSetting('sfx')===true);
  T('progress kept after settings reset',win.JackSave.boardDone(3));}

/* wipe */
win.JackSave.reset();
const d=win.JackSave.data();
T('wipe boards locked',!win.JackSave.boardDone(1)&&!win.JackSave.boardDone(3));
T('wipe best gone',!win.JackSave.best(1));
T('wipe unlocked=[1]',JSON.stringify(d.unlocked)==='[1]');
T('wipe tombstone set',d.wipedAt>0);

/* capabilities fresh after key wipe (basic THROW only) */
ls.removeItem('xtrix-capabilities-v1');ls.removeItem('xtrix-board2-v1');
ls.removeItem('xtrix-cap-pointblank');
delete require.cache[require.resolve(path.join(R,'js/capabilities.js'))];
global.localStorage=ls;
const caps=require(path.join(R,'js/capabilities.js'));
const st=caps.status({1:false,3:false,4:false},ls);
T('capabilities unchosen',!st.throwPlus&&!st.pointBlank&&!st.faster&&!st.flow);
T('cannot choose before board1',!st.canChoose);

/* cloud merge must not resurrect after wipe */
const freed=fs.readFileSync(path.join(R,'js/freed.js'),'utf8');
T('mergeSave tombstone logic',freed.includes('wipedAt'));
const settings=fs.readFileSync(path.join(R,'js/settings-sfx.js'),'utf8');
T('settings reset button',settings.includes('RESET SETTINGS'));
T('wipe button + confirm',settings.includes('WIPE')&&
  settings.includes('CONFIRM WIPE')&&/irreversible/i.test(settings));
T('wipe keeps gate code',settings.includes("xtrix-gate")&&
  settings.includes('xtrix-skip-entry'));
T('panel scrollable',/overflow-y:auto/.test(settings)&&
  /max-height:calc\(100dvh/.test(settings)&&
  /overscroll-behavior:contain/.test(settings)&&
  /touch-action:pan-y/.test(settings));
T('body locked while open',settings.includes("document.body.style.overflow=open?'hidden':''"));
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
T('index v235',idx.includes('VERSION v235'));
T('sw v235',sw.includes('jack-in-v235'));
console.log(pass+' passed, '+fail.length+' failed'+
  (fail.length?': '+fail.join(' | '):''));
process.exit(fail.length?1:0);
