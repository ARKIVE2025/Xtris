/* v228: Xbox gamepad, admin stats breakdowns, guest Board 4/5
   sign-in gate, approved early-access bypass. */
"use strict";
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
let pass=0,fail=0;
function ok(name,cond){if(cond){pass++;}else{fail++;console.log('FAIL',name);}}
const gp=require(path.join(root,'js/gamepad.js'));
ok('A confirm',gp.BUTTONS[0]==='confirm');
ok('X punch',gp.BUTTONS[2]==='punch');
ok('Y kick',gp.BUTTONS[3]==='kick');
ok('B grab',gp.BUTTONS[1]==='grab');
ok('LB block',gp.BUTTONS[4]==='block');
ok('RB scramble',gp.BUTTONS[5]==='scramble');
ok('RT dash',gp.BUTTONS[7]==='dash');
ok('Start pause',gp.BUTTONS[9]==='pause');
ok('Back back',gp.BUTTONS[8]==='back');
const pad={axes:[0.9,-0.9],buttons:Array.from({length:16},(_,i)=>({pressed:i===0||i===14,value:i===0?1:0}))};
const s=gp.padState(pad);
ok('stick right+up, dpad left',s.dir.right&&s.dir.up&&s.dir.left);
ok('A pressed read',s.acts.confirm===true);
ok('deadzone',gp.axisDir(0.1,0.1).left===false);

const L=require(path.join(root,'backend/functions/lib.js'));
const now=Date.now(),day=86400000;
const users=[
 {freed:true,freedAt:now-day,createdAt:now-2*day,lastSeen:now-3600000,
  save:{best:{1:{score:500,time:300},4:{score:900,time:240}},boards:{1:true,3:true,4:true}}},
 {createdAt:now-3600000,lastSeen:now-3*day,
  save:{best:{1:{score:300,time:400},3:{score:0,time:0}},boards:{1:true}}},
 {createdAt:now-40*day}];
const st=L.adminStats(users,now);
ok('signedIn 3',st.signedIn===3);
ok('freed 1',st.freed===1);
ok('active24h 1',st.active24h===1);
ok('active7d 2',st.active7d===2);
ok('active30d 2',st.active30d===2);
ok('new24h 1',st.new24h===1);
ok('freed7d 1',st.freed7d===1);
ok('trend buckets',st.trend[0]===1&&st.trend[3]===1);
ok('board1 players 2 avg 400',st.boards[1].players===2&&st.boards[1].avgScore===400);
ok('board4 top/fastest',st.boards[4].highestScore===900&&st.boards[4].fastestTime===240);
ok('board completed counts',st.boards[3].completed===1&&st.boards[1].completed===2);
ok('invalid score excluded+counted',st.accuracy.invalidScores===1&&st.boards[3].players===0);
ok('no stamp counted',st.accuracy.noActivityStamp===1);
ok('no names/emails in stats',!/email|freedName|uid/.test(JSON.stringify(st)));

const pb=L.pendingBreakdown([
 {status:'pending',category:'bug',source:'elevator-l4',createdAt:now-2*day},
 {status:'pending',category:'controls',createdAt:now-day},
 {status:'approved',category:'bug',createdAt:now}],
 [{status:'pending'},{status:'approved'},{status:'approved'},{status:'rejected'}]);
ok('pending 2',pb.pending===2);
ok('pending by source',pb.bySource['elevator feedback']===1&&pb.bySource['freed suggestion']===1);
ok('pending by category',pb.byCategory.bug===1&&pb.byCategory.controls===1);
ok('early counts',pb.earlyAccess.pending===1&&pb.earlyAccess.approved===2);
ok('oldest pending',pb.oldestPendingAt===now-2*day);

ok('approved match',L.isApprovedAccess(
 {email:'A@x.com',email_verified:true},{email:'a@x.com',status:'approved'})===true);
ok('pending not approved',L.isApprovedAccess(
 {email:'a@x.com',email_verified:true},{email:'a@x.com',status:'pending'})===false);
ok('unverified denied',L.isApprovedAccess(
 {email:'a@x.com',email_verified:false},{email:'a@x.com',status:'approved'})===false);
ok('other email denied',L.isApprovedAccess(
 {email:'b@x.com',email_verified:true},{email:'a@x.com',status:'approved'})===false);

const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const main=fs.readFileSync(path.join(root,'js/main.js'),'utf8');
const b5=fs.readFileSync(path.join(root,'js/board5.js'),'utf8');
const freed=fs.readFileSync(path.join(root,'js/freed.js'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
ok('version v228 displays',index.includes('VERSION v228')&&index.includes('id="titleVersion">v228<'));
ok('sw cache v228 + gamepad precached',sw.includes("jack-in-v228")&&sw.includes('js/gamepad.js'));
ok('gamepad script + howto',index.includes('js/gamepad.js?v=228')&&index.includes('Xbox controller'));
ok('guest reach howto',index.includes('Guests play through'));
ok('gate google button',index.includes('xtrixGateGoogle'));
ok('board4 guest gate',main.includes("requireSignIn('BOARD 4"));
ok('board5 guest gate',b5.includes("requireSignIn('BOARD 5"));
ok('progress preserved copy',freed.includes('carries into your account'));
ok('approved check client',freed.includes("api('checkEarlyAccess')"));
ok('no code in freed gate',!/xtrixGateCode|ACCESS CODE/.test(freed));
console.log(pass+'/'+(pass+fail));
process.exit(fail?1:0);
