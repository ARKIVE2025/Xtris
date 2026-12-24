/* Admin: one verified account, aggregate signed-in counts only,
   review usable whether Freed or not. */
"use strict";
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
const L=require('../backend/functions/lib');
let n=0,f=0;const T=(m,c)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const now=Date.UTC(2026,11,13,21,30,0),day=86400000;

/* gate: verified, exact, configured — nothing else */
const mail='admin@example.invalid';
T('verified admin passes',L.isAdminToken({email_verified:true,email:'Admin@Example.Invalid'},mail));
T('unverified rejected',!L.isAdminToken({email_verified:false,email:mail},mail));
T('other account rejected',!L.isAdminToken({email_verified:true,email:'x@example.invalid'},mail));
T('unconfigured = nobody',!L.isAdminToken({email_verified:true,email:mail},''));
T('no token',!L.isAdminToken(null,mail));

/* counts: total accounts, Freed, 24h/7d, legacy updatedAt fallback */
const stats=L.adminStats([
  {freed:true,lastSeen:now-3600000,save:{boards:{1:true,2:true,3:true,4:true,5:true}}},
  {freed:false,lastSeen:now-3*day},
  {freed:true,updatedAt:now-2*3600000,save:{boards:{1:true,2:true,3:true,4:true,5:true}}},   /* before lastSeen existed */
  {freed:false,updatedAt:now-30*day},
  {}
],now);
T('signed in = accounts',stats.signedIn===5);
T('freed count',stats.freed===2);
T('active 24h',stats.active24h===2);
T('active 7d',stats.active7d===3);
T('aggregate only, no ids/names/emails',
  !JSON.stringify(stats).match(/@|uid|email|gamertag/i)&&
  ['signedIn','freed','active24h','levelsCompleted','playersByHighest'].every(k=>k in stats));
/* tracked signed-in scores: aggregate top/fastest, no per-player list */
const scored=L.adminStats([
  {save:{best:{1:{time:300,score:900},3:{time:240,score:1200}}}},
  {save:{best:{1:{time:200,score:700}}}},
  {save:{best:{}}},{save:{best:{1:{time:'x',score:'y'}}}},{}
],now);
T('players with tracked scores',scored.playersWithScores===2);
T('highest tracked score',scored.highestScore===1200);
T('fastest tracked clear',scored.fastestTime===200);
T('no scores = zeros/null',stats.playersWithScores===0&&stats.highestScore===0&&stats.fastestTime===null);
T('empty is zeros',L.adminStats([],now).signedIn===0&&L.adminStats(null,now).freed===0);

const idx=fs.readFileSync(path.join(R,'backend/functions/index.js'),'utf8');
const freed=fs.readFileSync(path.join(R,'js/freed.js'),'utf8');
T('stats action admin-gated',/adminStats"\)\{\s*\n\s*if\(!isAdmin\)return res\.status\(403\)/.test(idx));
T('review still admin-gated',idx.includes('reviewSuggestion')&&idx.includes('not_admin'));
T('player fields read for admin rows',idx.includes('.select("freed","freedName","freedAt","createdAt","lastSeen","updatedAt","save")'));
T('lastSeen server touch',idx.includes('lastSeen:now,createdAt')&&idx.includes('updatedAt:now,lastSeen:now'));
T('no email stored or hardcoded',!/email\s*:\s*token|XTRIX_ADMIN_EMAIL\s*=\s*"/.test(idx));
T('retired admin doc path gone from code',!idx.includes('xtrixAdmins")')&&!idx.includes('token.admin'));
/* v332: admin controls moved to dedicated admin.html console;
   title panel keeps one admin-only link. */
const adm=fs.readFileSync(path.join(R,'js/admin.js'),'utf8');
T('admin link in Freed and non-Freed panels',(freed.match(/adminHTML\(\)\+/g)||[]).length===2);
T('admin only when server says so',freed.includes("return state.isAdmin?"));
T('counts labelled plainly in console',adm.includes('SIGNED IN (LOGINS)')&&
  adm.includes('ACTIVE 24H')&&adm.includes('Combined report'));
T('old backend degrades quietly',adm.includes('Counts arrive with the next backend deploy'));
T('suggestion review kept in console',adm.includes('data-review')&&
  fs.readFileSync(path.join(R,'admin.html'),'utf8').includes('SUGGESTION REVIEW'));
T('admin sections out of title panel',!freed.includes('SUGGESTION REVIEW')&&
  !freed.includes('PLAYER APPROVAL')&&freed.includes('OPEN ADMIN CONSOLE'));
T('own scores section signed-in',freed.includes('YOUR SCORES')&&
  (freed.match(/ownScoresHTML\(\)\+gamertagHTML\(\)\+publicScoresHTML\(\)\+adminHTML\(\)/g)||[]).length===2);
T('scores persist via cloud save best',freed.includes("api('syncSave',{save:JackSave.data()})"));
const css=fs.readFileSync(path.join(R,'css/main.css'),'utf8');
T('roomy section css',css.includes('.freed-section{')&&css.includes('.freed-admin-actions .btn{min-height:44px'));

console.log('admin '+(n-f)+'/'+n);process.exit(f?1:0);
