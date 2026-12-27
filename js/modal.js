/* XTRIX MODAL shell (v416 completion pass (D.L.: "complete it all"): the loop is now closed end to end — submit → Admin review → SHIP → the build goes LIVE in the game (SHIPPED BUILDS section below plays shipped board packages on a data-only runner, shipped mechanics join the fighting-copy preview list, shipped features are listed with honest "needs a game update" wording where they need engine code) → builder credited on the credits page from the same shipped channel → Admin can UNSHIP and it leaves the game; a shipped package that fails validation on read is skipped and flagged in Admin, never served; v414 re-test pass (D.L., from the v413 live re-test): Ask Luna answers a "which mode" question from the SAME goal-to-mode table as the expert pick (walking -> ANIMATION) before any backend call, so she can never contradict herself — the re-test caught the backend chat saying NPC FIX for the walking goal while the brief pick said ANIMATION; Modal opens at the earliest unfinished step and scrolls that step's section to the top of the panel (fresh = Step 1 brief, returning = their next step, in view); brief fields start BLANK — the per-mode starter lines are grey example HINTS only (placeholders), becoming content solely by the builder's own typing or the explicit USE EXAMPLE LINES tap, and MAKE MY BRIEF names any line still blank instead of shipping an example; v413 beginner-flow pass (D.L., from Luna's naive-user playtest on v411): the BUILD BRIEF is a real form at Step 1 in the flow — plain-words fields, prefilled per mode, MAKE MY BRIEF via the briefText() copy/download path — with a labelled IMPORT PACKAGE control (paste or file) and Luna's plain-words verdict; the expert pick follows the builder's stated GOAL (walking/animation → ANIMATION, never against the goal); per-mode PROOF text (the contact/hurt/kneel/getup scale text belongs to FIGHTING; Animation's proof is feet/cycle/no-skating); steps renumbered 1 brief, 2 mode, 3 fragments, 4 loop, 5 submit — every counted step visible and doable; fragment chips arm-to-unload (first tap on a LOADED chip only arms, second tap unloads); no hard-coded version in player-facing text (live XTRIX_VERSION); v408 Muse-build: Modal is a BUILD system — BUILD BRIEF first (goal/controls/assets/rules/locks/test proof, Luna Lock-checks it in plain words), package-only Muse connection (brief out, package back in; no tokens, no code), package KINDS board/feature/mechanic in the upgraded v1 format, generic bounded mechanics with Bullet Time as one example previewed in the fighting copy, proof gate on SUBMIT (loop completion + playtest or before/after notes), Worlds playtested in Modal before submit, builder credit on the game credits page; v401 teaching pass: honest loop requirements that can FAIL with Luna explaining why, plain-words teaching at every step, session persist/resume, two-tap confirms on mode switch + EXIT, submit summary, full chip labels, bigger loop floor, developer-only entry labels; v274 scroll + Board Look before/after visible; v270 Luna expert guide; v269 Android fit; v268 developers-only lock; v267 responsive stage (SE/Ultra); v266 entry overlap fix; v265, D.L. HUD asset-sheet plates at mock proportions; v264 loop sprites).
   Simulation inside the simulation: copy the broken thing into a
   looped test floor, fix with fragments, loop proves it, SUBMIT FIX
   to review. Sandbox only - no live edit, no raw code. Lock #1/#2
   win: fragments can never break them. Whole Modal developers-only (D.L. 20 Dec): entry hidden and open() refused unless Freed developer mode or server-verified admin. */
