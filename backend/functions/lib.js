/* XTRIX Freed Developer — pure validation/merge helpers (no Firebase here,
   so they can be unit-tested with plain node). */
"use strict";
const CATEGORIES=["bug","floor","agent","ability","story","controls","sound","other"];
const STATUSES=["pending","approved","rejected","shipped"];
const FLOORS={1:"OFFICE",2:"SECURITY",3:"SERVERS",4:"LOBBY"};
function clampStr(v,max){
  if(typeof v!=="string")return "";
  return v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,"").trim().slice(0,max);
}
function looksLikeEmail(s){return /[^\s@]+@[^\s@]+\.[^\s@]{2,}/.test(String(s||""));}
function sanitizeSave(input){
  const d=(input&&typeof input==="object")?input:{};
  const unlocked=Array.isArray(d.unlocked)
    ? [...new Set(d.unlocked.filter(n=>Number.isInteger(n)&&n>=1&&n<=4))] : [];
  if(!unlocked.includes(1))unlocked.push(1);
  unlocked.sort();
  const best={};
  if(d.best&&typeof d.best==="object"){
    for(const id of [1,2,3,4,5]){
      const b=d.best[id]||d.best[String(id)];
      if(b&&isFinite(b.time)&&isFinite(b.score)){
        best[String(id)]={time:Math.max(0,Math.min(86400,Number(b.time))),
          score:Math.max(0,Math.min(100000,Math.round(Number(b.score))))};
      }
    }
  }
  const s=(d.settings&&typeof d.settings==="object")?d.settings:{};
  const settings={};
  if(s.runner==="runnerM"||s.runner==="runnerF")settings.runner=s.runner;
  for(const k of ["music","sfx","vibration","liveOperator"])
    if(typeof s[k]==="boolean")settings[k]=s[k];
  const boards={};
  if(d.boards&&typeof d.boards==="object"){
    for(const k of Object.keys(d.boards)){
      const n=Number(k);
      if(Number.isInteger(n)&&n>=1&&n<=20&&d.boards[k]===true)boards[String(n)]=true;
    }
  }
  const flags={};
  if(d.flags&&typeof d.flags==="object"){
    for(const k of Object.keys(d.flags))
      if(/^[a-zA-Z0-9_-]{1,48}$/.test(k)&&d.flags[k]===true)flags[k]=true;
  }
  const scores={};
  if(d.scores&&typeof d.scores==="object"){
    for(const id of [1,2,3,4,5]){
      const b=d.scores[id]||d.scores[String(id)];
      if(b&&isFinite(b.time)&&isFinite(b.score)&&Number(b.time)>0){
        scores[String(id)]={time:Math.min(86400,Number(b.time)),
          score:Math.max(0,Math.min(100000,Math.round(Number(b.score))))};
      }
    }
  }
  if(boards["1"]&&!scores["1"]){
    const cand=[best["4"],best["3"],best["2"],best["1"]].filter(Boolean);
    if(cand.length)scores["1"]={time:Math.min(...cand.map(b=>b.time)),
      score:Math.max(...cand.map(b=>b.score))};
  }
  const pp=(d.profile&&typeof d.profile==="object")?d.profile:{};
  let gamertag=typeof pp.gamertag==="string"?pp.gamertag.replace(/\s+/g," ").trim().slice(0,24):"";
  if(!/^[A-Za-z0-9 _-]{2,24}$/.test(gamertag))gamertag="";
  const profile={gamertag,showGamertag:pp.showGamertag===true&&!!gamertag,
    updatedAt:isFinite(pp.updatedAt)?Math.max(0,Number(pp.updatedAt)):0};
  const wipedAt=isFinite(d.wipedAt)?Math.max(0,Number(d.wipedAt)):0;
  const progress=cleanProgress({boards,scores,unlocked,progress:d.progress});
  return {v:1,unlocked,best,scores,boards,flags,wipedAt,settings,profile,progress};
}
/* Progress (v305): highest board completed + level reached in
   the current board. Monotonic, derived from boards/scores so
   legacy saves show real progress immediately. */
function cleanProgress(d){
  const boards=(d&&d.boards)||{},scores=(d&&d.scores)||{};
  let highest=0;
  for(const n of [1,2,3,4,5])if(boards[n]===true||boards[String(n)]===true||scores[n]||scores[String(n)])highest=Math.max(highest,n);
  let cur=1;while(cur<=5&&(boards[cur]===true||boards[String(cur)]===true||scores[cur]||scores[String(cur)]))cur++;
  if(cur>5)cur=5;
  let lvl=1;
  if(cur===1&&Array.isArray(d&&d.unlocked)&&d.unlocked.length)
    lvl=Math.max(1,...d.unlocked.filter(n=>Number.isInteger(n)&&n>=1&&n<=4));
  const p=(d&&d.progress&&typeof d.progress==="object")?d.progress:{};
  if(Number.isInteger(p.highestCompleted))highest=Math.max(highest,Math.min(5,Math.max(0,p.highestCompleted)));
  if(Number.isInteger(p.board)&&p.board>=1&&p.board<=5&&Number.isInteger(p.level)&&p.level>=1){
    const pl=Math.min(9,p.level);
    if(p.board>cur||(p.board===cur&&pl>lvl)){cur=p.board;lvl=pl;}}
  if(highest===5){cur=5;lvl=Math.max(lvl,5);}
  return {board:cur,level:lvl,highestCompleted:highest};
}
function progressRank(p){return (p?p.board*100+p.level:0);}
const ALL_BOARDS=[1,2,3,4,5];
function allBoardsDone(save){
  const b=save&&save.boards;
  return !!(b&&ALL_BOARDS.every(n=>b[n]===true||b[String(n)]===true));
}
/* Freed/developer only after ALL levels. A stored freed flag from
   the old Board-1 rule is not effective until Boards 1-5 are done;
   server-verified admin keeps access. Name is preserved in the
   doc and returns on legitimate completion. */
function effectiveFreed(data,isAdmin){
  return !!(data&&data.freed&&(isAdmin||allBoardsDone(data.save)));
}
/* Union merge: never wipes progress from either side. `incoming`
   settings win (the device the player is on right now). */
