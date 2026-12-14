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
  var ART={shipM:'ship-male',shipF:'ship-female',files:'files',terminal:'terminal',code:'code',build:'build'};
  function S(o){return o;}
  var LEVELS=[
   {id:'files',no:1,name:'FILES',art:'files',accent:'#59b7ff',
    intro:'You made it out. Now learn where everything lives.',
    done:'Archive clean. You can find your way around a computer.',
    steps:[
     S({teach:'A computer is organized into folders. Text documents usually live in documents.',
        q:'The manifest is a text file. Which folder door do you open?',
        options:['pictures','ship','documents','home'],answer:'documents',
        hint:'Think about what kind of file a manifest is.',
        out:'home / documents — manifest.txt is here.'}),
     S({teach:'The part after the dot is the extension. It tells you the file type.',
        q:'In manifest.txt, what does .txt tell you?',
        options:['It is a picture','It is plain text','It is a program','It is a folder'],answer:'It is plain text',
        hint:'TXT is short for text. Pictures are often .jpg or .png.',
        out:'manifest.txt — plain text file.'}),
     S({teach:'Good names are clear, lowercase, and keep the right extension.',
        q:'Rename the copy so future-you can find it.',
        options:['FINAL final2','manifest.txt.jpg','manifest-copy.txt','.txt'],answer:'manifest-copy.txt',
        hint:'Keep .txt at the end, and say what the file is.',
        out:'Renamed: manifest-copy.txt'}),
     S({teach:'A path is the full address of a file, folder by folder.',
        q:'Which path points to the copy in documents?',
        options:['documents/home/manifest-copy.txt','home/documents/manifest-copy.txt','home/pictures/manifest-copy.txt','manifest-copy.txt/home/documents'],
        answer:'home/documents/manifest-copy.txt',
        hint:'Start at home, then documents, then the file.',
        out:'Path locked: home/documents/manifest-copy.txt'}),
     S({teach:'A backup is a second copy in another place. Moving is not backing up.',
        q:'How do you protect the manifest?',
        options:['Delete the original','Move it and keep one copy','Rename it again','Copy it to ship/backups'],
        answer:'Copy it to ship/backups',
        hint:'Two copies, two places.',
        out:'Backup saved: ship/backups/manifest-copy.txt'})
    ]},
   {id:'terminal',no:2,name:'TERMINAL',art:'terminal',accent:'#46ff7a',
    intro:'No doors to tap in here. The computer does what you say.',
    done:'You spoke to the machine directly, and it listened.',
    steps:[
     S({teach:'pwd prints the folder you are standing in.',
        q:'First gate: where are you?',options:['ls','pwd','cat log.txt','mkdir ship'],answer:'pwd',
        hint:'Print Working Directory.',out:'$ pwd\n/home/runner'}),
     S({teach:'ls lists what is in the current folder.',
        q:'See what is around you.',options:['cd ..','cat documents','ls','pwd'],answer:'ls',
        hint:'LS = list.',out:'$ ls\ndocuments  pictures  ship'}),
     S({teach:'cd changes folder. cd ship walks into the ship folder.',
        q:'Go into the ship folder.',options:['ls ship','cat ship','mkdir ship','cd ship'],answer:'cd ship',
        hint:'Change Directory.',out:'$ cd ship\n/home/runner/ship'}),
     S({teach:'cat prints a text file on screen.',
        q:'Read the ship log.',options:['cat log.txt','ls log.txt','cd log.txt','pwd log.txt'],answer:'cat log.txt',
        hint:'You want the contents, not the folder.',out:'$ cat log.txt\nSIGNAL QUIET. CHAIR READY.'}),
     S({teach:'mkdir makes a new folder.',
        q:'Make a backups folder here.',options:['cd backups','mkdir backups','cat backups','ls backups'],answer:'mkdir backups',
        hint:'MaKe DIRectory.',out:'$ mkdir backups\nbackups/ created'}),
     S({teach:'Last gate. Two commands, in order. You are in /home/runner/ship.',
        q:'Go up one folder, then read documents/manifest-copy.txt.',
        sequence:['cd ..','cat documents/manifest-copy.txt'],
        options:['cat documents/manifest-copy.txt','ls','cd ..','mkdir documents','cat log.txt'],
        hint:'cd .. goes up one folder. Then cat can reach documents/.',
        out:'$ cd ..\n$ cat documents/manifest-copy.txt\nMANIFEST FOUND. GATE OPEN.'})
    ]},
   {id:'code',no:3,name:'CODE',art:'code',accent:'#37e0ff',
    intro:'Empty room. No exit — until you write one.',
    done:'You changed the world with words.',
    steps:[
     S({teach:'HTML uses tags. <h1> is a big heading, and </h1> closes it.',
        q:'Put a sign on the wall.',
        options:['<h1>SIGNAL','h1 SIGNAL /h1','<h1>SIGNAL</h1>','</h1>SIGNAL<h1>'],answer:'<h1>SIGNAL</h1>',
        hint:'Open the tag, write the text, close the tag.',out:'<h1>SIGNAL</h1>'}),
     S({teach:'A <div> is a box. A class names the box so CSS can style it.',
        q:'Create the door box.',
        options:['<door class="div"></door>','<div class="door"></div>','div.door','<div door>'],answer:'<div class="door"></div>',
        hint:'Box first, class name inside the opening tag.',out:'<div class="door"></div>'}),
     S({teach:'Buttons are real HTML too.',
        q:'Add the button that opens it.',
        options:['<button>OPEN</buton>','[button OPEN]','<button>OPEN</button>','<open>button</open>'],answer:'<button>OPEN</button>',
        hint:'Check the closing tag spelling.',out:'<button>OPEN</button>'}),
     S({teach:'CSS styles the class. .door means the box named door.',
        q:'Which CSS gives the door a border?',
        options:['door { border: 3px solid; }','.door { border: 3px solid; }','#door border 3px','<style door=border>'],
        answer:'.door { border: 3px solid; }',
        hint:'Classes start with a dot in CSS.',out:'.door { border: 3px solid; }'}),
     S({key:'color',any:true,teach:'Colors can be hex codes. Pick yours.',
        q:'Choose the door color.',
        options:['#46ff7a','#37e0ff','#ffb340','#ff5c8a'],
        hint:'No wrong answer. This room is yours.',out:'color set.'}),
     S({teach:'CSS size needs a number and a unit, like px.',
        q:'Make the door wide enough to walk through.',
        options:['width: 160;','width = 160px','width: 160px;','160px: width;'],answer:'width: 160px;',
        hint:'Property, colon, value, semicolon.',out:'.door { width: 160px; }'}),
     S({action:true,teach:'HTML built it. CSS styled it.',
        q:'Use what you made.',options:['PRESS OPEN'],answer:'PRESS OPEN',
        hint:'The button is yours.',out:'Door open.'})
    ]},
   {id:'build',no:4,name:'CAPABILITY',art:'build',accent:'#ffb340',
    intro:'The Chair teaches what the Runner can do. Hide, code vision, throw — and the trap it earns.',
    done:'Capability learned. THROW from level 1; the trap after you pass it.',
    steps:[
     S({teach:'Capability 1 — HIDE. A door is power: reach it and he must walk past.',
        q:'The Agent is closing. A door is beside you. You…',
        options:['Stand still','Hide behind the door','Run at him','Search a desk'],answer:'Hide behind the door',
        hint:'Hide is power.',out:'He bypasses the door.'}),
     S({teach:'Capability 2 — CODE VISION. See the code under the world: spots, terminals, suggestions.',
        q:'Code vision shows you…',
        options:['Only walls','Data nodes and the code','The future','Nothing'],answer:'Data nodes and the code',
        hint:'The suggestions are the code.',out:'Nodes lit.'}),
     S({teach:'Capability 3 — THROW. Yours from level 1: a basic noise decoy, 2 a floor, thrown the way you face.',
        q:'When can you throw?',
        options:['Level 1 — from the start','Only in the Lobby','Never','Only Freed'],
        answer:'Level 1 — from the start',
        hint:'The puck is yours on the first floor.',out:'THROW — level 1.'}),
     S({teach:'Throw a noise puck. He goes to the sound, not to you.',
        q:'You throw the puck left. The Agent…',
        options:['Chases you','Investigates the noise','Freezes forever','Leaves the floor'],answer:'Investigates the noise',
        hint:'Noise is a direction.',out:'He turns to the sound.'}),
     S({teach:'Learned here in the Chair, THROW gains the trap: if he touches the puck, it puts him behind the nearest door for 3 seconds.',
        q:'Agent contacts the decoy. He is…',
        options:['Caught forever','Behind the nearest door, 3s','Faster','Invisible'],answer:'Behind the nearest door, 3s',
        hint:'Three seconds is a head start.',out:'TRAPPED — 3s. Run.'}),
     S({teach:'POINT-BLANK. Close in, a basic decoy fools nobody — he is staring at you. Learned here, THROW+ traps at any distance.',
        q:'He is on you, point-blank. With POINT-BLANK learned, THROW+…',
        options:['Does nothing','Traps him anyway','Makes you faster','Hides you'],answer:'Traps him anyway',
        hint:'That is the capability.',out:'POINT-BLANK learned. Any distance.'}),
     S({action:true,teach:'Capability learned. Use the 3 seconds well.',
        q:'Throw the puck.',options:['THROW'],answer:'THROW',
        hint:'Your capability now.',out:'Puck away. He is behind the door.'})
    ]}
  ];
  /* CAPABILITY black room (D.L., 2026-12-13: black, not white, so
     the AR colours and graphics show up). Every number here is
     read from the live Board 1 code, not invented for the lesson:
     hide bypass >=4s / Trace -35 / exit grace 2.8s (game.js
     HIDE_BYPASS_MIN, startBypass, HIDE_EXIT_GRACE); CODE about 4s on
     a full charge, Trace +1.5/s, the item is never marked; THROW
     THROW is basic noise from level 1, 2 decoys a floor, thrown the
     way you face; passing level 1 (level 2 in the save) upgrades it
     so contact traps him behind the nearest door for the full 3s. The
     holograms demonstrate those intended rules; Board 1 gameplay
     itself is the same code the numbers came from. */
  var CAP_INTRO=[
    'Black room. Just you.',
    'Nothing in here can touch you. Watch the holograms.',
    'Hide. Code vision. Throw. I will load them one at a time.'
  ];
  var CAP_SCENES=[
   {id:'hide',no:'CAPABILITY 01',name:'HIDE',status:'AGENT CLOSING',after:'HE WALKED PAST',
    specs:['A DOOR IS POWER','BYPASS 4s+ · TRACE −35','EXIT GRACE 2.8s']},
   {id:'code',no:'CAPABILITY 02',name:'CODE VISION',status:'THE WORLD, UNDERNEATH',after:'NODES LIT',
    specs:['ABOUT 4s, FULL CHARGE','TRACE +1.5/s','THE ITEM IS NEVER MARKED']},
   {id:'throw',no:'CAPABILITY 03',name:'THROW',status:'BASIC — NOISE',after:'YOURS FROM LEVEL 1',
    specs:['LEVEL 1 — FROM THE START','2 DECOYS A FLOOR','THROWS THE WAY YOU FACE']},
   {id:'noise',no:'CAPABILITY 03',name:'THROW',status:'NOISE IS A DIRECTION',after:'HE TURNS TO THE SOUND',
    specs:['BASIC: THE PUCK MAKES THE NOISE','HE GOES TO IT, NOT TO YOU']},
   {id:'trap',no:'CAPABILITY 03+',name:'THROW+',status:'LEARNED HERE — THE TRAP',after:'TRAPPED — 3s',
    specs:['UPGRADED: CONTACT → NEAREST DOOR','FULL 3 SECONDS BEHIND IT','HE CANNOT TOUCH YOU IN THERE']},
   {id:'pointblank',no:'CAPABILITY 04',name:'POINT-BLANK',status:'HE IS ON YOU',after:'TRAPPED ANYWAY',
    specs:['BASIC DECOY NEEDS 150px','THROW+ + POINT-BLANK: ANY DISTANCE']},
   {id:'live',no:'CAPABILITY 03',name:'THROW',status:'YOUR TURN',after:'TRAPPED — 3s. RUN.',
    specs:['TAP A SIDE OF THE DARK','THROWS THE WAY YOU FACE']}
  ];
  /* FASTER RUN (D.L., Dec 14 2026): a player skill to run faster,
     added as a capability but LOCKED until further notice. It is
     display only - no step, no lesson, no completion, no save field,
     and nothing in the shared engine reads it, so player speed is
     unchanged for everyone, Freed/developer included. */
  var CAP_LOCKED=[{id:'faster-run',no:'CAPABILITY 05',name:'FASTER RUN',
    status:'LOCKED UNTIL FURTHER NOTICE',locked:true}];
  function level(id){for(var i=0;i<LEVELS.length;i++)if(LEVELS[i].id===id)return LEVELS[i];return null;}
  function sanitizeText(v,max){
    return String(v==null?'':v).replace(/[<>&"'`]/g,'').replace(/\s+/g,' ').trim().slice(0,max||80);
  }
  function fresh(){return {v:1,done:[],signal:null,cleared:false};}
  function clean(d){
    var p=fresh();if(!d||typeof d!=='object')return p;
    if(Array.isArray(d.done))p.done=d.done.filter(function(id){return !!level(id);});
    p.done=p.done.filter(function(id,i){return p.done.indexOf(id)===i;});
    if(d.signal&&typeof d.signal==='object'){
      p.signal={name:sanitizeText(d.signal.name,32)||'RUNNER',
        line:sanitizeText(d.signal.line,80),button:sanitizeText(d.signal.button,20)||'JACK IN',
        color:/^#[0-9a-f]{6}$/i.test(d.signal.color||'')?d.signal.color:'#46ff7a',localOnly:true};
    }
    p.cleared=LEVELS.every(function(L){return p.done.indexOf(L.id)>=0;});
    return p;
  }
  function load(storage){
    try{var s=storage||root.localStorage;return clean(JSON.parse(s.getItem(KEY)||'null'));}
    catch(e){return fresh();}
  }
  function save(p,storage){
    p=clean(p);
    try{(storage||root.localStorage).setItem(KEY,JSON.stringify(p));}catch(e){}
    return p;
  }
  function validate(id,idx,value){
    var L=level(id),st=L&&L.steps[idx];if(!st)return {ok:false,hint:'Program not found.'};
    var ok;
    if(st.sequence)ok=Array.isArray(value)&&value.length===st.sequence.length&&
      st.sequence.every(function(v,i){return value[i]===v;});
    else if(st.any)ok=st.options.indexOf(value)>=0;
    else ok=value===st.answer;
    return {ok:ok,hint:st.hint,out:ok?st.out:'',step:st};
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
    CAP_INTRO:CAP_INTRO,CAP_SCENES:CAP_SCENES,CAP_LOCKED:CAP_LOCKED};
  root.XtrixBoard2=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(!root.document)return;

  /* ---------- DOM game ---------- */
  var doc=root.document,box=null,progress=load(),session=null,paused=false;
  /* Chair hub rule (D.L. 2026-12-13): return here after every
     playable board; ONE thing to learn per visit; once chosen,
     no re-choosing until the next board brings you back. */
  var VISIT_KEY='xtrix-chair-visit';
  function visit(){try{return JSON.parse(localStorage.getItem(VISIT_KEY)||'{}');}catch(e){return {};}}
  function setVisit(v){try{localStorage.setItem(VISIT_KEY,JSON.stringify(v));}catch(e){}}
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
    box.setAttribute('aria-label','Board 2 — The Chair');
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
      var sc=doc.createElement('script');sc.src='js/board2-art.js?v=36';
      sc.onload=function(){resolve(true);};sc.onerror=function(){resolve(false);};
      doc.head.appendChild(sc);
    });return artPromise;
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
  function hub(message){
    capClearTimers();session=null;paused=false;progress=load();ensure();box.innerHTML='';
    box.className='b2 b2-ship';
    box.appendChild(bg(runnerId()==='runnerF'?ART.shipF:ART.shipM));
    box.appendChild(el('div','b2-shade'));
    box.appendChild(topBar('BOARD 2 — THE CHAIR','THE SHIP · BROADCAST DECK'));
    var mid=el('div','b2-hub-mid');
    mid.appendChild(lightRow());
    var op=el('div','b2-operator');
    op.appendChild(el('span','','☎ OPERATOR'));
    op.appendChild(el('p','',message||(progress.cleared?
      'All four lights on. Now you know what you are looking at in there.':
      'You made it out. Sit back. I will load the skills one at a time.')));
    mid.appendChild(op);box.appendChild(mid);
    var grid=el('div','b2-programs');
    var next=LEVELS.filter(function(L){return progress.done.indexOf(L.id)<0;})[0];
    var v=visit();
    LEVELS.forEach(function(L){
      var done=progress.done.indexOf(L.id)>=0;
      var locked=L.id!=='build'&&v.choice&&v.choice!==L.id;
      var b=el('button','b2-program'+(done?' done':'')+(next&&next.id===L.id?' next':''));
      b.style.setProperty('--a',L.accent);
      if(locked){b.disabled=true;b.style.opacity='.35';}
      b.innerHTML='<small>PROGRAM 0'+L.no+(done?' · DONE ✓':locked?' · LOCKED THIS VISIT':L.id==='build'?' · ALWAYS OPEN':v.choice===L.id?' · YOUR CHOICE':next&&next.id===L.id?' · NEXT':'')+'</small><b>'+esc(L.name)+'</b><span>'+esc(locked?'One lesson per return. Finish a board, come back, choose again.':L.intro)+'</span>';
      b.addEventListener('click',function(){start(L.id);});
      grid.appendChild(b);
    });
    box.appendChild(grid);
    /* Returning to a chosen lesson: ask for fresh mission wording
       now, in the background. The Chair never waits on it. */
    if(v.choice&&root.XtrixBoard2Live)XtrixBoard2Live.prefetch(v.choice);
  }
  function start(id){
    var L=level(id);if(!L)return;
    var v=visit();
    if(id!=='build'){
      if(v.choice&&v.choice!==id){hub('One lesson per return. You chose '+v.choice.toUpperCase()+'.');return;}
      if(!v.choice){v.choice=id;setVisit(v);}
    }
    capClearTimers();
    session={id:id,idx:0,log:[],choices:{},mistakes:0,seq:[],feedback:null,
      capIntro:id==='build'?0:null,capThrow:null,capTimers:[],
      /* Groq wording only, Files/Terminal/Code; Capability scripted.
         Started now, never waited on: steps shown before a reply
         lands use scripted mission wording. */
      live:root.XtrixBoard2Live?XtrixBoard2Live.begin(id):null};
    paused=false;render();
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
      session.hint='OPERATOR: '+r.hint+' No game over. Try again.';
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
    if(L.id==='build'){try{localStorage.setItem('xtrix-cap-pointblank','1');}catch(e){}}
    if(progress.cleared&&root.JackSave&&JackSave.completeBoard)JackSave.completeBoard(2);
    var msg=L.done+(progress.cleared?' All four lights on. Board 3 returns to the previous style.':'');
    hub(msg);
  }
  function lessonCard(L,st,onOption,extraCls){
    var card=el('div','b2-card'+(extraCls?' '+extraCls:''));card.style.setProperty('--a',L.accent);
    if(session.feedback){card.classList.add('b2-feedback');
      card.appendChild(el('span','b2-kicker','✓ IT WORKED'));
      card.appendChild(el('pre','b2-out',session.feedback));
      var cont=el('button','b2-primary',session.idx+1>=L.steps.length?'BACK TO THE CHAIR':'CONTINUE ▶');
      cont.addEventListener('click',nextStep);card.appendChild(cont);
    }else{
      card.appendChild(el('span','b2-kicker','☎ OPERATOR'));
      card.appendChild(el('p','b2-teach',st.teach));
      card.appendChild(el('h2','',root.XtrixBoard2Live&&session.live?
        XtrixBoard2Live.question(session.live,session.idx,st.q):st.q));
      if(st.sequence){
        card.appendChild(el('div','b2-seq',session.seq.length?session.seq.join('  →  '):'Tap two commands in order'));
      }
      var opts=el('div','b2-options');
      (root.XtrixBoard2Live&&session.live?
        XtrixBoard2Live.options(session.live,session.idx,st):st.options).forEach(function(o){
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
      var hint=el('button','b2-hintbtn','? HINT');
      hint.addEventListener('click',function(){session.hint='OPERATOR: '+st.hint;render();});
      row.appendChild(hint);
      if(st.sequence&&session.seq.length){
        var clear=el('button','b2-hintbtn','CLEAR');
        clear.addEventListener('click',function(){session.seq=[];render();});row.appendChild(clear);
      }
      card.appendChild(row);
      if(session.hint)card.appendChild(el('p','b2-hint',session.hint));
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
     out each real capability around them. Same six steps, same
     validate(), same save. */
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
  function capSrc(kind,pose){
    var d=null;
    if(kind==='runner'){
      var id=runnerId();
      d=root.XtrixRunnerSprites&&root.XtrixRunnerSprites[id]&&root.XtrixRunnerSprites[id][pose||'idle'];
      if(d&&d.src)return d.src;
      return (root.XtrixRunnerArt&&root.XtrixRunnerArt[id])||null; /* portrait fallback */
    }
    if(kind==='agent')d=root.XtrixAgentSprites&&root.XtrixAgentSprites[pose||'idle'];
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
  function capScene(sc,after){
    var th=session.capThrow;
    var d=el('div','cap-scene cap-'+(sc?sc.id:'intro')+(after?' is-after':'')+
      (th?' cap-throw-'+th.phase+(th.dir<0?' cap-left':' cap-right'):''));
    if(th)d.style.setProperty('--land',th.dir<0?'21%':'79%');
    d.appendChild(el('div','cap-horizon'));
    d.appendChild(el('div','cap-ring'));
    d.appendChild(el('div','cap-scan'));
    CAP_LOCKED.forEach(function(lk){
      var chip=el('div','cap-locked');
      chip.appendChild(el('small','',lk.no));
      chip.appendChild(el('b','','🔒 '+lk.name));
      chip.appendChild(el('i','',lk.status));
      chip.setAttribute('aria-label',lk.name+'. '+lk.status+'.');
      d.appendChild(chip);
    });
    if(sc){
      d.appendChild(capPanel(sc,after));
      var tag=el('div','cap-tag',runnerName()+' · BLACK ROOM');d.appendChild(tag);
      if(sc.id==='code')d.appendChild(capNodes());
      if(sc.id==='noise'||sc.id==='trap')d.appendChild(capArc());
      if(sc.id==='live'&&th)d.appendChild(capArc(th.dir<0?'':'cap-arc-flip'));
      if(sc.id==='hide'||sc.id==='trap'||(sc.id==='live'&&th&&th.phase==='trapped'))
        d.appendChild(capImg('cap-door',capSrc('hideDoorOffice')));
      if(sc.id!=='throw')
        d.appendChild(capImg('cap-agent',capSrc('agent',
          sc.id==='hide'&&!after?'chase':sc.id==='code'?'idle':'walk')));
      if(sc.id==='throw'){
        d.appendChild(el('div','cap-gate cap-gate-1','LEVEL 1 · BASIC'));
        d.appendChild(el('div','cap-gate cap-gate-2','PASS IT · TRAP'));
      }
      if(sc.id==='throw'||sc.id==='noise'||sc.id==='trap'||sc.id==='live'){
        d.appendChild(el('div','cap-noise-rings'));
        d.appendChild(capImg('cap-puck',capSrc('decoy')));
      }
      if(sc.id==='trap'||(sc.id==='live'&&th&&th.phase==='trapped'))
        d.appendChild(el('div','cap-count','3s'));
      if(sc.id==='live'&&!th&&!after)
        d.appendChild(el('div','cap-tap','TAP THE DARK TO THROW'));
    }
    /* The player stays in the middle of the dark in every scene. */
    d.appendChild(el('div','cap-shadow'));
    var pose=sc&&sc.id==='hide'&&after?'crouch':'idle';
    var runner=capImg('cap-runner',capSrc('runner',pose));
    if(th&&th.dir<0)runner.classList.add('cap-face-left');
    d.appendChild(runner);
    /* Faint floor reflection under the horizon (black room only):
       same selected Runner, mirrored, clipped by the scene. */
    var reflection=capImg('cap-reflection',capSrc('runner',pose));
    reflection.setAttribute('aria-hidden','true');
    if(th&&th.dir<0)reflection.classList.add('cap-face-left');
    d.appendChild(reflection);
    return d;
  }
  function capFinishThrow(){
    capClearTimers();
    if(session.capThrow)session.capThrow.phase='trapped';
    if(!session.feedback)answer('THROW');
  }
  function capThrow(dir){
    if(session.capThrow||session.feedback)return;
    session.capThrow={dir:dir<0?-1:1,phase:'flight'};
    if(capReduced()){capFinishThrow();return;} /* reduced motion: straight to the result */
    render();
    capLater(700,function(){session.capThrow.phase='noise';render();
      capLater(1100,function(){session.capThrow.phase='trapped';render();
        capLater(900,capFinishThrow);});});
  }
  function renderCapability(){
    var L=level(session.id);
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
      var line=el('div','cap-line');
      line.appendChild(el('span','','☎ OPERATOR'));
      line.appendChild(el('p','',CAP_INTRO[session.capIntro]));
      line.appendChild(el('small','','TAP THE DARK TO CONTINUE'));
      var skip=el('button','cap-skip','SKIP');
      skip.addEventListener('click',function(){session.capIntro=null;render();});
      line.appendChild(skip);box.appendChild(line);
      return;
    }
    var st=L.steps[session.idx],sc=CAP_SCENES[session.idx];
    box.appendChild(topBar('04 · CAPABILITY',
      'THE BLACK ROOM · STEP '+(session.idx+1)+' / '+L.steps.length));
    var main=el('div','cap-main');
    var scene=capScene(sc,!!session.feedback);
    if(sc.id==='live'&&!session.capThrow&&!session.feedback){
      scene.classList.add('cap-tappable');
      scene.setAttribute('role','button');
      scene.setAttribute('aria-label','Tap a side of the black room to throw the decoy that way.');
      scene.addEventListener('click',function(e){
        var r=scene.getBoundingClientRect();
        /* Board 1 throws the way you face, a fixed distance — the tap
           chooses the facing, it does not aim a free landing spot. */
        capThrow((e.clientX-r.left)<r.width/2?-1:1);
      });
    }
    main.appendChild(scene);
    if(session.capThrow&&!session.feedback){
      var demo=el('div','b2-card cap-card');demo.style.setProperty('--a',L.accent);
      demo.appendChild(el('span','b2-kicker','☎ OPERATOR'));
      demo.appendChild(el('p','b2-teach',
        session.capThrow.phase==='flight'?'Puck away.':
        session.capThrow.phase==='noise'?'He goes to the sound, not to you.':
        'Behind the nearest door. Three seconds.'));
      var sd=el('button','b2-hintbtn cap-skipdemo','SKIP DEMO');
      sd.addEventListener('click',capFinishThrow);demo.appendChild(sd);
      main.appendChild(demo);
    }else{
      main.appendChild(lessonCard(L,st,sc.id==='live'?function(){capThrow(1);}:null,'cap-card cap-card-'+sc.id));
    }
    box.appendChild(main);
  }
  function showPause(){
    if(paused||!session)return;paused=true;
    var m=el('div','b2-pause');var c=el('div','b2-pausebox');
    c.appendChild(el('b','','❚❚ PAUSED'));
    [['▶ RESUME',function(){paused=false;m.remove();}],
     ['RESTART PROGRAM',function(){start(session.id);}],
     ['BACK TO CHAIR',hub],['EXIT',close]].forEach(function(x){
       var b=el('button','b2-primary',x[0]);b.addEventListener('click',x[1]);c.appendChild(b);
     });
    m.appendChild(c);box.appendChild(m);
  }
  function open(){
    /* Act gate: Board 2 only after Board 1 is complete (or Freed). */
    var done=!!((root.JackSave&&JackSave.boardDone&&JackSave.boardDone(1))||
      (root.XtrixFreed&&XtrixFreed.isFreed&&XtrixFreed.isFreed())||
      (root.JackSave&&JackSave.best&&JackSave.best(4)));
    if(!done)return;
    progress=load();ensure();
    root.XTRIX_BOARD=2; /* Bruno v35 per-board Freed guard reads this */
    box.classList.remove('hidden');doc.body.style.overflow='hidden';
    try{var de=doc.documentElement,rf=de.requestFullscreen||de.webkitRequestFullscreen;
      if(rf&&!doc.fullscreenElement){var p=rf.call(de);if(p&&p.catch)p.catch(function(){});}}catch(e){}
    try{if(root.screen&&screen.orientation&&screen.orientation.lock){
      var q=screen.orientation.lock('landscape');if(q&&q.catch)q.catch(function(){});}}catch(e){}
    hub();loadArt().then(function(){if(box&&!box.classList.contains('hidden')){session?render():hub();}});
  }
  function close(){
    capClearTimers();session=null;paused=false;root.XTRIX_BOARD=1;
    if(box){box.classList.add('hidden');box.innerHTML='';}
    doc.body.style.overflow='';
    try{if(doc.fullscreenElement&&doc.exitFullscreen)doc.exitFullscreen();}catch(e){}
  }
  api.open=open;api.close=close;api.hub=hub;api.start=start;
  api.returnToChair=function(fromBoard){
    setVisit({choice:null,from:fromBoard||null});
    open();
    hub('Welcome back. One thing to learn this visit — choose carefully, there is no re-choosing.');
  };
  api._state=function(){return {session:session,progress:progress,paused:paused};};
  function wire(){
    var b=doc.getElementById('board2Btn');
    if(b&&!b.__b2){b.__b2=true;b.addEventListener('click',open);}
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',wire);else wire();
  doc.addEventListener('keydown',function(e){
    if(!box||box.classList.contains('hidden'))return;
    if(e.key==='Escape'){if(session)hub();else close();}
  });
})(typeof window!=='undefined'?window:globalThis);
