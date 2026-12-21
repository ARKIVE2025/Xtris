const fs=require('fs');let n=0,f=0;const T=(d,c)=>{n++;if(!c){f++;console.log('FAIL',d)}};
const css=fs.readFileSync('css/main.css','utf8'),cap=fs.readFileSync('js/capability-hud.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),
caps=require('../js/capabilities.js'),hud=require('../js/capability-hud.js');
const block=css.slice(css.indexOf('v281 Xtrix OS phone'),css.indexOf('v279 Operator HUD'));
T('mini icons only tap open',cap.includes('TAP TO OPEN')&&cap.includes('os-mini')&&block.includes('#capHud.os-mini{width:196px;height:112px}'));
T('expanded landscape os',block.includes('width:min(680px,94vw);height:min(340px,88vh)'));
T('left rail thumb',cap.includes("btn('cap'")&&cap.includes("btn('text'")&&cap.includes("btn('modal'")&&cap.includes("btn('set'")&&block.includes('min-height:48px'));
T('text badge',cap.includes('os-badge')&&cap.includes('inbox.unread'));
T('2x2 big cards',block.includes('.os-cards{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr'));
T('detail on tap',cap.includes("act==='card'")&&cap.includes('os-detail'));
T('operator big bubbles',block.includes('.os-bubble{')&&block.includes('font-size:1rem;line-height:1.45'));
T('modal locked after board5',cap.includes('LOCKED — After Board 5')&&cap.includes('OPEN MODAL'));
T('top trace close',cap.includes('XTRIX OS</b><span>TRACE ')&&cap.includes('data-os="close"'));
T('comic hidden',cap.includes('#comicIntro.open,.xtrix-story,.xtrix-board5'));
T('pause hooks all loops',['js/game.js','js/board3.js','js/dev-fight.js','js/board2-illusion.js']
  .every(p=>fs.readFileSync(p,'utf8').includes('XtrixCapabilityHud.isOpen()')));
T('select only ship grants nothing',!cap.includes('claimFaster')&&!cap.includes('claimFlow')&&
  !cap.includes('Capabilities.choose')&&cap.includes('Select at the ship'));
/* capability accuracy */
const store=()=>{let m={};return{getItem:k=>m[k]??null,setItem:(k,v)=>m[k]=v,removeItem:k=>delete m[k]};};
let s=store(),st=caps.status({1:false,3:false,4:false},s);
T('fresh none owned',!st.throwPlus&&!st.pointBlank&&!st.faster&&!st.flow&&!st.canChoose);
st=caps.status({1:true,3:false,4:false},s);
T('board1 unlock not owned',st.canChoose&&!st.throwPlus&&!st.pointBlank);
st=caps.choose('pointBlank',{1:true,3:false,4:false},s);
T('choose one only',st.pointBlank&&!st.throwPlus&&st.claimed[1]==='pointBlank');
st=caps.status({1:true,3:true,4:false},s);
T('board3 other selectable not auto',st.canClaimBoard3&&st.board3Ability==='throwPlus'&&!st.throwPlus&&st.canClaimFaster&&!st.faster);
st=caps.claimBoard3({1:true,3:true,4:false},s);
T('board3 explicit claim',st.throwPlus&&st.claimed[3]==='throwPlus');
st=caps.claimFaster({1:true,3:true,4:false},s);
T('faster explicit learn',st.faster&&st.selected.faster);
st=caps.status({1:true,3:true,4:true},s);
T('flow unlock not owned',st.canClaimFlow&&!st.flow);
st=caps.claimFlow({1:true,3:true,4:true},s);
T('flow explicit learn',st.flow&&st.selected.flow);
let s2=store();s2.setItem(caps.KEY,JSON.stringify({v:2,throwPlus:true,pointBlank:false,faster:true,flow:true,claimed:{},selected:{}}));
st=caps.status({1:true,3:true,4:true},s2);
T('unselected stripped all',!st.throwPlus&&!st.faster&&!st.flow);
const eng=fs.readFileSync('js/runner-engine.js','utf8');
T('exact numbers engine',eng.includes('walk:182,sprint:296,fasterWalk:198')&&
  eng.includes('scrambleCut:18,scrambleCutPlus:28')&&eng.includes('scrambleTime:3.5,scrambleTimePlus:4.5')&&
  eng.includes('decoyGate:150')&&eng.includes('fasterSprintGrace:3.0,fasterHeatRate:5.5'));
const fight=fs.readFileSync('js/dev-fight.js','utf8');
T('arena flow owned only',fight.includes('opts.flowLearned===true')&&!fight.includes('opts.flow!==false'));
T('hud states accurate',hud.chipStates({boards:{1:true},canChoose:true,unlocked:{}})
  .map(c=>c.note).join(',')==='OWNED,SHIP,SHIP,LOCKED · B3,LOCKED · B4');
T('markers v281',idx.includes('VERSION v281')&&idx.includes('css/main.css?v=281')&&
  idx.includes('capability-hud.js?v=281')&&sw.includes('jack-in-v281'));
console.log(`v281 ${n-f}/${n}`);process.exit(f?1:0);