function mergeSave(existing,incoming){
  const a=sanitizeSave(existing),b=sanitizeSave(incoming);
  /* Wipe tombstone wins outright (client v235 parity): a sign-in
     score capture must never resurrect wiped progress. */
  if(a.wipedAt>b.wipedAt)return a;
  if(b.wipedAt>a.wipedAt)return b;
  const best={};
  for(const id of new Set([...Object.keys(a.best),...Object.keys(b.best)])){
    const x=a.best[id],y=b.best[id];
    best[id]=!x?y:!y?x:{time:Math.min(x.time,y.time),score:Math.max(x.score,y.score)};
  }
  const scores={};
  for(const id of new Set([...Object.keys(a.scores),...Object.keys(b.scores)])){
    const x=a.scores[id],y=b.scores[id];
    scores[id]=!x?y:!y?x:{time:Math.min(x.time,y.time),score:Math.max(x.score,y.score)};
  }
  const profile=(b.profile.updatedAt>=a.profile.updatedAt)?b.profile:a.profile;
  const progress=cleanProgress({boards:{...a.boards,...b.boards},scores,
    unlocked:[...a.unlocked,...b.unlocked],
    progress:progressRank(b.progress)>=progressRank(a.progress)?b.progress:a.progress});
  return {v:1,
    unlocked:[...new Set([...a.unlocked,...b.unlocked])].sort(),
    best,scores,boards:{...a.boards,...b.boards},flags:{...a.flags,...b.flags},
    wipedAt:Math.max(a.wipedAt,b.wipedAt),profile,progress,
    settings:{...a.settings,...b.settings}};
}
function sanitizeFreedName(v){
  const n=clampStr(v,24).replace(/\s+/g," ");
  if(n.length<2||looksLikeEmail(n))return null;
  if(!/^[\p{L}\p{N} _.\-]+$/u.test(n))return null;
  return n;
}
/* Freed claim = completed ALL levels (Boards 1-5) in the merged
   account save. Board 1 alone never claims. Honest limit: board
   completion is client-reported (no server replay), same as the
   rest of progress; this gate stops the Board-1 grant path. */
function validateFreedClaim(save){
  return allBoardsDone(save)?null:"not_all_levels";
}
function validateSuggestion(input){
  const d=(input&&typeof input==="object")?input:{};
  const category=CATEGORIES.includes(d.category)?d.category:null;
  const title=clampStr(d.title,80),details=clampStr(d.details,800);
  if(!category)return {error:"bad_category"};
  if(title.length<3)return {error:"title_too_short"};
  if(details.length<10)return {error:"details_too_short"};
  if(looksLikeEmail(title)||looksLikeEmail(details))return {error:"no_emails"};
  const c=(d.context&&typeof d.context==="object")?d.context:{};
  const floorId=[1,2,3,4].includes(c.floorId)?c.floorId:null;
  return {value:{category,title,details,context:{
    board:"meridian",floorId,floorName:floorId?FLOORS[floorId]:null,
    room:clampStr(c.room,40)||null,spot:clampStr(c.spot,60)||null,
    runner:(c.runner==="runnerM"||c.runner==="runnerF")?c.runner:null}}};
}
/* Admin = approved verified Google accounts, configured at deploy
   time as XTRIX_ADMIN_EMAIL (one address, or comma-separated for
   more approved admins). Addresses are never in the repo and are
   never stored. v332: multi-admin list support. */
function isAdminToken(token,adminEmail){
  if(!token||token.email_verified!==true||typeof token.email!=="string")
    return false;
  const have=token.email.trim().toLowerCase();
  return String(adminEmail||"").split(",")
    .map(x=>x.trim().toLowerCase()).filter(Boolean).includes(have);
}
/* Aggregate admin counts: combined report totals. Individual rows
   are adminPlayers below, same admin-gated action only (v333). "Signed in" = an account document exists
   (the player jacked in with Google at least once and synced).
   Recent activity uses the server lastSeen touch, falling back to
   the older updatedAt for accounts from before lastSeen existed. */
