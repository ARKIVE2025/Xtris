/* Painted NPCs + Board 3 Level 1 UI (D.L., Dec 13, 2026).
   Runtime draw tests with stubs, plus wiring/rules-unchanged checks. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const npcJs=read('js/npc-sprites.js'),game=read('js/game.js'),b3=read('js/board3.js'),
  eng=read('js/runner-engine.js'),main=read('css/main.css'),b3css=read('css/board3.css'),idx=read('index.html'),sw=read('sw.js');

const tints=[];
function ctx(calls){return {calls:calls||[],save(){},restore(){},beginPath(){},fill(){},
  ellipse(){},fillRect(){},translate(x,y){this.calls.push(['translate',x,y])},
  scale(x,y){this.calls.push(['scale',x,y])},
  drawImage(...a){this.calls.push(['draw',...a])},
  set fillStyle(v){this._f=v;tints.push(v)},get fillStyle(){return this._f}};}
const sandbox={console,document:{createElement:()=>({getContext:()=>ctx([])})},
  Image:class{constructor(){this.complete=true;this.naturalWidth=200;this.naturalHeight=444}}};
sandbox.window=sandbox;vm.createContext(sandbox);vm.runInContext(npcJs,sandbox);
const S=sandbox.XtrixNpcSprites,N=sandbox.XtrixNpc;

/* art: fifteen people (Dec 15 adds guest04, guest05, maintenance so
   Board 3 has ten unique people, no clones), idle+walk, real WebP,
   spec heights, sane size. Missing new keys fail by name, nothing
   else in this suite depends on them. */
ok(Object.keys(S).sort().join()=== 'bellhop,concierge,guest,guest02,guest03,guest04,guest05,housekeeping,housekeeping02,maintenance,office01,office02,office03,office05,security01','fifteen people');
['guest02','guest03','housekeeping02','guest04','guest05','maintenance'].forEach(k=>
  ok(!!S[k],'ART MISSING: js/npc-sprites.js key '+k));
ok([S.office01.h,S.office02.h,S.office03.h,S.office05.h,S.security01.h,S.bellhop.h,S.concierge.h,S.housekeeping.h,S.guest.h].join()===
  '111,110,109,108,113,182,184,178,180','per-person heights');
ok(['guest02','guest03','housekeeping02','guest04','guest05','maintenance'].every(k=>S[k]&&S[k].h>=168&&S[k].h<=192),
  'ART MISSING/height: new hotel people at honest scale');
ok(new Set(Object.values(S).map(p=>p.idle.src)).size===Object.keys(S).length&&
   new Set(Object.values(S).map(p=>p.walk.src)).size===Object.keys(S).length,
  'no clone art: every person their own idle and walk');
let bytes=0;
Object.values(S).forEach(p=>['idle','walk'].forEach(pose=>{
  const m=p[pose].src.match(/^data:image\/webp;base64,(.+)$/);
  ok(!!m&&Buffer.from(m[1],'base64').slice(0,4).toString()==='RIFF',pose+' real webp');
  bytes+=Buffer.from(m[1],'base64').length;
  ok(p[pose].ay>430&&p[pose].ay<455,'sole anchor near 440 embedded px');}));
ok(bytes>200000&&bytes<650000,'art total reasonable: '+bytes);
ok(S.office01.idle.src!==S.office01.walk.src,'idle and walk differ');

/* cast: 7 slots, 5 painted, no duplicate, front lane all painted,
   flat slots only in back lane, Security 01 front on Floor 9 (id 2) */
[1,2,3,4].forEach(id=>{
  const c=N.CAST[id],painted=c.filter(Boolean);
  ok(c.length===10&&painted.length===5,'floor '+id+' 5 of 10 painted (v137 denser, no clones)');
  ok(new Set(painted).size===5,'floor '+id+' no duplicate person');
  ok([1,3,5].every(i=>c[i]),'floor '+id+' front lane painted');
  ok(c.every((k,i)=>k||i%2===0||i>=7),'floor '+id+' flat only back lane + new slots');
  ok(painted.includes('security01'),'floor '+id+' guard patrols');});
ok(N.CAST[2][1]==='security01','Security 01 front lane on Floor 9');
ok(N.castFor(1,1)==='office01'&&N.castFor(99,1)==='office01','stable cast + fallback floor');

