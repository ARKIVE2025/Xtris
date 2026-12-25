const fs=require('fs'),assert=require('assert');
const gp=fs.readFileSync('js/gamepad.js','utf8'),idx=fs.readFileSync('index.html','utf8'),
ver=fs.readFileSync('js/version.js','utf8');
let n=0;const t=(name,fn)=>{fn();n++;console.log('ok',name)};
const row=b=>{const m=gp.match(new RegExp(b+":\\{label:'[^']+',rows:\\[\\['Stick / D-pad','([^']+)'"));return m&&m[1]};
t('board3 Move only',()=>assert.strictEqual(row('board3'),'Move'));
t('board1 Move',()=>assert.strictEqual(row('board1'),'Move'));
t('fight boards keep lanes',()=>{for(const b of['board4','board5','arena'])assert.strictEqual(row(b),'Move + lanes',b)});
t('board3 matches board1 default',()=>{for(const s of["['LT / LB','Code Vision']","['RT','Dash']","['RB / B','Trace scrambler']","['Y','Hide']","['X (hold)','Run']"])assert.ok(gp.split(s).length-1>=2,s)});
t('no stale board3 lanes comment',()=>assert.ok(!gp.includes('Board 3/fight boards keep lanes')));
t('version v352 + queries',()=>{assert.ok(ver.includes("'v352'"));assert.ok(idx.includes('gamepad.js?v=352'));assert.ok(idx.includes('version.js?v=352'))});
console.log(n+'/'+n+' pass');