function adminStats(users,now){
  const list=Array.isArray(users)?users:[];
  const at=Number(now)||Date.now(),day=86400000;
  let freed=0,active24h=0,active7d=0,active30d=0,playersWithScores=0,levelsCompleted=0,
    highestScore=0,fastestTime=null,invalidScores=0,noActivityStamp=0,
    new24h=0,new7d=0,freed7d=0;
  /* Per-board aggregate: players with a tracked clear, boards
     completed, top score, fastest clear, average best score.
     Aggregate only — no per-player values leave this helper. */
  const boards={};
  for(const id of [1,2,3,4,5])
    boards[id]={players:0,completed:0,highestScore:0,fastestTime:null,scoreSum:0};
  /* Activity trend: last-seen buckets, newest first. */
  const trend=[0,0,0,0,0,0,0]; /* today,1d,2d,3d,4d,5d,6d ago */
  /* Players by highest board completed (0 = none yet). Aggregate. */
  const playersByHighest={0:0,1:0,2:0,3:0,4:0,5:0};
  for(const u of list){
    if(!u||typeof u!=="object")continue;
    if(effectiveFreed(u,false))freed++;
    const created=Number(u.createdAt||0);
    if(created&&created<=at+300000){
      if(at-created<=day)new24h++;
      if(at-created<=7*day)new7d++;
    }
    const freedAt=Number(u.freedAt||0);
    if(freedAt&&at-freedAt<=7*day&&freedAt<=at+300000)freed7d++;
    const best=u.save&&u.save.best;
    let has=false;
    if(best&&typeof best==="object"){
      for(const k of Object.keys(best)){
        const b=best[k],id=Number(k);
        if(b&&isFinite(b.score)&&isFinite(b.time)&&b.time>0&&b.score>=0){
          has=true;
          if(b.score>highestScore)highestScore=Math.round(b.score);
          if(fastestTime===null||b.time<fastestTime)fastestTime=b.time;
          const bb=boards[id];
          if(bb){bb.players++;bb.scoreSum+=Number(b.score);
            if(b.score>bb.highestScore)bb.highestScore=Math.round(b.score);
            if(bb.fastestTime===null||b.time<bb.fastestTime)bb.fastestTime=b.time;}
        }else invalidScores++;
      }
    }
    if(has)playersWithScores++;
    const done=u.save&&u.save.boards;
    let highest=0;
    if(done&&typeof done==="object")
      for(const k of Object.keys(done))
        if(done[k]===true&&boards[Number(k)]){
          boards[Number(k)].completed++;levelsCompleted++;
          if(Number(k)>highest)highest=Number(k);}
    const prog=u.save&&u.save.progress;
    if(prog&&Number.isFinite(Number(prog.highestCompleted)))
      highest=Math.max(highest,Math.min(5,Math.max(0,Math.round(Number(prog.highestCompleted)))));
    playersByHighest[highest]++;
    const seen=Number(u.lastSeen||u.updatedAt||0);
    if(!seen)noActivityStamp++;
    else if(seen<=at+300000){
      const age=at-seen;
      if(age<=day)active24h++;
      if(age<=7*day)active7d++;
      if(age<=30*day)active30d++;
      const bucket=Math.floor(age/day);
      if(bucket>=0&&bucket<7)trend[bucket]++;
    }else noActivityStamp++;
  }
  for(const id of Object.keys(boards)){
    const bb=boards[id];
    bb.avgScore=bb.players?Math.round(bb.scoreSum/bb.players):0;
    delete bb.scoreSum;
  }
  return {signedIn:list.length,freed,active24h,active7d,active30d,
    new24h,new7d,freed7d,playersWithScores,highestScore,fastestTime,
    levelsCompleted,playersByHighest,
    boards,trend,
    /* Data accuracy: what was excluded or could not be dated. */
    accuracy:{invalidScores,noActivityStamp,
      note:"Scores need a positive time; activity uses server lastSeen (updatedAt fallback). Guests are not counted — signed-in accounts only."}};
}
/* Individual player rows (v333, D.L. 24 Dec): Admin Console only.
   This helper is called ONLY from the admin-gated adminStats action;
   rows never reach players, guests or the public list. Identity is
   what the account itself carries (gamertag/freedName) plus the
   Google email/display name the server looks up by uid for admin.
   No raw save dump: progress, per-board score/time, dates, Freed. */
function adminPlayers(users){
  const list=Array.isArray(users)?users:[];
  const rows=[];
  for(const u of list){
    if(!u||typeof u!=="object")continue;
    const save=(u.save&&typeof u.save==="object")?u.save:{};
    const done=(save.boards&&typeof save.boards==="object")?save.boards:{};
    const best=(save.best&&typeof save.best==="object")?save.best:{};
    const scores=(save.scores&&typeof save.scores==="object")?save.scores:{};
    const boards={};let levelsCompleted=0,topScore=0,fastestTime=null,highest=0;
    for(const id of [1,2,3,4,5]){
      const b=scores[id]||scores[String(id)]||best[id]||best[String(id)];
      const ok=b&&isFinite(b.score)&&isFinite(b.time)&&Number(b.time)>0;
      const completed=done[id]===true||done[String(id)]===true;
      if(completed){levelsCompleted++;highest=Math.max(highest,id);}
      if(ok){topScore=Math.max(topScore,Math.round(Number(b.score)));
        if(fastestTime===null||Number(b.time)<fastestTime)fastestTime=Number(b.time);}
      boards[id]={completed,
        score:ok?Math.max(0,Math.min(100000,Math.round(Number(b.score)))):null,
        time:ok?Math.min(86400,Number(b.time)):null};
    }
    const prog=cleanProgress(save);
    highest=Math.max(highest,prog.highestCompleted);
    const prof=(save.profile&&typeof save.profile==="object")?save.profile:{};
    rows.push({
      id:typeof u.id==="string"?u.id.slice(0,64):"",
      email:looksLikeEmail(u.email)?String(u.email).trim().toLowerCase().slice(0,120):null,
      displayName:clampStr(u.displayName,60)||null,
      gamertag:clampStr(prof.gamertag,24)||null,
      freedName:clampStr(u.freedName,24)||null,
      freed:effectiveFreed(u,false),
      freedAt:Number(u.freedAt)||null,
      createdAt:Number(u.createdAt)||null,
      lastSeen:Number(u.lastSeen||u.updatedAt)||null,
      runner:(save.settings&&(save.settings.runner==="runnerM"||save.settings.runner==="runnerF"))
        ?save.settings.runner:null,
      board:prog.board,level:prog.level,highestCompleted:highest,
      levelsCompleted,topScore,fastestTime,boards});
  }
  rows.sort((a,b)=>(b.lastSeen||0)-(a.lastSeen||0)||b.topScore-a.topScore);
  return rows;
}
/* Pending queue breakdown by type/source/category/status.
   Counts only: titles, names and emails never leave here. */
function pendingBreakdown(suggestions,earlyAccess){
  const byCategory={},bySource={},byStatus={};
  let pending=0,oldestPendingAt=null;
  for(const s of (Array.isArray(suggestions)?suggestions:[])){
    if(!s||typeof s!=="object")continue;
    const st=STATUSES.includes(s.status)?s.status:"other";
    byStatus[st]=(byStatus[st]||0)+1;
    if(st!=="pending")continue;
    pending++;
    const cat=CATEGORIES.includes(s.category)?s.category:"other";
    byCategory[cat]=(byCategory[cat]||0)+1;
    const src=s.source==="elevator-l4"?"elevator feedback":"freed suggestion";
    bySource[src]=(bySource[src]||0)+1;
    const c=Number(s.createdAt||0);
    if(c&&(oldestPendingAt===null||c<oldestPendingAt))oldestPendingAt=c;
  }
  const early={pending:0,approved:0,rejected:0,other:0};
  for(const r of (Array.isArray(earlyAccess)?earlyAccess:[])){
    if(!r||typeof r!=="object")continue;
    if(r.status==="pending")early.pending++;
    else if(r.status==="approved")early.approved++;
    else if(r.status==="rejected")early.rejected++;
    else early.other++;
  }
  return {pending,byCategory,bySource,byStatus,oldestPendingAt,earlyAccess:early};
}
/* Approved early-access bypass: the verified token email must
   match an approved request. Returns a boolean only — the access
   code is never sent, stored here, or exposed to the client. */