/* draw: sole line, pair scale, mirror, bob, CODE, fallback */
function draw(...a){const c=ctx([]);const r=N.draw(c,...a);return {r,calls:c.calls};}
let d=draw('office01','idle',100,370,1,111,.92,null,0);
ok(d.r===true&&d.calls[0][1]===100&&d.calls[0][2]===370,'feet on ground line');
let img=d.calls.find(c=>c[0]==='draw');
ok(Math.abs(img[3]+S.office01.idle.ay*111/S.office01.idle.ay)<1e-9,'soles exactly on anchor');
ok(Math.abs(img[5]-444*111/S.office01.idle.ay)<1e-9,'idle crown-to-sole scale 111/idle-ay');
let w=draw('office01','walk',100,370,-1,111,.92,null,-2);
ok(w.calls.some(c=>c[0]==='scale'&&c[1]===-1),'left is mirror flip');
let wimg=w.calls.find(c=>c[0]==='draw');
ok(Math.abs(wimg[5]-img[5])<1e-9,'walk shares idle pair scale');
ok(Math.abs(wimg[3]-(-S.office01.walk.ay*111/S.office01.idle.ay-2))<1e-9,'walk bob applied');
let back=draw('office01','idle',0,360,1,111*.95,.78,null,0);
ok(Math.abs(back.calls.find(c=>c[0]==='draw')[5]-444*111*.95/S.office01.idle.ay)<1e-9,'back lane 95%');
tints.length=0;draw('office02','idle',0,0,1,110,1,'green',0);
ok(tints.includes('rgba(70,255,122,.82)'),'CODE ordinary green silhouette');
tints.length=0;let host=draw('office03','idle',0,0,1,109,1,'host',0);
ok(tints.includes('rgba(255,255,255,.95)')&&tints.includes('rgba(255,70,50,.92)')&&
  host.calls.filter(c=>c[0]==='draw').length===2,'CODE host red on white');
ok(N.draw(ctx([]),'office04','idle',0,0,1,112,1,null,0)===false,'missing person -> fallback');
sandbox.XtrixNpc._imgs[S.office05.idle.src]={_failed:true,complete:true,naturalWidth:200};
ok(N.draw(ctx([]),'office05','idle',0,0,1,108,1,null,0)===false,'failed art -> fallback');

/* Board 1: one draw path, host tell only in CODE, flat fallback kept */
ok((game.match(/XtrixNpc\.draw/g)||[]).length===1,'host and worker share one draw call');
ok(game.includes("codeVision.on?((A&&w===A.host)?'host':'green'):null"),'no tell before CODE');
ok(game.includes("w.moving?'walk':'idle'")&&game.includes('0.95:1')&&
  game.includes('BACK_GROUND:GROUND')&&game.includes('if(!painted)drawFigure'),'lanes/poses/fallback');
ok(game.includes('var n=LV.workers||10'),'v137 Board1 denser: 10 workers/floor');
['speed:42+Math.random()*26','function pickHost','A.state===\'glitch\''].forEach(t=>
  ok(game.includes(t),'Board1 unchanged: '+t));

/* Board 3 hotel people + fallback + labels */
ok(b3.includes("{id:'concierge',role:'CONCIERGE',art:'concierge',h:184}")&&
  b3.includes("{id:'bellhop',role:'BELLHOP',art:'bellhop',h:182}")&&
  b3.includes("{id:'guest01',role:'GUEST',art:'guest',h:180}")&&
  b3.includes("art:'guest02'")&&b3.includes("art:'guest03'")&&
  b3.includes("{id:'housekeeping01',role:'HOUSEKEEPING',art:'housekeeping',h:178}")&&
  b3.includes("art:'housekeeping02'")&&b3.includes("art:'guest04'")&&
  b3.includes("art:'guest05'")&&b3.includes("role:'MAINTENANCE',art:'maintenance'")&&
  b3.includes('peopleOnFloor:true'),'ten unique hotel people, role-only labels, on-floor');
