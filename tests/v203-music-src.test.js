"use strict";
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.join(__dirname,'..');let n=0;
function ok(c,m){assert(c,m);n++;console.log('ok -',m);}
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
ok(index.includes('VERSION v203')&&index.includes('>v203<'),'displays v203');
ok(!index.includes('?v=202')&&index.includes('js/music.js?v=203'),'queries v203');
ok(sw.includes("jack-in-v203"),'SW v203');
const src=fs.readFileSync(path.join(root,'js/music.js'),'utf8');
function env(){
 const listeners={};
 const music={paused:true,src:'',currentTime:0,volume:0,loop:false,
  play(){ if(!this.src) return Promise.reject(new Error('no src')); this.paused=false; return Promise.resolve(); },
  pause(){this.paused=true;},addEventListener(){}};
 const btn={classList:{toggle(){}},setAttribute(){},addEventListener(e,f){listeners['btn:'+e]=f;}};
 const state={b3hidden:true,b4:false,fetches:[]};
 const document={hidden:false,body:{},
  getElementById(id){ if(id==='bgMusic')return music; if(id==='musicToggle')return btn;
   if(id==='board3')return{classList:{contains:c=>c==='hidden'&&state.b3hidden}}; return null; },
  querySelector:s=>s==='.df-board4'&&state.b4?{}:null,
  addEventListener(e,f){listeners[e]=f;}};
 const sb={document,console,Promise,setInterval:()=>0,
  localStorage:{getItem:()=>null,setItem(){}},
  MutationObserver:class{observe(){}},
  Blob:class{constructor(p){this.parts=p;}},
  URL:{createObjectURL:()=>'blob:'+Math.random()},
  fetch:s=>{state.fetches.push(s);return Promise.resolve({ok:true,text:()=>Promise.resolve(Buffer.from('x').toString('base64'))});},
  atob:s=>Buffer.from(s,'base64').toString('binary')};
 sb.window=sb;vm.createContext(sb);vm.runInContext(src,sb);
 return{sb,music,state,listeners};
}
(async()=>{
 const e=env(); await new Promise(r=>setTimeout(r,10));
 ok(e.music.src.startsWith('blob:'),'main src assigned at load (v202 bug)');
 ok(e.music.paused,'no autoplay before gesture');
 e.listeners.pointerdown({target:{closest:()=>null}});
 await new Promise(r=>setTimeout(r,10));
 ok(!e.music.paused,'main plays on first tap');
 const mainSrc=e.music.src;
 e.state.b3hidden=false;e.sb.XtrixMusic.check();
 await new Promise(r=>setTimeout(r,10));
 ok(e.sb.XtrixMusic.current()==='board34','board3 track');
 ok(e.music.src&&e.music.src!==mainSrc&&!e.music.paused,'board34 src assigned + playing');
 ok(e.state.fetches.filter(f=>f.includes('board34')).length===4,'4 parts fetched');
 e.state.b3hidden=true;e.state.b4=true;e.sb.XtrixMusic.check();
 await new Promise(r=>setTimeout(r,10));
 ok(e.sb.XtrixMusic.current()==='board34'&&!e.music.paused,'board4 keeps track playing');
 e.state.b4=false;e.sb.XtrixMusic.check();
 await new Promise(r=>setTimeout(r,10));
 ok(e.sb.XtrixMusic.current()==='main'&&e.music.src===mainSrc&&!e.music.paused,'exit back to main src playing');
 console.log('\nv203 music '+n+'/'+n);
})().catch(e=>{console.error(e);process.exit(1);});
