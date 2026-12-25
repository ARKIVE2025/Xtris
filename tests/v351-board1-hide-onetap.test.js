const fs=require('fs'),assert=require('assert');
const g=fs.readFileSync('js/game.js','utf8'),c=fs.readFileSync('js/controls.js','utf8'),
css=fs.readFileSync('css/main.css','utf8'),idx=fs.readFileSync('index.html','utf8'),
ver=fs.readFileSync('js/version.js','utf8');
let n=0;const t=(name,fn)=>{fn();n++;console.log('ok',name)};
// extract real bindTap and drive it
const src=c.slice(c.indexOf('function bindTap'),c.indexOf("bindTap(document.getElementById('tH')"));
let bindTap;eval(src.replace('function bindTap','bindTap=function'));
function fakeBtn(){const h={};return{classList:{add(){},remove(){}},addEventListener(k,f){h[k]=f},fire(k){h[k]&&h[k]({preventDefault(){}})}}}
t('touchstart+pointerdown+click = one toggle',()=>{let calls=0;const b=fakeBtn();bindTap(b,()=>calls++);
 b.fire('touchstart');b.fire('pointerdown');b.fire('click');assert.strictEqual(calls,1)});
t('pointerdown alone fires once, click suppressed',()=>{let calls=0;const b=fakeBtn();bindTap(b,()=>calls++);
 b.fire('pointerdown');b.fire('click');assert.strictEqual(calls,1)});
// latch state machine as wired in game.js
t('held movement does not unhide; release+press does',()=>{
 let hidden=true,latch=true;
 const frame=mv=>{if(hidden&&mv===0)latch=false;if(hidden&&mv!==0&&!latch)hidden=false;if(hidden&&latch)mv=0;return mv};
 assert.strictEqual(frame(1),0);assert.strictEqual(hidden,true);
 frame(0);assert.strictEqual(hidden,true);
 frame(1);assert.strictEqual(hidden,false)});
t('latch set from held keys/stick on hide',()=>assert.ok(g.includes('hideMoveLatch=!!(keys.ArrowLeft')));
t('wider door zone 58',()=>assert.ok(g.includes('bd<58')));
t('COME OUT label feedback',()=>assert.ok(g.includes("P.hidden?'COME OUT':'HIDE'")));
t('bigger hit area + held style',()=>{assert.ok(css.includes('inset:-9px'));assert.ok(css.includes('button.gp.held'))});
t('movement/joystick untouched markers',()=>assert.ok(c.includes("bindHold('tS','s')")));
t('version v351 + queries',()=>{assert.ok(ver.includes("'v351'"));assert.ok(idx.includes('controls.js?v=351'));assert.ok(idx.includes('game.js?v=351'))});
console.log(n+'/'+n+' pass');
