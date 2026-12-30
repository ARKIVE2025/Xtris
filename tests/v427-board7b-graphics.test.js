/* v427 Board 7B graphics mimic D.L. target graphic (90% gate) */
const fs=require('fs'),path=require('path');
const B=require('../js/board7b.js');let n=0,f=0;
const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
const src=fs.readFileSync(path.join(__dirname,'../js/board7b.js'),'utf8');
const idx=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const ver=fs.readFileSync(path.join(__dirname,'../js/version.js'),'utf8');
// target plate: clean background, no baked UI/people, live over it
ok(B.BG_B64==='assets/reference/board7b-pg-target-bg-20261227.jpg.b64','bg asset path');
const b64=fs.readFileSync(path.join(__dirname,'..',B.BG_B64),'utf8').replace(/\s+/g,'');
const jpg=Buffer.from(b64,'base64');
ok(jpg[0]===0xff&&jpg[1]===0xd8,'bg is jpeg');
ok(jpg.length>80000&&jpg.length<400000,'bg size sane '+jpg.length);
ok(src.includes('ctx.drawImage(bgCv,0,BG_PLATE.top*sy,W,BG_PLATE.h*sy)'),'plate drawn full width');
ok(src.includes('loadAsset(BG_B64'),'plate loaded');
// plate floors align world feet lines
ok(JSON.stringify(B.BG_PLATE.floors)==='[132,224,306]','plate floors');
ok(B.WORLD.levels.map(l=>l.y).join()=== '132,224,306','world levels = plate floors');
for(const c of B.CREWS)ok(B.BG_PLATE.floors.includes(c.at[1]),c.id+' feet on plate floor');
ok(B.levelH(132)===34&&B.levelH(224)===35&&B.levelH(306)===36,'target sprite scale'); /* v436 supersedes the v427 pin: NPC height ~34px for the big world */
// stairs align plate stairs, graph still sandbox
ok(B.WORLD.nodes.aS1[0]===290&&B.WORLD.nodes.bS1[0]===318,'stair1 aligns plate');
ok(B.WORLD.nodes.aS2[0]===540&&B.WORLD.nodes.bS2[0]===515,'stair2 aligns plate');
const p=B.findPath('dL','aPow');
ok(p.includes('bStairDock1')&&p.includes('aS1'),'dock->power uses stairs '+p);
ok(B.onWalkable(422,306)&&!B.onWalkable(422,350),'dock walkable, below blocked');
// Freed sync preserved
let s=B.fresh();s.crews={power:5,ship:5,security:0,builders:0,medics:0};
B.reconcile(s,3,15);ok(B.assigned(s)===3,'assigned reconciles to freed 3');
ok(B.totalsFrom({totalFreed:3,totalLost:0},null).freed===3,'one freed source');
// UI mimic: smaller labels, bottom bar, virus banner
ok(src.includes('width:116px'),'station labels 116px');
ok(src.includes('min-height:44px'),'marker tap target 44');
ok(ver.includes("'v427'"),'version v427');
ok(idx.includes('js/board7b.js?v=427'),'index query v427');
console.log('v427 board7b graphics: '+(n-f)+'/'+n+' PASS');process.exit(f?1:0);