function earlyAccessId(email){
  return String(email||"").trim().toLowerCase().replace(/[^a-z0-9]/g,"_");
}
function isApprovedAccess(token,doc){
  if(!token||token.email_verified!==true||typeof token.email!=="string")
    return false;
  if(!doc||doc.status!=="approved")return false;
  return typeof doc.email==="string"&&
    doc.email.trim().toLowerCase()===token.email.trim().toLowerCase();
}
/* Public high-score list (v305, D.L.: guest scores also on the
   public list). One entry per player: gamertag only when set +
   SHOW opted in, otherwise GUEST. No email/private data ever.
   Entry: highest board completed, BOARD x - LEVEL y reached,
   best score, per-board completed scores. Best per board wins,
   progress never rewinds, so resubmits dedupe instead of spam. */
function sanitizePublicScore(input){
  const d=(input&&typeof input==="object")?input:{};
  const save=sanitizeSave(d.save||d);
  const completed=[1,2,3,4,5].filter(n=>save.boards[String(n)]===true||!!save.scores[String(n)]);
  const topScore=Object.values(save.scores).reduce((m,b)=>Math.max(m,b.score),0);
  const p=save.progress;
  if(!completed.length&&!topScore&&p.board===1&&p.level<=1)return {error:"no_progress"};
  const name=(save.profile.showGamertag&&save.profile.gamertag)?save.profile.gamertag:"GUEST";
  return {value:{name,highestCompleted:p.highestCompleted,board:p.board,level:p.level,
    topScore,scores:save.scores,completed}};
}
function mergePublicEntry(existing,incoming,now){
  const a=(existing&&typeof existing==="object")?existing:null,b=incoming;
  const scores={};
  for(const id of new Set([...Object.keys((a&&a.scores)||{}),...Object.keys(b.scores||{})])){
    const x=a&&a.scores&&a.scores[id],y=b.scores&&b.scores[id];
    scores[id]=!x?y:!y?x:{time:Math.min(x.time,y.time),score:Math.max(x.score,y.score)};}
  const completed=[...new Set([...((a&&a.completed)||[]),...(b.completed||[])])]
    .filter(n=>Number.isInteger(n)&&n>=1&&n<=5).sort();
  const prog=(a&&progressRank(a)>=progressRank(b))?a:b;
  return {name:b.name, /* latest opt-in state wins: opt-out returns to GUEST */
    highestCompleted:Math.max((a&&a.highestCompleted)||0,b.highestCompleted||0,...completed,0),
    board:prog.board,level:prog.level,
    topScore:Object.values(scores).reduce((m,x)=>Math.max(m,x.score),0),
    scores,completed,updatedAt:now};
}
function publicEntryView(e,mine){
  if(!e||typeof e!=="object")return null;
  const name=(typeof e.name==="string"&&/^[A-Za-z0-9 _-]{2,24}$/.test(e.name))?e.name:"GUEST";
  return {name,highestCompleted:Math.min(5,Math.max(0,Number(e.highestCompleted)||0)),
    board:Math.min(5,Math.max(1,Number(e.board)||1)),
    level:Math.min(9,Math.max(1,Number(e.level)||1)),
    topScore:Math.max(0,Math.min(100000,Math.round(Number(e.topScore)||0))),
    scores:e.scores||{},completed:Array.isArray(e.completed)?e.completed:[],mine:!!mine};
}
function sortPublicEntries(list){
  return (Array.isArray(list)?list:[]).slice().sort((x,y)=>
    progressRank(y)-progressRank(x)||
    (y.highestCompleted||0)-(x.highestCompleted||0)||
    (y.topScore||0)-(x.topScore||0)||
    (x.updatedAt||0)-(y.updatedAt||0));
}
/* Public-list aggregate (guests included): row counts + activity
   + levels done. Names/gamertags are counted (guest vs shown),
   never returned. */
function publicStats(entries,now){
  const list=Array.isArray(entries)?entries:[];
  const at=Number(now)||Date.now(),day=86400000;
  let guestRows=0,active7d=0,active30d=0,levelsCompleted=0,highestScore=0;
  for(const e of list){
    if(!e||typeof e!=="object")continue;
    if(e.name==="GUEST"||!e.name)guestRows++;
    const seen=Number(e.updatedAt||0);
    if(seen&&seen<=at+300000){
      if(at-seen<=7*day)active7d++;
      if(at-seen<=30*day)active30d++;}
    if(Array.isArray(e.completed))
      levelsCompleted+=e.completed.filter(x=>Number.isInteger(x)&&x>=1&&x<=5).length;
    if(isFinite(e.topScore)&&e.topScore>highestScore)
      highestScore=Math.round(e.topScore);
  }
  return {players:list.length,guestRows,active7d,active30d,
    levelsCompleted,highestScore};
}

/* Modal Package v1 server mirror (v339): backend re-validates every
   submitted board package, same rules as js/modal-package.js. */
const MODAL_TYPES=["side-scroller","fight","rooftop"];
const MODAL_THEMES=["office","hotel","vault","rooftop","ship","street","custom"];
const MODAL_OBJECTIVES=["escape","hack","rescue","survive","retrieve"];
const MODAL_EXITS=["phone","door","elevator","roof-jump"];
const MODAL_FRAGMENTS=["SHELL","LAYOUT","OBJECTIVE","EXIT"];
const MODAL_STATUSES=["pending","approved","rejected","needs-changes","shipped"];
const MODAL_MECHANIC_IDS=["firearm","bullet-time"];
const MODAL_FIREARM_HOLDERS=["player","enforcer","both"];
/* v408 Muse-build mirror: kinds + build brief + bullet-time,
   same rules as js/modal-package.js. */
