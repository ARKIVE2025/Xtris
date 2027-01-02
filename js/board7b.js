/* XTRIX Board 7B — PG SANDBOX WORLD (v424, D.L. Dec 27: "board created
   where the NPCs can walk around it, like a sandbox world"; his video
   is the perfect reference — cutscene saved, not wired in). Built on v423.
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
   v436 (Luna, D.L. "now build"): rates x5 (Power 0.050, Ship
   0.030, Builders 0.025, Security 0.010, Medics 0.010) — the
   v434 playtest found 7B's payout was a rounding error next
   to Board 7's own income; at 53 crewed this is ~+1.6 DATA/s,
   visible on Board 7's balance. RANK math and the PG curve
   are NOT touched. Plus the BIG WORLD: 7 Zion districts
   (design in docs — Home Dock is Cliff's world untouched;
   Quarters 100 / Bays 300 / Engineering 750 / Yards 2,000 /
   Defense Works 4,000 / Governing Hall 7,500, spare cell
   fogged), NPCs at ~34px with up to ~110 on screen, citizens
   + the Governing, camera/minimap/CITY view. PG = Zion:
   districts are Zion functions, never Matrix board copies.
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
   Board 7B is TEST-only, like Board 7.

   v425 (Luna, D.L. "Improve UI of board 7b. Improve graphics"):
   PRESENTATION ONLY pass on Cliff's v424 sandbox — his path
   graph, crew rates, capacity, levels, virus spec, away math
   and assignment logic are untouched. Deeper drawn world
   (grounded contact shadows, wall-base shading, surface
   detail, painted station signs, living water/light), NPC
   polish (crew ring cues, dimmer civilians), station markers
   at 44px with live count badges, clearer counter hierarchy,
   a world-level virus banner that always fits the visible
   screen, and a one-time plain-words hint on first open. */
