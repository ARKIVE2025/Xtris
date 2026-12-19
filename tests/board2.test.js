/* XTRIX Board 2 tests: node tests/board2.test.js */
"use strict";
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
const B=require(path.join(R,'js/board2.js'));
let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
function solve(id){
  const L=B.level(id),choices={};
  L.steps.forEach((st,i)=>{
    const v=st.sequence?st.sequence.slice():(st.any?st.options[1]:st.answer);
    const r=B.validate(id,i,v);
    T(id+' step '+(i+1)+' solves',r.ok);
    if(st.key)choices[st.key]=v;
  });
  return choices;
}
T('four levels',B.LEVELS.length===4);
T('level order',B.LEVELS.map(x=>x.id).join()=== 'files,terminal,code,build');
T('all art keys',Object.keys(B.ART).length===6);
const choices={};
B.LEVELS.forEach(L=>choices[L.id]=solve(L.id));
T('files path accurate',B.level('files').steps[3].answer==='home/documents/manifest-copy.txt');
T('terminal commands real',['pwd','ls','cd ship','cat log.txt','mkdir backups'].every((c,i)=>B.level('terminal').steps[i].answer===c));
T('terminal chain order',B.validate('terminal',5,['cd ..','cat documents/manifest-copy.txt']).ok);
T('terminal chain reversed fails',!B.validate('terminal',5,['cat documents/manifest-copy.txt','cd ..']).ok);
T('valid HTML heading',B.level('code').steps[0].answer==='<h1>SIGNAL</h1>');
T('valid CSS width',B.level('code').steps[5].answer==='width: 160px;');
T('capability is not a questionnaire',B.level('build').name==='CAPABILITY'&&B.level('build').steps.length===0&&B.CAP_SCENES[2].specs.join().includes('LEVEL 1'));
let wrong=B.validate('files',0,'pictures');
T('wrong answer teaches, no game over',!wrong.ok&&/manifest/.test(wrong.hint));
T('capability choice rules',B.CAP_CHOICE.throwPlus.does.includes('full 4.5 seconds')&&B.CAP_CHOICE.throwPlus.not.includes('150px')&&B.CAP_CHOICE.pointBlank.does.includes('any distance')&&B.CAP_CHOICE.pointBlank.not.includes('No trap'));
T('no capability answers to validate',!B.validate('build',0,'red;evil').ok);
let store={};const storage={getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=String(v)};
let p=B.fresh();
T('starts no lights',B.lights(p).every(x=>!x));
p=B.complete(p,'files',choices.files,'RUNNER-01');
T('one light',B.lights(p).join()=== 'true,false,false,false');
p=B.save(p,storage);
T('progress reloads',B.load(storage).done.join()=== 'files');
T('corrupt save safe',B.clean({done:['files','hack','files'],signal:{name:'<x>',color:'evil'}}).done.join()=== 'files');
['terminal','code'].forEach(id=>p=B.complete(p,id,choices[id],'RUNNER-01'));
p=B.complete(p,'build',{line:'<script>alert(1)</script> Hi',color:'#37e0ff',button:'<b>RUN</b>'},'RUNNER-01');
T('all lights',B.lights(p).every(Boolean));
T('board cleared locally',p.cleared===true);
T('capability makes no page',p.signal===null);
T('same progress key',B.KEY==='xtrix-board2-v1');
const legacy=B.clean({done:['build'],signal:{name:'RUNNER-01',line:'<b>old</b> line',
  button:'RUN',color:'#37e0ff',localOnly:true}});
T('older local signal kept, sanitized',legacy.signal.localOnly===true&&
  !/[<>&]/.test(legacy.signal.line)&&legacy.signal.color==='#37e0ff');
