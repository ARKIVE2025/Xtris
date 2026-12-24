/* v333 Admin combined report: aggregate totals PLUS individual
   player rows, admin-gated only (D.L. 24 Dec 2026). */
"use strict";
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
const L=require('../backend/functions/lib');
let n=0,f=0;const T=(m,c)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const now=Date.UTC(2026,11,24,15,0,0),day=86400000;
const all={1:true,2:true,3:true,4:true,5:true};
const users=[
  {id:'uid-a',email:'A@Example.Invalid',displayName:'Player A',
   freed:true,freedName:'ALPHA',createdAt:now-10*day,lastSeen:now-3600000,
   save:{boards:all,progress:{board:5,level:5,highestCompleted:5},
     scores:{1:{time:200,score:900},3:{time:240,score:1200}},
     profile:{gamertag:'RUNNER7'},settings:{runner:'runnerF'}}},
  {id:'uid-b',email:'b@example.invalid',createdAt:now-2*day,lastSeen:now-2*day,
   save:{boards:{1:true},progress:{board:2,level:1,highestCompleted:1},
     best:{1:{time:300,score:700}},profile:{},settings:{runner:'runnerM'}}},
  {id:'uid-c',createdAt:now-40*day,save:{}},
  null,'junk'];

/* aggregate half unchanged */
const st=L.adminStats(users,now);
T('aggregate kept',st.signedIn===5&&st.levelsCompleted===6&&st.highestScore===700);
T('aggregate has no identity',!JSON.stringify(st).match(/@|uid-|RUNNER7/i));

/* individual rows */
const rows=L.adminPlayers(users);
T('one row per player doc',rows.length===3);
T('sorted most recent first',rows[0].id==='uid-a'&&rows[1].id==='uid-b');
T('identity for admin',rows[0].email==='a@example.invalid'&&
  rows[0].gamertag==='RUNNER7'&&rows[0].freedName==='ALPHA'&&
  rows[0].displayName==='Player A');
T('progress + levels',rows[0].levelsCompleted===5&&rows[0].highestCompleted===5&&
  rows[1].levelsCompleted===1&&rows[1].board===2);
T('scores per player',rows[0].topScore===1200&&rows[0].fastestTime===200&&
  rows[0].boards[3].score===1200&&rows[0].boards[3].completed===true&&
  rows[1].boards[2].completed===false&&rows[1].boards[2].score===null);
T('freed effective only all boards',rows[0].freed===true&&rows[1].freed===false);
T('dates + runner',rows[0].createdAt===now-10*day&&rows[0].lastSeen===now-3600000&&
  rows[0].runner==='runnerF'&&rows[2].lastSeen===null);
T('no raw save dump',!('save' in rows[0])&&!JSON.stringify(rows).includes('settings'));
T('bad email dropped',L.adminPlayers([{id:'x',email:'not-an-email'}])[0].email===null);
T('empty safe',L.adminPlayers(null).length===0&&L.adminPlayers([]).length===0);

/* backend: same admin gate, auth identity lookup, cap */
const idx=fs.readFileSync(path.join(R,'backend/functions/index.js'),'utf8');
T('players inside admin-gated stats',
  /adminStats"\)\{\s*\n\s*if\(!isAdmin\)return res\.status\(403\)/.test(idx)&&
  idx.includes('L.adminPlayers(docs)'));
T('identity via auth lookup',idx.includes('admin.auth().getUsers('));
T('rows capped + total',idx.includes('players.slice(0,500)')&&idx.includes('playersTotal'));
T('aggregate still returned',idx.includes('...L.adminStats(docs,now)'));

/* frontend: combined render, escaped, deploy fallback */
const adm=fs.readFileSync(path.join(R,'js/admin.js'),'utf8');
const html=fs.readFileSync(path.join(R,'admin.html'),'utf8');
global.window={};
eval(adm.replace('"use strict";',''));
const out=window.XtrixAdmin.statsHTML({...st,players:rows,playersTotal:3});
T('aggregate cards render',out.includes('SIGNED IN (LOGINS)')&&out.includes('LEVELS COMPLETED'));
T('player rows render',out.includes('INDIVIDUAL PLAYERS (3)')&&out.includes('RUNNER7')&&
  out.includes('a@example.invalid')&&out.includes('B3✓ 1200/4:00'));
T('combined note',out.includes('Combined report'));
const evil=window.XtrixAdmin.playersHTML({players:[{gamertag:'<script>x</script>',
  boards:{},levelsCompleted:0,topScore:0}],playersTotal:1});
T('player fields escaped',!evil.includes('<script>x')&&evil.includes('&lt;script&gt;'));
T('old backend fallback',window.XtrixAdmin.playersHTML({})
  .includes('next backend deploy'));
T('console copy combined',html.includes('AGGREGATE + PLAYERS')&&
  html.includes('individual'));
const ver=fs.readFileSync(path.join(R,'js/version.js'),'utf8');
const index=fs.readFileSync(path.join(R,'index.html'),'utf8');
T('version v333',ver.includes("'v333'")&&index.includes('js/version.js?v=333')&&
  html.includes('js/admin.js?v=333'));

console.log('v333-admin-players '+(n-f)+'/'+n);process.exit(f?1:0);
