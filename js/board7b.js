/* XTRIX Board 7B — PG (v423 fix of v422, Luna build of Cliff's 92c6971
   package + D.L. clarifications 27 Dec 2026; D.L. picked the
   TAB shape: "Build both: PG fix + Board 7B as a tab").

   Board 7 frees people. Board 7B assigns every Freed person a
   job to keep PG running and safe. One large screen sees all
   of PG (Cliff's chosen warm city image, 8bc8d10 — UI chrome
   may be green, the CITY is warm real-world: amber, steel,
   concrete, water; PG is not inside Xtrix).

   Five crews — Power, Ship, Security, Builders, Medics.
   NO Guides job (doc rule). Tap a station -> panel crew count
   -> + ASSIGN / - REMOVE from the unassigned Freed pool;
   AUTO-ASSIGN balances all five. Counters: FREED / ASSIGNED /
   UNASSIGNED / LOST. Workers level up over time at the same
   job (Lv = 900s at the job, cap Lv5, +10% effect per level).

   Numbers (conservative readings of the doc's open numbers,
   stated for Cliff in BRUNO_GROQ_NOTES):
   - DATA output, credited live into Board 7's DATA (the crews
     work for PG, Board 7 spends it): per worker per second —
     Power 0.010, Ship 0.006, Builders 0.005, Security 0.002,
     Medics 0.002, each x (1 + 0.1 x crew level). At 53 freed
     fully crewed that is roughly +0.3 DATA/s — a helper, not
     a replacement for Board 7 play.
   - Power Crew also shows a PG crew bonus in 7B only:
     +0.1% PG per Power worker, cap +10% (Board 7's pgEnergy
     itself is NOT touched — it stays the pure v422 curve).
   - Station capacity: 10 + floor(PG energy) per station
     ("capacity grows with PG Energy" — doc).
   - Medics soften the LOST drag SHOWN in 7B: -2% of the drag
     per Medic, cap -50%. Board 7's own lostPenalty (v422:
     -0.1%/lost, cap -10%) is unchanged.
   - VIRUS (7B's own attack, per doc — warning first, infects
     only during the attack, no move-safe-broadcast): first
     warning after 180s with the tab open, then every
     300-420s. Warning lasts 10s + 2s per Security worker
     (cap 30s). Attack: virus HP = 30 + 0.5 x FREED; Security
     drains 0.3 HP/s per worker (x level); the player's
     ELIMINATE tap hits for 6 HP. While the attack lasts, crew
     DATA output is halved. HP 0 = eliminated, output restored.
     The virus clock runs ONLY while the 7B tab is open — away,
     no attack starts and a warning waits (doc).
   - AWAY: assigned crews keep working at HALF rate, max 8h,
     credited on return; unassigned do nothing away.

   Cliff's build guardrails honoured: 7B lives in its OWN
   file, the only hook into Board 7 is a tab button this file
   injects into Board 7's root (plus reading Board 7's live
   state through its public _state() and crediting its DATA);
   js/board7.js is not rewritten for 7B, backend untouched,
   and 7B state is LOCAL ONLY (localStorage xtrix-board7b-v1)
   — it is NOT in the v421 cloud save; cloud carry waits on
   schema confirmation (stated to Cliff in the notes).
   Board 7B is TEST-only, like Board 7. */
