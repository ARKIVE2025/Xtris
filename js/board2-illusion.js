/* XTRIX Board 2 illusion (D.L., Dec 15 2026).
   First entry to the Chair only: it starts like a normal running
   board, player in control, people walking. At 12 seconds every
   person glitches into the Agent, they close in from both sides
   and freeze before touching the player, Xtrix code flows down,
   and the simulation breaks apart into the real Chair.

   v118 (D.L.: "Ui, buttons etc. should feel and look as if it
   were truly playable"): this is no longer a lookalike. It is
   Board 1's floor 1 data (levels/level1.js) in Board 1's shell
   (the .game-hud/.game-wrap/.touch-controls/.pause-menu classes
   in css/main.css, shared the same way Board 3 shares them),
   sized by Board 1's exact resize/DPR rule, and played by the
   shared runner engine (js/runner-engine.js): movement, Trace
   with sprint heat and cameras, CODE VISION charge, HIDE doors,
   and the 2 basic THROW decoys are the engine's numbers, not
   copies. SEARCH/HACK holds, prompts, the Operator phone lines
   (js/phone.js lineFor), pause/restart/exit, How to Play (a clone
   of the real briefing) and keyboard + multi-touch all work like
   normal gameplay until the trigger.

   What the simulation can never do, on purpose: there is no
   secret host (S.agent stays null, so CODE burns nobody bright),
   no chase, no capture, no fail state, and no exit. The keycard
   spot is the break-room locker at x3400: sprinting flat out from
   spawn (3109px at 296 = 10.5s) plus the 2.1s search hold is
   12.6s, so the objective cannot complete before the 12s trigger
   cancels the hold. A decoy is investigated by the nearest
   ordinary person, at a person's pace. Existing painted art only. */
