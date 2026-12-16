/* Verify: developer mode at the elevator (Board 1).
   Checks the full chain in the live code:
   Freed+mode+board -> devRide -> terminal opens in car -> ride held
   while writing -> submit/skip resumes -> floor swaps, Trace -15.
   Non-dev rides stay 3s and the dark panel says why.
   Run: node tests/elevator-verify.test.js */
"use strict";
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const game=fs.readFileSync(path.join(root,'js/game.js'),'utf8');
const freed=fs.readFileSync(path.join(root,'js/freed.js'),'utf8');
let pass=0,fail=0;
function T(name,cond){if(cond){pass++;console.log('  ok  '+name);}
  else{fail++;console.log('FAIL  '+name);}}

console.log('Developer mode gate (js/freed.js):');
T('developerMode = freed && mode on && freedBoard === current board',
  /return !!\(state\.freed&&state\.mode&&state\.freedBoard===board\)/.test(freed));
T('pre-v35/missing freedBoard normalizes to Board 1',
  /Number\.isInteger\(v\)&&v>=1\)\?v:1/.test(freed));
T('lock reasons: guest / not Freed / mode off / wrong board',
  ['JACK IN WITH GOOGLE','CLEAR BOARD 1 REGISTERED','DEVELOPER MODE IS OFF','NOT THIS BOARD']
    .every(s=>freed.includes(s)));
T('cached server profile restores Freed offline (same uid only)',
  freed.includes("localStorage.getItem('xtrix-freed-profile')")&&
  freed.includes('d.uid===user.uid'));

console.log('Reaching the elevator (js/game.js):');
T('devRide only for elevator + developerMode',
  /* v119: developer options may force the NORMAL car, but the
     terminal car still needs real Freed developer mode inside
     beginTransition, so it can never be faked. */
  game.includes("var devRide=kind==='elevator'&&")&&
  game.includes("!!rideOpts.devRide&&freedDev()"));
T('dev ride duration held open while writing (86400, ends on submit/skip)',
  game.includes('dur:devRide?86400'));
T('normal elevator ride is 3.0s',game.includes("kind==='elevator'?3.0:1.2"));
T('terminal opens from game loop at t>=0.65 (doors closed), once',
  game.includes('transition.devRide&&!transition.termOpened&&transition.t>=0.65'));
T('openElevator receives floor/room/spot/destination/runner context',
  ['floorId:from.id','room:roomName(P.x)','spot:near?near.label:null',
   'toFloorName:','runner:'].every(s=>game.includes(s)));
T('resume callback ends ride 0.6s after submit/skip',
  game.includes('transition.dur=transition.t+0.6'));
T('never trapped: missing Freed module still ends the ride',
  game.includes('else transition.dur=transition.t+0.6; /* never trap the player */'));
T('floor swaps mid-ride at t=1.1, Trace -15, hunted cleared, floor unlocked',
  game.includes("var swapAt=transition.kind==='elevator'?1.1:0.5")&&
  game.includes('trace=Math.max(0,trace-15);hunted=false')&&
  game.includes('JackSave.unlock(transition.toId)'));
T('writing time is not run time (elapsed held during devRide)',
  game.includes('if(!(transition&&transition.devRide))elapsed+=dt'));
T('non-dev elevator: dark panel flashes the exact lock reason',
  game.includes('terminalLockReason')&&game.includes('flash(why'));

console.log('Inside the car (js/freed.js openElevator):');
T('terminal unhidden, context line shows floor/room/spot -> destination',
  freed.includes("box.classList.remove('hidden')")&&freed.includes("el('freedCtx')"));
T('suggestion stream rendered; offline note + SKIP still rides on',
  freed.includes('suggestionStreamHTML(state.suggestions)')&&
  freed.includes('SKIP still rides on'));
T('submit sends category/title/details/context to backend, PENDING review',
  freed.includes("api('submitSuggestion'")&&freed.includes('PENDING'));
T('limits surfaced: daily 6, cooldown, no emails, too short',
  ['daily_limit','too_fast','no_emails','details_too_short','title_too_short']
    .every(s=>freed.includes(s)));
T('closeElevator hides terminal and resumes the ride',
  freed.includes("box.classList.add('hidden')")&&freed.includes('if(resume&&r)r()'));

console.log('\nelevator-verify: '+pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
