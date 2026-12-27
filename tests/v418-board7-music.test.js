/* v418 Board 7 music — D.L. supplied "Trinity Dreams".
   Board 7 (body.b7-open) gets its own looping track
   (assets/xtrix-board7.mp3.b64.part1-3, split b64 like
   board34); closing Board 7 returns to main/board34.
   Mute, hidden-tab pause/resume and per-track position
   carry over; the track lazy-loads on entry and is never
   precached, so other players never fetch it. */
const fs=require('fs');
const path=require('path');
const crypto=require('crypto');
const vm=require('vm');
let fails=0;
function ck(name,cond){console.log((cond?'PASS':'FAIL')+' '+name);if(!cond)fails++;}

const root=path.join(__dirname,'..');
const musicSrc=fs.readFileSync(path.join(root,'js/music.js'),'utf8');
const versionSrc=fs.readFileSync(path.join(root,'js/version.js'),'utf8');
const indexSrc=fs.readFileSync(path.join(root,'index.html'),'utf8');

/* ---- asset: parts rejoin to the exact supplied MP3 ---- */
const parts=[1,2,3].map(function(i){
  return fs.readFileSync(path.join(root,'assets/xtrix-board7.mp3.b64.part'+i),'utf8');
});
ck('3 parts, each under board34 part size',parts.length===3&&
  parts.every(function(p){return p.length>0&&p.length<=812949;}));
const mp3=Buffer.from(parts.join('').replace(/\s/g,''),'base64');
ck('rejoined bytes are an MP3 (frame sync)',mp3.length===1823232&&
  mp3[0]===0xff&&(mp3[1]&0xe0)===0xe0);
ck('rejoined sha256 matches D.L. file',
  crypto.createHash('sha256').update(mp3).digest('hex')===
  '984a3f67777eb7d25ec0a51c581879709ce00a554f854bc3cf8942f9a74a8c92');

/* ---- wiring pins ---- */
ck('version v418',versionSrc.indexOf("'v418'")>=0);
ck('index loads music.js?v=418',indexSrc.indexOf('js/music.js?v=418')>=0);
ck('TRACKS.board7 lists part1-3',
  musicSrc.indexOf("board7:['assets/xtrix-board7.mp3.b64.part1'")>=0&&
  musicSrc.indexOf("'assets/xtrix-board7.mp3.b64.part3']")>=0);
ck('wantedTrack keys on body.b7-open',
  musicSrc.indexOf("classList.contains('b7-open'))return 'board7'")>=0);
ck('board7 profile present (hot track, lower volume)',
  musicSrc.indexOf('board7:{volume:0.30,rate:1}')>=0);
ck('board7 not preloaded for everyone',
  musicSrc.indexOf("if(current!=='board7')load(")>=0);

/* ---- behaviour: stub DOM, run the real music.js ---- */
function runMusic(){
  const handlers={};
  const classes=new Set();
  const music={paused:true,src:'',volume:1,playbackRate:1,loop:false,
    currentTime:0,play:function(){this.paused=false;return Promise.resolve();},
    pause:function(){this.paused=true;},
    addEventListener:function(){}};
  const btn={classList:{toggle:function(){}},setAttribute:function(){},
    addEventListener:function(ev,fn){handlers['btn:'+ev]=fn;}};
  const fetched=[];
  const sandbox={
    console:console,Promise:Promise,Set:Set,
    localStorage:{getItem:function(){return null;},setItem:function(){}},
    setInterval:function(){return 0;},
    fetch:function(src){fetched.push(src);
      return Promise.resolve({ok:true,text:function(){
        /* main/board34 assets are not in this build dir; a
           dummy b64 payload is enough for switch logic */
        try{return Promise.resolve(fs.readFileSync(path.join(root,src),'utf8'));}
        catch(e){return Promise.resolve('AAAA');}}});},
    Blob:function(parts){this.parts=parts;},
    URL:{createObjectURL:function(){return 'blob:stub-'+Math.random();}},
    atob:function(s){return Buffer.from(s,'base64').toString('binary');},
    Uint8Array:Uint8Array,
    document:{
      hidden:false,
      body:{classList:{contains:function(c){return classes.has(c);}}},
      getElementById:function(id){return id==='bgMusic'?music:btn;},
      querySelector:function(){return null;},
      addEventListener:function(ev,fn){handlers[ev]=fn;}
    }
  };
  sandbox.window=sandbox;
  vm.createContext(sandbox);
  vm.runInContext(musicSrc,sandbox);
  return {api:sandbox.XtrixMusic,music:music,classes:classes,doc:sandbox.document,
    handlers:handlers,fetched:fetched};
}
(async function(){
  const r=runMusic();
  await new Promise(function(res){setTimeout(res,30);});
  ck('starts on main outside Board 7',r.api.current()==='main');
  ck('board7 parts not fetched at load',
    !r.fetched.some(function(s){return s.indexOf('board7')>=0;}));
  /* first tap gesture, music playing on main */
  r.handlers.pointerdown({target:{closest:function(){return null;}}});
  ck('main playing after tap',r.music.paused===false);
  /* enter Board 7 */
  r.classes.add('b7-open');r.api.check();
  await new Promise(function(res){setTimeout(res,30);});
  ck('entering Board 7 switches to board7 track',r.api.current()==='board7');
  ck('board7 parts fetched on entry',
    r.fetched.filter(function(s){return s.indexOf('xtrix-board7')>=0;}).length===3);
  ck('board7 playing, loop on, profile volume applied',
    r.music.paused===false&&r.music.loop===true&&r.music.volume===0.30);
  /* hidden tab pauses, return resumes same track */
  r.doc.hidden=true;r.handlers.visibilitychange();
  ck('hidden tab pauses board7 music',r.music.paused===true);
  r.doc.hidden=false;r.handlers.visibilitychange();
  await new Promise(function(res){setTimeout(res,30);});
  ck('return resumes board7 music',r.music.paused===false&&
    r.api.current()==='board7');
  /* leave Board 7 -> back to main */
  r.classes.delete('b7-open');r.api.check();
  await new Promise(function(res){setTimeout(res,30);});
  ck('leaving Board 7 returns to main',r.api.current()==='main'&&
    r.music.paused===false);
  console.log(fails?('FAILURES: '+fails):'ALL PASS');
  process.exit(fails?1:0);
})();
