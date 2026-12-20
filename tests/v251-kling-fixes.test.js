"use strict";
/* v251 corrected Kling loader fixes: retry gated to explicit
   load, status, anchors, segments, kick frame-sync from move
   timing (female 13 / male 11 measured), preload list kept,
   revokeObjectURL, VER stays sheet version 230. */
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const flush=async()=>{for(let i=0;i<8;i++)await Promise.resolve();};

function freshKling(fetchImpl){
  const timers=[];let nowMs=1000000;const revoked=[];const urls=[];
  globalThis.fetch=u=>{urls.push(u);return fetchImpl(u);};
  globalThis.Image=class{constructor(){this.naturalWidth=100;}
    set src(v){this._src=v;if(this.onload)this.onload();}};
  globalThis.Blob=class{constructor(parts){this.parts=parts;}};
  globalThis.URL={createObjectURL:()=>'blob:fake'+urls.length,
    revokeObjectURL:u=>revoked.push(u)};
  globalThis.atob=s=>Buffer.from(s,'base64').toString('binary');
  globalThis.setTimeout=(fn,ms)=>{timers.push({fn,ms});return timers.length;};
  const realNow=Date.now;Date.now=()=>nowMs;
  delete require.cache[require.resolve(R+'js/kling-frames.js')];
  const K=require(R+'js/kling-frames.js');
  return {K,timers,revoked,urls,
    advance:ms=>{nowMs+=ms;},
    runTimers:async()=>{while(timers.length){timers.shift().fn();await flush();}},
    restore:()=>{Date.now=realNow;}};
}
const okFetch=async()=>({ok:true,text:async()=>'aGk='});
const badFetch=async()=>{throw new Error('net');};