const MODAL_KINDS=["board","feature","mechanic"];
const MODAL_BRIEF_FIELDS=["goal","controls","assets","rules","locks","proof"];
const MODAL_BT_TRIGGERS=["manual","on-hack","on-spotted","on-low-health"];
function modalMechanics(list){
  if(!Array.isArray(list))return [];
  const out=[],seen={};
  for(const m of list){
    if(!m||typeof m!=="object"||Array.isArray(m))continue;
    if(!MODAL_MECHANIC_IDS.includes(m.id)||seen[m.id])continue;
    seen[m.id]=1;
    if(m.id==="firearm")out.push({id:"firearm",
      holder:MODAL_FIREARM_HOLDERS.includes(m.holder)?m.holder:"player",
      damage:modalNum(m.damage,1,40,12),
      fireRateMs:modalNum(m.fireRateMs,150,1500,350),
      magazine:modalNum(m.magazine,1,30,8),
      reloadMs:modalNum(m.reloadMs,300,4000,1200),
      range:modalNum(m.range,120,900,520),
      projectileSpeed:modalNum(m.projectileSpeed,240,1400,720)});
    if(m.id==="bullet-time")out.push({id:"bullet-time",
      trigger:MODAL_BT_TRIGGERS.includes(m.trigger)?m.trigger:"manual",
      slowPct:modalNum(m.slowPct,10,90,50),
      durationMs:modalNum(m.durationMs,500,8000,2000),
      cooldownMs:modalNum(m.cooldownMs,1000,30000,6000)});
  }
  return out.slice(0,4);}
function modalUnsafe(v,depth){
  if(depth>8)return true;
  if(typeof v==="string")return /<\s*\/?\s*[a-z!]|javascript:|data:text\/html|https?:\/\//i.test(v);
  if(Array.isArray(v))return v.some(x=>modalUnsafe(x,depth+1));
  if(v&&typeof v==="object")return Object.keys(v).some(k=>
    /^(script|code|html|url|href|src|on\w+|__proto__|constructor|prototype)$/i.test(k)||modalUnsafe(v[k],depth+1));
  return false;}
function modalNum(v,min,max,dflt){v=Number(v);if(!isFinite(v))return dflt;
  return Math.max(min,Math.min(max,Math.round(v)));}
function modalSlug(v){return clampStr(v,64).toLowerCase()
  .replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48);}
function validateModalPackage(input){
  if(!input||typeof input!=="object"||Array.isArray(input))return {error:"bad_package"};
  let raw;try{raw=JSON.stringify(input);}catch(e){return {error:"bad_package"};}
  if(raw.length>65536)return {error:"package_too_large"};
  if(input.schema!=="xtrix.modal.board"||Number(input.version)!==1)return {error:"bad_schema"};
  if(modalUnsafe(input,0))return {error:"unsafe_package"};
  const b=(input.board&&typeof input.board==="object")?input.board:{};
  const c=(input.creator&&typeof input.creator==="object")?input.creator:{};
  const proof=(input.proof&&typeof input.proof==="object")?input.proof:{};
  const rights=(input.rights&&typeof input.rights==="object")?input.rights:{};
  const briefIn=(input.brief&&typeof input.brief==="object")?input.brief:{};
  const brief={};for(const f of MODAL_BRIEF_FIELDS)
    brief[f]=clampStr(briefIn[f],f==="goal"?400:300);
  const pkg={schema:"xtrix.modal.board",version:1,
    kind:MODAL_KINDS.includes(input.kind)?input.kind:"board",
    id:modalSlug(input.id||input.title),title:clampStr(input.title,64).toUpperCase(),
    creator:{name:clampStr(c.name,48)},
    brief:brief,
    board:{type:MODAL_TYPES.includes(b.type)?b.type:"side-scroller",
      theme:MODAL_THEMES.includes(b.theme)?b.theme:"custom",
      length:modalNum(b.length,1200,8000,2600),floors:modalNum(b.floors,1,6,1),
      objective:MODAL_OBJECTIVES.includes(b.objective)?b.objective:"escape",
      exit:MODAL_EXITS.includes(b.exit)?b.exit:"phone",
      npcs:modalNum(b.npcs,0,40,10),enforcers:modalNum(b.enforcers,0,24,0),
      agent:b.agent!==false,
      props:Array.isArray(b.props)?b.props.map(modalSlug).filter(Boolean).slice(0,24):[],
      notes:clampStr(b.notes,600)},
    mechanics:modalMechanics(input.mechanics),
    fragments:Array.isArray(input.fragments)?MODAL_FRAGMENTS.filter(f=>input.fragments.includes(f)):[],
    proof:{creatorCompleted:proof.creatorCompleted===true,
      playtested:proof.playtested===true,
      before:clampStr(proof.before,200),after:clampStr(proof.after,200)},
    rights:{original:rights.original===true,notes:clampStr(rights.notes,300)}};
  if(!pkg.title||pkg.title.length<3||!pkg.id)return {error:"bad_title"};
  if(!pkg.creator.name||looksLikeEmail(pkg.creator.name))return {error:"creator_required"};
  if(pkg.kind==="board"){
    if(pkg.fragments.length<4)return {error:"missing_fragments"};
    if(pkg.board.type==="side-scroller"&&pkg.board.npcs<1)return {error:"npcs_required"};
    if(pkg.board.type!=="side-scroller"&&pkg.board.enforcers<1)return {error:"enforcers_required"};
    if(pkg.board.notes.length<12)return {error:"notes_required"};
  }else{
    if(!pkg.brief.goal||pkg.brief.goal.length<12)return {error:"brief_goal_required"};
    if(!pkg.brief.controls||pkg.brief.controls.length<6)return {error:"brief_controls_required"};
    if(!pkg.brief.rules||pkg.brief.rules.length<6)return {error:"brief_rules_required"};
    if(!pkg.brief.proof||pkg.brief.proof.length<6)return {error:"brief_proof_required"};
    if(pkg.kind==="mechanic"&&pkg.mechanics.length<1)return {error:"mechanic_required"};
  }
  if(!pkg.rights.original)return {error:"rights_required"};
  if(input.mechanics!==undefined&&!Array.isArray(input.mechanics))
    return {error:"bad_mechanic"};
  if(Array.isArray(input.mechanics)){
    if(input.mechanics.length>4)return {error:"bad_mechanic"};
    const seenMech={};
    for(const m of input.mechanics){
      if(!m||typeof m!=="object"||!MODAL_MECHANIC_IDS.includes(m.id)||seenMech[m.id])
        return {error:"bad_mechanic"};
      seenMech[m.id]=1;
      if(m.id==="firearm"&&m.holder!==undefined&&
         !MODAL_FIREARM_HOLDERS.includes(m.holder))
        return {error:"bad_mechanic"};
      if(m.id==="bullet-time"&&m.trigger!==undefined&&
         !MODAL_BT_TRIGGERS.includes(m.trigger))
        return {error:"bad_mechanic"};
    }
  }
  const gun=pkg.mechanics.find(m=>m.id==="firearm");
  if(gun&&(gun.holder==="enforcer"||gun.holder==="both")&&pkg.kind==="board"&&pkg.board.enforcers<1)
    return {error:"enforcers_required"};
  /* v408 proof gate: a submission must carry real proof — the
     builder completed it in the loop AND (it was playtested in
     Modal OR it carries before/after change notes). */
  if(!pkg.proof.creatorCompleted)return {error:"loop_proof_required"};
  if(!(pkg.proof.playtested||(pkg.proof.before&&pkg.proof.after)))
    return {error:"proof_required"};
  return {value:pkg};}
