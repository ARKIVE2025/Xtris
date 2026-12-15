/* XTRIX Board 2 illusion (D.L., Dec 15 2026).
   First entry to the Chair only: it starts like a normal running
   board, player in control, people walking. At 12 seconds every
   person glitches into the Agent, they close in from both sides
   and freeze before touching the player, Xtrix code flows down,
   and the simulation breaks apart into the real Chair.

   Thin scripted layer on purpose: the shared runner engine owns
   player movement and every speed (js/runner-engine.js), but its
   Agent is one secret host with chase and capture — exactly what
   this scene must NOT have. No host, no Trace punishment, no
   objective, no fail state. Existing painted art only. */
"use strict";
(function(root){
  var KEY='xtrix-board2-illusion-v1';
  var TRIGGER=12;            /* D.L.: about 10-15 seconds in */
  var GLITCH=1.0,FREEZE=1.4,CODE=2.4;
  var WORLD=5200,GW=960,GH=420,FLOOR=356,GROUND=370;
  var SLOTS=[-420,-300,-185,-110,110,225,350]; /* freeze ring, both sides */
  var HOMES=[-660,-460,-250,-80,170,400,660];
  var LINES=[
    'Stop. Breathe. None of that was real.',
    'That was a simulation I loaded for you. No Agent in there could touch you.',
    'This is Board 2 — the Chair. The XTRIX is broken in places, and you are going to help rebuild it.',
    'Files. Terminal. Code. Capability. Learn them here, where it is safe — then you go back in knowing what you are looking at.'
  ];
  function E(){return root.XtrixRunner;}
  function seen(storage){
    try{return !!(storage||root.localStorage).getItem(KEY);}catch(e){return false;}
  }
  function markSeen(storage){
    try{(storage||root.localStorage).setItem(KEY,'1');}catch(e){}
  }
  function create(opts){
    opts=opts||{};
    var rng=opts.rng||Math.random;
    var people=HOMES.map(function(h,i){
      return {x:900+h,home:h,dir:i%2?1:-1,phase:rng()*6,speed:55+((i*7)%22),
        lane:i%2,moving:false,pauseT:0,agent:false,slot:null,
        wander:(rng()-0.5)*160,wanderT:2+rng()*3};
    });
    return {world:WORLD,floor:1,margin:28,t:0,phase:'run',phaseT:0,
      player:{x:900,dir:1,phase:0,moving:false,sprinting:false,hidden:false},
      people:people,agent:null,trace:0,runner:opts.runner||'runnerM',
      reduced:!!opts.reduced,rng:rng,caught:false};
  }
  function clampX(x){return Math.max(40,Math.min(WORLD-40,x));}
  function stepRun(S,input,dt){
    var e=E();
    if(e&&e.movePlayer)e.movePlayer(S,input.mv||0,!!input.sprint,dt);
    S.trace=Math.min(9,S.trace+((e&&e.RULES.traceBase)||0.5)*dt);
    S.people.forEach(function(w){
      /* People stay around the player whether they idle or sprint:
         anyone left far behind re-enters off-screen, the same
         regeneration read as a real floor. */
      if(Math.abs(w.x-S.player.x)>900)
        w.x=clampX(S.player.x+(w.home<0?-720:720));
      w.wanderT-=dt;
      if(w.wanderT<=0){w.wander=(S.rng()-0.5)*180;w.wanderT=2.5+S.rng()*3.5;}
      var target=clampX(S.player.x+w.home+w.wander);
      if(e&&e.moveToward)e.moveToward(w,target,w.speed,dt);
    });
  }
  function beginGlitch(S){
    S.phase='glitch';S.phaseT=0;S.player.moving=false;S.player.sprinting=false;
    /* Nearest freeze slots first, so nobody crosses the player. */
    var slots=SLOTS.slice();
    S.people.slice().sort(function(a,b){return a.x-b.x;}).forEach(function(w,i){
      w.slot=slots[i];w.agent=true;
    });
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
      if(S.phaseT>=(S.reduced?0.3:GLITCH)){S.phase='close';S.phaseT=0;}
    }else if(S.phase==='close'){
      var all=true;
      S.people.forEach(function(w){
        var tx=clampX(S.player.x+w.slot);
        if(e&&e.moveToward)e.moveToward(w,tx,chase,dt);
        w.dir=S.player.x>=w.x?1:-1;
        if(Math.abs(w.x-tx)>6)all=false;
      });
      if(all||S.phaseT>4){
        S.people.forEach(function(w){w.x=clampX(S.player.x+w.slot);w.moving=false;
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
    LINES:LINES,SLOTS:SLOTS,seen:seen,markSeen:markSeen,create:create,step:step};
  root.XtrixBoard2Illusion=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(!root.document)return;

  /* ---------- DOM scene ---------- */
  var doc=root.document,imgs={};
  function el(tag,cls,text){var e=doc.createElement(tag);if(cls)e.className=cls;
    if(text!=null)e.textContent=text;return e;}
  function sfx(n){try{if(root.XtrixSfx)root.XtrixSfx.play(n);}catch(e){}}
  function sprite(d){
    if(!d||!d.src||typeof Image==='undefined')return null;
    if(imgs[d.src])return imgs[d.src];
    var img=new Image();img._failed=false;
    img.onerror=function(){img._failed=true;};img.src=d.src;
    imgs[d.src]=img;return img;
  }
  function drawAnchored(g,d,x,feet,dir,alpha,jitter){
    var img=sprite(d);
    if(!img||img._failed||!img.complete||!img.naturalWidth)return false;
    g.save();g.globalAlpha=alpha==null?1:alpha;g.translate(x+(jitter||0),feet);
    g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.ellipse(0,5,22,5,0,0,7);g.fill();
    g.scale(dir<0?-1:1,1);
    g.drawImage(img,-d.ax/2,-d.ay/2,img.naturalWidth/2,img.naturalHeight/2);
    g.restore();return true;
  }
  function figure(g,x,feet,dir,dark){
    g.save();g.translate(x,feet);g.scale(dir<0?-1:1,1);
    g.fillStyle=dark?'#101012':'#26302a';g.fillRect(-9,-92,18,58);
    g.fillRect(-8,-36,7,36);g.fillRect(2,-36,7,36);
    g.fillStyle=dark?'#c9a227':'#d9b08c';g.beginPath();g.arc(0,-102,9,0,7);g.fill();
    g.restore();
  }
  function drawBoard(g,S,cam,t){
    var grd=g.createLinearGradient(0,0,0,GH);
    grd.addColorStop(0,'#0c1610');grd.addColorStop(.72,'#122419');grd.addColorStop(1,'#0a0f0b');
    g.fillStyle=grd;g.fillRect(0,0,GW,GH);
    g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=1;
    for(var wp=-((cam*.92)%190);wp<GW;wp+=190){g.beginPath();g.moveTo(wp,0);g.lineTo(wp,FLOOR);g.stroke();}
    for(var wx=80;wx<WORLD;wx+=380){var sx=wx-cam;if(sx<-340||sx>GW+40)continue;
      g.fillStyle='#07120b';g.fillRect(sx,40,220,188);
      g.fillStyle='rgba(70,255,122,.20)';
      for(var b=0;b<14;b++)g.fillRect(sx+10+((b*53)%190),70+((b*37)%130),16,58);
      g.fillStyle='rgba(70,255,122,.5)';
      for(var c=0;c<12;c++)g.fillRect(sx+8+((c*67)%200),48+((c*41+Math.floor(t*22)*(c+2))%172),2,7);
      g.strokeStyle='rgba(70,255,122,.55)';g.lineWidth=2;g.strokeRect(sx,40,220,188);
      g.beginPath();g.moveTo(sx+110,40);g.lineTo(sx+110,228);g.stroke();
      g.fillStyle='#1b2a1f';g.fillRect(sx-6,228,232,6);}
    for(var lx=40;lx<WORLD;lx+=300){var ls=lx-cam;if(ls<-220||ls>GW+220)continue;
      var cone=g.createLinearGradient(0,22,0,FLOOR);
      cone.addColorStop(0,'rgba(210,255,220,.16)');cone.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=cone;g.beginPath();g.moveTo(ls,22);g.lineTo(ls+120,22);
      g.lineTo(ls+190,FLOOR);g.lineTo(ls-70,FLOOR);g.closePath();g.fill();
      g.fillStyle='rgba(255,255,255,.5)';g.fillRect(ls+4,17,112,2);}
    /* doors and desks, ordinary office dressing */
    for(var dx=340;dx<WORLD;dx+=760){var ds=dx-cam;if(ds<-140||ds>GW+140)continue;
      var door=root.XtrixPropSprites&&root.XtrixPropSprites.hideDoorOffice;
      var img=sprite(door);
      if(img&&img.complete&&img.naturalWidth&&!img._failed)
        g.drawImage(img,ds-38,GROUND-150,76,150);
      else{g.fillStyle='#18241b';g.fillRect(ds-34,GROUND-146,68,146);
        g.strokeStyle='rgba(70,255,122,.35)';g.strokeRect(ds-34,GROUND-146,68,146);}
      g.fillStyle='rgba(10,18,12,.9)';g.fillRect(ds+150,GROUND-42,120,42);
      g.fillStyle='rgba(70,255,122,.35)';g.fillRect(ds+176,GROUND-74,44,30);}
    g.fillStyle='#182119';g.fillRect(0,FLOOR,GW,GH-FLOOR);
    g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,FLOOR-10,GW,10);
    g.fillStyle='rgba(70,255,122,.35)';g.fillRect(0,FLOOR-11,GW,1);
    g.strokeStyle='rgba(255,255,255,.05)';
    for(var fx=-((cam)%120);fx<GW;fx+=120){g.beginPath();g.moveTo(fx,FLOOR);g.lineTo(fx-30,GH);g.stroke();}
  }
  function drawCode(g,S){
    var k=S.reduced?1:Math.min(1,S.phaseT/CODE);
    g.fillStyle='rgba(1,6,4,'+(0.25+k*0.7)+')';g.fillRect(0,0,GW,GH);
    g.font='15px monospace';g.textAlign='left';
    var glyphs='01アイウエオカキクケコサシスセソ';
    for(var col=0;col<64;col++){
      var x=col*15+4,speed=140+((col*37)%180);
      var head=(S.phaseT*speed+col*53)%(GH+220)-60;
      for(var i=0;i<16;i++){
        var y=head-i*16;if(y<-10||y>GH+10)continue;
        g.fillStyle=i===0?'rgba(220,255,230,.95)':'rgba(70,255,122,'+Math.max(0,0.85-i*0.055)+')';
        g.fillText(glyphs[(col*7+i*3+Math.floor(S.phaseT*8))%glyphs.length],x,y);
      }
    }
  }
  api.play=function(box,opts){
    opts=opts||{};
    var reduced=!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var S=create({runner:opts.runner,reduced:reduced});
    box.innerHTML='';box.className='b2 b2-illusion';
    var hud=el('div','b2-ill-hud');
    hud.appendChild(el('span','b2-ill-lvl','L1'));
    var obj=el('span','b2-ill-obj','◎ REACH THE ELEVATOR');hud.appendChild(obj);
    var tr=el('span','b2-ill-trace');
    tr.appendChild(el('small','','TRACE'));
    var bar=el('i','');var wrap=el('span','b2-ill-bar');wrap.appendChild(bar);tr.appendChild(wrap);
    var pct=el('small','','0%');tr.appendChild(pct);hud.appendChild(tr);
    var exit=el('button','b2-tool','EXIT');hud.appendChild(exit);
    box.appendChild(hud);
    var stage=el('div','b2-ill-stage');
    var cv=doc.createElement('canvas');cv.width=GW;cv.height=GH;
    cv.setAttribute('aria-label','Board 2');stage.appendChild(cv);
    var msg=el('div','b2-ill-msg','');stage.appendChild(msg);
    box.appendChild(stage);
    var controls=el('div','b2-ill-controls');
    var input={mv:0,sprint:false},held={};
    function refresh(){input.mv=(held.r?1:0)-(held.l?1:0);input.sprint=!!held.spr;}
    function hold(label,prop,cls){
      var b=el('button',cls||'',label);b.type='button';
      if(prop){
        var on=function(e){if(e&&e.preventDefault)e.preventDefault();held[prop]=true;b.classList.add('held');refresh();};
        var off=function(){held[prop]=false;b.classList.remove('held');refresh();};
        b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);
        b.addEventListener('pointercancel',off);b.addEventListener('lostpointercapture',off);
      }
      return b;
    }
    var left=el('div','b2-ill-cluster');
    left.appendChild(hold('◀','l'));left.appendChild(hold('▶','r'));
    left.appendChild(hold('CODE',null,'pill'));
    var right=el('div','b2-ill-cluster');
    right.appendChild(hold('RUN','spr','pill'));right.appendChild(hold('SEARCH',null,'pill'));
    right.appendChild(hold('HIDE',null,'pill'));right.appendChild(hold('THROW',null,'pill'));
    controls.appendChild(left);controls.appendChild(right);box.appendChild(controls);

    var keys={},stopped=false,raf=null,last=0,explained=false,heard={};
    function keyInput(){
      if(keys.ArrowLeft||keys.KeyA||keys.ArrowRight||keys.KeyD||keys.ShiftLeft||keys.ShiftRight)
        return {mv:((keys.ArrowRight||keys.KeyD)?1:0)-((keys.ArrowLeft||keys.KeyA)?1:0),
          sprint:!!(keys.ShiftLeft||keys.ShiftRight)};
      return input;
    }
    function onKey(down){return function(e){
      if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||''))return;
      keys[e.code]=down;
      if(down&&['ArrowLeft','ArrowRight','Space'].indexOf(e.code)>=0&&e.preventDefault)e.preventDefault();
    };}
    var kd=onKey(true),ku=onKey(false);
    doc.addEventListener('keydown',kd);doc.addEventListener('keyup',ku);
    function cleanup(){
      stopped=true;if(raf&&root.cancelAnimationFrame)root.cancelAnimationFrame(raf);
      if(doc.removeEventListener){doc.removeEventListener('keydown',kd);doc.removeEventListener('keyup',ku);}
    }
    exit.addEventListener('click',function(){cleanup();if(opts.onExit)opts.onExit();});
    function explain(){
      if(explained)return;explained=true;cleanup();
      controls.className='b2-ill-controls hidden';hud.className='b2-ill-hud hidden';
      var i=0,card=el('div','b2-ill-operator');
      card.appendChild(el('span','','☎ OPERATOR'));
      var p=el('p','',LINES[0]);card.appendChild(p);
      var next=el('button','b2-primary','NEXT ▶');card.appendChild(next);
      box.appendChild(card);sfx('phone');
      function advance(){
        i++;sfx('click');
        if(i>=LINES.length){markSeen();if(opts.onDone)opts.onDone();return;}
        p.textContent=LINES[i];
        next.textContent=i===LINES.length-1?'THE CHAIR ▶':'NEXT ▶';
      }
      next.addEventListener('click',advance);
      card.addEventListener('click',function(e){if(e&&e.target===next)return;advance();});
    }
    function render(){
      var g=cv.getContext&&cv.getContext('2d');if(!g)return;
      var cam=Math.max(0,Math.min(WORLD-GW,S.player.x-GW/2));
      drawBoard(g,S,cam,S.t);
      S.people.slice().sort(function(a,b){return a.lane-b.lane;}).forEach(function(w){
        var i=S.people.indexOf(w),x=w.x-cam,feet=w.lane===0&&S.phase==='run'?FLOOR+4:GROUND;
        if(x<-90||x>GW+90)return;
        if(w.agent){
          var pose=S.phase==='glitch'?'transform':(w.moving?'chase':'idle');
          var d=root.XtrixAgentSprites&&(root.XtrixAgentSprites[pose]||root.XtrixAgentSprites.idle);
          var jit=S.phase==='glitch'&&!S.reduced?(Math.random()-0.5)*10:0;
          if(!drawAnchored(g,d,x,GROUND,w.dir,1,jit))figure(g,x,GROUND,w.dir,true);
          if(S.phase==='glitch'){g.fillStyle='#46ff7a';g.font='13px monospace';g.textAlign='center';
            for(var c=0;c<8;c++)g.fillText('01アイウ'[c%5],x+((c*37)%56)-28,GROUND-((c*29)%120));}
        }else{
          var key=root.XtrixNpc&&root.XtrixNpc.castFor(1,i);
          var h=key&&root.XtrixNpcSprites[key]&&root.XtrixNpcSprites[key].h;
          var painted=key&&root.XtrixNpc.draw(g,key,w.moving?'walk':'idle',x,feet,w.dir,
            h*(w.lane===0?0.95:1),w.lane===0?0.78:0.92,null,
            w.moving?-Math.abs(Math.sin(w.phase))*2:0);
          if(!painted)figure(g,x,feet,w.dir,false);
        }
      });
      var pose=S.player.sprinting?'run':(S.player.moving?'walk':'idle');
      var set=root.XtrixRunnerSprites&&root.XtrixRunnerSprites[S.runner];
      if(!drawAnchored(g,set&&(set[pose]||set.idle),S.player.x-cam,GROUND,S.player.dir,1,0))
        figure(g,S.player.x-cam,GROUND,S.player.dir,false);
      if(S.phase==='freeze'&&!S.reduced){
        g.fillStyle='rgba(180,255,210,.08)';g.fillRect(0,0,GW,GH);
      }
      if(S.phase==='code'||S.phase==='done')drawCode(g,S);
      bar.style.width=Math.round(S.trace)+'%';pct.textContent=Math.round(S.trace)+'%';
      msg.textContent=S.phase==='glitch'?'⚠ —':S.phase==='close'?'⚠ AGENT':
        S.phase==='freeze'?'—':'';
    }
    function frame(ts){
      if(stopped)return;
      var dt=last?Math.min(0.05,(ts-last)/1000):0.016;last=ts;
      var before=S.phase;
      step(S,keyInput(),dt);
      if(S.phase!==before&&!heard[S.phase]){heard[S.phase]=true;
        sfx(S.phase==='glitch'?'agent':S.phase==='code'?'code':S.phase==='freeze'?'hide':'warn');}
      render();
      if(S.phase==='done'){explain();return;}
      raf=root.requestAnimationFrame?root.requestAnimationFrame(frame):null;
    }
    render();
    if(root.requestAnimationFrame)raf=root.requestAnimationFrame(frame);
    return {state:S,stop:cleanup,explain:explain};
  };
})(typeof window!=='undefined'?window:globalThis);
