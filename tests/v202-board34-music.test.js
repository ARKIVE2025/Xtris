"use strict";
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.join(__dirname,'..');
let n=0;function ok(c,m){assert(c,m);n++;console.log('ok -',m);}

/* track parts decode to a real mp3 */
let b64='';
for(let i=1;i<=4;i++){
  const p=path.join(root,'assets',`xtrix-board34.mp3.b64.part${i}`);
  ok(fs.existsSync(p),'part'+i+' exists');
  b64+=fs.readFileSync(p,'utf8');
}
const mp3=Buffer.from(b64.replace(/\s/g,''),'base64');
ok(mp3.length>2000000&&mp3.length<2800000,'mp3 size sane ('+mp3.length+')');
ok(mp3.slice(0,3).toString()==='ID3'||(mp3[0]===0xff&&(mp3[1]&0xe0)===0xe0),'mp3 header');

/* version + credit */
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
ok(index.includes('VERSION v202')&&index.includes('>v202<'),'index v202 displays');
ok(!index.includes('?v=201')&&index.includes('js/music.js?v=202'),'asset queries v202');
ok(sw.includes("jack-in-v202"),'SW cache v202');
ok(!sw.includes('xtrix-board34'),'board34 track not precached (lazy)');
ok(index.includes('Board 3 / Board 4 music: jsmaff'),'jsmaff credit in footer');

/* music.js behavior with mocked DOM */
const src=fs.readFileSync(path.join(root,'js/music.js'),'utf8');
ok(src.includes("jackin-music-muted"),'mute key preserved');
ok((src.match(/\.volume=/g)||[]).length===1,'volume set once (voice duck untouched)');

function mockEnv(){
  const listeners={};
  const music={paused:true,src:'',currentTime:0,volume:0,loop:false,
    play(){this.paused=false;return Promise.resolve();},
    pause(){this.paused=true;},
    addEventListener(){}};
  const btn={classList:{toggle(){}},setAttribute(){},addEventListener(ev,fn){listeners['btn:'+ev]=fn;}};
  const state={board3Hidden:true,board4:false,fetches:[]};
  const document={
    hidden:false,body:{},
    getElementById(id){
      if(id==='bgMusic')return music;
      if(id==='musicToggle')return btn;
      if(id==='board3')return{classList:{contains:c=>c==='hidden'&&state.board3Hidden}};
      return null;
    },
    querySelector(sel){return sel==='.df-board4'&&state.board4?{}:null;},
    addEventListener(ev,fn){listeners[ev]=fn;}
  };
  const sandbox={
    document,console,Promise,setInterval:()=>0,
    localStorage:{getItem:()=>null,setItem(){}},
    MutationObserver:class{observe(){}},
    Blob:class{constructor(parts){this.parts=parts;}},
    URL:{createObjectURL:()=>'blob:'+Math.random()},
    fetch:src=>{state.fetches.push(src);return Promise.resolve({ok:true,text:()=>Promise.resolve(Buffer.from('x').toString('base64'))});},
    atob:s=>Buffer.from(s,'base64').toString('binary')
  };
  sandbox.window=sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src,sandbox);
  return{sandbox,music,state,listeners};
}
(async()=>{
  const e=mockEnv();
  ok(e.state.fetches.length===0,'no fetch before first gesture (lazy)');
  ok(e.sandbox.XtrixMusic.current()==='main','starts on main track');
  e.listeners.pointerdown({target:{closest:()=>null}});
  await new Promise(r=>setTimeout(r,10));
  ok(e.state.fetches.join()==='assets/cybermatrix.mp3.b64','main track loads on gesture');
  ok(!e.music.paused,'main playing');
  e.state.board3Hidden=false;e.sandbox.XtrixMusic.check();
  await new Promise(r=>setTimeout(r,10));
  ok(e.sandbox.XtrixMusic.current()==='board34','Board 3 switches track');
  ok(e.state.fetches.filter(f=>f.includes('board34')).length===4,'board34 parts fetched once');
  ok(!e.music.paused,'board34 playing');
  e.state.board3Hidden=true;e.state.board4=true;e.sandbox.XtrixMusic.check();
  await new Promise(r=>setTimeout(r,10));
  ok(e.sandbox.XtrixMusic.current()==='board34','Board 4 keeps board34 track');
  e.state.board4=false;e.sandbox.XtrixMusic.check();
  await new Promise(r=>setTimeout(r,10));
  ok(e.sandbox.XtrixMusic.current()==='main','exit switches back to main');
  ok(e.state.fetches.filter(f=>f.includes('cybermatrix')).length===1,'main not refetched');
  console.log(`\nv202 board34 music: ${n}/${n}`);
})().catch(err=>{console.error(err);process.exit(1);});