function modalSubmissionView(d,mine){
  return {id:d.id,status:d.status,package:d.package,
    creatorName:(d.package&&d.package.creator&&d.package.creator.name)||"FREED",
    freedName:d.freedName||null,reviewNote:d.reviewNote||null,
    createdAt:d.createdAt,updatedAt:d.updatedAt,mine:!!mine};}
/* Shipped channel (v416, D.L.: "complete it all"): the public read
   path that turns an Admin SHIP decision into a build that is live
   in the game. ONLY status "shipped" documents are ever passed in
   by the handler, and every package is RE-VALIDATED here on read —
   a package that no longer validates is skipped, never served, and
   its id is reported back so Admin can see it (shippedInvalid).
   The view carries NO uid, NO freedName, NO email: creator name +
   package data only, because this list is public. */
function shippedModalView(d){
  if(!d||typeof d!=="object"||d.status!=="shipped")return null;
  const v=validateModalPackage(d.package);
  if(v.error)return null;
  return {id:typeof d.id==="string"?d.id.slice(0,64):"",
    kind:v.value.kind,title:v.value.title,
    creatorName:v.value.creator.name,package:v.value,
    shippedAt:Number(d.reviewedAt)||Number(d.updatedAt)||null,
    updatedAt:Number(d.updatedAt)||null};}
function shippedModalList(docs){
  const items=[],invalid=[];
  for(const d of (Array.isArray(docs)?docs:[])){
    if(!d||typeof d!=="object"||d.status!=="shipped")continue;
    const view=shippedModalView(d);
    if(view)items.push(view);else invalid.push(typeof d.id==="string"?d.id.slice(0,64):"");
  }
  return {items,invalid};}
/* Admin flag: a shipped doc whose stored package fails validation
   on read is broken, not live — Admin sees it and can unship it. */
function modalShippedInvalid(d){
  return !!(d&&d.status==="shipped"&&validateModalPackage(d.package).error);}
/* Board 7 idle sandbox sync (v368, TEST / not approved for game).
   Server timestamp is the clock: offline counted max 8h at half
   rate, DATA/freed jumps bounded by elapsed time, prestige and
   WRITE ACCESS monotonic, win555 only with 10,000 totalFreed
   (v409 D.L.: the Board 7 goal is 10,000 freed, not 555; the
   flag keeps its name for save/aggregate compatibility). This
   never grants Freed/developer; it only stores the test state. */
const BOARD7_GEN_CAPS={phone:999,terminal:999,runner:999,chair:999,modal:999};
const BOARD7_GEN_RATES={phone:0.2,terminal:1,runner:8,chair:47,modal:260};
function board7Dps(b){let r=0;for(const k of Object.keys(BOARD7_GEN_RATES))
  r+=(b.gens[k]||0)*BOARD7_GEN_RATES[k];
  return r*(1+b.writeAccess*0.25)*(0.6+0.4*b.monitors);}
function sanitizeBoard7(prev,input,now){
  if(!input||typeof input!=="object")return{error:"bad_board7"};
  const num=(v,max)=>isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
  const b={data:num(input.data,1e15),totalData:num(input.totalData,1e15),
    freed:num(input.freed,1e6),totalFreed:num(input.totalFreed,1e6),
    prestige:num(input.prestige,10000),writeAccess:num(input.writeAccess,100000),
    monitors:Math.max(1,Math.min(6,Math.round(input.monitors)||1)),gens:{}};
  for(const k of Object.keys(BOARD7_GEN_CAPS))
    b.gens[k]=num(input.gens&&input.gens[k],BOARD7_GEN_CAPS[k]);
  b.win555=b.totalFreed>=10000; /* v409: goal is 10,000 freed */
  const at=Number(now)||Date.now();
  if(prev&&typeof prev==="object"&&isFinite(prev.serverAt)){
    const elapsedS=Math.max(0,(at-prev.serverAt)/1000);
    const counted=Math.min(elapsedS,8*3600);
    const maxDataGain=board7Dps(b)*Math.max(counted,elapsedS)*2+10000;
    if(b.totalData>(prev.totalData||0)+maxDataGain)return{error:"board7_data_jump"};
    const maxFreedGain=Math.floor(counted/5)+10;
    if(b.totalFreed>(prev.totalFreed||0)+maxFreedGain)return{error:"board7_freed_jump"};
    if(b.prestige<(prev.prestige||0)||b.writeAccess<(prev.writeAccess||0))
      return{error:"board7_prestige_regress"};
    if(b.writeAccess>(prev.writeAccess||0)+1000)return{error:"board7_write_jump"};
  }
  b.serverAt=at;
  return{value:b};}
function board7Stats(users){
  const list=Array.isArray(users)?users:[];let players=0,totalFreed=0,prestiges=0,wins555=0;
  for(const u of list){const b=u&&u.board7;if(!b)continue;players++;
    totalFreed+=Number(b.totalFreed)||0;prestiges+=Number(b.prestige)||0;
    if(b.win555)wins555++;}
  return{players,totalFreed,prestiges,wins555};}