(async()=>{
  /* pure mapping */
  let env=freshKling(okFetch);let K=env.K;
  ok(K.status('male-punch')==='idle','status idle before load');
  ok(K.frameFor(1,0,null,'male-punch')===17,'frameFor defaults to sheet last frame');
  ok(K.frameFor(1)===9,'frameFor without name unchanged (9)');
  ok(K.frameForSegment('female-punch','punch2',0)===6&&
     K.frameForSegment('female-punch','punch2',1)===11,'punch2 segment 6-11');
  ok(K.frameForSegment('male-kick','kick',1)===17,'kick segment 0-17');
  ok(K.anchorFor('male-kick')===.30&&K.anchorFor('female-punch')===.43&&
     K.anchorFor('npc-walk')===.5,'anchor defaults .30/.43/.50');
  ok(K.hitFrame['female-kick']===13&&K.hitFrame['male-kick']===11,
     'kick HIT_FRAME measured 13F/11M');
  const fd={startup:10,active:8,recovery:12};
  ok(K.frameForMove('female-kick','kick',10,fd)===13,'first active = HIT_FRAME female');
  ok(K.frameForMove('male-kick','kick',10,fd)===11,'first active = HIT_FRAME male');
  ok(K.frameForMove('female-kick','kick',18,fd)===14,'active plays plateau to 14');
  ok(K.frameForMove('female-kick','kick',30,fd)===17,'last recovery = segment end');
  ok(K.frameForMove('female-kick','kick',0,fd)===0,'startup starts at guard');
  const mv={hitAt:.16,hitEnd:.30,dur:.50};
  ok(K.frameForMove('female-kick','kick',.16,mv)===13,
     'move timing (seconds) syncs extension to hitAt');
  ok(K.frameForMove('male-kick','kick',.50,mv)===17,'move timing ends at guard');
  const fl=K.preloadFight('female'),ml=K.preloadFight('male');
  ok(fl.length===16&&ml.length===17,'preloadFight keeps 16/17 list');
  ok(fl.includes('female-hurt-down-getup')&&fl.includes('female-landing-roll')&&
     fl.includes('enforcer1-walk')&&fl.includes('enforcer1-flow-punch')&&
     !fl.includes('npc-walk'),'preload list not regressed');
  ok(ml.includes('male-hurt-reaction')&&!fl.includes('male-hurt-reaction'),
     'male hurt-reaction male only');
  await flush();
  ok(K.status('female-kick')==='ready','status ready after decode');
  ok(env.urls.every(u=>u.includes('?v=230')),'sheet VER stays 230');
  ok(env.revoked.length>0,'object URLs revoked after load');
  /* anchor default in draw */
  let drew=[];const g={save(){},restore(){},translate(){},scale(){},
    drawImage:(...a)=>drew.push(a)};
  ok(K.draw(g,'male-kick',0,0,0,180,1)===true,'draw ready sheet');
  ok(Math.abs(drew[0][5]-(-470*.30))<.001,'draw no anchor uses .30 kick');
  drew=[];K.draw(g,'male-kick',0,0,0,180,1,.5);
  ok(Math.abs(drew[0][5]-(-470*.5))<.001,'explicit anchor wins');
  ok(await K.whenReady(['female-kick'],100)===true,'whenReady true');
  const wr=K.whenReady(['illusion-reveal'],10);
  env.advance(20);await env.runTimers();
  ok(await wr===false,'whenReady timeout resolves false, never rejects');
  env.restore();

  /* retry: fail twice then succeed */
  let calls=0;
  env=freshKling(async()=>{calls++;if(calls<3)throw new Error('net');
    return {ok:true,text:async()=>'aGk='};});
  K=env.K;K.load('male-punch');await flush();
  ok(K.status('male-punch')==='loading','loading during retries');
  ok(env.timers.length===1&&env.timers[0].ms===1000,'retry wait 1s');
  env.timers.shift().fn();await flush();
  ok(env.timers.length===1&&env.timers[0].ms===3000,'retry wait 3s');
  env.timers.shift().fn();await flush();
  ok(calls===3&&K.status('male-punch')==='ready','fail x2 then ready');
  env.restore();

  /* fail three times: failed, draw false, no draw-triggered refetch */
  calls=0;
  env=freshKling(async()=>{calls++;throw new Error('net');});
  K=env.K;K.load('male-kick');await flush();await env.runTimers();
  ok(calls===3&&K.status('male-kick')==='failed','fail x3 -> failed');
  ok(K.draw(g,'male-kick',0,0,0,180,1)===false,'draw false when failed');
  K.draw(g,'male-kick',0,0,0,180,1);await flush();
  ok(calls===3,'draw never re-fetches dead sheet');
  K.load('male-kick');await flush();
  ok(calls===3,'explicit load before 10s does not retry');
  env.advance(10001);K.load('male-kick');await flush();
  ok(calls===4,'explicit load after 10s retries once more');
  env.restore();

  /* wiring + versions */
  const df=read('js/dev-fight.js');
  ok(df.includes('preloadFight(kg)'),'fight open uses preloadFight');
  ok(df.includes("frameForMove(g+'-kick','kick',o.attack.t||0,o.attack)"),
     'kick syncs from move timing');
  ok(df.includes("o.pose==='sweep'||o.pose==='jumpKick'")&&
     df.includes('kickFrameFor(pr)'),'sweep/jumpKick keep progress curve');
  const idx=read('index.html'),sw=read('sw.js');
  ok(idx.includes('VERSION v251')&&idx.includes('>v251<'),'version displays v251');
  ok(idx.includes('js/kling-frames.js?v=251'),'loader script v251');
  ok(sw.includes("jack-in-v251"),'SW cache v251');
  ok(read('js/main.js').includes('js/dev-fight.js?v=251')&&
     read('js/devtools.js').includes('js/dev-fight.js?v=251'),
     'dev-fight lazy loads v251');

  console.log(`v251-kling ${n-f}/${n}`);
  process.exit(f?1:0);
})().catch(e=>{console.log('FAIL threw',e);process.exit(1);});
