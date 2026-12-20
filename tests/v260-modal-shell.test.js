const fs=require('fs');let pass=0,fail=0;
function ok(c,m){c?pass++:(fail++,console.log('FAIL',m));}
const modal=fs.readFileSync('js/modal.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
['NPC FIX','BOARD LOOK','FIGHTING MECHANICS','ANIMATION','CREATE NEW WORLDS','DEVELOPER ONLY','FRAGMENT LIBRARY','SUBMIT FIX','SUBMIT WORLD','LOOP','EXIT','OPEN MODAL','TEST COPY — LIVE GAME UNTOUCHED','OperatorHud.portrait','xtrix-modal-submissions-v1','PENDING'].forEach(s=>ok(modal.includes(s)||idx.includes(s),s));
ok(idx.includes('id="modalBtn"'),'entry button');
ok(idx.includes('js/modal.js?v=260'),'script v260');
ok(idx.includes('VERSION v260')&&idx.includes('>v260<'),'markers');
ok(sw.includes('jack-in-v260')&&sw.includes('js/modal.js'),'sw');
ok(!/suit|armor/i.test(modal),'no suit/armor copy');
ok(modal.includes('devOnly:true'),'option5 dev only');
// headless DOM smoke
const vm=require('vm');let timers=[];
function mkEl(){return{children:[],style:{},dataset:{},classList:{add(){}},appendChild(c){this.children.push(c);return c;},addEventListener(){},setAttribute(){},querySelector(){return null;}};}
const byId={modalBtn:mkEl()};
const sandbox={console,setTimeout:(f)=>{timers.push(f);},requestAnimationFrame:f=>f(),localStorage:{_:{},getItem(k){return this._[k]||null;},setItem(k,v){this._[k]=v;}},
 document:{readyState:'complete',head:mkEl(),body:mkEl(),createElement:()=>mkEl(),getElementById:id=>byId[id]||null,addEventListener(){}},
 window:{OperatorHud:{portrait:'data:x'}}};
sandbox.window.document=sandbox.document;vm.createContext(sandbox);
vm.runInContext(modal.replace('window.XtrixModal','window.XtrixModal'),sandbox);
ok(sandbox.window.XtrixModal&&sandbox.window.XtrixModal.options.length===5,'5 options runtime');
ok(sandbox.window.XtrixModal.devUnlocked()===false,'dev locked guest');
console.log(`v260 modal ${pass}/${pass+fail}`);process.exit(fail?1:0);
