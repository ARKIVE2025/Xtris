/* v179: jump frames match existing coat Runners, per selected Runner */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..');let n=0,f=0;
const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
function load(runnerId){
  const sb={console,Math,localStorage:{getItem:()=>null,setItem(){},removeItem(){}}};
  sb.window=sb;sb.globalThis=sb;
  sb.document={createElement:()=>({style:{},setAttribute(){},appendChild(){},addEventListener(){}}),body:{appendChild(){}}};
  sb.XtrixCharacters={runnerId:()=>runnerId};
  sb.JackSave={boardDone:()=>true};
  vm.createContext(sb);
  vm.runInContext(read('js/board5-art.js'),sb);
  vm.runInContext(read('js/board5.js'),sb);
  return sb;
}
let sb=load('runnerM');
const art=sb.XTRIX_BOARD5_ART;
ok(art.jump&&!Array.isArray(art.jump),'jump keyed per Runner');
ok(Array.isArray(art.jump.runnerM)&&art.jump.runnerM.length===4,'male coat 4 jump frames');
ok(Array.isArray(art.jump.runnerF)&&art.jump.runnerF.length===4,'female coat 4 jump frames');
ok(art.jump.runnerM.every(s=>s.startsWith('data:image/webp')),'male frames webp data');
ok(art.jump.runnerF.every(s=>s.startsWith('data:image/webp')),'female frames webp data');
ok(new Set([...art.jump.runnerM,...art.jump.runnerF]).size===8,'all 8 frames distinct');
ok(sb.XtrixBoard5.jumpFrames()[0]===art.jump.runnerM[0],'male selected -> male frames');
sb=load('runnerF');
ok(sb.XtrixBoard5.jumpFrames()[0]===sb.XTRIX_BOARD5_ART.jump.runnerF[0],'female selected -> female frames');
sb=load('bogus');
ok(sb.XtrixBoard5.jumpFrames()[0]===sb.XTRIX_BOARD5_ART.jump.runnerM[0],'unknown runner falls back male');
const idx=read('index.html'),sw=read('sw.js'),b5=read('js/board5.js');
ok(idx.includes('VERSION v188')&&idx.includes('js/board5.js?v=188'),'v179 wired');
ok(sw.includes('jack-in-v188'),'SW v179');
ok(b5.includes('XtrixCharacters.runnerId'),'jump reads selected Runner');
console.log((n-f)+'/'+n+' v179 jump runners');
process.exit(f?1:0);
