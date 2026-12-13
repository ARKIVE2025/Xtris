/* XTRIX Board 2 — The Chair.
   Ship hub + four real-world computer skill programs. Separate module:
   Board 1 gameplay, Freed backend and Bruno's v35 fixes are untouched.
   Freed is per-board, so this board grants no Board 1 developer powers.
   Progress and the signal page are local only; nothing is published. */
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
   {id:'build',no:4,name:'BUILD',art:'build',accent:'#ffb340',
    intro:'Files, terminal, code. Put it together and make a real thing.',
    done:'A real page, built by you. Saved here, published nowhere.',
    steps:[
     S({teach:'Station 1 — Files. A web page usually starts with index.html.',
        q:'Which file is your signal page?',
        options:['signal/notes.txt','signal/index.html','pictures/index.jpg','ship/log.txt'],answer:'signal/index.html',
        hint:'Look for index and .html.',out:'Found: signal/index.html'}),
     S({teach:'Station 2 — Terminal. Read the file before you change it.',
        q:'Which command shows the page code?',
        options:['mkdir signal/index.html','cd signal/index.html','cat signal/index.html','pwd signal'],answer:'cat signal/index.html',
        hint:'cat prints a text file.',out:'$ cat signal/index.html\n<button>RUN</buton>'}),
     S({teach:'Station 3 — Code. One real bug is hiding in that line.',
        q:'Fix <button>RUN</buton>',
        options:['<button>RUN</button>','<buton>RUN</buton>','<button>RUN<button>','button RUN /button'],answer:'<button>RUN</button>',
        hint:'Compare the opening and closing tags letter by letter.',out:'Bug fixed: </button>'}),
     S({key:'line',any:true,teach:'Your page, your line.',
        q:'Choose the line under your name.',
        options:['I made it out.','Now I know the code.','Signal quiet. Still here.','The chair taught me.'],
        hint:'No wrong answer.',out:'Line saved.'}),
     S({key:'color',any:true,teach:'Style it with a hex color.',
        q:'Choose your signal color.',
        options:['#46ff7a','#37e0ff','#ffb340','#ff5c8a'],
        hint:'No wrong answer.',out:'Color saved.'}),
     S({key:'button',any:true,teach:'Last piece of HTML.',
        q:'Choose your button.',
        options:['JACK IN','RUN','SIGNAL','WAKE UP'],
        hint:'No wrong answer.',out:'Button saved.'}),
     S({action:true,teach:'Station 4 — Test. Builders test before they call it done.',
        q:'Test your page.',options:['TEST THE PAGE'],answer:'TEST THE PAGE',
        hint:'Press it and see.',out:'Page works. Button answers.'})
    ]}
  ];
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
    if(id==='build'&&choices){
      p.signal={name:sanitizeText(runnerName,32)||'RUNNER',line:sanitizeText(choices.line,80),
        button:sanitizeText(choices.button,20)||'JACK IN',
        color:/^#[0-9a-f]{6}$/i.test(choices.color||'')?choices.color:'#46ff7a',localOnly:true};
    }
    return clean(p);
  }
  function lights(p){p=clean(p);return LEVELS.map(function(L){return p.done.indexOf(L.id)>=0;});}
  function board2Powers(){return false;} /* learner board: no Freed powers here */

  var api={KEY:KEY,ART:ART,LEVELS:LEVELS,level:level,fresh:fresh,clean:clean,load:load,
    save:save,validate:validate,complete:complete,lights:lights,
    sanitizeText:sanitizeText,board2Powers:board2Powers};
  root.XtrixBoard2=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(!root.document)return;

  /* ---------- DOM game ---------- */
  var doc=root.document,box=null,progress=load(),session=null,paused=false;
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
    session=null;paused=false;progress=load();ensure();box.innerHTML='';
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
    LEVELS.forEach(function(L){
      var done=progress.done.indexOf(L.id)>=0;
      var b=el('button','b2-program'+(done?' done':'')+(next&&next.id===L.id?' next':''));
      b.style.setProperty('--a',L.accent);
      b.innerHTML='<small>PROGRAM 0'+L.no+(done?' · DONE ✓':next&&next.id===L.id?' · NEXT':'')+'</small><b>'+esc(L.name)+'</b><span>'+esc(L.intro)+'</span>';
      b.addEventListener('click',function(){start(L.id);});
      grid.appendChild(b);
    });
    box.appendChild(grid);
    if(progress.signal){
      var s=el('div','b2-saved-signal','Your signal page is saved on this device only.');
      box.appendChild(s);
    }
  }
  function start(id){
    var L=level(id);if(!L)return;
    session={id:id,idx:0,log:[],choices:{},mistakes:0,seq:[],feedback:null};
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
    }else{
      var page=el('div','b2-signal');
      var color=session.choices.color||'#ffb340';page.style.borderColor=color;
      page.appendChild(el('small','','SIGNAL PAGE · LOCAL ONLY'));
      page.appendChild(el('h3','',runnerName()));
      page.appendChild(el('p','',session.choices.line||(session.idx<3?'broken page…':'your line here')));
      var b=el('span','b2-signalbtn',session.choices.button||'RUN');b.style.background=color;
      page.appendChild(b);d.appendChild(page);
      d.appendChild(el('pre','b2-codelog',session.log.slice(-3).join('\n')));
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
    var msg=L.done+(progress.cleared?' All four lights on. Board 3 returns to the previous style.':'');
    hub(msg);
  }
  function render(){
    if(!session)return hub();
    var L=level(session.id),st=L.steps[session.idx];
    ensure();box.innerHTML='';box.className='b2 b2-level';
    box.appendChild(bg(ART[L.art],'b2-bg-level'));
    box.appendChild(el('div','b2-shade b2-shade-level'));
    box.appendChild(topBar('0'+L.no+' · '+L.name,'BOARD 2 · STEP '+(session.idx+1)+' / '+L.steps.length+' · LEARNER'));
    var main=el('div','b2-main');main.appendChild(stage());
    var card=el('div','b2-card');card.style.setProperty('--a',L.accent);
    if(session.feedback){
      card.appendChild(el('span','b2-kicker','✓ IT WORKED'));
      card.appendChild(el('pre','b2-out',session.feedback));
      var cont=el('button','b2-primary',session.idx+1>=L.steps.length?'BACK TO THE CHAIR':'CONTINUE ▶');
      cont.addEventListener('click',nextStep);card.appendChild(cont);
    }else{
      card.appendChild(el('span','b2-kicker','☎ OPERATOR'));
      card.appendChild(el('p','b2-teach',st.teach));
      card.appendChild(el('h2','',st.q));
      if(st.sequence){
        card.appendChild(el('div','b2-seq',session.seq.length?session.seq.join('  →  '):'Tap two commands in order'));
      }
      var opts=el('div','b2-options');
      st.options.forEach(function(o){
        var b=el('button','b2-option'+(session.seq.indexOf(o)>=0?' picked':''),o);
        if(/^#[0-9a-f]{6}$/i.test(o)){b.classList.add('b2-swatch');b.style.setProperty('--sw',o);}
        b.addEventListener('click',function(){
          if(st.sequence){
            if(session.seq.indexOf(o)>=0||session.seq.length>=st.sequence.length)return;
            session.seq.push(o);
            if(session.seq.length===st.sequence.length)answer(session.seq.slice());else render();
          }else answer(o);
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
    main.appendChild(card);box.appendChild(main);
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
    session=null;paused=false;root.XTRIX_BOARD=1;
    if(box){box.classList.add('hidden');box.innerHTML='';}
    doc.body.style.overflow='';
    try{if(doc.fullscreenElement&&doc.exitFullscreen)doc.exitFullscreen();}catch(e){}
  }
  api.open=open;api.close=close;api.hub=hub;api.start=start;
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
