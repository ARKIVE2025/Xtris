/* v426 Freed count match: Board 7B FREED = Board 7 totalFreed */
const B=require('../js/board7b.js'),fs=require('fs'),path=require('path');
let n=0,f=0;function ok(c,m){n++;if(!c){f++;console.log('FAIL',m);}}
/* one source: live Board 7 state wins over stale save */
let t=B.totalsFrom({totalFreed:417,totalLost:5,data:99},{totalFreed:416,totalLost:4,data:1});
ok(t.freed===417&&t.lost===5,'live Board 7 freed/lost win');
t=B.totalsFrom(null,{totalFreed:416,totalLost:4,data:1});
ok(t.freed===416,'saved Board 7 freed when Board 7 closed');
ok(B.totalsFrom(null,null).freed===0,'no save = 0, no invented counter');
/* free one in Board 7 -> 7B pool +1 unassigned */
let s=B.fresh();B.autoAssign(s,416,B.capacity(8));
ok(B.assigned(s)===90&&B.unassigned(s,416)===326,'416: assigned+unassigned=freed');
ok(B.unassigned(s,417)===327,'free +1 -> unassigned +1, assigned unchanged');
/* stale crews can never outnumber FREED */
s.crews={power:90,ship:90,security:90,builders:90,medics:90};
ok(B.reconcile(s,416,B.capacity(8))===true,'reconcile trims stale crews');
ok(B.assigned(s)+B.unassigned(s,416)===416,'reconciled sum = Board 7 freed');
ok(Object.values(s.crews).every(v=>v<=18),'capacity caps each station');
/* freed drops (save/prestige edge): excess returns, sum holds */
ok(B.reconcile(s,50,B.capacity(8))===true&&B.assigned(s)===50&&B.unassigned(s,50)===0,'freed drop reconciles');
/* assign/auto-assign sums at several freed counts */
[0,1,10,53,416,10000].forEach(freed=>{let x=B.fresh();
  B.autoAssign(x,freed,B.capacity(20));B.reconcile(x,freed,B.capacity(20));
  ok(B.assigned(x)+B.unassigned(x,freed)===freed,'sum holds at freed='+freed);});
/* persistence shape: crews only, no freed counter stored in 7B save */
let raw=JSON.parse(JSON.stringify(B.fresh()));
ok(!('freed'in raw)&&!('totalFreed'in raw),'7B save stores no freed counter');
let back=B.sanitize(raw);ok(B.assigned(back)===0,'sanitize round-trip');
/* wiring pins */
const src=fs.readFileSync(path.join(__dirname,'../js/board7b.js'),'utf8');
ok(src.includes('function syncCounts()'),'syncCounts wired');
ok(src.includes('function syncUi(force){syncCounts();'),'every UI sync reconciles');
ok(src.includes("totalsFrom(b,null)"),'totals reads live Board 7 state');
const ver=fs.readFileSync(path.join(__dirname,'../js/version.js'),'utf8');
const idx=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
ok(ver.includes("'v426'"),'version v426');
ok(idx.includes('js/board7b.js?v=426'),'index board7b v426');
console.log('v426 freed-sync: '+(n-f)+'/'+n+' PASS');process.exit(f?1:0);
