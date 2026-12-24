/* v332 Admin Console: dedicated admin.html, title panel stripped
   to one link, aggregate tracking (logins/scores/levels), server
   decides admin, multi-admin approved list. */
"use strict";
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
const L=require('../backend/functions/lib');
let n=0,f=0;const T=(m,c)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const now=Date.UTC(2026,11,24,15,0,0),day=86400000;

/* multi-admin: approved list only, verified only */
T('single admin still works',L.isAdminToken({email_verified:true,email:'a@x.io'},'a@x.io'));
T('second approved admin works',L.isAdminToken({email_verified:true,email:'B@x.io'},'a@x.io, b@x.io'));
T('unapproved rejected',!L.isAdminToken({email_verified:true,email:'c@x.io'},'a@x.io,b@x.io'));
T('unverified rejected',!L.isAdminToken({email_verified:false,email:'a@x.io'},'a@x.io'));
T('unconfigured = nobody',!L.isAdminToken({email_verified:true,email:'a@x.io'},' , '));

/* aggregate tracking: levels completed + highest board, no identity */
const all={1:true,2:true,3:true,4:true,5:true};
const st=L.adminStats([
  {freed:true,createdAt:now-day,lastSeen:now-3600000,
   save:{boards:all,progress:{highestCompleted:5},best:{1:{time:200,score:900}}}},
  {createdAt:now-10*day,lastSeen:now-2*day,
   save:{boards:{1:true,2:true},progress:{highestCompleted:2},best:{1:{time:300,score:700}}}},
  {createdAt:now-40*day,lastSeen:now-40*day,save:{}}
],now);
T('logins counted',st.signedIn===3&&st.new7d===1&&st.active24h===1&&st.active7d===2);
T('levels completed total',st.levelsCompleted===7);
T('players by highest board',st.playersByHighest[5]===1&&st.playersByHighest[2]===1&&st.playersByHighest[0]===1);
T('scores aggregate',st.playersWithScores===2&&st.highestScore===900&&st.fastestTime===200);
T('no identity fields',!JSON.stringify(st).match(/@|uid|email|gamertag/i));

/* public/guest aggregate */
const pub=L.publicStats([
  {name:'GUEST',updatedAt:now-3600000,completed:[1,2],topScore:500},
  {name:'RUNNER7',updatedAt:now-20*day,completed:[1],topScore:800},
  {name:'GUEST',updatedAt:now-90*day,completed:[],topScore:0}
],now);
T('public totals',pub.players===3&&pub.guestRows===2&&pub.active7d===1&&pub.active30d===2);
T('public levels',pub.levelsCompleted===3&&pub.highestScore===800);
T('public names never returned',!JSON.stringify(pub).includes('RUNNER7'));

/* console page + script */
const html=fs.readFileSync(path.join(R,'admin.html'),'utf8');
const adm=fs.readFileSync(path.join(R,'js/admin.js'),'utf8');
T('admin page noindex',html.includes('noindex'));
T('console sections',html.includes('OVERVIEW — TRACKING')&&html.includes('PLAYER APPROVAL')&&
  html.includes('SUGGESTION REVIEW')&&html.includes('DEVELOPER TEST'));
T('console hidden until verified',html.includes('id="adminConsole" class="hidden"'));
T('server verifies before loading',adm.includes("api('profile')")&&adm.includes('d.isAdmin===true'));
T('actions confirm first',(adm.match(/window\.confirm/g)||[]).length>=3);
T('aggregate labels',adm.includes('SIGNED IN (LOGINS)')&&adm.includes('LEVELS COMPLETED')&&
  adm.includes('Combined report'));
T('no admin email in client',!/XTRIX_ADMIN_EMAIL\s*=|@gmail\.com/.test(adm+html));

/* title panel stripped to one link; DEV slot kept in-game */
const freed=fs.readFileSync(path.join(R,'js/freed.js'),'utf8');
T('one admin link',freed.includes('OPEN ADMIN CONSOLE')&&freed.includes('href="admin.html"'));
T('admin sections gone from title',!freed.includes('SUGGESTION REVIEW')&&
  !freed.includes('PLAYER APPROVAL')&&!freed.includes('freedAdminStats')&&
  !freed.includes('data-early-approve')&&!freed.includes('renderAdmin'));
T('dev slot kept',freed.includes('id="freedDevTools"'));
T('link admin-only',freed.includes('return state.isAdmin?'));

/* backend gates + sw + version */
const idx=fs.readFileSync(path.join(R,'backend/functions/index.js'),'utf8');
T('stats admin-gated',/adminStats"\)\{\s*\n\s*if\(!isAdmin\)return res\.status\(403\)/.test(idx));
T('reviews admin-gated',(idx.match(/if\(!isAdmin\)return res\.status\(403\)/g)||[]).length>=3);
T('public aggregate wired',idx.includes('L.publicStats('));
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
T('admin never cached',sw.includes('admin\\.html')&&!sw.includes("'admin.html'"));
const ver=fs.readFileSync(path.join(R,'js/version.js'),'utf8');
const index=fs.readFileSync(path.join(R,'index.html'),'utf8');
T('version v333 (v332 console kept)',ver.includes("'v333'")&&index.includes('js/version.js?v=333')&&
  index.includes('js/freed.js?v=333')&&html.includes('js/admin.js?v=333'));

console.log('v332-admin-console '+(n-f)+'/'+n);process.exit(f?1:0);
