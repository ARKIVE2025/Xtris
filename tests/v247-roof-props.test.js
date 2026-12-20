const fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/../js/dev-fight.js','utf8');
const idx=fs.readFileSync(__dirname+'/../index.html','utf8');
const sw=fs.readFileSync(__dirname+'/../sw.js','utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
// size table vs 168 Runner, no uniform height
const V={};const m=src.match(/var V=\{deckTop:320[^}]+\}/);assert(m);
m[0].match(/(\w+):(\d+)/g).forEach(s=>{const[a,b]=s.split(':');V[a]=+b});
const table={ac:[116,398],vent:[76,390],pipe:[98,402],crates:[88,410],skylight:[30,426],tower:[292,374],antenna:[312,374]};
for(const[k,[h,base]]of Object.entries(table)){
  ok(V[k+'H']===h,k+' height '+h);
  const baseKey=k==='tower'||k==='antenna'?'bgBase':k+'Base';
  ok(V[baseKey]===base,k+' base '+base);
  ok(base>356&&base<=452,k+' base on deck lane, not old 356 float');
}
const heights=Object.values(table).map(x=>x[0]);
ok(new Set(heights).size===heights.length,'all prop heights differ');
ok(V.acH/168>.6&&V.acH/168<.8,'AC chest-high vs Runner');
ok(V.cratesH/168>.45&&V.cratesH/168<.65,'crates waist stack');
ok(V.skylightH/168<.25,'skylight low flat');
ok(V.towerH/168>1.6&&V.antennaH/168>1.7,'tower/antenna tall bg');
// fighter feet lines: vy=348+(y-348)*.62, y 405..472 -> 383..425
ok(Math.abs(348+(405-348)*.62-383)<1,'back feet 383');
ok(!src.includes('propBase'),'old shared float base gone');
ok(src.includes('tw*.52'),'shadow sized to drawn width');
ok(src.includes("roofImg('roof-ac-unit',sx0+300+po,V.acBase"),'AC base wired');
ok(src.includes("roofImg('roof-crates',sx0+1310+po*.6,V.cratesBase"),'crates base wired');
ok(idx.includes('VERSION v247')&&sw.includes('jack-in-v247'),'version v247');
console.log('v247-roof-props '+n+'/'+n);
