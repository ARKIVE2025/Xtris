/* v180: PG flow corrections (D.L. Dec 18)
   - Return to Board 2 after Board 4: no decoy holograms, Xtrix
     Arts demonstrated (only Arts; no Throw, no Faster Run demo).
   - No developer access from Board 4 / Act 5.
   - No button to the Chair: story auto-moves to demonstration.
   - After demonstration + Files/Terminal/Code lesson: straight
     into Board 5 rooftop, no extra button/gate. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..');let n=0,f=0;
const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const b5=read('js/board5.js'),b2=read('js/board2.js'),
  df=read('js/dev-fight.js'),idx=read('index.html'),sw=read('sw.js');

/* developer access copy gone from player surfaces */
ok(!/Developer access (held|granted)/.test(b5+df),'no developer access grant copy');
ok(!b5.includes('TO THE CHAIR'),'no button to the Chair');
ok(b5.includes('artsDemonstration'),'story auto-moves to demonstration phase');
ok(b5.includes('THE CHAIR IS LOADING THE DEMONSTRATION'),'auto transition, no button');
ok(!/'THROW'|'FASTER RUN'/.test(b5.split('var DEMO=')[1].split('];')[0]),
  'Throw/Faster Run not demonstrated');

/* board5 gate: lesson pending blocks, otherwise ready (no choice gate) */
function loadBoard5(lesson){
  const sb={console,Math,document:null,
    localStorage:{getItem:k=>k==='xtrix-pg-lesson'?lesson:null,
      setItem(){},removeItem(){}}};
  sb.window=sb;sb.globalThis=sb;
  sb.JackSave={boardDone:id=>id===4};
  sb.XtrixCapabilities={status:()=>({throwPlus:true,pointBlank:true,
    faster:false,flow:false,canClaimFlow:true,canClaimFaster:true,
    canChoose:false,canClaimBoard3:false})};
  vm.createContext(sb);vm.runInContext(b5,sb);
  return sb.XtrixBoard5;
}
let B=loadBoard5('pending');
ok(B.lessonPending()===true&&B.chairDoor().ready===false&&
  B.chairDoor().lesson===true,'lesson owed blocks rooftop door');
B=loadBoard5(null);
ok(B.chairDoor().ready===true,'lesson done = rooftop ready, no choice gate');
ok(B.DEMO.length===1&&B.DEMO[0][0]==='XTRIX ARTS','only Xtrix Arts demo');

/* board2: Arts scenes, no decoy in demo, auto rooftop after lesson */
const sb2={console,Math,localStorage:{getItem:()=>null,setItem(){}}};
sb2.window=sb2;sb2.globalThis=sb2;
vm.createContext(sb2);vm.runInContext(b2,sb2);
const B2=sb2.XtrixBoard2;
ok(Array.isArray(B2.ARTS_SCENES)&&B2.ARTS_SCENES.length===3,'3 Arts demo beats');
ok(B2.ARTS_SCENES.every(s=>s.id.indexOf('arts-')===0),'Arts scenes only');
ok(!/decoy|THROW|FASTER/.test(JSON.stringify(B2.ARTS_SCENES)),
  'no decoy/Throw/Faster in Arts demo');
ok(b2.includes('api.artsDemonstration=function()'),'artsDemonstration entry (DOM)');
ok(b2.includes("session.capPhase=artsDemoSeen()?"),'after B4 demo before summary');
ok(b2.includes("st.boards[4]"),'demo gated on Board 4 complete');
ok(b2.includes('claimFlow()'),'Arts loaded at demonstration');
ok(b2.includes("pgSetLesson('pending')"),'lesson owed after demo');
ok(b2.includes("['files','terminal','code'].indexOf(L.id)>=0")&&
  b2.includes('XtrixBoard5.rooftop()'),
  'lesson finish auto-jacks to rooftop');
ok(b2.includes("L.id==='build'&&pgLessonPending()"),
  'capability locked while lesson owed');
/* demo scene renders no decoy puck / locked chip */
const demoRender=b2.split("phase==='artsDemo'")[1].split("var sub=")[0];
ok(!demoRender.includes('decoy'),'demo render has no decoy');
ok(b2.includes("sc.id.indexOf('arts-')===0))CAP_LOCKED"),
  'no Faster Run chip in Arts demo scene');

/* version wired */
ok(idx.includes('VERSION v188')&&idx.includes('js/board5.js?v=188'),'v185 wired');
ok(sw.includes('jack-in-v188'),'SW v185');
console.log((n-f)+'/'+n+' v180 pg-flow');
process.exit(f?1:0);