(function(g){
'use strict';
var SAVE_KEY='xtrix-board7b-v1';
var CITY_B64='assets/reference/board7b-pg-city-20261227.jpg.b64';
var SPRITES_B64='assets/reference/board7b-pg-sprites-20261227.jpg.b64';
/* City crop inside Cliff's chosen image: the warm city itself,
   without the concept's baked top bar / right panel / bottom
   bar (our live UI replaces those). Source px of 1672x941. */
var CITY_CROP={x:0,y:86,w:1392,h:762};
var CREWS=[
 {id:'power',name:'Power Crew',short:'POWER',icon:'⚡',
  rate:0.010,fx:'Solar, batteries, grid. +0.010 DATA/s each into Board 7, and +0.1% PG crew bonus each (max +10%) shown here.',
  at:[0.165,0.163],tag:[0.165,0.163],
  crops:[[13,14,90,183],[103,15,175,182],[460,24,584,195],[604,18,684,180],[693,19,772,183]]},
 {id:'ship',name:'Ship Crew',short:'SHIP',icon:'📡',
  rate:0.006,fx:'Switchboard and phone lines for PG. +0.006 DATA/s each into Board 7 — lines kept running, fewer stalls.',
  at:[0.718,0.196],tag:[0.718,0.196],
  crops:[[785,24,868,183],[888,23,976,180],[1032,25,1115,180],[884,23,976,179]]},
 {id:'security',name:'Security',short:'SECURITY',icon:'🛡',
  rate:0.002,fx:'Virus and robot defense. Longer virus warning (+2s each, max +20s), and they drain the virus while it attacks (0.3 HP/s each). +0.002 DATA/s each.',
  at:[0.862,0.268],tag:[0.862,0.268],
  crops:[[1134,22,1216,180],[1222,25,1308,181],[1315,39,1437,183],[1440,24,1515,181],[1435,206,1506,360]]},
 {id:'builders',name:'Builders',short:'BUILDERS',icon:'⛏',
  rate:0.005,fx:'They build PG — and Modal worlds. +0.005 DATA/s each into Board 7 (helper DATA).',
  at:[0.216,0.451],tag:[0.216,0.451],
  crops:[[9,199,82,359],[94,199,193,358],[204,196,410,359],[416,194,524,359],[508,212,705,360],[708,217,772,360]]},
 {id:'medics',name:'Medics',short:'MEDICS',icon:'✚',
  rate:0.002,fx:'Recover the lost and injured. Each Medic softens the LOST drag shown here by 2% (max -50%). +0.002 DATA/s each.',
  at:[0.726,0.675],tag:[0.726,0.675],
  crops:[[785,216,999,360],[1004,206,1064,360],[1082,206,1162,361],[1200,206,1274,362],[1310,209,1396,364]]}];
var LIFE_CROPS=[[15,375,72,541],[89,376,147,540],[169,376,234,540],
 [253,379,306,541],[338,382,400,541],[420,378,492,540],[517,384,576,540],
 [595,385,662,542],[678,389,749,541],[779,389,833,540],[858,417,934,539],
 [945,385,1081,541],[1106,378,1172,540],[1186,387,1242,540],
 [1269,390,1341,541],[1346,386,1446,540],[1457,390,1528,539]];
/* Props + effects from the same sheet (rows 4-6), placed in
   the city so the whole sheet is used, not one walker. */
var PROPS=[
 {crop:[8,567,287,711],at:[0.075,0.30],h:1.5},      /* solar array */
 {crop:[290,570,440,703],at:[0.255,0.30],h:1.25},   /* battery cabinets */
 {crop:[863,566,956,704],at:[0.345,0.30],h:1.2},    /* valve wheel */
 {crop:[494,731,696,851],at:[0.655,0.34],h:1.05},   /* switchboard desk */
 {crop:[1126,552,1211,756],at:[0.935,0.42],h:1.9},  /* watch tower */
 {crop:[907,722,1103,862],at:[0.815,0.47],h:1.25},  /* security gate */
 {crop:[1218,556,1386,755],at:[0.565,0.78],h:1.8},  /* crane */
 {crop:[1314,600,1529,752],at:[0.875,0.82],h:1.35}, /* dock boat */
 {crop:[960,604,1120,703],at:[0.435,0.80],h:0.95},  /* forklift */
 {crop:[7,750,143,854],at:[0.625,0.80],h:0.8},      /* stretcher */
 {crop:[241,717,404,855],at:[0.79,0.80],h:1.1},     /* medical monitors */
 {crop:[416,724,478,848],at:[0.845,0.80],h:1.05},   /* supply shelves */
 {crop:[1105,768,1529,874],at:[0.30,0.90],h:0.85}]; /* bridge */
var FX={
 battery:[119,884,225,912],sparks:[390,884,529,925],
 shield:[654,869,727,950],heal:[777,882,837,942],
 water:[926,898,1109,1009],lamp:[1207,904,1302,998],
 virus:[1322,894,1404,984],portal:[1428,892,1520,997]};
var LEVEL_S=900,LEVEL_CAP=5,AWAY_CAP_S=8*3600;
var VIRUS_FIRST_S=180,VIRUS_GAP_MIN=300,VIRUS_TAP_HP=6;

function fresh(){return{crews:{power:0,ship:0,security:0,builders:0,medics:0},
  xp:{power:0,ship:0,security:0,builders:0,medics:0},
  virus:{stage:0,left:0,next:VIRUS_FIRST_S,hp:0,hpMax:0},
  frac:0,bank:0,totalCredited:0,lastSeen:Date.now(),seenHelp:false};}
function clampN(v,lo,hi){v=+v;if(!isFinite(v))v=lo;return Math.max(lo,Math.min(hi,v));}
function sanitize(raw){var s=fresh();if(!raw||typeof raw!=='object')return s;
  CREWS.forEach(function(c){s.crews[c.id]=Math.round(clampN(raw.crews&&raw.crews[c.id],0,100000));
    s.xp[c.id]=clampN(raw.xp&&raw.xp[c.id],0,1e12);});
  if(raw.virus&&typeof raw.virus==='object'){var v=raw.virus;
    s.virus.stage=[0,1,2].indexOf(v.stage)>=0?v.stage:0;
    s.virus.left=clampN(v.left,0,3600);s.virus.next=clampN(v.next,1,86400);
    s.virus.hp=clampN(v.hp,0,1e9);s.virus.hpMax=clampN(v.hpMax,0,1e9);}
  s.frac=clampN(raw.frac,0,1);s.bank=clampN(raw.bank,0,1e15);
  s.totalCredited=clampN(raw.totalCredited,0,1e15);
  s.lastSeen=isFinite(raw.lastSeen)?raw.lastSeen:Date.now();
  s.seenHelp=!!raw.seenHelp;return s;}
function crewLevel(s,id){return Math.min(LEVEL_CAP,Math.floor((s.xp[id]||0)/LEVEL_S));}
function levelMult(s,id){return 1+0.1*crewLevel(s,id);}
function assigned(s){var n=0;CREWS.forEach(function(c){n+=s.crews[c.id]||0;});return n;}
function unassigned(s,freed){return Math.max(0,(freed||0)-assigned(s));}
function capacity(pg){return 10+Math.floor(Math.max(0,Math.min(100,pg||0)));}
function pgLocal(freed,lost){var b=Math.min(100,Math.round(1000*
  Math.pow(Math.max(0,freed||0)/10000,0.35))/10);
  var p=Math.min(10,Math.round(Math.max(0,lost||0)*0.1*10)/10);
  return Math.max(0,Math.round((b-p)*10)/10);}
function powerBonus(s){return Math.min(10,Math.round((s.crews.power||0)*0.1*10)/10);}
function medicSoft(s){return Math.min(0.5,(s.crews.medics||0)*0.02);}
function lostDrag(freed,lost,s){var p=Math.min(10,Math.round(Math.max(0,lost||0)*0.1*10)/10);
  return Math.round(p*(1-medicSoft(s))*10)/10;}
function rate(s){var r=0;CREWS.forEach(function(c){
  r+=(s.crews[c.id]||0)*c.rate*levelMult(s,c.id);});
  if(s.virus&&s.virus.stage===2)r*=0.5;return r;}
function warnS(s){return Math.min(30,10+2*(s.crews.security||0));}
function virusHpMax(freed){return Math.round(30+0.5*Math.max(0,freed||0));}
function assign(s,id,freed,cap){if(unassigned(s,freed)<=0)return false;
  if((s.crews[id]||0)>=(cap||capacity(100)))return false;
  s.crews[id]++;return true;}
function unassign(s,id){if((s.crews[id]||0)<=0)return false;s.crews[id]--;return true;}
function autoAssign(s,freed,cap){cap=cap||capacity(100);
  var guard=1000000;
  while(unassigned(s,freed)>0&&guard-->0){
    var best=null;CREWS.forEach(function(c){
      if((s.crews[c.id]||0)<cap&&(best===null||s.crews[c.id]<s.crews[best]))best=c.id;});
    if(!best)break;s.crews[best]++;}
  return s.crews;}
/* One tick of the 7B sim (dt seconds, tab OPEN — the virus
   clock never runs while away). Returns DATA earned (float). */
function tickPure(s,dt,freed){if(!(dt>0))return 0;
  CREWS.forEach(function(c){if(s.crews[c.id]>0)s.xp[c.id]+=dt;});
  var earned=rate(s)*dt;
  var v=s.virus;
  if(v.stage===0){v.next-=dt;
    if(v.next<=0){v.stage=1;v.left=warnS(s);}}
  else if(v.stage===1){v.left-=dt;
    if(v.left<=0){v.stage=2;v.hpMax=virusHpMax(freed);v.hp=v.hpMax;}}
  else if(v.stage===2){var drain=(s.crews.security||0)*0.3*levelMult(s,'security')*dt;
    v.hp-=drain;if(v.hp<=0)virusEnd(s);}
  return earned;}
function virusTap(s){var v=s.virus;if(v.stage!==2)return false;
  v.hp-=VIRUS_TAP_HP;if(v.hp<=0)virusEnd(s);return true;}
function virusEnd(s){var v=s.virus;v.stage=0;v.hp=0;v.hpMax=0;
  v.next=VIRUS_GAP_MIN+Math.random()*120;}
/* COVER fit (v423, D.L. phone video): city fills the whole
   stage edge-to-edge — no black side bars. Top/bottom UI is
   overlay, so the stage is the full phone screen and every
   station stays inside the visible crop. */
function coverRect(w,h){var iw=CITY_CROP.w,ih=CITY_CROP.h;
  var sc=Math.max(w/iw,h/ih);
  return{x:(w-iw*sc)/2,y:(h-ih*sc)*0.15,w:iw*sc,h:ih*sc};}
function spriteCensus(){var n=LIFE_CROPS.length+PROPS.length+
  Object.keys(FX).length;CREWS.forEach(function(c){n+=c.crops.length;});
  return n;}
function awayGain(s,now,freed){var el=Math.min(AWAY_CAP_S,
  Math.max(0,((now||Date.now())-(s.lastSeen||Date.now()))/1000));
  return{seconds:el,earned:rate(s)*el*0.5};}

var Pure={fresh:fresh,sanitize:sanitize,CREWS:CREWS,assigned:assigned,
  unassigned:unassigned,capacity:capacity,pgLocal:pgLocal,crewLevel:crewLevel,
  levelMult:levelMult,powerBonus:powerBonus,medicSoft:medicSoft,lostDrag:lostDrag,
  rate:rate,warnS:warnS,virusHpMax:virusHpMax,assign:assign,unassign:unassign,
  autoAssign:autoAssign,tickPure:tickPure,virusTap:virusTap,virusEnd:virusEnd,
  awayGain:awayGain,coverRect:coverRect,CITY_CROP:CITY_CROP,
  PROPS:PROPS,FX:FX,LIFE_CROPS:LIFE_CROPS,spriteCensus:spriteCensus,SAVE_KEY:SAVE_KEY,VIRUS_TAP_HP:VIRUS_TAP_HP,LEVEL_S:LEVEL_S};
if(typeof module!=='undefined'&&module.exports){module.exports=Pure;return;}

/* ---------------- UI (browser only) ---------------- */
var state=null,rootEl=null,canvas=null,ctx=null,raf=0,lastT=0,sel='power',
  cityImg=null,sheetCv=null,panelOpen=false,uiT=0,saveT=0,awayNote=null,
  tabBtn=null,tabTimer=0;
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;
  if(text!=null)e.textContent=text;return e;}
function fmt(n){n=Math.floor(n||0);return n.toLocaleString('en-US');}
function b7State(){try{return g.XtrixBoard7&&g.XtrixBoard7._state?
  g.XtrixBoard7._state():null;}catch(e){return null;}}
function totals(){var b=b7State();
  if(b)return{freed:b.totalFreed||0,lost:b.totalLost||0,data:b.data||0};
  try{var raw=JSON.parse(g.localStorage.getItem('xtrix-board7-test-v1')||'null');
    if(raw)return{freed:raw.totalFreed||0,lost:raw.totalLost||0,data:raw.data||0};
  }catch(e){}
  return{freed:0,lost:0,data:0};}
function pgNow(t){var b=b7State();
  if(b&&g.XtrixBoard7&&g.XtrixBoard7._pure)return g.XtrixBoard7._pure.pgEnergy(b);
  return pgLocal(t.freed,t.lost);}
function load(){try{return sanitize(JSON.parse(g.localStorage.getItem(SAVE_KEY)||'null'));}
  catch(e){return fresh();}}
function save(){if(!state)return;state.lastSeen=Date.now();
  try{g.localStorage.setItem(SAVE_KEY,JSON.stringify(state));}catch(e){}}
function credit(amount){if(!(amount>0))return;
  state.frac+=amount;var whole=Math.floor(state.frac);
  if(whole<=0)return;state.frac-=whole;state.totalCredited+=whole;
  var b=b7State();
  if(b){b.data+=whole;b.totalData=(b.totalData||0)+whole;}
  else state.bank+=whole;}
function flushBank(){if(state.bank>0){var b=b7State();
  if(b){b.data+=state.bank;b.totalData=(b.totalData||0)+state.bank;state.bank=0;}}}
function loadAsset(b64Path,done){fetch(b64Path).then(function(r){return r.text();})
  .then(function(t){var bin=atob(t.replace(/\s+/g,''));
    var arr=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
    var url=URL.createObjectURL(new Blob([arr],{type:'image/jpeg'}));
    var im=new Image();im.onload=function(){done(im);};im.src=url;})
  .catch(function(){done(null);});}
function keySheet(im){if(!im)return null;
  var cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;
  var c2=cv.getContext('2d');c2.drawImage(im,0,0);
  try{var id=c2.getImageData(0,0,cv.width,cv.height),d=id.data;
    for(var i=0;i<d.length;i+=4){var r=d[i],gg=d[i+1],b=d[i+2];
      /* magenta-ness: how far the pink sits above the green */
      var m=Math.min(r,b)-gg;
      if(m>55&&(r>140||b>140)){d[i+3]=0;}
      else if(m>18){/* feather the edge + despill the pink fringe */
        d[i+3]=Math.round(d[i+3]*(55-m)/37);
        var ex=m*0.7;d[i]=Math.max(gg,r-ex);d[i+2]=Math.max(gg,b-ex);}}
    c2.putImageData(id,0,0);}catch(e){}
  return cv;}
function build(){
  rootEl=el('div','b7b-root');rootEl.id='board7bRoot';
  rootEl.setAttribute('role','dialog');rootEl.setAttribute('aria-label','Board 7B — PG');
  var style=el('style');style.textContent=
   '.b7b-root{position:fixed;inset:0;z-index:9750;background:#0a0805;color:#ffe9c4;'+
   'font-family:"Share Tech Mono",monospace;display:none}'+
   '.b7b-root.open{display:block}'+
   '.b7b-top{position:absolute;top:0;left:0;right:0;z-index:7;display:flex;gap:5px;align-items:center;padding:5px;background:linear-gradient(rgba(6,20,12,.95),rgba(6,20,12,.72));overflow-x:auto;scrollbar-width:none}'+
   '.b7b-chip{border:1px solid rgba(70,255,122,.45);border-radius:8px;padding:4px 8px;'+
   'font-size:12px;color:#d6ffe0;display:flex;align-items:center;gap:5px}'+
   '.b7b-chip b{color:#46ff7a}.b7b-chip.warn{border-color:#ffb340;color:#ffe1ae}'+
   '.b7b-chip.bad{border-color:#ff5f6d;color:#ffc4c9}'+
   '.b7b-tabbtn{margin-left:auto;background:rgba(6,32,22,.92);color:#d6ffe0;'+
   'border:1px solid rgba(70,255,122,.5);border-radius:8px;font-family:inherit;'+
   'padding:6px 10px;cursor:pointer;font-size:12px}'+
   '.b7b-stage{position:absolute;inset:0;overflow:hidden;background:#171310}'+
   '.b7b-canvas{position:absolute;inset:0;width:100%;height:100%}'+
   '.b7b-marker{position:absolute;transform:translate(-50%,4px);background:rgba(2,14,10,.88);'+
   'color:#d6ffe0;border:1.5px solid rgba(70,255,122,.7);border-radius:8px;font-family:inherit;'+
   'font-size:13px;padding:7px 10px;cursor:pointer;white-space:nowrap;z-index:3;min-height:40px}'+
   '.b7b-marker.sel{border-color:#37e0ff;color:#bffcff;background:rgba(10,50,60,.92)}'+
   '.b7b-marker small{display:block;color:#9fe8b1;font-size:10.5px;text-align:center}'+
   '.b7b-panel{position:absolute;top:44px;right:0;bottom:58px;width:min(310px,46vw);z-index:5;'+
   'background:rgba(2,14,10,.96);border-left:1px solid rgba(70,255,122,.55);'+
   'padding:12px;overflow-y:auto;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;'+
   'transform:translateX(105%);transition:transform .28s ease}'+
   '.b7b-panel.open{transform:translateX(0)}'+
   '@media (prefers-reduced-motion:reduce){.b7b-panel{transition:none}}'+
   '.b7b-h{color:#46ff7a;letter-spacing:.1em;font-size:13px}'+
   '.b7b-log{font-size:12.5px;line-height:1.45;color:#c8f5d2}'+
   '.b7b-btn{background:rgba(6,32,22,.92);color:#d6ffe0;border:1px solid rgba(70,255,122,.5);'+
   'border-radius:8px;font-family:inherit;padding:11px 10px;cursor:pointer;font-size:13px;'+
   'line-height:1.4;text-align:center}'+
   '.b7b-btn:disabled{opacity:.38;cursor:default}'+
   '.b7b-btn.big{font-size:15px;font-weight:bold}'+
   '.b7b-btn.auto{border-color:#37e0ff;color:#bffcff}'+
   '.b7b-row{display:flex;gap:6px}.b7b-row .b7b-btn{flex:1}'+
   '.b7b-bar{position:absolute;left:0;right:0;bottom:0;z-index:7;display:flex;gap:5px;padding:5px;background:linear-gradient(rgba(6,20,12,.72),rgba(6,20,12,.97))}'+
   '.b7b-bar .b7b-btn{flex:1;padding:9px 2px;font-size:12px;min-height:44px;white-space:nowrap}'+
   '.b7b-bar .b7b-btn.sel{border-color:#37e0ff;color:#bffcff}'+
   '.b7b-virus{border:1.5px solid #ff5f6d;border-radius:8px;padding:8px;color:#ffc4c9;'+
   'font-size:12.5px;line-height:1.45;display:none}'+
   '.b7b-virus.on{display:block}'+
   '.b7b-meter{height:10px;border:1px solid rgba(255,95,109,.7);border-radius:5px;overflow:hidden}'+
   '.b7b-meter>div{height:100%;background:#ff5f6d}'+
   /* the tab this file injects into Board 7's root */
   '.b7b-tab{position:absolute;left:0;top:44%;z-index:6;background:rgba(2,14,10,.92);'+
   'color:#46ff7a;border:1.5px solid rgba(70,255,122,.7);border-left:none;'+
   'border-radius:0 10px 10px 0;font-family:"Share Tech Mono",monospace;font-size:12.5px;'+
   'letter-spacing:.08em;padding:12px 8px;cursor:pointer;writing-mode:vertical-rl}';
  rootEl.appendChild(style);
  var top=el('div','b7b-top');top.id='b7bTop';rootEl.appendChild(top);
  var stage=el('div','b7b-stage');stage.id='b7bStage';
  canvas=el('canvas','b7b-canvas');canvas.id='b7bCanvas';stage.appendChild(canvas);
  ctx=canvas.getContext('2d');
  CREWS.forEach(function(c){var m=el('button','b7b-marker');
    m.id='b7bMark-'+c.id;m.setAttribute('data-tip','');
    m.onclick=function(){sel=c.id;panelOpen=true;syncUi(true);};
    stage.appendChild(m);});
  var panel=el('div','b7b-panel');panel.id='b7bPanel';stage.appendChild(panel);
  rootEl.appendChild(stage);
  var bar=el('div','b7b-bar');bar.id='b7bBar';
  CREWS.forEach(function(c){var b=el('button','b7b-btn');
    b.id='b7bBar-'+c.id;b.onclick=function(){sel=c.id;panelOpen=true;syncUi(true);};
    bar.appendChild(b);});
  var ba=el('button','b7b-btn auto','AUTO-ASSIGN');ba.id='b7bBarAuto';
  ba.onclick=function(){var t=totals();autoAssign(state,t.freed,capacity(pgNow(t)));
    save();syncUi(true);};
  bar.appendChild(ba);
  var bt=el('button','b7b-btn','ⓘ TERMS');bt.id='b7bBarTerms';
  bt.onclick=function(){panelOpen=true;syncUi(true);};
  bar.appendChild(bt);
  var bp=el('button','b7b-btn','PANEL');bp.id='b7bBarPanel';
  bp.onclick=function(){panelOpen=!panelOpen;syncUi(true);};
  bar.appendChild(bp);
  var bb=el('button','b7b-btn','◂ MONITORS');bb.id='b7bBarBack';
  bb.onclick=function(){close();};
  bar.appendChild(bb);
  rootEl.appendChild(bar);
  document.body.appendChild(rootEl);
  loadAsset(CITY_B64,function(im){cityImg=im;});
  loadAsset(SPRITES_B64,function(im){sheetCv=keySheet(im);});}
function syncTop(){var top=document.getElementById('b7bTop');if(!top)return;
  var t=totals(),pg=pgNow(t),as=assigned(state),un=unassigned(state,t.freed);
  top.innerHTML='';
  function chip(txt,cls){var c=el('div','b7b-chip'+(cls?' '+cls:''));c.innerHTML=txt;top.appendChild(c);}
  chip('FREED <b>'+fmt(t.freed)+'</b>');
  chip('ASSIGNED <b>'+fmt(as)+'</b>');
  chip('UNASSIGNED <b>'+fmt(un)+'</b>',un>0?'warn':'');
  chip('LOST <b>'+fmt(t.lost)+'</b>',t.lost>0?'bad':'');
  chip('PG ENERGY <b>'+pg.toFixed(1)+'%</b>'+(powerBonus(state)>0?' (+'+powerBonus(state).toFixed(1)+' crew)':''));
  chip('CREWS EARN <b>+'+rate(state).toFixed(2)+' DATA/s</b>');
  var back=el('button','b7b-tabbtn','◂ BOARD 7 — MONITORS');
  back.onclick=function(){close();};
  top.appendChild(back);}
function syncPanel(){var p=document.getElementById('b7bPanel');if(!p)return;
  var t=totals(),pg=pgNow(t),cap=capacity(pg);
  var c=CREWS.filter(function(x){return x.id===sel;})[0]||CREWS[0];
  p.innerHTML='';
  p.appendChild(el('div','b7b-h','PG COMMAND'));
  p.appendChild(el('div','b7b-log','Assign Freed people to jobs. Crews keep PG running and safe — and earn DATA for Board 7 while they work.'));
  if(awayNote){p.appendChild(el('div','b7b-log',awayNote));}
  var v=el('div','b7b-virus'+(state.virus.stage>0?' on':''));
  if(state.virus.stage===1){v.innerHTML='⚠ VIRUS INCOMING — attack in <b>'+
    Math.ceil(state.virus.left)+'s</b>. Security is watching. When it lands, crew DATA runs at HALF until you eliminate it.';
    p.appendChild(v);}
  else if(state.virus.stage===2){v.innerHTML='🦠 VIRUS IN YOUR SYSTEMS — crew DATA at HALF. Security drains it; tap ELIMINATE to hit it ('+VIRUS_TAP_HP+' HP).';
    var m=el('div','b7b-meter');var f=el('div');
    f.style.width=Math.max(0,100*state.virus.hp/Math.max(1,state.virus.hpMax))+'%';
    m.appendChild(f);v.appendChild(m);
    v.appendChild(el('div','b7b-log','Virus HP '+Math.ceil(state.virus.hp)+' / '+Math.round(state.virus.hpMax)));
    var eb=el('button','b7b-btn big','ELIMINATE — TAP');eb.style.marginTop='6px';eb.style.width='100%';
    eb.onclick=function(){virusTap(state);save();syncUi(true);};
    v.appendChild(eb);p.appendChild(v);}
  p.appendChild(el('div','b7b-h',c.icon+' '+c.name.toUpperCase()));
  p.appendChild(el('div','b7b-log','Crew: '+fmt(state.crews[c.id])+' / '+cap+' at this station · Lv '+crewLevel(state,c.id)+' (workers level up at the same job)'));
  p.appendChild(el('div','b7b-log',c.fx));
  var row=el('div','b7b-row');
  var minus=el('button','b7b-btn big','− REMOVE');minus.disabled=state.crews[c.id]<=0;
  minus.onclick=function(){if(unassign(state,c.id)){save();syncUi(true);}};
  var plus=el('button','b7b-btn big','+ ASSIGN');plus.disabled=unassigned(state,t.freed)<=0||state.crews[c.id]>=cap;
  plus.onclick=function(){if(assign(state,c.id,t.freed,cap)){save();syncUi(true);}};
  row.appendChild(minus);row.appendChild(plus);p.appendChild(row);
  p.appendChild(el('div','b7b-log','Unassigned Freed: '+fmt(unassigned(state,t.freed))+' — unassigned Freed give no bonus. Every Freed needs a job.'));
  var ab=el('button','b7b-btn auto big','AUTO-ASSIGN — BALANCE ALL FIVE');
  ab.onclick=function(){autoAssign(state,t.freed,cap);save();syncUi(true);};
  p.appendChild(ab);
  p.appendChild(el('div','b7b-h','ALL STATIONS'));
  CREWS.forEach(function(x){var b=el('button','b7b-btn',
    x.icon+' '+x.name+' — '+fmt(state.crews[x.id])+' · Lv '+crewLevel(state,x.id));
    b.onclick=function(){sel=x.id;syncUi(true);};p.appendChild(b);});
  p.appendChild(el('div','b7b-h','PG — PLAIN WORDS'));
  p.appendChild(el('div','b7b-log','FREED = people out. ASSIGNED = Freed with a job. LOST = people not freed. STATION = a work place in PG. PG ENERGY = our power. VIRUS = a System attack on our systems.'));
  p.appendChild(el('div','b7b-log','LOST drag on PG: −'+lostDrag(t.freed,t.lost,state).toFixed(1)+'%'+
    (medicSoft(state)>0?' (Medics soften it — full drag would be −'+Math.min(10,Math.round(t.lost*0.1*10)/10).toFixed(1)+'%)':'')));
  p.appendChild(el('div','b7b-log','Crews have earned '+fmt(state.totalCredited)+' DATA for Board 7 so far. Board 7B is TEST only — its crew counts are kept on this device.'));
  p.className='b7b-panel'+(panelOpen?' open':'');}
function syncUi(force){syncTop();syncPanel();
  var t=totals();
  CREWS.forEach(function(c){var m=document.getElementById('b7bMark-'+c.id);
    if(m){m.className='b7b-marker'+(sel===c.id?' sel':'');
      m.innerHTML=c.icon+' '+c.short+'<small>'+fmt(state.crews[c.id])+' crew</small>';}
    var b=document.getElementById('b7bBar-'+c.id);
    if(b){b.className='b7b-btn'+(sel===c.id?' sel':'');
      b.textContent=c.icon+' '+c.short+' '+fmt(state.crews[c.id]);}});
  var stage=document.getElementById('b7bStage');
  if(stage&&canvas){var r=stage.getBoundingClientRect();
    if(r.width>0&&(canvas.width!==Math.round(r.width)||canvas.height!==Math.round(r.height))){
      canvas.width=Math.round(r.width);canvas.height=Math.round(r.height);}}
  positionMarkers();}
function positionMarkers(){var stage=document.getElementById('b7bStage');
  if(!stage)return;var r=stage.getBoundingClientRect();if(r.width<=0)return;
  var cov=coverRect(r.width,r.height);
  CREWS.forEach(function(c){var m=document.getElementById('b7bMark-'+c.id);
    if(!m)return;m.style.left=(cov.x+c.tag[0]*cov.w)+'px';
    m.style.top=(cov.y+c.tag[1]*cov.h)+'px';});}
var reduced=false;
try{reduced=g.matchMedia&&g.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
function drawFig(crop,x,y,h,flip,bob){if(!sheetCv)return;
  var w=h*(crop[2]-crop[0])/(crop[3]-crop[1]);
  ctx.save();ctx.translate(x,y+(bob||0));
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();
  ctx.ellipse(0,0,w*0.42,3,0,0,7);ctx.fill();
  if(flip)ctx.scale(-1,1);
  ctx.drawImage(sheetCv,crop[0],crop[1],crop[2]-crop[0],crop[3]-crop[1],-w/2,-h,w,h);
  ctx.restore();}
function frame(ts){if(!rootEl)return;
  var dt=Math.min(0.1,lastT?((ts-lastT)/1000):0.016);lastT=ts;
  var t=totals();
  var earned=tickPure(state,dt,t.freed);
  if(earned>0)credit(earned);
  flushBank();
  var stage=document.getElementById('b7bStage');
  if(stage&&ctx){var r=stage.getBoundingClientRect();
    if(r.width>0){if(canvas.width!==Math.round(r.width)||canvas.height!==Math.round(r.height)){
      canvas.width=Math.round(r.width);canvas.height=Math.round(r.height);positionMarkers();}
    var W=canvas.width,H=canvas.height,cov=coverRect(W,H);
    ctx.fillStyle='#171310';ctx.fillRect(0,0,W,H);
    if(cityImg)ctx.drawImage(cityImg,CITY_CROP.x,CITY_CROP.y,CITY_CROP.w,CITY_CROP.h,cov.x,cov.y,cov.w,cov.h);
    else{ctx.fillStyle='#241b12';ctx.fillRect(cov.x,cov.y,cov.w,cov.h);}
    var fh=Math.max(38,Math.min(72,H*0.13)),now=ts/1000;
    PROPS.forEach(function(pr){drawFig(pr.crop,cov.x+pr.at[0]*cov.w,
      cov.y+pr.at[1]*cov.h,fh*pr.h,false,0);});
    var pulse=reduced?1:(0.82+0.18*Math.sin(now*3));
    drawFig(FX.battery,cov.x+0.165*cov.w,cov.y+0.335*cov.h,fh*0.42*pulse,false,0);
    drawFig(FX.shield,cov.x+0.862*cov.w,cov.y+0.42*cov.h,fh*0.62*pulse,false,0);
    drawFig(FX.heal,cov.x+0.726*cov.w,cov.y+0.80*cov.h,fh*0.5*pulse,false,0);
    drawFig(FX.lamp,cov.x+0.52*cov.w,cov.y+0.62*cov.h,fh*0.7,false,0);
    drawFig(FX.water,cov.x+0.97*cov.w,cov.y+0.99*cov.h,fh*0.8,false,0);
    if(!reduced&&Math.sin(now*7)>0.55)drawFig(FX.sparks,
      cov.x+0.216*cov.w,cov.y+0.52*cov.h,fh*0.45,false,0);
    if(state.virus.stage>0)drawFig(FX.virus,cov.x+0.5*cov.w,
      cov.y+0.30*cov.h,fh*0.95*pulse,false,0);
    /* city life: walkers on the dock path, feet on the ground line */
    for(var li=0;li<8;li++){var ph=((now*(reduced?0:0.008+li*0.0016))+(li*0.23))%1.2-0.1;
      var lx=cov.x+(0.04+((ph+0.1)%1.1)/1.1*0.92)*cov.w,ly=cov.y+(li%2?0.795:0.75)*cov.h;
      drawFig(LIFE_CROPS[(li*2+Math.floor(now/6))%LIFE_CROPS.length],lx,ly,fh*0.92,li%2===1,Math.sin(now*6+li)*1.2);}
    /* crews at their stations: up to 6 figures shown, real count on the marker */
    CREWS.forEach(function(c,ci){var n=Math.min(6,state.crews[c.id]||0);
      var gx=cov.x+c.at[0]*cov.w,gy=cov.y+c.at[1]*cov.h;
      for(var k=0;k<n;k++){var row=k>2?1:0,kk=row?k-3:k,nn=row?Math.min(3,n-3):Math.min(3,n);
        var ox=(kk-(nn-1)/2)*(fh*0.95);
        var bob=reduced?0:Math.sin(now*3.2+k*1.7+ci*2.1)*1.6;
        drawFig(c.crops[(k+Math.floor(now/4))%c.crops.length],gx+ox,gy-row*fh*0.22,
          fh*(row?0.86:1),k%2===1,bob);}});
    if(state.virus.stage===2){ctx.fillStyle='rgba(255,40,60,.10)';
      ctx.fillRect(0,0,W,H);}
    }}
  uiT+=dt;if(uiT>0.25){uiT=0;syncUi();}
  saveT+=dt;if(saveT>5){saveT=0;save();}
  raf=requestAnimationFrame(frame);}
function open(){if(!state)state=load();
  if(!rootEl)build();
  var aw=awayGain(state,Date.now(),totals().freed);
  if(aw.seconds>=60&&aw.earned>=1){credit(aw.earned);
    awayNote='LUNA: while you were away your crews kept working at half rate ('+
      Math.round(aw.seconds/60)+' min counted) and earned +'+fmt(aw.earned)+' DATA. Unassigned Freed did nothing away.';}
  else awayNote=null;
  flushBank();
  var t0=totals();
  if(assigned(state)===0&&t0.freed>0)autoAssign(state,t0.freed,capacity(pgNow(t0)));
  rootEl.className='b7b-root open';sel=sel||'power';
  lastT=0;syncUi(true);save();
  raf=requestAnimationFrame(frame);return true;}
function close(){if(rootEl)rootEl.className='b7b-root';
  if(raf)cancelAnimationFrame(raf);raf=0;save();}
/* The TAB: injected into Board 7's root by this file (Cliff's
   guardrail — minimal hook, board7.js untouched for 7B). */
function injectTab(){var host=document.getElementById('board7Root');
  if(!host){return;}
  if(document.getElementById('b7bTab'))return;
  tabBtn=el('button','b7b-tab','PG · BOARD 7B ▸');
  tabBtn.id='b7bTab';tabBtn.title='Board 7B — PG: give every Freed person a job';
  tabBtn.onclick=function(){open();};
  var st=el('style');st.textContent='.b7b-tab{position:absolute;left:0;top:44%;z-index:6;'+
   'background:rgba(2,14,10,.92);color:#46ff7a;border:1.5px solid rgba(70,255,122,.7);'+
   'border-left:none;border-radius:0 10px 10px 0;font-family:"Share Tech Mono",monospace;'+
   'font-size:12.5px;letter-spacing:.08em;padding:12px 8px;cursor:pointer;writing-mode:vertical-rl}';
  host.appendChild(st);host.appendChild(tabBtn);}
if(typeof document!=='undefined'){
  tabTimer=setInterval(function(){injectTab();
    if(document.getElementById('b7bTab')&&!document.getElementById('board7Root')){
      var b=document.getElementById('b7bTab');if(b&&b.parentNode)b.parentNode.removeChild(b);}},600);}
g.XtrixBoard7B={open:open,close:close,_pure:Pure,_state:function(){return state;}};
})(typeof self!=='undefined'?self:this);