"use strict";
window.XtrixModal=(function(){
  var OPTIONS=[
    {id:1,name:'NPC FIX',frags:['SIZE','PATROL','SCATTER','NO CLONES'],
     mission:function(pr){return pr.done.indexOf(1)>=0?'You cleared Meridian. Now make its people move right — same size as you, no bunching, no clones.':'Meridian is still ahead of you. Learn the crowd here first: your size, clean patrols, scatter when the Agent comes.';},
     diag:function(pr){return (pr.done.indexOf(3)>=0?'Boards 1 and 3 crowds':'Board 1 crowd')+' copied in. Proof: pass furniture, scatter, Agent passes beside — Locks hold.';}},
    {id:2,name:'BOARD LOOK',frags:['BACKDROP','PROPS','LIGHTING','COLOR'],
     mission:function(pr){return pr.next?('Board '+pr.next+' keeps its gameplay. We only change how it reads — backdrop, props, light, color.'):'Every board keeps its gameplay. We only change how it reads.';},
     diag:function(pr){return 'Before / after for '+(pr.next?'Board '+pr.next:'the cleared boards')+'. Look only — routes, speeds and rules untouched.';}},
    {id:3,name:'FIGHTING MECHANICS',frags:['TELL','ANSWER','COMBO','ROLE'],
     mission:function(pr){return pr.done.indexOf(4)>=0?'You have fought the Vault. Tune the tell and the answer here, same controller as live.':'The Vault fight is ahead. Practice reading tells here — same controller, no live clock.';},
     diag:function(pr){return 'Modal arena copy. Proof: every tell is answerable, combos cancel on hit, roles stay readable.';}},
    {id:4,name:'ANIMATION',frags:['CYCLE','ARC','TIMING','ANCHOR'],
     mission:function(){return 'Stand them beside the Runner. Legs visible, feet planted, no size pop between poses.';},
     diag:function(){return 'Cycle copy beside Runner reference.';}},
    {id:5,name:'CREATE NEW WORLDS',frags:['SHELL','LAYOUT','OBJECTIVE','EXIT'],devOnly:true,
     mission:function(pr){return pr.dev?'Build the world, complete it yourself in the loop, then submit it credited.':'Earned at the end of the developer path. Locked plainly until then — never bought.';},
     diag:function(pr){return pr.dev?'Your world, built from fix pieces (fragments). Proof: you can complete it start to exit.':'Developer only. Finish the path to earn world-building.';}}
  ];

  /* Luna is the Modal expert: she teaches the system while the
     developer uses it — diagnosis first, fragment advice second,
     loop proof third, submit last. Text is state/progress derived. */
  var EXPERT={
    1:{watch:'Watch feet, spacing and the Agent pass. If anyone sticks, clones or pops size, the fix is not ready.',
       why:{'SIZE':'match the height of the people in the game (NPCs) to your character (the Runner)','PATROL':'clean lanes past the furniture','SCATTER':'sidestep and flee on Agent approach','NO CLONES':'unique faces and outfits'}},
    2:{watch:'Compare before/after at phone size. If a route, door or prop reads worse, change look only — never gameplay.',
       why:{'BACKDROP':'city and glass depth','PROPS':'human-scale furniture placement','LIGHTING':'readable floor and faces','COLOR':'green/cyan balance without glare'}},
    3:{watch:'Read the tell before the hit lands. A fair fight gives an answer; mash and stunlock are failure signs.',
       why:{'TELL':'clear windup the player can read','ANSWER':'block, dash or parry window','COMBO':'hit-confirm chain, whiff punished','ROLE':'rusher, blocker and armor stay distinct'}},
    4:{watch:'Watch the feet: planted at every contact, no slide between frames, legs visible, and the cycle returns to its first frame without a pop.',
       why:{'CYCLE':'real walk/run/idle frames','ARC':'the path a move travels — how far a punch or kick reaches','TIMING':'startup, active and recovery match','ANCHOR':'where a character stands — feet stay planted'}},
    5:{watch:'Complete your own world start to exit. If you cannot finish it clean, a player will not either.',
       why:{'SHELL':'rooms, roofs and boundaries','LAYOUT':'route the player can read','OBJECTIVE':'one clear goal','EXIT':'phone or door that ends the loop'}}
  };
  /* v401 honest loop (D.L., after the blind playtest found the loop
     passed with any single fragment): every mode states up front
     what its loop checks, and the loop FAILS when the requirement
     is unmet — Luna names what failed and what to add. Failing is
     free: the copy is a safe place to fail, nothing is lost. */
  var REQUIREMENTS={
    1:{need:['SIZE','SCATTER'],fault:'NO CLONES',text:'SIZE (the crowd matches your character, the Runner) and SCATTER (the crowd breaks up when the Agent comes). This copy is seeded with an oversized clone, so NO CLONES is the fault here — never load it as a fix'},
    2:{need:['BACKDROP','LIGHTING'],text:'BACKDROP (the scene reads behind the play) and LIGHTING (floor and faces stay readable)'},
    3:{need:['TELL','ANSWER'],text:'both sides of a fair fight — TELL (a windup the player can read) and ANSWER (a way out: block, dash or parry)'},
    4:{need:['CYCLE','ANCHOR'],text:'CYCLE (real walk/run/idle frames) and ANCHOR (where a character stands — feet planted, no sliding)'},
    5:{need:['SHELL','LAYOUT','OBJECTIVE','EXIT'],text:'all four world pieces — SHELL, LAYOUT, OBJECTIVE and EXIT — plus a valid board package (the board as data) you can complete yourself'}
  };
  /* v413 per-mode proof (D.L., from the naive playtest): the proof
     text a mode shows must describe THAT mode's change. The
     contact/hurt/kneel/getup scale text is a FIGHTING proof; the
     Animation proof is feet, cycles and skating. Luna reads the
     mode's own proof in the expert check on the loop floor. */
  var PROOF={
    1:'the people match the Runner in size, pass the furniture cleanly, scatter when the Agent comes and let the Agent pass beside them — no clones, no bunching',
    2:'before and after, side by side at phone size — routes, doors and props still read clearly, and only the look changed, never the gameplay',
    3:'contact, hurt, kneel and getup all match player scale; every tell has an answer, combos cancel on hit, and the fighter types stay readable',
    4:'feet planted with no skating or sliding, the full cycle loops clean from its first frame back to its first, legs visible in every pose, and the mover matches the Runner standing beside them',
    5:'you can finish it yourself, start to exit, in the copy — and the package is valid data'
  };
  function proofText(o){return o?PROOF[o.id]||'':'';}
  /* v402 plain-words layer (D.L.): a new player may not know words
     like NPC, loop or anchor. Every player-facing term gets its
     plain name first, the term kept small after it; Luna defines
     each term the first time it appears, and the WORDS panel below
     can be opened any time. Short and friendly — no walls of text. */
  var MODE_PLAIN={1:'Fix the people in the game',2:'Change how a board looks',3:'Fix the fighting',4:'Fix how people move',5:'Build something new'};
  var FRAG_PLAIN={'SIZE':'same height as you','PATROL':'walking routes','SCATTER':'crowd runs apart','NO CLONES':'no copy people','BACKDROP':'the scene behind','PROPS':'furniture and objects','LIGHTING':'light and shadow','COLOR':'the colors','TELL':'the wind-up sign','ANSWER':'your way out','COMBO':'hit chains','ROLE':'fighter types','CYCLE':'movement frames','ARC':'the path a move travels','TIMING':'speed of moves','ANCHOR':'where the feet stand','SHELL':'the rooms and walls','LAYOUT':'the map layout','OBJECTIVE':'the goal','EXIT':'the way out'};
  var GLOSSARY=[
    ['NPC','a person in the game who is not you'],
    ['Runner','your character — the one you play'],
    ['Loop','a test run — the copy plays itself to check your fix'],
    ['Fragment','one fix piece you load into the copy'],
    ['Test copy','a copy of the live game; the real game is never touched here'],
    ['Modal','this workshop — fix things safely, then send them for review'],
    ['Anchor','where a character stands — feet planted, no sliding'],
    ['Arc','the path a move travels through the air'],
    ['Model','the 3D figure of a person or thing'],
    ['Developer','someone who builds the game — here, that is you'],
    ['Review queue','the list a reviewer checks before anything ships'],
    ['Submit','send your finished fix for review'],
    ['Mode','the kind of thing you want to fix'],
    ['Clear','boards you have finished'],
    ['Package','a build wrapped up as data — no code'],
    ['Import','bring a finished package back into Modal — paste it or pick the file, and Modal checks it'],
    ['Brief','the build checklist: goal, controls, assets, rules, locks, test proof'],
    ['Kind','what a package is: a board (world), a feature, or a mechanic'],
    ['Mechanic','one rule of play, like Bullet Time, carried as safe numbers'],
    ['Proof','evidence your build works: a playtest here, or before/after notes'],
    ['Shipped','live in the game — a reviewer shipped it, players can play it, and the builder is named on the credits page'],
    ['Credits page','the game page that names everyone whose build shipped'],
    ['Agent','the hunter inside the game']
  ];
  function loopRequirement(o){return o?REQUIREMENTS[o.id]:null;}
  function loopCheck(){
    if(!state.option)return {ok:false,missing:[],bad:[],note:'Pick a mode first — the loop has nothing to test yet.'};
    var picked=pickedList();
    if(state.option.id===5){
      var miss5=REQUIREMENTS[5].need.filter(function(f){return !state.picked[f];});
      if(miss5.length)return {ok:false,missing:miss5,bad:[],note:'Your world is missing '+miss5.join(' + ')+'. A world needs SHELL + LAYOUT + OBJECTIVE + EXIT loaded before the loop can run it.'};
      var chk=pkgCheck();
      if(!chk.ok)return {ok:false,missing:[],bad:[],note:'Your board package (the board as data) is not ready yet: '+chk.errors.join(' ')};
      return {ok:true,missing:[],bad:[],note:'SHELL + LAYOUT + OBJECTIVE + EXIT held and the package is valid — you completed the world in the copy, start to exit.'};
    }
    var req=REQUIREMENTS[state.option.id];
    var missing=req.need.filter(function(f){return !state.picked[f];});
    var bad=(req.fault&&picked.indexOf(req.fault)>=0)?[req.fault]:[];
    if(missing.length||bad.length){
      var parts=[];
      if(missing.length)parts.push('missing '+missing.join(' + ')+' — tap those fragment chips to load them');
      if(bad.length)parts.push(bad.join(' ')+' is loaded, but in this copy that fragment is the fault itself, not a fix — tap it to unload it');
      return {ok:false,missing:missing,bad:bad,note:'The copy still fails: '+parts.join('; ')+'.'};
    }
    return {ok:true,missing:[],bad:[],note:picked.join(' + ')+' held in the copy.'};
  }
  /* v413 consistent steps (D.L.): a step is a stage of the job,
     not a fragment count — 1 write the brief, 2 pick a mode,
     3 load fragments, 4 run the loop, 5 submit. Step 1 used to be
     "open", which the playtest never saw (Modal opened already
     showing STEP 2/5); the brief is now a visible, doable Step 1,
     and the counter only advances when its work exists. */
  function briefReady(){
    return !!(state.briefMade||String((state.brief&&state.brief.goal)||'').trim());
  }
  function expertStep(){
    if(state.submitted||state.loopPassed)return 5;
    if(state.option)return pickedList().length?4:3;
    if(state.entered&&briefReady())return 2;
    return 1;
  }
  /* v413 goal-aware expert pick (D.L., from the naive playtest):
     Luna's recommendation follows the goal the builder wrote in
     the brief — never against it. The playtest goal was "improve
     the walking animation of the NPCs" and the old progress pick
     said FIGHTING; movement words are therefore checked before
     people words, so that goal lands on ANIMATION. With no goal
     written, the progress-based pick below is the fallback. */
  /* v414: ONE goal-to-mode table, shared by the brief's expert
     pick AND Ask Luna's "which mode" answers, so the two can
     never disagree again (the v413 re-test caught exactly that). */
  function modeForText(t){
    t=String(t||'').toLowerCase();
    if(!t)return null;
    function has(words){return words.some(function(w){return t.indexOf(w)>=0;});}
    if(has(['walk','anim','cycle','gait','stride','skating','sliding','movement','feet']))return OPTIONS[3];
    if(has(['fight','combat','punch','kick','parry','combo','takedown']))return OPTIONS[2];
    if(has(['look','color','colour','light','backdrop','paint','scene','visual']))return OPTIONS[1];
    if(has(['npc','people','crowd','patrol','behavio','clone','bunch']))return OPTIONS[0];
    if(has(['world','board','level','map','room','roof']))return OPTIONS[4];
    if(has(['move','moving','motion']))return OPTIONS[3];
    return null;
  }
  function goalMode(){
    var g='';
    try{g=String((state.brief&&state.brief.goal)||'');}catch(e){}
    return modeForText(g);
  }
  function recommendedMode(pr){
    var gm=goalMode();
    if(gm)return gm;
    if(pr.done.indexOf(1)<0)return OPTIONS[0];
    if(pr.done.indexOf(4)>=0)return OPTIONS[2];
    if(pr.next)return OPTIONS[1];
    return OPTIONS[3];
  }
  /* v413 brief prefill, v414 corrected (D.L., from the re-test):
     the per-mode starter lines are EXAMPLE HINTS only. Picking a
     mode shows them as grey placeholder text under each line —
     they are never written into the brief by themselves. They
     become the builder's words only when the builder types over
     them or taps USE EXAMPLE LINES on purpose. (In v413 picking
     a mode silently filled the empty lines with the NPC starter,
     which muddied any other goal.) */
  var BRIEF_PREFILL={
    1:{goal:'Make the people in the game (NPCs) move right — same size as me, clean walking routes, no clones.',controls:'No new controls — the people move on their own.',assets:'The people already in the game.',rules:'Pass the furniture, scatter when the Agent comes, no bunching.',locks:'Lock #1 (how the crowd reacts) and Lock #3 (feet on the same ground line).',proof:'The crowd walks clean routes, scatters for the Agent, and he passes beside them.'},
    2:{goal:'Change how a board looks — backdrop, props, light and color. Gameplay stays exactly the same.',controls:'No new controls — look only.',assets:'Backdrop art, props and lighting for the board.',rules:'Routes, speeds and rules never change — only how it reads.',locks:'None — look only. The Locks still win at review.',proof:'Before and after read clearly at phone size; every route and door still shows.'},
    3:{goal:'Tune the fighting — clear tells, a fair answer to every move, combos that cancel on hit.',controls:'The same fight buttons as the live game.',assets:'The fighter poses already in the game.',rules:'Every tell can be answered; no mash, no stunlock.',locks:'None. The Agent can never be structure-broken — that rule stays.',proof:'Contact, hurt, kneel and getup match player scale beside the Runner.'},
    4:{goal:'Improve the walking animation of the people in the game (NPCs) — a clean walk cycle that loops smoothly.',controls:'No new controls — walking plays on its own.',assets:'The walk, run and idle frames already in the game.',rules:'Feet stay planted, no sliding or skating; the cycle returns to its first frame with no pop; sizes never change.',locks:'Lock #3 — feet stay on the same ground line as the Runner.',proof:'The cycle plays beside the Runner: feet planted, no skating, legs visible.'},
    5:{goal:'Build a new world of my own, start to exit.',controls:'The same controller as the live game.',assets:'Rooms, a route, one clear goal and an exit — built from the four world pieces.',rules:'I can finish it myself, start to exit, before anyone else is asked to.',locks:'All of them — the Locks win over every package.',proof:'I complete the world in the loop here, start to exit.'}
  };
  function prefillBrief(o){
    if(!o||!BRIEF_PREFILL[o.id])return;
    /* v414: hints only — state.brief is never touched here. */
    state.briefHints=BRIEF_PREFILL[o.id];
    state.briefHintMode=o.id;
  }
  /* v414: the ONLY way example lines become brief content
     without typing — the builder taps USE EXAMPLE LINES on
     purpose. Fills still-empty lines from the current hints;
     anything already written is never overwritten. */
  function useExampleLines(){
    var h=state.briefHints;if(!h)return 0;
    var filled=0;
    ['goal','controls','assets','rules','locks','proof'].forEach(function(f){
      if(!String(state.brief[f]||'').trim()&&h[f]){state.brief[f]=h[f];filled++;}
    });
    if(filled)syncBrief();
    return filled;
  }
  var BRIEF_FIELDS=['goal','controls','assets','rules','locks','proof'];
  var BRIEF_FIELD_NAMES={goal:'GOAL',controls:'CONTROLS',assets:'ASSETS',rules:'RULES',locks:'LOCKS',proof:'TEST PROOF'};
  function briefBlanks(){
    return BRIEF_FIELDS.filter(function(f){return !String((state.brief||{})[f]||'').trim();});
  }
  function nextFragment(){
    if(!state.option)return null;
    for(var i=0;i<state.option.frags.length;i++)if(!state.picked[state.option.frags[i]])return state.option.frags[i];
    return null;
  }
  function fragmentAdvice(f){
    if(!state.option||!f)return '';
    var why=EXPERT[state.option.id].why[f];
    return f+(why?' — '+why:'');
  }
  var state={open:false,entered:false,option:null,picked:{},loopPassed:false,loopFailed:false,submitted:false,guideNote:'',pkg:null,pkgMsg:'',askQ:'',askA:'',askBusy:false,submitMsg:'',confirmMode:0,confirmExit:false,showWords:false,
    /* v413: the Step 1 brief lives in state (mirrored into the
       package brief by syncBrief), briefMade marks MAKE MY BRIEF,
       unloadArm is the armed fragment chip, importMsg is Luna's
       plain-words verdict on the last package import. */
    brief:{goal:'',controls:'',assets:'',rules:'',locks:'',proof:''},briefMade:false,unloadArm:null,importMsg:'',
    /* v414: briefHints = the grey example lines for the picked
       mode (never content); _focusStep = the step open() wants
       scrolled to the top of the panel, consumed by render(). */
    briefHints:null,briefHintMode:0,_focusStep:null};
  /* v401 no silent loss (D.L.): the working session — mode,
     fragments, loop result — is saved on this device as you work.
     EXIT and re-entry resume it; Luna says so when it happens. */
  var SESSION_KEY='xtrix-modal-session-v1';
  function persist(){
    try{
      if(state.submitted||(!state.option&&!briefReady())){localStorage.removeItem(SESSION_KEY);return;}
      localStorage.setItem(SESSION_KEY,JSON.stringify({option:state.option?state.option.id:null,picked:state.picked,loopPassed:!!state.loopPassed,brief:state.brief,briefMade:!!state.briefMade}));
    }catch(e){}
  }
  function restore(){
    try{
      var raw=localStorage.getItem(SESSION_KEY);if(!raw)return false;
      var s=JSON.parse(raw);if(!s)return false;
      if(s.brief)['goal','controls','assets','rules','locks','proof'].forEach(function(f){
        if(typeof s.brief[f]==='string')state.brief[f]=s.brief[f];});
      if(s.briefMade)state.briefMade=true;
      var o=OPTIONS.filter(function(x){return x.id===s.option;})[0];
      if(!o){
        if(state.briefMade||String(state.brief.goal||'').trim()){
          state.entered=true;
          state.guideNote='Welcome back — I saved your brief on this device, so nothing was lost. It is in the Step 1 form below; pick up right where you left off.';
          return true;
        }
        return false;
      }
      state.option=o;state.entered=true;
      state.picked={};Object.keys(s.picked||{}).forEach(function(k){if(o.frags.indexOf(k)>=0&&s.picked[k])state.picked[k]=true;});
      state.loopPassed=!!s.loopPassed;
      var pl=pickedList();
      state.guideNote='Welcome back — I saved your place on this device, so nothing was lost: mode '+o.id+' '+o.name+(pl.length?', fragments '+pl.join(' + ')+' loaded':'')+(state.loopPassed?', and your loop already PASSED — the submit summary is below the cards':'')+'. Pick up right where you left off.';
      return true;
    }catch(e){return false;}
  }
  function pkgApi(){return window.XtrixModalPackage||null;}
  function ensurePkg(){if(!state.pkg&&pkgApi())state.pkg=pkgApi().sample();return state.pkg;}
  /* v413: the Step 1 flow brief and the mode-5 package brief are
     the same brief. Keep them in step field by field — a non-empty
     line is never overwritten by an empty one. */
  function syncBrief(){
    var a=pkgApi();if(!a)return;
    var p=ensurePkg();if(!p)return;
    if(!p.brief)p.brief={goal:'',controls:'',assets:'',rules:'',locks:'',proof:''};
    ['goal','controls','assets','rules','locks','proof'].forEach(function(f){
      if(!String(state.brief[f]||'').trim()&&String(p.brief[f]||'').trim())state.brief[f]=p.brief[f];
      if(!String(p.brief[f]||'').trim()&&String(state.brief[f]||'').trim())p.brief[f]=state.brief[f];
    });
  }
  /* v413: one import path for paste + file. The verdict comes
     back in plain words either way; a good package loads its
     pieces and marks the brief as made (the brief came home). */
  function importPackageText(text){
    var a=pkgApi();
    if(!a)return {ok:false,msg:'NOT IMPORTED — the package checker is still loading. Give it a second and try again.'};
    var r=a.parse(String(text==null?'':text));
    if(!r.ok)return {ok:false,msg:'NOT IMPORTED — '+r.errors.join(' ')+' A package is the data file (JSON) your Muse packs from your brief: paste the whole thing, nothing else.'};
    state.pkg=r.package;state.picked={};
    (r.package.fragments||[]).forEach(function(f){state.picked[f]=true;});
    state.loopPassed=false;state.submitted=false;state.briefMade=true;state.unloadArm=null;
    if(r.package.brief)['goal','controls','assets','rules','locks','proof'].forEach(function(f){
      if(String(r.package.brief[f]||'').trim())state.brief[f]=r.package.brief[f];});
    return {ok:true,msg:'IMPORTED ✓ — "'+r.package.title+'" is a valid '+(r.package.kind||'board')+' package, and its pieces are loaded. To finish it: open 5. CREATE NEW WORLDS to check its proof, run the LOOP (Step 4), then SUBMIT (Step 5). Nothing ships without Admin review.'};
  }
  function pkgCheck(){var a=pkgApi();if(!a)return {ok:false,errors:['Package system loading.'],package:null};var p=ensurePkg();p.fragments=pickedList();return a.validate(p);}
  function devUnlocked(){
    try{return !!(window.XtrixFreed&&((window.XtrixFreed.developerMode&&window.XtrixFreed.developerMode())||(window.XtrixFreed.isAdmin&&window.XtrixFreed.isAdmin())));}catch(e){return false;}
  }
  /* Developers only: same predicate as Option 5. Guests, signed-in
     non-Freed, and Freed with developer mode off get no entry and
     open() refuses even if called directly. */
  function canOpen(){return devUnlocked();}
  function refreshEntry(){
    var b=document.getElementById('modalBtn');
    if(b)b.classList.toggle('hidden',!canOpen());
    if(state.open&&!canOpen())close();
    return canOpen();
  }

  function progress(){
    var done=[],save=null;
    try{save=window.JackSave&&window.JackSave.data();}catch(e){}
    [1,2,3,4,5].forEach(function(n){
      var d=false;try{d=window.JackSave?window.JackSave.boardDone(n):!!(save&&save.boards&&save.boards[n]);}catch(e){}
      if(d)done.push(n);});
    var next=[1,2,3,4,5].filter(function(n){return done.indexOf(n)<0;})[0]||null;
    var pending=0;try{pending=(JSON.parse(localStorage.getItem('xtrix-modal-submissions-v1')||'[]')||[]).filter(function(r){return r&&r.status==='PENDING';}).length;}catch(e){}
    return {done:done,next:next,pending:pending,freed:done.length>0,dev:devUnlocked()};
  }
  function pickedList(){return Object.keys(state.picked).filter(function(k){return state.picked[k];});}
  /* v413 arm-to-unload (D.L., from the naive playtest): tapping a
     LOADED chip used to unload it silently — the playtest only
     found out by accident. Now the first tap only ARMS the unload
     (the chip says TAP AGAIN TO UNLOAD and Luna explains); the
     second tap unloads. A first tap on an unloaded chip still
     loads instantly. Arming changes nothing: the loop result and
     all work stay exactly as they were. */
  function toggleFragment(f){
    if(state.picked[f]&&state.unloadArm!==f){state.unloadArm=f;return 'armed';}
    state.unloadArm=null;
    state.picked[f]=!state.picked[f];
    state.loopPassed=false;state.loopFailed=false;state.submitted=false;state.submitMsg='';
    return state.picked[f]?'loaded':'unloaded';
  }
  /* v401 Luna teaches every step in plain words (D.L.): what the
     player is doing, what the words mean, what happens next — never
     blind button presses. */
  function missionLine(){
    var pr=progress(),picked=pickedList(),next=nextFragment();
    if(state.guideNote)return state.guideNote;
    if(state.submitted)return 'Step 5 of 5 — SUBMIT: done. Your fix went to the review queue in the Admin console. A reviewer decides there; the live game stays untouched until they approve. Pick another mode, or EXIT — nothing else happens by itself.';
    if(state.loopPassed)return 'Step 5 of 5 — SUBMIT: the loop proved '+picked.join(' + ')+' holds in the copy. Read the summary below the cards — it shows exactly what SUBMIT '+(state.option&&state.option.id===5?'WORLD':'FIX')+' sends: this mode, these fragments and the loop result, to the review queue. The live game stays untouched until review approves.';
    if(state.option&&picked.length){
      var req=loopRequirement(state.option);
      return 'Step 4 of 5 — RUN THE LOOP: the loop (a test run — the copy plays itself) checks '+(req?req.text:'your fragments')+'. Tap LOOP up top and watch the floor. It passes only if that requirement is met — and if it fails, I will tell you exactly what is missing. Failing costs nothing.';
    }
    if(state.option){
      var req2=loopRequirement(state.option);
      var firstUse=state.option.id===1?' NPC means a person in the game who is not you; the Runner is your character.':state.option.id===4?' ANCHOR means where a character stands; ARC means the path a move travels.':state.option.id===5?' A package is your new board wrapped up as data — no code.':'';
      return 'Step 3 of 5 — LOAD FRAGMENTS: a fragment is one fix piece — tap a chip below to load it into the copy. To unload a loaded piece, tap its chip twice: the first tap only arms it, so a piece is never dropped by accident.'+firstUse+' For '+state.option.name+', the loop will check: '+(req2?req2.text:'')+'. Start with '+fragmentAdvice(nextFragment())+'.';
    }
    if(state.entered){
      if(!briefReady()){
        return 'Step 1 of 5 — WRITE YOUR BRIEF: a brief is a short note that says what you want, in plain words. The form is right below — six short lines: GOAL (what you want to build or fix), CONTROLS (how the player uses it), ASSETS (what it needs), RULES (how it behaves), LOCKS (which game rules it touches) and TEST PROOF (how a test shows it works). Fill in what you can — the GOAL line matters most — then tap MAKE MY BRIEF. I turn it into one brief you hand to your own Muse; your Muse builds it and packs it as data, and you bring the package back with IMPORT PACKAGE, right under the form.';
      }
      var rec=recommendedMode(pr);
      var goal=String((state.brief&&state.brief.goal)||'').trim();
      if(goal&&goalMode()){
        return 'Step 2 of 5 — PICK A MODE: a mode is the kind of thing you want to fix. Your brief says: "'+goal+'". For that goal, my expert pick is: '+rec.id+' '+rec.name+' — '+(MODE_PLAIN[rec.id]||'')+'. Tap that card and I will tell you what its loop checks before you load anything.';
      }
      return 'Step 2 of 5 — PICK A MODE: a mode is the kind of thing you want to fix. My expert pick for your progress: '+rec.id+' '+rec.name+'. Tap a card and I will tell you what its loop checks before you load anything.';
    }
    return 'I am Luna, your Modal expert. Modal is a TEST COPY — a copy of the live game where you fix things safely; the real game is never touched here. It is a tool for developers — people who build the game; here, that is you. Step 1 of 5 — WRITE YOUR BRIEF: tap OPEN MODAL and I will walk you through it — brief first, then a mode, fragments, the loop, and submit.';
  }
  function guideLine(){return missionLine();}
  function expertCheck(){
    if(!state.option)return 'Luna expert check: choose a mode first. Diagnosis comes before fragments — no guessing.';
    var req=loopRequirement(state.option);
    return 'Luna expert check — '+state.option.diag(progress())+' '+EXPERT[state.option.id].watch+' Proof for this mode: '+PROOF[state.option.id]+'.'+(req?' This loop checks: '+req.text+'.':'');
  }
  function statusLine(){
    var pr=progress(),picked=pickedList();
    var bits=['TEST COPY = A COPY OF THE LIVE GAME (REAL GAME UNTOUCHED)','STEP '+expertStep()+'/5'];
    bits.push(pr.done.length?('CLEAR '+pr.done.join('/')+' = BOARDS YOU HAVE FINISHED'):'NO BOARDS CLEAR YET');
    if(pr.next)bits.push('NEXT BOARD '+pr.next);
    if(pr.pending)bits.push(pr.pending+' WAITING FOR REVIEW');
    if(state.option)bits.push('MODE '+state.option.id+' '+state.option.name);
    if(picked.length)bits.push(picked.join('+'));
    bits.push(state.submitted?'SUBMITTED (SENT FOR REVIEW)':state.loopPassed?'LOOP (TEST RUN) PASSED':state.option?'LOOP (TEST RUN) NOT RUN':'CHOOSE MODE');
    return bits.join(' · ');
  }
  function css(){
    if(document.getElementById('xtrix-modal-css'))return;
    var s=document.createElement('style');s.id='xtrix-modal-css';
    s.textContent=[
    '#xtrixModal{--uw:min(1vw,1.7778dvh);--uh:min(1dvh,.5625vw);position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:calc(var(--uw)*100);height:calc(var(--uh)*100);z-index:9999;box-shadow:0 0 0 100vmax #010604;background:#010604;color:#eafff0;font-family:\'Segoe UI\',system-ui,-apple-system,Roboto,Arial,sans-serif;overflow:hidden;padding:8px 12px;box-sizing:border-box;display:flex;flex-direction:column;gap:6px}',
    '#xtrixModal .m-top{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;flex:0 0 auto}',
    '#xtrixModal .m-op{display:flex;gap:10px;align-items:stretch;width:min(calc(var(--uw)*47),540px);min-width:300px;border:1px solid rgba(43,255,160,.85);background:linear-gradient(120deg,rgba(0,26,22,.88),rgba(0,10,8,.82));padding:6px 12px 6px 6px;clip-path:polygon(14px 0,calc(100% - 14px) 0,100% 14px,100% calc(100% - 14px),calc(100% - 14px) 100%,14px 100%,0 calc(100% - 14px),0 14px);box-shadow:0 0 18px rgba(0,255,170,.25)}',
    '#xtrixModal .m-face{position:relative;flex:0 0 68px;width:68px;min-height:76px;border:1px solid rgba(43,255,160,.7);overflow:hidden;background:#02120c;clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}',
    '#xtrixModal .m-face img.m-portrait{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center top;display:block}',
    '#xtrixModal .m-wavebars{position:absolute;left:0;right:0;bottom:0;height:16px;display:flex;align-items:center;gap:2px;padding:2px 5px;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,8,5,.92) 45%)}',
    '#xtrixModal .m-wavebars i{flex:1;background:#2bff9a;box-shadow:0 0 5px #2bff9a;display:block}',
    '#xtrixModal .m-opmain{min-width:0;display:flex;flex-direction:column;justify-content:center}',
    '#xtrixModal .m-opmain b{color:#2bff9a;letter-spacing:.22em;font-size:13px}',
    '#xtrixModal .m-opmain p{margin:3px 0 0;font-size:clamp(13px,calc(var(--uh)*2.6),17px);line-height:1.28;color:#fff}',
    '#xtrixModal .m-title{align-self:flex-start;flex:0 1 auto;text-align:center;font-size:clamp(19px,calc(var(--uh)*4.6),30px);font-weight:600;letter-spacing:.34em;text-indent:.34em;color:#eafff0;text-shadow:0 0 16px rgba(43,255,154,.8);border:1px solid rgba(43,255,160,.85);padding:8px 26px;background:linear-gradient(180deg,rgba(0,34,24,.88),rgba(0,12,8,.85));clip-path:polygon(16px 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,16px 100%,0 50%)}',
    '#xtrixModal .m-actions{display:flex;gap:8px;flex:0 0 auto}',
    '#xtrixModal .m-btn{background:rgba(0,24,14,.92);color:#eafff0;border:1px solid rgba(43,255,160,.9);padding:10px 20px;font:inherit;font-size:14px;font-weight:600;letter-spacing:.16em;cursor:pointer;clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,10px 100%,0 50%)}',
    '#xtrixModal .m-btn:disabled{opacity:.55;cursor:not-allowed;color:#bfe9d2}',
    '#xtrixModal .m-status{flex:0 0 auto;margin:0;align-self:flex-start;border:1px solid rgba(43,255,160,.55);background:rgba(0,18,12,.78);padding:4px 14px;font-size:clamp(10px,calc(var(--uh)*2),12.5px);letter-spacing:.14em;color:#c8ffd8;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}',
    '#xtrixModal .m-cards{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;flex:1 1 auto;min-height:0}',
    '#xtrixModal .m-card{position:relative;min-height:0;overflow:hidden;text-align:left;background:linear-gradient(180deg,rgba(0,40,18,.9),rgba(0,10,4,.95));border:1px solid rgba(43,255,160,.8);color:#eafff0;font:inherit;cursor:pointer;padding:0;clip-path:polygon(0 0,calc(100% - 18px) 0,100% 18px,100% 100%,18px 100%,0 calc(100% - 18px))}',
    '#xtrixModal .m-card .m-art{position:absolute;inset:0;background-size:cover;background-position:center top;filter:brightness(.72) saturate(.9)}',
    '#xtrixModal .m-card .m-pad{position:relative;z-index:1;height:100%;box-sizing:border-box;display:flex;flex-direction:column;padding:8px 10px;background:linear-gradient(180deg,rgba(0,32,16,.92) 0,rgba(0,20,10,.55) 34%,rgba(0,6,3,.18) 55%,rgba(0,6,3,.88) 100%)}',
    '#xtrixModal .m-card .n{font-size:clamp(20px,calc(var(--uh)*4.4),30px);font-weight:700;color:#46ff7a;line-height:1;text-shadow:0 0 10px rgba(43,255,106,.7)}',
    '#xtrixModal .m-card b{font-size:clamp(12px,calc(var(--uh)*2.5),16px);letter-spacing:.08em;line-height:1.15;margin-top:2px}',
    '#xtrixModal .m-card p{margin:auto 0 0;font-size:clamp(10.5px,calc(var(--uh)*2.1),13px);line-height:1.3;color:#eafff0}',
    '#xtrixModal .m-card.sel{box-shadow:0 0 0 2px #2bff9a inset,0 0 22px rgba(43,255,154,.55)}',
    '#xtrixModal .m-card.locked{cursor:not-allowed;border-color:rgba(160,180,170,.5)}',
    '#xtrixModal .m-card.locked .m-art{filter:brightness(.38) saturate(.5)}',
    '#xtrixModal .m-card.locked .n,#xtrixModal .m-card.locked b{color:#9fb8aa}',
    '#xtrixModal .m-bottom{display:flex;gap:8px;flex:0 0 calc(var(--uh)*21);min-height:86px}',
    '#xtrixModal .m-loop{flex:1 1 52%;min-width:0;border:1px solid rgba(25,211,255,.75);background:linear-gradient(180deg,rgba(0,24,40,.72),rgba(0,8,4,.88));padding:8px 12px;position:relative;overflow:hidden;clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,14px 100%,0 calc(100% - 14px))}',
    '#xtrixModal .m-loop p{margin:2px 0;font-size:clamp(11px,calc(var(--uh)*2.2),13.5px);line-height:1.3}',
    '#xtrixModal .m-frags{flex:1 1 48%;display:flex;gap:7px;flex-wrap:wrap;align-content:center;align-items:center;border:1px solid rgba(43,255,160,.45);background:rgba(0,14,9,.8);padding:8px 10px;clip-path:polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px)}',
    '#xtrixModal .m-frags .m-note{flex:1 0 100%;font-size:11px;letter-spacing:.2em;color:#2bff9a}',
    '#xtrixModal .m-chip{border:1px solid rgba(25,211,255,.85);color:#bffcff;background:rgba(0,20,30,.9);padding:8px 14px;font:inherit;font-size:12.5px;font-weight:600;letter-spacing:.1em;cursor:pointer;clip-path:polygon(9px 0,calc(100% - 9px) 0,100% 50%,calc(100% - 9px) 100%,9px 100%,0 50%)}',
    '#xtrixModal .m-chip:disabled{opacity:.5;cursor:not-allowed}',
    '#xtrixModal .m-chip.sel{box-shadow:0 0 16px rgba(25,211,255,.8) inset;color:#fff}',
    '#xtrixModal .m-chip img{width:22px;height:22px;object-fit:contain;vertical-align:middle;margin-right:6px}',
    '#xtrixModal .m-submit{margin-left:auto;background:rgba(10,92,34,.95);font-size:15px}',
    '#xtrixModal .m-note{color:#c8ffd8;text-shadow:0 1px 3px #000}',
    '#xtrixModal .m-bg{position:fixed;inset:0;background-size:cover;background-position:center;z-index:-1;filter:brightness(.5) saturate(.8) contrast(1.05)}',
    '#xtrixModal .m-shade{position:fixed;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,8,4,.35) 45%,rgba(0,0,0,.68));z-index:0;pointer-events:none}',
    '#xtrixModal .m-rain{position:fixed;top:0;bottom:0;width:44px;background-size:auto 100%;opacity:.2;pointer-events:none;z-index:0}',
    '#xtrixModal>*{position:relative;z-index:1}',
    '#xtrixModal .m-entry{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}',
    '#xtrixModal .m-term{display:block;max-height:min(calc(var(--uh)*52),calc(100dvh - 216px));max-width:min(340px,calc(var(--uw)*44));object-fit:contain;filter:drop-shadow(0 0 24px rgba(25,211,255,.45))}',
    '#xtrixModal .m-open{font-size:clamp(17px,calc(var(--uh)*3.6),22px);padding:12px 44px;background:rgba(6,90,34,.94)}',
    '#xtrixModal .m-ba{display:flex;gap:8px}',
    '#xtrixModal .m-ba figure{flex:1;margin:0;min-width:0}',
    '#xtrixModal .m-ba img{width:100%;height:calc(var(--uh)*11);object-fit:cover;display:block;border:1px solid #2bff6a}',
    '#xtrixModal .m-thumbs{display:flex;gap:6px;margin-top:4px}',
    '#xtrixModal .m-thumbs figure{flex:1;margin:0;min-width:0;text-align:center;font-size:9px;letter-spacing:.12em}',
    '#xtrixModal .m-thumbs img{width:100%;height:calc(var(--uh)*5.5);object-fit:cover;display:block;border:1px solid rgba(43,255,154,.6)}',
    '#xtrixModal .m-loopbg{position:absolute;inset:0;background-size:cover;background-position:center;filter:brightness(.62) saturate(.85)}',
    '#xtrixModal .m-loop>*{position:relative;z-index:1}',
    '#xtrixModal .m-stage{position:absolute;inset:0;width:100%;height:100%;z-index:0}',
    '#xtrixModal .m-ic{width:20px;height:20px;object-fit:contain;vertical-align:middle;margin-right:6px}',
    '#xtrixModal .m-stamp{width:54px;height:28px;object-fit:contain;vertical-align:middle}',
    '#xtrixModal .m-title.long{font-size:clamp(14px,calc(var(--uh)*3.2),20px);letter-spacing:.18em;text-indent:.18em;padding:10px 20px}',
    '#xtrixModal{padding:10px 14px;gap:4px;font-family:\'Arial Narrow\',\'Segoe UI\',system-ui,sans-serif}',
    '#xtrixModal .m-screenframe{position:absolute;inset:0;background-size:100% 100%;pointer-events:none;z-index:2}',
    '#xtrixModal .m-top{height:calc(var(--uh)*24);min-height:104px;align-items:flex-start;gap:8px}',
    '#xtrixModal .m-op{position:relative;width:calc(var(--uw)*42);min-width:0;height:100%;border:0;background-size:100% 100%;background-repeat:no-repeat;clip-path:none;box-shadow:none;padding:0}',
    '#xtrixModal .m-face{position:absolute;left:4.6%;top:18%;width:25.5%;height:64%;border:0;clip-path:polygon(12% 0,100% 0,100% 88%,88% 100%,0 100%,0 12%)}',
    '#xtrixModal .m-wavebars{display:none}',
    '#xtrixModal .m-opmain{position:absolute;left:34%;right:4%;top:5%;bottom:8%;justify-content:flex-start}',
    '#xtrixModal .m-opmain b{font-size:clamp(13px,calc(var(--uh)*3),20px);letter-spacing:.18em;padding-top:1%}',
    '#xtrixModal .m-opmain p{margin-top:13%;font-size:clamp(12px,calc(var(--uh)*2.9),19px);line-height:1.25;font-weight:600;text-shadow:0 2px 4px #000}',
    '#xtrixModal .m-title{width:calc(var(--uw)*33);height:58%;display:flex;align-items:center;justify-content:center;border:0;background-size:100% 100%;background-repeat:no-repeat;clip-path:none;padding:0;font-size:clamp(24px,calc(var(--uh)*6.4),46px);font-weight:800;letter-spacing:.14em;text-indent:.14em}',
    '#xtrixModal .m-title.long{font-size:clamp(13px,calc(var(--uh)*3.4),22px);letter-spacing:.06em;text-indent:.06em;padding:0 8%}',
    '#xtrixModal .m-actions{width:calc(var(--uw)*21);height:42%;background-size:100% 100%;background-repeat:no-repeat;gap:0}',
    '#xtrixModal .m-actions .m-btn{flex:1;background:transparent;border:0;clip-path:none;padding:0;font-size:clamp(12px,calc(var(--uh)*3),19px);font-weight:800;letter-spacing:.08em}',
    '#xtrixModal .m-status{position:absolute;left:50%;transform:translateX(-50%);top:calc(calc(var(--uh)*24) + 2px);z-index:3;white-space:nowrap;max-width:calc(var(--uw)*96);overflow:hidden;text-overflow:ellipsis;font-size:clamp(9px,calc(var(--uh)*1.8),12px)}',
    '#xtrixModal .m-cards{gap:10px;padding-top:18px}',
    '#xtrixModal .m-card{border:0;background-size:100% 100%;background-repeat:no-repeat;background-color:transparent;clip-path:none;text-align:center}',
    '#xtrixModal .m-card .m-art{inset:35% 7% 5% 7%;filter:brightness(.92) saturate(1.02)}',
    '#xtrixModal .m-card .m-pad{padding:5% 8% 8%;background:none;align-items:center}',
    '#xtrixModal .m-card .n{font-size:clamp(20px,calc(var(--uh)*4.8),32px);color:#eafff0}',
    '#xtrixModal .m-card b{font-size:clamp(12px,calc(var(--uh)*3),20px);letter-spacing:.04em;text-transform:uppercase}',
    '#xtrixModal .m-card p{position:absolute;left:9%;right:9%;bottom:7%;margin:0;background:rgba(0,8,4,.78);padding:3px;font-size:clamp(10px,calc(var(--uh)*2.2),14px);font-weight:700;letter-spacing:.08em}',
    '#xtrixModal .m-card.sel{filter:brightness(1.18) drop-shadow(0 0 14px rgba(43,255,154,.75));box-shadow:none}',
    '#xtrixModal .m-card.locked .m-art{filter:brightness(.3) saturate(.4)}',
    '#xtrixModal .m-bottom{flex:0 0 calc(var(--uh)*20);min-height:92px;gap:8px}',
    '#xtrixModal .m-loop{flex:1 1 44%}',
    '#xtrixModal .m-frags{position:relative;flex:1 1 56%;border:0;background-size:100% 100%;background-repeat:no-repeat;background-color:transparent;clip-path:none;padding:0;display:block}',
    '#xtrixModal .m-frags>.m-note{position:absolute;left:2%;top:-17px;font-size:clamp(10px,calc(var(--uh)*2.2),15px);font-weight:800;letter-spacing:.14em}',
    '#xtrixModal .m-chip{position:absolute;top:16%;width:13.5%;height:68%;border:0;background:transparent;clip-path:none;padding:0;color:#fff;font-size:clamp(8px,calc(var(--uh)*1.9),12px);font-weight:800;letter-spacing:.02em;text-shadow:0 2px 3px #000;display:flex;flex-direction:column;align-items:center;justify-content:flex-end}',
    '#xtrixModal .m-chip img{display:none}',
    '#xtrixModal .m-chip.sel{box-shadow:none;filter:drop-shadow(0 0 10px #fff);color:#fff}',
    '#xtrixModal .m-chip:disabled{opacity:.75}',
    '#xtrixModal .m-submit{position:absolute;right:1%;top:14%;width:24%;height:72%;margin:0;border:0;background-size:100% 100%;background-repeat:no-repeat;background-color:transparent;clip-path:none;padding:0 4% 0 9%;font-size:clamp(12px,calc(var(--uh)*3.2),21px);font-weight:800;letter-spacing:.05em;color:#fff;text-shadow:0 2px 4px #063}',
    '#xtrixModal .m-submit .m-ic{display:none}',
    '#xtrixModal .m-bg{filter:brightness(.68) saturate(.95) contrast(1.05)}',
    '#xtrixModal .m-shade{background:linear-gradient(180deg,rgba(0,0,0,.34),rgba(0,8,4,.16) 45%,rgba(0,0,0,.48))}',
    '#xtrixModal .m-entry{gap:0;justify-content:flex-end;padding-bottom:calc(var(--uh)*1)}',
    '#xtrixModal .m-term{max-height:calc(var(--uh)*46);max-width:min(420px,calc(var(--uw)*46))}',
    '#xtrixModal .m-open{width:min(560px,calc(var(--uw)*58));height:calc(var(--uh)*15);min-height:64px;margin-top:-calc(var(--uh)*7);border:0;background-size:100% 100%;background-repeat:no-repeat;background-color:transparent;clip-path:none;padding:0 6% 0 2%;font-size:clamp(20px,calc(var(--uh)*5),34px);font-weight:800;letter-spacing:.08em;color:#fff;text-shadow:0 2px 5px #063;z-index:2}',
    '#xtrixModal .m-ba img{height:calc(var(--uh)*9)}',
    /* v266 entry/overlap fix (D.L. v263 phone screenshot) */
    '#xtrixModal .m-opmain{top:10%;bottom:6%}',
    '#xtrixModal .m-opmain b{align-self:flex-start;background:rgba(0,10,6,.88);padding:2px 8px 2px 2px;line-height:1.15}',
    '#xtrixModal .m-opmain p{margin-top:4%;font-size:clamp(11px,calc(var(--uh)*2.9),19px);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}',
    '#xtrixModal .m-status{position:relative;left:auto;transform:none;top:auto;align-self:center;z-index:1}',
    '#xtrixModal .m-cards{padding-top:2px}',
    '#xtrixModal .m-entry{justify-content:center;padding-bottom:0}',
    '#xtrixModal .m-term{max-height:calc(var(--uh)*47);max-width:min(360px,calc(var(--uw)*40))}',
    '#xtrixModal .m-open{width:min(430px,calc(var(--uw)*46));height:calc(var(--uh)*11);min-height:54px;margin-top:-calc(var(--uh)*2);font-size:clamp(18px,calc(var(--uh)*4.2),28px)}',
    '#xtrixModal .m-frags>.m-note{top:3%;left:2.5%;background:rgba(0,10,6,.85);padding:2px 8px;z-index:2}',
    '#xtrixModal .m-chip{top:24%;width:14%;height:60%;background:rgba(0,12,8,.82);border:1px solid rgba(43,255,160,.75);justify-content:center;gap:3px;padding:4px 2px;box-sizing:border-box;clip-path:polygon(8px 0,calc(100% - 8px) 0,100% 50%,calc(100% - 8px) 100%,8px 100%,0 50%)}',
    '#xtrixModal .m-chip img{display:block;width:22px;height:22px;object-fit:contain}',
    '#xtrixModal .m-chip.sel{background:rgba(0,60,34,.92);border-color:#fff}',
    '#xtrixModal .m-fraghint{position:absolute;left:3%;top:42%;font-size:clamp(11px,calc(var(--uh)*2.4),15px);font-weight:800;letter-spacing:.14em;color:#c8ffd8;text-shadow:0 2px 3px #000}',
    '#xtrixModal .m-submit{right:1.5%;width:22%;top:18%;height:64%}',
    '#xtrixModal .m-submit:disabled{opacity:.42;filter:grayscale(.7);cursor:not-allowed}',
    '#xtrixModal .m-loop p.m-note{background:rgba(0,8,4,.72);padding:3px 6px}',
    /* v269 full-viewport responsive (Android screenshot: status/SUBMIT cut) — no letterbox, plate widths capped by height so wide phones do not stretch them */
    '#xtrixModal{--uw:1vw;--uh:1dvh;left:0;top:0;transform:none;width:100dvw;height:100dvh;padding:max(8px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));gap:1dvh}',
    '#xtrixModal .m-top{height:clamp(96px,24dvh,170px);min-height:0;gap:1vw}',
    '#xtrixModal .m-op{width:min(44vw,68dvh);flex:0 1 auto}',
    '#xtrixModal .m-opmain{left:33%;right:5%}',
    '#xtrixModal .m-opmain b{font-size:clamp(11px,2.6vmin,18px)}',
    '#xtrixModal .m-opmain p{font-size:clamp(11px,2.55vmin,17px);line-height:1.22}',
    '#xtrixModal .m-title{width:min(32vw,56dvh);height:min(58%,13dvh);font-size:clamp(19px,5vmin,40px)}',
    '#xtrixModal .m-title.long{font-size:clamp(12px,3vmin,21px);padding:0 10%}',
    '#xtrixModal .m-actions{width:min(20vw,34dvh);height:min(42%,10dvh)}',
    '#xtrixModal .m-actions .m-btn{font-size:clamp(11px,2.6vmin,17px);letter-spacing:.04em;white-space:nowrap}',
    '#xtrixModal .m-status{white-space:normal;overflow:visible;text-overflow:clip;max-width:96vw;text-align:center;line-height:1.3;letter-spacing:.07em;font-size:clamp(9px,1.9vmin,12px);padding:3px 16px;box-sizing:border-box}',
    '#xtrixModal .m-cards{gap:1vw;min-height:0}',
    '#xtrixModal .m-card{min-width:0}',
    '#xtrixModal .m-card .m-pad{padding:4% 6% 7%}',
    '#xtrixModal .m-card .n{font-size:clamp(17px,4vmin,30px);line-height:1}',
    '#xtrixModal .m-card b{font-size:clamp(10.5px,2.35vmin,18px);line-height:1.08;letter-spacing:.02em;overflow-wrap:break-word}',
    '#xtrixModal .m-card p{left:7%;right:7%;bottom:6%;font-size:clamp(8.5px,1.9vmin,13px);line-height:1.2;letter-spacing:.04em}',
    '#xtrixModal .m-bottom{flex:0 0 clamp(92px,21dvh,158px);min-height:0;gap:1vw}',
    '#xtrixModal .m-loop p{font-size:clamp(10px,2.2vmin,14px);line-height:1.25}',
    '#xtrixModal .m-frags>.m-note{font-size:clamp(9px,2vmin,14px)}',
    '#xtrixModal .m-chip{width:13.8%;font-size:clamp(8px,1.85vmin,12px);letter-spacing:0;white-space:nowrap;overflow:hidden}',
    '#xtrixModal .m-chip img{width:clamp(15px,3.4vmin,24px);height:clamp(15px,3.4vmin,24px)}',
    '#xtrixModal .m-submit{right:2.5%;width:23.5%;top:20%;height:60%;box-sizing:border-box;padding:0 2% 0 11%;white-space:nowrap;font-size:clamp(10px,2.25vmin,17px);letter-spacing:.01em;line-height:1.1}',
    '#xtrixModal .m-term{max-height:46dvh;max-width:min(360px,44vw)}',
    '#xtrixModal .m-open{width:min(430px,52vw);height:clamp(50px,11dvh,84px);min-height:0;font-size:clamp(16px,4vmin,28px);white-space:nowrap}',
    /* v274 scroll areas (D.L.: no scroll, before/after cannot be seen) — top bar stays fixed, everything below scrolls; Board Look loop panel grows so before/after + thumbs are fully visible by scrolling, on every phone */
    '#xtrixModal .m-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior:contain;display:flex;flex-direction:column;gap:1dvh;padding-right:4px;scrollbar-width:thin;scrollbar-color:#2bff9a rgba(0,20,12,.65)}',
    '#xtrixModal .m-scroll::-webkit-scrollbar{width:6px}',
    '#xtrixModal .m-scroll::-webkit-scrollbar-track{background:rgba(0,20,12,.65)}',
    '#xtrixModal .m-scroll::-webkit-scrollbar-thumb{background:#2bff9a;border-radius:3px}',
    '#xtrixModal .m-scrollhint{flex:0 0 auto;align-self:center;font-size:clamp(9px,1.9vmin,12px);font-weight:800;letter-spacing:.22em;color:#2bff9a;text-shadow:0 2px 3px #000}',
    '#xtrixModal .m-entry{flex:0 0 auto;min-height:min(52dvh,420px)}',
    '#xtrixModal .m-status{flex:0 0 auto}',
    '#xtrixModal .m-cards{flex:0 0 auto;height:clamp(148px,34dvh,310px)}',
    '#xtrixModal .m-bottom{flex:0 0 auto;min-height:clamp(96px,22dvh,170px);align-items:stretch}',
    '#xtrixModal .m-loop{overflow:visible}',
    '#xtrixModal .m-frags{height:clamp(96px,22dvh,170px);align-self:flex-start}',
    '#xtrixModal .m-ba{margin-top:6px;position:relative;z-index:1}',
    '#xtrixModal .m-ba figure figcaption{font-size:clamp(10px,2.2vmin,14px);font-weight:800;letter-spacing:.24em;color:#2bff9a;text-shadow:0 2px 3px #000;padding:2px 4px}',
    '#xtrixModal .m-ba img{height:clamp(88px,25dvh,200px)}',
    '#xtrixModal .m-thumbs{position:relative;z-index:1}',
    '#xtrixModal .m-thumbs img{height:clamp(36px,9.5dvh,68px)}',
    '#xtrixModal .m-thumbs figure{font-size:clamp(8px,1.8vmin,11px);font-weight:700;color:#c8ffd8;text-shadow:0 1px 2px #000}',
    '#xtrixModal .m-devpanel{flex:0 0 auto;border:1px solid rgba(25,211,255,.75);background:rgba(0,16,22,.92);padding:12px;display:flex;flex-direction:column;gap:8px}',
    '#xtrixModal .m-devpanel h3{margin:0;color:#2bff9a;letter-spacing:.18em;font-size:clamp(13px,2.6vmin,18px)}',
    '#xtrixModal .m-devpanel p{margin:0;line-height:1.35;font-size:clamp(11px,2.2vmin,14px)}',
    '#xtrixModal .m-devgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}',
    '#xtrixModal .m-devpanel label{display:flex;flex-direction:column;gap:3px;font-size:11px;letter-spacing:.12em;color:#bffcff}',
    '#xtrixModal .m-devpanel input,#xtrixModal .m-devpanel select,#xtrixModal .m-devpanel textarea{background:#02120c;color:#eafff0;border:1px solid rgba(43,255,160,.7);padding:9px;font:inherit;font-size:14px;box-sizing:border-box;width:100%}',
    '#xtrixModal .m-devpanel textarea{min-height:92px;resize:vertical}',
    '#xtrixModal .m-devrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '#xtrixModal .m-devbtn{background:rgba(0,40,24,.95);color:#eafff0;border:1px solid #2bff9a;padding:10px 14px;font:inherit;font-weight:800;letter-spacing:.08em;cursor:pointer}',
    '#xtrixModal .m-invite{border:1px solid rgba(212,175,55,.85);background:rgba(32,24,0,.82);padding:10px}',
    '#xtrixModal .m-invite b{color:#e6cd8c;letter-spacing:.14em}',
    '#xtrixModal .m-pkgmsg{color:#ffd166;font-weight:700}',

    /* v341 graphic-layout repair: header is a true grid (plates no
       longer sum past viewport and shrink/distort), Operator text
       is never line-clamped, card art sits in its own window under
       a fixed title zone, fragments are an aligned grid (no absolute
       socket guessing), labels wrap instead of truncating. */
    '#xtrixModal .m-top{display:grid;grid-template-columns:minmax(0,52fr) minmax(0,27fr) minmax(0,19fr);gap:1vw;height:clamp(112px,27dvh,184px);align-items:stretch}',
    '#xtrixModal .m-op{width:auto;height:100%;min-width:0}',
    '#xtrixModal .m-face{left:3.5%;top:14%;width:23%;height:72%}',
    '#xtrixModal .m-opmain{left:29.5%;right:3.5%;top:7%;bottom:7%;overflow:hidden}',
    '#xtrixModal .m-opmain b{font-size:clamp(10px,2.2vmin,16px)}',
    '#xtrixModal .m-opmain p{margin-top:3%;font-size:clamp(10px,2.15vmin,15px);line-height:1.18;display:block;-webkit-line-clamp:none;overflow:visible}',
    '#xtrixModal .m-title{width:auto;height:72%;align-self:center;flex-direction:column;gap:2px;padding:4% 8%;box-sizing:border-box;text-align:center}',
    '#xtrixModal .m-title .m-title-main{display:block;font-size:clamp(20px,5.2vmin,42px);line-height:1;letter-spacing:.16em;text-indent:.16em}',
    '#xtrixModal .m-title .m-title-mode{display:block;font-size:clamp(9px,2vmin,15px);line-height:1.15;letter-spacing:.08em;text-indent:0;overflow-wrap:break-word}',
    '#xtrixModal .m-actions{width:auto;height:52%;align-self:center;min-width:0}',
    '#xtrixModal .m-actions .m-btn{min-width:0;padding:0 2px}',
    '#xtrixModal .m-cards{height:clamp(150px,32dvh,300px)}',
    '#xtrixModal .m-card .m-art{inset:41% 8% 17% 8%;background-position:center;background-repeat:no-repeat;border:1px solid rgba(43,255,160,.45);box-sizing:border-box}',
    '#xtrixModal .m-card .m-pad{padding:5% 7% 6%}',
    '#xtrixModal .m-card .n{font-size:clamp(16px,3.6vmin,28px)}',
    '#xtrixModal .m-card b{display:block;min-height:2.16em;font-size:clamp(10px,2.25vmin,17px)}',
    '#xtrixModal .m-card p{left:8%;right:8%;bottom:4.5%;min-height:2.3em;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:3px}',
    '#xtrixModal .m-bottom{gap:1vw}',
    '#xtrixModal .m-loop{flex:1 1 42%;min-width:0}',
    '#xtrixModal .m-frags{flex:1 1 58%;height:auto;min-height:clamp(104px,22dvh,170px);display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) minmax(0,1.35fr);grid-template-rows:auto minmax(64px,1fr);gap:7px;padding:10px;box-sizing:border-box;background-color:rgba(0,14,9,.88);border:1px solid rgba(43,255,160,.55)}',
    '#xtrixModal .m-frags>.m-note{position:static;grid-column:1/-1;align-self:center}',
    '#xtrixModal .m-fraghint{position:static;grid-column:1/5;align-self:center;text-align:center}',
    '#xtrixModal .m-chip{position:static;width:auto;height:auto;min-width:0;white-space:normal;overflow:visible;overflow-wrap:break-word;line-height:1.12;padding:6px 3px}',
    '#xtrixModal .m-chip span{display:block;max-width:100%}',
    '#xtrixModal .m-submit{position:static;width:auto;height:auto;min-width:0;padding:6px 4px;white-space:normal;overflow-wrap:break-word;line-height:1.12}',
    /* v343 visual repair (rendered proof): baked tray sockets never
       align with the HTML grid, so tray/submit are CSS plates and
       chips carry the mock socket colors themselves; card art fills
       the frame window; Operator text sits below the waveform. */
    '#xtrixModal .m-top{grid-template-columns:minmax(0,46fr) minmax(0,31fr) minmax(0,21fr)}',
    '#xtrixModal .m-opmain{top:9%}',
    '#xtrixModal .m-opmain p{margin-top:7%}',
    '#xtrixModal .m-card .m-art{inset:29% 7% 15% 7%;background-size:cover;background-position:center 18%}',
    '#xtrixModal .m-card b{min-height:1.1em}',
    '#xtrixModal .m-card p{left:5%;right:5%;bottom:5%;min-height:1.5em;font-size:clamp(8px,1.75vmin,12px);letter-spacing:.02em;white-space:nowrap}',
    '#xtrixModal .m-frags{background-image:none!important;background-color:rgba(0,16,10,.96)!important;background-image:linear-gradient(180deg,rgba(0,26,16,.96),rgba(0,8,4,.98))!important;clip-path:polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px)}',
    '#xtrixModal .m-chip{clip-path:polygon(12px 0,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,12px 100%,0 50%);border:0;color:#fff;justify-content:center}',
    '#xtrixModal .m-chip:nth-of-type(1){background:linear-gradient(180deg,rgba(0,90,130,.95),rgba(0,30,60,.95));box-shadow:inset 0 0 0 2px #19d3ff,0 0 14px rgba(25,211,255,.45)}',
    '#xtrixModal .m-chip:nth-of-type(2){background:linear-gradient(180deg,rgba(0,110,40,.95),rgba(0,40,14,.95));box-shadow:inset 0 0 0 2px #2bff6a,0 0 14px rgba(43,255,106,.45)}',
    '#xtrixModal .m-chip:nth-of-type(3){background:linear-gradient(180deg,rgba(130,90,0,.95),rgba(60,38,0,.95));box-shadow:inset 0 0 0 2px #ffb020,0 0 14px rgba(255,176,32,.45)}',
    '#xtrixModal .m-chip:nth-of-type(4){background:linear-gradient(180deg,rgba(140,10,20,.95),rgba(60,0,8,.95));box-shadow:inset 0 0 0 2px #ff3040,0 0 14px rgba(255,48,64,.45)}',
    '#xtrixModal .m-chip.sel{filter:brightness(1.35)}',
    '#xtrixModal .m-submit{background-image:none!important;background:linear-gradient(180deg,#0a8a34,#04501c);clip-path:polygon(18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%,0 50%);box-shadow:inset 0 0 0 2px #2bff6a,0 0 18px rgba(43,255,106,.5);font-size:clamp(12px,2.6vmin,19px);white-space:nowrap}',
    '#xtrixModal .m-submit:disabled{opacity:.65;filter:grayscale(.6)}',
    /* v401 teaching pass: loop floor visibly larger so the player
       can watch the copy prove the fix; LOOP spaced clear of EXIT;
       chip names never truncate and say LOADED when picked; a
       mode card armed for switch-confirm is obvious; the submit
       summary is a full-width bar above the bottom row. */
    '#xtrixModal .m-bottom{min-height:clamp(150px,34dvh,250px)}',
    '#xtrixModal .m-frags{min-height:clamp(150px,34dvh,250px)}',
    '#xtrixModal .m-loop{flex:1 1 46%}',
    '#xtrixModal .m-frags{flex:1 1 54%}',
    '#xtrixModal .m-actions{gap:8px}',
    '#xtrixModal .m-actions .m-btn{padding:0 6px}',
    '#xtrixModal .m-chip span{width:100%;text-align:center;white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:break-word}',
    '#xtrixModal .m-chip .m-chipstate{display:block;font-size:clamp(7px,1.5vmin,10px);letter-spacing:.08em;color:#bffcff;font-weight:700}',
    '#xtrixModal .m-chip.sel .m-chipstate{color:#fff}',
    '#xtrixModal .m-card.arm{filter:brightness(1.3) drop-shadow(0 0 16px rgba(255,176,32,.85))}',
    '#xtrixModal .m-chip.arm{box-shadow:inset 0 0 0 2px #ffb020,0 0 16px rgba(255,176,32,.85);filter:brightness(1.35)}',
    '#xtrixModal .m-summary{flex:0 0 auto;border:1px solid rgba(255,209,102,.8);background:rgba(24,18,0,.9);padding:7px 12px;font-size:clamp(10px,2.1vmin,13.5px);line-height:1.35;color:#ffe9b0}',
    '#xtrixModal .m-summary b{color:#ffd166;letter-spacing:.14em}',
    '#xtrixModal .m-chip .m-chipplain{display:block;font-size:clamp(7px,1.45vmin,9.5px);letter-spacing:.02em;color:#c8ffd8;font-weight:600;line-height:1.1}',
    '#xtrixModal .m-card .m-cardplain{display:block;font-size:clamp(8.5px,1.8vmin,12px);letter-spacing:.03em;color:#c8ffd8;font-weight:700;line-height:1.15;margin-top:1px}',
    '#xtrixModal .m-wordsbtn{align-self:flex-start;font-size:clamp(10px,2vmin,13px);padding:7px 16px}',
    '#xtrixModal .m-words{border:1px solid rgba(43,255,160,.55);background:rgba(0,14,9,.92);padding:8px 12px;columns:2;column-gap:26px}',
    '#xtrixModal .m-words p{margin:0 0 5px;font-size:clamp(10.5px,2.1vmin,13.5px);line-height:1.3;break-inside:avoid}',
    '#xtrixModal .m-words b{color:#2bff9a;letter-spacing:.06em}',
    '@media (max-width:720px){#xtrixModal .m-words{columns:1}}',
    '@media (max-height:430px){#xtrixModal .m-opmain p{font-size:clamp(9.5px,2vmin,13px);line-height:1.15;margin-top:2%}}',
    '@media (max-width:720px){#xtrixModal .m-submit{font-size:clamp(10px,2.2vmin,14px)}}',
    '@media (max-width:820px){#xtrixModal .m-card p{white-space:normal;font-size:7.5px;line-height:1.15;bottom:4%}}',
    '@media (orientation:portrait){#xtrixModal{width:100vw;height:100dvh}#xtrixModal .m-top{grid-template-columns:minmax(0,1fr) minmax(0,1fr);height:auto}#xtrixModal .m-op{grid-column:1/-1}#xtrixModal .m-title{height:84px}#xtrixModal .m-actions{height:64px}#xtrixModal .m-frags{grid-template-columns:repeat(4,minmax(0,1fr))}#xtrixModal .m-submit{grid-column:1/-1;min-height:52px}#xtrixModal .m-op{width:100%;height:clamp(96px,18dvh,150px)}#xtrixModal .m-cards{grid-template-columns:repeat(2,1fr);height:auto}#xtrixModal .m-card{min-height:180px}#xtrixModal .m-bottom{flex-direction:column}#xtrixModal .m-ba img{height:clamp(90px,20dvh,180px)}#xtrixModal .m-frags{min-height:120px}}'
    ].join('');
    document.head.appendChild(s);
  }
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function art(){return window.XtrixModalArt||{};}
  function loadArt(cb){
    if(window.XtrixModalArt)return cb();
    var sc=document.createElement('script');sc.src='js/modal-art.js?v=265';
    sc.onload=cb;sc.onerror=cb;document.head.appendChild(sc);
  }
  function render(root){
    var prevScroll=root.querySelector?root.querySelector('.m-scroll'):null;
    if(prevScroll)state._scroll=prevScroll.scrollTop;
    root.innerHTML='';
    var A=art();
    if(A.bgEntry){var bg=el('div','m-bg');bg.style.backgroundImage='url('+(state.entered&&A.bgMenu?A.bgMenu:A.bgEntry)+')';root.appendChild(bg);root.appendChild(el('div','m-shade'));}
    if(A.uiScreenFrame){var sf=el('div','m-screenframe');sf.style.backgroundImage='url('+A.uiScreenFrame+')';root.appendChild(sf);}
    if(A.coderain){['left:0','right:0;transform:scaleX(-1)'].forEach(function(p){var r=el('div','m-rain');r.style.cssText=p+';background-image:url('+A.coderain+')';root.appendChild(r);});}
    var top=el('div','m-top');
    var op=el('div','m-op');if(A.uiOperator)op.style.backgroundImage='url('+A.uiOperator+')';
    var face=el('div','m-face');
    var img=document.createElement('img');img.className='m-portrait';img.alt='Luna, the Operator';
    img.src=art().luna||(window.OperatorHud&&window.OperatorHud.portrait)||'';
    face.appendChild(img);
    var wave=el('div','m-wavebars');
    [3,6,4,9,12,7,11,5,10,13,8,6,11,4,8,12,6,9,5,7].forEach(function(h){var bar=document.createElement('i');bar.style.height=h+'px';wave.appendChild(bar);});
    /* waveform baked into operator plate */
    var opMain=el('div','m-opmain');
    opMain.appendChild(el('b',null,'OPERATOR'));
    opMain.appendChild(el('p',null,missionLine()));
    op.appendChild(face);op.appendChild(opMain);
    var title=el('div','m-title'+(state.option?' long':''));title.appendChild(el('span','m-title-main','MODAL'));if(state.option)title.appendChild(el('span','m-title-mode',state.option.id+'. '+state.option.name));if(A.uiTitle)title.style.backgroundImage='url('+A.uiTitle+')';
    var actions=el('div','m-actions');if(A.uiLoopExit)actions.style.backgroundImage='url('+A.uiLoopExit+')';
    var loopBtn=el('button','m-btn m-loopbtn','LOOP ▸');loopBtn.type='button';
    loopBtn.disabled=!state.option;
    loopBtn.addEventListener('click',function(){state.confirmExit=false;runLoop(root);});
    /* v401: EXIT never silently drops work — first tap explains
       (your session is saved on this device and will be restored),
       second tap labelled SURE? actually leaves. */
    var exitBtn=el('button','m-btn',state.confirmExit?'SURE?':'EXIT');exitBtn.type='button';
    exitBtn.addEventListener('click',function(){
      var hasWork=state.option&&!state.submitted&&(pickedList().length||state.loopPassed);
      if(hasWork&&!state.confirmExit){
        state.confirmExit=true;
        state.guideNote='Before you go: EXIT saves your work on this device — mode '+(state.option?state.option.name:'')+', fragments and loop result — and I will restore it when you come back. Nothing is submitted by exiting. Tap SURE? to leave, or keep working.';
        render(root);return;
      }
      close();
    });
    actions.appendChild(loopBtn);actions.appendChild(exitBtn);
    top.appendChild(op);top.appendChild(title);top.appendChild(actions);
    root.appendChild(top);
    /* v274: everything below the fixed top bar lives in one
       touch scroll area, so cards, loop floor and Board Look
       before/after are reachable on every phone size. */
    var scroll=el('div','m-scroll');scroll.id='xtrixModalScroll';
    scroll.appendChild(el('div','m-scrollhint','SCROLL \u25be'));
    root.appendChild(scroll);
    scroll.addEventListener('scroll',function(){state._scroll=scroll.scrollTop;},{passive:true});
    if(!state.entered){
      var entry=el('div','m-entry');
      if(art().terminal){var tm=document.createElement('img');tm.className='m-term';tm.alt='Modal terminal';tm.src=art().terminalGlow||art().terminal;entry.appendChild(tm);}
      var ob=el('button','m-btn m-open','OPEN MODAL');ob.type='button';if(A.uiOpen)ob.style.backgroundImage='url('+A.uiOpen+')';
      ob.addEventListener('click',function(){state.entered=true;state._focusStep=expertStep();render(root);});
      entry.appendChild(ob);
      entry.appendChild(el('p','m-note','DEVELOPER TOOL — for Freed developers and admins only. This is a test copy of the game: the live game is never touched here.'));
      scroll.appendChild(entry);
    }
    scroll.appendChild(el('p','m-status',statusLine()));
    /* v402 WORDS: the plain-words list, openable any time. Luna
       defines each term first-use in her lines; this is the
       always-there backup so no word is ever unexplained. */
    if(state.entered){
      var wbtn=el('button','m-btn m-wordsbtn',state.showWords?'WORDS — TAP TO CLOSE':'WORDS — WHAT THE WORDS MEAN');wbtn.type='button';
      wbtn.addEventListener('click',function(){state.showWords=!state.showWords;render(root);});
      scroll.appendChild(wbtn);
      if(state.showWords){
        var wp=el('div','m-words');
        GLOSSARY.forEach(function(g){
          var row=el('p');row.appendChild(el('b',null,g[0]+' '));row.appendChild(document.createTextNode('= '+g[1]));wp.appendChild(row);
        });
        scroll.appendChild(wp);
      }
    }
    /* v413: Step 1 lives in the flow — brief form + import,
       above the mode cards, the moment Modal is entered. */
    if(state.entered){syncBrief();scroll.appendChild(flowPanel(root));}
    var cards=el('div','m-cards');cards.setAttribute('data-step','2');if(!state.entered)cards.style.display='none';
    OPTIONS.forEach(function(o){
      var locked=o.devOnly&&!devUnlocked();
      var c=el('button','m-card'+(state.option&&state.option.id===o.id?' sel':'')+(state.confirmMode===o.id?' arm':'')+(locked?' locked':''));
      c.type='button';c.disabled=locked;if(art()['uiCard'+o.id])c.style.backgroundImage='url('+art()['uiCard'+o.id]+')';
      var artKey=(o.id===5&&!locked&&art().card5Open)?'card5Open':'card'+o.id;
      if(art()[artKey]){var ca=el('div','m-art');ca.style.backgroundImage='url('+art()[artKey]+')';c.appendChild(ca);}
      var pad=el('div','m-pad');
      pad.appendChild(el('div','n',String(o.id)));
      pad.appendChild(el('b',null,o.name));
      if(MODE_PLAIN[o.id])pad.appendChild(el('span','m-cardplain',MODE_PLAIN[o.id]));
      var cp=el('p');if(locked&&art().lockIcon){var li=document.createElement('img');li.className='m-ic';li.alt='';li.src=art().lockIcon;cp.appendChild(li);}cp.appendChild(document.createTextNode(state.confirmMode===o.id?'TAP AGAIN TO SWITCH — CLEARS YOUR CURRENT WORK':locked?'DEVELOPER ONLY':o.frags.join(' · ')));pad.appendChild(cp);
      c.appendChild(pad);
      /* v401: switching modes with work in progress is a two-tap
         confirm — Luna explains the consequence first, nothing is
         discarded silently. */
      c.addEventListener('click',function(){
        var hasWork=state.option&&state.option.id!==o.id&&(pickedList().length||state.loopPassed);
        if(hasWork&&state.confirmMode!==o.id){
          state.confirmMode=o.id;state.confirmExit=false;
          state.guideNote='Switching to '+o.id+' '+o.name+' would clear your current work first — mode '+state.option.id+' '+state.option.name+(pickedList().length?', fragments '+pickedList().join(' + '):'')+(state.loopPassed?', loop already passed':'')+'. Nothing has been submitted. If that is what you want, tap the '+o.name+' card again.';
          render(root);return;
        }
        state.confirmMode=0;state.confirmExit=false;
        state.option=o;state.picked={};state.loopPassed=false;state.loopFailed=false;state.submitted=false;state.guideNote='';state.submitMsg='';state.unloadArm=null;prefillBrief(o);if(o.id===2)state._showBA=true;render(root);
      });
      cards.appendChild(c);
    });
    scroll.appendChild(cards);
    /* v401 submit summary (D.L.): before SUBMIT FIX can be tapped,
       the player sees exactly what it sends, in plain words. */
    if(state.entered&&state.option){
      var sum=el('div','m-summary');
      sum.appendChild(el('b',null,'SUBMIT SUMMARY — '));
      var proofBit='';
      if(state.option.id===5&&pkgApi()){
        var pc=pkgCheck();
        if(pc.package)proofBit=' · PROOF: '+(pkgApi().proofReady(pc.package)?'READY — '+(pc.package.proof.playtested?'playtested in Modal':'before/after notes written'):'NOT READY — finish it in the loop, then playtest it here or write the before/after notes');
      }
      sum.appendChild(document.createTextNode('MODE '+state.option.id+' '+state.option.name+
        ' · FRAGMENTS: '+(pickedList().length?pickedList().join(' + '):'none loaded yet')+
        ' · LOOP: '+(state.submitted?'SUBMITTED':state.loopPassed?'PASSED — held in the copy':'not passed yet — run the loop first')+
        proofBit+
        '. SUBMIT '+(state.option.id===5?'WORLD':'FIX')+' sends this to the review queue — the list a reviewer checks in the Admin console. The live game stays untouched until review approves.'));
      scroll.appendChild(sum);
    }
    var bottom=el('div','m-bottom');if(!state.entered)bottom.style.display='none';
    var loop=el('div','m-loop');if(!state.entered)loop.style.display='none';loop.id='xtrixModalLoop';loop.setAttribute('data-step','4');
    var lbg=state.option?art()['loopBg'+state.option.id]:null;if(lbg){var lb=el('div','m-loopbg');lb.style.backgroundImage='url('+lbg+')';loop.appendChild(lb);}var stage=document.createElement('canvas');stage.className='m-stage';stage.id='xtrixModalStage';loop.appendChild(stage);loop.appendChild(el('p','m-note',state.option?('TEST RUN (LOOP) FLOOR — the copy plays itself here. '+expertCheck()):statusLine()));
    if(state.option&&state.option.id===2&&art().lookBefore){
      var ba=el('div','m-ba');
      [['BEFORE',art().lookBefore],['AFTER',(pickedList().length&&art()['look'+pickedList()[pickedList().length-1].charAt(0)+pickedList()[pickedList().length-1].slice(1).toLowerCase()])||art().lookAfter]].forEach(function(p){
        var fg=document.createElement('figure');fg.appendChild(el('figcaption',null,p[0]));
        var im=document.createElement('img');im.alt=p[0];im.src=p[1];fg.appendChild(im);ba.appendChild(fg);});
      loop.appendChild(ba);
      var th=el('div','m-thumbs');
      [['BACKDROP','thumbBackdrop'],['PROPS','thumbProps'],['LIGHTING','thumbLighting'],['COLOR','thumbColor']].forEach(function(p){
        if(!art()[p[1]])return;var fg=document.createElement('figure');
        var im=document.createElement('img');im.alt=p[0];im.src=art()[p[1]];fg.appendChild(im);
        fg.appendChild(el('figcaption',null,p[0]));th.appendChild(fg);});
      loop.appendChild(th);
    }
    if(state.loopPassed){var pp=el('p');if(art().passIcon){var pi=document.createElement('img');pi.className='m-ic';pi.alt='';pi.src=art().passIcon;pp.appendChild(pi);}pp.appendChild(document.createTextNode('LOOP PASSED — '+pickedList().join(' + ')+' held in the copy. Live game unchanged until review approves.'));loop.appendChild(pp);}
    if(state.loopFailed){var fp=el('p','m-note','LOOP FAILED — nothing lost, nothing charged. Luna explains what is missing in the Operator panel above; fix it and tap LOOP again.');loop.appendChild(fp);}
    if(state.submitted){var sp=el('p');if(art().stampPending){var si=document.createElement('img');si.className='m-stamp';si.alt='Pending';si.src=art().stampPending;sp.appendChild(si);}sp.appendChild(document.createTextNode(' '+(state.submitMsg||('SUBMITTED — '+progress().pending+' pending review. Approved fixes ship credited; nothing auto-applies.'))));loop.appendChild(sp);}
    bottom.appendChild(loop);
    var tray=el('div','m-frags');tray.setAttribute('data-step','3');if(!state.entered)tray.style.flex='1 1 100%';/* v343: baked tray sockets misalign with grid; CSS plate instead */
    tray.appendChild(el('span','m-note','FIX PIECES (FRAGMENTS)'));
    var frags=state.option?state.option.frags:[];
    if(!state.option)tray.appendChild(el('span','m-fraghint','PICK A MODE ABOVE'));
    frags.forEach(function(f,fi2){
      var chip=el('button','m-chip'+(state.picked[f]?' sel':'')+(state.unloadArm===f?' arm':''));chip.type='button';
      var fi='frag_'+f.replace(/ /g,'');if(!art()[fi])fi=['fragChip','fragGrid','fragCube','fragWarn'][frags.indexOf(f)];
      if(art()[fi]){var ic=document.createElement('img');ic.alt='';ic.src=art()[fi];chip.appendChild(ic);}
      chip.appendChild(el('span',null,f));
      if(FRAG_PLAIN[f])chip.appendChild(el('span','m-chipplain',FRAG_PLAIN[f]));
      chip.appendChild(el('span','m-chipstate',state.unloadArm===f?'TAP AGAIN TO UNLOAD':(state.picked[f]?'LOADED ✓':'TAP TO LOAD')));
      chip.title=fragmentAdvice(f);chip.setAttribute('aria-label',fragmentAdvice(f));chip.disabled=!state.option;
      chip.addEventListener('click',function(){
        state.confirmMode=0;state.confirmExit=false;
        var r=toggleFragment(f);
        state.guideNote=(r==='armed')
          ?'Careful — '+f+' is LOADED. That tap only armed the unload: tap the '+f+' chip once more to unload it, or tap anything else to keep it. I never drop a loaded piece on a single tap.'
          :'';
        render(root);
      });
      tray.appendChild(chip);
    });
    var submit=el('button','m-btn m-submit');if(art().submitIcon){var subi=document.createElement('img');subi.className='m-ic';subi.alt='';subi.src=art().submitIcon;submit.appendChild(subi);}submit.appendChild(document.createTextNode(state.option&&state.option.id===5?'SUBMIT WORLD':'SUBMIT FIX'));
    submit.type='button';submit.setAttribute('data-step','5');submit.disabled=!state.loopPassed||state.submitted;/* v343: CSS submit plate; v414: enablement pinned by test — enabled exactly when the loop has passed and nothing is submitted yet; any real unload clears loopPassed and disables it again */
    submit.addEventListener('click',function(){submitFix(root);});
    tray.appendChild(submit);
    bottom.appendChild(tray);
    scroll.appendChild(bottom);
    if(state.entered)scroll.appendChild(devPanel(root));
    scroll.scrollTop=state._scroll||0;
    /* v414: when open() asked for a step focus, land that step's
       section at the top of the panel — a returning builder sees
       THEIR next step, not the middle of the scroll. */
    if(state._focusStep){
      var fsStep=state._focusStep;state._focusStep=null;
      try{
        var anchor=scroll.querySelector?scroll.querySelector('[data-step="'+fsStep+'"]'):null;
        if(anchor&&anchor.getBoundingClientRect&&scroll.getBoundingClientRect){
          var dy=anchor.getBoundingClientRect().top-scroll.getBoundingClientRect().top-4;
          scroll.scrollTop=Math.max(0,(state._scroll||0)+dy);state._scroll=scroll.scrollTop;
        }
      }catch(e){}
    }
    if(state._showBA){state._showBA=false;var baEl=scroll.querySelector('.m-ba');
      if(baEl&&baEl.scrollIntoView)baEl.scrollIntoView({block:'nearest'});}
    persist();
    drawStage(0);
  }

  function copyText(text,msg,root){
    function done(){state.pkgMsg=msg;render(root);}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done,done);
    else{var t=document.createElement('textarea');t.value=text;document.body.appendChild(t);t.select();try{document.execCommand('copy');}catch(e){}t.remove();done();}
  }
  /* ASK LUNA (v339): live Modal expert over the Operator backend
     (RAG-grounded server-side). Words only; on any failure Luna
     falls back to the local expert guidance, never a dead end. */
  function askPanel(root){
    var box=el('div','m-invite');
    box.appendChild(el('b',null,'ASK LUNA — MODAL EXPERT'));
    box.appendChild(el('p',null,'Ask about modes, fragments, packages, locks, controls or review. I answer from the Modal rules and where you are now.'));
    var lab=el('label',null,'YOUR QUESTION');
    var ta=document.createElement('textarea');ta.maxLength=400;ta.value=state.askQ||'';
    ta.placeholder='e.g. Why is my package invalid? What fragment next?';
    ta.addEventListener('input',function(){state.askQ=ta.value;});
    lab.appendChild(ta);box.appendChild(lab);
    var row=el('div','m-devrow');
    var btn=el('button','m-devbtn',state.askBusy?'ASKING LUNA…':'ASK LUNA');btn.type='button';
    btn.disabled=!!state.askBusy;
    btn.addEventListener('click',function(){state.askQ=ta.value;askOperator(root);});
    row.appendChild(btn);box.appendChild(row);
    if(state.askA)box.appendChild(el('p','m-pkgmsg',state.askA));
    return box;
  }
  /* v414 Ask Luna alignment (D.L., from the v413 re-test): the
     backend chat told the playtest "Use mode 1, NPC FIX… to
     improve the walking animation" while the brief's own expert
     pick said ANIMATION — two Lunas, two answers. A "which mode"
     question is now answered HERE, from the same modeForText
     table the expert pick uses, before any backend call: the
     two can never disagree again. The backend knowledge was
     aligned to the same table in the same build (source-side;
     it goes live with the standing xtrixOperator redeploy). */
  function askModePick(q){
    var t=String(q||'').toLowerCase();
    if(t.indexOf('mode')<0)return null;
    if(!/\b(which|what|pick|choose|use|using|recommend|should|fits?|best)\b/.test(t))return null;
    var m=modeForText(t)||goalMode();
    if(!m)return null;
    return 'Use mode '+m.id+', '+m.name+' — '+(MODE_PLAIN[m.id]||'')+'. That is the same pick my expert line makes for that goal, from the same table: load its pieces ('+m.frags.join(', ')+'), run the loop, then submit. The rule: how people MOVE — walking, any animation, feet sliding — is always mode 4 ANIMATION; how the crowd BEHAVES — size, routes, scatter, no clones — is mode 1 NPC FIX.';
  }
  function askOperator(root){
    var q=String(state.askQ||'').trim().slice(0,400);
    if(!q||state.askBusy)return Promise.resolve(null);
    var localPick=askModePick(q);
    if(localPick){state.askA=localPick;render(root);return Promise.resolve(localPick);}
    state.askBusy=true;state.askA='';render(root);
    var check=(state.option&&state.option.id===5)?pkgCheck():null;
    var pkg=check&&check.package;
    var summary=pkg?(['kind '+pkg.kind,pkg.title,pkg.board.type,pkg.board.theme,
      'objective '+pkg.board.objective,'exit '+pkg.board.exit,
      pkg.board.npcs+' npcs',pkg.board.enforcers+' enforcers',
      'agent '+(pkg.board.agent?'yes':'no'),
      ((pkg.mechanics||[]).length?'mechanics '+pkg.mechanics.map(function(m){
        if(m.id==='firearm')return 'firearm holder '+m.holder+' damage '+m.damage+
          ' magazine '+m.magazine+' reload '+m.reloadMs+'ms range '+m.range;
        if(m.id==='bullet-time')return 'bullet-time trigger '+m.trigger+' slow '+
          m.slowPct+'% duration '+m.durationMs+'ms cooldown '+m.cooldownMs+'ms';
        return m.id;
      }).join(', '):'no mechanics'),
      'proof '+((pkg.proof&&pkg.proof.playtested)?'playtested':(pkg.proof&&pkg.proof.before&&pkg.proof.after)?'before/after notes':'none yet'),
      'fragments '+(pkg.fragments.join('+')||'none')].join(' · ').slice(0,300)):'';
    var ctl=(typeof AbortController!=='undefined')?new AbortController():null;
    var timer=ctl?setTimeout(function(){ctl.abort();},9000):null;
    return fetch('https://us-central1-modals-270fa.cloudfunctions.net/xtrixOperator',{
      method:'POST',headers:{'Content-Type':'application/json'},
      signal:ctl?ctl.signal:undefined,
      body:JSON.stringify({kind:'modalHelp',question:q,state:{
        mode:state.option?state.option.id:null,step:expertStep(),
        fragments:pickedList(),loopPassed:!!state.loopPassed,
        submitted:!!state.submitted,packageSummary:summary,
        validation:check?(check.errors||[]).slice(0,10):[]}})
    }).then(function(r){
      return r.json().catch(function(){return {};}).then(function(d){
        if(!r.ok||!d.text)throw new Error(d.error||('http_'+r.status));
        return d;});
    }).then(function(d){
      state.askA=String(d.text).slice(0,700);
    }).catch(function(){
      state.askA='Live Luna is offline right now, so here is my local guidance: '+missionLine();
    }).then(function(){
      if(timer)clearTimeout(timer);
      state.askBusy=false;if(state.open)render(root);
      return state.askA;
    });
  }
  /* v413 Step 1 in the flow (D.L.): the BUILD BRIEF as a real
     form at the top of Modal — not buried in the mode-5 panel —
     plus the IMPORT PACKAGE control the returning package comes
     home through. Luna's walk: brief → your Muse → package
     back → import → loop → submit. MAKE MY BRIEF produces the
     brief through the same briefText() the developer panel uses
     (copy + download); the import verdict is plain words. */
  function flowPanel(root){
    var box=el('section','m-devpanel');box.id='xtrixModalFlow';box.setAttribute('data-step','1');
    box.appendChild(el('h3',null,'STEP 1 — BUILD BRIEF: SAY WHAT YOU WANT'));
    box.appendChild(el('p',null,'A brief is a short note in plain words: what you want to build or fix. The lines start BLANK — the grey text in each line is an example hint only, never your brief. Fill the lines in your own words — the GOAL line matters most. Picking a mode below swaps the hints to a starter for that mode; the hints become your lines only if you type them yourself or tap USE EXAMPLE LINES on purpose. MAKE MY BRIEF turns your lines into one brief for your own Muse: your Muse builds it and packs it as data (a package), and you bring that package back with IMPORT PACKAGE below. Modal never builds for you and no code ever runs here — Modal checks, you decide, Admin review ships.'));
    var grid=el('div','m-devgrid');
    var HINT_DEFAULT={goal:'Example hint: Improve the walking animation of the people in the game — a clean walk cycle that loops smoothly.',controls:'Example hint: No new controls — it plays on its own.',assets:'Example hint: The frames and art already in the game.',rules:'Example hint: Feet stay planted, no sliding; sizes never change.',locks:'Example hint: Lock #3 — feet on the same ground line.',proof:'Example hint: It plays beside the Runner in the loop: feet planted, no skating.'};
    [['GOAL — WHAT YOU WANT TO BUILD OR FIX','goal',400],['CONTROLS — HOW THE PLAYER USES IT','controls',300],['ASSETS — WHAT IT NEEDS (OR "NONE")','assets',300],['RULES — HOW IT BEHAVES, LIMITS INCLUDED','rules',300],['LOCKS — WHICH GAME LOCKS IT TOUCHES (OR "NONE")','locks',300],['TEST PROOF — HOW A TEST RUN SHOWS IT WORKS','proof',300]].forEach(function(bf){
      var lab=el('label',null,bf[0]);
      var ta=document.createElement('textarea');ta.maxLength=bf[2];ta.value=state.brief[bf[1]]||'';
      ta.placeholder=(state.briefHints&&state.briefHints[bf[1]])?('Example hint: '+state.briefHints[bf[1]]):HINT_DEFAULT[bf[1]];
      ta.setAttribute('data-brief-field',bf[1]);
      ta.addEventListener('change',function(){
        state.brief[bf[1]]=ta.value;
        var p=ensurePkg();if(p){if(!p.brief)p.brief={goal:'',controls:'',assets:'',rules:'',locks:'',proof:''};p.brief[bf[1]]=ta.value;}
        render(root);
      });
      lab.appendChild(ta);grid.appendChild(lab);
    });
    box.appendChild(grid);
    var a=pkgApi();
    if(a){
      var warns=a.lockWarnings({brief:state.brief,board:{notes:''},mechanics:(state.pkg&&state.pkg.mechanics)||[]});
      box.appendChild(el('p','m-pkgmsg',warns.length?('LUNA\u2019S LOCK CHECK: '+warns.join(' ')):'LUNA\u2019S LOCK CHECK: nothing in your brief fights the Locks. The Locks still win at review — they always do.'));
    }
    function briefPackage(){
      syncBrief();
      var p=ensurePkg();if(!p)return null;
      p.brief={goal:state.brief.goal,controls:state.brief.controls,assets:state.brief.assets,rules:state.brief.rules,locks:state.brief.locks,proof:state.brief.proof};
      if(state.option&&state.option.id!==5)p.kind='feature';
      return pkgCheck().package||p;
    }
    var row=el('div','m-devrow');
    var mk=el('button','m-devbtn','MAKE MY BRIEF');mk.type='button';mk.id='xtrixModalMakeBrief';
    mk.addEventListener('click',function(){
      if(!pkgApi()){state.importMsg='The package checker is still loading — give it a second and tap MAKE MY BRIEF again.';render(root);return;}
      /* v414: no goal written = no brief made. The grey hints are
         NOT content: Luna names the blank lines instead of
         quietly shipping an example as the builder's brief. */
      if(!String(state.brief.goal||'').trim()){
        state.guideNote='Your brief is not made yet — the GOAL line is still blank, and the grey text is only an example hint, not your brief. Type your goal in your own words, or tap USE EXAMPLE LINES to start from the example on purpose, then tap MAKE MY BRIEF again. Still blank: '+briefBlanks().map(function(f){return BRIEF_FIELD_NAMES[f];}).join(', ')+'.';
        render(root);return;
      }
      state.briefMade=true;
      var bp=briefPackage();
      var rec=recommendedMode(progress());
      var stillBlank=briefBlanks();
      state.guideNote='Brief made — I copied it for you. Next: hand the brief to your own Muse — it builds your idea and packs it as data. Bring that package back here with IMPORT PACKAGE, below the brief, and we check it together: loop, proof, submit. And Step 2 is ready when you are: '+(goalMode()?('for your goal, my expert pick is: '+rec.id+' '+rec.name+' — tap that card.'):('my expert pick for your progress is '+rec.id+' '+rec.name+' — tap a card to start.'))+(stillBlank.length?(' One honest note: these lines are still blank in your brief — '+stillBlank.map(function(f){return BRIEF_FIELD_NAMES[f];}).join(', ')+'. That is allowed, but your Muse may ask you about them.'):'');
      copyText(pkgApi().briefText(bp),'Brief copied — paste it to your Muse. It holds your six lines, the hard rules and the package template. No keys, no code.',root);
    });
    row.appendChild(mk);
    /* v414: the explicit tap that turns example hints into the
       builder's own lines — the only non-typing route, and it
       says so on the button. */
    if(state.briefHints){
      var ux=el('button','m-devbtn','USE EXAMPLE LINES');ux.type='button';ux.id='xtrixModalUseExamples';
      ux.addEventListener('click',function(){
        var filled=useExampleLines();
        state.guideNote=filled?('Example lines copied into your brief — they are YOUR words now, so edit any line that is not what you mean, then tap MAKE MY BRIEF.'):('Every line already has your own words — the examples would add nothing.');
        render(root);
      });
      row.appendChild(ux);
    }
    var dl=el('button','m-devbtn','DOWNLOAD BRIEF');dl.type='button';
    dl.addEventListener('click',function(){
      if(!pkgApi()){state.importMsg='The package checker is still loading — try the download again in a second.';render(root);return;}
      state.briefMade=true;
      var blob=new Blob([pkgApi().briefText(briefPackage())],{type:'text/plain'});
      var link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='xtrix-build-brief.txt';link.click();
      setTimeout(function(){URL.revokeObjectURL(link.href);},1000);
      state.importMsg='Brief downloaded — hand the file to your Muse.';render(root);});
    row.appendChild(dl);box.appendChild(row);
    box.appendChild(el('h3',null,'IMPORT PACKAGE — THE PACKAGE YOUR MUSE MADE'));
    box.appendChild(el('p',null,'When your Muse has packed your build as data, bring it back here: paste the package text, or pick the package file. I check it and tell you in plain words whether it is a package Modal can use.'));
    var ilab=el('label',null,'PASTE PACKAGE TEXT (JSON — DATA ONLY)');
    var ita=document.createElement('textarea');ita.id='xtrixModalImportText';ita.placeholder='Paste the whole package here — the JSON your Muse packed from your brief';
    ilab.appendChild(ita);box.appendChild(ilab);
    var irow=el('div','m-devrow');
    var ib=el('button','m-devbtn','IMPORT PACKAGE');ib.type='button';ib.id='xtrixModalImportBtn';
    ib.addEventListener('click',function(){
      var res=importPackageText(ita.value);
      state.importMsg=res.msg;
      if(res.ok)state.guideNote=res.msg;
      render(root);
    });
    irow.appendChild(ib);
    var flab=el('label',null,'OR PICK THE PACKAGE FILE');
    var fin=document.createElement('input');fin.type='file';fin.id='xtrixModalImportFile';fin.accept='.json,application/json';
    fin.addEventListener('change',function(){
      var f=fin.files&&fin.files[0];if(!f)return;
      var rd=new FileReader();
      rd.onload=function(){var res=importPackageText(String(rd.result||''));state.importMsg=res.msg;if(res.ok)state.guideNote=res.msg;render(root);};
      rd.onerror=function(){state.importMsg='That file could not be read — try pasting the package text instead.';render(root);};
      rd.readAsText(f);
    });
    flab.appendChild(fin);irow.appendChild(flab);
    box.appendChild(irow);
    if(state.importMsg)box.appendChild(el('p','m-pkgmsg',state.importMsg));
    return box;
  }
  function devPanel(root){
    var a=pkgApi(),box=el('section','m-devpanel');
    box.appendChild(el('h3',null,'DEVELOPER FLOW — BUILD WITH YOUR MUSE'));
    var ver=(typeof window!=='undefined'&&window.XTRIX_VERSION)||'';
    box.appendChild(el('p',null,'This is a BUILD system'+(ver?' ('+ver+')':'')+': you dream it, your own Muse builds it, Modal checks it. Start with a BUILD BRIEF — the checklist below tells your Muse exactly what a complete build needs: goal, controls, assets, rules, locks, test proof. The connection is package-only: the brief goes out, a finished package (your build wrapped up as data) comes back in. Your Muse gets NO game keys, NO Admin or backend tokens, and no code ever runs here. Data only — nothing ships without human review. The whole road, in order: brief → your Muse builds → package back → loop + proof → SUBMIT → a reviewer checks it → SHIP. SHIPPED means LIVE IN THE GAME: your board can be played below, your name lands on the game credits page, and a reviewer can unship it if it ever needs to come back out.'));
    if(a){
      var inv=el('div','m-invite');
      inv.appendChild(el('b',null,'MUSE INVITE'));
      inv.appendChild(el('p',null,a.INVITE.text));
      var row=el('div','m-devrow');
      var copyInv=el('button','m-devbtn','COPY INVITE');copyInv.type='button';
      copyInv.addEventListener('click',function(){copyText(a.INVITE.text,'Invite copied.',root);});
      var join=document.createElement('a');join.className='m-devbtn';join.textContent='OPEN muse.ai/join';join.href=a.INVITE.url;join.target='_blank';join.rel='noopener';
      row.appendChild(copyInv);row.appendChild(join);inv.appendChild(row);box.appendChild(inv);
    }
    if(!state.option||state.option.id!==5){
      box.appendChild(el('p',null,'Pick 5. CREATE NEW WORLDS to build: write the brief, send it to your Muse, import the package it returns (a board, a feature, or a mechanic), playtest it here, then submit.'));
      if(state.submitMsg)box.appendChild(el('p','m-pkgmsg',state.submitMsg));
      if(state.pkgMsg)box.appendChild(el('p','m-pkgmsg',state.pkgMsg));
      if(window.XtrixShipped)box.appendChild(window.XtrixShipped.section());
      box.appendChild(askPanel(root));
      return box;
    }
    if(!a){box.appendChild(el('p','m-pkgmsg','Package system loading…'));return box;}
    var p=ensurePkg();
    if(!p.brief)p.brief={goal:'',controls:'',assets:'',rules:'',locks:'',proof:''};
    if(!p.proof)p.proof={creatorCompleted:false,playtested:false,before:'',after:''};
    /* v408 Phase 1 — BUILD BRIEF first. Modal does not build for
       you: the brief is the checklist of what a complete build
       needs, written so your own Muse can build and pack it. */
    box.appendChild(el('h3',null,'BUILD BRIEF — FIRST, BEFORE ANY PACKAGE'));
    box.appendChild(el('p',null,'Fill in the six lines. They are the whole checklist: what you want to add, how the player uses it, what it needs, how it behaves, which Locks it touches, and how a test will prove it works. Then send the brief to your Muse — it builds, you import the package back. One brief can become 1000+ different builds; the checklist never changes.'));
    var bgrid=el('div','m-devgrid');
    [['GOAL — WHAT THIS BUILD ADDS','goal',400],['CONTROLS — HOW THE PLAYER USES IT','controls',300],['ASSETS — WHAT IT NEEDS (OR "NONE")','assets',300],['RULES — HOW IT BEHAVES, LIMITS INCLUDED','rules',300],['LOCKS — WHICH GAME LOCKS IT TOUCHES (OR "NONE")','locks',300],['TEST PROOF — HOW A TEST RUN SHOWS IT WORKS','proof',300]].forEach(function(bf){
      var lab=el('label',null,bf[0]);
      var ta=document.createElement('textarea');ta.maxLength=bf[2];ta.value=p.brief[bf[1]]||'';
      ta.addEventListener('change',function(){p.brief[bf[1]]=ta.value;state.pkgMsg='';render(root);});
      lab.appendChild(ta);bgrid.appendChild(lab);
    });
    box.appendChild(bgrid);
    var warns=a.lockWarnings(p);
    box.appendChild(el('p','m-pkgmsg',warns.length?('LUNA\u2019S LOCK CHECK: '+warns.join(' ')):'LUNA\u2019S LOCK CHECK: nothing in your brief fights the Locks. The Locks still win at review — they always do.'));
    var brow=el('div','m-devrow');
    var bCopy=el('button','m-devbtn','COPY BRIEF FOR YOUR MUSE');bCopy.type='button';
    bCopy.addEventListener('click',function(){copyText(a.briefText(pkgCheck().package||p),'Brief copied — paste it to your Muse. It holds the checklist, the rules, and the package template. No keys, no code.',root);});
    var bDl=el('button','m-devbtn','DOWNLOAD BRIEF');bDl.type='button';
    bDl.addEventListener('click',function(){
      var blob=new Blob([a.briefText(pkgCheck().package||p)],{type:'text/plain'});
      var link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=(p.id||'xtrix-build')+'-brief.txt';link.click();
      setTimeout(function(){URL.revokeObjectURL(link.href);},1000);state.pkgMsg='Brief downloaded — hand it to your Muse.';render(root);});
    brow.appendChild(bCopy);brow.appendChild(bDl);box.appendChild(brow);
    box.appendChild(el('h3',null,'MODAL PACKAGE v1 — YOUR BUILD AS DATA'));
    var grid=el('div','m-devgrid');
    function field(label,value,type,apply,options){
      var lab=el('label',null,label),input;
      if(options){input=document.createElement('select');options.forEach(function(o){var op=document.createElement('option');op.value=o;op.textContent=o.toUpperCase();input.appendChild(op);});}
      else{input=document.createElement('input');input.type=type||'text';}
      input.value=value;
      input.addEventListener('change',function(){apply(input.value);state.loopPassed=false;state.submitted=false;state.pkgMsg='';render(root);});
      lab.appendChild(input);grid.appendChild(lab);
    }
    field('BUILD TITLE',p.title,'text',function(v){p.title=v;p.id='';});
    field('CREATOR NAME (CREDIT)',p.creator.name,'text',function(v){p.creator.name=v;});
    /* v408 kinds: board = a new world; feature = a new game
       feature carried by its brief; mechanic = a new play
       mechanic as bounded data. Same format, upgraded. */
    field('PACKAGE KIND — BOARD / FEATURE / MECHANIC',p.kind||'board',null,function(v){p.kind=v;},a.KINDS);
    if((p.kind||'board')==='board'){
    field('BOARD TYPE',p.board.type,null,function(v){p.board.type=v;},a.TYPES);
    field('THEME',p.board.theme,null,function(v){p.board.theme=v;},a.THEMES);
    field('OBJECTIVE',p.board.objective,null,function(v){p.board.objective=v;},a.OBJECTIVES);
    field('EXIT',p.board.exit,null,function(v){p.board.exit=v;},a.EXITS);
    field('LENGTH',p.board.length,'number',function(v){p.board.length=Number(v);});
    field('FLOORS',p.board.floors,'number',function(v){p.board.floors=Number(v);});
    field('NPCS',p.board.npcs,'number',function(v){p.board.npcs=Number(v);});
    field('ENFORCERS',p.board.enforcers,'number',function(v){p.board.enforcers=Number(v);});
    field('PROPS (COMMA LIST)',p.board.props.join(', '),'text',function(v){p.board.props=v.split(',');});
    }
    box.appendChild(grid);
    if((p.kind||'board')!=='board'){
      box.appendChild(el('p',null,'A '+(p.kind||'board').toUpperCase()+' package rides on its brief above — no board fields needed. Turn on its mechanics below (if it has any), finish the loop, add proof, then submit.'));
    }
    var notesLab=(p.kind||'board')==='board'?el('label',null,'ROUTE / BOARD NOTES'):null;
    if(notesLab){var notes=document.createElement('textarea');notes.value=p.board.notes;
    notes.addEventListener('change',function(){p.board.notes=notes.value;state.loopPassed=false;render(root);});
    notesLab.appendChild(notes);box.appendChild(notesLab);}
    var checks=el('div','m-devrow');
    [['ORIGINAL WORK',p.rights.original,function(v){p.rights.original=v;}],
     ['AGENT HUNTS THIS BOARD',p.board.agent,function(v){p.board.agent=v;}]].forEach(function(c){
      var lab=el('label');var cb=document.createElement('input');cb.type='checkbox';cb.checked=!!c[1];
      cb.addEventListener('change',function(){c[2](cb.checked);state.loopPassed=false;render(root);});
      lab.appendChild(cb);lab.appendChild(document.createTextNode(' '+c[0]));checks.appendChild(lab);});
    box.appendChild(checks);
    /* v344 MECHANICS: developer freedom on their own board. Firearm
       as bounded data; Agent unkillable, NPCs never targets, core
       boards and Locks untouched, Admin approval still required. */
    if(!Array.isArray(p.mechanics))p.mechanics=[];
    var gun=p.mechanics.filter(function(m){return m.id==='firearm';})[0]||null;
    box.appendChild(el('h3',null,'MECHANICS — YOUR BUILD, YOUR RULES'));
    box.appendChild(el('p',null,'Freed developers may add new mechanics to their own builds. Each mechanic is bounded data — safe numbers with hard limits — loop-proofed and Admin-approved. They never change Boards 1–5 or the Locks, can never kill or break the Agent, and NPCs are never targets. Bullet Time below is just ONE example: the same rails carry any mechanic your brief can describe.'));
    var mechRow=el('div','m-devrow');
    var gunLab=el('label');var gunCb=document.createElement('input');
    gunCb.type='checkbox';gunCb.checked=!!gun;
    gunCb.addEventListener('change',function(){
      p.mechanics=gunCb.checked?[a.firearm()]:[];
      state.loopPassed=false;state.submitted=false;render(root);});
    gunLab.appendChild(gunCb);
    gunLab.appendChild(document.createTextNode(' FIREARM'));
    mechRow.appendChild(gunLab);box.appendChild(mechRow);
    if(gun){
      var mgrid=el('div','m-devgrid');
      function mfield(label,value,apply,options){
        var lab=el('label',null,label),input;
        if(options){input=document.createElement('select');
          options.forEach(function(o){var op=document.createElement('option');
            op.value=o;op.textContent=o.toUpperCase();input.appendChild(op);});}
        else{input=document.createElement('input');input.type='number';}
        input.value=value;
        input.addEventListener('change',function(){apply(input.value);
          state.loopPassed=false;state.submitted=false;state.pkgMsg='';render(root);});
        lab.appendChild(input);mgrid.appendChild(lab);
      }
      mfield('FIREARM HOLDER',gun.holder,function(v){gun.holder=v;},a.FIREARM_HOLDERS);
      mfield('DAMAGE (1–40)',gun.damage,function(v){gun.damage=Number(v);});
      mfield('FIRE RATE MS (150–1500)',gun.fireRateMs,function(v){gun.fireRateMs=Number(v);});
      mfield('MAGAZINE (1–30)',gun.magazine,function(v){gun.magazine=Number(v);});
      mfield('RELOAD MS (300–4000)',gun.reloadMs,function(v){gun.reloadMs=Number(v);});
      mfield('RANGE (120–900)',gun.range,function(v){gun.range=Number(v);});
      mfield('PROJECTILE SPEED (240–1400)',gun.projectileSpeed,function(v){gun.projectileSpeed=Number(v);});
      box.appendChild(mgrid);
      box.appendChild(el('p','m-pkgmsg','FIREARM: '+gun.holder.toUpperCase()+
        ' · DMG '+gun.damage+' · MAG '+gun.magazine+' · RELOAD '+gun.reloadMs+
        'ms · RANGE '+gun.range+' — LOOP shows firing, ammo and reload.'));
    }
    /* v408 Phase 4 — BULLET TIME as one generic bounded mechanic.
       The fighting copy (mode 3) and this panel preview it in slow
       motion; it is data only until Admin approves. */
    var bt=p.mechanics.filter(function(m){return m.id==='bullet-time';})[0]||null;
    var btRow=el('div','m-devrow');
    var btLab=el('label');var btCb=document.createElement('input');
    btCb.type='checkbox';btCb.checked=!!bt;
    btCb.addEventListener('change',function(){
      p.mechanics=p.mechanics.filter(function(m){return m.id!=='bullet-time';});
      if(btCb.checked)p.mechanics.push(a.bulletTime());
      state.loopPassed=false;state.submitted=false;render(root);});
    btLab.appendChild(btCb);
    btLab.appendChild(document.createTextNode(' BULLET TIME (ONE EXAMPLE MECHANIC)'));
    btRow.appendChild(btLab);box.appendChild(btRow);
    if(bt){
      var bgrid2=el('div','m-devgrid');
      function bfield(label,value,apply,options){
        var lab=el('label',null,label),input;
        if(options){input=document.createElement('select');
          options.forEach(function(o){var op=document.createElement('option');
            op.value=o;op.textContent=o.toUpperCase();input.appendChild(op);});}
        else{input=document.createElement('input');input.type='number';}
        input.value=value;
        input.addEventListener('change',function(){apply(input.value);
          state.loopPassed=false;state.submitted=false;state.pkgMsg='';render(root);});
        lab.appendChild(input);bgrid2.appendChild(lab);
      }
      bfield('TRIGGER',bt.trigger,function(v){bt.trigger=v;},a.BT_TRIGGERS);
      bfield('SLOW % — WORLD SPEED (10–90)',bt.slowPct,function(v){bt.slowPct=Number(v);});
      bfield('DURATION MS (500–8000)',bt.durationMs,function(v){bt.durationMs=Number(v);});
      bfield('COOLDOWN MS (1000–30000)',bt.cooldownMs,function(v){bt.cooldownMs=Number(v);});
      box.appendChild(bgrid2);
      box.appendChild(el('p','m-pkgmsg','BULLET TIME: '+bt.trigger.toUpperCase()+
        ' · WORLD AT '+bt.slowPct+'% SPEED · '+bt.durationMs+'MS · COOLDOWN '+
        bt.cooldownMs+'MS — pick mode 3 FIGHTING MECHANICS any time to watch the copy preview it in slow motion.'));
    }
    /* v408 Phase 3+5 — PROOF. Worlds are playtested in the loop
       above (a passed mode-5 loop marks the playtest itself);
       before/after notes are the other accepted proof. SUBMIT
       stays shut until proof is real (see submitFix). */
    box.appendChild(el('h3',null,'PROOF — SHOW IT WORKS'));
    box.appendChild(el('p',null,'Two ways to prove a build: (1) PLAYTEST it here — run the test run (LOOP) above with this package loaded and finish it; a passed loop marks the playtest for you. (2) BEFORE / AFTER notes — two short lines saying what it was like before your build and what changed. SUBMIT needs the finished loop PLUS one of those proofs.'));
    var pgrid=el('div','m-devgrid');
    [['BEFORE — HOW IT WAS','before'],['AFTER — WHAT YOUR BUILD CHANGED','after']].forEach(function(pf){
      var lab=el('label',null,pf[0]);
      var inp=document.createElement('input');inp.type='text';inp.maxLength=200;inp.value=p.proof[pf[1]]||'';
      inp.addEventListener('change',function(){p.proof[pf[1]]=inp.value;state.pkgMsg='';render(root);});
      lab.appendChild(inp);pgrid.appendChild(lab);
    });
    box.appendChild(pgrid);
    box.appendChild(el('p','m-pkgmsg','PROOF NOW: loop finished '+(p.proof.creatorCompleted?'YES ✓':'not yet')+' · playtested in Modal '+(p.proof.playtested?'YES ✓':'not yet')+' · before/after notes '+((p.proof.before&&p.proof.after)?'written ✓':'not written')+' — SUBMIT is '+(a.proofReady(pkgCheck().package||p)?'READY when the loop passes':'SHUT until the proof is real')+'. Approved work credits '+((p.creator.name||'your creator name'))+' on the game credits page.'));
    var check=pkgCheck();
    box.appendChild(el('p','m-pkgmsg',check.ok?((p.kind||'board')==='board'?'PACKAGE VALID — load the four world pieces (SHELL + LAYOUT + OBJECTIVE + EXIT), then run the test run (LOOP) and play it through.':'PACKAGE VALID — run the test run (LOOP) to finish and playtest it, then submit.'):'PACKAGE (your build as data) NEEDS: '+check.errors.join(' ')));
    var importLab=el('label',null,'IMPORT PACKAGE JSON (FROM YOUR MUSE)');
    var importText=document.createElement('textarea');importText.placeholder='Paste a package JSON here — the one your Muse packed from your brief';
    importLab.appendChild(importText);box.appendChild(importLab);
    var row2=el('div','m-devrow');
    function btn(label,fn){var b=el('button','m-devbtn',label);b.type='button';b.addEventListener('click',fn);row2.appendChild(b);return b;}
    btn('IMPORT',function(){var r=a.parse(importText.value);
      if(!r.ok){state.pkgMsg='Import refused: '+r.errors.join(' ');}
      else{state.pkg=r.package;state.picked={};r.package.fragments.forEach(function(f){state.picked[f]=true;});state.loopPassed=false;state.submitted=false;state.pkgMsg='Package imported: '+r.package.title+'. Now LOOP.';}
      render(root);});
    btn('COPY PACKAGE',function(){copyText(JSON.stringify(pkgCheck().package,null,2),'Package copied.',root);});
    btn('DOWNLOAD PACKAGE',function(){
      var pkg=pkgCheck().package,blob=new Blob([JSON.stringify(pkg,null,2)],{type:'application/json'});
      var link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=(pkg.id||'xtrix-board')+'.modal.json';link.click();
      setTimeout(function(){URL.revokeObjectURL(link.href);},1000);state.pkgMsg='Package downloaded.';render(root);});
    btn('LOAD SAMPLE',function(){state.pkg=a.sample();state.loopPassed=false;state.pkgMsg='Sample loaded. Make it yours.';render(root);});
    box.appendChild(row2);
    if(state.submitMsg)box.appendChild(el('p','m-pkgmsg',state.submitMsg));
    if(state.pkgMsg)box.appendChild(el('p','m-pkgmsg',state.pkgMsg));
    if(window.XtrixShipped)box.appendChild(window.XtrixShipped.section());
    box.appendChild(askPanel(root));
    return box;
  }
  function drawStage(t){
    var cv=document.getElementById('xtrixModalStage');if(!cv||!state.option)return;
    var box=cv.parentElement.getBoundingClientRect();
    cv.width=Math.max(320,box.width);cv.height=Math.max(80,box.height);
    var g=cv.getContext('2d'),W=cv.width,H=cv.height,feet=H-14,h=Math.min(92,H*.72);
    var p=Math.min(1,t||0),id=state.option.id;
    function npc(key,x,dir){try{return window.XtrixNpc&&window.XtrixNpc.draw(g,key,'walk',x,feet,dir,h,1);}catch(e){return false;}}
    function spr(set,pose,x,dir,hh){
      try{var d=window.XtrixRunnerSprites&&window.XtrixRunnerSprites[set]&&window.XtrixRunnerSprites[set][pose];
      if(!d)return false;var im=spr._i||(spr._i={});var k=set+pose;
      if(!im[k]){im[k]=new Image();im[k].src=d.src;}
      if(!im[k].naturalWidth)return false;
      var sc=(hh||h)/d.ay;g.save();g.translate(x,feet);g.scale(dir<0?-1:1,1);
      g.drawImage(im[k],-d.ax*sc,-d.ay*sc,im[k].naturalWidth*sc,im[k].naturalHeight*sc);g.restore();return true;}catch(e){return false;}}
    if(id===1){
      var keys=['office01','office02','guest','security01'];
      keys.forEach(function(k,i){var x=W*(.12+i*.16)+p*W*.34*(i%2?1:.7);if(!npc(k,x,1))spr('runnerF','walk',x,1);});
      try{var ag=window.XtrixAgentSprites&&window.XtrixAgentSprites.chase;
        if(ag){var ai=drawStage._a||(drawStage._a=new Image());if(!ai.src)ai.src=ag.src;
        if(ai.naturalWidth){var sc=h/ag.ay;g.drawImage(ai,W*.86-p*W*.2-ag.ax*sc,feet-ag.ay*sc,ai.naturalWidth*sc,ai.naturalHeight*sc);}}}catch(e){}
    }else if(id===3){
      /* v408 Phase 4: a bullet-time mechanic in the working
         package previews HERE, in the fighting copy — the floor
         visibly runs at the mechanic's slow % so the builder sees
         the bounded data working before anything is submitted. */
      var pkg3=state.pkg,bt3=pkg3&&Array.isArray(pkg3.mechanics)?
        pkg3.mechanics.filter(function(m){return m.id==='bullet-time';})[0]:null;
      /* v416: a SHIPPED mechanic chosen in the SHIPPED BUILDS
         section previews here too — the preview list is for
         everyone, not only the package in hand. */
      if(!bt3&&window.XtrixShipped&&window.XtrixShipped.previewMechanic)
        bt3=window.XtrixShipped.previewMechanic();
      var sp=bt3?p*(bt3.slowPct/100):p;
      if(window.XtrixKling){window.XtrixKling.preload(['male-punch','enforcer1-punch-kick']);
        var f=Math.round(sp*5);
        if(!window.XtrixKling.draw(g,'male-punch',f,W*.38,feet,h,1))spr('runnerM','run',W*.38,1);
        if(!window.XtrixKling.draw(g,'enforcer1-punch-kick',5,W*.66,feet,h*.92,-1))npc('security01',W*.66,-1);
      }else{spr('runnerM','run',W*.38,1);npc('security01',W*.66,-1);}
      if(bt3){
        g.fillStyle='rgba(25,211,255,.10)';g.fillRect(0,0,W,H);
        g.font='700 11px monospace';g.fillStyle='#19d3ff';
        g.fillText('BULLET TIME PREVIEW — WORLD AT '+bt3.slowPct+'% SPEED · '+
          bt3.durationMs+'MS · COOLDOWN '+bt3.cooldownMs+'MS · TRIGGER '+
          bt3.trigger.toUpperCase(),10,16);
      }
    }else if(id===4){
      spr('runnerM','idle',W*.3,1);spr('runnerM','run',W*.52,1);spr('runnerF','run',W*.74,1);
    }else if(id===5){
      spr('runnerM','walk',W*(.2+p*.5),1);
      var pkg5=state.pkg,gun5=pkg5&&Array.isArray(pkg5.mechanics)?
        pkg5.mechanics.filter(function(m){return m.id==='firearm';})[0]:null;
      if(gun5){
        var rx5=W*(.2+p*.5),gy=feet-h*.62;
        g.strokeStyle='#ffd166';g.lineWidth=3;
        g.beginPath();g.moveTo(rx5+8,gy);g.lineTo(rx5+30,gy);g.stroke();
        var shot=(p*3)%1,tx=rx5+34+shot*Math.min(W*.3,gun5.range*.45);
        g.strokeStyle='rgba(255,209,102,.9)';g.lineWidth=2;
        g.beginPath();g.moveTo(tx-16,gy);g.lineTo(tx,gy);g.stroke();
        g.fillStyle='#ffd166';g.beginPath();g.arc(tx,gy,3,0,Math.PI*2);g.fill();
        var spent=Math.min(gun5.magazine,Math.floor(p*3)+1);
        g.font='700 11px monospace';g.fillStyle='#ffd166';
        g.fillText('FIREARM '+gun5.holder.toUpperCase()+' · AMMO '+
          Math.max(0,gun5.magazine-spent)+'/'+gun5.magazine+
          (spent>=gun5.magazine?' · RELOADING '+gun5.reloadMs+'ms':''),
          10,16);
      }
      g.strokeStyle='rgba(43,255,154,.8)';g.lineWidth=2;
      for(var i=0;i<4;i++)g.strokeRect(W*(.55+i*.1),feet-h*(.4+i*.14),W*.08,h*(.4+i*.14));
    }
  }
  /* v401 honest loop: the loop checks the mode's stated requirement
     (REQUIREMENTS / loopCheck) and can FAIL. Luna narrates the
     result either way — what held, or exactly what is missing and
     what to add. Failing costs nothing and loses nothing. */
  function runLoop(root){
    state.confirmMode=0;state.guideNote='';state.unloadArm=null;
    var t0=Date.now();
    (function anim(){var t=(Date.now()-t0)/900;drawStage(Math.min(1,t));
      if(t<1&&state.open)requestAnimationFrame(anim);})();
    setTimeout(function(){
      var chk=loopCheck();
      state.loopPassed=chk.ok;state.loopFailed=!chk.ok;
      if(chk.ok&&state.option&&state.option.id===5){
        var c2=pkgCheck();state.pkg=c2.package;
        /* v408 Phase 5: a passed mode-5 loop IS the in-Modal
           playtest — the builder just played their world/build in
           the copy, start to exit. It marks both proof flags. */
        if(state.pkg){state.pkg.proof.creatorCompleted=true;state.pkg.proof.playtested=true;}
      }
      state.guideNote=chk.ok
        ?'LOOP PASSED. '+chk.note+' A pass proves the fix holds in the copy only — the live game is untouched. Step 5: read the submit summary below the cards, then tap SUBMIT '+(state.option&&state.option.id===5?'WORLD':'FIX')+'.'
        :'LOOP FAILED — and that is the loop doing its job. '+chk.note+' The copy is a safe place to fail: nothing is lost and nothing costs anything. Fix what I named, then tap LOOP again.';
      render(root);
    },900);
  }
  function submitFix(root){
    /* v408 proof gate (Phase 3): a package submit must carry real
       proof — loop completed AND (playtested in Modal OR
       before/after notes). Luna names exactly what is missing;
       nothing half-proved reaches the review queue. */
    if(state.option&&state.option.id===5&&pkgApi()){
      var chk= pkgCheck();
      if(!chk.ok){
        state.submitMsg='';state.guideNote='SUBMIT IS SHUT — the package is not valid yet: '+chk.errors.join(' ')+' Fix those in the developer panel below, then run the loop again.';
        render(root);return;
      }
      if(!pkgApi().proofReady(chk.package)){
        var pr=chk.package.proof;
        var missing=[];
        if(!pr.creatorCompleted)missing.push('finish the build in the loop (run LOOP and pass)');
        if(!(pr.playtested||(pr.before&&pr.after)))missing.push('add proof: playtest it here in the loop, or write the BEFORE and AFTER notes in the developer panel');
        state.submitMsg='';state.guideNote='SUBMIT IS SHUT — proof gate. Your build is real, but its proof is not: '+missing.join('; ')+'. Proof is what lets a reviewer trust the change without guessing.';
        render(root);return;
      }
      state.pkg=chk.package;
    }
    var rec={option:state.option.id,name:state.option.name,
      fragments:Object.keys(state.picked).filter(function(k){return state.picked[k];}),
      status:'PENDING',at:new Date().toISOString(),sandbox:true,
      package:(state.option.id===5?pkgCheck().package:null)};
    try{
      var key='xtrix-modal-submissions-v1';
      var all=JSON.parse(localStorage.getItem(key)||'[]');all.push(rec);
      localStorage.setItem(key,JSON.stringify(all));
    }catch(e){}
    state.submitted=true;
    if(rec.option===5&&rec.package&&window.XtrixFreed&&window.XtrixFreed.backendApi){
      state.submitMsg='SUBMITTING TO ADMIN…';
      render(root);
      window.XtrixFreed.backendApi('submitModalPackage',{package:rec.package})
        .then(function(){
          state.submitMsg='SUBMITTED TO ADMIN — PENDING REVIEW. Preview and approval happen in Admin; nothing ships by itself.';
        }).catch(function(){
          state.submitMsg='Saved on this device only — Admin submit did not go through. Sign in as Freed and submit again.';
        }).then(function(){if(state.open)render(root);});
    }else{
      state.submitMsg='SUBMITTED — saved on this device, pending review. Approved fixes ship credited; nothing auto-applies.';
      render(root);
    }
  }
  /* v414: the step open() lands on — the earliest unfinished
     step for THIS session (fresh = 1 brief; brief done = 2 mode;
     mode picked = 3 fragments; fragments in = 4 loop; loop
     passed or submitted = 5 submit). Exported for tests. */
  function openStep(){
    state._focusStep=expertStep();
    return state._focusStep;
  }
  function open(){
    if(!canOpen()){refreshEntry();return false;}
    css();
    var root=document.getElementById('xtrixModal');
    if(!root){root=el('div');root.id='xtrixModal';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');document.body.appendChild(root);}
    root.style.display='flex';state.open=true;
    /* v401: resume the saved session once per page load — Luna
       greets the player with what was kept (see restore()). */
    if(!state._restored){state._restored=true;restore();}
    /* v414: open AT the earliest unfinished step — the counter
       already starts there (expertStep); now the panel scroll
       lands there too, in view, instead of mid-scroll. */
    state._focusStep=expertStep();
    render(root);loadArt(function(){if(state.open)render(root);});return true;
  }
  function close(){
    var root=document.getElementById('xtrixModal');
    if(root)root.style.display='none';state.open=false;state.confirmExit=false;state.confirmMode=0;
  }
  function wire(){
    var b=document.getElementById('modalBtn');
    if(b&&!b.dataset.wired){b.dataset.wired='1';b.addEventListener('click',open);}
    /* v416: choosing a shipped mechanic to preview re-renders so
       the fighting copy picks it up on the loop floor. */
    if(!wire._shipPrev){wire._shipPrev=true;
      document.addEventListener('xtrix-shipped-preview',function(){
        if(state.open){var r=document.getElementById('xtrixModal');if(r)render(r);}});}
    refreshEntry();
    /* Auth/profile resolves async (admin/Freed): re-check entry
       visibility until it settles, and close if access is lost. */
    if(!wire._poll)wire._poll=setInterval(refreshEntry,1000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();
  return {open:open,close:close,options:OPTIONS,state:function(){return state;},devUnlocked:devUnlocked,canOpen:canOpen,refreshEntry:refreshEntry,missionLine:missionLine,guideLine:guideLine,expertStep:expertStep,expertCheck:expertCheck,fragmentAdvice:fragmentAdvice,statusLine:statusLine,progress:progress,pkgCheck:pkgCheck,devPanel:devPanel,askOperator:askOperator,loopCheck:loopCheck,loopRequirement:loopRequirement,saveSession:persist,restoreSession:restore,glossary:GLOSSARY,fragPlain:FRAG_PLAIN,modePlain:MODE_PLAIN,
    /* v413 beginner-flow surface */
    goalMode:goalMode,recommendedMode:recommendedMode,briefReady:briefReady,prefillBrief:prefillBrief,importPackage:importPackageText,toggleFragment:toggleFragment,modeProof:PROOF,proofText:proofText,flowPanel:flowPanel,
    /* v414 re-test surface */
    modeForText:modeForText,useExampleLines:useExampleLines,briefBlanks:briefBlanks,openStep:openStep,askModePick:askModePick};
})();