(function(g){
'use strict';
var SAVE_KEY='xtrix-board7b-v1';
var SPRITES_B64='assets/reference/board7b-pg-sprites-20261227.jpg.b64';
/* v427 D.L. target graphic: clean background plate built for NPC
   fit (no baked UI/people — live NPCs/UI draw over it). Plate
   floors map to world y 132/224/306 via BG_PLATE affine below. */
var BG_B64='assets/reference/board7b-pg-target-bg-20261227.jpg.b64';
var BG_PLATE={top:23.5,h:319,floors:[132,224,306]};
var CREWS=[
 {id:'power',name:'Power Crew',short:'POWER',icon:'⚡',trim:'#ffb340',fxShort:'Makes DATA and PG power.',
  rate:0.050,fx:'Solar, batteries, grid. +0.050 DATA/s each into Board 7, and +0.1% PG crew bonus each (max +10%) shown here.',
  at:[140,132],tag:[140,42],
  crops:[[13,14,90,183],[103,15,175,182],[460,24,584,195],[604,18,684,180],[693,19,772,183]]},
 {id:'ship',name:'Ship Crew',short:'SHIP',icon:'📡',trim:'#ff8c5a',fxShort:'Keeps the phone lines running.',
  rate:0.030,fx:'Switchboard and phone lines for PG. +0.030 DATA/s each into Board 7 — lines kept running, fewer stalls.',
  at:[422,132],tag:[422,42],
  crops:[[785,24,868,183],[888,23,976,180],[1032,25,1115,180],[884,23,976,179]]},
 {id:'security',name:'Security',short:'SECURITY',icon:'🛡',trim:'#cfd4d8',fxShort:'Fights the virus.',
  rate:0.010,fx:'Virus and robot defense. Longer virus warning (+2s each, max +20s), and they drain the virus while it attacks (0.3 HP/s each). +0.010 DATA/s each.',
  at:[712,132],tag:[712,42],
  crops:[[1134,22,1216,180],[1222,25,1308,181],[1315,39,1437,183],[1440,24,1515,181],[1435,206,1506,360]]},
 {id:'builders',name:'Builders',short:'BUILDERS',icon:'⛏',trim:'#c98d5f',fxShort:'Builds PG and Modal worlds.',
  rate:0.025,fx:'They build PG — and Modal worlds. +0.025 DATA/s each into Board 7.',
  at:[155,224],tag:[155,146],
  crops:[[9,199,82,359],[94,199,193,358],[204,196,410,359],[416,194,524,359],[508,212,705,360],[708,217,772,360]]},
 {id:'medics',name:'Medics',short:'MEDICS',icon:'✚',trim:'#ff7a6b',fxShort:'Softens the LOST drag.',
  rate:0.010,fx:'Recover the lost and injured. Each Medic softens the LOST drag shown here by 2% (max -50%). +0.010 DATA/s each.',
  at:[700,224],tag:[700,146],
  crops:[[785,216,999,360],[1004,206,1064,360],[1082,206,1162,361],[1200,206,1274,362],[1310,209,1396,364]]}];
var LIFE_CROPS=[[15,375,72,541],[89,376,147,540],[169,376,234,540],
 [253,379,306,541],[338,382,400,541],[420,378,492,540],[517,384,576,540],
 [595,385,662,542],[678,389,749,541],[779,389,833,540],[858,417,934,539],
 [945,385,1081,541],[1106,378,1172,540],[1186,387,1242,540],
 [1269,390,1341,541],[1346,386,1446,540],[1457,390,1528,539]];
/* Props + effects from the same sheet (rows 4-6), placed in
   the city so the whole sheet is used, not one walker. */
var PROPS=[
 {crop:[8,567,287,711],at:[70,132],h:1.5},      /* solar array */
 {crop:[290,570,440,703],at:[228,132],h:1.25},   /* battery cabinets */
 {crop:[863,566,956,704],at:[255,132],h:1.2},    /* valve wheel */
 {crop:[494,731,696,851],at:[500,132],h:1.05},   /* switchboard desk */
 {crop:[1126,552,1211,756],at:[795,132],h:1.9},  /* watch tower */
 {crop:[907,722,1103,862],at:[640,132],h:1.25},  /* security gate */
 {crop:[1218,556,1386,755],at:[330,306],h:1.8},  /* crane */
 {crop:[1314,600,1529,752],at:[760,306],h:1.35}, /* dock boat */
 {crop:[960,604,1120,703],at:[270,224],h:0.95},  /* forklift */
 {crop:[7,750,143,854],at:[625,224],h:0.8},      /* stretcher */
 {crop:[241,717,404,855],at:[770,224],h:1.1},     /* medical monitors */
 {crop:[416,724,478,848],at:[800,224],h:1.05},   /* supply shelves */
 {crop:[1105,768,1529,874],at:[422,306],h:0.85}]; /* bridge */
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
  gov:0,view:'home',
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
  s.seenHelp=!!raw.seenHelp;
  s.gov=Math.round(clampN(raw.gov,0,100000));
  s.view=(typeof raw.view==='string'&&DISTRICTS.some(function(d){return d.id===raw.view;}))?raw.view:'home';
  return s;}
function crewLevel(s,id){return Math.min(LEVEL_CAP,Math.floor((s.xp[id]||0)/LEVEL_S));}
function levelMult(s,id){return 1+0.1*crewLevel(s,id);}
/* v429 RANK (D.L.): military rank earned through Board 7B.
   Points = assigned Freed + 10 per crew level + freed/10.
   Goal matching the whole system: rank is PG command authority —
   it raises station capacity, delays the Board 6 Agent (Trace
   threshold), and is the long goal tying Board 7 freeing ->
   7B jobs -> Board 6 grid runs. See docs/XTRIX_RANK_SYSTEM.md. */
var RANKS=[
 {name:'Private',at:0},{name:'Corporal',at:25},{name:'Sergeant',at:60},
 {name:'Lieutenant',at:120},{name:'Captain',at:220},{name:'Major',at:380},
 {name:'Colonel',at:650},{name:'General',at:1100}];
function rankPoints(s,freed){var lv=0;
  CREWS.forEach(function(c){lv+=crewLevel(s,c.id);});
  return Math.floor(assigned(s)+lv*10+Math.max(0,freed||0)/10);}
function rankFor(s,freed){var pts=rankPoints(s,freed),cur=RANKS[0],next=null;
  for(var i=0;i<RANKS.length;i++){if(pts>=RANKS[i].at)cur=RANKS[i];
    else{next=RANKS[i];break;}}
  return{name:cur.name,points:pts,next:next?next.name:null,
    nextAt:next?next.at:null,level:RANKS.indexOf(cur),
    agentTrace:Math.min(90,75+RANKS.indexOf(cur)*2),
    capacityBonus:RANKS.indexOf(cur)*2};}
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
function autoAssign(s,freed,cap,capMap){cap=cap||capacity(100);
  var guard=1000000;
  while(citizens(s,freed)>0&&guard-->0){
    var best=null;CREWS.forEach(function(c){
      var cc=(capMap&&capMap[c.id]!=null)?capMap[c.id]:cap;
      if((s.crews[c.id]||0)<cc&&(best===null||s.crews[c.id]<s.crews[best]))best=c.id;});
    if(!best)break;s.crews[best]++;}
  return s.crews;}
/* v426 D.L.: "The freed number in board 7b freed has to match
   the number from board 7 frees." ONE source of truth: Board 7
   totalFreed (live state, else its save). 7B keeps NO freed
   counter of its own. reconcile() makes the crew counts obey
   that number: assigned can never exceed freed (or station
   capacity) — excess returns to the unassigned pool, so
   ASSIGNED + UNASSIGNED always equals Board 7 FREED. New
   frees land in UNASSIGNED until the player assigns them. */
function totalsFrom(b,raw){var src=b||raw||{};
  function n(v){v=Math.floor(+v||0);return isFinite(v)&&v>0?v:0;}
  return{freed:n(src.totalFreed),lost:n(src.totalLost),data:n(src.data)};}
function reconcile(s,freed,cap,capMap){freed=Math.max(0,Math.floor(freed||0));
  cap=cap||capacity(100);var changed=false;
  CREWS.forEach(function(c){var v=Math.max(0,Math.floor(s.crews[c.id]||0));
    var cc=(capMap&&capMap[c.id]!=null)?capMap[c.id]:cap;
    if(v>cc){v=cc;changed=true;}
    if(v!==(s.crews[c.id]||0))changed=true;s.crews[c.id]=v;});
  /* v436: the Governing also draws from the freed pool —
     assigned + governing can never exceed FREED. */
  var govMax=Math.max(0,freed-assigned(s));
  if((s.gov||0)>govMax){s.gov=govMax;changed=true;}
  var excess=assigned(s)-freed;
  while(excess>0){var best=null;
    CREWS.forEach(function(c){if(s.crews[c.id]>0&&
      (best===null||s.crews[c.id]>=s.crews[best]))best=c.id;});
    if(!best)break;var take=Math.min(excess,s.crews[best]);
    s.crews[best]-=take;excess-=take;changed=true;}
  return changed;}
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
/* ---- SANDBOX WORLD (v424) ------------------------------------
   PG is a place NPCs walk around in, not a picture. Logical
   world 844x390 (phone landscape), scaled to the full stage.
   Walkable ground = the path graph below: three levels
   (station level, yard/clinic level, dock) joined by stairs.
   Everything else — walls, water, equipment, edges — is
   blocked because no path goes there. Feet sit on the path
   line; scale is constant per level. */
var WORLD={w:844,h:390,topBar:36,bottomBar:44,
 levels:[{y:132,h:52},{y:224,h:54},{y:306,h:56}],
 nodes:{
  aL:[36,132],aPow:[140,132],aS1:[290,132],aShip:[422,132],aS2:[540,132],aSec:[712,132],aR:[808,132],
  bL:[36,224],bBuild:[155,224],bS1:[318,224],bStairDock1:[365,224],bHome:[405,224],bStairDock2:[445,224],bS2:[515,224],bMed:[700,224],bR:[808,224],
  dL:[36,306],dS1:[380,306],dS2:[425,306],dMid:[500,306],dR:[808,306]},
 edges:[['aL','aPow'],['aPow','aS1'],['aS1','aShip'],['aShip','aS2'],['aS2','aSec'],['aSec','aR'],
  ['bL','bBuild'],['bBuild','bS1'],['bS1','bStairDock1'],['bStairDock1','bHome'],['bHome','bStairDock2'],['bStairDock2','bS2'],['bS2','bMed'],['bMed','bR'],
  ['dL','dS1'],['dS1','dS2'],['dS2','dMid'],['dMid','dR'],
  ['aS1','bS1'],['aS2','bS2'],['bStairDock1','dS1'],['bStairDock2','dS2']],
 stationNode:{power:'aPow',ship:'aShip',security:'aSec',builders:'bBuild',medics:'bMed'},
 homes:['bHome','dMid','aShip','bBuild','dL','dR','aL','bR']};
/* ---- BIG WORLD DISTRICTS (v436) ------------------------------
   PG = Zion. Districts are Zion FUNCTIONS, never copies of the
   Matrix boards. One data table drives everything (design §8):
   adding a district later is a row here, not a code change.
   Home Dock is Cliff's v424 world above, untouched. Every other
   district is a wide plate (DW logical px, camera pans) with its
   own path graph, joined to the city by the minimap/gates. */
var DW=1800;
var DISTRICTS=[
 {id:'home',mm:'HOME',name:'HOME DOCK',unlock:0,annex:null,plate:null,
  blurb:'The dock, the yard, the clinic corner. Where everyone arrives. All five crew stations start here.'},
 {id:'quarters',name:'THE QUARTERS',unlock:100,annex:'medics',mm:'QUARTERS',
  plate:'assets/reference/board7b-district-quarters-relit-20270102.jpg.b64',
  /* v437: D.L.'s full plate at true aspect (1266x585) — the world
     is one screen wide (844), levels/doors measured off the art:
     floor lines at plate y 318/545/797 (of 853) -> logical
     145/249/364; doors ~90-125px tall in the art, people ~40. */
  w:844,levels:[145,249,364],figH:40,
  doors:[
   {x:240,y:145,w:22,h:40},{x:320,y:145,w:21,h:42},{x:504,y:145,w:19,h:33},
   {x:598,y:145,w:27,h:36,dbl:1},{x:808,y:145,w:21,h:29},
   {x:53,y:249,w:22,h:53},{x:299,y:249,w:23,h:50},
   {x:456,y:249,w:53,h:57,dbl:1,metal:1},{x:687,y:249,w:22,h:43},
   {x:69,y:364,w:25,h:48},{x:286,y:364,w:22,h:48},
   {x:552,y:364,w:23,h:46},{x:643,y:364,w:23,h:46}],
  blurb:'Zion living quarters — stacked dwellings, balconies, market stalls. Where citizens live. Medics annex (clinic).'},
 {id:'bays',mm:'BAYS',name:'THE BAYS',unlock:300,annex:'ship',
  plate:'assets/reference/board7b-district-bays-20261229.jpg.b64',
  blurb:'Ship bays — hangar mouths, repair gantries, a docked ship. Where Zion\u2019s ships are kept and fixed. Ship Crew annex.'},
 {id:'engineering',mm:'ENGINE',name:'ENGINEERING',unlock:750,annex:'power',
  plate:'assets/reference/board7b-district-engineering-20261229.jpg.b64',
  blurb:'The power plant level — reactor housings, pipe runs, steam, the heavy Stores Vault. Power Crew annex.'},
 {id:'yards',mm:'YARDS',name:'THE YARDS',unlock:2000,annex:'builders',
  plate:'assets/reference/board7b-district-yards-20261229.jpg.b64',
  blurb:'Building yards and foundry — half-built structures, furnace glow, workshops. Builders annex: they are still building it.'},
 {id:'defense',mm:'DEFENSE',name:'THE DEFENSE WORKS',unlock:4000,annex:'security',
  plate:'assets/reference/board7b-district-defense-20261229.jpg.b64',
  blurb:'Zion\u2019s defense — the wall, turret mounts, watch posts, training apron. Security annex: they hold the wall.'},
 {id:'hall',name:'THE GOVERNING HALL',unlock:7500,annex:null,mm:'HALL',
  plate:'assets/reference/board7b-district-hall-relit-20270102.jpg.b64',
  /* v437: D.L.'s full plate at true aspect — same measured floors
     as the Quarters (145/249/364); the grand arched double door
     (x 422) and both banners are painted in the art itself. */
  w:844,levels:[145,249,364],figH:40,
  doors:[
   {x:75,y:145,w:22,h:34},{x:463,y:145,w:23,h:30},{x:716,y:145,w:23,h:32},
   {x:806,y:145,w:18,h:30},
   {x:57,y:249,w:23,h:52},{x:240,y:249,w:25,h:43},
   {x:315,y:249,w:48,h:55,dbl:1},{x:433,y:249,w:50,h:62,dbl:1,metal:1},
   {x:467,y:249,w:18,h:52},{x:689,y:249,w:25,h:43},
   {x:112,y:364,w:21,h:48},{x:422,y:364,w:48,h:66,dbl:1},
   {x:735,y:364,w:22,h:41}],
  blurb:'Council hall and assembly plaza in a great cave. The city\u2019s heart — the Governing sit here and build PG.'},
 {id:'spare',mm:'SPARE',name:'SPARE GROUND',unlock:Infinity,annex:null,plate:null,
  blurb:'Fogged, unnamed on purpose — ground for whatever PG needs next.'}];
function districtById(id){for(var i=0;i<DISTRICTS.length;i++)
  if(DISTRICTS[i].id===id)return DISTRICTS[i];return DISTRICTS[0];}
function districtOpen(d,freed){return (freed||0)>=(d.unlock||0);}
function openDistricts(freed){return DISTRICTS.filter(function(d){
  return d.id!=='spare'&&districtOpen(d,freed);});}
function nextDistrict(freed){for(var i=0;i<DISTRICTS.length;i++){
  var d=DISTRICTS[i];if(d.id!=='spare'&&!districtOpen(d,freed))return d;}return null;}
function annexOf(crewId){for(var i=0;i<DISTRICTS.length;i++)
  if(DISTRICTS[i].annex===crewId)return DISTRICTS[i];return null;}
function annexOpen(crewId,freed){var d=annexOf(crewId);
  return !!(d&&districtOpen(d,freed));}
/* effective per-crew station capacity: base + rank + annex floor */
function capFor(s,id,pg,freed){var cap=capacity(pg)+rankFor(s,freed).capacityBonus;
  if(annexOpen(id,freed))cap+=25;return cap;}
function citizens(s,freed){return Math.max(0,(freed||0)-assigned(s)-(s.gov||0));}
/* Per-district path graph: three levels like Home Dock, nodes
   across the wide plate, stairs at two x positions. The annex
   crew's station sits mid-plate on the top level; the Governing
   post sits mid-plate on the middle level of the Hall. */
function districtGraph(d){var nodes={},edges=[];
  /* v437: per-district width + measured floor levels (the wide
     sliced districts keep DW/[132,224,306]; the full-plate
     districts carry their own w/levels from the DISTRICTS row) */
  var W2=d.w||DW,lv=d.levels||[132,224,306],pf=['a','b','d'];
  var fr=[70,320,570,820,1070,1320,1570,1730];
  var xs=fr.map(function(f){return Math.round(f*W2/1800);});
  lv.forEach(function(y,li){xs.forEach(function(x,xi){
    nodes[pf[li]+xi]=[x,y];});
    for(var i=0;i<xs.length-1;i++)edges.push([pf[li]+i,pf[li]+(i+1)]);});
  [2,5].forEach(function(xi){edges.push(['a'+xi,'b'+xi]);edges.push(['b'+xi,'d'+xi]);});
  var stNode={};
  if(d.annex)stNode[d.annex]='a3';
  if(d.id==='hall')stNode.gov='b3';
  return{w:W2,h:390,nodes:nodes,edges:edges,stationNode:stNode,
   homes:['b1','d4','a6','b6','d1','d6','a1','b4'],
   stationPos:d.annex?nodes.a3.slice():(d.id==='hall'?nodes.b3.slice():null)};}
var DISTRICT_GRAPHS={};
DISTRICTS.forEach(function(d){if(d.id!=='home'&&d.id!=='spare')
  DISTRICT_GRAPHS[d.id]=districtGraph(d);});
function graphFor(id){return id==='home'?WORLD:(DISTRICT_GRAPHS[id]||WORLD);}
function findPathIn(gr,from,to){if(from===to)return[from];
  var prev={},q=[from];prev[from]=null;
  while(q.length){var cur=q.shift();
    for(var i=0;i<gr.edges.length;i++){var e=gr.edges[i],nx=null;
      if(e[0]===cur)nx=e[1];else if(e[1]===cur)nx=e[0];
      if(nx&&!(nx in prev)){prev[nx]=cur;if(nx===to){var path=[to],c=to;
        while(prev[c]){c=prev[c];path.unshift(c);}return path;}q.push(nx);}}}
  return[];}
function findPath(from,to){return findPathIn(WORLD,from,to);}
function segDist(px,py,a,b){var vx=b[0]-a[0],vy=b[1]-a[1],L=vx*vx+vy*vy||1;
  var t=Math.max(0,Math.min(1,((px-a[0])*vx+(py-a[1])*vy)/L));
  var dx=px-(a[0]+vx*t),dy=py-(a[1]+vy*t);return Math.sqrt(dx*dx+dy*dy);}
function onWalkable(x,y){for(var i=0;i<WORLD.edges.length;i++){var e=WORLD.edges[i];
    if(segDist(x,y,WORLD.nodes[e[0]],WORLD.nodes[e[1]])<2.5)return true;}
  /* station work floors: feet may spread along the floor line */
  for(var k in WORLD.stationNode){var n=WORLD.nodes[WORLD.stationNode[k]];
    if(Math.abs(y-n[1])<2.5&&Math.abs(x-n[0])<95)return true;}
  return false;}
function levelH(y){return y<180?34:(y<265?35:36);} /* v436: ~34px — crowds sell population (design §3); was 52/54/56 */
function repCount(n){n=n||0;return n<=0?0:Math.min(14,Math.max(1,Math.round(n/4)));} /* v436: cap 14/crew at the smaller scale */
function desiredAgents(crews,un){var d={civilians:12,wanderers:Math.min(6,Math.max(0,un||0))};
  CREWS.forEach(function(c){d[c.id]=repCount(crews?crews[c.id]:0);});return d;}
var agentSeq=0;
function makeAgent(kind,crew,slot,node,seed,district){var gr=graphFor(district||'home');
  var n=gr.nodes[node]||gr.nodes[gr.homes[0]];
  return{id:++agentSeq,kind:kind,crew:crew||null,slot:slot||0,node:node,
   d:district||'home',
   x:n[0],y:n[1],path:[],final:null,mode:'idle',face:1,wait:(seed||0)%3,
   speed:65+((seed||0)*7)%30,seed:seed||0,workT:0};}
function routeTo(a,node,final){var gr=graphFor(a.d);
  var from=a.path.length?a.path[0]:a.node;
  var p=findPathIn(gr,from,node);if(!p.length)return false;
  a.path=p.slice(a.path.length?0:1);a.dest=node;a.final=final||null;a.mode='walk';return true;}
function workSpot(crew,slot){var c=CREWS.filter(function(x){return x.id===crew;})[0];
  var off=[-62,-38,-14,14,38,62][slot%6];return[c.at[0]+off,c.at[1]];}
function agentWorkSpot(a){if(a.d==='home'){
    if(a.kind==='gov')return[422,306];
    return workSpot(a.crew,a.slot);}
  var gr=graphFor(a.d),sp=gr.stationPos||[820,224];
  var off=[-70,-46,-22,0,22,46,70][a.slot%7];return[sp[0]+off,sp[1]];}
function sendToWork(a){var gr=graphFor(a.d);
  var key=a.kind==='gov'?'gov':a.crew;
  var node=gr.stationNode[key];if(!node)return false;
  return routeTo(a,node,agentWorkSpot(a));}
function sendWander(a,rng){var gr=graphFor(a.d);
  var t=gr.homes[Math.floor(rng()*gr.homes.length)];
  if(t===a.node)t=gr.homes[1];return routeTo(a,t,null);}
function stepAgents(agents,dt,rng){rng=rng||Math.random;
  agents.forEach(function(a){var gr=graphFor(a.d);
    /* v437: door modes (entering/inside/exiting) are stepped by
       stepDoors in the UI layer, never by the wander/work logic */
    if(a.mode==='entering'||a.mode==='inside'||a.mode==='exiting')return;
    if(a.mode==='walk'){
      var tgt=a.path.length?gr.nodes[a.path[0]]:a.final;
      if(!tgt){a.mode=a.crew?'work':'idle';a.wait=2+rng()*4;return;}
      var dx=tgt[0]-a.x,dy=tgt[1]-a.y,d=Math.sqrt(dx*dx+dy*dy),step=a.speed*dt;
      if(d<=step){a.x=tgt[0];a.y=tgt[1];
        if(a.path.length){a.node=a.path.shift();}
        else{a.final=null;a.mode=a.crew?'work':'idle';a.wait=2+rng()*5;}}
      else{a.x+=dx/d*step;a.y+=dy/d*step;if(Math.abs(dx)>1)a.face=dx>0?1:-1;}
    }else if(a.mode==='work'){a.workT+=dt;
      /* small shuffle along the work floor, feet stay on the line */
      var sp=agentWorkSpot(a);
      a.x=sp[0]+Math.sin(a.workT*0.35+a.seed)*5;a.y=sp[1];
      a.face=Math.sin(a.workT*0.35+a.seed)>0?1:-1;
    }else{a.wait-=dt;if(a.wait<=0)sendWander(a,rng);}
  });return agents;}
/* world fills the whole stage edge-to-edge (no black bars) */
function coverRect(w,h){return{x:0,y:0,w:w,h:h};}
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
  autoAssign:autoAssign,totalsFrom:totalsFrom,reconcile:reconcile,tickPure:tickPure,virusTap:virusTap,virusEnd:virusEnd,
  awayGain:awayGain,RANKS:RANKS,rankFor:rankFor,rankPoints:rankPoints,coverRect:coverRect,WORLD:WORLD,findPath:findPath,onWalkable:onWalkable,levelH:levelH,repCount:repCount,desiredAgents:desiredAgents,makeAgent:makeAgent,routeTo:routeTo,sendToWork:sendToWork,sendWander:sendWander,stepAgents:stepAgents,workSpot:workSpot,
  DISTRICTS:DISTRICTS,districtById:districtById,districtOpen:districtOpen,openDistricts:openDistricts,nextDistrict:nextDistrict,annexOf:annexOf,annexOpen:annexOpen,capFor:capFor,citizens:citizens,graphFor:graphFor,findPathIn:findPathIn,DW:DW,agentWorkSpot:agentWorkSpot,DISTRICT_GRAPHS:DISTRICT_GRAPHS,
  PROPS:PROPS,FX:FX,BG_PLATE:BG_PLATE,BG_B64:BG_B64,LIFE_CROPS:LIFE_CROPS,spriteCensus:spriteCensus,SAVE_KEY:SAVE_KEY,VIRUS_TAP_HP:VIRUS_TAP_HP,LEVEL_S:LEVEL_S};
