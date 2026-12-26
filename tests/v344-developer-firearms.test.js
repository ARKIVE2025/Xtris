const fs=require('fs'),assert=require('assert');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
global.self=global;require('../js/modal-package.js');
const A=global.XtrixModalPackage;
const base=A.sample();base.creator.name='Tester';
ok(A.validate(base).ok,'sample without mechanics still valid');
ok(A.validate(base).package.mechanics.length===0,'mechanics default empty');
const gun={...base,mechanics:[{id:'firearm',holder:'both',damage:99,
  fireRateMs:10,magazine:99,reloadMs:1,range:9999,projectileSpeed:9999}]};
gun.board={...base.board,type:'fight',enforcers:3};
const gv=A.validate(gun);
ok(gv.ok,'firearm package valid');
const g=gv.package.mechanics[0];
ok(g.damage===40&&g.fireRateMs===150&&g.magazine===30,'bounds clamped low/high');
ok(g.reloadMs===300&&g.range===900&&g.projectileSpeed===1400,'bounds clamped 2');
ok(!A.validate({...base,mechanics:[{id:'laser'}]}).ok,'unknown mechanic refused');
ok(!A.validate({...base,mechanics:[{id:'firearm'},{id:'firearm'}]}).ok,'duplicate refused');
ok(!A.validate({...base,mechanics:[{id:'firearm',holder:'npc'}]}).ok,'npc holder refused');
ok(!A.validate({...base,mechanics:[{id:'firearm',holder:'enforcer'}]}).ok,
  'enforcer gun needs enforcers');
ok(A.validate({...base,mechanics:[A.firearm()]}).ok,'default firearm valid');
const L=require('../backend/functions/lib.js');
const srv={schema:'xtrix.modal.board',version:1,title:'GUN BOARD',
  creator:{name:'Tester'},board:{type:'fight',theme:'vault',length:3000,
  floors:1,objective:'escape',exit:'phone',npcs:0,enforcers:4,agent:true,
  props:[],notes:'Route notes long enough here.'},
  mechanics:[{id:'firearm',holder:'both',damage:12,fireRateMs:350,
    magazine:8,reloadMs:1200,range:520,projectileSpeed:720}],
  fragments:['SHELL','LAYOUT','OBJECTIVE','EXIT'],
  /* v408 proof gate: fixture carries playtest proof. */
  proof:{creatorCompleted:true,playtested:true},rights:{original:true}};
const sv=L.validateModalPackage(srv);
ok(sv.value&&sv.value.mechanics[0].id==='firearm','server keeps firearm');
ok(L.validateModalPackage({...srv,mechanics:[{id:'laser'}]}).error==='bad_mechanic',
  'server refuses unknown');
ok(L.validateModalPackage({...srv,mechanics:'gun'}).error==='bad_mechanic',
  'server refuses non-list');
const MR=require('../backend/operator/functions/lib/modal-rag.js');
ok(MR.retrieve('can I add firearms guns to my board')[0].id==='developer-firearms',
  'rag retrieves firearms first');
const built=MR.modalPrompt(MR.validateModalHelp({kind:'modalHelp',
  question:'Can a developer add a pistol with ammo and reload?',
  state:{mode:5,step:3,fragments:['SHELL']}}).value);
ok(built.system.includes('Freed developer may add firearms'),'rag says yes');
ok(built.system.includes('never kill'),'agent guardrail in rag');
const modal=fs.readFileSync('js/modal.js','utf8');
ok(modal.includes('MECHANICS — YOUR BUILD'),'modal mechanics ui'); /* v408 reframe: builds, not only boards */
ok(modal.includes('FIREARM HOLDER'),'holder control');
ok(modal.includes('AMMO'),'loop shows ammo');
const admin=fs.readFileSync('js/admin.js','utf8');
ok(admin.includes('Agent unkillable'),'admin details guardrail');
ok(admin.includes('AGENT UNHARMED'),'admin preview agent label');
ok(admin.includes('RELOADING'),'admin preview reload');
ok(fs.readFileSync('js/version.js','utf8').includes("'v344'"),'version v344');
ok(fs.readFileSync('index.html','utf8').includes('js/modal.js?v=344'),'modal query');
ok(fs.readFileSync('index.html','utf8').includes('js/modal-package.js?v=344'),'pkg query');
ok(fs.readFileSync('admin.html','utf8').includes('js/admin.js?v=344'),'admin query');
console.log('v344-developer-firearms '+n+'/'+n);