ok(b3.includes("(spr&&spr.h)||n.h||180"),'draw prefers the sprite own height');
ok(b3.includes('XtrixNpc.draw(g,hotelArt[0]')&&b3.includes('hotelArt[1],1,'),'hotel painted draw');
ok(b3.includes('ry=H-90')&&420-90===330,'soles y330');
ok(b3.includes("run.codeOn?(n.host?'host':'green'):null"),'hotel CODE silhouette, reveal unchanged');
ok(b3.includes("n.role==='HOUSEKEEPING'?'#274b63'")&&b3.includes('painted?ry-hotelArt[1]-10:ry-140')&&
  b3.includes("n.moving===false?'idle':'walk'"),'fallback + labels + poses kept');
ok(b3.includes('function spawnHotel')&&b3.includes('>520')&&
  !b3.includes("role:'HOUSEKEEPING',host:true"),'random host, spawned far (v64/v67)');

/* Board 3 UI = Level 1 components, labels and order */
['class="game-hud"','class="hud-top"','btn panic','class="trace-wrap"','class="tracebar"',
 'class="game-wrap b3-wrap"','class="touch-controls"','class="tc-cluster"','pause-menu',
 'b3-codeWrap','b3-phoneHud','b3-termHud','b3-searchWrap','key-legend'].forEach(t=>
  ok(b3.includes(t),'Level1 UI: '+t));
const order=['id="b3L"','id="b3R"','id="b3C"','id="b3Spr"','id="b3S"','id="b3H"','id="b3T"']
  .map(t=>b3.indexOf(t));
ok(order.every((v,i)=>v>0&&(!i||v>order[i-1])),'button order as Level 1');
ok(b3.includes('>◀</button>')&&b3.includes('>▶</button>')&&!b3.includes('◀ MOVE')&&
  !b3.includes('b3-ctl')&&!b3css.includes('b3-ctl'),'no MOVE row, no b3 buttons');
ok(b3.includes("term?'HACK':'ENTER'")&&b3.includes('>THROW+</button>'),'contextual ENTER/HACK, THROW+');
ok(b3.includes('setPointerCapture')&&b3.includes('Object.keys(m).length'),'multitouch holds as controls.js');
ok(main.includes('#objText,.b3-objText')&&main.includes('#phoneHud,.b3-phoneHud')&&
  main.includes('#termHud,.b3-termHud')&&main.includes('#codeWrap,.b3-codeWrap'),
  'shared main.css rules, not lookalike');
ok(main.includes('padding-right:calc(env(safe-area-inset-right,0px) + 62px)'),
  'EXIT clear of settings gear (v140)');
ok(main.includes('.touch-controls button{width:52px;height:52px')&&
  main.includes('button.pill{height:46px'),'targets >=44px in smallest layout');
ok(b3css.includes('orientation:portrait')&&b3css.includes('flex-wrap:wrap')&&
  b3css.includes('object-fit:contain'),'portrait wraps, canvas undistorted');
ok(b3.includes('run.hackP+=dt/E.RULES.hackTime')&&b3.includes('inEnter()&&!term')&&
  b3.includes("artBg('board')")&&b3.includes('b3-grid'),'hold-HACK and switchboard preserved');
ok(b3.includes('u.codeBar.style.width=run.codeCharge')&&
  eng.includes('codeStart:25')&&eng.includes('codeDrain:25')&&b3.includes('E.updateCode'),
  'CODE bar is the Board 1 charge (v67)');
ok(!b3.includes('/* Trace bar */')&&b3.includes('paintRunUi();'),'canvas HUD gone');
['world:3900,doorX:2350,phoneX:3780','E.updateAgent','E.hideAt','XtrixRunner','E.updateTrace',
 'xtrix-board3-lines','time:75,need:6','completeBoard(3)','speed:42+Math.random()*26'].forEach(t=>
  ok(b3.includes(t),'Board3 hotel kept, rules Board 1: '+t));
const _v=sw.match(/jack-in-(v\d+)/)[1];
ok(idx.includes('js/npc-sprites.js?v='+_v.slice(1))&&sw.includes("'js/npc-sprites.js'")&&
  idx.includes('VERSION '+_v)&&idx.includes('js/board2.js?v='+_v.slice(1)),
  'version consistent with SW + precached');
console.log(`npc-ui ${n-f}/${n} art=${bytes}B`);process.exit(f?1:0);