if(typeof module!=='undefined'&&module.exports){module.exports=Pure;return;}

/* ---------------- UI (browser only) ---------------- */
var state=null,rootEl=null,canvas=null,ctx=null,raf=0,lastT=0,sel='power',
  sheetCv=null,bgCv=null,panelOpen=false,uiT=0,saveT=0,awayNote=null,
  tabBtn=null,tabTimer=0,virusBannerEl=null,hintEl=null;
/* v436 big world runtime: current district view, camera offset
   (logical px into the wide plate), CITY zoom-out flag, and the
   lazily loaded district plates + set pieces. */
var viewD='home',camX=0,cityView=false,districtImgs={},pieceImgs={},
  minimapEl=null,arrowL=null,arrowR=null,toastEl=null,toastTimer=0,crewJump=false;
function showToast(msg){if(!toastEl)return;toastEl.textContent=msg;
  toastEl.style.display='block';
  if(toastTimer)clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){if(toastEl)toastEl.style.display='none';},2800);}
function districtIx(id){for(var i=0;i<DISTRICTS.length;i++)
  if(DISTRICTS[i].id===id)return i;return 0;}
function stepDistrict(dir){var nx=districtIx(viewD)+dir;
  if(nx<0||nx>=DISTRICTS.length)return;
  var d=DISTRICTS[nx];setView(d.id);
  if(!districtOpen(d,totals().freed))
    showToast('🔒 '+d.name+' is locked — opens at '+fmt(d.unlock)+' FREED');
  syncUi(true);}
var PIECE_FILES={scaffold:'assets/reference/board7b-piece-scaffold-20261229.jpg.b64',
  gate:'assets/reference/board7b-piece-gate-20261229.jpg.b64',
  banner:'assets/reference/board7b-piece-banner-20261229.jpg.b64',
  arch:'assets/reference/board7b-piece-arch-20261229.jpg.b64',
  vaultdoor:'assets/reference/board7b-piece-vaultdoor-20261229.jpg.b64'};
function loadDistrictAssets(){DISTRICTS.forEach(function(d){
    if(d.plate&&!districtImgs[d.id]){districtImgs[d.id]='loading';
      loadAsset(d.plate,function(im){districtImgs[d.id]=im||null;});}});
  Object.keys(PIECE_FILES).forEach(function(k){if(!pieceImgs[k]){
    pieceImgs[k]='loading';
    loadAsset(PIECE_FILES[k],function(im){pieceImgs[k]=im?keyBlack(im):null;});}});}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;
  if(text!=null)e.textContent=text;return e;}
function fmt(n){n=Math.floor(n||0);return n.toLocaleString('en-US');}
function b7State(){try{return g.XtrixBoard7&&g.XtrixBoard7._state?
  g.XtrixBoard7._state():null;}catch(e){return null;}}
function totals(){var b=b7State();if(b)return totalsFrom(b,null);
  try{return totalsFrom(null,
    JSON.parse(g.localStorage.getItem('xtrix-board7-test-v1')||'null'));}
  catch(e){return totalsFrom(null,null);}}
/* v426: run before every UI sync + on open, so freeing a person
   in Board 7 (or away/prestige/LOST changes) shows in 7B within
   one UI tick, and stale crew counts can never outnumber FREED. */
function capMapNow(t){var pg=pgNow(t),m={};
  CREWS.forEach(function(c){m[c.id]=capFor(state,c.id,pg,t.freed);});return m;}
function syncCounts(){if(!state)return totals();
  var t=totals();
  if(reconcile(state,t.freed,capacity(pgNow(t))+rankFor(state,t.freed).capacityBonus,capMapNow(t)))save();
  return t;}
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
   '.b7b-top{position:absolute;top:0;left:0;right:0;z-index:7;display:flex;gap:5px;align-items:center;padding:5px;background:linear-gradient(rgba(6,20,12,.95),rgba(6,20,12,.72));flex-wrap:wrap;row-gap:5px}'+
   '.b7b-chip{border:1px solid rgba(70,255,122,.45);border-radius:8px;padding:4px 8px;'+
   'font-size:12px;color:#d6ffe0;display:flex;align-items:center;gap:5px}'+
   '.b7b-chip b{color:#46ff7a}.b7b-chip.warn{border-color:#ffb340;color:#ffe1ae}'+
   '.b7b-chip.bad{border-color:#ff5f6d;color:#ffc4c9}'+
   '.b7b-chip.hero{border-color:#46ff7a;background:rgba(10,50,26,.92);font-size:13px}'+
   '.b7b-chip.sys{border-color:rgba(55,224,255,.5);color:#cfeeff}.b7b-chip.sys b{color:#37e0ff}'+
   '.b7b-tabbtn{margin-left:auto;background:rgba(6,32,22,.92);color:#d6ffe0;'+
   'border:1px solid rgba(70,255,122,.5);border-radius:8px;font-family:inherit;'+
   'padding:6px 10px;cursor:pointer;font-size:12px}'+
   '.b7b-stage{position:absolute;inset:0;overflow:hidden;background:#171310}'+
   '.b7b-canvas{position:absolute;inset:0;width:100%;height:100%}'+
   '.b7b-marker{position:absolute;transform:translate(-50%,0);background:rgba(2,16,9,.86);width:116px;box-sizing:border-box;'+
   'color:#d6ffe0;border:1.5px solid rgba(70,255,122,.7);border-radius:8px;font-family:inherit;'+
   'font-size:12px;padding:4px 8px;cursor:pointer;white-space:nowrap;z-index:3;min-height:44px;'+
   'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}'+
   '.b7b-marker.sel{border-color:#37e0ff;color:#bffcff;background:rgba(10,50,60,.92);box-shadow:0 0 0 2px rgba(55,224,255,.35)}'+
   '.b7b-marker b{color:#46ff7a;font-size:14px}'+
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
   '.b7b-btn.auto{border:2px solid #37e0ff;color:#bffcff;background:rgba(8,60,40,.95);font-weight:bold}'+
   '.b7b-btn.step{font-size:19px;font-weight:bold;min-height:50px}'+
   '.b7b-row{display:flex;gap:6px}.b7b-row .b7b-btn{flex:1}'+
   '.b7b-bar{position:absolute;left:0;right:0;bottom:0;z-index:7;display:flex;gap:5px;padding:4px 6px;background:linear-gradient(rgba(6,20,12,.72),rgba(6,20,12,.97))}'+
   '.b7b-bar .b7b-btn{flex:1;padding:6px 2px;font-size:11.5px;min-height:36px;white-space:nowrap;border-radius:8px}'+
   '.b7b-bar .b7b-btn.sel{border-color:#37e0ff;color:#bffcff}'+
   '.b7b-virus{border:1.5px solid #ff5f6d;border-radius:8px;padding:8px;color:#ffc4c9;'+
   'font-size:12.5px;line-height:1.45;display:none}'+
   '.b7b-virus.on{display:block}'+
   '.b7b-meter{height:10px;border:1px solid rgba(255,95,109,.7);border-radius:5px;overflow:hidden}'+
   '.b7b-meter>div{height:100%;background:#ff5f6d}'+
   '.b7b-vbanner{position:absolute;left:8px;right:8px;bottom:62px;z-index:6;display:none;'+
   'padding:8px 10px;border-radius:8px;font-size:12.5px;line-height:1.4;box-sizing:border-box}'+
   '.b7b-vbanner.warn{display:block;background:rgba(50,32,4,.94);border:1.5px solid #ffb340;color:#ffe1ae}'+
   '.b7b-vbanner.attack{display:block;background:rgba(52,6,12,.94);border:1.5px solid #ff5f6d;color:#ffc4c9}'+
   '.b7b-vbtn{margin-left:8px;background:#ff5f6d;color:#fff;border:none;border-radius:6px;'+
   'font-family:inherit;font-size:12px;padding:6px 10px;cursor:pointer;font-weight:bold}'+
   '.b7b-hint{position:absolute;left:50%;transform:translateX(-50%);z-index:6;'+
   'width:min(520px,92%);background:rgba(2,20,12,.96);border:1.5px solid rgba(70,255,122,.7);'+
   'border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.5;color:#d6ffe0;'+
   'display:none;box-sizing:border-box}'+
   '.b7b-hint .b7b-btn{margin-top:8px;width:100%}'+
   '.b7b-arrow{position:absolute;top:44%;z-index:4;width:50px;height:78px;'+
   'background:rgba(2,16,9,.92);color:#46ff7a;border:2px solid rgba(70,255,122,.75);'+
   'font-family:inherit;font-size:22px;cursor:pointer;display:none}'+
   '.b7b-drow{display:block;width:100%;text-align:left;line-height:1.35;padding:9px 10px}'+
   '.b7b-drow small{display:block;margin-top:3px;line-height:1.35}'+
   '.b7b-toast{position:absolute;left:50%;transform:translateX(-50%);top:18%;z-index:8;'+
   'background:rgba(2,14,10,.95);border:1.5px solid #ffb340;color:#ffe1ae;'+
   'border-radius:10px;padding:10px 14px;font-size:13.5px;display:none;'+
   'max-width:88%;text-align:center;box-sizing:border-box}'+
   '.b7b-panelhead{display:flex;align-items:center;justify-content:space-between}'+
   '.b7b-x{background:rgba(6,32,22,.92);color:#d6ffe0;border:1px solid rgba(70,255,122,.5);'+
   'border-radius:8px;font-family:inherit;padding:6px 10px;cursor:pointer;font-size:12px}'+
   '#b7bArrowL{left:0;border-radius:0 10px 10px 0;border-left:none}'+
   '#b7bArrowR{right:0;border-radius:10px 0 0 10px;border-right:none}'+
   '.b7b-minimap{position:absolute;left:6px;right:6px;bottom:50px;z-index:4;'+
   'display:flex;gap:4px;align-items:stretch}'+
   '.b7b-mm{flex:1;background:rgba(2,14,10,.94);border:1px solid rgba(70,255,122,.35);'+
   'border-radius:6px;color:#9fe8b1;font-family:inherit;font-size:9px;'+
   'padding:4px 2px;cursor:pointer;text-align:center;line-height:1.2;min-height:30px;'+
   'display:flex;flex-direction:column;align-items:center;justify-content:center}'+
   '.b7b-mm small{font-size:8.5px;color:#c9a86a;line-height:1.15}'+
   '.b7b-mm.open{border-color:rgba(70,255,122,.75);color:#d6ffe0}'+
   '.b7b-mm.locked{opacity:.78;color:#a68d5f}'+
   '.b7b-mm.here{border-color:#37e0ff;color:#bffcff;box-shadow:0 0 0 1.5px rgba(55,224,255,.4)}'+
   '.b7b-mm.city{flex:0 0 52px;border-color:rgba(255,211,106,.7);color:#ffd76a}'+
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
  /* v436: tap exits CITY view; drag pans the camera in a wide
     district. (Station markers stay DOM buttons, unaffected.) */
  var dragX=null,dragCam=0,dragMoved=false;
  canvas.addEventListener('pointerdown',function(e){dragX=e.clientX;dragCam=camX;dragMoved=false;});
  canvas.addEventListener('pointermove',function(e){if(dragX===null)return;
    var r=stage.getBoundingClientRect(),dx=(e.clientX-dragX)*(844/Math.max(1,r.width));
    if(Math.abs(dx)>6)dragMoved=true;
    if(viewD!=='home'&&!cityView){camX=Math.max(0,Math.min(Math.max(0,graphFor(viewD).w-844),dragCam-dx));positionMarkers();}});
  canvas.addEventListener('pointerup',function(e){var wasDrag=dragMoved;dragX=null;
    if(cityView&&!wasDrag&&e){ /* v437: hit-test BACK + tiles —
       a tile tap goes TO that district (v436 exited to the old
       one, so tapping QUARTERS landed you back on the BAYS) */
      var r=canvas.getBoundingClientRect();
      var px=(e.clientX-r.left)*(canvas.width/Math.max(1,r.width)),
        py=(e.clientY-r.top)*(canvas.height/Math.max(1,r.height));
      if(cityBackRect&&px>=cityBackRect.x&&px<=cityBackRect.x+cityBackRect.w&&
        py>=cityBackRect.y&&py<=cityBackRect.y+cityBackRect.h){cityView=false;syncUi(true);return;}
      for(var i=0;i<cityTiles.length;i++){var tl=cityTiles[i];
        if(px>=tl.x&&px<=tl.x+tl.w&&py>=tl.y&&py<=tl.y+tl.h){
          cityView=false;setView(tl.id);syncUi(true);return;}}
      cityView=false;syncUi(true);}});
  canvas.addEventListener('pointercancel',function(){dragX=null;});
  CREWS.forEach(function(c){var m=el('button','b7b-marker');
    m.id='b7bMark-'+c.id;m.setAttribute('data-tip','');
    m.onclick=function(){sel=c.id;panelOpen=true;crewJump=true;syncUi(true);};
    stage.appendChild(m);});
  var gm=el('button','b7b-marker');gm.id='b7bMark-gov';
  gm.setAttribute('data-tip','');
  gm.onclick=function(){panelOpen=true;syncUi(true);};
  stage.appendChild(gm);
  toastEl=el('div','b7b-toast');toastEl.id='b7bToast';stage.appendChild(toastEl);
  /* v436: camera arrows + minimap strip for the big world.
     v437: arrows pan a wide district until its edge, then step
     to the neighbouring district — onto a LOCKED neighbour they
     still go (fogged view is the goal display) but say so
     plainly instead of doing nothing in silence. */
  arrowL=el('button','b7b-arrow','◀');arrowL.id='b7bArrowL';
  arrowL.onclick=function(){if(cityView)return;
    if(viewD!=='home'&&camX>0){camX=Math.max(0,camX-422);positionMarkers();}
    else stepDistrict(-1);};
  arrowR=el('button','b7b-arrow','▶');arrowR.id='b7bArrowR';
  arrowR.onclick=function(){if(cityView)return;
    if(viewD!=='home'&&camX<Math.max(0,graphFor(viewD).w-844)){
      camX=Math.min(Math.max(0,graphFor(viewD).w-844),camX+422);positionMarkers();}
    else stepDistrict(1);};
  stage.appendChild(arrowL);stage.appendChild(arrowR);
  minimapEl=el('div','b7b-minimap');minimapEl.id='b7bMinimap';
  stage.appendChild(minimapEl);
  var panel=el('div','b7b-panel');panel.id='b7bPanel';stage.appendChild(panel);
  rootEl.appendChild(stage);
  var bar=el('div','b7b-bar');bar.id='b7bBar';
  CREWS.forEach(function(c){var b=el('button','b7b-btn');
    b.id='b7bBar-'+c.id;b.onclick=function(){sel=c.id;panelOpen=true;crewJump=true;syncUi(true);};
    bar.appendChild(b);});
  var ba=el('button','b7b-btn auto','AUTO-ASSIGN');ba.id='b7bBarAuto';
  ba.onclick=function(){var t=totals();autoAssign(state,t.freed,capacity(pgNow(t)),capMapNow(t));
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
  virusBannerEl=el('div','b7b-vbanner');virusBannerEl.id='b7bVirusBanner';
  rootEl.appendChild(virusBannerEl);
  hintEl=el('div','b7b-hint');hintEl.id='b7bHint';
  hintEl.appendChild(el('div',null,'Give every Freed person a job. Tap a station (or a crew button below), then + ASSIGN — or tap AUTO-ASSIGN and the crews are balanced for you. Crews keep PG running and safe, and earn DATA for Board 7 while they work. As FREED grows, new districts of PG open — use the map strip at the bottom to look around your city. Freed people beyond the crews are citizens: they ARE the city.'));
  var hb=el('button','b7b-btn','GOT IT');
  hb.onclick=function(){if(state)state.seenHelp=true;save();
    if(hintEl)hintEl.style.display='none';};
  hintEl.appendChild(hb);rootEl.appendChild(hintEl);
  document.body.appendChild(rootEl);
  loadAsset(SPRITES_B64,function(im){sheetCv=keySheet(im);});
  loadAsset(BG_B64,function(im){bgCv=im;});}
