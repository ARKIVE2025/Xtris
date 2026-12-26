/* v380 movement stick stall/stick fix (local, D.L. phone report:
   "User movement stick is stalling and sticking").
   Run: node tests/v380-stick-stall.test.js */
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..');
let n=0;function ok(c,m){assert(c,m);n++;console.log('ok -',m);}

/* fake window/document/zone */
let rafQ=[],winL={};
global.window={
  requestAnimationFrame:cb=>{rafQ.push(cb);return rafQ.length;},
  addEventListener:(t,f)=>{(winL[t]=winL[t]||[]).push(f);},
  removeEventListener:(t,f)=>{winL[t]=(winL[t]||[]).filter(x=>x!==f);}
};
function el(){
  const e={children:[],style:{},className:'',textContent:'',parentNode:null,
    _l:{},_cls:new Set(),
    classList:{add:c=>e._cls.add(c),remove:c=>e._cls.delete(c),
      contains:c=>e._cls.has(c)},
    appendChild:c=>{c.parentNode=e;e.children.push(c);return c;},
    removeChild:c=>{e.children=e.children.filter(x=>x!==c);c.parentNode=null;},
    setAttribute(){},addEventListener:(t,f)=>{(e._l[t]=e._l[t]||[]).push(f);},
    removeEventListener:(t,f)=>{e._l[t]=(e._l[t]||[]).filter(x=>x!==f);},
    fire:(t,ev)=>{(e._l[t]||[]).slice().forEach(f=>f(ev));},
    getBoundingClientRect:()=>({left:0,top:0,width:150,height:150,
      right:150,bottom:150}),
    setPointerCapture:id=>{e._cap=id;}};
  return e;
}
const doc={createElement:()=>el(),head:el(),body:el(),
  defaultView:global.window};
const zone=el();zone.ownerDocument=doc;
delete require.cache[require.resolve('../js/move-controller.js')];
const M=require('../js/move-controller.js');

/* deadzone: smooth ease-in, exact full tilt, direction preserved */
ok(M.joyVector(8,0).mag===0,'inside deadzone = 0');
const just=M.joyVector(9,0);
ok(just.mag>0&&just.mag<0.05,'just past deadzone eases in (no jump/stall)');
ok(Math.abs(M.joyVector(52,0).x-1)<1e-9,'full tilt = exactly 1 (speed unchanged)');
ok(Math.abs(M.joyVector(200,0).mag-1)<1e-9,'over-tilt clamps to 1');
const diag=M.joyVector(52,52);
ok(Math.abs(diag.mag-1)<1e-9&&Math.abs(diag.x-diag.y)<1e-9,'diagonal clamps, direction kept');

let vec=[],dash=[];
const joy=M.attach(zone,{onVector:(x,y,m)=>vec.push({x,y,m}),
  onDash:(x,y)=>dash.push({x,y})});
const ev=(id,x,y,extra)=>Object.assign({pointerId:id,clientX:x,clientY:y,
  preventDefault(){}},extra||{});
function frame(){const q=rafQ;rafQ=[];q.forEach(cb=>cb());}

zone.fire('pointerdown',ev(1,127,75));
ok(vec.length===1&&vec[0].x===1,'press at full tilt emits immediately');
/* many moves in one frame -> one emit, latest point only */
vec=[];
for(let i=0;i<20;i++)zone.fire('pointermove',ev(1,90+i,75));
ok(vec.length===0,'moves wait for frame (no per-event DOM/emit storm)');
frame();
ok(vec.length===1&&vec[0].x>0.5,'one emit per frame with latest point');
/* coalesced: newest queued point wins */
vec=[];
zone.fire('pointermove',ev(1,80,75,{getCoalescedEvents:()=>[ev(1,80,75),ev(1,23,75)]}));
frame();
ok(vec.length===1&&vec[0].x===-1,'coalesced latest point wins (no lag queue)');
/* capture loss mid-drag must NOT release; window move keeps tracking */
vec=[];
zone.fire('lostpointercapture',ev(1,23,75));
ok(vec.length===0,'lostpointercapture does not release stick');
(winL.pointermove||[]).forEach(f=>f(ev(1,127,75)));
frame();
ok(vec.length===1&&vec[0].x===1,'window fallback tracks after capture loss');
/* second finger cannot steal */
vec=[];
zone.fire('pointerdown',ev(2,23,75));
zone.fire('pointermove',ev(2,23,75));frame();
ok(vec.length===0,'second pointer ignored while stick held');
/* real up releases */
zone.fire('pointerup',ev(1,127,75));
ok(vec.length===1&&vec[0].x===0,'pointerup releases to zero');
/* touch fallback when pointer events are dropped */
vec=[];
zone.fire('touchstart',{preventDefault(){},
  changedTouches:[{identifier:7,clientX:127,clientY:75}]});
/* dedupe window: pointer was recent, so this is ignored; wait it out
   by simulating an old pointer timestamp via a fresh attach below */
ok(vec.length===0,'touch deduped against recent pointer press');
joy.destroy();
ok(!(winL.pointermove||[]).length,'destroy removes window listeners');

const zone2=el();zone2.ownerDocument=doc;vec=[];
const joy2=M.attach(zone2,{onVector:(x,y,m)=>vec.push({x,y,m})});
zone2.fire('touchstart',{preventDefault(){},
  changedTouches:[{identifier:7,clientX:127,clientY:75}]});
ok(vec.length===1&&vec[0].x===1,'touch fallback drives stick');
zone2.fire('touchmove',{preventDefault(){},
  changedTouches:[{identifier:7,clientX:75,clientY:75}]});frame();
ok(vec[vec.length-1].x===0,'touch move to centre = zero');
zone2.fire('touchend',{preventDefault(){},
  changedTouches:[{identifier:7,clientX:75,clientY:75}]});
ok(vec[vec.length-1].x===0,'touch end releases');
joy2.destroy();

/* static: fight + Board 6 copies carry the same fixes */
const dev=fs.readFileSync(path.join(root,'js/dev-fight.js'),'utf8');
const b6=fs.readFileSync(path.join(root,'js/board6.js'),'utf8');
const mc=fs.readFileSync(path.join(root,'js/move-controller.js'),'utf8');
for(const [name,src] of [['dev-fight',dev],['board6',b6],['move',mc]]){
  ok(src.includes('lostpointercapture')&&src.includes('getCoalescedEvents'),
    name+': capture-loss + coalesced handling');
  ok(src.includes('touchstart')&&src.includes('1200'),
    name+': touch fallback + stale-id takeover');
  ok(!/joySamples\.push\([^)]*\);\s*joyPlace/.test(src),
    name+': no per-move layout place');
}
ok(dev.includes('joySamples=[joySamples[0]].concat'),
  'dev-fight: samples capped (origin + tail)');
ok(!dev.includes("joyZone.addEventListener('lostpointercapture',joyOff)"),
  'dev-fight: capture loss no longer releases');
ok(b6.includes("joyZone.addEventListener('lostpointercapture',joyLost)"),
  'board6: capture loss handled (was missing)');
ok(b6.includes('(m-dead)/(max-dead)'),'board6: deadzone rescaled');
/* locks/speeds untouched markers */
ok(dev.includes('var JOY={radius:52,dead:.18}'),'fight JOY radius/dead unchanged');
ok(mc.includes('var JOY={radius:52,dead:0.16}'),'shared JOY radius/dead unchanged');
console.log('\nv380 stick stall: '+n+'/'+n+' PASS');
