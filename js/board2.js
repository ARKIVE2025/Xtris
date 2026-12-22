/* XTRIX Board 2 — The Chair.
   Ship hub + four real-world computer skill programs. Separate module:
   Board 1 gameplay, Freed backend and Bruno's v35 fixes are untouched.
   Freed is per-board, so this board grants no Board 1 developer powers.
   Progress is local only; nothing is published. CAPABILITY is the
   black room: the Runner in the middle, AR holograms demonstrating
   the real Board 1 rules (D.L., 2026-12-13). */
"use strict";
(function(root){
  var KEY='xtrix-board2-v1';
  var ART={shipM:'ship-male',shipF:'ship-female',files:'files',terminal:'terminal',code:'code',build:'build',power:'terminal'};
  function S(o){return o;}
  var LEVELS=[
   {id:'files',no:1,name:'FILES',art:'files',accent:'#59b7ff',
    intro:'OPERATOR: The XTRIX is broken in places. You are going to help rebuild it. First mission: the Archive — where every file in the world lives. Fix it, and the world gets stronger.',
    done:'ARCHIVE RESTORED ✓ The XTRIX remembers where everything lives because of you.',
    steps:[
     S({teach:'Think of a computer like a house. Folders are rooms. Writing lives in the documents room — so you always know where to look.',
        q:'The manifest is a text file. Which folder door do you open?',
        options:['pictures','ship','documents','home'],answer:'documents',
        hint:'Think about what kind of file a manifest is.',
        out:'home / documents — manifest.txt is here.'}),
     S({teach:'Every file name ends with a label like .txt. That label tells the computer what kind of file it is — words, picture, or song.',
        q:'In manifest.txt, what does .txt tell you?',
        options:['It is a picture','It is plain text','It is a program','It is a folder'],answer:'It is plain text',
        hint:'TXT is short for text. Pictures are often .jpg or .png.',
        out:'manifest.txt — plain text file.'}),
     S({teach:'A clear name is a gift to future-you. Say what it is, keep the label at the end.',
        q:'Rename the copy so future-you can find it.',
        options:['FINAL final2','manifest.txt.jpg','manifest-copy.txt','.txt'],answer:'manifest-copy.txt',
        hint:'Keep .txt at the end, and say what the file is.',
        out:'Renamed: manifest-copy.txt'}),
     S({teach:'A path is just an address: house, then room, then the thing. Computers find files the same way mail finds you.',
        q:'Which path points to the copy in documents?',
        options:['documents/home/manifest-copy.txt','home/documents/manifest-copy.txt','home/pictures/manifest-copy.txt','manifest-copy.txt/home/documents'],
        answer:'home/documents/manifest-copy.txt',
        hint:'Start at home, then documents, then the file.',
        out:'Path locked: home/documents/manifest-copy.txt'}),
     S({teach:'One copy can be lost. Two copies in two places means one bad day cannot erase your work.',
        q:'How do you protect the manifest?',
        options:['Delete the original','Move it and keep one copy','Rename it again','Copy it to ship/backups'],
        answer:'Copy it to ship/backups',
        hint:'Two copies, two places.',
        out:'Backup saved: ship/backups/manifest-copy.txt'})
    ]},
   {id:'terminal',no:2,name:'TERMINAL',art:'terminal',accent:'#46ff7a',
    intro:'OPERATOR: Next sector — the Terminal, the voice of the XTRIX itself. Learn to speak to it and you can open gates no key can.',
    done:'TERMINAL ONLINE ✓ The XTRIX listens to you now.',
    steps:[
     S({teach:'The terminal is how you talk to the computer by typing. pwd means where am I? — always ask that first so you do not get lost.',
        q:'First gate: where are you?',options:['ls','pwd','cat log.txt','mkdir ship'],answer:'pwd',
        hint:'Print Working Directory.',out:'$ pwd\n/home/runner'}),
     S({teach:'ls means show me what is here. Like opening a drawer and looking inside before you reach in.',
        q:'See what is around you.',options:['cd ..','cat documents','ls','pwd'],answer:'ls',
        hint:'LS = list.',out:'$ ls\ndocuments  pictures  ship'}),
     S({teach:'cd means walk into that room. cd ship takes you into the ship folder.',
        q:'Go into the ship folder.',options:['ls ship','cat ship','mkdir ship','cd ship'],answer:'cd ship',
        hint:'Change Directory.',out:'$ cd ship\n/home/runner/ship'}),
     S({teach:'cat means read this out loud to me. It shows the words inside a text file.',
        q:'Read the ship log.',options:['cat log.txt','ls log.txt','cd log.txt','pwd log.txt'],answer:'cat log.txt',
        hint:'You want the contents, not the folder.',out:'$ cat log.txt\nSIGNAL QUIET. CHAIR READY.'}),
     S({teach:'mkdir means make a new room. A place for things before you need it.',
        q:'Make a backups folder here.',options:['cd backups','mkdir backups','cat backups','ls backups'],answer:'mkdir backups',
        hint:'MaKe DIRectory.',out:'$ mkdir backups\nbackups/ created'}),
     S({teach:'Last gate. cd .. means step back out one room. Then read the file. Two moves, in order — like a combo.',
        q:'Go up one folder, then read documents/manifest-copy.txt.',
        sequence:['cd ..','cat documents/manifest-copy.txt'],
        options:['cat documents/manifest-copy.txt','ls','cd ..','mkdir documents','cat log.txt'],
        hint:'cd .. goes up one folder. Then cat can reach documents/.',
        out:'$ cd ..\n$ cat documents/manifest-copy.txt\nMANIFEST FOUND. GATE OPEN.'})
    ]},
   {id:'code',no:3,name:'CODE',art:'code',accent:'#37e0ff',
    intro:'OPERATOR: Last sector — a blank room inside the XTRIX. Nothing here yet. You will build the door yourself, with words. This is how the world gets made.',
    done:'SECTOR BUILT ✓ You did not just play in the XTRIX — you changed it.',
    steps:[
     S({teach:'Websites are built with labels called tags. <h1> means big title starts here and </h1> means title ends.',
        q:'Put a sign on the wall.',
        options:['<h1>SIGNAL','h1 SIGNAL /h1','<h1>SIGNAL</h1>','</h1>SIGNAL<h1>'],answer:'<h1>SIGNAL</h1>',
        hint:'Open the tag, write the text, close the tag.',out:'<h1>SIGNAL</h1>'}),
     S({teach:'A <div> is an empty box on the page. Giving it a class is like writing a name on the box so you can decorate it later.',
        q:'Create the door box.',
        options:['<door class="div"></door>','<div class="door"></div>','div.door','<div door>'],answer:'<div class="door"></div>',
        hint:'Box first, class name inside the opening tag.',out:'<div class="door"></div>'}),
     S({teach:'A button is just a label too: <button>OPEN</button> puts a tappable OPEN on the page.',
        q:'Add the button that opens it.',
        options:['<button>OPEN</buton>','[button OPEN]','<button>OPEN</button>','<open>button</open>'],answer:'<button>OPEN</button>',
        hint:'Check the closing tag spelling.',out:'<button>OPEN</button>'}),
     S({teach:'CSS is the paint and decoration. .door means the box named door — the dot is how CSS knows it is a name.',
        q:'Which CSS gives the door a border?',
        options:['door { border: 3px solid; }','.door { border: 3px solid; }','#door border 3px','<style door=border>'],
        answer:'.door { border: 3px solid; }',
        hint:'Classes start with a dot in CSS.',out:'.door { border: 3px solid; }'}),
     S({key:'color',any:true,teach:'Colors on computers have code names. Pick the one you like — no wrong answer, this room is yours.',
        q:'Choose the door color.',
        options:['#46ff7a','#37e0ff','#ffb340','#ff5c8a'],
        hint:'No wrong answer. This room is yours.',out:'color set.'}),
     S({teach:'Size needs a number and a unit, like 160px. px means pixels — the tiny dots that make up the screen.',
        q:'Make the door wide enough to walk through.',
        options:['width: 160;','width = 160px','width: 160px;','160px: width;'],answer:'width: 160px;',
        hint:'Property, colon, value, semicolon.',out:'.door { width: 160px; }'}),
     S({action:true,teach:'You built a door with words. That is how every website and game menu starts.',
        q:'Use what you made.',options:['PRESS OPEN'],answer:'PRESS OPEN',
        hint:'The button is yours.',out:'Door open.'})
    ]},
   {id:'build',no:4,name:'CAPABILITY',art:'build',accent:'#ffb340',
    intro:'The Chair loads what the Runner can do. Board 1 earns one new capability — you choose.',
    done:'Capability yours. The other waits after Board 3.',
    /* No steps on purpose (D.L., Dec 14 2026: "This is not a
       questionnaire"). The black room below SHOWS the abilities
       working, then the player chooses one earned capability.
       Files, Terminal and Code keep their lessons untouched. */
    steps:[]},
   {id:'power',no:5,name:'POWER',art:'power',accent:'#ffd23f',
    intro:'OPERATOR: PG wants its own power. Xtrix rations it. Learn first — know what solar fully charges the batteries. Build later.',
    done:'POWER PROVEN ✓ You know what PG needs to charge its own batteries. Build gate open — build later, from your numbers.',
    steps:[
     S({numeric:true,answer:9600,tol:1,unit:'Wh',teach:'PG lithium battery bank: 48 volts × 200 amp-hours. Volts × amp-hours = watt-hours — the size of the tank.',q:'How big is the tank, in Wh? Enter the number.',hint:'48 × 200.',sim:'SIM: tank size wrong — PG plans on energy that is not there.',out:'48 × 200 = 9,600 Wh lithium tank.'}),
     S({numeric:true,answer:7680,tol:1,unit:'Wh',teach:'You do not drain a lithium bank to zero. Usable is about 80% of 9,600 Wh — that 80% figure is for lithium.',q:'Usable energy, in Wh?',hint:'9,600 × 0.8.',sim:'SIM: bank drained past safe — lights out before sunrise.',out:'9,600 × 0.8 = 7,680 Wh usable from the lithium bank.'}),
     S({numeric:true,answer:6000,tol:1,unit:'Wh/day',teach:'Size from the home. Average PG home 1,500 sq ft. Essential load (fridge, lights, pump, radio, fans) is about 4 Wh per sq ft per day. PG efficient-home target is about 13 Wh per sq ft per day — a target PG aims for, not a full-home average. PG starts essential.',q:'Essential daily load: 1,500 × 4 = ? Wh/day',hint:'Square feet × Wh/sq ft/day.',sim:'SIM: load undersized — bank short at sunrise.',out:'1,500 × 4 = 6,000 Wh/day to put back. At the PG efficient-home target of 13, it would be 19,500.'}),
     S({numeric:true,answer:1260,tol:1,unit:'Wh/day',teach:'A 350W panel is a peak rating. 4.5 peak sun hours, then about 20% losses (heat, wiring, controller, inverter): 350 × 4.5 × 0.8.',q:'One panel really gives how many Wh/day?',hint:'350 × 4.5 = 1,575, then × 0.8.',sim:'SIM: one panel does not refill PG — bank falls every day.',out:'350 × 4.5 × 0.8 = 1,260 Wh/day per panel.'}),
     S({numeric:true,answer:1667,tol:40,unit:'W',teach:'Size the array to fully charge: daily Wh ÷ (peak sun hours × 0.8) = 6,000 ÷ (4.5 × 0.8).',q:'Panel watts needed, about?',hint:'6,000 ÷ 3.6.',sim:'SIM: array too small — bank never reaches full, lights out at 2 a.m.',out:'6,000 ÷ 3.6 ≈ 1,667W of panels needed.'}),
     S({numeric:true,answer:5,tol:0,unit:'panels',teach:'Panels come in 350W units. Four give 1,400W — short. Round UP to fully charge.',q:'How many 350W panels?',hint:'1,667 ÷ 350 = 4.76 — round up.',sim:'SIM: four panels — bank short every day, slowly dies.',out:'Five 350W panels = 1,750W. Bank reaches full.'}),
     S({numeric:true,answer:1,tol:0,unit:'hours',teach:'Two cloudy days at 30% sun: array gives 3,780 Wh, homes spend 12,000, usable bank 7,680 — short 540 Wh. Battery generator charges at 1,000W. Backup, not main source.',q:'Generator run time to cover the shortfall, in whole hours?',hint:'540 ÷ 1,000, round up.',sim:'SIM: no backup — second cloudy night goes dark.',out:'1 hour of generator covers 540 Wh. PG survives the clouds.'})
    ]}
  ];
  /* CAPABILITY black room (D.L., 2026-12-13: black, not white, so
     the AR colours and graphics show up). Every number here is
     read from the live Board 1 code, not invented for the lesson:
     hide bypass >=4s / Trace -35 / exit grace 2.8s (game.js
     HIDE_BYPASS_MIN, startBypass, HIDE_EXIT_GRACE); CODE about 4s on
     a full charge, Trace +1.5/s, the item is never marked; THROW
     THROW is the trace scrambler from level 1, 2 a floor, thrown the
     way you face. Completing Board 1 earns ONE new capability,
     chosen here: THROW+ (contact traps him for the full 4.5s, still
     needs 150px) or POINT-BLANK (any distance, basic decoy too,
     pass-by, no trap). Board 3 earns the other. The holograms
     demonstrate those rules; gameplay itself is the same code the
     numbers came from (js/capabilities.js, js/runner-engine.js). */
  var CAP_INTRO=[
    'Black room. Just you.',
    'Nothing in here can touch you. Watch the holograms.',
    'No questions in here. I will load them, and you will watch them work.'
  ];
  var CAP_SCENES=[
   {id:'hide',no:'CAPABILITY 01',name:'HIDE',status:'AGENT CLOSING',after:'HE WALKED PAST',
    specs:['A DOOR IS POWER','BYPASS 4s+ · TRACE −35','EXIT GRACE 2.8s'],
    line:'Hide. Reach a door and he has to walk past you. You already know this one.'},
   {id:'code',no:'CAPABILITY 02',name:'CODE VISION',status:'THE WORLD, UNDERNEATH',after:'NODES LIT',
    specs:['STARTING OWNED','ABOUT 4s, FULL CHARGE','TRACE +1.5/s','THE ITEM IS NEVER MARKED'],
    line:'Code vision. Yours from the start. The world underneath, for about four seconds. The item stays hidden.'},
   {id:'throw',no:'CAPABILITY 03',name:'THROW',status:'TRACE SCRAMBLER',after:'YOURS FROM LEVEL 1',
    specs:['LEVEL 1 — FROM THE START','2 SCRAMBLERS A FLOOR','A TECHNICAL WEAPON, NOT A NOISE'],
    line:'Throw. Yours from level 1 — two trace scramblers a floor. A technical weapon: it lies to the system about where you are.'},
   {id:'noise',no:'CAPABILITY 03',name:'THROW',status:'FALSE SIGNAL',after:'LOCK BROKEN — TRACE CUT',
    specs:['LANDS: TRACE −18, HIS LOCK BREAKS','3.5s SCRAMBLE: TRACE CANNOT RISE','HE HUNTS THE FALSE SIGNAL — WALK BY'],
    line:'It broadcasts you, falsely. Trace drops, his lock breaks onto the signal, and while it scrambles your Trace cannot rise. Walk straight by him.'},
   {id:'trap',no:'CAPABILITY 03+',name:'THROW+',status:'NEW — OVERCLOCKED SCRAMBLER',after:'FEEDBACK LOOP — 4.5s',
    specs:['TRACE −28 · 4.5s SCRAMBLE','CONTACT → FEEDBACK LOOP 4.5s','STILL NEEDS 150px TO THROW'],
    line:'Throw plus. Overclocked: bigger Trace cut, longer scramble, and contact locks him in a feedback loop for four and a half seconds. Close in, he still sees it coming.'},
   {id:'pointblank',no:'CAPABILITY 04',name:'POINT-BLANK',status:'NEW — HE IS ON YOU',after:'HE TURNS ANYWAY',
    specs:['ANY DISTANCE, BASIC SCRAMBLER TOO','FULL TRACE CUT · LOCK BREAKS','NO FEEDBACK LOOP'],
    line:'Point-blank. He is staring at you and the scrambler still breaks his lock at full strength. No feedback loop — he hunts the false signal while you walk by.'},
   {id:'live',no:'CAPABILITY 03',name:'THROW',status:'YOUR TURN',after:'FEEDBACK LOOP — 4.5s. RUN.',
    specs:['TAP A SIDE OF THE DARK','THROWS THE WAY YOU FACE']}
  ];
  /* XTRIX ARTS demonstration (D.L. Dec 18 2026): shown only after
     Board 4, on the return to Board 2 - no decoy holograms, Throw
     is not demonstrated, Faster Run needs no demonstration. The
     fighting style is demonstrated, then loaded. */
  var ARTS_SCENES=[
   {id:'arts-parry',no:'XTRIX ARTS 01',name:'PARRY',status:'THE STRIKE LANDS',
    after:'DEFLECTED',
    specs:['TAP BLOCK AS IT LANDS','DEFLECT · THEY STAGGER','NEVER ON THE AGENT'],
    line:'Xtrix Arts. Watch the strike come in — tap BLOCK as it lands and the blow turns aside.'},
   {id:'arts-structure',no:'XTRIX ARTS 02',name:'BREAK STRUCTURE',status:'STRUCTURE RISING',
    after:'BROKEN',
    specs:['EVERY HIT FILLS IT','FULL = BROKEN','THEN THEY CANNOT STAND'],
    line:'Every hit fills their structure. Fill it, and they break — open, helpless, yours.'},
   {id:'arts-takedown',no:'XTRIX ARTS 03',name:'TAKEDOWN',status:'BROKEN — NOW',
    after:'DOWN',
    specs:['TAKEDOWN WHEN BROKEN','ONE MOVE, FINISHED','THEN THE NEXT ONE'],
    line:'Broken means takedown. One move. Then turn — the style never stops moving.'}
  ];
  /* The two earned capabilities, exactly as the shared engine
     plays them. Each card says what it does AND what it does not. */
  var CAP_CHOICE={
    throwPlus:{id:'throwPlus',scene:'trap',no:'CAPABILITY 03+',name:'THROW+',
      does:'Overclocked scrambler: Trace −28, 4.5s scramble, and contact locks him in a feedback loop for 4.5 seconds. He cannot touch you in there.',
      not:'Does not work close in — the throw still needs 150px.',
      tryLine:'Your turn. Tap a side of the dark and watch the door take him.',
      yours:'Four and a half seconds is a head start. Use them.'},
    pointBlank:{id:'pointBlank',scene:'pointblank',no:'CAPABILITY 04',name:'POINT-BLANK',
      does:'The scrambler works at full strength at any distance, even with him on you. His lock breaks and you walk or run straight by.',
      not:'No feedback loop. He hunts the false signal, then he is hunting you again.',
      tryLine:'Your turn. He is right on you. Tap a side of the dark anyway.',
      yours:'Close is not caught any more. Throw, then walk by.'}
  };
  /* FASTER RUN (D.L. Dec 18 2026): plain unlock like the others -
     learn it in the Chair after Board 3. Sprint stays 296, never
     past his 297: walk 198, heat grace 3.0s, rate 5.5 (engine). */
  var CAP_LOCKED=[{id:'faster-run',no:'CAPABILITY 05',name:'FASTER RUN',
    status:'LEARN IN CHAIR · AFTER BOARD 3',locked:true}];
  function level(id){for(var i=0;i<LEVELS.length;i++)if(LEVELS[i].id===id)return LEVELS[i];return null;}
  function sanitizeText(v,max){
    return String(v==null?'':v).replace(/[<>&"'`]/g,'').replace(/\s+/g,' ').trim().slice(0,max||80);
  }
  function fresh(){return {v:1,done:[],signal:null,cleared:false,powerDone:false};}
  function clean(d){
    var p=fresh();if(!d||typeof d!=='object')return p;
    if(Array.isArray(d.done))p.done=d.done.filter(function(id){return !!level(id);});
    p.done=p.done.filter(function(id,i){return p.done.indexOf(id)===i;});
    if(d.signal&&typeof d.signal==='object'){
      p.signal={name:sanitizeText(d.signal.name,32)||'RUNNER',
        line:sanitizeText(d.signal.line,80),button:sanitizeText(d.signal.button,20)||'JACK IN',
        color:/^#[0-9a-f]{6}$/i.test(d.signal.color||'')?d.signal.color:'#46ff7a',localOnly:true};
    }
    p.cleared=['files','terminal','code','build'].every(function(id){return p.done.indexOf(id)>=0;});
    p.powerDone=p.done.indexOf('power')>=0; /* v309 PG build gate: lessons proven, build later */
    return p;
  }
  /* Admin developer test mode (js/devtools.js, D.L. Dec 15 2026):
     active() is already server-verified-admin only, and its state
     is session memory. While it is on, Chair progress reads and
     writes that memory, never localStorage - a test jump or preset
     cannot mint a reward or touch the real save. An explicit
     storage argument (the unit tests) always works normally. */
  function devTest(){
    return (root.XtrixDevTest&&root.XtrixDevTest.active())?root.XtrixDevTest:null;}
  function load(storage){
    var d=!storage&&devTest(),done=d&&d.chairDone();
    if(done)return clean({v:1,done:done}); /* test override, no real signal */
    try{var s=storage||root.localStorage;return clean(JSON.parse(s.getItem(KEY)||'null'));}
    catch(e){return fresh();}
  }
  function save(p,storage){
    p=clean(p);
    var d=!storage&&devTest();
    if(d){d.setChairDone(p.done);return p;} /* test memory only */
    try{(storage||root.localStorage).setItem(KEY,JSON.stringify(p));}catch(e){}
    return p;
  }
  /* Board 2 complete: test memory while test mode is on (js/save.js
     guards its own writes too), the real save otherwise. */
  function completeBoard2(){
    var d=devTest();
    if(d){d.noteBoardDone(2,
      (root.JackSave&&JackSave.data&&JackSave.data().boards)||{});return;}
    if(root.JackSave&&JackSave.completeBoard)JackSave.completeBoard(2);
  }
  function validate(id,idx,value){
    var L=level(id),st=L&&L.steps[idx];if(!st)return {ok:false,hint:'Program not found.'};
    var ok;
    if(st.sequence)ok=Array.isArray(value)&&value.length===st.sequence.length&&
      st.sequence.every(function(v,i){return value[i]===v;});
    else if(st.numeric){var n=parseFloat(String(value).replace(/[,\s]/g,''));ok=isFinite(n)&&Math.abs(n-st.answer)<=(st.tol||0);}
    else if(st.any)ok=st.options.indexOf(value)>=0;
    else ok=value===st.answer;
    return {ok:ok,hint:ok?st.hint:(st.sim?st.sim+' '+st.hint:st.hint),out:ok?st.out:'',step:st};
  }
  function complete(p,id,choices,runnerName){
    p=clean(p);
    if(level(id)&&p.done.indexOf(id)<0)p.done.push(id);
    /* CAPABILITY makes no page and writes no new save fields: the
       same KEY, the same 'build' completion id. clean() still keeps
       a signal saved by an older build, so no local data is lost. */
    return clean(p);
  }
  function lights(p){p=clean(p);return LEVELS.map(function(L){return p.done.indexOf(L.id)>=0;});}
  function board2Powers(){return false;} /* learner board: no Freed powers here */

  var api={KEY:KEY,ART:ART,LEVELS:LEVELS,level:level,fresh:fresh,clean:clean,load:load,
    save:save,validate:validate,complete:complete,lights:lights,
    sanitizeText:sanitizeText,board2Powers:board2Powers,
    CAP_INTRO:CAP_INTRO,CAP_SCENES:CAP_SCENES,ARTS_SCENES:ARTS_SCENES,CAP_LOCKED:CAP_LOCKED,
    CAP_CHOICE:CAP_CHOICE,POWER:{bankV:48,bankAh:200,tankWh:9600,usableWh:7680,homeSqFt:1500,essentialWhSqFt:4,efficientWhSqFt:13,loadWh:6000,panelW:350,sunHours:4.5,lossFactor:0.8,panelWh:1260,arrayW:1667,panels:5}};
  root.XtrixBoard2=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(!root.document)return;

  /* ---------- DOM game ---------- */
  var doc=root.document,box=null,progress=load(),session=null,paused=false,illusion=null;
  /* Chair hub rule (D.L. 2026-12-13): return here after every
     playable board; ONE thing to learn per visit; once chosen,
     no re-choosing until the next board brings you back. */
  var VISIT_KEY='xtrix-chair-visit';
  function visit(){
    var d=devTest();if(d)return d.visit()||{};
    try{return JSON.parse(localStorage.getItem(VISIT_KEY)||'{}');}catch(e){return {};}}
  function setVisit(v){
    var d=devTest();if(d){d.setVisit(v);return;}
    try{localStorage.setItem(VISIT_KEY,JSON.stringify(v));}catch(e){}}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function runnerId(){return root.XtrixCharacters&&XtrixCharacters.runnerId?XtrixCharacters.runnerId():'runnerM';}
  function runnerName(){
    var c=root.XtrixCharacters&&XtrixCharacters.runner?XtrixCharacters.runner():null;
    return c&&c.callsign?c.callsign:'RUNNER';
  }
  function el(tag,cls,text){var e=doc.createElement(tag);if(cls)e.className=cls;
    if(text!=null)e.textContent=text;return e;}
  function ensure(){
    if(box)return box;
    box=el('div','b2 hidden');box.id='board2';box.setAttribute('role','dialog');
    box.setAttribute('aria-label','The Ship — The Chair');
    doc.body.appendChild(box);return box;
  }
  function bg(key,cls){
    var img=el('img','b2-bg '+(cls||''));img.alt='';img.decoding='async';
    img.addEventListener('error',function(){img.remove();});
    var src=root.XtrixBoard2Art&&root.XtrixBoard2Art[key];
    if(src)img.src=src;else img.classList.add('b2-noart');
    return img;
  }
  var artPromise=null;
  function loadArt(){
    if(root.XtrixBoard2Art)return Promise.resolve(true);
    if(artPromise)return artPromise;
    artPromise=new Promise(function(resolve){
      var sc=doc.createElement('script');sc.src='js/board2-art.js?v=220';
      sc.onload=function(){resolve(true);};sc.onerror=function(){resolve(false);};
      doc.head.appendChild(sc);
    });return artPromise;
  }
  function backToGameplay(){
    close();
    if(root.refreshBoard5Gate)root.refreshBoard5Gate();
    if(root.refreshBoard4Gate)root.refreshBoard4Gate();
    try{root.scrollTo({top:0,behavior:'smooth'});}catch(e){try{root.scrollTo(0,0);}catch(e2){}}
    var b=doc.getElementById('board5Btn');
    if(b&&!b.classList.contains('hidden'))b.focus({preventScroll:true});
  }
  function topBar(title,sub){
    var bar=el('div','b2-top');
    var left=el('div','b2-title');
    left.appendChild(el('b','',title));left.appendChild(el('small','',sub||''));
    bar.appendChild(left);
    var tools=el('div','b2-tools');
    if(session){
      var pause=el('button','b2-tool','❚❚');pause.setAttribute('aria-label','Pause');
      pause.addEventListener('click',showPause);tools.appendChild(pause);
      var chair=el('button','b2-tool','CHAIR');chair.addEventListener('click',hub);tools.appendChild(chair);
    }
    var play=el('button','b2-tool','▶ GAMEPLAY');play.setAttribute('aria-label','Back to gameplay');
    play.addEventListener('click',backToGameplay);tools.appendChild(play);
    var exit=el('button','b2-tool','EXIT');exit.addEventListener('click',close);tools.appendChild(exit);
    bar.appendChild(tools);return bar;
  }
  function lightRow(){
    var row=el('div','b2-lights');var on=lights(progress);
    LEVELS.forEach(function(L,i){
      var d=el('span','b2-light'+(on[i]?' on':''));d.style.setProperty('--a',L.accent);
      d.appendChild(el('i',''));d.appendChild(el('small','',L.name));row.appendChild(d);
    });return row;
  }
  /* PG flow (v180): after the Xtrix Arts demonstration a Chair
     lesson (Files/Terminal/Code) is owed; finishing it jacks
     straight into the rooftop rescue, no extra button or gate. */
  function pgLessonPending(){
    try{return localStorage.getItem('xtrix-pg-lesson')==='pending';}
    catch(e){return false;}
  }
  function pgSetLesson(v){
    if(devTest())return;
    try{if(v)localStorage.setItem('xtrix-pg-lesson',v);
      else localStorage.removeItem('xtrix-pg-lesson');}catch(e){}
  }
  function hub(message){
    capClearTimers();session=null;paused=false;progress=load();ensure();box.innerHTML='';
    box.className='b2 b2-ship';
    box.appendChild(bg(runnerId()==='runnerF'?ART.shipF:ART.shipM));
    box.appendChild(el('div','b2-shade'));
    box.appendChild(topBar('THE SHIP — THE CHAIR','BROADCAST DECK · NOT A BOARD'));
    var mid=el('div','b2-hub-mid');
    mid.appendChild(lightRow());
    var op=el('div','b2-operator op-hud');
    /* v275: Modal Operator HUD on the ship/Chair too. */
    if(root.OperatorHud){op.innerHTML=root.OperatorHud.html('b2-opFrom','b2-opBody');
      op.querySelector('.b2-opBody').textContent=message||(progress.cleared?
        'All four lights on. Now you know what you are looking at in there.':
        "Welcome back. Ship missed you. Pick a lesson, we've got rebuilding to do.");}
    else{op.appendChild(el('span','','OPERATOR'));
      op.appendChild(el('p','',message||"Welcome back. Ship missed you."));}
    mid.appendChild(op);box.appendChild(mid);if(root.XtrixOpVoice){if(message&&/RESTORED|ONLINE|BUILT/.test(message))root.XtrixOpVoice.speak('gLessonDone');else if(message&&/is yours/.test(message))root.XtrixOpVoice.speak('gCapability');else if(message)root.XtrixOpVoice.speakText(message);else root.XtrixOpVoice.speak(progress.cleared?'gLessonDone':'gShipArrive');}
    var grid=el('div','b2-programs');
    var next=LEVELS.filter(function(L){return progress.done.indexOf(L.id)<0;})[0];
    var v=visit();
    LEVELS.forEach(function(L){
      var done=progress.done.indexOf(L.id)>=0;
      var locked=!devTest()&&((L.id!=='build'&&v.choice&&v.choice!==L.id)||
        (L.id==='build'&&pgLessonPending()));
      var b=el('button','b2-program'+(done?' done':'')+(next&&next.id===L.id?' next':''));
      b.style.setProperty('--a',L.accent);
      if(locked){b.disabled=true;b.style.opacity='.35';}
      b.innerHTML='<small>PROGRAM 0'+L.no+(done?' · DONE ✓':locked?' · LOCKED THIS VISIT':L.id==='build'?' · ALWAYS OPEN':v.choice===L.id?' · YOUR CHOICE':next&&next.id===L.id?' · NEXT':'')+'</small><b>'+esc(L.name)+'</b><span>'+esc(locked?(L.id==='build'?'Xtrix Arts is loaded. Finish a lesson — Files, Terminal or Code — then Board 5 is yours from gameplay.':'One lesson per return. Finish a board, come back, choose again.'):L.intro)+'</span>';
      b.addEventListener('click',function(){start(L.id);});
      grid.appendChild(b);
    });
    box.appendChild(grid);
    var back=el('button','b2-program');
    back.innerHTML='<small>LEAVE THE SHIP</small><b>▶ BACK TO GAMEPLAY</b><span>Return to the board select.</span>';
    back.addEventListener('click',backToGameplay);box.appendChild(back);
    /* Board 4 door from the Chair (v177): after Board 3 the Chair
       cycle (Faster Run lives here) leads on to the Server Vault. */
    if(root.XtrixBoard4&&XtrixBoard4.unlocked&&XtrixBoard4.unlocked()){
      var b4=el('button','b2-program');
      b4.innerHTML='<small>NEXT BOARD</small><b>BOARD 4 — SERVER VAULT</b><span>Write Access. Hack every line, fight for time, escape the Agent.</span>';
      b4.addEventListener('click',function(){close();XtrixBoard4.open();});
      box.appendChild(b4);
    }
    /* ACT 5 door (v178): PG story done -> choose one unlock here,
       then jack in to the rooftop rescue. */
    if(root.XtrixBoard5&&XtrixBoard5.chairDoor){
      var door=XtrixBoard5.chairDoor();
      if(door){
        var b5=el('button','b2-program');
        if(!door.ready){b5.disabled=true;b5.style.opacity='.45';}
        b5.innerHTML='<small>ACT 5 · ROOFTOP RESCUE</small><b></b><span></span>';
        b5.querySelector('b').textContent=door.label;
        b5.querySelector('span').textContent=door.sub;
        b5.addEventListener('click',function(){close();XtrixBoard5.rooftop();});
        box.appendChild(b5);
      }
    }
    /* Returning to a chosen lesson: ask for fresh mission wording
       now, in the background. The Chair never waits on it. */
    if(v.choice&&root.XtrixBoard2Live)XtrixBoard2Live.prefetch(v.choice);
  }
  function start(id){
    var L=level(id);if(!L)return;
    if(id==='build'&&pgLessonPending()&&!devTest()){
      hub('Xtrix Arts is yours. One lesson first — Files, Terminal or Code. Then back to gameplay.');
      return;
    }
    var v=visit();
    if(id!=='build'){
      if(devTest()){v.choice=id;setVisit(v);} /* a developer is never locked out */
      else{
        if(v.choice&&v.choice!==id){hub('One lesson per return. You chose '+v.choice.toUpperCase()+'.');return;}
        if(!v.choice){v.choice=id;setVisit(v);}
      }
    }
    capClearTimers();
    session={id:id,idx:0,log:[],choices:{},mistakes:0,seq:[],feedback:null,
      capIntro:id==='build'?0:null,capThrow:null,capTimers:[],
      capIdx:0,capPhase:'teach',capPick:null,capReward:null,
      /* Groq wording only, Files/Terminal/Code; Capability scripted.
         Started now, never waited on: steps shown before a reply
         lands use scripted mission wording. */
      live:root.XtrixBoard2Live?XtrixBoard2Live.begin(id):null};
    paused=false;session.voiceId=Date.now()+'-'+id;
    /* v278: lesson intro is on-screen text; old-voice b2intro clips retired. */
    if(id==='build')capBegin();
    render();
  }
  function stage(){
    var L=level(session.id),d=el('div','b2-stage b2-stage-'+L.id);
    d.style.setProperty('--a',L.accent);
    if(L.id==='files'){
      var paths=['home','home / documents','home / documents','home / documents','home / documents','ship / backups'];
      d.appendChild(el('div','b2-path',paths[Math.min(session.idx,paths.length-1)]));
      var doors=el('div','b2-doors');
      ['home','documents','pictures','ship'].forEach(function(n){
        doors.appendChild(el('span','b2-folder'+((session.idx>0&&n==='documents')?' open':''),n));
      });d.appendChild(doors);
      d.appendChild(el('div','b2-file',session.idx>=3?'manifest-copy.txt':'manifest.txt'));
    }else if(L.id==='terminal'){
      var pre=el('pre','b2-term',session.log.length?session.log.join('\n'):'$ ');
      d.appendChild(pre);
      d.appendChild(el('div','b2-gates','GATE '+(Math.min(session.idx+1,L.steps.length))+' / '+L.steps.length));
    }else if(L.id==='power'){
      var pct=[0,100,80,22,35,100,100,62][Math.min(session.idx+(session.feedback?1:0),7)];
      d.appendChild(el('div','b2-path','PG HOME · 1,500 SQ FT · ESSENTIAL 6,000 Wh/DAY'));
      var bar=el('div','b2-powerbar');var fill=el('i','');fill.style.width=pct+'%';
      bar.appendChild(fill);d.appendChild(bar);
      d.appendChild(el('div','b2-gates','BATTERY '+pct+'% · LEARN FIRST · BUILD LATER'));
      d.appendChild(el('pre','b2-term',session.log.length?session.log.join('\n'):'Xtrix rations PG power. Prove the numbers.'));
    }else if(L.id==='code'){
      var room=el('div','b2-coderoom');var n=session.idx+(session.feedback?1:0);
      if(n>=1)room.appendChild(el('h3','','SIGNAL'));
      if(n>=2){var door=el('div','b2-codedoor'+(n>=4?' bordered':'')+(n>=7?' open':''));
        if(session.choices.color)door.style.borderColor=session.choices.color;
        if(n>=6)door.style.width='160px';room.appendChild(door);}
      if(n>=3)room.appendChild(el('span','b2-codebtn','OPEN'));
      if(!n)room.appendChild(el('span','b2-empty','empty room · no exit'));
      d.appendChild(room);
      d.appendChild(el('pre','b2-codelog',session.log.join('\n')));
    }
    return d;
  }
  function answer(value){
    var r=validate(session.id,session.idx,value);
    if(!r.ok){
      session.mistakes++;session.seq=[];
      box.classList.remove('b2-glitch');void box.offsetWidth;box.classList.add('b2-glitch');
      session.hint='☎ OPERATOR: '+r.hint+' Shield held — no penalty. You got this.';
      render();return;
    }
    session.hint=null;
    if(r.step.key)session.choices[r.step.key]=value;
    if(r.out)session.log.push(r.out);
    session.feedback=r.out||'Done.';render();
  }
  function nextStep(){
    var L=level(session.id);session.feedback=null;session.seq=[];session.idx++;
    if(session.idx<L.steps.length){render();return;}
    progress=save(complete(progress,L.id,session.choices,runnerName()));
    if(progress.cleared)completeBoard2();
    if(pgLessonPending()&&['files','terminal','code'].indexOf(L.id)>=0){
      /* Demonstration + lesson done: straight into Board 5
         rooftop, no extra button or gate (D.L. Dec 18). */
      pgSetLesson(null);
      /* v182 (D.L.): second task done - not forced into another.
         The visit choice clears so the Chair loops back around
         free instead of locking onto the finished lesson. */
      setVisit({choice:null,from:5});
      session=null;
      /* v191: sequence was Board 4 completion. Now free: back
         to gameplay select, Board 5 click starts the roof. */
      backToGameplay();
      return;
    }
    var msg=L.done+(L.id!=='power'&&progress.cleared?' All four lights on. Board 3 returns to the previous style.':'');
    hub(msg);
  }
  function lessonCard(L,st,onOption,extraCls){
    var card=el('div','b2-card'+(extraCls?' '+extraCls:''));card.style.setProperty('--a',L.accent);
    if(session.feedback){card.classList.add('b2-feedback');
      card.appendChild(el('span','b2-kicker','★ SECTOR REPAIRED · WORLD '+Math.round((session.idx+1)/L.steps.length*100)+'% RESTORED'));
      card.appendChild(el('pre','b2-out',session.feedback));
      var cont=el('button','b2-primary',session.idx+1>=L.steps.length?'BACK TO THE CHAIR':'CONTINUE ▶');
      cont.addEventListener('click',nextStep);card.appendChild(cont);
    }else{
      card.appendChild(el('span','b2-kicker','🎮 REBUILD THE XTRIX · MISSION '+(session.idx+1)+' / '+L.steps.length+' · WORLD '+Math.round(session.idx/L.steps.length*100)+'% RESTORED'));
      card.appendChild(el('p','b2-teach',st.teach));
      /* Operator voice: purpose only (D.L. Dec 18) - teach text is read on screen, not aloud. */
      card.appendChild(el('h2','',root.XtrixBoard2Live&&session.live?
        XtrixBoard2Live.question(session.live,session.idx,st.q):st.q));
      if(st.sequence){
        card.appendChild(el('div','b2-seq',session.seq.length?session.seq.join('  →  '):'Tap two commands in order'));
      }
      if(st.numeric){
        var nrow=el('div','b2-numrow');
        var inp=el('input','b2-num');inp.type='number';inp.inputMode='decimal';
        inp.placeholder='Enter number'+(st.unit?' ('+st.unit+')':'');
        inp.setAttribute('aria-label',st.q);
        var prove=el('button','b2-primary b2-prove','PROVE IT');
        var go=function(){if(inp.value!=='')answer(inp.value);};
        prove.addEventListener('click',go);
        inp.addEventListener('keydown',function(e){if(e.key==='Enter')go();});
        nrow.appendChild(inp);nrow.appendChild(prove);card.appendChild(nrow);
      }
      var opts=el('div','b2-options');
      (root.XtrixBoard2Live&&session.live?
        XtrixBoard2Live.options(session.live,session.idx,st):(st.options||[])).forEach(function(o){
        var b=el('button','b2-option'+(session.seq.indexOf(o)>=0?' picked':''),o);
        if(/^#[0-9a-f]{6}$/i.test(o)){b.classList.add('b2-swatch');b.style.setProperty('--sw',o);}
        b.addEventListener('click',function(){
          if(st.sequence){
            if(session.seq.indexOf(o)>=0||session.seq.length>=st.sequence.length)return;
            session.seq.push(o);
            if(session.seq.length===st.sequence.length)answer(session.seq.slice());else render();
          }else if(onOption)onOption(o);
          else answer(o);
        });
        opts.appendChild(b);
      });
      card.appendChild(opts);
      var row=el('div','b2-row');
      var hint=el('button','b2-hintbtn','💡 FREE HINT');
      hint.addEventListener('click',function(){session.hint='OPERATOR: '+st.hint;render();});
      row.appendChild(hint);
      if(st.sequence&&session.seq.length){
        var clear=el('button','b2-hintbtn','CLEAR');
        clear.addEventListener('click',function(){session.seq=[];render();});row.appendChild(clear);
      }
      card.appendChild(row);
      if(session.hint){card.appendChild(el('p','b2-hint',session.hint));}
    }
    return card;
  }
  function render(){
    if(!session)return hub();
    if(session.id==='build')return renderCapability();
    var L=level(session.id),st=L.steps[session.idx];
    ensure();box.innerHTML='';box.className='b2 b2-level';
    box.appendChild(bg(ART[L.art],'b2-bg-level'));
    box.appendChild(el('div','b2-shade b2-shade-level'));
    box.appendChild(topBar('0'+L.no+' · '+L.name,'BOARD 2 · STEP '+(session.idx+1)+' / '+L.steps.length+' · LEARNER'));
    var main=el('div','b2-main');main.appendChild(stage());
    main.appendChild(lessonCard(L,st));box.appendChild(main);
  }
  /* ---------- CAPABILITY: the black room ----------
     More cinematic and nostalgic than the other programs (D.L.):
     a black screen so the colours pop, the selected Runner in the
     middle in a pool of floor light, and neon AR holograms that act
     out each real capability around them. No questionnaire:
     watch them work, choose one earned capability, try it. */
  function capReduced(){
    try{return !!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches);}
    catch(e){return false;}
  }
  function capClearTimers(){
    if(session&&session.capTimers)session.capTimers.forEach(function(t){clearTimeout(t);});
    if(session)session.capTimers=[];
  }
  function capLater(ms,fn){
    var t=setTimeout(function(){
      if(!session||session.id!=='build')return;
      if(paused){capLater(300,fn);return;} /* never play on under the pause menu */
      fn();
    },ms);
    session.capTimers.push(t);
  }
  var flowArtPromise=null;
  function loadFlowArt(){
    if(root.XtrixFlowArt)return Promise.resolve(true);
    if(flowArtPromise)return flowArtPromise;
    flowArtPromise=new Promise(function(resolve){
      var sc=doc.createElement('script');sc.src='js/flow-art.js?v=220';
      sc.onload=function(){resolve(true);};sc.onerror=function(){resolve(false);};
      doc.head.appendChild(sc);
    });return flowArtPromise;
  }
  function flowSrc(who,pose){
    var art=root.XtrixFlowArt,d=art&&art[who]&&art[who][pose];
    return d&&d.src?d.src:null;
  }
  function capSrc(kind,pose){
    var d=null,art=root.XtrixCapabilityArt;
    if(kind==='runner'){
      var id=runnerId();
      if(art&&art[id]&&art[id][pose||'idle'])return art[id][pose||'idle'];
      d=root.XtrixRunnerSprites&&root.XtrixRunnerSprites[id]&&root.XtrixRunnerSprites[id][pose||'idle'];
      if(d&&d.src)return d.src;
      return (root.XtrixRunnerArt&&root.XtrixRunnerArt[id])||null; /* portrait fallback */
    }
    if(kind==='agent'){
      if(art&&art.agent&&(art.agent[pose]||art.agent.idle))return art.agent[pose]||art.agent.idle;
      d=root.XtrixAgentSprites&&root.XtrixAgentSprites[pose||'idle'];
    }
    else d=root.XtrixPropSprites&&root.XtrixPropSprites[kind];
    return d&&d.src?d.src:null;
  }
  function capImg(cls,src){
    if(!src)return el('div',cls+' cap-noart');
    var img=el('img',cls);img.alt='';img.decoding='async';img.draggable=false;
    img.addEventListener('error',function(){img.classList.add('cap-noart');img.removeAttribute('src');});
    img.src=src;return img;
  }
  function capPanel(sc,after){
    var p=el('div','cap-panel');
    p.appendChild(el('small','',sc.no));
    p.appendChild(el('b','',sc.name));
    sc.specs.forEach(function(x){p.appendChild(el('span','',x));});
    p.appendChild(el('i','cap-panel-status',after?sc.after:sc.status));
    return p;
  }
  function capArc(cls){
    var d=el('div','cap-arc '+(cls||''));
    /* Static, code-drawn trajectory — no player data in this markup. */
    d.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+
      '<path d="M50 62 Q 36 6 21 88" fill="none" stroke="currentColor" stroke-width="0.7" '+
      'stroke-dasharray="2.4 2.4" vector-effect="non-scaling-stroke"/></svg>';
    return d;
  }
  function capNodes(){
    var wrap=el('div','cap-nodes');
    /* The real CODE nodes from game.js; every search spot is DATA. */
    [['DATA',13,62],['TERMINAL',27,44],['BLIND SPOT',39,68],['CAM',66,18],
     ['DATA',74,62],['ESCAPE ☎',88,42]].forEach(function(n){
      var s=el('span','cap-node',n[0]);
      s.style.left=n[1]+'%';s.style.top=n[2]+'%';wrap.appendChild(s);
    });
    return wrap;
  }
  function capScene(sc,after,mode){
    var th=session.capThrow;
    var d=el('div','cap-scene cap-'+(sc?sc.id:'intro')+(after?' is-after':'')+
      (sc&&sc.id==='live'&&session.capPick?' cap-try-'+session.capPick:'')+
      (th?' cap-throw-'+th.phase+(th.dir<0?' cap-left':' cap-right'):'')+(mode?' cap-mode-'+mode:''));
    if(th)d.style.setProperty('--land',th.dir<0?'21%':'79%');
    /* Painted chamber (D.L. liked the test, Dec 14 2026): empty
       broadcast deck, Chair cables far behind, glossy floor. The
       black stage underneath is the fallback if art ever fails. */
    var roomArt=root.XtrixCapabilityArt&&root.XtrixCapabilityArt.room;
    if(roomArt){var rm=capImg('cap-room',roomArt);rm.setAttribute('aria-hidden','true');d.appendChild(rm);}
    d.appendChild(el('div','cap-cone'));
    d.appendChild(el('div','cap-dust'));
    d.appendChild(el('div','cap-horizon'));
    d.appendChild(el('div','cap-ring'));
    d.appendChild(el('div','cap-scan'));
    if(!(sc&&sc.id.indexOf('arts-')===0))CAP_LOCKED.forEach(function(lk){
      var chip=el('div','cap-locked');
      chip.appendChild(el('small','',lk.no));
      chip.appendChild(el('b','','🔒 '+lk.name));
      chip.appendChild(el('i','',lk.status));
      chip.setAttribute('aria-label',lk.name+'. '+lk.status+'.');
      d.appendChild(chip);
    });
    if(sc){
      d.appendChild(capPanel(sc,after));
      if(sc.id==='code')d.appendChild(capNodes());
      if(sc.id==='noise'||sc.id==='trap'||sc.id==='pointblank')d.appendChild(capArc());
      if(sc.id==='live'&&th)d.appendChild(capArc(th.dir<0?'':'cap-arc-flip'));
      if(sc.id==='hide'||sc.id==='trap'||(sc.id==='live'&&th&&th.phase==='trapped'))
        d.appendChild(capImg('cap-door',capSrc('hideDoorOffice')));
      if(sc.id.indexOf('arts-')===0){
        /* v182 (D.L.): the demonstration must DEMONSTRATE -
           enforcer attacks, Runner parries / breaks / takedowns,
           animated in the scene, structure meter filling. */
        var ePose=sc.id==='arts-parry'?'strike':
          sc.id==='arts-structure'?'stagger':'kneel';
        d.appendChild(capImg('cap-arts-enforcer',
          flowSrc('enforcer',ePose)||capSrc('agent','chase')));
        var meter=el('div','cap-arts-meter');
        meter.appendChild(el('small','','STRUCTURE'));
        var track=el('div','cap-arts-track');
        track.appendChild(el('i','cap-arts-fill cap-arts-fill-'+
          sc.id.slice(5)));
        meter.appendChild(track);
        meter.appendChild(el('b','',sc.id==='arts-takedown'?'BROKEN':
          sc.id==='arts-structure'?'BREAKING…':'STAGGERED'));
        d.appendChild(meter);
        if(sc.id==='arts-parry')
          d.appendChild(el('div','cap-arts-flash','DEFLECTED'));
        if(sc.id==='arts-takedown')
          d.appendChild(el('div','cap-arts-flash','TAKEDOWN'));
      }else if(sc.id!=='throw')
        d.appendChild(capImg('cap-agent',capSrc('agent',
          sc.id==='hide'&&!after?'chase':sc.id==='code'?'idle':'walk')));
      if(sc.id==='throw'){
        d.appendChild(el('div','cap-gate cap-gate-1','LEVEL 1 · TRACE SCRAMBLER'));
        d.appendChild(el('div','cap-gate cap-gate-2','BOARD 1 · CHOOSE ONE'));
      }
      if(sc.id==='throw'||sc.id==='noise'||sc.id==='trap'||sc.id==='pointblank'||sc.id==='live'){
        d.appendChild(el('div','cap-noise-rings'));
        d.appendChild(capImg('cap-puck',capSrc('decoy')));
      }
      if(sc.id==='trap'||(sc.id==='live'&&th&&th.phase==='trapped'))
        d.appendChild(el('div','cap-count','4.5s'));
      if(sc.id==='live'&&!th&&!after)
        d.appendChild(el('div','cap-tap','TAP THE DARK TO THROW'));
    }
    if(mode==='choice'){
      [['throwPlus','THROW+','TRACE −28 · LOOP 4.5s'],['pointBlank','POINT-BLANK','ANY DISTANCE']]
      .forEach(function(h){
        var w=el('div','cap-choice-holo cap-choice-holo-'+h[0]);
        w.appendChild(el('b','',h[1]));w.appendChild(el('i','',h[2]));
        w.appendChild(el('span','cap-holo-ring'));d.appendChild(w);
      });
    }
    if(mode==='unlock'){d.appendChild(el('div','cap-beam'));d.appendChild(el('div','cap-surge'));}
    /* The player stays in the middle of the dark in every scene. */
    d.appendChild(el('div','cap-shadow'));
    var pose=sc&&sc.id==='hide'&&after?'crouch':'idle';
    var artsPose=sc&&sc.id==='arts-parry'?'parry':
      sc&&sc.id==='arts-structure'?'palm':
      sc&&sc.id==='arts-takedown'?'takedown':null;
    var runner=capImg('cap-runner'+(artsPose?' cap-arts-runner':''),
      artsPose?(flowSrc(runnerId(),artsPose)||capSrc('runner',pose)):
      capSrc('runner',pose));
    if(th&&th.dir<0)runner.classList.add('cap-face-left');
    d.appendChild(runner);
    /* Faint floor reflection under the horizon (black room only):
       same selected Runner, mirrored, clipped by the scene. */
    var reflection=capImg('cap-reflection',
      artsPose?(flowSrc(runnerId(),artsPose)||capSrc('runner',pose)):
      capSrc('runner',pose));
    reflection.setAttribute('aria-hidden','true');
    if(th&&th.dir<0)reflection.classList.add('cap-face-left');
    d.appendChild(reflection);
    return d;
  }
  /* ---- the earned choice (D.L., Dec 14 2026) ----
     Teaching in motion, then ONE capability for completing
     Board 1, the other after Board 3. js/capabilities.js owns
     ownership, claimed rewards and migration; this room only
     shows, asks for the pick, and lets the player try it. */
  function capStatus(){
    if(root.XtrixCapabilities)return root.XtrixCapabilities.status();
    return {throwPlus:false,pointBlank:false,faster:false,canClaimFaster:false,flow:false,canClaimFlow:false,
      claimed:{1:null,3:null},
      boards:{1:false,3:false,4:false},missing:['throwPlus','pointBlank'],
      canChoose:false,canClaimBoard3:false,board3Ability:null};
  }
  function capAllRows(st){
    var owned={codeVision:true,throw:true,throwPlus:!!st.throwPlus,
      pointBlank:!!st.pointBlank,faster:!!st.faster,flow:!!st.flow};
    var all=(root.XtrixCapabilities&&root.XtrixCapabilities.ALL)||[
      {id:'codeVision',no:'LVL 1',name:'CODE VISION',unlock:'STARTING OWNED'},
      {id:'throw',no:'TOOL',name:'THROW',unlock:'TOOL · YOURS FROM LEVEL 1'},
      {id:'throwPlus',no:'LVL 2',name:'THROW+',unlock:'CHAIR · BOARD 1 OR 3'},
      {id:'pointBlank',no:'LVL 3',name:'POINT-BLANK',unlock:'CHAIR · BOARD 1 OR 3'},
      {id:'faster',no:'LVL 4',name:'FASTER RUN',unlock:'CHAIR · LEARN AFTER BOARD 3'},
      {id:'flow',no:'LVL 5',name:'XTRIX ARTS',unlock:'CHAIR · AFTER BOARD 4'}];
    return all.map(function(c){return {id:c.id,no:c.no,name:c.name,
      unlock:c.unlock,owned:!!owned[c.id]};});
  }
  function capSfx(n){try{if(root.XtrixSfx)XtrixSfx.play(n);}catch(e){}}
  function capMarkDone(){
    /* The chair program is done once a capability is claimed,
       whichever one: choosing POINT-BLANK opens the Board 3 gate
       exactly like THROW+ did, without granting THROW+. */
    if(progress.done.indexOf('build')<0){
      progress=save(complete(progress,'build',{},runnerName()));
      if(progress.cleared)completeBoard2();
    }
  }
  function artsDemoSeen(){
    try{return localStorage.getItem('xtrix-arts-demo')==='seen';}
    catch(e){return false;}
  }
  /* Demonstrations show once (D.L. Dec 18 2026): the capability
     hologram teaching auto-starts only on the first visit, then
     the seen flag persists and visits land straight on the
     choice/reward/summary. Manual replay stays available in the
     summary. Same rule the Xtrix Arts demo already follows. */
  function capDemoSeen(st){
    try{if(localStorage.getItem('xtrix-cap-demo')==='seen')return true;}
    catch(e){}
    /* A claimed capability means the demonstration was already
       watched on an older build - never force it again. */
    if(st&&st.claimed&&st.claimed[1]){capDemoMarkSeen();return true;}
    return false;
  }
  function capDemoMarkSeen(){
    if(devTest())return;
    try{localStorage.setItem('xtrix-cap-demo','seen');}catch(e){}
  }
  function capBegin(){
    var st=capStatus();
    if(st.claimed[1])capMarkDone();
    session.capReward=st.canChoose?'board1':st.canClaimBoard3?'board3':null;
    session.capPick=session.capReward==='board3'?st.board3Ability:null;
    session.capIdx=0;session.capThrow=null;
    if(st.boards&&st.boards[4]){
      /* Back at Board 2 after Board 4: no decoy holograms. The
         Xtrix Arts demonstration is the phase; once seen, straight
         to the summary/choice. */
      session.capIntro=null;
      session.capPhase=artsDemoSeen()?
        (session.capReward==='board1'?'choice':
         session.capReward==='board3'?'claim':'summary'):'artsDemo';
    }else if(capDemoSeen(st)){
      session.capIntro=null;
      session.capPhase=session.capReward==='board1'?'choice':
        session.capReward==='board3'?'claim':'summary';
    }else session.capPhase='teach';
  }
  /* Demonstration finished: Xtrix Arts is UNLOCKED after Board 4
     but not owned until the player explicitly selects LEARN
     (D.L. Dec 20: no auto capabilities). Summary shows the LEARN
     selection; already-owned goes straight to the owed lesson. */
  function artsDemoDone(){
    capClearTimers();
    if(!devTest())try{localStorage.setItem('xtrix-arts-demo','seen');}catch(e){}
    var st=capStatus();
    capSfx('success');
    if(session&&session.pgFlow&&st.flow){capMarkDone();
      pgSetLesson('pending');
      setVisit({choice:null,from:4});
      hub('Xtrix Arts is yours. One lesson — Files, Terminal or Code — then we jack straight to the roof.');
    }else{
      session.capPhase='summary';render();
    }
  }
  function capSceneById(id){
    for(var i=0;i<CAP_SCENES.length;i++)if(CAP_SCENES[i].id===id)return CAP_SCENES[i];
    return null;
  }
  function capBtn(label,cls,fn){
    var b=el('button',cls||'b2-primary',label);
    b.addEventListener('click',fn);return b;
  }
  function capCard(cls){
    var c=el('div','b2-card cap-card cap-flow '+(cls||''));
    c.style.setProperty('--a',level('build').accent);return c;
  }
  function capAfterTeaching(){
    capDemoMarkSeen(); /* watched or skipped: never auto-start again */
    if(session.capReplay){session.capReplay=false;
      session.capPhase='summary';render();return;}
    session.capPhase=session.capReward==='board1'?'choice':
      session.capReward==='board3'?'claim':'summary';
    render();
  }
  function capGrant(){
    var ok=null;
    if(root.XtrixCapabilities)
      ok=session.capReward==='board1'?root.XtrixCapabilities.choose(session.capPick):
        session.capReward==='board3'?root.XtrixCapabilities.claimBoard3():null;
    if(!ok&&session.capDev&&devTest()&&session.capPick){
      /* A developer state (below), in test memory, but the
         capability check still said no: the confirm lands in that
         same test memory, never the real capability save. Normal
         play, test presets included, never takes this path. */
      var pick=session.capPick,other=pick==='throwPlus'?'pointBlank':'throwPlus';
      if(session.capReward==='board3')
        devTest().noteCapability({throwPlus:true,pointBlank:true,
          claimed:{1:other,3:pick},selected:{throwPlus:true,pointBlank:true}});
      else{var caps={throwPlus:false,pointBlank:false,claimed:{1:pick},selected:{}};caps.selected[pick]=true;
        caps[pick]=true;devTest().noteCapability(caps);}
      ok=true;
    }
    if(!ok){capBegin();session.capPhase='summary';render();return;}
    capMarkDone();capSfx('hack');
    session.capThrow=null;session.capPhase='try';render();
  }
  function capFinalPhase(){return session.capPick==='pointBlank'?'passby':'trapped';}
  function capFinishThrow(){
    capClearTimers();
    if(session.capThrow)session.capThrow.phase=capFinalPhase();
    session.capPhase='unlock';capSfx('success');render();
  }
  function capThrow(dir){
    if(session.capThrow)return;
    session.capThrow={dir:dir<0?-1:1,phase:'flight'};
    if(capReduced()){capFinishThrow();return;} /* reduced motion: straight to the result */
    render();
    capLater(700,function(){session.capThrow.phase='noise';render();
      capLater(1100,function(){session.capThrow.phase=capFinalPhase();render();
        capLater(900,capFinishThrow);});});
  }
  function capAbilityCard(info,extra){
    var c=capCard(extra);
    c.appendChild(el('span','b2-kicker','☎ OPERATOR · '+info.no));
    c.appendChild(el('h2','',info.name));
    c.appendChild(el('p','b2-teach',info.does));
    c.appendChild(el('p','cap-not',info.not));
    return c;
  }
  function renderCapability(){
    ensure();box.innerHTML='';box.className='b2 b2-capability';
    box.appendChild(el('div','cap-film'));
    if(session.capIntro!=null){
      box.appendChild(topBar('04 · CAPABILITY','BOARD 2 · THE BLACK ROOM'));
      var intro=capScene(null,false);intro.classList.add('cap-intro-scene');
      intro.setAttribute('role','button');
      intro.setAttribute('aria-label','Operator. Tap to continue.');
      intro.addEventListener('click',function(){
        session.capIntro++;
        if(session.capIntro>=CAP_INTRO.length)session.capIntro=null;
        render();
      });
      box.appendChild(intro);
      var line=el('div','cap-line op-hud');
      if(root.OperatorHud){line.innerHTML=root.OperatorHud.html('b2-opFrom','b2-opBody');
        line.querySelector('.b2-opBody').textContent=CAP_INTRO[session.capIntro];}
      else{line.appendChild(el('span','','OPERATOR'));
        line.appendChild(el('p','',CAP_INTRO[session.capIntro]));}if(root.XtrixOpVoice&&session.capIntro===0)root.XtrixOpVoice.speak('gCapability',{once:session.voiceId+'-capIntro0'});
      line.appendChild(el('small','','TAP THE DARK TO CONTINUE'));
      var skip=el('button','cap-skip','SKIP');
      skip.addEventListener('click',function(){
        session.capIntro=null;
        /* A reward waiting is never skipped past: SKIP lands on it. */
        if(session.capReward)capAfterTeaching();else render();
      });
      line.appendChild(skip);box.appendChild(line);
      return;
    }
    var teach=CAP_SCENES.slice(0,6),phase=session.capPhase;
    if(phase==='artsDemo'){
      box.appendChild(topBar('04 · XTRIX ARTS',
        'THE BLACK ROOM · DEMONSTRATION '+(session.capIdx+1)+' / '+ARTS_SCENES.length));
      var amain=el('div','cap-main');box.appendChild(amain);
      var asc=ARTS_SCENES[session.capIdx];
      var ascn=capScene(asc,true);
      ascn.classList.add('cap-tappable');
      ascn.setAttribute('role','button');
      ascn.setAttribute('aria-label','Operator is demonstrating '+asc.name+'. Tap to continue.');
      var aAdvance=function(){
        capClearTimers();
        if(session.capIdx+1<ARTS_SCENES.length){session.capIdx++;render();}
        else artsDemoDone();
      };
      ascn.addEventListener('click',aAdvance);
      amain.appendChild(ascn);
      var acard=capCard('cap-teach-card');
      acard.appendChild(el('span','b2-kicker','☎ OPERATOR · XTRIX ARTS '+(session.capIdx+1)+' / '+ARTS_SCENES.length));
      acard.appendChild(el('p','b2-teach',asc.line));
      if(root.XtrixOpVoice&&session.capIdx===0)root.XtrixOpVoice.speak('gCapability',{once:session.voiceId+'-arts0'});
      var arow=el('div','cap-actions');
      arow.appendChild(capBtn(session.capIdx+1<ARTS_SCENES.length?'NEXT ▶':'FINISH DEMONSTRATION ▶',
        'b2-primary',aAdvance));
      acard.appendChild(arow);amain.appendChild(acard);
      if(!root.XtrixFlowArt)loadFlowArt().then(function(){
        if(box&&!box.classList.contains('hidden')&&session&&
          session.capPhase==='artsDemo')render();});
      /* Cinematic: beats advance by themselves; tap/NEXT skips ahead. */
      if(!capReduced())capLater(4200,aAdvance);
      return;
    }
    var sub=phase==='teach'?'THE BLACK ROOM · WATCH '+(session.capIdx+1)+' / '+teach.length:
      phase==='choice'?'THE BLACK ROOM · BOARD 1 COMPLETE':
      phase==='claim'?'THE BLACK ROOM · BOARD 3 COMPLETE':
      phase==='try'?'THE BLACK ROOM · YOUR TURN':
      phase==='unlock'?'THE BLACK ROOM · UPLOAD COMPLETE':'THE BLACK ROOM';
    box.appendChild(topBar('04 · CAPABILITY',sub));
    var main=el('div','cap-main');box.appendChild(main);
    var info=session.capPick?CAP_CHOICE[session.capPick]:null;

    if(phase==='teach'){
      var sc=teach[session.capIdx];
      var scene=capScene(sc,true); /* in motion, not a question */
      scene.classList.add('cap-tappable');
      scene.setAttribute('role','button');
      scene.setAttribute('aria-label','Operator is showing '+sc.name+'. Tap to continue.');
      var advance=function(){
        if(session.capIdx+1<teach.length){session.capIdx++;render();}
        else capAfterTeaching();
      };
      scene.addEventListener('click',advance);
      main.appendChild(scene);
      var card=capCard('cap-teach-card');
      /* Capability has steps:[] by design (not a questionnaire), so
         the mission/world-restored kicker from the lesson programs
         cannot be reused here - it read an undefined L (v105). */
      card.appendChild(el('span','b2-kicker','☎ OPERATOR · WATCH '+(session.capIdx+1)+' / '+teach.length));
      card.appendChild(el('p','b2-teach',sc.line));
      var row=el('div','cap-actions');
      row.appendChild(capBtn(session.capIdx+1<teach.length?'NEXT ▶':
        session.capReward==='board1'?'THE CHOICE ▶':
        session.capReward==='board3'?'YOUR REWARD ▶':'FINISH ▶','b2-primary',advance));
      row.appendChild(capBtn(session.capReward?
        (session.capReward==='board1'?'SKIP TO CHOICE':'SKIP TO REWARD'):
        'SKIP DEMO','b2-hintbtn',capAfterTeaching));
      card.appendChild(row);main.appendChild(card);
      return;
    }
    if(phase==='choice'){
      main.appendChild(capScene(null,false,'choice'));
      var cc=capCard('cap-choice-card');
      cc.appendChild(el('span','b2-kicker','☎ OPERATOR · BOARD 1 COMPLETE'));
      cc.appendChild(el('h2','','One capability. You choose.'));
      cc.appendChild(el('p','b2-teach',
        'You got out, so the Chair owes you one. The other waits after Board 3. Faster Run and Xtrix Arts stay locked for now.'));if(root.XtrixOpVoice)root.XtrixOpVoice.speak('gCapability',{once:session.voiceId+'-choose'});
      var grid=el('div','cap-choice-grid');
      ['throwPlus','pointBlank'].forEach(function(id){
        var a=CAP_CHOICE[id];
        var b=el('button','cap-ability cap-ability-'+id);
        b.appendChild(el('small','',a.no));
        b.appendChild(el('b','',a.name));
        b.appendChild(el('span','',a.does));
        b.appendChild(el('span','cap-not',a.not));
        b.addEventListener('click',function(){
          session.capPick=id;session.capPhase='confirm';capSfx('click');render();});
        grid.appendChild(b);
      });
      /* Locked capabilities still show as options (D.L. Dec 18),
         dim and unpickable, with how they unlock. */
      [['FASTER RUN','Never faster than him. Faster walk, sprint heat builds slower. Learn it here after Board 3.'],
       ['XTRIX ARTS','The fighting style. Parry, break structure, takedown. Learn it here after Board 4.']]
      .forEach(function(lk){
        var lb=el('button','cap-ability cap-ability-locked');
        lb.disabled=true;lb.setAttribute('aria-disabled','true');
        lb.appendChild(el('small','','🔒 LOCKED'));
        lb.appendChild(el('b','',lk[0]));
        lb.appendChild(el('span','',lk[1]));
        grid.appendChild(lb);
      });
      cc.appendChild(grid);
      var crow=el('div','cap-actions');
      crow.appendChild(capBtn('NOT NOW — SELECT LATER AT THE SHIP','b2-hintbtn',function(){hub('No capability selected. It stays unlocked — come back to the ship and choose when you are ready.');}));
      cc.appendChild(crow);main.appendChild(cc);
      return;
    }
    if(phase==='claim'||phase==='confirm'){
      main.appendChild(capScene(capSceneById(info.scene),true));
      var ac=capAbilityCard(info,'cap-confirm-card');
      var acts=el('div','cap-actions');
      if(phase==='claim'){
        ac.appendChild(el('p','b2-teach',
          'Board 3 is done. This is the one that waited.'));
        acts.appendChild(capBtn('TAKE '+info.name+' ▶','b2-primary',function(){
          session.capPhase='confirm';render();}));
        acts.appendChild(capBtn('NOT NOW — SELECT LATER AT THE SHIP','b2-hintbtn',function(){hub('No capability selected. It stays unlocked — come back to the ship and take it when you are ready.');}));
      }else{
        acts.appendChild(capBtn('CONFIRM — '+info.name,'b2-primary',capGrant));
        acts.appendChild(capBtn('BACK','b2-hintbtn',function(){
          session.capPhase=session.capReward==='board1'?'choice':'claim';render();}));
      }
      ac.appendChild(acts);main.appendChild(ac);
      return;
    }
    if(phase==='try'||phase==='unlock'){
      var live=Object.assign({},capSceneById('live'),
        session.capPick==='pointBlank'?
          {no:'CAPABILITY 04',name:'POINT-BLANK',after:'HE CHECKS IT · WALK BY',
           specs:['ANY DISTANCE','NO TRAP · PASS-BY']}:
          {no:'CAPABILITY 03+',name:'THROW+'});
      var ls=capScene(live,phase==='unlock',phase==='unlock'?'unlock':null);
      if(phase==='try'&&!session.capThrow){
        ls.classList.add('cap-tappable');
        ls.setAttribute('role','button');
        ls.setAttribute('aria-label','Tap a side of the black room to throw the trace scrambler that way.');
        ls.addEventListener('click',function(e){
          var r=ls.getBoundingClientRect();
          /* Board 1 throws the way you face, a fixed distance — the
             tap chooses the facing, it does not aim a landing spot. */
          capThrow((e.clientX-r.left)<r.width/2?-1:1);
        });
      }
      main.appendChild(ls);
      if(phase==='try'){
        var tc=capCard('cap-try-card');
        tc.appendChild(el('span','b2-kicker','☎ OPERATOR · '+info.name));
      tc.appendChild(el('p','b2-teach',!session.capThrow?info.tryLine:
          session.capThrow.phase==='flight'?'Puck away.':
          session.capThrow.phase==='noise'?'He goes to the sound, not to you.':
          session.capThrow.phase==='passby'?'He is on the noise. Walk straight by him.':
          'Trapped. Four and a half seconds.'));
        var ta=el('div','cap-actions');
        if(!session.capThrow)ta.appendChild(capBtn('THROW','b2-primary',function(){capThrow(1);}));
        else ta.appendChild(capBtn('SKIP DEMO','b2-hintbtn cap-skipdemo',capFinishThrow));
        tc.appendChild(ta);main.appendChild(tc);
      }else{
        var uc=capCard('cap-unlock-card');
        uc.appendChild(el('span','b2-kicker','UPLOAD COMPLETE'));
        uc.appendChild(el('h2','',info.name+' — YOURS'));
        uc.appendChild(el('p','b2-teach',info.yours));
        var ua=el('div','cap-actions');
        var st=capStatus();
        if(st.canClaimBoard3)
          ua.appendChild(capBtn('BOARD 3 REWARD ▶','b2-primary',function(){
            session.capReward='board3';session.capPick=st.board3Ability;
            session.capThrow=null;session.capPhase='claim';render();}));
        ua.appendChild(capBtn('BACK TO THE CHAIR',
          st.canClaimBoard3?'b2-hintbtn':'b2-primary',function(){
            hub(info.name+' is yours. '+(capStatus().missing.length?
              'The other capability waits after Board 3.':'Both capabilities are yours.')); }));
        uc.appendChild(ua);main.appendChild(uc);
      }
      return;
    }
    /* Summary: teaching is always open, choosing is not repeatable. */
    main.appendChild(capScene(null,false));
    var s2=capStatus(),sc2=capCard('cap-summary-card');
    sc2.appendChild(el('span','b2-kicker','☎ OPERATOR'));
    if(!s2.missing.length){
      sc2.appendChild(el('h2','','Both capabilities are yours.'));
      sc2.appendChild(el('p','b2-teach',
        'THROW+ and POINT-BLANK together trap him at any distance.'));
      sc2.appendChild(el('p','b2-teach',s2.faster?
        'FASTER RUN is yours — faster walk, sprint heat builds slower. He is still faster than your sprint.':
        s2.canClaimFaster?
        'Board 3 is done. FASTER RUN is unlocked — select LEARN below to make it yours. Nothing is auto-provided.':
        'FASTER RUN waits after Board 3 — patch the hotel lines, then learn it here.'));
    }else if(s2.claimed[1]){
      sc2.appendChild(el('h2','',CAP_CHOICE[s2.claimed[1]].name+' is yours.'));
      sc2.appendChild(el('p','b2-teach',
        CAP_CHOICE[s2.missing[0]].name+' waits after Board 3. No re-choosing, and replays mint nothing.'));
    }else{
      sc2.appendChild(el('h2','','The choice is locked.'));
      sc2.appendChild(el('p','b2-teach',
        'Complete Board 1 — floor 1 through the ringing phone — and the Chair owes you one capability: THROW+ or POINT-BLANK.'));
    }
    if(s2.missing.length)sc2.appendChild(el('p','b2-teach',s2.faster?
      'FASTER RUN is yours — faster walk, sprint heat builds slower. He is still faster than your sprint.':
      s2.canClaimFaster?
      'Board 3 is done. FASTER RUN is unlocked — select LEARN below to make it yours. Nothing is auto-provided.':
      'FASTER RUN waits after Board 3 — patch the hotel lines, then learn it here.'));
    /* XTRIX ARTS (v147 FLOW, renamed D.L. Dec 18): earned after
       Board 4, learned here. Parry, break structure, takedown. */
    sc2.appendChild(el('p','b2-teach',s2.flow?
      'XTRIX ARTS is yours — parry the strike, break their structure, take them down. It never works on the Agent.':
      s2.canClaimFlow?
      'Board 4 is done. XTRIX ARTS is unlocked — select LEARN below to make it yours. Nothing is auto-provided.':
      'XTRIX ARTS waits after Board 4 — hack every line and jack out, then learn it here.'));
    /* All capabilities always show (D.L. Dec 18), locked dim with
       unlock condition, owned marked yours - from the beginning. */
    var allList=el('div','cap-all-list');
    capAllRows(s2).forEach(function(r){
      var row=el('div','cap-all-row'+(r.owned?' is-owned':' is-locked'));
      row.appendChild(el('small','',r.no));
      row.appendChild(el('b','',(r.owned?'✓ ':'🔒 ')+r.name));
      row.appendChild(el('span','',r.owned?'YOURS':r.unlock));
      allList.appendChild(row);
    });
    sc2.appendChild(allList);
    var sa=el('div','cap-actions');
    if(s2.canClaimFaster)sa.appendChild(capBtn('LEARN FASTER RUN ▶','b2-primary',function(){
      if(root.XtrixCapabilities&&root.XtrixCapabilities.claimFaster()){
        capSfx('success');render();}}));
    if(s2.canClaimFlow)sa.appendChild(capBtn('LEARN XTRIX ARTS ▶','b2-primary',function(){
      if(root.XtrixCapabilities&&root.XtrixCapabilities.claimFlow()){
        capSfx('success');capMarkDone();
        if(session&&session.pgFlow){pgSetLesson('pending');
          setVisit({choice:null,from:4});
          hub('Xtrix Arts is yours. One lesson — Files, Terminal or Code — then we jack straight to the roof.');}
        else render();}}));
    sa.appendChild(capBtn('↺ REPLAY DEMONSTRATION','b2-hintbtn',function(){
      session.capReplay=true;session.capIntro=null;
      session.capIdx=0;session.capPhase='teach';render();}));
    if(s2.boards&&s2.boards[4])
      sa.appendChild(capBtn('↺ REPLAY XTRIX ARTS DEMO','b2-hintbtn',function(){
        session.pgFlow=false;session.capIntro=null;
        session.capIdx=0;session.capPhase='artsDemo';render();}));
    sa.appendChild(capBtn('BACK TO THE CHAIR','b2-primary',function(){hub();}));
    sc2.appendChild(sa);main.appendChild(sc2);
  }
  function showPause(){
    if(paused||!session)return;paused=true;
    var m=el('div','b2-pause');var c=el('div','b2-pausebox');
    c.appendChild(el('b','','❚❚ PAUSED'));
    var padB=el('button','b2-primary','🎮 CONTROLLER');
    padB.setAttribute('data-padmap','');c.appendChild(padB);
    [['▶ RESUME',function(){paused=false;m.remove();}],
     ['RESTART PROGRAM',function(){start(session.id);}],
     ['BACK TO CHAIR',hub],['EXIT',close]].forEach(function(x){
       var b=el('button','b2-primary',x[0]);b.addEventListener('click',x[1]);c.appendChild(b);
     });
    m.appendChild(c);box.appendChild(m);
  }
  function showBox(){
    progress=load();ensure();
    root.XTRIX_BOARD=2; /* Bruno v35 per-board Freed guard reads this */
    box.classList.remove('hidden');doc.body.style.overflow='hidden';
    try{var de=doc.documentElement,rf=de.requestFullscreen||de.webkitRequestFullscreen;
      if(rf&&!doc.fullscreenElement){var p=rf.call(de);if(p&&p.catch)p.catch(function(){});}}catch(e){}
    try{if(root.screen&&screen.orientation&&screen.orientation.lock){
      var q=screen.orientation.lock('landscape');if(q&&q.catch)q.catch(function(){});}}catch(e){}
  }
  function open(message,trusted){
    /* Act gate: Board 2 only after Board 1 is complete (or Freed).
       trusted: arriving straight from a board clear (returnToChair)
       is itself proof - never silently refuse that tap even if the
       save record is missing (D.L. Dec 18: OUT CLEAN guest clear,
       ACT 2 button did nothing). */
    var dev=devTest();
    var done=dev&&dev.boardDone(1)!=null?dev.boardDone(1):
      !!((root.JackSave&&JackSave.boardDone&&JackSave.boardDone(1))||
      (root.XtrixFreed&&XtrixFreed.isFreed&&XtrixFreed.isFreed())||
      (root.JackSave&&JackSave.best&&JackSave.best(4)));
    if(!done&&!trusted)return;
    /* Re-entry guard (the double Operator popup, Dec 15 2026): an
       illusion already running, or its Operator card already up,
       is the only one - a second open must not start another loop
       over it. js/board2-illusion.js refuses a second play() too. */
    if(illusion)return;
    showBox();
    /* The illusion (D.L., Dec 15 2026): first entry only, whichever
       path gets here - direct, Board 1 clear, or Board 3 return all
       come through open(). Once per save; the flag is set only when
       the Operator finishes, so quitting mid-scene keeps it. */
    var ill=root.XtrixBoard2Illusion;
    if(ill&&ill.play&&!ill.seen()){
      session=null;paused=false;
      /* Test mode never writes the real seen flag, even here. */
      illusion=ill.play(box,{runner:runnerId(),preserveFlag:!!devTest(),
        onDone:function(){illusion=null;hub(message);},
        onExit:function(){illusion=null;close();}});
      loadArt();
      return;
    }
    hub(message);loadArt().then(function(){
      if(box&&!box.classList.contains('hidden')&&!illusion){session?render():hub(message);}});
  }
  /* ---------- admin developer jumps (js/devtools.js) ----------
     Server-verified admin only: canUse() decides, activate() turns
     session test mode on, so everything reached from here writes
     test memory, never the real save, cloud or Freed. Gates are
     bypassed for the jump only; normal play is untouched. */
  function devOn(){
    var d=root.XtrixDevTest;
    return (d&&d.canUse()&&d.activate())?d:null;
  }
  function devStopIllusion(){
    if(illusion&&illusion.stop)illusion.stop();illusion=null;
  }
  function devOpen(target,message){
    if(target!=='hub'&&!level(target))return false;
    if(!devOn())return false;
    devStopIllusion(); /* no Act gate, no illusion on a jump */
    showBox();
    if(target==='hub')hub(message);else start(target);
    loadArt().then(function(){
      if(box&&!box.classList.contains('hidden')&&!illusion){session?render():hub(message);}});
    return true;
  }
  function devIllusion(){
    if(!devOn())return false;
    var ill=root.XtrixBoard2Illusion;
    if(!ill||!ill.play)return false;
    devStopIllusion();showBox();
    session=null;paused=false;
    /* On demand, seen or not. preserveFlag: a replay leaves the
       real seen flag exactly as it was (js/board2-illusion.js). */
    illusion=ill.play(box,{runner:runnerId(),preserveFlag:true,
      onDone:function(){illusion=null;hub();},
      onExit:function(){illusion=null;close();}});
    loadArt();
    return !!illusion;
  }
  function devCapability(phase,pick){
    if(['teach','choice','claim','try','unlock'].indexOf(phase)<0)return false;
    if(pick!=null&&!CAP_CHOICE[pick])return false;
    var d=devOn();if(!d)return false;
    if(phase!=='teach'&&phase!=='choice'&&!pick)pick='throwPlus';
    var other=pick==='throwPlus'?'pointBlank':'throwPlus';
    var note=function(n){d.noteBoardDone(n,
      (root.JackSave&&JackSave.data&&JackSave.data().boards)||{});};
    /* Seed the SESSION state the state being checked needs, so the
       room, its confirm and the capability check all agree. Real
       capabilities, boards and Chair progress are never written. */
    if(phase==='choice'){d.setCaps('none');note(1);}
    else if(phase==='claim'){d.setCaps(other);note(1);note(3);}
    else if(phase==='try'||phase==='unlock'){d.setCaps(pick);note(1);}
    if(!devOpen('build')||!session)return false;
    capClearTimers();
    session.capDev=true;session.capIntro=null;session.capThrow=null;
    if(phase==='teach'){session.capPhase='teach';session.capIdx=0;}
    else if(phase==='choice'){
      session.capReward='board1';session.capPick=null;session.capPhase='choice';}
    else if(phase==='claim'){
      session.capReward='board3';session.capPick=pick;session.capPhase='claim';}
    else{
      session.capReward='board1';session.capPick=pick;session.capPhase=phase;
      if(phase==='unlock')
        session.capThrow={dir:1,phase:capFinalPhase()}; /* the finished throw */
    }
    render();
    return true;
  }
  function close(){
    if(root.XtrixOpVoice)root.XtrixOpVoice.stop(); /* v278: ship voice never carries into a board */
    if(illusion&&illusion.stop)illusion.stop();illusion=null;
    capClearTimers();session=null;paused=false;root.XTRIX_BOARD=1;
    if(box){box.classList.add('hidden');box.innerHTML='';}
    doc.body.style.overflow='';doc.documentElement.style.overflow='';doc.body.style.touchAction='';
    try{if(doc.fullscreenElement&&doc.exitFullscreen)doc.exitFullscreen();}catch(e){}
  }
  api.open=open;api.close=close;api.hub=hub;api.start=start;
  api.devOpen=devOpen;api.devIllusion=devIllusion;api.devCapability=devCapability;
  /* PG story hands straight here (no Chair button): Board 2 opens
     on the Xtrix Arts demonstration phase. */
  api.artsDemonstration=function(){
    setVisit({choice:null,from:4});
    showBox();
    session={id:'build',idx:0,log:[],choices:{},mistakes:0,seq:[],
      feedback:null,capIntro:null,capThrow:null,capTimers:[],
      capIdx:0,capPhase:'artsDemo',capPick:null,capReward:null,live:null,pgFlow:true};
    paused=false;session.voiceId=Date.now()+'-arts';
    render();loadArt().then(function(){
      if(box&&!box.classList.contains('hidden')&&session&&
        session.capPhase==='artsDemo')render();});
  };
  api.returnToChair=function(fromBoard){
    setVisit({choice:null,from:fromBoard||null});
    var msg='Welcome back. One thing to learn this visit — choose carefully, there is no re-choosing.';
    if(devTest())devOpen('hub',msg); /* test return: no gate, no illusion */
    else open(msg,true);
  };
  api._state=function(){return {session:session,progress:progress,paused:paused};};
  function wire(){
    var b=doc.getElementById('board2Btn');
    if(b&&!b.__b2){b.__b2=true;b.addEventListener('click',function(){if(root.XtrixJackInTransition)root.XtrixJackInTransition(function(){open();});else open();});}
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',wire);else wire();
  doc.addEventListener('keydown',function(e){
    if(!box||box.classList.contains('hidden'))return;
    if(illusion)return; /* the illusion owns its keys: Esc is Board 1 pause there */
    if(e.key==='Escape'){if(session)hub();else close();}
  });
})(typeof window!=='undefined'?window:globalThis);