function syncTop(){var top=document.getElementById('b7bTop');if(!top)return;
  var t=totals(),pg=pgNow(t),as=assigned(state),un=unassigned(state,t.freed);
  top.innerHTML='';
  function chip(txt,cls){var c=el('div','b7b-chip'+(cls?' '+cls:''));c.innerHTML=txt;top.appendChild(c);}
  chip('FREED <b>'+fmt(t.freed)+'</b>','hero');
  chip('ASSIGNED <b>'+fmt(as)+'</b>');
  chip('CITIZENS <b>'+fmt(citizens(state,t.freed))+'</b>');
  if((state.gov||0)>0||districtOpen(districtById('hall'),t.freed))
    chip('GOVERNING <b>'+fmt(state.gov||0)+'</b>','hero');
  chip('LOST <b>'+fmt(t.lost)+'</b>',t.lost>0?'bad':'');
  chip('PG ENERGY <b>'+pg.toFixed(1)+'%</b>','sys');
  chip('EARN <b>+'+rate(state).toFixed(2)+' DATA/s</b>','sys');
  var rk=rankFor(state,t.freed);
  chip('★ RANK <b>'+rk.name.toUpperCase()+'</b>','hero');
  var back=el('button','b7b-tabbtn','◂ BOARD 7 — MONITORS');
  back.onclick=function(){close();};
  top.appendChild(back);}
function syncPanel(){var p=document.getElementById('b7bPanel');if(!p)return;
  var t=totals(),pg=pgNow(t);
  var c=CREWS.filter(function(x){return x.id===sel;})[0]||CREWS[0];
  var cap=capFor(state,c.id,pg,t.freed);
  p.innerHTML='';
  var phd=el('div','b7b-panelhead');
  phd.appendChild(el('div','b7b-h','PG COMMAND'));
  var px=el('button','b7b-x','✕ CLOSE');px.id='b7bPanelX';
  px.onclick=function(){panelOpen=false;syncUi(true);};
  phd.appendChild(px);p.appendChild(phd);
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
  var crewHead=el('div','b7b-h',c.icon+' '+c.name.toUpperCase());
  crewHead.id='b7bCrewHead';
  p.appendChild(crewHead);
  p.appendChild(el('div','b7b-log','Crew: '+fmt(state.crews[c.id])+' / '+cap+' at this station · Lv '+crewLevel(state,c.id)+' (workers level up at the same job)'));
  p.appendChild(el('div','b7b-log',c.fx));
  var row=el('div','b7b-row');
  var minus=el('button','b7b-btn big step','− REMOVE');minus.disabled=state.crews[c.id]<=0;
  minus.onclick=function(){if(unassign(state,c.id)){save();syncUi(true);}};
  var plus=el('button','b7b-btn big step','+ ASSIGN');plus.disabled=unassigned(state,t.freed)<=0||state.crews[c.id]>=cap;
  plus.onclick=function(){if(assign(state,c.id,t.freed,cap)){save();syncUi(true);}};
  row.appendChild(minus);row.appendChild(plus);p.appendChild(row);
  p.appendChild(el('div','b7b-log','Citizens of PG: '+fmt(citizens(state,t.freed))+' — freed people living in the districts. Crews are jobs; citizens are the city itself. Nobody is a leftover.'));
  if(annexOpen(c.id,t.freed))p.appendChild(el('div','b7b-log','Annex open: '+annexOf(c.id).name+' adds a second floor for this crew (+25 capacity). The crew splits between Home Dock and the annex.'));
  var ab=el('button','b7b-btn auto big','AUTO-ASSIGN — BALANCE ALL FIVE');
  ab.onclick=function(){autoAssign(state,t.freed,cap,capMapNow(t));save();syncUi(true);};
  p.appendChild(ab);
  /* v436: districts + Governing */
  p.appendChild(el('div','b7b-h','DISTRICTS OF PG'));
  DISTRICTS.forEach(function(d){var open2=districtOpen(d,t.freed);
    var b=el('button','b7b-btn b7b-drow');
    b.innerHTML=(open2?'🏠 ':'🔒 ')+d.name+
      (d.id==='spare'?' — fogged ground, not yet named':
       open2?(' — open'+(viewD===d.id?' · YOU ARE HERE':'')):
       ' — opens at '+fmt(d.unlock)+' FREED')+
      '<small style="color:#9fe8b1;font-size:11px">'+d.blurb+'</small>';
    /* v437: SPARE GROUND gets the same fogged view as any locked
       district — no dead rows */
    b.onclick=function(){setView(d.id);panelOpen=false;syncUi(true);};
    p.appendChild(b);});
  var hallOpen=districtOpen(districtById('hall'),t.freed);
  p.appendChild(el('div','b7b-h','⚖ THE GOVERNING'));
  p.appendChild(el('div','b7b-log',hallOpen?
    'The Governing are citizens who run PG and build it — building PG is building XTRIX. Governing: '+fmt(state.gov||0)+' · Citizens who could join: '+fmt(citizens(state,t.freed))+'.':
    'When THE GOVERNING HALL opens (7,500 FREED), citizens can join the Governing — the freed who run PG and build it. Governing is a post of honour, not a leftover pile.'));
  if(hallOpen){var grow=el('div','b7b-row');
    var gminus=el('button','b7b-btn big step','− STEP DOWN');gminus.disabled=(state.gov||0)<=0;
    gminus.onclick=function(){if((state.gov||0)>0){state.gov--;save();syncUi(true);}};
    var gplus=el('button','b7b-btn big step','+ JOIN GOVERNING');gplus.disabled=citizens(state,t.freed)<=0;
    gplus.onclick=function(){if(citizens(state,t.freed)>0){state.gov=(state.gov||0)+1;save();syncUi(true);}};
    grow.appendChild(gminus);grow.appendChild(gplus);p.appendChild(grow);}
  var rk2=rankFor(state,t.freed);
  p.appendChild(el('div','b7b-h','★ RANK — '+rk2.name.toUpperCase()));
  p.appendChild(el('div','b7b-log','Rank points '+rk2.points+
    (rk2.next?(' · next '+rk2.next+' at '+rk2.nextAt):' · top rank')+
    '. Earned here: assign Freed to jobs, level crews, free more people. Rank raises station capacity (+'+rk2.capacityBonus+') and delays the Board 6 Agent (Trace '+rk2.agentTrace+').'));
  p.appendChild(el('div','b7b-h','ALL STATIONS'));
  CREWS.forEach(function(x){var b=el('button','b7b-btn b7b-drow');
    b.innerHTML=x.icon+' '+x.name+' — '+fmt(state.crews[x.id])+' · Lv '+crewLevel(state,x.id)+
     '<small style="color:#9fe8b1;font-size:11px">'+x.fxShort+'</small>';
    b.onclick=function(){sel=x.id;crewJump=true;syncUi(true);};p.appendChild(b);});
  p.appendChild(el('div','b7b-h','PG — PLAIN WORDS'));
  p.appendChild(el('div','b7b-log','FREED = people out. ASSIGNED = Freed with a crew job. CITIZENS = Freed living in PG\u2019s districts. GOVERNING = citizens who run and build PG. LOST = people not freed. STATION = a work place in PG. PG ENERGY = our power. VIRUS = a System attack on our systems.'));
  p.appendChild(el('div','b7b-log','LOST drag on PG: −'+lostDrag(t.freed,t.lost,state).toFixed(1)+'%'+
    (medicSoft(state)>0?' (Medics soften it — full drag would be −'+Math.min(10,Math.round(t.lost*0.1*10)/10).toFixed(1)+'%)':'')));
  if(powerBonus(state)>0)p.appendChild(el('div','b7b-log','Power crew bonus: +'+powerBonus(state).toFixed(1)+'% PG shown here in 7B. Crews do not change Board 7\u2019s own PG number.'));
  p.appendChild(el('div','b7b-log','Crews have earned '+fmt(state.totalCredited)+' DATA for Board 7 so far. Board 7B is TEST only — its crew counts are kept on this device.'));
  p.className='b7b-panel'+(panelOpen?' open':'');}
