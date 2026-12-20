/* v267 Modal responsive stage: iPhone SE + S25 Ultra, no plate stretch */
const fs=require('fs'),assert=require('assert');
const modal=fs.readFileSync('js/modal.js','utf8');
const index=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
// stage lock present
ok(modal.includes('--uw:min(1vw,1.7778dvh)'),'uw stage unit');
ok(modal.includes('--uh:min(1dvh,.5625vw)'),'uh stage unit');
ok(modal.includes('width:calc(var(--uw)*100);height:calc(var(--uh)*100)'),'16:9 stage');
ok(modal.includes('translate(-50%,-50%)'),'stage centered letterbox');
// no raw vw/vh sizing outside var defs + portrait fallback
const css=modal.split('--uw:min(1vw,1.7778dvh);--uh:min(1dvh,.5625vw);')[1]
  .split('@media (orientation:portrait)')[0];
ok(!/\d(vw|vh)\b/.test(css),'no independent vw/vh plate sizing');
ok(!css.includes('min-width:258px'),'no fixed min-width overflow');
ok(modal.includes('-webkit-line-clamp:3'),'operator text clamped');
ok(modal.includes('.m-screenframe{position:absolute'),'screen frame stage-bound');
// simulate stage + plate geometry at device sizes
function stage(w,h){const uw=Math.min(w/100,1.7778*h/100),uh=Math.min(h/100,.5625*w/100);
  return{w:uw*100,h:uh*100,uw,uh};}
const devices={SE:[667,375],Ultra:[915,412],iPhone15:[844,390],Max:[932,430]};
const ratios={};
for(const[name,[w,h]]of Object.entries(devices)){
  const s=stage(w,h);
  ok(Math.abs(s.w/s.h-16/9)<0.01,name+' stage 16:9 '+s.w.toFixed(0)+'x'+s.h.toFixed(0));
  ok(s.w<=w+0.5&&s.h<=h+0.5,name+' stage fits viewport');
  // operator plate 42uw x 24uh; title 33uw x 58% of 24uh; card ~ (100uw-4*10px gap)/5
  ratios[name]={op:(42*s.uw)/(24*s.uh),title:(33*s.uw)/(.58*24*s.uh),
    open:Math.min(430,46*s.uw)/(11*s.uh)};
  // operator text: plate height vs label+3 lines at clamped font
  const font=Math.max(11,Math.min(19,2.9*s.uh)),plateH=24*s.uh;
  const textH=plateH*.10+18+font*1.25*3; // top offset+label+3 lines
  ok(textH<=plateH+6,name+' operator text fits ('+textH.toFixed(0)+'<='+plateH.toFixed(0)+')');
}
for(const k of['op','title','open']){
  const vals=Object.values(ratios).map(r=>r[k]);
  ok(Math.max(...vals)-Math.min(...vals)<0.02,k+' plate ratio constant across devices '+vals.map(v=>v.toFixed(2)).join('/'));
}
// markers together
ok(index.includes('VERSION v267')&&index.includes('modal.js?v=267'),'index v267');
ok(sw.includes("jack-in-v267"),'sw v267');
console.log('v267-modal-responsive '+n+'/'+n+' pass');
