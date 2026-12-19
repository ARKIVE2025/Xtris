/* XTRIX splash gate load regression (D.L., Dec 14 2026: "Once
   passcode is entered, screen is black"). The gate sat over an
   anonymous fixed black backdrop; unlock removed the gate and the
   rain canvas but never the backdrop, so the loaded game stayed
   covered. This runs the real inline gate script from index.html
   against the real top-of-body elements, both unlock paths, and
   checks no full-screen layer survives. The access code is read
   from the script under test, never printed or duplicated here. */
"use strict";
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
let pass=0;const fail=[];
function T(n,c){c?pass++:fail.push(n)}
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');

/* Every fixed full-screen layer before the intro must be named. */
const head=idx.split('<body>')[1].split('id="bootLoader"')[0];
const layers=[...head.matchAll(/<(canvas|div)\b([^>]*)>/g)]
  .filter(m=>/position:fixed;inset:0/.test(m[2]))
  .map(m=>({tag:m[1],attrs:m[2],
    id:(m[2].match(/id="([^"]+)"/)||[])[1]||null,
    z:Number((m[2].match(/z-index:(\d+)/)||[])[1]||0)}));
T('gate layers found',layers.length===3);
T('company splash named + topmost (CSS layer)',idx.includes('id="companySplash"')&&idx.includes('#companySplash{position:fixed;inset:0;z-index:200000'));
T('no anonymous full-screen layer',layers.every(l=>l.id));
T('backdrop is named',layers.some(l=>l.id==='xtrixGateBg'&&l.z===99997));

/* The real inline gate script. */
const script=(idx.match(/<script>\(function\(\)\{function unlockGate[\s\S]*?<\/script>/)||[])[0];
T('gate script found',!!script);
const code=script.replace(/^<script>/,'').replace(/<\/script>$/,'');
const access=(code.match(/if\(v==='([^']+)'\)/)||[])[1];
T('access check present',!!access);

function run(session,input){
  const els={};
  layers.concat([{id:'xtrixGateCode'},{id:'xtrixGateBtn'},{id:'xtrixGateMsg'},
    {id:'xtrixEarlyBtn'},{id:'xtrixEarlyEmail'},{id:'xtrixEarlyMsg'}] /* v115 early access, stubbed only */)
    .forEach(l=>{els[l.id]={id:l.id,value:input||'',textContent:'',listeners:{},
      remove(){delete els[l.id]},
      addEventListener(n,f){this.listeners[n]=f}}});
  const store=session?{'xtrix-gate':'1'}:{};
  const ctx={document:{getElementById:id=>els[id]||null},
    sessionStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v}}};
  vm.createContext(ctx);vm.runInContext(code,ctx);
  return {els,store};
}
/* Remembered session: nothing may cover the game. */
let r=run(true);
T('session unlock clears gate',!r.els.xtrixGate);
T('session unlock clears rain',!r.els.xtrixGateRain);
T('session unlock clears black backdrop',!r.els.xtrixGateBg);
/* Fresh passcode entry, the exact phone failure. */
r=run(false,access);
T('gate up before code',!!(r.els.xtrixGate&&r.els.xtrixGateBg));
r.els.xtrixGateBtn.listeners.click();
T('code unlock clears gate',!r.els.xtrixGate);
T('code unlock clears rain',!r.els.xtrixGateRain);
T('code unlock clears black backdrop',!r.els.xtrixGateBg);
T('session remembered',r.store['xtrix-gate']==='1');
/* Wrong code still gates, backdrop included. */
r=run(false,'wrong-code');
r.els.xtrixGateBtn.listeners.click();
T('wrong code keeps gate',!!(r.els.xtrixGate&&r.els.xtrixGateBg));
T('wrong code message',/ACCESS DENIED/.test(r.els.xtrixGateMsg.textContent));

/* Load surface: every script index.html loads compiles, every
   precached file exists, capability art is real WebP data. */
const srcs=[...idx.matchAll(/<script defer src="([^"?]+)/g)].map(m=>m[1]);
T('deferred scripts listed',srcs.length>30);
let compiled=true;
srcs.forEach(s=>{try{new vm.Script(fs.readFileSync(path.join(R,s),'utf8'),{filename:s})}
  catch(e){compiled=false;fail.push('compile '+s)}});
T('every loaded script compiles',compiled);
const assets=[...sw.split('];')[0].matchAll(/'([^']+)'/g)].map(m=>m[1]).slice(1);
T('precache has no 404',assets.every(a=>a==='./'||fs.existsSync(path.join(R,a))));
T('capability art precached',assets.includes('js/capability-art.js'));
const art=fs.readFileSync(path.join(R,'js/capability-art.js'),'utf8');
const uris=[...art.matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)].map(m=>m[1]);
T('7 capability images',uris.length===7);
T('capability images are WebP',uris.every(u=>
  Buffer.from(u,'base64').slice(0,4).toString()==='RIFF'));
T('network-first code/pages',/return fetch\(e\.request\)\.then/.test(sw)&&/\.catch\(function\(\)\{return hit;\}\)/.test(sw));
T('v173 version/cache',idx.includes('VERSION v173')&&sw.includes('jack-in-v173'));

console.log('gate-load '+pass+'/'+(pass+fail.length)+(fail.length?' FAIL '+fail.join('; '):''));
process.exit(fail.length?1:0);