"use strict";
(function(root){
  var KEY='xtrix-board2-illusion-v1';
  var TRIGGER=12;            /* D.L.: about 10-15 seconds in */
  var GLITCH=1.0,FREEZE=1.4,CODE=2.4;
  /* People herding offsets: ordinary office spacing that keeps all
     seven within reach of the reveal wherever the player goes. */
  var HOMES=[-170,-90,150,300,480,680,900];
  var ACT2_START_LINE='Runner, this is your Operator. Stay calm and listen to my voice. Keep moving, and do exactly as I tell you. I can see what\'s happening around you, and I will guide you out. Stay with me.';
  var LINES=[
    'Stop. Breathe. None of that was real.',
    'That was a simulation I loaded for you. No Agent in there could touch you.',
    'This is Board 2 — the Chair. The XTRIX is broken in places, and you are going to help rebuild it.',
    'Files. Terminal. Code. Capability. Learn them here, where it is safe — then you go back in knowing what you are looking at.'
  ];
  function E(){return root.XtrixRunner;}
  function level1(){
    if(root.LEVEL1)return root.LEVEL1;
    if(typeof LEVEL1!=='undefined')return LEVEL1;
    /* level1.js loads before this file in the app; this only keeps
       a broken script load from taking the Chair down with it. */
    return {id:1,name:'Meridian Office — Office',short:'OFFICE',floorNo:14,
      world:4140,startX:220,escapeX:64,elevatorX:4070,exit:'elevator',
      objective:'search',item:'KEYCARD',findText:'◎ FIND KEYCARD',
      doneText:'▣ KEYCARD ✓ → ELEVATOR ▶',workers:7,hackTraceCut:22,
      theme:{wall:'#0c1610',wall2:'#16281a',floor:'#1c261d',accent:'#46ff7a',
        win:'city',light:'rgba(210,255,220,.16)'},
      rooms:[[150,'RECEPTION'],[800,'CUBICLES'],[1650,'GLASS OFFICE'],
        [2450,'SERVER'],[3150,'BREAK'],[3800,'LIFT']],
      spots:[{x:600,kind:'desk'},{x:1000,kind:'copier'},{x:1400,kind:'cabinet'},
        {x:1800,kind:'desk'},{x:2200,kind:'safe'},{x:2600,kind:'plant'},
        {x:3000,kind:'server'},{x:3400,kind:'locker'},{x:3800,kind:'shelf'}],
      hides:[{x:500},{x:1200},{x:2000},{x:2800},{x:3600}],
      terminals:[{x:820},{x:1640},{x:2460},{x:3280}],
      cameras:[{x:1400,ph:0},{x:2300,ph:2.2},{x:3200,ph:4.0}]};
  }
  function seen(storage){
    try{return !!(storage||root.localStorage).getItem(KEY);}catch(e){return false;}
  }
  function markSeen(storage){
    try{(storage||root.localStorage).setItem(KEY,'1');}catch(e){}
  }
  function clamp(S,x){return Math.max(40,Math.min(S.world-40,x));}
  function flash(S,text,color){S.events.push({flash:text,color:color||'var(--green)'});}
  function phoneEv(S,event,urgent){S.events.push({phone:event,urgent:!!urgent});}
  function create(opts){
    opts=opts||{};
    var rng=opts.rng||Math.random,LV=opts.level||level1();
    var S={level:LV,world:LV.world,floor:LV.id,margin:28,t:0,
      phase:'run',phaseT:0,anchorX:null,
      player:{x:LV.startX,dir:1,phase:0,laneY:13,moving:false,sprinting:false,
        hidden:false,hasObj:false,searching:false,searchP:0,
        searchTarget:null,spot:null,term:null},
      people:[],agent:null,trace:0,hunted:false,sprintT:0,sprintHeat:0,
      code:{on:false,charge:100},noise:null,proj:null,noiseBy:null,
      throws:(E()&&E().RULES.decoysPerFloor)||2,
      spots:LV.spots.map(function(s){return {x:s.x,label:s.label,kind:s.kind,
        searched:false,searchable:true};}),
      hides:LV.hides.map(function(h){return {x:h.x};}),
      terms:LV.terminals.map(function(t){return {x:t.x,hacked:false};}),
      cameras:LV.cameras||[],hacks:0,working:false,onCam:false,
      /* break-room locker: unreachable in 12s, see the header */
      objIdx:Math.min(7,LV.spots.length-1),
      camWarnT:-9,termResultT:0,termResult:null,prevWantSearch:false,
      traceMsg:{t50:false,t75:false,t100:false,cam:false},
      events:[],runner:opts.runner||'runnerM',
      reduced:!!opts.reduced,rng:rng,caught:false};
    S.onEvent=function(name){S.events.push({engine:name});};
    S.people=HOMES.map(function(h,i){
      return {x:clamp(S,LV.startX+h),home:h,dir:i%2?1:-1,phase:rng()*6,
        speed:42+((i*11)%26),lane:i%2,moving:false,pauseT:0,agent:false,
        slot:null,wander:(rng()-0.5)*160,wanderT:2+rng()*3};
    });
    return S;
  }
  /* Board 1 interaction windows, same as js/game.js: 72px spots and
     terminals with the nearest winning an overlap, 42px doors. */
  function nearInteract(S){
    var P=S.player,spot=null,term=null,bd=72,i,d;
    for(i=0;i<S.spots.length;i++){d=Math.abs(P.x-S.spots[i].x);
      if(!S.spots[i].searched&&d<bd){bd=d;spot=S.spots[i];}}
    bd=72;
    for(i=0;i<S.terms.length;i++){d=Math.abs(P.x-S.terms[i].x);
      if(!S.terms[i].hacked&&d<bd){bd=d;term=S.terms[i];}}
    if(spot&&term){
      if(Math.abs(P.x-term.x)<=Math.abs(P.x-spot.x))spot=null;else term=null;
    }
    return {spot:spot,term:term};
  }
  function nearestHide(S){
    var best=null,bd=1e9;
    S.hides.forEach(function(h){var d=Math.abs(S.player.x-h.x);
      if(d<bd){bd=d;best=h;}});
    return bd<42?best:null;
  }
  function roomName(S,x){
    var rooms=S.level.rooms||[[0,'']],name=rooms[0][1];
    for(var i=0;i<rooms.length;i++)if(x>=rooms[i][0]-120)name=rooms[i][1];
    return name;
  }
  function objectiveDone(S){return !!S.player.hasObj;}
  function toggleCode(S){
    if(S.phase!=='run')return S.code.on;
    return E().toggleCode(S);
  }
  function toggleHide(S){
    if(S.phase!=='run')return false;
    if(S.player.hidden){E().unhide(S);flash(S,'','var(--muted)');return false;}
    var h=nearestHide(S);
    if(!h){flash(S,'NO HIDING HERE','var(--amber)');return false;}
    S.player.searching=false;
    E().hideAt(S,h.x); /* no Agent, so no bypass and no farmed Trace cut */
    flash(S,'HIDDEN','var(--green)');
    return true;
  }
  function throwDecoy(S){
    if(S.phase!=='run')return false;
    return E().throwDecoy(S); /* 2 basic decoys, facing, engine flight */
  }
  function checkTraceMsgs(S){
    if(S.trace<40)S.traceMsg.t50=false;
    if(S.trace<65)S.traceMsg.t75=false;
    if(S.trace<90)S.traceMsg.t100=false;
    if(S.trace>=100&&!S.traceMsg.t100){S.traceMsg.t100=true;phoneEv(S,'trace100',true);}
    else if(S.trace>=75&&!S.traceMsg.t75){S.traceMsg.t75=true;phoneEv(S,'trace75');}
    else if(S.trace>=50&&!S.traceMsg.t50){S.traceMsg.t50=true;phoneEv(S,'trace50');}
  }
  function updatePeople(S,dt){
    var e=E();
    S.people.forEach(function(w){
      if(w===S.noiseBy&&S.noise){
        /* the nearest ordinary person checks the false signal, 82px/s and
           a 1.3s look - the engine host's person pace, no tell */
        if(Math.abs(S.noise.x-w.x)>30)e.moveToward(w,S.noise.x,82,dt);
        else{w.moving=false;S.noise.wait=(S.noise.wait||0)+dt;
          if(S.noise.wait>=1.3){S.noise=null;S.noiseBy=null;}}
        return;
      }
      /* Anyone left far behind re-enters off-screen, the same
         regeneration read as a real floor. */
      if(Math.abs(w.x-S.player.x)>950)
        w.x=clamp(S,S.player.x+(w.home<0?-760:760));
      if(w.pauseT>0){w.pauseT-=dt;w.moving=false;return;}
      w.wanderT-=dt;
      if(w.wanderT<=0){w.wander=(S.rng()-0.5)*180;w.wanderT=2.5+S.rng()*3.5;}
      var target=clamp(S,S.player.x+w.home+w.wander);
      if(!e.moveToward(w,target,w.speed,dt))w.pauseT=1+S.rng()*2.5;
    });
  }
  function stepRun(S,input,dt){
    var e=E(),P=S.player,LV=S.level;
    e.updateCode(S,dt);checkTraceMsgs(S);
    if(S.termResultT>0){S.termResultT-=dt;if(S.termResultT<=0)S.termResult=null;}
    var mv=input.mv||0,my=input.my||0;
    if(P.hidden&&(mv!==0||my!==0))e.unhide(S);
    P.moving=((mv!==0||my!==0||(P.dashT||0)>0)&&!P.hidden);
    P.sprinting=P.moving&&!!input.sprint;
    var wantSearch=!!input.search&&!P.hidden;
    var interact=nearInteract(S),spot=interact.spot,term=interact.term;
    if(wantSearch&&!S.prevWantSearch&&!spot&&!term)flash(S,'NOTHING HERE','var(--amber)');
    S.prevWantSearch=wantSearch;
    P.searching=!!(wantSearch&&(spot||term));
    if(P.searching){P.moving=false;P.sprinting=false;} /* feet planted, as Board 1 */
    if(P.searching){
      var cur=spot||term;
      if(P.searchTarget!==cur){P.searchTarget=cur;P.searchP=0;}
      P.spot=spot;P.term=term;
      P.searchP+=dt/(spot?e.RULES.searchTime:e.RULES.hackTime);
      if(P.searchP>=1){
        P.searching=false;P.searchP=0;P.searchTarget=null;
        if(spot){
          spot.searched=true;
          if(!P.hasObj&&S.spots.indexOf(spot)===S.objIdx){
            P.hasObj=true;flash(S,LV.item+' ✓ → ELEVATOR ▶','var(--green)');
            phoneEv(S,'objective');
          }else flash(S,'EMPTY','var(--amber)');
        }else if(term){
          term.hacked=true;S.hacks++;
          S.trace=Math.max(0,S.trace-(LV.hackTraceCut||22));
          if(S.hunted&&S.trace<100){S.hunted=false;flash(S,'TRACE CUT ✓','var(--green)');}
          else if(!P.hasObj)flash(S,LV.item+' → '+roomName(S,S.spots[S.objIdx].x),'var(--green)');
          else flash(S,'HACKED ✓','var(--green)');
          S.termResult='ACCESS ✓  TRACE '+Math.floor(S.trace)+'%'+
            (!P.hasObj?'  ·  '+LV.item+' → '+roomName(S,S.spots[S.objIdx].x):'');
          S.termResultT=1.6;phoneEv(S,'hacked');
        }
        P.spot=null;P.term=null;
      }
    }else{
      if(P.searchP>0){
        var near=spot||term;
        if(P.searchTarget&&near&&near!==P.searchTarget){
          P.searchP=0;P.searchTarget=null;
        }else{
          P.searchP=Math.max(0,P.searchP-dt*e.RULES.workDecay);
          if(P.searchP<=0)P.searchTarget=null;
        }
      }
      if(P.moving)e.movePlayer(S,mv,P.sprinting,dt,my);
    }
    if(P.moving)P.phase+=dt*(P.sprinting?15:10.5);
    S.working=P.searching;
    S.onCam=e.onCamera(S,S.cameras,S.t);
    e.updateTrace(S,dt,{working:P.searching,onCam:S.onCam});
    if(S.onCam&&S.t-S.camWarnT>2.6){
      S.camWarnT=S.t;flash(S,'⚠ CAM','var(--amber)');
      if(!S.traceMsg.cam){S.traceMsg.cam=true;phoneEv(S,'camera');}
    }
    var before=S.noise;
    e.updateDecoy(S,dt);
    if(S.noise&&S.noise!==before){
      /* a fresh noise: the nearest ordinary person investigates it */
      var best=null,bd=1e9;
      S.people.forEach(function(w){var d=Math.abs(w.x-S.noise.x);
        if(d<bd){bd=d;best=w;}});
      S.noiseBy=best;
    }
    if(!S.noise)S.noiseBy=null;
    updatePeople(S,dt);
  }
  /* Freeze ring for wherever the player actually is: nearest Agent
     always 110px out, both sides, nobody crosses the player to get
     to a slot, and a short side compresses instead of stacking. */
  function sideSlots(space,count,ideal){
    var out=[],i;
    if(!count)return out;
    if(ideal[count-1]<=space)return ideal.slice(0,count);
    for(i=0;i<count;i++)
      out.push(count===1?110:Math.round(110+(space-110)*i/(count-1)));
    return out;
  }
  function beginGlitch(S){
    S.phase='glitch';S.phaseT=0;
    var P=S.player;
    /* the simulation takes the board back: every live state is
       cancelled or revealed cleanly, nothing is left half-done */
    P.moving=false;P.sprinting=false;P.hidden=false;
    P.searching=false;P.searchP=0;P.searchTarget=null;P.spot=null;P.term=null;
    S.code.on=false;S.proj=null;S.noise=null;S.noiseBy=null;
    S.working=false;S.onCam=false;S.termResult=null;S.termResultT=0;
    /* Only an extreme edge moves the player, and only far enough
       that both sides have room for the ring. */
    S.anchorX=Math.max(180,Math.min(S.world-180,P.x));
    var left=S.people.filter(function(w){return w.x<=S.anchorX;})
      .sort(function(a,b){return b.x-a.x;});
    var right=S.people.filter(function(w){return w.x>S.anchorX;})
      .sort(function(a,b){return a.x-b.x;});
    /* Herding keeps both sides populated; if play still emptied one
       (a decoy can pull the last person over), the tear puts the
       nearest person back on that side, off the player's shoulder. */
    if(!left.length&&right.length){var w0=right.shift();
      w0.x=clamp(S,S.anchorX-560);left=[w0];}
    if(!right.length&&left.length){var w1=left.shift();
      w1.x=clamp(S,S.anchorX+560);right=[w1];}
    var ls=sideSlots(S.anchorX-40,left.length,[110,185,300,420,540,660,780]);
    var rs=sideSlots(S.world-40-S.anchorX,right.length,[110,225,350,470,590,710,830]);
    left.forEach(function(w,i){w.slot=-ls[i];w.agent=true;w.pauseT=0;});
    right.forEach(function(w,i){w.slot=rs[i];w.agent=true;w.pauseT=0;});
  }
  function step(S,input,dt){
    input=input||{};dt=Math.max(0,Math.min(0.05,dt||0));
    if(S.phase==='done')return S;
    S.t+=dt;S.phaseT+=dt;
    var e=E(),chase=(e&&e.RULES.agentChase)||297;
    if(S.phase==='run'){
      stepRun(S,input,dt);
      if(S.t>=TRIGGER)beginGlitch(S);
    }else if(S.phase==='glitch'){
      if(S.anchorX!=null)
        S.player.x+=(S.anchorX-S.player.x)*Math.min(1,dt*4);
      if(S.phaseT>=(S.reduced?0.3:GLITCH)){
        if(S.anchorX!=null)S.player.x=S.anchorX;
        S.phase='close';S.phaseT=0;
      }
    }else if(S.phase==='close'){
      var all=true;
      S.people.forEach(function(w){
        var tx=S.player.x+w.slot;
        if(e&&e.moveToward)e.moveToward(w,tx,chase,dt);
        w.dir=S.player.x>=w.x?1:-1;
        if(Math.abs(w.x-tx)>6)all=false;
      });
      if(all||S.phaseT>4){
        S.people.forEach(function(w){w.x=S.player.x+w.slot;w.moving=false;
          w.dir=S.player.x>=w.x?1:-1;});
        S.phase='freeze';S.phaseT=0;
      }
    }else if(S.phase==='freeze'){
      if(S.phaseT>=(S.reduced?0.5:FREEZE)){S.phase='code';S.phaseT=0;}
    }else if(S.phase==='code'){
      if(S.phaseT>=(S.reduced?0.6:CODE)){S.phase='done';S.phaseT=0;}
    }
    return S;
  }
  var api={KEY:KEY,TRIGGER:TRIGGER,GLITCH:GLITCH,FREEZE:FREEZE,CODE:CODE,
    LINES:LINES,seen:seen,markSeen:markSeen,create:create,step:step,
    toggleCode:toggleCode,toggleHide:toggleHide,throwDecoy:throwDecoy,
    nearInteract:nearInteract,nearestHide:nearestHide,level1:level1};
  root.XtrixBoard2Illusion=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(!root.document)return;

  /* ---------- DOM scene: Board 1's shell ----------
     Same structure as index.html #phaseIn and the same css/main.css
     classes; only the wiring is the illusion's. game.js itself is
     not extracted or touched - its globals (one host, one dive)
     are exactly what this scene must not inherit, and Board 3 set
     the precedent for sharing the shell this way. */
  var doc=root.document,imgs={},tints={},active=null;
  function el(tag,cls,text){var e=doc.createElement(tag);if(cls)e.className=cls;
    if(text!=null)e.textContent=text;return e;}
  function btn(cls,text,label){var b=el('button',cls,text);b.type='button';
    if(label)b.setAttribute('aria-label',label);return b;}
  function sfx(n){try{if(root.XtrixSfx)root.XtrixSfx.play(n);}catch(e){}}
  function sprite(d){
    if(!d||!d.src||typeof Image==='undefined')return null;
    if(imgs[d.src])return imgs[d.src];
    var img=new Image();img._failed=false;
    img.onerror=function(){img._failed=true;};img.src=d.src;
    imgs[d.src]=img;return img;
  }
  function tinted(key,img,color){
    if(tints[key])return tints[key];
    var c=doc.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
    var x=c.getContext('2d');x.drawImage(img,0,0);
    x.globalCompositeOperation='source-in';x.fillStyle=color;
    x.fillRect(0,0,c.width,c.height);
    tints[key]=c;return c;
  }
  function kids(e){return Array.prototype.slice.call(e.children||[]);}
  function walk(e,out){out=out||[];if(!e)return out;out.push(e);
    kids(e).forEach(function(c){walk(c,out);});return out;}

  api._active=function(){return active;};
  api.play=function(box,opts){
    opts=opts||{};
    /* Defensive re-entry (the double Operator popup, Dec 15): one
       illusion at a time, ever. A second open while this one runs
       or its Operator card is up gets the live handle back instead
       of a second loop and a second card. */
    if(active)return active;
    var reduced=!!(root.matchMedia&&
      root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var S=create({runner:opts.runner,reduced:reduced});
    var V={w:960,h:420,floor:356};
    box.innerHTML='';box.className='b2 b2-illusion';
    var game=el('div','b2i-game');box.appendChild(game);

    /* HUD, Board 1 order: level, pause, restart, exit, objective,
       progress, message, Trace, key legend */
    var hud=el('div','game-hud');
    var top=el('div','hud-top');
    var lvl=el('div','status','L'+S.level.id+' · '+S.level.short);
    lvl.style.color='var(--amber)';top.appendChild(lvl);
    var pauseBtn=btn('btn panic','❚❚','Pause');
    var restartBtn=btn('btn panic','RESTART','Restart level');
    var exitBtn=btn('btn panic','EXIT','Hard disconnect — exit game');
    top.appendChild(pauseBtn);top.appendChild(restartBtn);top.appendChild(exitBtn);
    hud.appendChild(top);
    var objText=el('p','b2i-objText mono','');hud.appendChild(objText);
    var objList=el('div','b2i-objList mono','');
    objList.setAttribute('aria-label','Progress');hud.appendChild(objList);
    var msg=el('div','status b2i-gameMsg','');
    msg.setAttribute('aria-live','polite');hud.appendChild(msg);
    var traceWrap=el('div','trace-wrap');
    var traceVal=el('div','val');
    traceVal.appendChild(el('span','','TRACE'));
    var tracePct=el('span','','0%');traceVal.appendChild(tracePct);
    traceWrap.appendChild(traceVal);
    var traceBarWrap=el('div','tracebar');var traceBar=el('i','');
    traceBarWrap.appendChild(traceBar);traceWrap.appendChild(traceBarWrap);
    hud.appendChild(traceWrap);
    var legend=el('div','key-legend mono',
      'MOVE · SHIFT RUN · HOLD E SEARCH/HACK · C CODE VISION · DOWN HIDE · F THROW · R RETRY · ESC PAUSE');
    legend.setAttribute('aria-hidden','true');hud.appendChild(legend);
    game.appendChild(hud);

    /* Stage: canvas with every overlay over it, controls included */
    var wrap=el('div','game-wrap');game.appendChild(wrap);
    var cv=doc.createElement('canvas');cv.className='b2i-canvas';
    cv.width=960;cv.height=420;
    cv.setAttribute('aria-label','Meridian Office game');wrap.appendChild(cv);
    var rotate=el('div','b2i-rotate');rotate.setAttribute('aria-hidden','true');
    var rotateIn=el('div','');
    rotateIn.appendChild(el('div','rot-ico','90°'));
    rotateIn.appendChild(el('p','','ROTATE · LANDSCAPE'));
    rotate.appendChild(rotateIn);wrap.appendChild(rotate);
    var searchWrap=el('div','b2i-searchWrap hidden');
    var searchLabel=el('span','','…');searchWrap.appendChild(searchLabel);
    var sbWrap=el('div','searchbar');var searchBar=el('i','');
    sbWrap.appendChild(searchBar);searchWrap.appendChild(sbWrap);
    wrap.appendChild(searchWrap);
    var codeWrap=el('div','b2i-codeWrap');codeWrap.setAttribute('aria-hidden','true');
    codeWrap.appendChild(el('span','','CODE'));
    var cbWrap=el('div','searchbar');var codeBar=el('i','b2i-codeBar');
    cbWrap.appendChild(codeBar);codeWrap.appendChild(cbWrap);
    wrap.appendChild(codeWrap);
    var howtoBtn=btn('b2i-howtoBtn howto-cue','☎ OPERATOR // HOW TO PLAY');
    howtoBtn.setAttribute('aria-haspopup','dialog');
    wrap.appendChild(howtoBtn);
    var phoneHud=el('div','b2i-phoneHud op-hud hidden');
    phoneHud.setAttribute('role','status');
    phoneHud.setAttribute('aria-label','Operator Luna — tap to dismiss');
    phoneHud.innerHTML=window.OperatorHud?OperatorHud.html('b2i-phoneFrom','b2i-phoneBody'):
      '<div class="b2i-phoneFrom">OPERATOR</div><p class="b2i-phoneBody"></p>';
    var phoneFrom=phoneHud.querySelector('.b2i-phoneFrom');
    var phoneBody=phoneHud.querySelector('.b2i-phoneBody');
    wrap.appendChild(phoneHud);
    var termHud=el('div','b2i-termHud hidden');termHud.setAttribute('aria-hidden','true');
    termHud.appendChild(el('div','term-head','MERIDIAN.SYS // TERMINAL'));
    var termLog=el('pre','b2i-termLog','');termHud.appendChild(termLog);
    var tbWrap=el('div','searchbar');var termBar=el('i','b2i-termBar');
    tbWrap.appendChild(termBar);termHud.appendChild(tbWrap);
    wrap.appendChild(termHud);
    var controls=el('div','touch-controls');
    var clusterL=el('div','tc-cluster'),clusterR=el('div','tc-cluster tc-actions');
    var tJoy=el('div','');
    var tC=btn('pill','CODE','Code vision — see the system');
    var tSpr=btn('pill gp gp-run','RUN','Run — hold');
    var tS=btn('pill gp gp-search','SEARCH','Search or hack — hold');
    var tH=btn('pill gp gp-hide','HIDE','Hide or come out');
    var tT=btn('pill gp gp-throw','THROW','Throw trace scrambler — cuts Trace, breaks his lock');
    clusterL.appendChild(tJoy);clusterL.appendChild(tC);
    tSpr.setAttribute('data-diamond','run');tSpr.style.gridArea='bottom';clusterR.appendChild(tSpr);tS.setAttribute('data-diamond','search');tS.style.gridArea='top';clusterR.appendChild(tS);
    tH.setAttribute('data-diamond','hide');tH.style.gridArea='left';clusterR.appendChild(tH);tT.setAttribute('data-diamond','throw');tT.style.gridArea='right';clusterR.appendChild(tT);
    controls.appendChild(clusterL);controls.appendChild(clusterR);
    wrap.appendChild(controls);
    /* v321: saved remap applied on entry, buttons live */
    if(root.XtrixButtonMap&&XtrixButtonMap.apply)XtrixButtonMap.apply(wrap);

    /* Pause menu, Board 1 buttons in Board 1 order */
    var pauseMenu=el('div','pause-menu b2i-pauseMenu hidden');
    pauseMenu.setAttribute('role','dialog');pauseMenu.setAttribute('aria-label','Paused');
    var pauseBox=el('div','pause-box');
    pauseBox.appendChild(el('div','status','❚❚ PAUSED'));
    var resumeBtn=btn('btn primary','▶ RESUME');
    var pauseHowto=btn('btn','☎ OPERATOR // HOW TO PLAY');
    pauseHowto.setAttribute('aria-haspopup','dialog');
    var pauseRestart=btn('btn','RESTART');
    var pauseQuit=btn('btn','QUIT TO SHIP');
    var pausePad=btn('btn','🎮 CONTROLLER');
    pausePad.setAttribute('data-padmap','');
    pauseBox.appendChild(resumeBtn);pauseBox.appendChild(pausePad);pauseBox.appendChild(pauseHowto);
    pauseBox.appendChild(pauseRestart);pauseBox.appendChild(pauseQuit);
    pauseMenu.appendChild(pauseBox);game.appendChild(pauseMenu);

    /* How to Play: a clone of the real briefing, ids stripped, so
       the words can never drift from Board 1's. A missing briefing
       still gets a working one, never a dead button. */
    var brief=null,briefClose=null;
    (function(){
      var src=doc.getElementById&&doc.getElementById('howtoBrief');
      if(src&&src.cloneNode){
        brief=src.cloneNode(true);
        brief.className='b2i-howtoBrief hidden';
        walk(brief).forEach(function(e){
          if(e.id==='howtoClose')briefClose=e;
          if(e.removeAttribute)e.removeAttribute('id');
          e.id='';
        });
        if(briefClose)briefClose.className='btn primary b2i-howtoClose';
      }
      if(!brief||!briefClose){
        brief=el('div','b2i-howtoBrief hidden');
        var boxIn=el('div','howto-brief-box');
        var head=el('div','howto-brief-head');
        head.appendChild(el('span','','☎ OPERATOR // BRIEFING'));
        head.appendChild(el('b','','HOW TO PLAY'));
        head.appendChild(el('small','','Game paused. I have the line.'));
        boxIn.appendChild(head);
        var grid=el('div','howto-brief-grid');
        [['MOVE','Hold ◀ ▶. Hold RUN to sprint — faster, louder, raises Trace.','A/D or arrows · Shift = run'],
         ['HOLD, DON’T TAP','At a glowing spot or terminal, hold SEARCH / HACK until the bar fills.','Hold E'],
         ['HIDE','Reach a door and HIDE. He cannot touch you there.','↓ / S'],
         ['CODE VISION','About 4s on a full charge: nodes lit, Trace +1.5/s.','C · recharges'],
         ['THROW','Trace scrambler — 2 a floor. Cuts Trace, breaks his lock onto a false signal.','F'],
         ['TRACE','Rises with time, searching, sprinting, cameras and CODE.','Esc/P = pause · R = retry']
        ].forEach(function(c){
          var a=el('article','');
          a.appendChild(el('h3','',c[0]));a.appendChild(el('p','',c[1]));
          a.appendChild(el('small','',c[2]));grid.appendChild(a);
        });
        boxIn.appendChild(grid);
        briefClose=btn('btn primary b2i-howtoClose','▶ BACK TO THE FLOOR');
        boxIn.appendChild(briefClose);brief.appendChild(boxIn);
      }
      brief.setAttribute('role','dialog');brief.setAttribute('aria-modal','true');
      game.appendChild(brief);
    })();

    var keys={},touch={l:false,r:false,s:false,spr:false,jx:0,jy:0},holdPointers={};
    var paused=false,howtoOpen=false,howtoWasPaused=false;
    var stopped=false,raf=null,last=0,explained=false,heard={};
    var msgT=0,phoneT=0,phoneQueue=[],sized=false;

    function clearInput(){
      keys={};touch.l=touch.r=touch.s=touch.spr=false;touch.jx=touch.jy=0;holdPointers={};
      [tSpr,tS].forEach(function(b){b.classList.remove('held');});
    }
    /* Board 1's resizeGame, number for number */
    function resize(){
      var r=wrap.getBoundingClientRect?wrap.getBoundingClientRect():{width:960,height:420};
      var w=Math.max(300,Math.floor(r.width)),h=Math.max(260,Math.floor(r.height));
      var dpr=Math.min(2,root.devicePixelRatio||1);
      cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
      var g=cv.getContext&&cv.getContext('2d');
      if(g&&g.setTransform)g.setTransform(dpr,0,0,dpr,0,0);
      V.w=w;V.h=h;V.floor=h-64;V.dpr=dpr;
    }
    function flashUi(text,color){
      msg.textContent=text;msg.style.color=color||'var(--green)';msgT=3.4;
    }
    function phoneCtx(){return {floorNo:S.level.floorNo,floorName:S.level.short,
      trace:S.trace,objective:S.level.objective,runner:S.runner};}
    function showPhone(){
      var m=phoneQueue.shift();
      if(!m){phoneHud.classList.add('hidden');phoneT=0;return;}
      phoneFrom.textContent='OPERATOR · TRACE '+Math.floor(S.trace)+'%';
      phoneBody.textContent=m;
      phoneHud.classList.remove('hidden');phoneT=5.6;
      if(window.OperatorHud)OperatorHud.pulse(phoneHud);
    }
    function sendPhone(event,urgent){
      var text=root.JackPhone&&root.JackPhone.lineFor?
        root.JackPhone.lineFor(event,phoneCtx()):null;
      if(!text)return; /* v256: illusion beats text-only */
      if(urgent){
        /* v277 immediate info = Operator text on capability phone */
        phoneQueue=[];phoneHud.classList.add('hidden');phoneT=0;
        if(root.XtrixCapabilityHud&&root.XtrixCapabilityHud.text)
          root.XtrixCapabilityHud.text(text);
        else{phoneQueue=[text];showPhone();}
        return;}
      if(phoneQueue.length>=2)phoneQueue.shift();
      phoneQueue.push(text);
      if(!phoneT)showPhone();
    }
    /* v302 D.L.: Act 2 illusion beginning is where the Operator
       speaks audio - approved Latina female 911-Operator tone.
       Text on her HUD is exactly what she says; no phone TEXT copy. */
    function beginOperator(){
      phoneQueue=[ACT2_START_LINE];phoneT=0;showPhone();
      phoneT=13.2; /* approved clip is 12.6s; keep her words up with it */
      if(root.XtrixOpVoice)root.XtrixOpVoice.speak('fAct2Start',{urgent:true});
    }
    phoneHud.addEventListener('pointerdown',function(e){
      if(e&&e.preventDefault)e.preventDefault();showPhone();});
    function drainEvents(){
      S.events.splice(0).forEach(function(ev){
        if(ev.flash!=null)flashUi(ev.flash,ev.color);
        else if(ev.phone)sendPhone(ev.phone,ev.urgent);
        else if(ev.engine==='noise')flashUi('NOISE','var(--amber)');
        else if(ev.engine==='noDecoys')flashUi('NO SCRAMBLERS','var(--amber)');
    else if(ev.engine==='scrambled')flashUi('TRACE SCRAMBLED','var(--green)');
        else if(ev.engine==='codeOn')flashUi('CODE VISION','var(--green)');
        else if(ev.engine==='codeRecharging')flashUi('CODE VISION RECHARGING','var(--amber)');
        else if(ev.engine==='codeLow')sendPhone('codeLow');
        else if(ev.engine==='found')flashUi('⚠ FOUND — RUN / HIDE','var(--red)');
      });
    }
    function paintHud(){
      var P=S.player;
      objText.textContent=objectiveDone(S)?S.level.doneText:S.level.findText;
      objList.textContent=(objectiveDone(S)?'▣ ':'▢ ')+'⚡'+
        Math.min(S.hacks,S.terms.length)+'/'+S.terms.length+' ◉'+S.throws;
      traceBar.style.width=S.trace+'%';
      tracePct.textContent=Math.floor(S.trace)+'%'+(S.hunted?' ⚠':(S.onCam?' CAM':''));
      codeBar.style.width=S.code.charge+'%';
      tC.classList.toggle('held',S.code.on);
      var interact=S.phase==='run'?nearInteract(S):{spot:null,term:null};
      tS.classList.toggle('ready',!!(interact.spot||interact.term));
      tS.textContent=interact.term?'HACK':'SEARCH';
      tH.classList.toggle('ready',S.phase==='run'&&!!nearestHide(S)&&!P.hidden);
      if(P.searching||P.searchP>0){
        searchWrap.classList.remove('hidden');
        if(P.searching)searchLabel.textContent=P.term?'HACKING…':'SEARCHING…';
        searchBar.style.width=Math.min(100,P.searchP*100)+'%';
      }else searchWrap.classList.add('hidden');
      if((P.searching&&P.term)||S.termResult){
        var steps=['> handshake MERIDIAN.SYS … ok','> spoofing badge id … ok',
          '> trace route found: '+Math.floor(S.trace)+'%','> burning route …',
          '> writing false signal …'];
        var n=S.termResult?steps.length:
          Math.max(1,Math.ceil(P.searchP*steps.length));
        termLog.textContent=steps.slice(0,n).join('\n')+
          (S.termResult?'\n> '+S.termResult:'');
        termBar.style.width=Math.min(100,(S.termResult?1:P.searchP)*100)+'%';
        termHud.classList.remove('hidden');
      }else termHud.classList.add('hidden');
    }
    function setPaused(on){
      if(stopped||explained||S.phase==='done')on=false;
      paused=!!on;clearInput();
      if(paused&&root.XtrixOpVoice)root.XtrixOpVoice.stop();
      pauseMenu.classList.toggle('hidden',!paused||howtoOpen);
    }
    function openHowto(){
      if(howtoOpen||stopped||explained||S.phase==='done')return;
      howtoWasPaused=paused;
      howtoOpen=true;paused=true;clearInput();
      if(root.XtrixOpVoice)root.XtrixOpVoice.stop();
      howtoBtn.classList.remove('howto-cue');
      pauseMenu.classList.add('hidden'); /* one dialog at a time */
      brief.classList.remove('hidden');
      if(briefClose.focus)briefClose.focus();
    }
    function closeHowto(){
      if(!howtoOpen)return;
      howtoOpen=false;brief.classList.add('hidden');
      paused=howtoWasPaused;
      pauseMenu.classList.toggle('hidden',!paused);
    }
    function restart(){
      if(stopped||explained)return;
      S=create({runner:opts.runner,reduced:reduced});
      heard={};phoneQueue=[];phoneT=0;phoneHud.classList.add('hidden');
      howtoOpen=false;brief.classList.add('hidden');
      paused=false;pauseMenu.classList.add('hidden');clearInput();
      flashUi(S.level.name.toUpperCase(),'var(--green)');
      beginOperator();paintHud();render();
    }
    function dispose(){
      stopped=true;
      if(root.XtrixOpVoice)root.XtrixOpVoice.stop(); /* voice never carries out of Act 2 */
      if(raf&&root.cancelAnimationFrame)root.cancelAnimationFrame(raf);
      if(doc.removeEventListener){
        doc.removeEventListener('keydown',kd);doc.removeEventListener('keyup',ku);
        doc.removeEventListener('visibilitychange',onVis);
      }
      if(root.removeEventListener){
        root.removeEventListener('resize',onResize);
        root.removeEventListener('blur',clearInput);
      }
      if(active===handle)active=null;
    }
    function exit(){dispose();if(opts.onExit)opts.onExit();}
    pauseBtn.addEventListener('click',function(){setPaused(!paused);});
    resumeBtn.addEventListener('click',function(){setPaused(false);});
    restartBtn.addEventListener('click',restart);
    pauseRestart.addEventListener('click',restart);
    exitBtn.addEventListener('click',exit);
    pauseQuit.addEventListener('click',exit);
    howtoBtn.addEventListener('click',openHowto);
    pauseHowto.addEventListener('click',openHowto);
    briefClose.addEventListener('click',closeHowto);
    brief.addEventListener('click',function(e){if(e&&e.target===brief)closeHowto();});

    /* js/controls.js, mirrored: pointer capture per finger, a hold
       survives another finger lifting, taps fire on pointerdown and
       swallow only the click right after it. */
    function bindHold(b,prop){
      function on(e){if(e&&e.preventDefault)e.preventDefault();
        try{b.setPointerCapture(e.pointerId);}catch(err){}
        (holdPointers[prop]||(holdPointers[prop]={}))[e&&e.pointerId]=true;
        touch[prop]=true;b.classList.add('held');}
      function off(e){var m=holdPointers[prop];
        if(m&&e&&e.pointerId!=null)delete m[e.pointerId];
        if(m&&Object.keys(m).length)return;
        touch[prop]=false;b.classList.remove('held');}
      b.addEventListener('pointerdown',on);
      b.addEventListener('pointerup',off);
      b.addEventListener('pointercancel',off);
      b.addEventListener('lostpointercapture',off);
    }
    function bindTap(b,fn){
      var lastDown=0;
      b.addEventListener('pointerdown',function(e){
        if(e&&e.preventDefault)e.preventDefault();lastDown=Date.now();fn();});
      b.addEventListener('click',function(){
        if(Date.now()-lastDown<600)return;fn();});
    }
    bindHold(tS,'s');bindHold(tSpr,'spr');
    if(root.XtrixMove)XtrixMove.attach(tJoy,{
      onVector:function(x,y){touch.jx=x;touch.jy=y;},
      onDash:function(x,y){if(x&&!paused&&S.phase==='run'&&E())E().dashPlayer(S,x,0);}});
    bindTap(tH,function(){if(!paused){toggleHide(S);drainEvents();paintHud();}});
    bindTap(tT,function(){if(!paused){throwDecoy(S);drainEvents();paintHud();}});
    bindTap(tC,function(){if(!paused){toggleCode(S);drainEvents();paintHud();}});

    function kd(e){
      if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||''))return;
      if(stopped||explained)return;
      if(howtoOpen){
        if(e.key==='Tab')return;
        if((e.key==='Enter'||e.key===' ')&&e.target===briefClose)return;
        if(e.preventDefault)e.preventDefault();
        if(e.key==='Escape'||e.code==='KeyP'||e.code==='KeyH')closeHowto();
        return; /* nothing restarts or moves behind the briefing */
      }
      if(e.key==='Escape'||e.code==='KeyP'){
        if(!e.repeat)setPaused(!paused);return;
      }
      if(e.code==='KeyR'&&!e.repeat){restart();return;}
      if(paused)return;
      keys[e.code]=true;
      if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space'].indexOf(e.code)>=0&&
        e.preventDefault)e.preventDefault();
      if(e.code==='KeyH'&&!e.repeat)toggleHide(S);
      if(e.code==='KeyF'&&!e.repeat)throwDecoy(S);
      if((e.code==='KeyC'||e.code==='KeyV')&&!e.repeat)toggleCode(S);
      drainEvents();paintHud();
    }
    function ku(e){keys[e.code]=false;}
    function onResize(){if(!stopped){resize();render();}}
    function onVis(){if(doc.hidden){clearInput();if(S.phase!=='done')setPaused(true);}}
    doc.addEventListener('keydown',kd);doc.addEventListener('keyup',ku);
    doc.addEventListener('visibilitychange',onVis);
    if(root.addEventListener){
      root.addEventListener('resize',onResize);
      root.addEventListener('blur',clearInput);
    }
    function readInput(){
      /* Illusion plays as Board 1: left/right only (D.L.). */
      var mv=0,my=0;
      if(keys.ArrowLeft||keys.KeyA)mv-=1;
      if(keys.ArrowRight||keys.KeyD)mv+=1;
      if(!mv)mv=touch.jx||0;
      return {mv:mv,my:my,sprint:!!(keys.ShiftLeft||keys.ShiftRight||touch.spr),
        search:!!(keys.KeyE||touch.s)};
    }
    function rotateBlocking(){
      return !!(root.getComputedStyle&&
        root.getComputedStyle(rotate).display!=='none');
    }
    function explain(){
      if(explained)return;explained=true;
      if(raf&&root.cancelAnimationFrame)root.cancelAnimationFrame(raf);
      hud.classList.add('hidden');controls.classList.add('hidden');
      howtoBtn.classList.add('hidden');phoneHud.classList.add('hidden');
      codeWrap.classList.add('hidden');searchWrap.classList.add('hidden');
      termHud.classList.add('hidden');pauseMenu.classList.add('hidden');
      brief.classList.add('hidden');
      render(); /* the code rain stays behind the card */
      var i=0,card=el('div','b2-ill-operator');
      card.appendChild(el('span','','☎ OPERATOR'));
      var p=el('p','',LINES[0]);card.appendChild(p);
      var next=btn('b2-primary','NEXT ▶');card.appendChild(next);
      game.appendChild(card);sfx('phone');
      var finished=false;
      function advance(){
        if(finished)return;
        i++;sfx('click');
        if(i>=LINES.length){
          /* preserveFlag (admin developer replay): the real seen
             flag stays exactly as it was, seen or not. Normal
             first entry marks it here, when the Operator finishes. */
          finished=true;if(!opts.preserveFlag)markSeen();dispose();
          if(opts.onDone)opts.onDone();return;
        }
        p.textContent=LINES[i];
        next.textContent=i===LINES.length-1?'THE CHAIR ▶':'NEXT ▶';
      }
      next.addEventListener('click',advance);
      card.addEventListener('click',function(e){
        if(e&&e.target===next)return;advance();});
    }
    function render(){
      var g=cv.getContext&&cv.getContext('2d');if(!g)return;
      drawScene(g,S,V);
      if(S.phase==='glitch')flashUi('⚠ —','var(--red)');
      else if(S.phase==='close')flashUi('⚠ AGENT','var(--red)');
    }
    function frame(ts){
      if(stopped)return;
      if(!sized){sized=true;resize();}
      if(rotateBlocking()||paused||(root.XtrixGamepad&&root.XtrixGamepad.isOpen&&root.XtrixGamepad.isOpen())||(root.XtrixCapabilityHud&&root.XtrixCapabilityHud.isOpen())){last=ts;
        raf=root.requestAnimationFrame?root.requestAnimationFrame(frame):null;return;}
      var dt=last?Math.min(0.05,(ts-last)/1000):0.016;last=ts;
      if(msgT>0){msgT-=dt;if(msgT<=0&&S.phase==='run')msg.textContent='';}
      if(phoneT>0){phoneT-=dt;if(phoneT<=0)showPhone();}
      var before=S.phase;
      step(S,readInput(),dt);drainEvents();
      if(S.phase!==before&&!heard[S.phase]){heard[S.phase]=true;
        if(S.phase!=='run'){clearInput();phoneQueue=[];phoneT=0;
          phoneHud.classList.add('hidden');}
        sfx(S.phase==='glitch'?'agent':S.phase==='code'?'code':
          S.phase==='freeze'?'hide':'warn');}
      paintHud();render();
      if(S.phase==='done'){explain();return;}
      raf=root.requestAnimationFrame?root.requestAnimationFrame(frame):null;
    }
    resize();
    flashUi(S.level.name.toUpperCase(),'var(--green)');
    beginOperator();
    paintHud();render();
    if(root.requestAnimationFrame)raf=root.requestAnimationFrame(frame);
    var handle={get state(){return S;},stop:dispose,explain:explain,
      view:V,resize:resize,restart:restart,
      paused:function(){return paused;},
      howtoOpen:function(){return howtoOpen;}};
    active=handle;
    return handle;
  };

  /* ---------- renderer: Board 1's office ----------
     The city-window office from js/game.js (walls, windows and
     skyline, light cones, room labels, doors, terminals, cameras,
     painted props, escape phone, elevator, CODE field, prompts,
     foreground, vignette), parameterised on the illusion state and
     the live view instead of game.js globals. Floors 2-4 themes
     are not copied: this floor is floor 1. */
  function ph(a,b){var x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x);}
  var CITY_LAYERS=[
    {f:.06,bw:54,min:.34,rng:.30,s:1,col:'#0a2214',win:0},
    {f:.14,bw:44,min:.26,rng:.34,s:2,col:'#0d2e1c',win:1},
    {f:.28,bw:38,min:.18,rng:.40,s:3,col:'#103a24',win:2}];
  var WORKER_LOOKS=[
    {coat:'#31435a',pants:'#1c2126',skin:'#e0ac82',hair:'#241a12'},
    {coat:'#59323a',pants:'#241c1e',skin:'#8a5a3b',hair:'#0d0d0d'},
    {coat:'#3d4a42',pants:'#20261f',skin:'#d9b08c',hair:'#4a3421'},
    {coat:'#5a4632',pants:'#262019',skin:'#6e452a',hair:'#0d0d0d'},
    {coat:'#39413a',pants:'#1a1e1a',skin:'#e8c39a',hair:'#6b6b6b'},
    {coat:'#2c3e50',pants:'#181d24',skin:'#c98e64',hair:'#1a120b'},
    {coat:'#4a3a5a',pants:'#201a26',skin:'#e0ac82',hair:'#0d0d0d'}];
  function drawCity(gx,cam,t,x0,y0,w,h,idx){
    gx.save();gx.beginPath();gx.rect(x0,y0,w,h);gx.clip();
    var sg=gx.createLinearGradient(0,y0,0,y0+h);
    sg.addColorStop(0,'#010703');sg.addColorStop(.6,'#082414');sg.addColorStop(1,'#14502c');
    gx.fillStyle=sg;gx.fillRect(x0,y0,w,h);
    for(var k=0;k<16;k++){
      var stx=x0+((((k*53)-cam*.02)%w)+w)%w,sty=y0+4+((k*29)%Math.floor(h*.45));
      gx.fillStyle='rgba(214,255,224,'+(.25+.35*Math.abs(Math.sin(t*1.6+k)))+')';
      gx.fillRect(stx,sty,1.5,1.5);
    }
    if(idx%3===1){
      var mx=x0+w*.68-((cam*.03)%20),my=y0+h*.2;
      var mg=gx.createRadialGradient(mx,my,2,mx,my,34);
      mg.addColorStop(0,'rgba(214,255,224,.35)');mg.addColorStop(1,'rgba(214,255,224,0)');
      gx.fillStyle=mg;gx.fillRect(mx-34,my-34,68,68);
      gx.fillStyle='#d6ffe0';gx.beginPath();gx.arc(mx,my,11,0,7);gx.fill();
      gx.fillStyle='rgba(8,36,20,.35)';
      gx.beginPath();gx.arc(mx-3,my-2,3,0,7);gx.fill();
      gx.beginPath();gx.arc(mx+4,my+3,2,0,7);gx.fill();
    }
    for(var li=0;li<CITY_LAYERS.length;li++){
      var L=CITY_LAYERS[li],off=cam*L.f;
      var i0=Math.floor((x0+off)/L.bw)-1,i1=Math.floor((x0+w+off)/L.bw)+1;
      for(var i=i0;i<=i1;i++){
        var hh=ph(i,L.s),bh=h*(L.min+L.rng*hh),bx=i*L.bw-off,by=y0+h-bh;
        gx.fillStyle=L.col;gx.fillRect(bx,by,L.bw-3,bh);
        if(L.win){
          for(var wy=by+7;wy<y0+h-5;wy+=L.win===2?9:11){
            for(var wx2=bx+4;wx2<bx+L.bw-9;wx2+=L.win===2?8:10){
              var hv=ph(wx2*.37+i,wy*.21+L.s);
              if(hv>.55&&!(hv>.96&&Math.sin(t*3+hv*50)>0)){
                gx.fillStyle=hv>.93?'rgba(255,179,64,.55)':
                  'rgba(70,255,122,'+(L.win===2?.5:.3)+')';
                gx.fillRect(wx2,wy,3,L.win===2?4:3);
              }
            }
          }
        }
        if(hh>.78){
          gx.fillStyle=L.col;gx.fillRect(bx+L.bw/2-2,by-14,2,14);
          gx.fillStyle=Math.floor(t*1.3+i)%2?'#ff3b30':'#5a1410';
          gx.fillRect(bx+L.bw/2-3,by-17,4,4);
        }
      }
    }
    var hz=gx.createLinearGradient(0,y0+h*.55,0,y0+h);
    hz.addColorStop(0,'rgba(70,255,122,0)');hz.addColorStop(1,'rgba(70,255,122,.16)');
    gx.fillStyle=hz;gx.fillRect(x0,y0+h*.55,w,h*.45);
    gx.restore();
  }
  function propSprite(gx,name,cx,bottom,h,maxW){
    var img=sprite(root.XtrixPropSprites&&root.XtrixPropSprites[name]);
    if(!img||img._failed||!img.complete||!img.naturalWidth)return false;
    var w=h*img.naturalWidth/img.naturalHeight;
    if(maxW&&w>maxW)w=maxW;
    gx.drawImage(img,cx-w/2,bottom-h,w,h);
    return true;
  }
  function drawProp(gx,S,V,s,cam,t){
    var FLOOR=V.floor,x=s.x-cam;if(x<-70||x>V.w+70)return;
    gx.save();gx.translate(x,FLOOR);
    gx.fillStyle='rgba(0,0,0,.16)';gx.beginPath();gx.ellipse(0,5,38,7,0,0,7);gx.fill();
    gx.fillStyle='rgba(0,0,0,.4)';gx.beginPath();gx.ellipse(0,4,30,5,0,0,7);gx.fill();
    if(s.kind==='desk'){
      gx.fillStyle='#3a3f3a';gx.fillRect(-30,-44,60,8);gx.fillRect(-27,-36,6,36);gx.fillRect(21,-36,6,36);
      gx.fillStyle='#101812';gx.fillRect(-13,-66,26,17);gx.strokeStyle='#2f5a38';gx.strokeRect(-13,-66,26,17);
      gx.fillStyle='#46ff7a';gx.fillRect(-10,-63,20,2);gx.fillRect(-10,-58,13,2);
      gx.fillStyle='#565e56';gx.fillRect(14,-52,12,8);gx.strokeStyle='#222';gx.strokeRect(14,-52,12,8);
    }else if(s.kind==='copier'){
      gx.fillStyle='#9aa39a';gx.fillRect(-24,-58,48,40);gx.fillStyle='#788078';gx.fillRect(-24,-58,48,10);
      gx.fillStyle='#cfe6d3';gx.fillRect(-17,-46,34,7);gx.fillStyle='#2b332b';gx.fillRect(-17,-30,34,4);
      gx.fillStyle='#46ff7a';gx.fillRect(15,-55,5,3);
    }else if(s.kind==='cabinet'){
      gx.fillStyle='#4a524a';gx.fillRect(-20,-84,40,84);
      gx.strokeStyle='#20261f';
      for(var i=0;i<4;i++){gx.strokeRect(-16,-80+i*20,32,16);
        gx.fillStyle='#20261f';gx.fillRect(-4,-72+i*20,8,3);}
    }else if(s.kind==='safe'){
      gx.fillStyle='#23282a';gx.fillRect(-22,-62,44,62);gx.strokeStyle='#4a555a';gx.strokeRect(-18,-58,36,54);
      gx.beginPath();gx.arc(0,-34,9,0,7);gx.stroke();gx.fillStyle='#ffb340';gx.fillRect(-2,-56,4,4);
    }else if(s.kind==='plant'){
      gx.fillStyle='#6b4a2f';gx.fillRect(-13,-22,26,22);
      gx.strokeStyle='#2e8b47';gx.lineWidth=3;
      for(var j=-2;j<=2;j++){gx.beginPath();gx.moveTo(0,-22);
        gx.quadraticCurveTo(j*7,-44,j*11,-56-Math.abs(j)*2);gx.stroke();}
    }else if(s.kind==='server'){
      gx.fillStyle='#141a16';gx.fillRect(-24,-96,48,96);gx.strokeStyle='#2f5a38';gx.strokeRect(-24,-96,48,96);
      for(var r=0;r<6;r++){gx.fillStyle=(Math.floor(t*2)+r)%3?'#1d7a38':'#46ff7a';
        gx.fillRect(-18,-88+r*15,5,5);gx.fillStyle='#223528';gx.fillRect(-9,-88+r*15,26,3);}
    }else if(s.kind==='locker'){
      gx.fillStyle='#3d4a42';gx.fillRect(-24,-88,48,88);
      gx.strokeStyle='#1c231e';gx.strokeRect(-20,-84,18,80);gx.strokeRect(2,-84,18,80);
      gx.fillStyle='#141a16';gx.fillRect(-16,-76,10,3);gx.fillRect(6,-76,10,3);
    }else{
      gx.fillStyle='#39413a';for(var b=0;b<3;b++)gx.fillRect(-30,-30-b*24,60,5);
      gx.fillStyle='#5a4632';gx.fillRect(-26,-52,16,20);
      gx.fillStyle='#31435a';gx.fillRect(-4,-76,18,20);
      gx.fillStyle='#59323a';gx.fillRect(12,-52,14,20);
    }
    gx.fillStyle='rgba(255,255,255,.13)';gx.fillRect(-30,-97,60,2);
    if(s.searched){gx.fillStyle='rgba(0,0,0,.38)';gx.fillRect(-32,-98,64,98);}
    gx.restore();
    if(s.searched){
      gx.fillStyle='rgba(140,160,145,.75)';gx.font='10px monospace';gx.textAlign='center';
      gx.fillText('✓',x,FLOOR-104);
    }else{
      var bob=Math.sin(t*3+s.x)*3;
      gx.fillStyle='rgba(70,255,122,'+(0.16+0.1*Math.sin(t*3+s.x))+')';
      gx.beginPath();gx.arc(x,FLOOR-112+bob,13,0,7);gx.fill();
      gx.fillStyle='#46ff7a';gx.save();gx.translate(x,FLOOR-112+bob);
      gx.rotate(Math.PI/4);gx.fillRect(-4,-4,8,8);gx.restore();
    }
  }
  function drawOffice(gx,S,V,cam,t){
    var LV=S.level,WORLD=S.world,GW=V.w,GH=V.h,FLOOR=V.floor;
    var TH=LV.theme||{wall:'#0c1610',wall2:'#16281a',floor:'#1c261d',
      accent:'#46ff7a',light:'rgba(210,255,220,.16)'};
    var grd=gx.createLinearGradient(0,0,0,GH);
    grd.addColorStop(0,TH.wall);grd.addColorStop(.72,TH.wall2);grd.addColorStop(1,'#0a0f0b');
    gx.fillStyle=grd;gx.fillRect(0,0,GW,GH);
    gx.strokeStyle='rgba(0,0,0,.28)';gx.lineWidth=1;
    for(var wp=-((cam*.92)%190);wp<GW;wp+=190){
      gx.beginPath();gx.moveTo(wp,0);gx.lineTo(wp,FLOOR);gx.stroke();}
    gx.strokeStyle='rgba(255,255,255,.045)';
    for(var wp2=-((cam*.92)%190)+2;wp2<GW;wp2+=190){
      gx.beginPath();gx.moveTo(wp2,0);gx.lineTo(wp2,FLOOR);gx.stroke();}
    gx.fillStyle='rgba(0,0,0,.5)';gx.fillRect(0,FLOOR-10,GW,10);
    gx.globalAlpha=.35;gx.fillStyle=TH.accent;gx.fillRect(0,FLOOR-11,GW,1);gx.globalAlpha=1;
    var csh=gx.createLinearGradient(0,0,0,54);
    csh.addColorStop(0,'rgba(0,0,0,.55)');csh.addColorStop(1,'rgba(0,0,0,0)');
    gx.fillStyle=csh;gx.fillRect(0,0,GW,54);
    for(var wx=80;wx<WORLD;wx+=380){
      var sx=wx-cam;if(sx<-340||sx>GW+40)continue;
      var wh=Math.max(120,FLOOR-168);
      drawCity(gx,cam,t,sx,40,220,wh,Math.round(wx/380));
      gx.fillStyle='rgba(70,255,122,.3)';
      for(var cd=0;cd<10;cd++){var cx=sx+8+((cd*67)%200),
        cy=48+((cd*41+Math.floor(t*22)*(cd+2))%(wh-16));gx.fillRect(cx,cy,2,7);}
      gx.fillStyle='rgba(255,255,255,.035)';gx.beginPath();
      gx.moveTo(sx,40);gx.lineTo(sx+90,40);gx.lineTo(sx+20,40+wh);
      gx.lineTo(sx,40+wh);gx.closePath();gx.fill();
      gx.strokeStyle=TH.accent;gx.globalAlpha=.55;gx.lineWidth=2;
      gx.strokeRect(sx,40,220,wh);
      gx.beginPath();gx.moveTo(sx+110,40);gx.lineTo(sx+110,40+wh);gx.stroke();
      gx.globalAlpha=1;
      gx.fillStyle='#1b2a1f';gx.fillRect(sx-6,40+wh,232,6);
      var shaft=gx.createLinearGradient(0,40+wh,0,FLOOR+18);
      shaft.addColorStop(0,'rgba(160,255,190,.06)');
      shaft.addColorStop(1,'rgba(160,255,190,0)');
      gx.fillStyle=shaft;gx.beginPath();
      gx.moveTo(sx+18,40+wh);gx.lineTo(sx+190,40+wh);
      gx.lineTo(sx+256,FLOOR+18);gx.lineTo(sx+52,FLOOR+18);gx.closePath();gx.fill();
    }
    for(var lx=40;lx<WORLD;lx+=300){
      var lsx=lx-cam;if(lsx<-220||lsx>GW+220)continue;
      var cone=gx.createLinearGradient(0,22,0,FLOOR);
      cone.addColorStop(0,TH.light);cone.addColorStop(1,'rgba(0,0,0,0)');
      gx.fillStyle=cone;gx.beginPath();
      gx.moveTo(lsx,22);gx.lineTo(lsx+120,22);gx.lineTo(lsx+190,FLOOR);
      gx.lineTo(lsx-70,FLOOR);gx.closePath();gx.fill();
      gx.fillStyle=TH.light;gx.beginPath();
      gx.ellipse(lsx+60,FLOOR+16,110,13,0,0,7);gx.fill();
      gx.fillRect(lsx,16,120,6);
      gx.fillStyle='rgba(255,255,255,.5)';gx.fillRect(lsx+4,17,112,2);
      gx.fillStyle='rgba(230,255,238,.35)';
      for(var dm=0;dm<7;dm++){
        var dmx=lsx+14+((dm*53+lx)%96)+Math.sin(t*.7+dm*1.7+lx)*5,
          dmy=34+((dm*61+Math.floor(t*9)*(dm%3+1))%Math.max(1,FLOOR-70));
        gx.fillRect(dmx,dmy,1.6,1.6);}
    }
    var sheen=gx.createLinearGradient(0,FLOOR,0,GH);
    sheen.addColorStop(0,'rgba(255,255,255,.07)');
    sheen.addColorStop(.4,'rgba(255,255,255,0)');
    sheen.addColorStop(1,'rgba(0,0,0,.35)');
    gx.fillStyle=sheen;gx.fillRect(0,FLOOR,GW,GH-FLOOR);
    gx.font='11px monospace';gx.textAlign='left';
    (LV.rooms||[]).forEach(function(room){
      var rx=room[0]-cam;if(rx<=-160||rx>=GW)return;
      gx.fillStyle='rgba(0,0,0,.45)';
      gx.fillRect(rx-5,FLOOR-100,((gx.measureText(room[1])||{}).width||70)+10,16);
      gx.globalAlpha=.8;gx.fillStyle=TH.accent;
      gx.fillRect(rx-5,FLOOR-100,2,16);gx.globalAlpha=1;
      gx.fillStyle='rgba(214,255,224,.8)';gx.fillText(room[1],rx,FLOOR-88);
    });
    gx.fillStyle=TH.floor;gx.fillRect(0,FLOOR,GW,GH-FLOOR);
    gx.globalAlpha=.5;gx.fillStyle=TH.accent;gx.fillRect(0,FLOOR,GW,2);gx.globalAlpha=1;
    gx.strokeStyle='rgba(0,0,0,.35)';
    for(var fx=-((cam)%90);fx<GW;fx+=90){
      gx.beginPath();gx.moveTo(fx,FLOOR+4);gx.lineTo(fx-14,GH);gx.stroke();}
    /* hide doors: the Runner is BEHIND the occupied one */
    S.hides.forEach(function(hide){
      var hx=hide.x-cam;if(hx<-70||hx>GW+70)return;
      var occupied=S.player.hidden&&Math.abs(S.player.x-hide.x)<4;
      if(propSprite(gx,'hideDoorOffice',hx,FLOOR+14,168,100)){
        if(occupied){gx.strokeStyle='#46ff7a';gx.lineWidth=2;
          gx.strokeRect(hx-38,FLOOR-152,76,166);gx.lineWidth=1;}
      }else{
        gx.fillStyle='rgba(0,0,0,.45)';gx.fillRect(hx-36,FLOOR-150,72,164);
        gx.fillStyle=TH.wall2;gx.fillRect(hx-33,FLOOR-148,66,162);
        gx.strokeStyle=occupied?'#46ff7a':TH.accent;
        gx.globalAlpha=occupied?1:.45;gx.lineWidth=occupied?2:1;
        gx.strokeRect(hx-33,FLOOR-148,66,162);gx.globalAlpha=1;gx.lineWidth=1;
        gx.fillStyle=TH.wall;gx.fillRect(hx-27,FLOOR-142,54,156);
        gx.strokeStyle='rgba(0,0,0,.6)';
        gx.strokeRect(hx-20,FLOOR-134,40,52);gx.strokeRect(hx-20,FLOOR-72,40,58);
        gx.strokeStyle='rgba(255,255,255,.10)';
        gx.strokeRect(hx-19,FLOOR-133,38,50);gx.strokeRect(hx-19,FLOOR-71,38,56);
        gx.fillStyle=occupied?'#46ff7a':'#9db8a3';
        gx.beginPath();gx.arc(hx+19,FLOOR-76,3.5,0,7);gx.fill();
        gx.fillRect(hx+19,FLOOR-77.5,8,3);
      }
      if(occupied){gx.fillStyle='rgba(70,255,122,.75)';
        gx.fillRect(hx-27,FLOOR+12,54,2);}
      else{gx.fillStyle='rgba(157,184,163,.8)';gx.font='10px monospace';
        gx.textAlign='center';gx.fillText('↓',hx,FLOOR-158);}
    });
    S.terms.forEach(function(term){
      var tx=term.x-cam;if(tx<-70||tx>GW+70)return;
      gx.save();gx.translate(tx,FLOOR);
      gx.fillStyle='rgba(0,0,0,.4)';
      gx.beginPath();gx.ellipse(0,4,24,5,0,0,7);gx.fill();
      if(!propSprite(gx,term.hacked?'terminalHacked':'terminalActive',0,2,92,58)){
        gx.fillStyle='#2c352e';gx.fillRect(-20,-40,40,6);gx.fillRect(-3,-34,6,34);
        gx.fillStyle='#0d1710';gx.fillRect(-17,-78,34,36);
        gx.strokeStyle=term.hacked?'#3a4a3e':'#46ff7a';gx.lineWidth=1;
        gx.strokeRect(-17,-78,34,36);
        gx.fillStyle=term.hacked?'#3f5a46':'#46ff7a';
        if(term.hacked){gx.font='9px monospace';gx.textAlign='center';
          gx.fillText('HACKED',0,-56);}
        else{gx.fillRect(-12,-72,24,3);gx.fillRect(-12,-65,16,3);
          gx.fillRect(-12,-58,20,3);}
      }
      gx.restore();
      if(!term.hacked){gx.fillStyle='rgba(157,184,163,.85)';
        gx.font='10px monospace';gx.textAlign='center';
        gx.fillText('⚡',tx,FLOOR-92);}
    });
    S.cameras.forEach(function(c){
      var cmx=c.x-cam;if(cmx<-240||cmx>GW+240)return;
      var ctr=c.x+Math.sin(t*0.7+c.ph)*150-cam;
      gx.fillStyle='rgba(255,80,50,.07)';
      gx.beginPath();gx.moveTo(cmx,30);gx.lineTo(ctr-78,FLOOR);
      gx.lineTo(ctr+78,FLOOR);gx.closePath();gx.fill();
      if(!propSprite(gx,'cameraCeiling',cmx,44,42,52)){
        gx.fillStyle='#22282a';gx.fillRect(cmx-11,14,22,13);}
      gx.fillStyle=(Math.floor(t*2)%2)?'#ff3b30':'#7a1d16';
      gx.beginPath();gx.arc(cmx,33,3,0,7);gx.fill();
      gx.fillStyle='rgba(255,120,100,.75)';gx.font='9px monospace';
      gx.textAlign='center';gx.fillText('CAM',cmx,10);
    });
    S.spots.forEach(function(s){drawProp(gx,S,V,s,cam,t);});
    /* escape phone, dark: nobody in here can wake it */
    (function(){
      var x=LV.escapeX-cam;if(x<-90||x>GW+90)return;
      gx.save();gx.translate(x,FLOOR);
      if(!propSprite(gx,'phoneEscapeOff',0,14,142,76)){
        gx.fillStyle='#10160f';gx.fillRect(-24,-118,48,118);
        gx.strokeStyle='#2f5a38';gx.lineWidth=2;gx.strokeRect(-24,-118,48,118);
        gx.fillStyle='#5c7263';gx.font='26px monospace';gx.textAlign='center';
        gx.fillText('☎',0,-66);
      }
      gx.fillStyle='#5c7263';gx.font='9px monospace';gx.textAlign='center';
      gx.fillText('ESCAPE',0,-136);gx.restore();
    })();
    (function(){
      var ex=LV.elevatorX-cam;if(ex<-110||ex>GW+110)return;
      var open=objectiveDone(S);
      if(!propSprite(gx,open?'elevatorOpen':'elevatorClosed',ex,FLOOR+8,214,136)){
        gx.fillStyle='#1b211c';gx.fillRect(ex-42,FLOOR-206,84,206);
        if(open){gx.fillStyle='rgba(70,255,122,.20)';
          gx.fillRect(ex-30,FLOOR-196,60,196);}
        gx.strokeStyle=open?'#46ff7a':'#46544a';gx.lineWidth=2;
        gx.strokeRect(ex-42,FLOOR-206,84,206);
        gx.beginPath();gx.moveTo(ex,FLOOR-206);gx.lineTo(ex,FLOOR);gx.stroke();
      }
      gx.fillStyle=open?'#46ff7a':'#7a5a16';gx.fillRect(ex-3,FLOOR-218,6,6);
      gx.font='10px monospace';gx.textAlign='center';
      gx.fillText(open?'▼ LIFT':'LIFT',ex,FLOOR-228);
    })();
  }
  var CODE_GLYPHS='01アイウエオカキクケコサシスセソZ*+=<>';
  function drawCodeField(gx,S,V,cam,t){
    var GW=V.w,GH=V.h,FLOOR=V.floor;
    gx.fillStyle='#000402';gx.fillRect(0,0,GW,GH);
    gx.font='13px monospace';gx.textAlign='center';
    var cols=Math.ceil(GW/26)+1,rows=Math.ceil(GH/22)+1;
    for(var c=0;c<cols;c++){
      var wx=c+Math.floor(cam/26),speed=30+ph(wx,7)*70;
      for(var r=0;r<rows;r++){
        var y=((r*22+t*speed)%(GH+22))-11;
        gx.fillStyle='rgba(70,255,122,'+(.08+.30*ph(wx,r+Math.floor(t*2)))+')';
        gx.fillText(CODE_GLYPHS[Math.floor(ph(wx*3,r*7+Math.floor(t*3))*
          CODE_GLYPHS.length)%CODE_GLYPHS.length],c*26-(cam%26)+10,y);
      }
    }
    gx.strokeStyle='rgba(70,255,122,.65)';gx.lineWidth=1;
    gx.beginPath();gx.moveTo(0,FLOOR+14);gx.lineTo(GW,FLOOR+14);gx.stroke();
    function node(x,y,col,label,ring){
      var sx=x-cam;if(sx<-60||sx>GW+60)return;
      gx.strokeStyle=col;gx.fillStyle=col;
      if(ring){gx.beginPath();gx.arc(sx,y,15+3*Math.sin(t*5),0,7);gx.stroke();}
      gx.save();gx.translate(sx,y);gx.rotate(Math.PI/4);
      gx.fillRect(-5,-5,10,10);gx.restore();
      gx.beginPath();gx.moveTo(sx,y+8);gx.lineTo(sx,FLOOR+14);gx.stroke();
      gx.font='9px monospace';gx.fillText(label,sx,y-22);gx.font='13px monospace';
    }
    /* every search spot is the same node, and nobody burns bright:
       there is no host in the simulation to find */
    S.spots.forEach(function(s){
      if(!s.searched)node(s.x,FLOOR-52,'rgba(70,255,122,.9)','DATA');});
    S.terms.forEach(function(x){node(x.x,FLOOR-64,
      x.hacked?'rgba(120,150,130,.5)':'#37e0ff',
      x.hacked?'BURNED':'TERMINAL',!x.hacked);});
    S.hides.forEach(function(h){
      node(h.x,FLOOR-70,'rgba(157,184,163,.55)','BLIND SPOT');});
    S.cameras.forEach(function(c2){
      var ctr=c2.x+Math.sin(t*0.7+c2.ph)*150;
      gx.fillStyle='rgba(255,59,48,.10)';
      gx.beginPath();gx.moveTo(c2.x-cam,26);gx.lineTo(ctr-cam-78,FLOOR+14);
      gx.lineTo(ctr-cam+78,FLOOR+14);gx.closePath();gx.fill();
      node(c2.x,30,'#ff3b30','CAM');
    });
    node(S.level.escapeX,FLOOR-80,'#ffb340','ESCAPE ☎',true);
    node(S.level.elevatorX,FLOOR-110,objectiveDone(S)?'#46ff7a':
      'rgba(255,179,64,.7)','ELEVATOR',objectiveDone(S));
  }
  function drawFigure(gx,x,feet,dir,ph2,o){
    gx.save();if(o.alpha!=null)gx.globalAlpha=o.alpha;
    gx.translate(x,feet);gx.scale(dir*(o.scale||1),o.scale||1);
    gx.fillStyle='rgba(0,0,0,.18)';
    gx.beginPath();gx.ellipse(0,6,27,7,0,0,7);gx.fill();
    gx.fillStyle='rgba(0,0,0,.42)';
    gx.beginPath();gx.ellipse(0,5,20,5,0,0,7);gx.fill();
    var cr=o.crouch?12:0;
    var sw=o.moving?Math.sin(ph2)*7:0,sw2=o.moving?Math.sin(ph2+Math.PI)*7:0;
    gx.strokeStyle=o.pants;gx.lineWidth=6;gx.lineCap='round';
    gx.beginPath();gx.moveTo(0,-36+cr);gx.lineTo(sw,-2);
    gx.moveTo(0,-36+cr);gx.lineTo(sw2,-2);gx.stroke();
    gx.fillStyle='#080808';gx.fillRect(sw-2,-4,10,4);gx.fillRect(sw2-2,-4,10,4);
    var sway=o.moving?Math.sin(ph2)*1.6:0;
    gx.fillStyle=o.coat;gx.beginPath();
    gx.moveTo(-8,-80+cr);gx.lineTo(8,-80+cr);gx.lineTo(11+sway,-30+cr);
    gx.lineTo(3,-30+cr);gx.lineTo(0,-58+cr);gx.lineTo(-3,-30+cr);
    gx.lineTo(-11+sway,-30+cr);gx.closePath();gx.fill();
    gx.strokeStyle='rgba(120,255,160,.35)';gx.lineWidth=1;
    gx.beginPath();gx.moveTo(-8,-80+cr);gx.lineTo(-11+sway,-30+cr);gx.stroke();
    if(o.agent){gx.fillStyle='#e9e9e9';gx.fillRect(-2.5,-78+cr,5,20);
      gx.fillStyle='#0d0d0d';gx.fillRect(-1.2,-78+cr,2.4,17);}
    else{gx.fillStyle='#1d2f24';gx.fillRect(-2,-78+cr,4,18);}
    var asw=o.moving?Math.sin(ph2+Math.PI)*5:1;
    gx.strokeStyle=o.coat;gx.lineWidth=5;
    gx.beginPath();gx.moveTo(5,-74+cr);gx.lineTo(8+asw,-47+cr);gx.stroke();
    gx.beginPath();gx.moveTo(-5,-74+cr);gx.lineTo(-8-asw,-47+cr);gx.stroke();
    gx.fillStyle=o.skin;gx.beginPath();gx.arc(1,-90+cr,8,0,7);gx.fill();
    gx.fillStyle=o.hair;gx.beginPath();gx.arc(1,-93+cr,8,Math.PI,0);gx.fill();
    gx.fillRect(-7,-93+cr,16,3);
    if(o.longHair){gx.fillStyle=o.hair;gx.fillRect(-9,-94+cr,7,34);
      gx.beginPath();gx.arc(0,-92+cr,9,Math.PI,0);gx.fill();}
    if(o.accent){gx.fillStyle=o.accent;gx.fillRect(-2,-64+cr,4,3);}
    gx.fillStyle='#040404';gx.fillRect(-5,-91+cr,13,4);
    gx.restore();
  }
  function drawAnchored(gx,d,x,feet,dir,bob,tintKey,tintColor){
    var img=sprite(d);
    if(!img||img._failed||!img.complete||!img.naturalWidth)return false;
    gx.save();gx.translate(x,feet);
    gx.fillStyle='rgba(0,0,0,.18)';
    gx.beginPath();gx.ellipse(0,6,30,7,0,0,7);gx.fill();
    gx.fillStyle='rgba(0,0,0,.45)';
    gx.beginPath();gx.ellipse(0,5,22,5,0,0,7);gx.fill();
    gx.scale(dir<0?-1:1,1);
    var src=tintKey?tinted(tintKey,img,tintColor):img;
    gx.drawImage(src,-d.ax/2,-d.ay/2+(bob||0),
      img.naturalWidth/2,img.naturalHeight/2);
    gx.restore();return true;
  }
  function drawCodeRain(gx,S,V){
    var k=S.reduced?1:Math.min(1,S.phaseT/CODE);
    gx.fillStyle='rgba(1,6,4,'+(0.25+k*0.7)+')';gx.fillRect(0,0,V.w,V.h);
    gx.font='15px monospace';gx.textAlign='left';
    var glyphs='01アイウエオカキクケコサシスセソ';
    for(var col=0;col<Math.ceil(V.w/15);col++){
      var x=col*15+4,speed=140+((col*37)%180);
      var head=(S.phaseT*speed+col*53)%(V.h+220)-60;
      for(var i=0;i<16;i++){
        var y=head-i*16;if(y<-10||y>V.h+10)continue;
        gx.fillStyle=i===0?'rgba(220,255,230,.95)':
          'rgba(70,255,122,'+Math.max(0,0.85-i*0.055)+')';
        gx.fillText(glyphs[(col*7+i*3+Math.floor(S.phaseT*8))%glyphs.length],x,y);
      }
    }
  }
  function drawScene(gx,S,V){
    var t=S.t,P=S.player,GW=V.w,GH=V.h,FLOOR=V.floor;
    var cam=Math.max(0,Math.min(S.world-GW,P.x-GW/2));
    if(S.code.on)drawCodeField(gx,S,V,cam,t);else drawOffice(gx,S,V,cam,t);
    var GROUND=FLOOR+18,BACK=GROUND; /* v307 same ground line both lanes */var pGround=GROUND+((P.laneY==null?13:P.laneY)-13);
    /* v206 Kling illusion reveal: staged three-character sheet
       during freeze, Agents close in and stop before touch.
       Suppresses separate Agent/player bodies while it draws.
       v212: the sheet's Runner is the female Runner only, so it
       plays only for her; a male player keeps his own sprite and
       the separate Agents (D.L.: female popped up for male). */
    var klingReveal=false;
    if(root.XtrixKling&&S.runner==='runnerF'&&
       (S.phase==='freeze'||S.phase==='close')){
      root.XtrixKling.load('illusion-reveal');
      if(S.phase==='freeze')
        klingReveal=root.XtrixKling.ready('illusion-reveal');
    }
    [0,1].forEach(function(lane){
      S.people.forEach(function(w,i){
        if(S.phase==='run'&&w.lane!==lane)return;
        if(S.phase!=='run'&&lane===0)return; /* Agents share the player's line */
        var x=w.x-cam;
        if(x<-90||x>GW+90)return;
        if(w.agent){if(klingReveal)return;
          var pose=S.phase==='glitch'?'transform':(w.moving?'chase':'idle');
          var mf=pose==='chase'&&root.XtrixMotion?
            root.XtrixMotion.frame('agent','chase',w.phase):null;
          var d=mf||(root.XtrixAgentSprites&&
            (root.XtrixAgentSprites[pose]||root.XtrixAgentSprites.idle));
          var jit=S.phase==='glitch'&&!S.reduced?(Math.random()-0.5)*10:0;
          var bob=pose==='chase'?(mf?-Math.abs(Math.sin(w.phase))*0.8:-5-Math.abs(Math.sin(w.phase))*3):0;
          if(!drawAnchored(gx,d,x+jit,GROUND /* v307 Agent feet player line */,w.dir,bob))
            drawFigure(gx,x+jit,GROUND /* v307 Agent feet player line */,w.dir,w.phase,
              {coat:'#101012',pants:'#0c0c0e',skin:'#d9b08c',hair:'#1a1a1a',
               agent:true,moving:w.moving,crouch:false});
          if(S.phase==='glitch'){
            gx.fillStyle='#46ff7a';gx.font='13px monospace';gx.textAlign='center';
            for(var c=0;c<10;c++)
              gx.fillText('01アイウ'[c%5],x+((c*37)%60)-30,GROUND-((c*29)%120));
          }
          return;
        }
        var feet=(w.lane===0?BACK:GROUND)+(w.yOff||0);
        var key=root.XtrixNpc&&root.XtrixNpc.castFor(S.level.id,i);
        /* v259: illusion is Board 1 scale - every NPC at player
           height 114 (back lane 95%), never sprite h (hotel
           guests h=184 drew giant beside the 114 Runner). */
        var h=key&&((root.XtrixNpc&&root.XtrixNpc.BOARD1_H)||114);
        var painted=key&&h&&root.XtrixNpc.draw(gx,key,w.moving?'walk':'idle',
          x,feet,w.dir,h*(w.lane===0?0.95:1),w.lane===0?0.78:0.92,
          S.code.on?'green':null,
          w.moving?-Math.abs(Math.sin(w.phase))*2:0);
        if(!painted){
          var look=WORKER_LOOKS[i%WORKER_LOOKS.length],o={coat:look.coat,
            pants:look.pants,skin:look.skin,hair:look.hair,agent:false,
            moving:w.moving,crouch:false,scale:w.lane===0?1.07:1.13,
            alpha:w.lane===0?0.78:0.92};
          if(S.code.on){o.coat='rgba(20,120,55,.75)';
            o.pants='rgba(12,80,38,.75)';o.skin='rgba(140,255,180,.9)';
            o.hair='rgba(70,255,122,.9)';}
          drawFigure(gx,x,feet,w.dir,w.phase,o);
        }
      });
    });
    if(S.noise){
      var nx=S.noise.x-cam,pr=(t*40)%50;
      gx.strokeStyle='rgba(255,179,64,'+(1-pr/50)+')';gx.lineWidth=2;
      gx.beginPath();gx.arc(nx,GROUND-4,8+pr,0,7);gx.stroke();
      if(!propSprite(gx,'decoy',nx,GROUND+2,14,24)){
        gx.fillStyle='#ffb340';gx.fillRect(nx-4,GROUND-8,8,8);}
    }
    if(S.proj){
      var px=S.proj.x0+(S.proj.x1-S.proj.x0)*S.proj.t-cam,
        py=FLOOR-70-Math.sin(Math.PI*S.proj.t)*90;
      gx.fillStyle='#ffb340';gx.fillRect(px-3,py-3,6,6);
    }
    if(P.hidden){
      /* behind the closed door: no body, only the player's cue */
      if(S.code.on){
        gx.strokeStyle='#37e0ff';gx.fillStyle='#37e0ff';gx.lineWidth=1;
        gx.save();gx.translate(P.x-cam,GROUND-70);gx.rotate(Math.PI/4);
        gx.fillRect(-5,-5,10,10);gx.restore();
        gx.beginPath();gx.arc(P.x-cam,GROUND-70,14+3*Math.sin(t*5),0,7);gx.stroke();
      }
      gx.fillStyle='#46ff7a';gx.font='11px monospace';gx.textAlign='center';
      gx.fillText('HIDDEN',P.x-cam,GROUND-168);
    }else{
      var pose=P.searching?(P.term?'hack':'search'):
        P.sprinting?'run':P.moving?'walk':'idle';
      var set=root.XtrixRunnerSprites&&root.XtrixRunnerSprites[S.runner];
      var mf=(pose==='walk'||pose==='run')&&root.XtrixMotion?
        root.XtrixMotion.frame(S.runner,pose,P.phase):null;
      var bob=mf?-Math.abs(Math.sin(P.phase))*0.8:
        pose==='run'?-5.5-Math.abs(Math.sin(P.phase))*3.6:
        pose==='walk'?-Math.abs(Math.sin(P.phase))*2.4:0;
      if(S.reduced)bob*=0.35;
      var drawn=klingReveal?true:drawAnchored(gx,mf||(set&&(set[pose]||set.idle)),P.x-cam,pGround,
        P.dir,bob,S.code.on?S.runner+':'+(mf?mf._key:pose):null,'rgba(55,224,255,.88)');
      if(!drawn){
        var rl=(root.XtrixCharacters&&root.XtrixCharacters.runner&&
          root.XtrixCharacters.runner().look)||
          {coat:'#181d1a',pants:'#10130f',skin:'#e0ac82',hair:'#0d0d0d',
           accent:'#46ff7a',longHair:false};
        var o2={coat:rl.coat,pants:rl.pants,skin:rl.skin,hair:rl.hair,
          accent:rl.accent,longHair:rl.longHair,agent:false,
          moving:P.moving,crouch:false};
        if(S.code.on){o2.coat='rgba(30,160,190,.85)';
          o2.pants='rgba(20,110,140,.85)';o2.skin='#eaffff';}
        drawFigure(gx,P.x-cam,pGround,P.dir,P.phase,o2);
      }
    }
    if(klingReveal){
      root.XtrixKling.draw(gx,'illusion-reveal',
        root.XtrixKling.frameFor(Math.min(1,S.phaseT/1.4)),
        P.x-cam,GROUND,150,P.dir,0.5);
    }
    if(!S.code.on){
      gx.fillStyle='rgba(2,6,4,.34)';
      for(var fg=-((cam*1.35)%620);fg<GW+160;fg+=620){
        gx.fillRect(fg,GH-46,150,46);gx.fillRect(fg+18,GH-62,54,18);
        gx.fillRect(fg+330,0,26,GH);gx.fillRect(fg+322,0,42,20);
      }
      gx.fillStyle='rgba(70,255,122,.05)';gx.fillRect(0,GH-46,GW,1);
    }
    /* prompts - single words only, Board 1's */
    if(S.phase==='run'){
      gx.font='12px monospace';gx.textAlign='center';
      var promptTxt=null,interact=nearInteract(S);
      if(interact.spot&&!P.hidden)promptTxt=P.searching?'…':'HOLD SEARCH';
      else if(interact.term&&!P.hidden)promptTxt=P.searching?'…':'HOLD HACK';
      else if(nearestHide(S)&&!P.hidden)promptTxt='↓ HIDE';
      else if(!P.hidden&&objectiveDone(S))promptTxt='ELEVATOR ▶';
      else if(!P.hidden&&P.x>S.level.elevatorX-160)
        promptTxt='LIFT LOCKED — FINISH THE FLOOR';
      if(promptTxt){
        var pw=((gx.measureText(promptTxt)||{}).width||80)+18;
        gx.fillStyle='rgba(0,0,0,.62)';
        gx.fillRect(P.x-cam-pw/2,GROUND-138,pw,21);
        gx.strokeStyle='rgba(70,255,122,.55)';gx.lineWidth=1;
        gx.strokeRect(P.x-cam-pw/2,GROUND-138,pw,21);
        gx.fillStyle='#d6ffe0';gx.fillText(promptTxt,P.x-cam,GROUND-122);
      }
    }
    var vg=gx.createRadialGradient(GW/2,GH/2,GH*.42,GW/2,GH/2,GW*.62);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.42)');
    gx.fillStyle=vg;gx.fillRect(0,0,GW,GH);
    /* the system fights back as Trace climbs, Board 1's tears */
    if(S.phase==='run'&&S.trace>=50){
      var k=(S.trace-50)/50,period=2.4-k*1.4;
      if(t%period<=0.13){
        gx.fillStyle='rgba(0,0,0,'+(.18*k+0.08)+')';gx.fillRect(0,0,GW,GH);
        for(var gi=0;gi<5;gi++){
          var gy=ph(gi,Math.floor(t/period))*GH,gh=3+ph(gi,9)*10*k+2;
          gx.fillStyle=gi%2?'rgba(70,255,122,'+(.25+k*.4)+')':
            'rgba(255,59,48,'+(.15+k*.3)+')';
          gx.fillRect((ph(gi,4)-.5)*60*k,gy,GW,gh);
        }
        gx.fillStyle='rgba(214,255,224,'+(.35+k*.4)+')';
        gx.font='10px monospace';gx.textAlign='left';
        gx.fillText(S.trace>=85?'SYS // SIGNAL LOCK':'SYS // DEJA VU',12,20);
      }
    }
    if(S.phase==='freeze'&&!S.reduced){
      gx.fillStyle='rgba(180,255,210,.08)';gx.fillRect(0,0,GW,GH);
    }
    if(S.phase==='code'||S.phase==='done')drawCodeRain(gx,S,V);
  }
})(typeof window!=='undefined'?window:globalThis);
