/* Board 3 cinematic graphics: art present, floors mapped, gameplay constants untouched. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const art=fs.readFileSync(path.join(R,'js/board3-art.js'),'utf8');
const js=fs.readFileSync(path.join(R,'js/board3.js'),'utf8');
const css=fs.readFileSync(path.join(R,'css/board3.css'),'utf8');
['lobby','door','board','run1','run2','run3','run4'].forEach(k=>{
  const m=art.match(new RegExp(k+":'data:image/webp;base64,([A-Za-z0-9+/=]+)'"));
  ok(!!m&&m[1].length>20000,k+' embedded webp');
  ok(m&&Buffer.from(m[1],'base64').slice(0,4).toString()==='RIFF',k+' real webp bytes');});
[1,2,3,4].forEach(i=>ok(js.includes(i+":{key:'run"+i+"'"),'floor '+i+' mapped to run'+i));
ok(!js.includes('.72),rgba(1,8,5,.88)'),'faded wash removed');
ok(js.includes('XtrixRunnerSprites')&&js.includes('XtrixPropSprites'),'real Runner + phone sprites');
ok(css.includes('prefers-reduced-motion'),'reduced motion');
ok(css.includes('pointer-events:none'),'vignette never blocks controls');
/* hotel objective / save / controls kept; running rules are Board 1 (v67) */
["xtrix-board3-lines","world:2600,doorX:1900,phoneX:2450","time:75,need:6","time:70,need:8",
 "time:65,need:10","time:60,need:8","state.time-4","run.sprinting?296:182",
 "Math.abs(run.x-run.doorX)<70","Math.abs(run.x-run.phoneX)<70","completeBoard(3)",
 'id="b3L"','id="b3R"','>ENTER</button>'].forEach(t=>ok(js.includes(t),'unchanged: '+t));
console.log(`board3-graphics ${n-f}/${n}`);process.exit(f?1:0);