function syncUi(force){syncCounts();syncTop();syncPanel();
  if(crewJump){crewJump=false; /* v437: crew chip/marker taps land
     the panel ON that crew's section, badge + section together */
    var hd=document.getElementById('b7bCrewHead'),pn2=document.getElementById('b7bPanel');
    if(hd&&pn2)pn2.scrollTop=Math.max(0,hd.offsetTop-70);}
  var t=totals();
  CREWS.forEach(function(c){var m=document.getElementById('b7bMark-'+c.id);
    if(m){m.className='b7b-marker'+(sel===c.id?' sel':'');
      m.innerHTML=c.icon+' '+c.short+' <b>'+fmt(state.crews[c.id])+'</b><small>'+c.name+' · Lv '+crewLevel(state,c.id)+'</small>';}
    var b=document.getElementById('b7bBar-'+c.id);
    if(b){b.className='b7b-btn'+(sel===c.id?' sel':'');
      b.textContent=c.icon+' '+c.short+' '+fmt(state.crews[c.id]);}});
  var stage=document.getElementById('b7bStage');
  if(stage&&canvas){var r=stage.getBoundingClientRect();
    if(r.width>0&&(canvas.width!==Math.round(r.width)||canvas.height!==Math.round(r.height))){
      canvas.width=Math.round(r.width);canvas.height=Math.round(r.height);}}
  positionMarkers();syncChrome();}
/* v425: chrome that must fit the VISIBLE screen — the panel
   starts below the real top bar (which wraps at narrow
   widths), markers never slide under it, and the world virus
   banner sits above the real bottom bar and clear of the
   open panel (Board 7 v419 banner fit rules). */
function syncChrome(){var topEl=document.getElementById('b7bTop');
  var topH=topEl?topEl.offsetHeight:0;
  var pn=document.getElementById('b7bPanel');
  if(pn)pn.style.top=topH+'px';
  var barEl=document.getElementById('b7bBar');
  var barH=barEl?barEl.offsetHeight:56;
  if(hintEl)hintEl.style.top=(topH+8)+'px';
  if(!virusBannerEl)return;
  /* v437: clear of the minimap/tab row too, not just the bar —
     the banner used to sit ON the district tabs */
  var mmH=minimapEl?minimapEl.offsetHeight:38;
  virusBannerEl.style.bottom=(barH+mmH+12)+'px';
  virusBannerEl.style.right=(panelOpen&&pn)?(pn.offsetWidth+8)+'px':'8px';
  var v=state?state.virus:{stage:0,left:0,hp:0,hpMax:0};
  if(v.stage===1){virusBannerEl.className='b7b-vbanner warn';
    virusBannerEl.innerHTML='⚠ <b>VIRUS INCOMING</b> — attack in '+Math.ceil(v.left)+
     's · crew DATA will run at HALF · Security is watching';}
  else if(v.stage===2){virusBannerEl.className='b7b-vbanner attack';
    virusBannerEl.innerHTML='🦠 <b>VIRUS ATTACK</b> — crew DATA at HALF · virus HP '+
     Math.ceil(v.hp)+' / '+Math.round(v.hpMax);
    var eb=el('button','b7b-vbtn','ELIMINATE −'+VIRUS_TAP_HP+' HP');
    eb.onclick=function(){virusTap(state);save();syncUi(true);};
    virusBannerEl.appendChild(eb);}
  else virusBannerEl.className='b7b-vbanner';}
function setView(id){viewD=id;camX=0;cityView=false;
  if(state){state.view=id;save();}
  if(viewD!=='home'){var d=districtById(viewD);
    if(d.annex)sel=d.annex;}
  positionMarkers();}
var mmSig='';
function syncMinimap(){if(!minimapEl)return;var t=totals();
  var sig=viewD+'|'+cityView+'|'+openDistricts(t.freed).map(function(d){return d.id;}).join(',');
  if(sig===mmSig){return;}mmSig=sig;
  minimapEl.innerHTML='';
  DISTRICTS.forEach(function(d){var open2=districtOpen(d,t.freed);
    var b=el('button','b7b-mm'+(open2?' open':' locked')+(viewD===d.id&&!cityView?' here':''));
    /* v437: short names; a locked tab stacks its unlock number
       on its own line — full names used to wrap and clip */
    if(d.id==='spare')b.textContent='· · ·';
    else b.innerHTML=(d.mm||d.name)+(open2?'':'<small>'+fmt(d.unlock)+' FREED</small>');
    b.title=d.name+(open2?' — open':' — opens at '+fmt(d.unlock)+' FREED');
    b.onclick=function(){setView(d.id);syncUi(true);};
    minimapEl.appendChild(b);});
  var cb=el('button','b7b-mm city'+(cityView?' here':''),'CITY');
  cb.title='Zoom out: see all of PG at once';
  cb.onclick=function(){cityView=!cityView;syncUi(true);};
  minimapEl.appendChild(cb);
  var inDistrict=viewD!=='home'&&!cityView;
  if(arrowL)arrowL.style.display=inDistrict?'block':'none';
  if(arrowR)arrowR.style.display=inDistrict?'block':'none';
  minimapEl.style.bottom=(document.getElementById('b7bBar')?
    document.getElementById('b7bBar').offsetHeight+4:50)+'px';}
function positionMarkers(){var stage=document.getElementById('b7bStage');
  if(!stage)return;var r=stage.getBoundingClientRect();if(r.width<=0)return;
  var topEl=document.getElementById('b7bTop');
  var minTop=(topEl?topEl.offsetHeight:0)+4;
  /* v437: the open panel must never clip a station badge */
  var pn3=document.getElementById('b7bPanel');
  var panelW=(panelOpen&&pn3)?pn3.offsetWidth:0;
  var t=totals();
  CREWS.forEach(function(c){var m=document.getElementById('b7bMark-'+c.id);
    if(!m)return;
    if(cityView){m.style.display='none';return;}
    if(viewD==='home'){m.style.display='';
      m.style.left=(c.tag[0]/844*r.width)+'px';
      m.style.top=Math.max(c.tag[1]/390*r.height,minTop)+'px';return;}
    var d=districtById(viewD);
    if(d.annex===c.id&&districtOpen(d,t.freed)){m.style.display='';
      var gr=graphFor(viewD),sp=gr.stationPos||[820,132];
      /* v436 fit: clamp so the marker never clips off the right edge;
         v437: and never slides under the open panel */
      m.style.left=Math.min((sp[0]-camX)/844*r.width,Math.max(0,r.width-panelW-132))+'px';
      m.style.top=Math.max((sp[1]-88)/390*r.height,minTop)+'px';}
    else m.style.display='none';});
  var gm=document.getElementById('b7bMark-gov');
  if(gm){if(viewD==='hall'&&districtOpen(districtById('hall'),t.freed)&&!cityView){
      gm.style.display='';
      gm.innerHTML='⚖ GOVERNING <b>'+fmt(state.gov||0)+'</b><small>The Governing Hall</small>';
      var gsp=graphFor('hall').stationPos||[384,249];
      gm.style.left=Math.min((gsp[0]-camX)/844*r.width,Math.max(0,r.width-panelW-158))+'px';
      gm.style.top=Math.max((gsp[1]-88)/390*r.height,minTop)+'px';}
    else gm.style.display='none';}
  syncMinimap();}