/* Cross-device cloud save (v421, D.L. Dec 27: a jacked-in player
   plays from any device). The core save above (syncSave) already
   carries unlocks/bests/scores/boards/progress/gamertag and the
   whitelisted settings; this payload carries everything that used
   to be device-local only: capabilities, button remaps (touch
   diamonds + gamepad), Chair lesson list, Board 3 matched lines,
   the story PEOPLE FREED count, the FULL Board 7 playable state,
   the non-whitelisted settings, and once-only seen markers.
   Stored as xtrixUsers/{uid}.cloudSave — the doc id is always the
   verified token uid, so a player can only ever read or write
   their own save; any identity field inside the payload is
   stripped here and never stored.
   Merge rules mirror js/cloudsave.js EXACTLY (tests pin both):
   wipe tombstone wins outright; capabilities per-slot FIRST
   claim wins (claimedAt), ties to the stored copy, never a union
   of the either/or pool; buttons/settings/Board 7 most-recent
   wins whole-block, ties to the stored copy; Chair lessons,
   Board 3 lines and seen markers union; PEOPLE FREED takes max. */
const CLOUD_POOL=["throwPlus","pointBlank"];
const CLOUD_SIDE_ACTIONS=["search","hide","throw","run"];
const CLOUD_FIGHT_ACTIONS=["kick","punch","grab","context"];
const CLOUD_POSITIONS=["top","left","right","bottom"];
const CLOUD_SIDE_DEF={top:"hide",left:"run",right:"throw",bottom:"search"};
const CLOUD_FIGHT_DEF={top:"kick",left:"punch",right:"grab",bottom:"context"};
const CLOUD_PAD_ACTIONS=["confirm","punch","kick","grab","block","scramble","code","dash","back","pause"];
const CLOUD_PAD_DEF={confirm:0,grab:1,punch:2,kick:3,block:4,scramble:5,code:6,dash:7,back:8,pause:9};
const CLOUD_MAX_JSON=262144, CLOUD_MAX_B7_JSON=200000;
function cloudStamp(v){v=Number(v);return isFinite(v)&&v>0?Math.min(v,8.64e15):0;}
function cloudCleanCaps(c){
  const p={v:2,throwPlus:false,pointBlank:false,faster:false,flow:false,wireFu:false,
    claimed:{},selected:{},claimedAt:{},updatedAt:0};
  if(!c||typeof c!=="object")return p;
  if(c.claimed&&typeof c.claimed==="object")for(const b of [1,3]){
    const id=c.claimed[b]||c.claimed[String(b)];
    if(CLOUD_POOL.includes(id)&&p.claimed[1]!==id&&p.claimed[3]!==id){
      p.claimed[b]=id;p[id]=true;p.selected[id]=true;
      const t=Number(c.claimedAt&&(c.claimedAt[b]||c.claimedAt[String(b)]));
      if(isFinite(t)&&t>0)p.claimedAt[b]=t;}}
  for(const id of ["faster","flow","wireFu"]){
    const sel=c.selected&&c.selected[id]===true;
    if(sel||(c.v!==2&&c[id]===true)){p[id]=true;p.selected[id]=true;}}
  p.updatedAt=cloudStamp(c.updatedAt);
  return p;
}
function cloudCleanDiamond(actions,defs,m){
  const out={},used={};
  for(const p of CLOUD_POSITIONS){const a=m&&m[p];
    if(actions.includes(a)&&!used[a]){out[p]=a;used[a]=1;}}
  for(const p of CLOUD_POSITIONS)
    if(!out[p]&&!used[defs[p]]){out[p]=defs[p];used[defs[p]]=1;}
  const missing=actions.filter(a=>!used[a]);
  for(const p of CLOUD_POSITIONS)if(!out[p])out[p]=missing.shift();
  return out;
}
function cloudCleanPad(o){
  o=(o&&typeof o==="object")?o:{};
  const b={},used={};
  for(const a of CLOUD_PAD_ACTIONS){let v=o.bindings&&o.bindings[a];
    if(typeof v!=="number"||v<0||v>9||used[v])v=CLOUD_PAD_DEF[a];
    if(used[v]){for(let i=0;i<10;i++)if(!used[i]){v=i;break;}}
    b[a]=v;used[v]=1;}
  const dz=Number(o.deadzone),tr=Number(o.trigger);
  return {deadzone:Math.max(0.15,Math.min(0.5,isFinite(dz)?dz:0.35)),
    trigger:Math.max(0.1,Math.min(0.9,isFinite(tr)?tr:0.4)),
    vibration:o.vibration!==false,bindings:b};
}
/* Board 7 state is the game's own sim data: keep only plain
   JSON values, bounded depth/width/strings, no prototype keys.
   The game's own sanitize() re-validates it on load. */
