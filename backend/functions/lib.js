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
    for(const id of [1,2,3,4]){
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
  return {v:1,unlocked,best,boards,settings};
}
/* Union merge: never wipes progress from either side. `incoming`
   settings win (the device the player is on right now). */
function mergeSave(existing,incoming){
  const a=sanitizeSave(existing),b=sanitizeSave(incoming);
  const best={};
  for(const id of new Set([...Object.keys(a.best),...Object.keys(b.best)])){
    const x=a.best[id],y=b.best[id];
    best[id]=!x?y:!y?x:{time:Math.min(x.time,y.time),score:Math.max(x.score,y.score)};
  }
  return {v:1,
    unlocked:[...new Set([...a.unlocked,...b.unlocked])].sort(),
    best,boards:{...a.boards,...b.boards},
    settings:{...a.settings,...b.settings}};
}
function sanitizeFreedName(v){
  const n=clampStr(v,24).replace(/\s+/g," ");
  if(n.length<2||looksLikeEmail(n))return null;
  if(!/^[\p{L}\p{N} _.\-]+$/u.test(n))return null;
  return n;
}
/* Honest limits: the run is client-reported. This checks the claim is
   a plausible FULL board (started floor 1, saw 1-4, security hacks
   done, time a human could do it in) and that the caller is signed in.
   It is not server replay — a determined cheater calling the API by
   hand can still forge a plausible run. Real anti-cheat needs the
   server simulating the board, which V1 does not do. */
function validateFreedClaim(run){
  if(!run||typeof run!=="object")return "no_run";
  if(run.startFloor!==1)return "not_full_board";
  const visited=Array.isArray(run.visited)?run.visited:[];
  for(const f of [1,2,3,4])if(!visited.includes(f))return "not_full_board";
  if(run.developerMode) return "developer_mode";
  const e=Number(run.elapsed);
  if(!isFinite(e)||e<45||e>14400)return "implausible_time";
  const h=Number(run.totalHacks);
  if(!Number.isInteger(h)||h<3||h>30)return "implausible_hacks";
  const t=Number(run.trace);
  if(!isFinite(t)||t<0||t>100)return "implausible_trace";
  if(run.runner!=="runnerM"&&run.runner!=="runnerF")return "bad_runner";
  return null;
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
/* Admin is one verified Google account, configured at deploy time.
   The address itself is never in the repo and is never stored. */
function isAdminToken(token,adminEmail){
  const want=String(adminEmail||"").trim().toLowerCase();
  return !!want&&!!token&&token.email_verified===true&&
    typeof token.email==="string"&&token.email.toLowerCase()===want;
}
/* Aggregate admin counts only: no ids, names, emails or user list
   ever leave this helper. "Signed in" = an account document exists
   (the player jacked in with Google at least once and synced).
   Recent activity uses the server lastSeen touch, falling back to
   the older updatedAt for accounts from before lastSeen existed. */
function adminStats(users,now){
  const list=Array.isArray(users)?users:[];
  const at=Number(now)||Date.now(),day=86400000;
  let freed=0,active24h=0,active7d=0,active30d=0,playersWithScores=0,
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
  for(const u of list){
    if(!u||typeof u!=="object")continue;
    if(u.freed)freed++;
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
    if(done&&typeof done==="object")
      for(const k of Object.keys(done))
        if(done[k]===true&&boards[Number(k)])boards[Number(k)].completed++;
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
    boards,trend,
    /* Data accuracy: what was excluded or could not be dated. */
    accuracy:{invalidScores,noActivityStamp,
      note:"Scores need a positive time; activity uses server lastSeen (updatedAt fallback). Guests are not counted — signed-in accounts only."}};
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
module.exports={CATEGORIES,STATUSES,FLOORS,clampStr,looksLikeEmail,sanitizeSave,
  earlyAccessId,isApprovedAccess,
  mergeSave,sanitizeFreedName,validateFreedClaim,validateSuggestion,
  isAdminToken,adminStats,pendingBreakdown};
