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
  {freed:true,lastSeen:now-3600000},
  {freed:false,lastSeen:now-3*day},
  {freed:true,updatedAt:now-2*3600000},   /* before lastSeen existed */
  {freed:false,updatedAt:now-30*day},
  {}
],now);
T('signed in = accounts',stats.signedIn===5);
T('freed count',stats.freed===2);
T('active 24h',stats.active24h===2);
T('active 7d',stats.active7d===3);
T('aggregate only, no ids/names/emails',
  Object.keys(stats).sort().join()===['active24h','active7d','freed','signedIn'].sort().join());
T('empty is zeros',L.adminStats([],now).signedIn===0&&L.adminStats(null,now).freed===0);

const idx=fs.readFileSync(path.join(R,'backend/functions/index.js'),'utf8');
const freed=fs.readFileSync(path.join(R,'js/freed.js'),'utf8');
T('stats action admin-gated',/adminStats"\)\{\s*\n\s*if\(!isAdmin\)return res\.status\(403\)/.test(idx));
T('review still admin-gated',idx.includes('reviewSuggestion')&&idx.includes('not_admin'));
T('count fields only read',idx.includes('.select("freed","lastSeen","updatedAt")'));
T('lastSeen server touch',idx.includes('lastSeen:now,createdAt')&&idx.includes('updatedAt:now,lastSeen:now'));
T('no email stored or hardcoded',!/email\s*:\s*token|XTRIX_ADMIN_EMAIL\s*=\s*"/.test(idx));
T('retired admin doc path gone from code',!idx.includes('xtrixAdmins")')&&!idx.includes('token.admin'));
T('admin in Freed and non-Freed panels',(freed.match(/adminHTML\(\)\+/g)||[]).length===2);
T('admin only when server says so',freed.includes("return state.isAdmin?"));
T('counts labelled plainly',freed.includes('SIGNED IN')&&freed.includes('ACTIVE 24H')&&
  freed.includes('Counts only, no player list'));
T('old backend degrades quietly',freed.includes('Counts arrive with the next backend deploy'));
T('suggestion review kept',freed.includes('SUGGESTION REVIEW')&&freed.includes('data-review'));

console.log('admin '+(n-f)+'/'+n);process.exit(f?1:0);