T('replay keeps completion',B.complete(p,'files',{},'RUNNER-01').done.length===4);
T('no Board1 powers in Board2',B.board2Powers()===false);
const js=fs.readFileSync(path.join(R,'js/board2.js'),'utf8');
const html=fs.readFileSync(path.join(R,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
const freed=fs.readFileSync(path.join(R,'js/freed.js'),'utf8');
T('visible beta entry',html.includes('id="board2Btn"')&&html.includes('THE SHIP — THE CHAIR'));
T('board guard set/restored',js.includes('root.XTRIX_BOARD=2')&&js.includes('root.XTRIX_BOARD=1'));
T('Bruno per-board guard preserved',freed.includes('state.freedBoard===board'));
T('exit chair pause replay',js.includes('BACK TO CHAIR')&&js.includes('RESTART PROGRAM')&&js.includes("'EXIT'"));
T('male female ship art',js.includes('ship-male')&&js.includes('ship-female'));
T('art lazy loaded',js.includes("sc.src='js/board2-art.js?v=36'")&&!html.includes('board2-art.js'));
T('no external publish',!/(^|[^A-Za-z])fetch\(|XMLHttpRequest|xtrixFreed|https?:\/\//.test(js));
T('SW assets',/jack-in-v\d+/.test(sw)&&sw.includes('js/board2.js')&&sw.includes('js/board2-art.js')&&sw.includes('css/board2.css'));
const artPath=path.join(R,'js/board2-art.js');
T('art file exists',fs.existsSync(artPath));
if(fs.existsSync(artPath)){
  const art=fs.readFileSync(artPath,'utf8');
  ['ship-male','ship-female','files','terminal','code','build'].forEach(k=>T('art '+k,art.includes('"'+k+'":"data:image/webp;base64,')));
}
/* Layout regression (D.L. 2026-12-12: EXIT hidden behind settings/music).
   Fixed circles: music right:10px/42px (main.css), settings right:60px/42px
   (settings-sfx.js), so they occupy 102px from the safe-area right edge.
   .b2-top must reserve at least that, in hub and every level (same topBar). */
const b2css=fs.readFileSync(path.join(R,'css/board2.css'),'utf8');
const maincss=fs.readFileSync(path.join(R,'css/main.css'),'utf8');
const settings=fs.readFileSync(path.join(R,'js/settings-sfx.js'),'utf8');
const musicR=+maincss.match(/#musicToggle\{[^}]*right:calc\(env\(safe-area-inset-right,0px\) \+ (\d+)px\)/)[1];
const musicW=+maincss.match(/#musicToggle\{[^}]*width:(\d+)px/)[1];
const setR=+settings.match(/#xtrixSettingsBtn\{[^}]*right:calc\(env\(safe-area-inset-right,0px\) \+ (\d+)px\)/)[1];
const setW=+settings.match(/#xtrixSettingsBtn\{[^}]*width:(\d+)px/)[1];
const reserve=+b2css.match(/\.b2-top\{[^}]*calc\(env\(safe-area-inset-right,0px\) \+ (\d+)px\)/)[1];
T('header clears settings+music',reserve>=Math.max(musicR+musicW,setR+setW)+8);
T('same topBar hub and levels',(js.match(/topBar\(/g)||[]).length>=3&&js.includes("el('div','b2-top')"));
T('tools 44px tap targets',/\.b2-tool\{min-height:44px;min-width:44px/.test(b2css)&&!/\.b2-tool\{min-height:3/.test(b2css));
T('narrow tools own row',/@media \(max-width:640px\)\{[\s\S]*?\.b2-tools\{flex-basis:100%/.test(b2css));
T('safe-area top kept',b2css.includes('env(safe-area-inset-top,0px) + 10px'));
/* CAPABILITY black room (D.L. 2026-12-13: black, not white, so the
   colours show up): Runner in the middle, neon AR holograms, real
   Board 1 numbers, no old page UI. */
T('no signal page leftovers',!/(SIGNAL PAGE|broken page|your line here|b2-signal)/.test(js+b2css));
T('seven AR scenes (Point-Blank v87)',B.CAP_SCENES.map(x=>x.id).join()==='hide,code,throw,noise,trap,pointblank,live');
T('cinematic intro lines',B.CAP_INTRO.length===3&&/Black room/.test(B.CAP_INTRO[0]));
T('real hide numbers',B.CAP_SCENES[0].specs.join().includes('4s+')&&
  B.CAP_SCENES[0].specs.join().includes('2.8s'));
T('real code numbers',B.CAP_SCENES[1].specs.join().includes('+1.5/s')&&
  B.CAP_SCENES[1].specs.join().includes('NEVER MARKED'));
T('real throw numbers',B.CAP_SCENES[2].specs.join().includes('2 DECOYS')&&
  B.CAP_SCENES[4].specs.join().includes('4.5 SECONDS'));
const game=fs.readFileSync(path.join(R,'js/game.js'),'utf8');
const eng=fs.readFileSync(path.join(R,'js/runner-engine.js'),'utf8');
T('numbers match Board 1 code',eng.includes('hideBypassMin:4.0')&&eng.includes('hideExitGrace:2.8')&&
  eng.includes('traceCode:1.5')&&eng.includes('decoysPerFloor:2')&&eng.includes('trapTime:4.5')&&game.includes('function throwUpgraded()')&&!game.includes('LV.id<2'));
T('black, runner middle, rim and reflection',b2css.includes('.b2-capability{background:#000')&&
  /\.cap-runner\{position:absolute;left:50%/.test(b2css)&&b2css.includes('.cap-shadow')&&
  b2css.includes('.cap-reflection{')&&/\.cap-runner\{[\s\S]*?drop-shadow\(0 0 22px/.test(b2css));
T('neon AR over black, no white capability surfaces',
  b2css.includes('border-left:3px solid #46ff7a')&&b2css.includes('#5ceeff')&&
  b2css.includes('.cap-arc{position:absolute;inset:0;z-index:2;color:#ffb340')&&
  !/\.b2-capability\{background:#fff|\.cap-(scene|line|card)\{[^}]*background:(#fff|rgba\(255,255,255)/.test(b2css));
T('code level white room untouched',b2css.includes('.b2-stage-code{background:rgba(248,250,252,.9)')&&
  b2css.includes('.b2-coderoom{'));
T('no white-room copy left in capability',!/WHITE ROOM|White room|TAP THE WHITE|SIDE OF THE WHITE/.test(js));
T('selected runner and hologram sprites',js.includes('XtrixRunnerSprites')&&
  js.includes('XtrixAgentSprites')&&js.includes('hideDoorOffice')&&js.includes("capSrc('decoy')"));
T('tap advance, skip, tap to throw',js.includes('TAP THE DARK TO CONTINUE')&&
  js.includes("'SKIP'")&&js.includes('TAP THE DARK TO THROW')&&js.includes('SKIP DEMO'));
T('capability reduced motion',js.includes('capReduced()')&&
  /prefers-reduced-motion:reduce\)\{[\s\S]*?\.b2-capability/.test(b2css));
T('capability phone layouts',b2css.includes('.cap-card:not(.b2-feedback){display:grid')&&
  /orientation:portrait\)\{[\s\S]*?\.cap-scene/.test(b2css)&&
  /max-height:480px\)\{[\s\S]*?\.cap-scene/.test(b2css));
T('version display matches SW',(()=>{const v=sw.match(/jack-in-(v\d+)/)[1];
  return html.includes('VERSION '+v)&&html.includes('id="titleVersion">'+v)&&
    html.includes('js/board2.js?v='+v.slice(1))&&html.includes('css/board2.css?v='+v.slice(1))})());
console.log('board2 '+pass+'/'+(pass+fail.length)+(fail.length?' FAIL: '+fail.join('; '):''));
process.exit(fail.length?1:0);
