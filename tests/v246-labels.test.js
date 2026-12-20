/* v246: room/zone labels must not sit on a mismatched prop.
   CUBICLES sat above the server terminal (D.L. screenshot).
   Placement: nudge label x until centre >=105px from every
   spot/terminal/hide/phone/elevator, band FLOOR-196. */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
let pass=0,fail=0;
function ok(c,m){if(c)pass++;else{fail++;console.log('FAIL',m);}}
const game=fs.readFileSync(path.join(root,'js/game.js'),'utf8');
ok(game.includes('FLOOR-196'),'label band above props/prompt');
ok(!game.includes('FLOOR-138,((gx.measureText(rooms'),'old label band gone');
ok(game.includes('labelObs'),'obstacle-aware placement');
const offs=[];for(let oi=0;oi<=40;oi++)offs.push((oi%2?1:-1)*Math.ceil(oi/2)*30);
for(let i=1;i<=4;i++){
  const src=fs.readFileSync(path.join(root,'levels/level'+i+'.js'),'utf8');
  const LV=eval(src+';LEVEL'+i);
  const obs=[...LV.spots.map(s=>s.x),...LV.terminals.map(t=>t.x),
    ...LV.hides.map(h=>h.x),LV.escapeX,LV.finalPhoneX,LV.elevatorX]
    .filter(x=>x!=null);
  for(const [x,name] of LV.rooms){
    const lw=name.length*6.6+10;let lx=null;
    for(const o of offs){const cand=x+o;
      if(obs.every(ob=>Math.abs(cand+lw/2-ob)>=105)){lx=cand;break;}}
    ok(lx!=null,'L'+i+' '+name+' clear placement found');
    if(lx!=null)ok(obs.every(ob=>Math.abs(lx+lw/2-ob)>=105),
      'L'+i+' '+name+' not over any prop/terminal/door/phone/lift');
  }
}
/* Board 3/4/5 prop labels are tied to their own prop x. */
const b3=fs.readFileSync(path.join(root,'js/board3.js'),'utf8');
ok(b3.includes("node(tm.x,ground-78")&&b3.includes("'TERMINAL'"),'B3 terminal label on terminal');
ok(b3.includes('node(run.doorX')&&b3.includes("'MAINTENANCE'"),'B3 maintenance label on door');
ok(b3.includes('node(run.phoneX'),'B3 phone label on phone');
const df=fs.readFileSync(path.join(root,'js/dev-fight.js'),'utf8');
ok(df.includes("g.fillText(ring?'JACK OUT':'PHONE',0,-168)"),'B4 phone label on phone');
ok(df.includes("'LINE '+(i+1)"),'B4 line label on rack');
ok(df.includes("g.fillText('PHONE',ROOF.phoneX"),'B5 phone label on phone');
const idx=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
ok(idx.includes('VERSION v246')&&idx.includes('js/game.js?v=246'),'index v246');
ok(sw.includes("jack-in-v246"),'sw v246');
console.log(`v246-labels ${pass}/${pass+fail}`);
process.exit(fail?1:0);
