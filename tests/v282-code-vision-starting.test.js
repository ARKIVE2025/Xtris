const fs=require('fs');let n=0,f=0;const T=(d,c)=>{n++;if(!c){f++;console.log('FAIL',d)}};
const caps=require('../js/capabilities.js'),hud=require('../js/capability-hud.js');
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),
b2=fs.readFileSync('js/board2.js','utf8'),eng=fs.readFileSync('js/runner-engine.js','utf8');
T('ALL lists code vision first starting',caps.ALL[0].id==='codeVision'&&caps.ALL[0].unlock==='STARTING OWNED');
T('throw is tool not capability level',caps.ALL[1].id==='throw'&&caps.ALL[1].no==='TOOL');
const store=()=>{let m={};return{getItem:k=>m[k]??null,setItem:(k,v)=>m[k]=v,removeItem:k=>delete m[k]};};
let st=caps.status({1:false,3:false,4:false},store());
T('fresh code vision owned others not',st.codeVision===true&&!st.throwPlus&&!st.pointBlank&&!st.faster&&!st.flow);
T('phone card starting',hud.chipStates(st)[0].label==='CODE VISION'&&hud.chipStates(st)[0].note==='STARTING');
T('phone others locked fresh',hud.chipStates(st).slice(2).every(c=>c.state==='locked'));
T('demo accurate',b2.includes("'STARTING OWNED','ABOUT 4s, FULL CHARGE','TRACE +1.5/s'")&&
  b2.includes('Yours from the start'));
T('engine numbers match demo',eng.includes('codeMax:100,codeStart:25,codeDrain:25,codeRecharge:8')&&eng.includes('traceCode:1.5'));
T('markers v282',idx.includes('VERSION v282')&&idx.includes('capability-hud.js?v=282')&&sw.includes('jack-in-v282'));
console.log(`v282 ${n-f}/${n}`);process.exit(f?1:0);
