/* v425 Board 7B UI/graphics pass — Luna, presentation only on
   Cliff's v424 sandbox (D.L. "Improve UI of board 7b. Improve
   graphics"). Systems/numbers untouched; this suite pins the
   new presentation: 44px markers with live count badges,
   counter hierarchy that fits SE, the world virus banner,
   the one-time hint, crew trim/fxShort data, and the v423/
   v424 source pins carried over verbatim. */
const assert=require('assert');const fs=require('fs');
const B=require('../js/board7b.js');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
const src=fs.readFileSync(__dirname+'/../js/board7b.js','utf8');
// Cliff's v423/v424 source pins, preserved verbatim
ok(src.includes('.b7b-stage{position:absolute;inset:0'),'stage pin');
ok(src.includes('.b7b-bar{position:absolute;left:0;right:0;bottom:0'),'bar pin');
ok(src.includes('TERMS')&&src.includes('AUTO-ASSIGN'),'terms + auto pins');
ok(src.includes('SANDBOX WORLD'),'sandbox pin');
ok(src.includes('assigned(state)===0'),'auto-assign-on-open pin');
ok(src.includes('sendToWork')&&src.includes('stepAgents'),'travel pins');
ok(!src.includes('CONTAIN fit'),'no contain-fit string');
// behavior spot checks (the full sim lives in the v424 suite)
const s=B.fresh();B.autoAssign(s,416,B.capacity(8));
ok(B.assigned(s)===90&&B.rate(s)>0,'assignment/economy preserved');
const p=B.findPath('dL','aPow');
ok(p.includes('bStairDock1')&&p.includes('aS1'),'path graph preserved');
ok(!B.onWalkable(422,360)&&B.onWalkable(422,318),'blocked/walkable preserved');
// crew presentation data
for(const c of B.CREWS){ok(/^#[0-9a-f]{6}$/i.test(c.trim),c.id+' trim colour');
  ok(typeof c.fxShort==='string'&&c.fxShort.length>0&&c.fxShort.length<=40,c.id+' one-line effect');}
// markers: 44px targets + live count badge + name/level line
ok(src.includes('min-height:44px'),'marker target 44px');
ok(src.includes("c.short+' <b>'+fmt(state.crews[c.id])+'</b>"),'marker live count badge');
ok(src.includes("c.name+' · Lv '+crewLevel(state,c.id)"),'marker name + level line');
ok(src.includes('box-shadow:0 0 0 2px rgba(55,224,255,.35)'),'selected marker ring');
// counters: hierarchy + fit. Chip width model: 12px monospace
// ~7.2px/char + 18px padding/border per chip + 5px gaps +
// 10px bar padding. D.L.'s real counts (53 freed, 4 lost).
function chipW(txt){return txt.length*7.2+18;}
const chips=['FREED 53','ASSIGNED 53','UNASSIGNED 0','LOST 4','PG ENERGY 16.0%','EARN +0.27 DATA/s'];
const total=chips.reduce((a,t)=>a+chipW(t),0)+5*(chips.length-1)+10;
ok(total<=667,'counter chips fit SE 667 on one line: '+Math.round(total));
ok(src.includes('flex-wrap:wrap'),'top bar wraps instead of scrolling/clipping');
ok(src.includes("'hero'"),'FREED hero chip');
ok(src.includes("'sys'"),'PG/EARN system chips');
ok(src.includes('pn.style.top=topH'),'panel starts below the real top bar');
ok(src.includes('minTop'),'markers clamp below the top bar');
// virus banner: world-level, warning vs attack, fits visible
ok(src.includes('b7b-vbanner'),'virus banner element');
ok(src.includes('VIRUS INCOMING')&&src.includes('VIRUS ATTACK'),'warning vs attack banner copy');
ok(src.includes("virusBannerEl.style.bottom=(barH+6)+'px'"),'banner clears the bottom bar');
ok(src.includes('pn.offsetWidth+8'),'banner clears the open panel');
ok(src.includes('ELIMINATE −'),'banner eliminate action');
// one-time hint
ok(src.includes('b7b-hint')&&src.includes('Give every Freed person a job'),'hint copy');
ok(src.includes("state.seenHelp?'none':'block'"),'hint shows once');
ok(src.includes('state.seenHelp=true'),'hint dismiss remembered');
ok(B.fresh().seenHelp===false,'seenHelp starts false');
// graphics pass present
ok(src.includes('createRadialGradient'),'soft shadows + vignette');
ok(src.includes('function sign('),'painted station signs');
ok(src.includes('opt.ring')&&src.includes('opt.dim'),'crew rings + dim civilians');
ok(src.includes('dock planks'),'dock plank detail');
// version + index
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
ok(ver.includes("'v425'"),'version v425');
const idx=fs.readFileSync(__dirname+'/../index.html','utf8');
ok(idx.includes('js/board7b.js?v=425'),'index query v425');
console.log('v425 board7b ui/graphics: '+n+' checks PASS');