function cloudCleanValue(v,depth){
  if(v===null)return null;
  if(typeof v==="number")return isFinite(v)?Math.max(-1e15,Math.min(1e15,v)):0;
  if(typeof v==="boolean")return v;
  if(typeof v==="string")
    return v.replace(/[\u0000-\u001f\u007f]/g," ").slice(0,300);
  if(Array.isArray(v)){
    if(depth>8)return [];
    return v.slice(0,128).map(x=>cloudCleanValue(x,depth+1));}
  if(typeof v==="object"){
    if(depth>8)return {};
    const out={};
    for(const k of Object.keys(v)){
      if(!/^[A-Za-z0-9_-]{1,48}$/.test(k))continue;
      out[k]=cloudCleanValue(v[k],depth+1);}
    return out;}
  return null;
}
function sanitizeCloudSave(input){
  const d=(input&&typeof input==="object"&&!Array.isArray(input))?input:{};
  const b=(d.buttons&&typeof d.buttons==="object")?d.buttons:{};
  const buttons={side:cloudCleanDiamond(CLOUD_SIDE_ACTIONS,CLOUD_SIDE_DEF,b.side),
    fight:cloudCleanDiamond(CLOUD_FIGHT_ACTIONS,CLOUD_FIGHT_DEF,b.fight),
    pad:cloudCleanPad(b.pad),updatedAt:cloudStamp(b.updatedAt)};
  const done=[];
  if(d.chair&&Array.isArray(d.chair.done))for(const id of d.chair.done)
    if(typeof id==="string"&&/^[a-z0-9-]{1,24}$/.test(id)&&!done.includes(id)&&done.length<16)
      done.push(id);
  const lines=[];
  if(d.board3&&Array.isArray(d.board3.lines))for(const n0 of d.board3.lines){
    const n=Number(n0);
    if(Number.isInteger(n)&&n>=1&&n<=4&&!lines.includes(n))lines.push(n);}
  let board7={state:null,updatedAt:0};
  if(d.board7&&typeof d.board7==="object"&&d.board7.state&&
     typeof d.board7.state==="object"&&!Array.isArray(d.board7.state)){
    const st=cloudCleanValue(d.board7.state,0);
    let raw="";try{raw=JSON.stringify(st);}catch(e){}
    if(raw&&raw.length<=CLOUD_MAX_B7_JSON)
      board7={state:st,updatedAt:cloudStamp(d.board7.updatedAt)};}
  const s=(d.settings&&typeof d.settings==="object")?d.settings:{};
  const settings={operatorVoice:s.operatorVoice!==false,
    musicMuted:s.musicMuted===true,board7Sound:s.board7Sound!==false,
    updatedAt:cloudStamp(s.updatedAt)};
  const m=(d.marks&&typeof d.marks==="object")?d.marks:{};
  const out={v:1,wipedAt:cloudStamp(d.wipedAt),
    capabilities:cloudCleanCaps(d.capabilities),buttons,
    chair:{done},board3:{lines:lines.sort()},
    story:{freed:isFinite(d.story&&d.story.freed)
      ?Math.max(0,Math.min(1000000,Math.floor(Number(d.story.freed)))):0},
    board7,settings,
    marks:{capDemo:m.capDemo===true,artsDemo:m.artsDemo===true,
      act3Story:m.act3Story===true,illusion:m.illusion===true}};
  out.updatedAt=Math.max(out.wipedAt,out.capabilities.updatedAt,
    buttons.updatedAt,settings.updatedAt,board7.updatedAt);
  return out;
}
function cloudMergeCaps(a,b){
  const out={v:2,throwPlus:false,pointBlank:false,faster:false,flow:false,wireFu:false,
    claimed:{},selected:{},claimedAt:{},
    updatedAt:Math.max(a.updatedAt,b.updatedAt)};
  for(const slot of [1,3]){
    const ca=a.claimed[slot],cb=b.claimed[slot];
    if(ca&&cb&&ca!==cb){
      const ta=a.claimedAt[slot]||0,tb=b.claimedAt[slot]||0;
      if(tb&&(!ta||tb<ta)){out.claimed[slot]=cb;out.claimedAt[slot]=tb;}
      else{out.claimed[slot]=ca;if(ta)out.claimedAt[slot]=ta;}
    }else if(ca||cb){
      out.claimed[slot]=ca||cb;
      const t=(ca?a.claimedAt[slot]:0)||(cb?b.claimedAt[slot]:0);
      if(t)out.claimedAt[slot]=t;
    }}
  if(out.claimed[1]&&out.claimed[1]===out.claimed[3]){
    delete out.claimed[3];delete out.claimedAt[3];}
  for(const k of Object.keys(out.claimed)){
    const id=out.claimed[k];out[id]=true;out.selected[id]=true;}
  for(const id of ["faster","flow","wireFu"])
    if(a[id]||b[id]){out[id]=true;out.selected[id]=true;}
  return out;
}
/* a = the stored account copy (wins ties), b = the challenger. */
function mergeCloudSave(aIn,bIn){
  const a=sanitizeCloudSave(aIn),b=sanitizeCloudSave(bIn);
  if(b.wipedAt>a.updatedAt)return b;
  if(a.wipedAt>b.updatedAt)return a;
  const out={v:1,wipedAt:Math.max(a.wipedAt,b.wipedAt),
    capabilities:cloudMergeCaps(a.capabilities,b.capabilities),
    buttons:b.buttons.updatedAt>a.buttons.updatedAt?b.buttons:a.buttons,
    chair:{done:[...a.chair.done,...b.chair.done.filter(id=>!a.chair.done.includes(id))]},
    board3:{lines:[...new Set([...a.board3.lines,...b.board3.lines])].sort()},
    story:{freed:Math.max(a.story.freed,b.story.freed)},
    board7:b.board7.updatedAt>a.board7.updatedAt?b.board7:a.board7,
    settings:b.settings.updatedAt>a.settings.updatedAt?b.settings:a.settings,
    marks:{capDemo:a.marks.capDemo||b.marks.capDemo,
      artsDemo:a.marks.artsDemo||b.marks.artsDemo,
      act3Story:a.marks.act3Story||b.marks.act3Story,
      illusion:a.marks.illusion||b.marks.illusion}};
  out.updatedAt=Math.max(out.wipedAt,out.capabilities.updatedAt,
    out.buttons.updatedAt,out.settings.updatedAt,out.board7.updatedAt);
  return out;
}
function validPlayerId(v){return typeof v==="string"&&/^[A-Za-z0-9_-]{16,64}$/.test(v);}
module.exports={cleanProgress,progressRank,sanitizePublicScore,mergePublicEntry,publicEntryView,sortPublicEntries,validPlayerId,CATEGORIES,STATUSES,FLOORS,clampStr,looksLikeEmail,sanitizeSave,
  earlyAccessId,isApprovedAccess,
  mergeSave,sanitizeFreedName,validateFreedClaim,validateSuggestion,allBoardsDone,effectiveFreed,ALL_BOARDS,
  isAdminToken,adminStats,adminPlayers,pendingBreakdown,publicStats,
  validateModalPackage,modalSubmissionView,shippedModalView,shippedModalList,modalShippedInvalid,MODAL_STATUSES,sanitizeBoard7,board7Stats,board7Dps,
  sanitizeCloudSave,mergeCloudSave,CLOUD_MAX_JSON};
