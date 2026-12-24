/* XTRIX MODAL shell (v274 scroll + Board Look before/after visible; v270 Luna expert guide; v269 Android fit; v268 developers-only lock; v267 responsive stage (SE/Ultra); v266 entry overlap fix; v265, D.L. HUD asset-sheet plates at mock proportions; v264 loop sprites).
   Simulation inside the simulation: copy the broken thing into a
   looped test floor, fix with fragments, loop proves it, SUBMIT FIX
   to review. Sandbox only - no live edit, no raw code. Lock #1/#2
   win: fragments can never break them. Whole Modal developers-only (D.L. 20 Dec): entry hidden and open() refused unless Freed developer mode or server-verified admin. */
"use strict";
window.XtrixModal=(function(){
  var OPTIONS=[
    {id:1,name:'NPC FIX',frags:['SIZE','PATROL','SCATTER','NO CLONES'],
     mission:function(pr){return pr.done.indexOf(1)>=0?'You cleared Meridian. Now make its people move right — same size as you, no bunching, no clones.':'Meridian is still ahead of you. Learn the crowd here first: your size, clean patrols, scatter when the Agent comes.';},
     diag:function(pr){return (pr.done.indexOf(3)>=0?'Boards 1 and 3 crowds':'Board 1 crowd')+' copied in. Proof: pass props, scatter, Agent passes beside — Locks hold.';}},
    {id:2,name:'BOARD LOOK',frags:['BACKDROP','PROPS','LIGHTING','COLOR'],
     mission:function(pr){return pr.next?('Board '+pr.next+' keeps its gameplay. We only change how it reads — backdrop, props, light, color.'):'Every board keeps its gameplay. We only change how it reads.';},
     diag:function(pr){return 'Before / after for '+(pr.next?'Board '+pr.next:'the cleared boards')+'. Look only — routes, speeds and rules untouched.';}},
    {id:3,name:'FIGHTING MECHANICS',frags:['TELL','ANSWER','COMBO','ROLE'],
     mission:function(pr){return pr.done.indexOf(4)>=0?'You have fought the Vault. Tune the tell and the answer here, same controller as live.':'The Vault fight is ahead. Practice reading tells here — same controller, no live clock.';},
     diag:function(pr){return 'Modal arena copy. Proof: every tell is answerable, combos cancel on hit, roles stay readable.';}},
    {id:4,name:'ANIMATION',frags:['CYCLE','ARC','TIMING','ANCHOR'],
     mission:function(){return 'Stand them beside the Runner. Legs visible, feet planted, no size pop between poses.';},
     diag:function(){return 'Cycle copy beside Runner reference. Proof: contact, hurt, kneel and getup all match player scale.';}},
    {id:5,name:'CREATE NEW WORLDS',frags:['SHELL','LAYOUT','OBJECTIVE','EXIT'],devOnly:true,
     mission:function(pr){return pr.dev?'Build the world, complete it yourself in the loop, then submit it credited.':'Earned at the end of the developer path. Locked plainly until then — never bought.';},
     diag:function(pr){return pr.dev?'Your world, fragment-built. Proof: you can complete it start to exit.':'Developer only. Finish the path to earn world-building.';}}
  ];

  /* Luna is the Modal expert: she teaches the system while the
     developer uses it — diagnosis first, fragment advice second,
     loop proof third, submit last. Text is state/progress derived. */
  var EXPERT={
    1:{watch:'Watch feet, spacing and the Agent pass. If anyone sticks, clones or pops size, the fix is not ready.',
       why:{'SIZE':'match NPC height to the Runner','PATROL':'clean lanes past props','SCATTER':'sidestep and flee on Agent approach','NO CLONES':'unique faces and outfits'}},
    2:{watch:'Compare before/after at phone size. If a route, door or prop reads worse, change look only — never gameplay.',
       why:{'BACKDROP':'city and glass depth','PROPS':'human-scale furniture placement','LIGHTING':'readable floor and faces','COLOR':'green/cyan balance without glare'}},
    3:{watch:'Read the tell before the hit lands. A fair fight gives an answer; mash and stunlock are failure signs.',
       why:{'TELL':'clear windup the player can read','ANSWER':'block, dash or parry window','COMBO':'hit-confirm chain, whiff punished','ROLE':'rusher, blocker and armor stay distinct'}},
    4:{watch:'Check contact, hurt, kneel, down and getup beside the Runner. Feet planted, legs visible, no scale pop.',
       why:{'CYCLE':'real walk/run/idle frames','ARC':'punch and kick reach on the hit frame','TIMING':'startup, active and recovery match','ANCHOR':'feet and center stay planted'}},
    5:{watch:'Complete your own world start to exit. If you cannot finish it clean, a player will not either.',
       why:{'SHELL':'rooms, roofs and boundaries','LAYOUT':'route the player can read','OBJECTIVE':'one clear goal','EXIT':'phone or door that ends the loop'}}
  };
  function expertStep(){
    if(state.submitted)return 5;
    if(state.loopPassed)return 5;
    if(state.option&&pickedList().length)return 4;
    if(state.option)return 3;
    if(state.entered)return 2;
    return 1;
  }
  function recommendedMode(pr){
    if(pr.done.indexOf(1)<0)return OPTIONS[0];
    if(pr.done.indexOf(4)>=0)return OPTIONS[2];
    if(pr.next)return OPTIONS[1];
    return OPTIONS[3];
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
  var state={open:false,entered:false,option:null,picked:{},loopPassed:false,submitted:false,guideNote:'',pkg:null,pkgMsg:'',askQ:'',askA:'',askBusy:false,submitMsg:''};
  function pkgApi(){return window.XtrixModalPackage||null;}
  function ensurePkg(){if(!state.pkg&&pkgApi())state.pkg=pkgApi().sample();return state.pkg;}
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
  function missionLine(){
    var pr=progress(),picked=pickedList(),next=nextFragment();
    if(state.guideNote)return state.guideNote;
    if(state.submitted)return 'Step 5 done — submitted for review. Nothing ships by itself. Pick another mode, or EXIT; I will guide the next fix the same way.';
    if(state.loopPassed)return 'Step 5: loop proof held with '+picked.join(' + ')+'. Tap SUBMIT '+(state.option&&state.option.id===5?'WORLD':'FIX')+' — review decides, live game stays untouched until approved.';
    if(state.option&&picked.length){
      var more=next&&picked.length<2?' Expert tip: add '+fragmentAdvice(next)+', or test what you have.':'';
      return 'Step 4: '+picked.join(' + ')+' loaded.'+more+' Tap LOOP and watch the copy prove it.';
    }
    if(state.option)return 'Step 3: '+state.option.diag(pr)+' Start with '+fragmentAdvice(next)+'. Tap fragments to load them.';
    if(state.entered){
      var rec=recommendedMode(pr);
      return 'Step 2: choose a mode. My expert pick for your progress: '+rec.id+' '+rec.name+'. I will diagnose, advise fragments, then we loop-proof it.';
    }
    return 'I am Luna, your Modal expert. Step 1: tap OPEN MODAL. We copy the broken piece in, diagnose it, fix with fragments, loop-proof, then submit.';
  }
  function guideLine(){return missionLine();}
  function expertCheck(){
    if(!state.option)return 'Luna expert check: choose a mode first. Diagnosis comes before fragments — no guessing.';
    return 'Luna expert check — '+state.option.diag(progress())+' '+EXPERT[state.option.id].watch;
  }
  function statusLine(){
    var pr=progress(),picked=pickedList();
    var bits=['TEST COPY','STEP '+expertStep()+'/5'];
    bits.push(pr.done.length?('CLEAR '+pr.done.join('/')):'NO CLEAR YET');
    if(pr.next)bits.push('NEXT BOARD '+pr.next);
    if(pr.pending)bits.push(pr.pending+' PENDING');
    if(state.option)bits.push('MODE '+state.option.id+' '+state.option.name);
    if(picked.length)bits.push(picked.join('+'));
    bits.push(state.submitted?'SUBMITTED':state.loopPassed?'LOOP PASSED':state.option?'LOOP NOT RUN':'CHOOSE MODE');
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
    var loopBtn=el('button','m-btn','LOOP ▸');loopBtn.type='button';
    loopBtn.disabled=!state.option;
    loopBtn.addEventListener('click',function(){runLoop(root);});
    var exitBtn=el('button','m-btn','EXIT');exitBtn.type='button';
    exitBtn.addEventListener('click',close);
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
      ob.addEventListener('click',function(){state.entered=true;render(root);});
      entry.appendChild(ob);
      scroll.appendChild(entry);
    }
    scroll.appendChild(el('p','m-status',statusLine()));
    var cards=el('div','m-cards');if(!state.entered)cards.style.display='none';
    OPTIONS.forEach(function(o){
      var locked=o.devOnly&&!devUnlocked();
      var c=el('button','m-card'+(state.option&&state.option.id===o.id?' sel':'')+(locked?' locked':''));
      c.type='button';c.disabled=locked;if(art()['uiCard'+o.id])c.style.backgroundImage='url('+art()['uiCard'+o.id]+')';
      var artKey=(o.id===5&&!locked&&art().card5Open)?'card5Open':'card'+o.id;
      if(art()[artKey]){var ca=el('div','m-art');ca.style.backgroundImage='url('+art()[artKey]+')';c.appendChild(ca);}
      var pad=el('div','m-pad');
      pad.appendChild(el('div','n',String(o.id)));
      pad.appendChild(el('b',null,o.name));
      var cp=el('p');if(locked&&art().lockIcon){var li=document.createElement('img');li.className='m-ic';li.alt='';li.src=art().lockIcon;cp.appendChild(li);}cp.appendChild(document.createTextNode(locked?'DEVELOPER ONLY':o.frags.join(' · ')));pad.appendChild(cp);
      c.appendChild(pad);
      c.addEventListener('click',function(){
        state.option=o;state.picked={};state.loopPassed=false;state.submitted=false;state.guideNote='';state.submitMsg='';if(o.id===2)state._showBA=true;render(root);
      });
      cards.appendChild(c);
    });
    scroll.appendChild(cards);
    var bottom=el('div','m-bottom');if(!state.entered)bottom.style.display='none';
    var loop=el('div','m-loop');if(!state.entered)loop.style.display='none';loop.id='xtrixModalLoop';
    var lbg=state.option?art()['loopBg'+state.option.id]:null;if(lbg){var lb=el('div','m-loopbg');lb.style.backgroundImage='url('+lbg+')';loop.appendChild(lb);}var stage=document.createElement('canvas');stage.className='m-stage';stage.id='xtrixModalStage';loop.appendChild(stage);loop.appendChild(el('p','m-note',state.option?('LOOP TEST FLOOR — '+expertCheck()):statusLine()));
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
    if(state.submitted){var sp=el('p');if(art().stampPending){var si=document.createElement('img');si.className='m-stamp';si.alt='Pending';si.src=art().stampPending;sp.appendChild(si);}sp.appendChild(document.createTextNode(' '+(state.submitMsg||('SUBMITTED — '+progress().pending+' pending review. Approved fixes ship credited; nothing auto-applies.'))));loop.appendChild(sp);}
    bottom.appendChild(loop);
    var tray=el('div','m-frags');if(!state.entered)tray.style.flex='1 1 100%';/* v343: baked tray sockets misalign with grid; CSS plate instead */
    tray.appendChild(el('span','m-note','FRAGMENT LIBRARY'));
    var frags=state.option?state.option.frags:[];
    if(!state.option)tray.appendChild(el('span','m-fraghint','PICK A MODE ABOVE'));
    frags.forEach(function(f,fi2){
      var chip=el('button','m-chip'+(state.picked[f]?' sel':''));chip.type='button';
      var fi='frag_'+f.replace(/ /g,'');if(!art()[fi])fi=['fragChip','fragGrid','fragCube','fragWarn'][frags.indexOf(f)];
      if(art()[fi]){var ic=document.createElement('img');ic.alt='';ic.src=art()[fi];chip.appendChild(ic);}
      chip.appendChild(el('span',null,f));
      chip.title=fragmentAdvice(f);chip.setAttribute('aria-label',fragmentAdvice(f));chip.disabled=!state.option;
      chip.addEventListener('click',function(){
        state.picked[f]=!state.picked[f];state.loopPassed=false;state.submitted=false;state.guideNote='';state.submitMsg='';render(root);
      });
      tray.appendChild(chip);
    });
    var submit=el('button','m-btn m-submit');if(art().submitIcon){var subi=document.createElement('img');subi.className='m-ic';subi.alt='';subi.src=art().submitIcon;submit.appendChild(subi);}submit.appendChild(document.createTextNode(state.option&&state.option.id===5?'SUBMIT WORLD':'SUBMIT FIX'));
    submit.type='button';submit.disabled=!state.loopPassed||state.submitted;/* v343: CSS submit plate */
    submit.addEventListener('click',function(){submitFix(root);});
    tray.appendChild(submit);
    bottom.appendChild(tray);
    scroll.appendChild(bottom);
    if(state.entered)scroll.appendChild(devPanel(root));
    scroll.scrollTop=state._scroll||0;
    if(state._showBA){state._showBA=false;var baEl=scroll.querySelector('.m-ba');
      if(baEl&&baEl.scrollIntoView)baEl.scrollIntoView({block:'nearest'});}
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
  function askOperator(root){
    var q=String(state.askQ||'').trim().slice(0,400);
    if(!q||state.askBusy)return Promise.resolve(null);
    state.askBusy=true;state.askA='';render(root);
    var check=(state.option&&state.option.id===5)?pkgCheck():null;
    var pkg=check&&check.package;
    var summary=pkg?([pkg.title,pkg.board.type,pkg.board.theme,
      'objective '+pkg.board.objective,'exit '+pkg.board.exit,
      pkg.board.npcs+' npcs',pkg.board.enforcers+' enforcers',
      'agent '+(pkg.board.agent?'yes':'no'),
      ((pkg.mechanics||[]).length?'mechanics '+pkg.mechanics.map(function(m){
        return m.id==='firearm'?('firearm holder '+m.holder+' damage '+m.damage+
          ' magazine '+m.magazine+' reload '+m.reloadMs+'ms range '+m.range):m.id;
      }).join(', '):'no mechanics'),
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
  function devPanel(root){
    var a=pkgApi(),box=el('section','m-devpanel');
    box.appendChild(el('h3',null,'DEVELOPER FLOW — BUILD WITH YOUR MUSE'));
    box.appendChild(el('p',null,'Freed developers: connect your Muse, build a NEW BOARD package together, import it here, loop-proof it, then submit. Data only — no raw code, nothing ships without review.'));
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
      box.appendChild(el('p',null,'Pick 5. CREATE NEW WORLDS to build or import a Modal Package v1 board.'));
      if(state.submitMsg)box.appendChild(el('p','m-pkgmsg',state.submitMsg));
      if(state.pkgMsg)box.appendChild(el('p','m-pkgmsg',state.pkgMsg));
      box.appendChild(askPanel(root));
      return box;
    }
    if(!a){box.appendChild(el('p','m-pkgmsg','Package system loading…'));return box;}
    var p=ensurePkg();
    box.appendChild(el('h3',null,'MODAL PACKAGE v1 — NEW BOARD'));
    var grid=el('div','m-devgrid');
    function field(label,value,type,apply,options){
      var lab=el('label',null,label),input;
      if(options){input=document.createElement('select');options.forEach(function(o){var op=document.createElement('option');op.value=o;op.textContent=o.toUpperCase();input.appendChild(op);});}
      else{input=document.createElement('input');input.type=type||'text';}
      input.value=value;
      input.addEventListener('change',function(){apply(input.value);state.loopPassed=false;state.submitted=false;state.pkgMsg='';render(root);});
      lab.appendChild(input);grid.appendChild(lab);
    }
    field('BOARD TITLE',p.title,'text',function(v){p.title=v;p.id='';});
    field('CREATOR NAME (CREDIT)',p.creator.name,'text',function(v){p.creator.name=v;});
    field('BOARD TYPE',p.board.type,null,function(v){p.board.type=v;},a.TYPES);
    field('THEME',p.board.theme,null,function(v){p.board.theme=v;},a.THEMES);
    field('OBJECTIVE',p.board.objective,null,function(v){p.board.objective=v;},a.OBJECTIVES);
    field('EXIT',p.board.exit,null,function(v){p.board.exit=v;},a.EXITS);
    field('LENGTH',p.board.length,'number',function(v){p.board.length=Number(v);});
    field('FLOORS',p.board.floors,'number',function(v){p.board.floors=Number(v);});
    field('NPCS',p.board.npcs,'number',function(v){p.board.npcs=Number(v);});
    field('ENFORCERS',p.board.enforcers,'number',function(v){p.board.enforcers=Number(v);});
    field('PROPS (COMMA LIST)',p.board.props.join(', '),'text',function(v){p.board.props=v.split(',');});
    box.appendChild(grid);
    var notesLab=el('label',null,'ROUTE / BOARD NOTES');var notes=document.createElement('textarea');notes.value=p.board.notes;
    notes.addEventListener('change',function(){p.board.notes=notes.value;state.loopPassed=false;render(root);});
    notesLab.appendChild(notes);box.appendChild(notesLab);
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
    box.appendChild(el('h3',null,'MECHANICS — YOUR BOARD, YOUR RULES'));
    box.appendChild(el('p',null,'Freed developers may add new mechanics to their own board. Firearms are bounded data, loop-proofed and Admin-approved. They never change Boards 1–5 or the Locks, can never kill or break the Agent, and NPCs are never targets.'));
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
    var check=pkgCheck();
    box.appendChild(el('p','m-pkgmsg',check.ok?'PACKAGE VALID — load SHELL + LAYOUT + OBJECTIVE + EXIT, then LOOP.':'PACKAGE NEEDS: '+check.errors.join(' ')));
    var importLab=el('label',null,'IMPORT PACKAGE JSON (FROM YOUR MUSE)');
    var importText=document.createElement('textarea');importText.placeholder='Paste Modal Package v1 JSON here';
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
      if(window.XtrixKling){window.XtrixKling.preload(['male-punch','enforcer1-punch-kick']);
        var f=Math.round(p*5);
        if(!window.XtrixKling.draw(g,'male-punch',f,W*.38,feet,h,1))spr('runnerM','run',W*.38,1);
        if(!window.XtrixKling.draw(g,'enforcer1-punch-kick',5,W*.66,feet,h*.92,-1))npc('security01',W*.66,-1);
      }else{spr('runnerM','run',W*.38,1);npc('security01',W*.66,-1);}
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
  function runLoop(root){
    var picked=pickedList();
    var t0=Date.now();
    (function anim(){var t=(Date.now()-t0)/900;drawStage(Math.min(1,t));
      if(t<1&&state.open)requestAnimationFrame(anim);})();
    setTimeout(function(){
      if(state.option&&state.option.id===5){
        var check=pkgCheck();
        state.loopPassed=check.ok;
        if(check.ok){state.pkg=check.package;state.pkg.proof.creatorCompleted=true;}
        else state.guideNote='Package not ready: '+check.errors.join(' ');
      }else state.loopPassed=picked.length>0;
      var loop=document.getElementById('xtrixModalLoop');
      if(!state.loopPassed){if(!state.guideNote)state.guideNote='Step 3 first: pick a fragment. Start with '+fragmentAdvice(nextFragment())+', then tap LOOP.';render(root);}
      else render(root);
    },900);
  }
  function submitFix(root){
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
  function open(){
    if(!canOpen()){refreshEntry();return false;}
    css();
    var root=document.getElementById('xtrixModal');
    if(!root){root=el('div');root.id='xtrixModal';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');document.body.appendChild(root);}
    root.style.display='flex';state.open=true;render(root);loadArt(function(){if(state.open)render(root);});return true;
  }
  function close(){
    var root=document.getElementById('xtrixModal');
    if(root)root.style.display='none';state.open=false;
  }
  function wire(){
    var b=document.getElementById('modalBtn');
    if(b&&!b.dataset.wired){b.dataset.wired='1';b.addEventListener('click',open);}
    refreshEntry();
    /* Auth/profile resolves async (admin/Freed): re-check entry
       visibility until it settles, and close if access is lost. */
    if(!wire._poll)wire._poll=setInterval(refreshEntry,1000);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();
  return {open:open,close:close,options:OPTIONS,state:function(){return state;},devUnlocked:devUnlocked,canOpen:canOpen,refreshEntry:refreshEntry,missionLine:missionLine,guideLine:guideLine,expertStep:expertStep,expertCheck:expertCheck,fragmentAdvice:fragmentAdvice,statusLine:statusLine,progress:progress,pkgCheck:pkgCheck,devPanel:devPanel,askOperator:askOperator};
})();
