"use strict";
/* v302 D.L.: beginning of Act 2 illusion, Operator speaks audio.
   Approved Latina female 911-Operator sample, exact clip/text.
   Old voice stays refused; voices never stack/carry over. */
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const LINE="Runner, this is your Operator. Stay calm and listen to my voice. Keep moving, and do exactly as I tell you. I can see what's happening around you, and I will guide you out. Stay with me.";
const voice=read('js/op-voice.js'),ill=read('js/board2-illusion.js'),
  idx=read('index.html'),sw=read('sw.js'),set=read('js/settings-sfx.js');

/* exact approved clip packed as text-safe b64 (connector is text-only) */
const b64=read('assets/voice/fAct2Start.mp3.b64');
const mp3=Buffer.from(b64.replace(/\s/g,''),'base64');
ok(mp3.length===222308,'approved sample exact byte size');
ok(crypto.createHash('sha256').update(mp3).digest('hex')===
  'deca0adfbe4759f3c3ec10cfb0524f568ccd61d057d058dd9b90876f03db7287',
  'approved sample exact sha256');
ok(mp3.slice(0,3).toString()==='ID3','clip is mp3');

/* functional voice door */
let fetched=[],audios=[];
const sandbox={console,Date,Math,JSON,Promise,Uint8Array,Blob:class{constructor(p){this.p=p}},
  URL:{createObjectURL:()=>'blob:x'},
  atob:s=>Buffer.from(s,'base64').toString('binary'),
  fetch:u=>{fetched.push(u);return Promise.resolve({ok:true,text:()=>Promise.resolve(b64)});},
  Audio:class{constructor(src){this.src=src;audios.push(this);}
    play(){this.played=true;return Promise.resolve();}
    pause(){this.paused=true;}removeAttribute(){}load(){}},
  document:{addEventListener(){},getElementById:()=>null,hidden:false}};
sandbox.window=sandbox;vm.createContext(sandbox);
vm.runInContext(voice,sandbox);
const V=sandbox.XtrixOpVoice;
ok(V.allowed('fAct2Start')===true,'female Act2 clip allowed');
ok(V.allowed('gShipArrive')===true,'current G still allowed');
ok(V.allowed('illusion1')===false&&V.allowed('elev1')===false,'old voice still refused');
ok(V.keyFor(LINE)==='fAct2Start','exact text maps to female clip');
ok(V.textFor('fAct2Start')===LINE,'clip text exact');
ok(V.speak('fAct2Start',{urgent:true})===true,'speak Act2 beginning');
ok(V.current()==='fAct2Start','current is female clip');
ok(V.speak('illusion1')===false&&V.current()==='fAct2Start','old clip cannot replace/stack');
V.stop();ok(V.current()===null&&V.queued()===0,'stop clears, no queue');

/* illusion wiring: beginning + restart, text = spoken words, stops on exit/pause */
ok(ill.includes("ACT2_START_LINE='"+LINE.replace(/'/g,"\\'")+"'"),'illusion line exact');
ok((ill.match(/beginOperator\(\);/g)||[]).length===2,'beginning and restart speak');
ok(!ill.includes("sendPhone('diveStart')"),'old G diveStart text not shown in illusion');
ok(ill.includes("speak('fAct2Start',{urgent:true})"),'female clip fired at beginning');
ok(ill.includes('phoneT=13.2'),'HUD text stays with 12.6s clip');
ok(ill.includes('voice never carries out of Act 2'),'dispose stops voice');
ok((ill.match(/XtrixOpVoice\.stop\(\)/g)||[]).length>=3,'pause/howto/dispose stop voice');
ok(set.includes('OPERATOR VOICE (ELEVATOR + SHIP / ACT 2)'),'settings scope label');

/* markers together, v287 icon unmixed */
ok(idx.includes('VERSION v302')&&idx.includes('>v302<'),'version displays v302');
ok(idx.includes('js/op-voice.js?v=302')&&idx.includes('js/board2-illusion.js?v=302')&&
   idx.includes('js/settings-sfx.js?v=302'),'changed script queries v302');
ok(sw.includes('jack-in-v302'),'SW cache v302');
ok(!idx.includes('v287')&&!sw.includes('v287'),'v287 icon held unmixed');

console.log('v302-act2-female-operator '+(n-f)+'/'+n);
process.exit(f?1:0);