var reduced=false;
try{reduced=g.matchMedia&&g.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
function drawFig(crop,x,y,h,flip,bob,opt){if(!sheetCv)return;opt=opt||{};
  if(opt.scale)h=h*opt.scale; /* v437: door entry/exit shrink */
  var w=h*(crop[2]-crop[0])/(crop[3]-crop[1]);
  ctx.save();
  if(opt.alpha!=null)ctx.globalAlpha=opt.alpha;
  /* v425: soft contact shadow stays on the ground line even
     while the figure bobs; optional crew ring cue at the feet */
  var sg=ctx.createRadialGradient(x,y,1,x,y,Math.max(2,w*0.52));
  sg.addColorStop(0,'rgba(0,0,0,.40)');sg.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=sg;ctx.beginPath();ctx.ellipse(x,y,w*0.52,4.2,0,0,7);ctx.fill();
  if(opt.ring){ctx.strokeStyle=opt.ring;ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(x,y,w*0.48,4.6,0,0,7);ctx.stroke();}
  ctx.translate(x,y+(bob||0));
  if(opt.dim)ctx.globalAlpha=0.78;
  if(flip)ctx.scale(-1,1);
  ctx.drawImage(sheetCv,crop[0],crop[1],crop[2]-crop[0],crop[3]-crop[1],-w/2,-h,w,h);
  ctx.restore();}
var agents=[],spawnIx=0;
var AGENT_CAP=120; /* v436: ~110 visible at the 34px scale + headroom */
/* v436 syncAgents: agents now live in DISTRICTS. Crew reps split
   between the Home Dock station and the crew's annex floor once
   its district opens. Citizens (freed beyond crew + Governing)
   populate every open district; Governing members work the Hall
   post. Desired set is reconciled by key (kind, crew, district)
   so growing/shrinking never teleports the whole city. */
function syncAgents(){var t=totals(),freed=t.freed;
  var open=openDistricts(freed),openIds=open.map(function(d){return d.id;});
  var cz=citizens(state,freed);
  var want=[]; /* {kind,crew,d,count} */
  CREWS.forEach(function(c){var total=repCount(state.crews[c.id]);
    var ax=annexOf(c.id),axOpen=ax&&districtOpen(ax,freed);
    var homeN=axOpen?Math.ceil(total/2):total;
    if(homeN>0)want.push({kind:'crew',crew:c.id,d:'home',count:homeN});
    if(axOpen&&total-homeN>0)want.push({kind:'crew',crew:c.id,d:ax.id,count:total-homeN});});
  var govN=(state.gov||0)>0&&districtOpen(districtById('hall'),freed)?
    Math.min(10,state.gov):0;
  if(govN>0)want.push({kind:'gov',crew:null,d:'hall',count:govN});
  var civTotal=Math.min(46,10+7*Math.max(0,open.length-1)+Math.floor(cz/400));
  open.forEach(function(d,ix){var n=Math.round(civTotal*(ix+1)/open.length)-
    Math.round(civTotal*ix/open.length);
    if(n>0)want.push({kind:'civilian',crew:null,d:d.id,count:n});});
  var wandN=Math.min(8,cz);
  if(wandN>0)want.push({kind:'wander',crew:null,d:'home',count:wandN});
  function key(kind,crew,d){return kind+'|'+(crew||'')+'|'+d;}
  var wantMap={};want.forEach(function(w){wantMap[key(w.kind,w.crew,w.d)]=w.count;});
  /* drop agents whose district closed or whose group shrank */
  agents=agents.filter(function(a){var w=wantMap[key(a.kind,a.crew,a.d)]||0;
    var same=agents.filter(function(x){return key(x.kind,x.crew,x.d)===key(a.kind,a.crew,a.d);});
    return same.indexOf(a)<w;});
  want.forEach(function(w){var gr=graphFor(w.d);
    var have=agents.filter(function(a){return key(a.kind,a.crew,a.d)===key(w.kind,w.crew,w.d);});
    have.forEach(function(a,ix){a.slot=ix;});
    for(var slot=have.length;slot<w.count;slot++){
      if(agents.length>=AGENT_CAP)return;
      var a=makeAgent(w.kind,w.crew,slot,gr.homes[spawnIx++%gr.homes.length],
        spawnIx*3+slot,w.d);
      agents.push(a);
      if(w.kind==='crew'||w.kind==='gov')sendToWork(a);else sendWander(a,Math.random);}});
  /* crew agents that lost their post (count fell) drift off as wanderers */
  agents.forEach(function(a){if((a.kind==='crew')&&a.mode==='idle'&&a.wait<=0)sendWander(a,Math.random);});
}
/* v436: the generated set pieces sit on near-black grounds —
   key the black out (feathered) so they stand on the plates. */
function keyBlack(im){if(!im)return null;
  var cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;
  var c2=cv.getContext('2d');c2.drawImage(im,0,0);
  try{var id=c2.getImageData(0,0,cv.width,cv.height),d=id.data;
    for(var i=0;i<d.length;i+=4){var lum=d[i]*0.4+d[i+1]*0.45+d[i+2]*0.15;
      if(lum<20)d[i+3]=0;
      else if(lum<52)d[i+3]=Math.round(d[i+3]*(lum-20)/32);}
    c2.putImageData(id,0,0);}catch(e){}
  return cv;}
function drawPiece(img,x,y,h,S){if(!img||img==='loading')return;
  var iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
  if(!iw||!ih)return;var w=h*iw/ih;
  ctx.drawImage(img,x-w/2,y-h,w,h);}
/* ---- v437 DOOR SYSTEM ---------------------------------------
   Doors are painted SHUT in the plates. The district rows carry
   each door's position (plate coords); the open state is drawn
   in code over the painted door — dark interior, warm spill, a
   leaf that swings — and citizens/crew walk to a door on their
   level, step in, and later step out of (maybe) another door.
   Entering/exiting agents stay in the agents array (mode
   inside) so population counts stay honest: same people. */
var doorState={},idleDoorT=0;
function doorKey(did,ix){return did+':'+ix;}
function openDoor(did,ix,hold){var k=doorKey(did,ix);
  var s=doorState[k]||(doorState[k]={o:0,hold:0});
  if(hold>s.hold)s.hold=hold;}
function doorsOf(did){var d=districtById(did);return d.doors||[];}
function stepDoors(dt){var rng=Math.random;
  for(var k in doorState){var s=doorState[k];
    if(s.hold>0)s.hold-=dt;
    var tgt=s.hold>0?1:0,rate=dt/0.4;
    s.o+=Math.max(-rate,Math.min(rate,tgt-s.o));
    if(s.o<=0&&s.hold<=0)delete doorState[k];}
  agents.forEach(function(a){
    if(a.mode==='entering'){a.enterT+=dt;
      a.x+=(a.doorRef.x-a.x)*Math.min(1,dt*7);
      openDoor(a.d,a.doorIx,0.6);
      if(a.enterT>=0.5){a.mode='inside';a.insideT=5+rng()*14;}
      return;}
    if(a.mode==='inside'){a.insideT-=dt;
      if(a.insideT<=0){var ds=doorsOf(a.d);
        /* come out of a random door on the same level */
        var same=ds.filter(function(dd){return Math.abs(dd.y-a.y)<3;});
        var pick=same.length?same[Math.floor(rng()*same.length)]:a.doorRef;
        a.doorIx=ds.indexOf(pick);a.doorRef=pick;
        a.x=pick.x;a.y=pick.y;a.mode='exiting';a.enterT=0;
        openDoor(a.d,a.doorIx,1.5);}
      return;}
    if(a.mode==='exiting'){a.enterT+=dt;
      a.x+=a.face*dt*20;
      if(a.enterT>=0.5){a.mode='idle';a.wait=0.5+rng()*2.5;a.doorRef=null;}
      return;}
    if(a.mode==='walk'||a.mode==='work'||a.mode==='idle'){
      if(a.doorRef){ /* arrived at the target door */
        if(a.mode!=='walk'&&Math.abs(a.x-a.doorRef.x)<5&&Math.abs(a.y-a.doorRef.y)<3){
          a.mode='entering';a.enterT=0;openDoor(a.d,a.doorIx,1.4);}
        else if(a.mode==='work'){a.doorRef=null;} /* re-posted: drop the trip */
        return;}
      if(a.doorCd==null)a.doorCd=6+rng()*22;
      a.doorCd-=dt;
      if(a.doorCd>0)return;
      a.doorCd=14+rng()*26;
      /* mostly citizens/wanderers; crew slip away rarely */
      var chance=a.kind==='crew'||a.kind==='gov'?0.25:1;
      if(rng()>chance)return;
      var ds2=doorsOf(a.d);if(!ds2.length)return;
      var lvl=ds2.filter(function(dd){return Math.abs(dd.y-a.y)<3;});
      if(!lvl.length)return;
      var door=lvl[Math.floor(rng()*lvl.length)];
      var gr=graphFor(a.d),best=null,bd=1e9;
      for(var nk in gr.nodes){var n=gr.nodes[nk];
        if(Math.abs(n[1]-door.y)<3){var dd2=Math.abs(n[0]-door.x);
          if(dd2<bd){bd=dd2;best=nk;}}}
      if(best&&routeTo(a,best,[door.x,door.y])){
        a.doorRef=door;a.doorIx=ds2.indexOf(door);}}});
  /* sparse idle life: a door somewhere in the viewed district
     opens and closes with nobody passing — rarely */
  idleDoorT-=dt;
  if(idleDoorT<=0){idleDoorT=9;
    if(viewD&&viewD!=='home'&&!cityView&&districtOpen(districtById(viewD),totals().freed)){
      var vds=doorsOf(viewD);
      if(vds.length&&Math.random()<0.10)
        openDoor(viewD,Math.floor(Math.random()*vds.length),1.3);}}}
function drawDoor(door,ix,X,Y,sx,sy,S){var st=doorState[doorKey(viewD,ix)];
  var o=st?st.o:0;if(o<=0.02)return;
  var x0=X(door.x-door.w/2),x1=X(door.x+door.w/2),yT=Y(door.y-door.h),yB=Y(door.y);
  ctx.save();
  /* dark interior where the painted door stood */
  ctx.fillStyle='#120a05';ctx.fillRect(x0,yT,x1-x0,yB-yT);
  var glow=ctx.createLinearGradient(0,yT,0,yB);
  glow.addColorStop(0,'rgba(255,166,66,'+(0.20*o).toFixed(2)+')');
  glow.addColorStop(1,'rgba(255,166,66,0)');
  ctx.fillStyle=glow;ctx.fillRect(x0,yT,x1-x0,yB-yT);
  /* warm spill on the floor line */
  ctx.fillStyle='rgba(255,170,80,'+(0.16*o).toFixed(2)+')';
  ctx.beginPath();ctx.ellipse(X(door.x),yB,(x1-x0)*0.72,3.2*sy,0,0,7);ctx.fill();
  /* the leaf, swung inward on its hinge(s) */
  ctx.fillStyle=door.metal?'#4c443c':'#6e4a2a';
  ctx.strokeStyle='rgba(20,10,4,.85)';ctx.lineWidth=Math.max(1,1.2*S);
  function leaf(hx,dir,wFull){var lw=wFull*(1-o*0.84);
    ctx.beginPath();
    ctx.moveTo(hx,yT);ctx.lineTo(hx+dir*lw,yT+(yB-yT)*0.05*o);
    ctx.lineTo(hx+dir*lw,yB);ctx.lineTo(hx,yB);ctx.closePath();
    ctx.fill();ctx.stroke();}
  if(door.dbl){leaf(x0,1,(x1-x0)/2);leaf(x1,-1,(x1-x0)/2);}
  else leaf(x0,1,x1-x0);
  ctx.restore();}
function drawDistrict(W,H,now){var sx=W/844,sy=H/390,S=Math.min(sx,sy);
  var d=districtById(viewD),t=totals(),open2=districtOpen(d,t.freed);
  ctx.fillStyle='#0d0a07';ctx.fillRect(0,0,W,H);
  function X(x){return (x-camX)*sx;}function Y(y){return y*sy;}
  var img=districtImgs[d.id];
  if(img&&img!=='loading'&&img.naturalWidth){
    var dispW=390*(img.naturalWidth/img.naturalHeight);
    ctx.drawImage(img,X(0),0,dispW*sx,H);}
  else{ctx.fillStyle='#241a12';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#ffe9c4';ctx.font='bold '+(15*S)+'px "Share Tech Mono",monospace';
    ctx.textAlign='center';ctx.fillText(d.name,W/2,H/2);}
  /* ground lines per level so feet read on the plate —
     v437: the district's own measured levels, not Home's */
  var gr2=graphFor(d.id),lvYs=[];
  for(var nk2 in gr2.nodes){var ny=gr2.nodes[nk2][1];
    if(lvYs.indexOf(ny)<0)lvYs.push(ny);}
  ctx.fillStyle='rgba(0,0,0,.18)';
  lvYs.forEach(function(y){ctx.fillRect(0,Y(y),W,3*sy);});
  if(open2){
    var wW=gr2.w,gY=lvYs[lvYs.length-1]+12;
    drawPiece(pieceImgs.gate,X(150),Y(gY),118*S,S);
    drawPiece(pieceImgs.gate,X(wW-150),Y(gY),118*S,S);
    if(d.id==='engineering')drawPiece(pieceImgs.vaultdoor,X(820),Y(150),128*S,S);
    if(d.id==='yards')drawPiece(pieceImgs.scaffold,X(1330),Y(318),120*S,S);
    /* v437: the Hall's new plate paints its own arch + banners —
       the sliced set pieces are no longer overlaid there. */
    /* v437: open-state doors over the painted shut doors */
    (d.doors||[]).forEach(function(door,ix){drawDoor(door,ix,X,Y,sx,sy,S);});
    var sorted=agents.filter(function(a){return a.d===viewD&&a.mode!=='inside';})
      .sort(function(a,b){return a.y-b.y;});
    sorted.forEach(function(a){var crop;
      if(a.kind==='crew'){var c=CREWS.filter(function(x){return x.id===a.crew;})[0];
        crop=c.crops[(a.slot+(a.mode==='work'?Math.floor(a.workT/1.4):0))%c.crops.length];}
      else crop=LIFE_CROPS[(a.slot*2+a.seed)%LIFE_CROPS.length];
      var bob=0;
      if(!reduced&&a.mode==='walk')bob=-Math.abs(Math.sin(now*9+a.seed))*2.2*S;
      else if(!reduced&&a.mode==='work')bob=Math.sin(now*2.2+a.seed)*0.5*S;
      var opt=null;
      if(a.kind==='crew'){var cc=CREWS.filter(function(x){return x.id===a.crew;})[0];
        if(cc)opt={ring:cc.trim};}
      else if(a.kind==='gov')opt={ring:'#ffd76a'};
      else if(a.kind==='civilian')opt={dim:true};
      if(a.mode==='entering'||a.mode==='exiting'){ /* v437 door pass */
        var ph=a.mode==='entering'?a.enterT/0.5:1-a.enterT/0.5;
        opt=opt||{};opt.scale=1-ph*0.85;opt.alpha=1-ph*0.55;bob=0;}
      drawFig(crop,X(a.x),a.y*sy,(d.figH||levelH(a.y))*S,a.face<0,bob,opt);});
  }else{
    /* locked: fog + name + unlock number — the visible goal.
       The NEXT district also shows the Builders' scaffolding. */
    ctx.fillStyle='rgba(5,7,9,.60)';ctx.fillRect(0,0,W,H);
    var fg=ctx.createLinearGradient(0,0,0,H);
    fg.addColorStop(0,'rgba(120,125,130,.20)');fg.addColorStop(.5,'rgba(120,125,130,.05)');
    fg.addColorStop(1,'rgba(120,125,130,.22)');
    ctx.fillStyle=fg;ctx.fillRect(0,0,W,H);
    if(nextDistrict(t.freed)&&nextDistrict(t.freed).id===d.id)
      drawPiece(pieceImgs.scaffold,X(880),Y(322),132*S,S);
    ctx.textAlign='center';
    /* v437: light text on a dark translucent backdrop — the
       brown-on-brown description was unreadable */
    var nmT='🔒 '+d.name,
      unT=d.id==='spare'?'FOGGED GROUND — NOT YET NAMED':
      'OPENS AT '+fmt(d.unlock)+' FREED · '+fmt(Math.max(0,d.unlock-t.freed))+' TO GO';
    ctx.font='bold '+(21*S)+'px "Share Tech Mono",monospace';
    var bw1=ctx.measureText(nmT).width;
    /* long blurbs (Bays/Defense) overflowed the screen at 11.5 —
       shrink the blurb font until it fits, then size the box */
    var bfs=11.5;
    ctx.font=(bfs*S)+'px "Share Tech Mono",monospace';
    while(ctx.measureText(d.blurb).width>W-130&&bfs>8.5){bfs-=0.5;
      ctx.font=(bfs*S)+'px "Share Tech Mono",monospace';}
    var bw2=ctx.measureText(d.blurb).width;
    var bw=Math.min(W*0.96,Math.max(bw1,bw2)+36*S);
    ctx.fillStyle='rgba(3,10,7,.78)';
    ctx.fillRect(W/2-bw/2,H*0.40-32*S,bw,92*S);
    ctx.strokeStyle='rgba(70,255,122,.35)';ctx.lineWidth=1;
    ctx.strokeRect(W/2-bw/2,H*0.40-32*S,bw,92*S);
    ctx.fillStyle='#ffe9c4';ctx.font='bold '+(21*S)+'px "Share Tech Mono",monospace';
    ctx.fillText(nmT,W/2,H*0.40);
    ctx.fillStyle='#ffb340';ctx.font='bold '+(14*S)+'px "Share Tech Mono",monospace';
    ctx.fillText(unT,W/2,H*0.40+26*S);
    ctx.fillStyle='rgba(255,233,196,.92)';ctx.font=(bfs*S)+'px "Share Tech Mono",monospace';
    ctx.fillText(d.blurb,W/2,H*0.40+48*S);}
  /* district name, bottom-left — v437: stacked above the REAL
     minimap + bottom bar heights (the fixed 88*S offset slid
     under the tabs on SE) */
  var barEl2=document.getElementById('b7bBar');
  var stackH=(barEl2?barEl2.offsetHeight:44)+(minimapEl?minimapEl.offsetHeight:38)+12;
  var ly=H-stackH-20*S;
  ctx.textAlign='left';ctx.fillStyle='rgba(2,14,10,.82)';
  var nm=d.name+(open2?'':' · LOCKED');
  ctx.font='bold '+(12*S)+'px "Share Tech Mono",monospace';
  var nw=ctx.measureText(nm).width+16;
  ctx.fillRect(6,ly,nw,20*S);ctx.strokeStyle='rgba(70,255,122,.5)';
  ctx.strokeRect(6,ly,nw,20*S);
  ctx.fillStyle='#d6ffe0';ctx.fillText(nm,14,ly+14*S);
  var vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.42,W/2,H/2,Math.max(W,H)*0.74);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.30)');
  ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  if(state.virus.stage===2){ctx.fillStyle='rgba(255,40,60,.08)';ctx.fillRect(0,0,W,H);}}
