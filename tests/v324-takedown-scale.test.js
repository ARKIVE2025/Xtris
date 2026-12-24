/* v324 takedown scale: D.L. female takedown bigger than it
   should be; male checked same. Measured cells (alpha bbox):
   female f0 pair h331, peak f5 h354; male f0 h332/338, f5
   h345; standing cell 340, arena Runner h234, enforcer 215.
   x.96 drew female peak at 234 = full standing height and
   opponent ~219 > enforcer. x.92: opponent ~210, peak 224. */
'use strict';
const fs=require('fs'),path=require('path');
const K=require(path.join(__dirname,'..','js','kling-frames.js'));
let pass=0,fail=0;
function ok(c,m){if(c){pass++;}else{fail++;console.log('FAIL',m);}}
const H=234,STAND=340;
for(const g of ['female','male']){
  for(let f=0;f<10;f++)
    ok(K.scaleFor(g+'-takedown',f)===.92,g+' takedown f'+f+' x.92');
  ok(K.scaleFor(g+'-grab-throw',0)===.96,g+' grab unchanged x.96');
}
/* drawn heights at arena h234 */
const drawn=(cellH,sc)=>cellH/STAND*sc*H;
ok(drawn(331,.92)<212,'female pair ~210 under enforcer 215');
ok(drawn(354,.92)<226,'female peak 224 under standing 234');
ok(drawn(338,.92)<215,'male opponent ~213 under enforcer 215');
ok(drawn(345,.92)<219,'male peak ~218 under standing');
ok(drawn(354,.96)>=233,'old x.96 female peak was full height (regression guard)');
/* feet: cell bbox bottom = 360 both sheets, draw anchors -ch */
ok(K.widths['female-takedown']===610&&K.widths['male-takedown']===590,'cell widths unchanged');
const dev=fs.readFileSync(path.join(__dirname,'..','js','dev-fight.js'),'utf8');
ok(/runnerM:\{[^}]*takedown:\.94/.test(dev),'male flow takedown .94');
ok(/runnerF:\{[^}]*takedown:\.94/.test(dev),'female flow takedown .94 parity');
ok(dev.includes("anchor:.34,staged:true"),'takedown anchor/staged unchanged');
const ver=fs.readFileSync(path.join(__dirname,'..','js','version.js'),'utf8');
ok(ver.includes("'v324'"),'version v324');
console.log(`v324-takedown-scale ${pass}/${pass+fail}`);
process.exit(fail?1:0);
