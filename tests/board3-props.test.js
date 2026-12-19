/* Board 3 Level 1 prop reuse: terminals, cameras, decoy, CODE nodes.
   D.L. Dec 13: "Use the lvl 1 props" — no new art, Board 3 only. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const js=fs.readFileSync(path.join(R,'js/board3.js'),'utf8');
const eng=fs.readFileSync(path.join(R,'js/runner-engine.js'),'utf8');
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');

/* runtime: load the module with a minimal DOM stub */
const sandbox={console,localStorage:{getItem:()=>'[]',setItem(){}},
  document:{readyState:'complete',addEventListener(){},getElementById:()=>null,
    createElement:()=>({style:{},classList:{add(){},remove(){}},appendChild(){},
      addEventListener(){},getContext:()=>({})}),body:{appendChild(){},style:{}}}};
sandbox.window=sandbox;sandbox.globalThis=sandbox;
vm.createContext(sandbox);vm.runInContext(eng+'\n;\n'+js,sandbox);
const P=sandbox.XtrixBoard3._props,props=P.b3Props();
ok(props.terms.length===3&&props.terms.map(t=>t.x).join()=== '900,1700,3050','3 terminals, 1.5x floor 1');
ok(props.cams.length===3&&props.cams.map(c=>c.x).join()=== '1050,1800,3100','3 cameras, 1.5x floor 1');
ok(props.terms.every(t=>!t.hacked),'terminals start unhacked');
ok(Math.abs(P.camCentre(props.cams[0],0)-1050)<1e-9,'cone centred at t0');
ok(Math.abs(P.camCentre(props.cams[0],Math.PI/1.4)-1200)<1e-6,'cone sweeps +150');
ok(Math.abs(P.camCentre(props.cams[0],-Math.PI/1.4)-900)<1e-6,'cone sweeps -150');
ok(P.camCentre(props.cams[1],0)!==1800,'second camera phase-offset');
const r={x:900,terms:P.b3Props().terms};
ok(P.nearTerm(r)===r.terms[0],'terminal in reach');
r.x=1100;ok(!P.nearTerm(r),'out of reach');
r.x=900;r.terms[0].hacked=true;ok(!P.nearTerm(r),'hacked terminal is one-time');
/* Trace math at Level 1 numbers (v67: host transforms on sight or
   Trace 75): a careless camera stand reaches it, one hack (-22)
   keeps a careful run under */
ok(5.5*14>=75,'careless camera stand reaches Agent trigger');
ok(24+5.5*4-22<75,'careful run with one hack stays under');

/* wiring */
["'terminalHacked':'terminalActive'","'cameraCeiling'","'decoy'",
 "run.hackP+=dt/E.RULES.hackTime","cutTrace(B3_HACK_CUT)","E.onCamera","E.updateTrace",
 "inEnter()&&!term","!run.hacking","HOLD HACK","HACKING",
 "'BURNED':'TERMINAL'","'MAINTENANCE'","'ESCAPE ☎'","'CAM'","'DRONE'",
 "inEnter()&&term"].forEach(t=>ok(js.includes(t),'wired: '+t));
ok(!js.includes('b3-ctl')&&js.includes("term?'HACK':'ENTER'"),'no new button: ENTER/HACK contextual in Level 1 slot');
ok(!js.includes('hideDoorOffice')&&js.includes('XTRIX_BOARD3_DOOR'),'hotel maintenance door kept');
/* fallbacks kept for every reused sprite */
ok(js.includes("if(!drawProp(g,tm.hacked")&&js.includes("if(!drawProp(g,'cameraCeiling'")
  &&js.includes("if(!drawProp(g,'decoy'"),'code-drawn fallbacks');
/* hotel kept; Agent/HIDE/THROW are Board 1 numbers (v67) */
["xtrix-board3-lines","world:3900,doorX:2350,phoneX:3780","time:75,need:6",
 "time:60,need:8","state.time-4","E.updateAgent","XtrixRunner","completeBoard(3)","dests:shuffle(f.dests)"].forEach(t=>
  ok(js.includes(t),'unchanged: '+t));
ok(!/terms.*patched|patched.*hacked/.test(js),'terminals never gate patching');
const v=sw.match(/jack-in-(v\d+)/)[1];
ok(idx.includes('board3.js?v='+v.slice(1))&&idx.includes('VERSION '+v),'version consistent with SW');
console.log(`board3-props ${n-f}/${n}`);process.exit(f?1:0);