var cityTiles=[],cityBackRect=null;
function drawCity(W,H,now){ctx.fillStyle='#070503';ctx.fillRect(0,0,W,H);
  /* v436 fit: the grid starts BELOW the top bar — at y=0 the
     first row's name labels hid behind the FREED chips.
     v437: the grid also ENDS above the minimap + bottom bar —
     the bottom row used to run behind the district tabs. */
  var t=totals(),cols=4,rows=2,topPad=Math.round(H*0.19),
    botPad=Math.round(H*0.24),cw=W/cols,ch=(H-topPad-botPad)/rows;
  cityTiles=[];
  DISTRICTS.forEach(function(d,i){var cx=(i%cols)*cw,cy=topPad+Math.floor(i/cols)*ch;
    cityTiles.push({x:cx+2,y:cy+2,w:cw-4,h:ch-4,id:d.id});
    var open2=districtOpen(d,t.freed);
    var img=d.id==='home'?bgCv:districtImgs[d.id];
    if(img&&img!=='loading'&&img.naturalWidth){
      /* cover-fit the plate into the cell */
      var ia=img.naturalWidth/img.naturalHeight,ca=cw/ch,sw2,sh2;
      if(ia>ca){sh2=ch;sw2=ch*ia;}else{sw2=cw;sh2=cw/ia;}
      ctx.save();ctx.beginPath();ctx.rect(cx+2,cy+2,cw-4,ch-4);ctx.clip();
      ctx.drawImage(img,cx+(cw-sw2)/2,cy+(ch-sh2)/2,sw2,sh2);ctx.restore();}
    else{ctx.fillStyle='#1c150e';ctx.fillRect(cx+2,cy+2,cw-4,ch-4);}
    if(!open2){ctx.fillStyle='rgba(5,7,9,.62)';ctx.fillRect(cx+2,cy+2,cw-4,ch-4);}
    var here=d.id===viewD;
    ctx.strokeStyle=here?'#37e0ff':(open2?'rgba(70,255,122,.55)':'rgba(140,120,90,.4)');
    ctx.lineWidth=here?2.5:1;
    ctx.strokeRect(cx+2,cy+2,cw-4,ch-4);ctx.lineWidth=1;
    ctx.textAlign='left';ctx.fillStyle='rgba(2,14,10,.85)';
    ctx.font='bold 11px "Share Tech Mono",monospace';
    var nm=d.name+(open2?'':' · '+fmt(d.unlock));
    var tw2=ctx.measureText(nm).width+12;
    ctx.fillRect(cx+6,cy+6,tw2,17);
    ctx.fillStyle=open2?'#d6ffe0':'#c9a86a';ctx.fillText(nm,cx+12,cy+19);
    if(here){ctx.fillStyle='rgba(8,50,60,.92)';
      var ht='▼ YOU ARE HERE';ctx.font='bold 11px "Share Tech Mono",monospace';
      var hw2=ctx.measureText(ht).width+12;
      ctx.fillRect(cx+6,cy+ch-27,hw2,17);
      ctx.fillStyle='#7ce7ff';ctx.fillText(ht,cx+12,cy+ch-14);}});
  /* v437: a real BACK control (tap targets are hit-tested in
     the canvas pointerup handler; a tile tap goes TO that tile).
     It sits in the hint strip BELOW the grid — above the grid it
     hid behind the DOM top bar. */
  cityBackRect={x:W-116,y:topPad+rows*ch+4,w:108,h:24};
  ctx.fillStyle='rgba(6,32,22,.95)';ctx.fillRect(cityBackRect.x,cityBackRect.y,108,24);
  ctx.strokeStyle='rgba(70,255,122,.7)';ctx.strokeRect(cityBackRect.x,cityBackRect.y,108,24);
  ctx.textAlign='center';ctx.fillStyle='#d6ffe0';
  ctx.font='bold 12px "Share Tech Mono",monospace';
  ctx.fillText('✕ BACK',cityBackRect.x+54,cityBackRect.y+16);
  ctx.fillStyle='rgba(2,14,10,.88)';
  var hint='PG — YOUR CITY · TAP A DISTRICT TO GO THERE';
  ctx.font='bold 12px "Share Tech Mono",monospace';
  var hw=ctx.measureText(hint).width+18;
  ctx.fillRect((W-hw)/2,topPad+rows*ch+8,hw,20);
  ctx.fillStyle='#ffd76a';ctx.fillText(hint,W/2,topPad+rows*ch+22);}
