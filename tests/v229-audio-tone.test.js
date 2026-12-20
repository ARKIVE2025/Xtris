/* v229 audio tone: loudness-matched tracks, stealth dark/slow,
   chase lift, hard voice rate, speak only exact-match words. */
"use strict";
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const root=__dirname+'/..';
let pass=0;function ok(c,m){assert(c,m);pass++;}

// asset re-master: louder + darker than original (-38 LUFS, rms .014)
const b64=fs.readFileSync(root+'/assets/cybermatrix.mp3.b64','utf8');
const mp3=Buffer.from(b64.replace(/\s/g,''),'base64');
ok(mp3.length>500000,'cyber asset present');
ok(mp3.slice(0,3).toString()==='ID3'||mp3[0]===0xff,'mp3 header');

// fake DOM
function el(){return {volume:0,playbackRate:1,paused:true,src:'',loop:false,
  classList:{toggle(){},add(){},remove(){},contains(){return false;}},
  setAttribute(){},addEventListener(){},closest(){return null;},
  querySelector(){return el();},textContent:'0%'};}
const music=el(),btn=el(),trace={textContent:'0%'};
const listeners={};
const sandbox={console,Promise,setInterval:()=>0,clearTimeout,setTimeout,
  localStorage:{getItem:()=>null,setItem(){}},
  document:{getElementById:id=>id==='bgMusic'?music:id==='musicToggle'?btn:id==='tracePct'?trace:null,
    querySelector:()=>null,addEventListener:(t,f)=>{listeners[t]=f;},
    body:{},hidden:false,createElement:()=>el()},
  window:null,fetch:()=>Promise.reject(new Error('x')),
  MutationObserver:null,URL:{createObjectURL:()=>'blob:x'},Blob:function(){},
  atob:s=>Buffer.from(s,'base64').toString('binary'),Audio:function(){return el();}};
sandbox.window=sandbox;sandbox.globalThis=sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(root+'/js/music.js','utf8'),sandbox);
const M=sandbox.XtrixMusic;
ok(M.current()==='main','board1 main track');
ok(Math.abs(music.volume-0.65)<1e-9,'main volume .65');
ok(Math.abs(music.playbackRate-0.94)<1e-9,'stealth rate .94 dark/slow');
ok(M._profile.board34.volume===0.34,'board34 volume matched down');
trace.textContent='80%';M._applyTone();
ok(music.playbackRate===1.0&&Math.abs(music.volume-0.8)<1e-9,'chase lift trace>=75');
trace.textContent='10%';M._applyTone();
ok(music.playbackRate===0.94,'back to stealth tone');

// op-voice mapping + duck
vm.runInContext(fs.readFileSync(root+'/js/op-voice.js','utf8'),sandbox);
const V=sandbox.XtrixOpVoice;
ok(V.keyFor("Meridian has the manifest. Names. Locations. People we already freed.")==='comic3','exact comic3 speaks');
ok(V.keyFor("Easy. I am your Operator. I stay outside — and I watch every board you enter.")===null,'reworded comic1 silent');
ok(V.keyFor("Operator here. I stay outside and read the code. CODE vision loaded — C, or the CODE button.")===null,'reworded diveStart silent');
ok(V.textFor('diveM').indexOf('You are in.')===0,'textFor diveM');
const ov=fs.readFileSync(root+'/js/op-voice.js','utf8');
ok(/playbackRate=1\.07/.test(ov),'hard voice rate 1.07');
ok(/base\*0\.18/.test(ov),'duck relative to track base');
const comic=fs.readFileSync(root+'/js/comic.js','utf8');
ok(/speakText\(p\.line/.test(comic)&&!/speak\('comic'/.test(comic),'comic exact-match only');
const phone=fs.readFileSync(root+'/js/phone.js','utf8');
ok(/textFor\(vk\)===text/.test(phone),'phone exact-match only');

// version consistency
const idx=fs.readFileSync(root+'/index.html','utf8');
ok(/VERSION v229/.test(idx)&&/titleVersion">v229/.test(idx),'index v229');
for(const f of ['music','op-voice','comic','phone'])
  ok(idx.includes('js/'+f+'.js?v=229'),f+' query v229');
ok(/jack-in-v229/.test(fs.readFileSync(root+'/sw.js','utf8')),'sw v229');
console.log('v229-audio-tone '+pass+'/'+pass);
