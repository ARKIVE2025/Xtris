/* XTRIX MODAL shell (v262, darkened art + dynamic mission text from D.L. mock images 20 Dec 2026).
   Simulation inside the simulation: copy the broken thing into a
   looped test floor, fix with fragments, loop proves it, SUBMIT FIX
   to review. Sandbox only - no live edit, no raw code. Lock #1/#2
   win: fragments can never break them. Option 5 developer-only. */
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
  var state={open:false,entered:false,option:null,picked:{},loopPassed:false,submitted:false};
  function devUnlocked(){
    try{return !!(window.XtrixFreed&&((window.XtrixFreed.developerMode&&window.XtrixFreed.developerMode())||(window.XtrixFreed.isAdmin&&window.XtrixFreed.isAdmin())));}catch(e){return false;}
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
    var pr=progress(),picked=pickedList();
    if(state.submitted)return 'Submitted. It sits in review — nothing ships by itself. We keep moving.';
    if(state.loopPassed)return 'Loop held. '+picked.join(' + ')+' did the job in the copy. Submit it when you are ready.';
    if(state.option&&picked.length)return picked.join(' + ')+' loaded. Run the loop — I want proof, not a guess.';
    if(state.option)return state.option.mission(pr);
    if(!state.entered)return pr.next?('Board '+pr.next+' is your live mission. In here, we copy the broken piece and test the fix first.'): 'Every board is clear. In here, we test what comes next.';
    return pr.done.length?('Cleared: Board '+pr.done.join(', ')+'. Pick the system you want to improve next.'): 'No board cleared yet. Pick a system — we learn it in the copy, then you take it live.';
  }
  function statusLine(){
    var pr=progress(),picked=pickedList();
    var bits=['TEST COPY — LIVE GAME UNTOUCHED'];
    bits.push(pr.done.length?('BOARDS CLEAR '+pr.done.join('/')):'NO BOARD CLEAR YET');
    if(pr.next)bits.push('NEXT LIVE MISSION: BOARD '+pr.next);
    if(pr.pending)bits.push(pr.pending+' FIX'+(pr.pending>1?'ES':'')+' PENDING REVIEW');
    if(state.option)bits.push('MODE '+state.option.id+' '+state.option.name);
    if(picked.length)bits.push('FRAGMENTS: '+picked.join(' + '));
    bits.push(state.submitted?'SUBMITTED':state.loopPassed?'LOOP PASSED — READY TO SUBMIT':state.option?'LOOP NOT RUN YET':'CHOOSE A MODE');
    return bits.join(' · ');
  }
  function css(){
    if(document.getElementById('xtrix-modal-css'))return;
    var s=document.createElement('style');s.id='xtrix-modal-css';
    s.textContent=[
    '#xtrixModal{position:fixed;inset:0;z-index:9999;background:#000;color:#eafff0;font-family:monospace;overflow:auto;padding:10px;box-sizing:border-box}',
    '#xtrixModal .m-top{display:flex;gap:10px;align-items:stretch;justify-content:space-between;flex-wrap:wrap}',
    '#xtrixModal .m-op{display:flex;gap:10px;border:1px solid #2bff6a;background:rgba(0,10,5,.94);padding:8px;clip-path:polygon(0 0,100% 0,100% 82%,92% 100%,0 100%);max-width:430px}',
    '#xtrixModal .m-op img{width:74px;height:74px;object-fit:cover;border:1px solid #2bff6a}',
    '#xtrixModal .m-op b{color:#46ff7a;letter-spacing:.2em}',
    '#xtrixModal .m-wave{color:#2bff6a;letter-spacing:2px}',
    '#xtrixModal .m-title{font-size:34px;letter-spacing:.24em;color:#eafff0;text-shadow:0 0 18px #2bff6a;border:1px solid #2bff6a;padding:8px 34px;background:rgba(0,10,5,.94);clip-path:polygon(6% 0,94% 0,100% 50%,94% 100%,6% 100%,0 50%)}',
    '#xtrixModal .m-btn{background:rgba(0,20,8,.9);color:#eafff0;border:1px solid #2bff6a;padding:12px 22px;font-family:monospace;letter-spacing:.14em;cursor:pointer;clip-path:polygon(8% 0,92% 0,100% 50%,92% 100%,8% 100%,0 50%)}',
    '#xtrixModal .m-btn:disabled{opacity:.35;cursor:not-allowed}',
    '#xtrixModal .m-cards{display:flex;gap:10px;flex-wrap:wrap;margin:16px 0}',
    '#xtrixModal .m-card{flex:1 1 150px;min-height:170px;background:linear-gradient(180deg,rgba(0,40,18,.9),rgba(0,10,4,.95));border:1px solid #2bff6a;color:#eafff0;font-family:monospace;cursor:pointer;padding:14px;clip-path:polygon(0 0,88% 0,100% 12%,100% 100%,12% 100%,0 88%)}',
    '#xtrixModal .m-card.sel{box-shadow:0 0 22px #2bff6a inset}',
    '#xtrixModal .m-card.locked{opacity:.55;border-color:#666;cursor:not-allowed}',
    '#xtrixModal .m-card .n{font-size:30px;color:#46ff7a}',
    '#xtrixModal .m-loop{border:1px solid #19d3ff;background:linear-gradient(180deg,rgba(0,24,40,.75),rgba(0,8,4,.9));min-height:150px;padding:14px;position:relative;overflow:hidden}',
    '#xtrixModal .m-actor{position:absolute;bottom:26px;width:16px;height:44px;background:#46ff7a;box-shadow:0 0 12px #2bff6a;transition:left 2.4s linear}',
    '#xtrixModal .m-frags{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:14px}',
    '#xtrixModal .m-chip{border:1px solid #19d3ff;color:#bffcff;background:rgba(0,20,30,.9);padding:12px 18px;font-family:monospace;letter-spacing:.12em;cursor:pointer;clip-path:polygon(10% 0,90% 0,100% 50%,90% 100%,10% 100%,0 50%)}',
    '#xtrixModal .m-chip.sel{box-shadow:0 0 18px #19d3ff inset;color:#fff}',
    '#xtrixModal .m-submit{margin-left:auto;background:#0a5c22;font-size:18px}',
    '#xtrixModal .m-note{color:#c8ffd8;text-shadow:0 1px 3px #000;letter-spacing:.08em}',
    '#xtrixModal .m-bg{position:fixed;inset:0;background-size:cover;background-position:center;z-index:-1;filter:brightness(.42) saturate(.75) contrast(1.05)}',
    '#xtrixModal .m-shade{position:fixed;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.72),rgba(0,8,4,.58) 45%,rgba(0,0,0,.82));z-index:0;pointer-events:none}',
    '#xtrixModal .m-rain{position:fixed;top:0;bottom:0;width:54px;background-size:auto 100%;opacity:.26;pointer-events:none;z-index:0}',
    '#xtrixModal>*{position:relative;z-index:1}',
    '#xtrixModal .m-term{display:block;margin:6px auto;max-height:44vh;filter:drop-shadow(0 0 24px rgba(25,211,255,.45))}',
    '#xtrixModal .m-open{display:block;margin:0 auto;font-size:22px;background:rgba(6,90,34,.92)}',
    '#xtrixModal .m-card{padding:0;overflow:hidden;text-align:left}',
    '#xtrixModal .m-card .m-art{height:150px;background-size:cover;background-position:center top;filter:brightness(.68) saturate(.85)}',
    '#xtrixModal .m-card .m-pad{padding:10px 14px}',
    '#xtrixModal .m-chip img{width:34px;height:34px;object-fit:contain;vertical-align:middle;margin-right:8px}',
    '#xtrixModal .m-ba{display:flex;gap:10px;flex-wrap:wrap}',
    '#xtrixModal .m-ba figure{flex:1 1 260px;margin:0}',
    '#xtrixModal .m-ba img,#xtrixModal .m-thumbs img{width:100%;display:block;border:1px solid #2bff6a}',
    '#xtrixModal .m-thumbs{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}',
    '#xtrixModal .m-thumbs figure{flex:1 1 110px;margin:0;font-size:11px;letter-spacing:.14em}',
    '#xtrixModal .m-waveimg{width:180px;height:22px;object-fit:cover}'
    ].join('');
    document.head.appendChild(s);
  }
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function art(){return window.XtrixModalArt||{};}
  function loadArt(cb){
    if(window.XtrixModalArt)return cb();
    var sc=document.createElement('script');sc.src='js/modal-art.js?v=262';
    sc.onload=cb;sc.onerror=cb;document.head.appendChild(sc);
  }
  function render(root){
    root.innerHTML='';
    var A=art();
    if(A.bgEntry){var bg=el('div','m-bg');bg.style.backgroundImage='url('+(state.entered&&A.bgMenu?A.bgMenu:A.bgEntry)+')';root.appendChild(bg);root.appendChild(el('div','m-shade'));}
    if(A.coderain){['left:0','right:0;transform:scaleX(-1)'].forEach(function(p){var r=el('div','m-rain');r.style.cssText=p+';background-image:url('+A.coderain+')';root.appendChild(r);});}
    var top=el('div','m-top');
    var op=el('div','m-op');
    var img=document.createElement('img');img.alt='Luna, the Operator';
    img.src=art().luna||(window.OperatorHud&&window.OperatorHud.portrait)||'';
    var opMain=el('div');
    opMain.appendChild(el('b',null,'OPERATOR'));
    if(art().waveform){var wv=document.createElement('img');wv.className='m-waveimg';wv.alt='';wv.src=art().waveform;opMain.appendChild(wv);}else opMain.appendChild(el('div','m-wave','▂▅▇▅▂▅▇▃▂'));
    var line=missionLine();
    opMain.appendChild(el('p',null,line));
    op.appendChild(img);op.appendChild(opMain);
    var title=el('div','m-title','MODAL'+(state.option?' · '+state.option.id+'. '+state.option.name:''));
    var actions=el('div');
    var loopBtn=el('button','m-btn','LOOP ▸');loopBtn.type='button';
    loopBtn.disabled=!state.option;
    loopBtn.addEventListener('click',function(){runLoop(root);});
    var exitBtn=el('button','m-btn','EXIT');exitBtn.type='button';
    exitBtn.addEventListener('click',close);
    actions.appendChild(loopBtn);actions.appendChild(exitBtn);
    top.appendChild(op);top.appendChild(title);top.appendChild(actions);
    root.appendChild(top);
    if(!state.entered){
      if(art().terminal){var tm=document.createElement('img');tm.className='m-term';tm.alt='Modal terminal';tm.src=art().terminal;root.appendChild(tm);}
      var ob=el('button','m-btn m-open','OPEN MODAL');ob.type='button';
      ob.addEventListener('click',function(){state.entered=true;render(root);});
      root.appendChild(ob);
    }
    root.appendChild(el('p','m-note',statusLine()));
    var cards=el('div','m-cards');if(!state.entered)cards.style.display='none';
    OPTIONS.forEach(function(o){
      var locked=o.devOnly&&!devUnlocked();
      var c=el('button','m-card'+(state.option&&state.option.id===o.id?' sel':'')+(locked?' locked':''));
      c.type='button';c.disabled=locked;
      var pad=el('div','m-pad');
      pad.appendChild(el('div','n',String(o.id)));
      pad.appendChild(el('b',null,o.name));
      c.appendChild(pad);
      var artKey='card'+o.id;
      if(art()[artKey]){var ca=el('div','m-art');ca.style.backgroundImage='url('+art()[artKey]+')';c.appendChild(ca);}
      var pad2=el('div','m-pad');pad2.appendChild(el('p',null,locked?'🔒 DEVELOPER ONLY — finish the developer path':o.diag(progress())));c.appendChild(pad2);
      c.addEventListener('click',function(){
        state.option=o;state.picked={};state.loopPassed=false;state.submitted=false;render(root);
      });
      cards.appendChild(c);
    });
    root.appendChild(cards);
    var loop=el('div','m-loop');if(!state.entered)loop.style.display='none';loop.id='xtrixModalLoop';
    loop.appendChild(el('p','m-note',state.option?('LOOP TEST FLOOR — '+state.option.diag(progress())):statusLine()));
    if(state.option&&state.option.id===2&&art().lookBefore){
      var ba=el('div','m-ba');
      [['BEFORE',art().lookBefore],['AFTER',art().lookAfter]].forEach(function(p){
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
    if(state.loopPassed)loop.appendChild(el('p',null,'✓ LOOP PASSED — '+pickedList().join(' + ')+' held in the copy. Live game unchanged until review approves.'));
    if(state.submitted)loop.appendChild(el('p',null,'SUBMITTED — '+progress().pending+' pending review. Approved fixes ship credited; nothing auto-applies.'));
    root.appendChild(loop);
    var tray=el('div','m-frags');if(!state.entered)tray.style.display='none';
    tray.appendChild(el('span','m-note','FRAGMENT LIBRARY'));
    var frags=state.option?state.option.frags:['—','—','—','—'];
    frags.forEach(function(f){
      var chip=el('button','m-chip'+(state.picked[f]?' sel':''));chip.type='button';
      var icons=['fragChip','fragGrid','fragCube','fragWarn'];
      var fi=icons[frags.indexOf(f)];
      if(art()[fi]){var ic=document.createElement('img');ic.alt='';ic.src=art()[fi];chip.appendChild(ic);}
      chip.appendChild(document.createTextNode(f));
      chip.disabled=!state.option;
      chip.addEventListener('click',function(){
        state.picked[f]=!state.picked[f];state.loopPassed=false;render(root);
      });
      tray.appendChild(chip);
    });
    var submit=el('button','m-btn m-submit',state.option&&state.option.id===5?'SUBMIT WORLD':'SUBMIT FIX');
    submit.type='button';submit.disabled=!state.loopPassed||state.submitted;
    submit.addEventListener('click',function(){submitFix(root);});
    tray.appendChild(submit);
    root.appendChild(tray);
  }
  function runLoop(root){
    var picked=Object.keys(state.picked).filter(function(k){return state.picked[k];});
    var loop=document.getElementById('xtrixModalLoop');
    if(loop){
      for(var i=0;i<4;i++){
        var a=el('div','m-actor');a.style.left=(6+i*8)+'%';loop.appendChild(a);
        (function(a,i){requestAnimationFrame(function(){a.style.left=(70+i*6)+'%';});})(a,i);
      }
    }
    setTimeout(function(){
      state.loopPassed=picked.length>0;
      if(!state.loopPassed&&loop)loop.appendChild(el('p',null,'Pick a fragment first — then loop it.'));
      else render(root);
    },900);
  }
  function submitFix(root){
    var rec={option:state.option.id,name:state.option.name,
      fragments:Object.keys(state.picked).filter(function(k){return state.picked[k];}),
      status:'PENDING',at:new Date().toISOString(),sandbox:true};
    try{
      var key='xtrix-modal-submissions-v1';
      var all=JSON.parse(localStorage.getItem(key)||'[]');all.push(rec);
      localStorage.setItem(key,JSON.stringify(all));
    }catch(e){}
    state.submitted=true;render(root);
  }
  function open(){
    css();
    var root=document.getElementById('xtrixModal');
    if(!root){root=el('div');root.id='xtrixModal';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');document.body.appendChild(root);}
    root.style.display='block';state.open=true;render(root);loadArt(function(){if(state.open)render(root);});
  }
  function close(){
    var root=document.getElementById('xtrixModal');
    if(root)root.style.display='none';state.open=false;
  }
  function wire(){
    var b=document.getElementById('modalBtn');
    if(b&&!b.dataset.wired){b.dataset.wired='1';b.addEventListener('click',open);}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();
  return {open:open,close:close,options:OPTIONS,state:function(){return state;},devUnlocked:devUnlocked,missionLine:missionLine,statusLine:statusLine,progress:progress};
})();
