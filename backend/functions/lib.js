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
  let freed=0,active24h=0,active7d=0,playersWithScores=0,highestScore=0,fastestTime=null;
  for(const u of list){
    if(!u||typeof u!=="object")continue;
    if(u.freed)freed++;
    /* Tracked signed-in scores: aggregate only (how many players
       have a best, the top score, the fastest clear). Per-player
       bests stay in that player's own save, never listed here. */
    const best=u.save&&u.save.best;
    if(best&&typeof best==="object"){
      let has=false;
      for(const k of Object.keys(best)){
        const b=best[k];
        if(b&&isFinite(b.score)&&isFinite(b.time)&&b.time>0){
          has=true;
          if(b.score>highestScore)highestScore=Math.round(b.score);
          if(fastestTime===null||b.time<fastestTime)fastestTime=b.time;
        }
      }
      if(has)playersWithScores++;
    }
    const seen=Number(u.lastSeen||u.updatedAt||0);
    if(seen&&seen<=at+300000){
      if(at-seen<=day)active24h++;
      if(at-seen<=7*day)active7d++;
    }
  }
  return {signedIn:list.length,freed,active24h,active7d,playersWithScores,highestScore,fastestTime};
}
module.exports={CATEGORIES,STATUSES,FLOORS,clampStr,looksLikeEmail,sanitizeSave,
  mergeSave,sanitizeFreedName,validateFreedClaim,validateSuggestion,
  isAdminToken,adminStats};
