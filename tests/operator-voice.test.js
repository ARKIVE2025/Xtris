/* v172 Operator hard voice entire game + big card */
const fs=require('fs'),path=require('path'),vm=require('vm');
let pass=0,fail=0;const T=(n,c)=>{c?pass++:fail++;if(!c)console.log('FAIL',n);};
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
// fake DOM/audio/fetch
let plays=[];
class FakeAudio{constructor(src){this.src=src;}play(){plays.push(this.src);return Promise.resolve();}pause(){}}
const music={volume:0.65};
const sandbox={console,document:{addEventListener(){},getElementById:id=>id==='bgMusic'?music:null,hidden:false},
 window:null,Audio:FakeAudio,Blob:class{},URL:{createObjectURL:()=>'blob:x'},
 fetch:()=>Promise.resolve({ok:true,text:()=>Promise.resolve(Buffer.from('mp3').toString('base64'))}),
 JackSave:{getSetting:()=>true},setTimeout,clearTimeout,Date,atob:s=>Buffer.from(s,'base64').toString('binary')};
sandbox.window=sandbox;vm.createContext(sandbox);
vm.runInContext(read('js/op-voice.js'),sandbox);
const V=sandbox.XtrixOpVoice;
T('124 clips registered',V.keys.length===124);
T('all clip files exist',V.keys.every(k=>fs.existsSync(path.join(root,'assets/voice',k+'.mp3.b64'))));
T('clip total sane <6MB b64',V.keys.reduce((a,k)=>a+fs.statSync(path.join(root,'assets/voice',k+'.mp3.b64')).size,0)<6e6);
T('text lookup board3',V.keyFor('All lines match. That phone is ringing — RUN.')==='b3ring');
T('text lookup teach',!!V.keyFor('Think of a computer like a house. Folders are rooms. Writing lives in the documents room — so you always know where to look.'));
T('unknown dynamic text no fake voice',V.keyFor('some groq line never seen')===null);
(async()=>{
 T('speak queues',V.speak('trace50')===true);
 await new Promise(r=>setTimeout(r,20));
 T('audio played + music ducked',plays.length===1&&music.volume<=0.12&&V._ducked());
 T('urgent interrupts',V.speak('trace100',{urgent:true})===true);
 await new Promise(r=>setTimeout(r,20));
 T('stop restores music',(()=>{V.stop();return music.volume===0.65;})());
 T('once guard',V.speak('teach0',{once:'x1'})===true&&V.speak('teach0',{once:'x1'})===false);
 V.stop();
 // static coverage hooks
 const hooks={'js/phone.js':'XtrixOpVoice','js/comic.js':'comic','js/board2-illusion.js':'illusion1','js/board3.js':'b3start1','js/game.js':'elev','js/board2.js':'teach','js/story.js':'story','js/dev-fight.js':'b4intro1','js/settings-sfx.js':'OPERATOR VOICE','css/main.css':'min(560px,86vw)','js/operator-live.js':'voiced scripted'};
 for(const [f,s] of Object.entries(hooks))T('hook '+f,read(f).includes(s));
 T('no device TTS',!read('js/op-voice.js').includes('speechSynthesis'));
 T('index v172 + voice script',read('index.html').includes('VERSION v172')&&read('index.html').includes('js/op-voice.js?v=172'));
 T('sw v172 precache voice module',read('sw.js').includes('jack-in-v172')&&read('sw.js').includes('js/op-voice.js'));
 console.log(`operator-voice ${pass}/${pass+fail}`);process.exit(fail?1:0);
})();