function drawWorld(W,H,now){
  if(cityView){drawCity(W,H,now);return;}
  if(viewD!=='home'){drawDistrict(W,H,now);return;}
  var sx=W/844,sy=H/390,S=Math.min(sx,sy);
  if(bgCv){/* v427 target plate: detailed industrial PG, live
     NPCs/UI over it. Affine maps plate floors to world feet. */
    ctx.fillStyle='#050806';ctx.fillRect(0,0,W,H);
    ctx.drawImage(bgCv,0,BG_PLATE.top*sy,W,BG_PLATE.h*sy);
    var pulse2=reduced?1:(0.82+0.18*Math.sin(now*3));
    if(sheetCv){drawFig(FX.battery,140*sx,128*sy,18*S*pulse2,false,0);
      drawFig(FX.shield,712*sx,128*sy,26*S*pulse2,false,0);
      drawFig(FX.heal,700*sx,220*sy,22*S*pulse2,false,0);
      if(state.virus.stage>0)drawFig(FX.virus,422*sx,92*sy,42*S*pulse2,false,0);}
    var sorted2=agents.slice().sort(function(a,b){return a.y-b.y;});
    sorted2.forEach(function(a){var crop;
      if(a.kind==='crew'){var c=CREWS.filter(function(x){return x.id===a.crew;})[0];
        crop=c.crops[(a.slot+(a.mode==='work'?Math.floor(a.workT/1.4):0))%c.crops.length];}
      else crop=LIFE_CROPS[(a.slot*2+a.seed)%LIFE_CROPS.length];
      var bob=0;
      if(!reduced&&a.mode==='walk')bob=-Math.abs(Math.sin(now*9+a.seed))*2.2*S;
      else if(!reduced&&a.mode==='work')bob=Math.sin(now*2.2+a.seed)*0.5*S;
      var opt=null;
      if(a.kind==='crew'){var cc=CREWS.filter(function(x){return x.id===a.crew;})[0];
        if(cc)opt={ring:cc.trim};}
      else if(a.kind==='civilian')opt={dim:true};
      drawFig(crop,a.x*sx,a.y*sy,levelH(a.y)*S,a.face<0,bob,opt);});
    var vg2=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.42,W/2,H/2,Math.max(W,H)*0.74);
    vg2.addColorStop(0,'rgba(0,0,0,0)');vg2.addColorStop(1,'rgba(0,0,0,.22)');
    ctx.fillStyle=vg2;ctx.fillRect(0,0,W,H);
    if(state.virus.stage===2){ctx.fillStyle='rgba(255,40,60,.08)';ctx.fillRect(0,0,W,H);}
    return;}
  function X(x){return x*sx;}function Y(y){return y*sy;}
  function R(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(X(x),Y(y),w*sx,h*sy);}
  function L(x1,y1,x2,y2,col,lw){ctx.strokeStyle=col;ctx.lineWidth=(lw||2)*S;
    ctx.beginPath();ctx.moveTo(X(x1),Y(y1));ctx.lineTo(X(x2),Y(y2));ctx.stroke();}
  function circ(x,y,r,col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(X(x),Y(y),r*S,0,7);ctx.fill();}
  var gr=ctx.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2b2118');gr.addColorStop(.55,'#3a2c1e');gr.addColorStop(1,'#1c2a30');
  ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
  /* cave rock + distant homes */
  ctx.fillStyle='#241a12';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(W,0);ctx.lineTo(W,Y(26));
  for(var rx=844;rx>=0;rx-=64)ctx.lineTo(X(rx),Y(20+((rx*7)%22)));ctx.lineTo(0,Y(30));ctx.closePath();ctx.fill();
  for(var i=0;i<46;i++){var wx=(i*97)%830+8,wy=44+((i*53)%250);
    if(wy>120&&wy<140)continue;var fl=reduced?1:(0.82+0.18*Math.sin(now*1.7+i*1.3));
    R(wx,wy,5,7,i%3?'rgba(255,190,90,'+(0.5*fl).toFixed(2)+')':'rgba(255,220,150,'+(0.75*fl).toFixed(2)+')');}
  /* station rooms (back walls) — v425: crew trim line, beam
     rivets, ambient shading where the wall meets the floor */
  function room(x,y,w,h,wall,trim){R(x,y,w,h,wall);R(x,y,w,5,'#171008');
    if(trim)R(x,y+5,w,3,trim);
    for(var rv=x+10;rv<x+w-6;rv+=18)circ(rv,y+2.5,1.2,'rgba(230,200,145,.55)');
    var sg2=ctx.createLinearGradient(0,Y(y+h-18),0,Y(y+h));
    sg2.addColorStop(0,'rgba(0,0,0,0)');sg2.addColorStop(1,'rgba(0,0,0,.34)');
    ctx.fillStyle=sg2;ctx.fillRect(X(x),Y(y+h-18),w*sx,18*sy);
    L(x,y+h,x+w,y+h,'#0f0a06',3);}
  room(28,60,230,72,'#4a3826','#ffb340');room(302,60,240,72,'#3e3428','#ff8c5a');room(592,60,232,72,'#42362a','#cfd4d8');
  room(28,160,264,72,'#453322','#c98d5f');room(330,160,215,72,'#4d3a28','#8a7355');room(585,160,239,72,'#463a2c','#ff7a6b');
  /* POWER: solar + batteries + pipes */
  for(i=0;i<3;i++){ctx.save();ctx.translate(X(52+i*46),Y(92));ctx.rotate(-.32);
    ctx.fillStyle='#1d3a5f';ctx.fillRect(-20*S,-13*S,40*S,26*S);
    ctx.strokeStyle='#7fb2e5';ctx.lineWidth=S;ctx.strokeRect(-20*S,-13*S,40*S,26*S);
    ctx.beginPath();ctx.moveTo(-20*S,0);ctx.lineTo(20*S,0);ctx.moveTo(0,-13*S);ctx.lineTo(0,13*S);ctx.stroke();ctx.restore();}
  for(i=0;i<4;i++){R(196+i*15,96,12,34,'#2c2c30');
    R(198+i*15,100,8,20,(!reduced&&Math.sin(now*2.4+i*1.7)<0)?'#8a5f1d':'#ffb340');}
  L(40,72,250,72,'#8a5a33',4);L(250,72,250,96,'#8a5a33',4);
  /* SHIP: switchboard + desks + monitors */
  R(452,74,76,44,'#2e2a26');for(i=0;i<12;i++)circ(462+(i%6)*12,84+Math.floor(i/6)*16,2.4,i%2?'#46ff7a':'#ffb340');
  for(i=0;i<3;i++){R(322+i*44,108,38,8,'#5a4630');R(328+i*44,88,26,18,'#12303a');R(331+i*44,91,20,12,'#37b6d9');}
  /* SECURITY: gate + tower */
  R(612,78,86,54,'#33302c');for(i=0;i<7;i++)L(620+i*12,80,620+i*12,130,'#9aa0a6',2.5);
  R(748,52,44,80,'#4a3b2a');ctx.fillStyle='#241a12';ctx.beginPath();
  ctx.moveTo(X(742),Y(54));ctx.lineTo(X(770),Y(38));ctx.lineTo(X(798),Y(54));ctx.closePath();ctx.fill();
  R(758,62,24,18,(!reduced&&Math.sin(now*1.8)<-0.4)?'#c9a24d':'#ffd98a');for(i=0;i<4;i++)R(706+i*11,120,10,12,'#7a6a4a');
  /* BUILDERS: scaffold + lumber + half wall */
  for(i=0;i<4;i++)L(48+i*44,172,48+i*44,230,'#8a6a42',3);
  L(42,186,186,186,'#8a6a42',3);L(42,208,186,208,'#8a6a42',3);L(48,230,92,186,'#6e5433',2);L(136,230,180,186,'#6e5433',2);
  for(i=0;i<4;i++)R(196,218-i*7,58,6,'#a97c4c');
  for(i=0;i<5;i++)for(var j=0;j<3;j++)R(258+j*11+(i%2)*5,222-i*8,10,7,'#9c8d7a');
  /* HOMES / STALLS */
  for(i=0;i<3;i++){var hx=348+i*68;R(hx,182,52,50,'#54402c');R(hx+16,198,20,34,'#2a1c10');
    ctx.fillStyle=i%2?'#7a4a2e':'#5f6e46';ctx.beginPath();ctx.moveTo(X(hx-4),Y(184));
    ctx.lineTo(X(hx+26),Y(168));ctx.lineTo(X(hx+56),Y(184));ctx.closePath();ctx.fill();R(hx+3,185,16,16,'rgba(255,190,90,.16)');R(hx+6,188,10,10,'#ffd98a');}
  /* MEDICS: clinic tent + beds + cross */
  ctx.fillStyle='#8a7a5c';ctx.beginPath();ctx.moveTo(X(600),Y(196));ctx.lineTo(X(700),Y(164));
  ctx.lineTo(X(812),Y(196));ctx.lineTo(X(812),Y(232));ctx.lineTo(X(600),Y(232));ctx.closePath();ctx.fill();
  R(612,198,188,34,'#6e604a');for(i=0;i<3;i++){R(626+i*58,216,44,7,'#cfd8dc');R(626+i*58,223,5,9,'#666');R(665+i*58,223,5,9,'#666');}
  R(748,172,10,30,'#d33');R(738,182,30,10,'#d33');
  /* v425: station signs painted on the buildings themselves,
     in each crew's trim colour — the DOM markers carry the
     live counts, the signs carry the place */
  function sign(cx,cy,label,trim){var wpx=label.length*8.4+16;
    ctx.fillStyle='rgba(18,12,6,.88)';ctx.fillRect(X(cx-wpx/2),Y(cy-8),wpx*sx,16*sy);
    ctx.strokeStyle=trim;ctx.lineWidth=1.6*S;ctx.strokeRect(X(cx-wpx/2),Y(cy-8),wpx*sx,16*sy);
    ctx.fillStyle=trim;ctx.font='bold '+(11*S)+'px "Share Tech Mono",monospace';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,X(cx),Y(cy+0.5));}
  CREWS.forEach(function(c){sign(c.at[0],c.at[1]<180?68:172,c.short,c.trim);});
  /* platforms / walkways / dock */
  function slab(y){R(14,y,816,10,'#5c5148');R(14,y,816,3,'#a08b6d');R(14,y+10,816,7,'#33291f');
    for(var sx2=60;sx2<830;sx2+=46)L(sx2,y+3,sx2,y+10,'rgba(0,0,0,.28)',1);
    L(120,y+4,138,y+7,'rgba(0,0,0,.3)',1);L(560,y+5,576,y+3,'rgba(0,0,0,.3)',1);
    for(var px=40;px<830;px+=92)L(px,y+17,px-10,y+34,'#2a2018',4);}
  slab(132);slab(232);slab(318);
  /* dock planks: seams + nail dots over the dock slab */
  for(var dp=30;dp<830;dp+=26){L(dp,318,dp,328,'rgba(30,20,10,.35)',1.2);
    circ(dp+13,323,1.1,'rgba(20,12,6,.6)');}
  /* railings */
  [132,232,318].forEach(function(y){L(18,y-16,826,y-16,'rgba(190,160,110,.55)',1.6);
    for(var px=24;px<826;px+=42)L(px,y-16,px,y,'rgba(190,160,110,.4)',1.2);});
  /* stairs between levels (the graph edges NPCs use) */
  [['aS1','bS1'],['aS2','bS2'],['bStairDock1','dS1'],['bStairDock2','dS2']].forEach(function(e){
    var a=WORLD.nodes[e[0]],b=WORLD.nodes[e[1]];
    for(var st=0;st<=8;st++){var t=st/8;L(a[0]+(b[0]-a[0])*t-9,a[1]+(b[1]-a[1])*t,
      a[0]+(b[0]-a[0])*t+9,a[1]+(b[1]-a[1])*t,'#8a7355',2.4);}
    L(a[0]-11,a[1]-14,b[0]-11,b[1]-14,'#c9a86a',2);L(a[0]+11,a[1]-14,b[0]+11,b[1]-14,'#c9a86a',2);});
  /* string lights + lamps */
  for(i=0;i<26;i++){var lx=30+i*32,ly=148+Math.sin(i*1.2)*5;circ(lx,ly,2.2,'rgba(255,205,110,.9)');}
  /* one stack wisp over the Power room — PG is lived-in */
  for(var sw=0;sw<3;sw++){var sAge=reduced?(sw*14):((now*9+sw*14)%42);
    var sAl=Math.max(0,0.20*(1-sAge/42));if(sAl<=0)continue;
    ctx.fillStyle='rgba(205,195,180,'+sAl.toFixed(2)+')';
    ctx.beginPath();ctx.ellipse(X(254+sAge*0.35+Math.sin(now+sw)*2),Y(46-sAge),(7+sAge*0.22)*S,4.5*S,0,0,7);ctx.fill();}
  for(i=0;i<7;i++){var px2=70+i*118;L(px2,318,px2,292,'#222',3);
    var lg=reduced?0.13:(0.12+0.04*Math.sin(now*3+px2));
    circ(px2,289,10,'rgba(255,217,138,'+lg.toFixed(2)+')');circ(px2,289,4,'#ffd98a');}
  /* water + boat */
  var wg=ctx.createLinearGradient(0,Y(328),0,H);wg.addColorStop(0,'#1d4a56');wg.addColorStop(1,'#0d2733');
  ctx.fillStyle=wg;ctx.fillRect(0,Y(328),W,H-Y(328));
  ctx.strokeStyle='rgba(150,220,235,.5)';ctx.lineWidth=1.4*S;
  for(i=0;i<9;i++){ctx.beginPath();var wy2=336+i*6;
    for(var wx2=0;wx2<=844;wx2+=28)ctx.lineTo(X(wx2),Y(wy2+Math.sin(wx2/40+now*1.6+i)*1.6));ctx.stroke();}
  /* drifting shimmer glints on the water */
  ctx.strokeStyle='rgba(190,235,245,.55)';ctx.lineWidth=1.4*S;
  for(i=0;i<12;i++){var gx2=((i*149+now*26*(1+(i%3)))%860)-8,gy2=334+(i*37)%46;
    ctx.beginPath();ctx.moveTo(X(gx2),Y(gy2));ctx.lineTo(X(gx2+9),Y(gy2));ctx.stroke();}
  /* props from the sheet, grounded on their level */
  if(sheetCv){PROPS.forEach(function(pr){if(pr.at[1]===318&&pr.h>1.2)return; /* crane/boat drawn by scale below */
    drawFig(pr.crop,X(pr.at[0]),Y(pr.at[1]),levelH(pr.at[1])*pr.h*0.72*S,false,0);});
    drawFig(PROPS[6].crop,X(330),Y(318),64*S,false,0);       /* crane on dock */
    drawFig(PROPS[7].crop,X(745),Y(336),44*S,false,Math.sin(now*1.3)*1.5*S); /* boat on water */
  }
  /* effects at stations */
  var pulse=reduced?1:(0.82+0.18*Math.sin(now*3));
  if(sheetCv){drawFig(FX.battery,X(140),Y(128),20*S*pulse,false,0);
    drawFig(FX.shield,X(712),Y(128),30*S*pulse,false,0);
    drawFig(FX.heal,X(700),Y(228),24*S*pulse,false,0);
    if(!reduced&&Math.sin(now*7)>0.55)drawFig(FX.sparks,X(205),Y(224),22*S,false,0);
    if(state.virus.stage>0)drawFig(FX.virus,X(422),Y(96),46*S*pulse,false,0);}
  /* NPCs: sorted by feet line, constant scale per level */
  var sorted=agents.slice().sort(function(a,b){return a.y-b.y;});
  sorted.forEach(function(a){var crop;
    if(a.kind==='crew'){var c=CREWS.filter(function(x){return x.id===a.crew;})[0];
      crop=c.crops[(a.slot+(a.mode==='work'?Math.floor(a.workT/1.4):0))%c.crops.length];}
    else crop=LIFE_CROPS[(a.slot*2+a.seed)%LIFE_CROPS.length];
    var bob=0;
    if(!reduced&&a.mode==='walk')bob=-Math.abs(Math.sin(now*9+a.seed))*2.2*S;
    else if(!reduced&&a.mode==='work')bob=Math.sin(now*2.2+a.seed)*0.5*S;
    var opt=null;
    if(a.kind==='crew'){var cc=CREWS.filter(function(x){return x.id===a.crew;})[0];
      if(cc)opt={ring:cc.trim};}
    else if(a.kind==='civilian')opt={dim:true};
    drawFig(crop,X(a.x),Y(a.y),levelH(a.y)*S,a.face<0,bob,opt);});
  /* vignette: the world sits in a place, not on a card */
  var vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.42,W/2,H/2,Math.max(W,H)*0.74);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.30)');
  ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  if(state.virus.stage===2){ctx.fillStyle='rgba(255,40,60,.10)';ctx.fillRect(0,0,W,H);}
}
function frame(ts){if(!rootEl)return;
  var dt=Math.min(0.1,lastT?((ts-lastT)/1000):0.016);lastT=ts;
  var t=totals();
  var earned=tickPure(state,dt,t.freed);
  if(earned>0)credit(earned);
  flushBank();
  syncAgents();stepAgents(agents,reduced?dt*0.6:dt,Math.random);
  stepDoors(reduced?dt*0.6:dt);
  var stage=document.getElementById('b7bStage');
  if(stage&&ctx){var r=stage.getBoundingClientRect();
    if(r.width>0){if(canvas.width!==Math.round(r.width)||canvas.height!==Math.round(r.height)){
      canvas.width=Math.round(r.width);canvas.height=Math.round(r.height);positionMarkers();}
    drawWorld(canvas.width,canvas.height,ts/1000);}}
  uiT+=dt;if(uiT>0.25){uiT=0;syncUi();}
  saveT+=dt;if(saveT>5){saveT=0;save();}
  raf=requestAnimationFrame(frame);}
function open(){if(!state)state=load();
  if(!rootEl)build();
  var aw=awayGain(state,Date.now(),totals().freed);
  if(aw.seconds>=60&&aw.earned>=1){credit(aw.earned);
    awayNote='LUNA: while you were away your crews kept working at half rate ('+
      Math.round(aw.seconds/60)+' min counted) and earned +'+fmt(aw.earned)+' DATA. Citizens lived their lives in the districts.';}
  else awayNote=null;
  flushBank();
  var t0=syncCounts();
  if(assigned(state)===0&&t0.freed>0)autoAssign(state,t0.freed,capacity(pgNow(t0)),capMapNow(t0));
  viewD=districtById(state.view||'home').id; /* locked districts may be VIEWED (fogged) — that is the visible goal */
  camX=0;cityView=false;loadDistrictAssets();
  rootEl.className='b7b-root open';sel=sel||'power';
  if(hintEl)hintEl.style.display=state.seenHelp?'none':'block';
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
