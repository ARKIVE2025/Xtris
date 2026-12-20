/* v268 Modal locked to developers only */
const fs=require('fs'),assert=require('assert'),vm=require('vm');
const modal=fs.readFileSync('js/modal.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
ok(idx.includes('class="jackin board2-entry hidden" id="modalBtn"'),'entry hidden by default');
ok(idx.includes('VERSION v268')&&idx.includes('>v268<')&&idx.includes('js/modal.js?v=268'),'markers v268');
ok(sw.includes('jack-in-v268'),'sw v268');
ok(modal.includes('function canOpen(){return devUnlocked();}'),'canOpen = developer predicate');
ok(modal.includes("if(!canOpen()){refreshEntry();return false;}"),'open refused non-developer');
function load(freed){
  const btn={dataset:{},_hidden:true,classList:{toggle(c,v){if(c==='hidden')btn._hidden=!!v;},contains(c){return c==='hidden'&&btn._hidden;}},addEventListener(){}};
  const byId={modalBtn:btn};
  const el=()=>({children:[],style:{},dataset:{},classList:{add(){},toggle(){}},appendChild(c){this.children.push(c);return c;},addEventListener(){},setAttribute(){},querySelector(){return null;}});
  const sandbox={console,setTimeout:()=>0,setInterval:()=>0,requestAnimationFrame:f=>f(),
    localStorage:{getItem:()=>null,setItem(){}},
    document:{readyState:'complete',head:el(),body:el(),createElement:el,getElementById:id=>byId[id]||null,addEventListener(){}},
    window:{OperatorHud:{portrait:'data:x'},XtrixFreed:freed}};
  sandbox.window.document=sandbox.document;vm.createContext(sandbox);
  vm.runInContext(modal,sandbox);
  return {M:sandbox.window.XtrixModal,btn};
}
// guest: no XtrixFreed
let r=load(undefined);
ok(r.M.canOpen()===false&&r.btn._hidden===true,'guest entry hidden');
ok(r.M.open()===false&&r.M.state().open===false,'guest open refused');
// signed-in non-Freed, non-admin
r=load({developerMode:()=>false,isAdmin:()=>false,isFreed:()=>false});
ok(r.M.canOpen()===false&&r.btn._hidden===true,'non-Freed entry hidden');
ok(r.M.open()===false,'non-Freed open refused');
// Freed but developer mode off
r=load({developerMode:()=>false,isAdmin:()=>false,isFreed:()=>true});
ok(r.M.canOpen()===false,'Freed mode-off locked');
// Freed developer mode on
r=load({developerMode:()=>true,isAdmin:()=>false,isFreed:()=>true});
ok(r.M.canOpen()===true&&r.btn._hidden===false,'Freed developer entry shown');
// server-verified admin
r=load({developerMode:()=>false,isAdmin:()=>true,isFreed:()=>false});
ok(r.M.canOpen()===true&&r.btn._hidden===false,'admin entry shown');
console.log(`v268 modal developers-only ${n}/${n}`);
