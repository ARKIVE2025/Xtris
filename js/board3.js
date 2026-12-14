/* XTRIX Board 3 — Act 3: The Switchboard.
   Floors behind maintenance doors: the phone lines are damaged.
   Patch each incoming call to the correct jack before it drops.
   UI matches the game: dark green, arc-cyan, Share Tech Mono. */
"use strict";
(function(root){
  var doc=root.document;
  var FLOORS=[
    {id:1,name:'FLOOR 1 — HOTEL LOBBY EXCHANGE',time:75,need:6,
     dests:['CONCIERGE','SECURITY','ELEVATOR','OPERATOR','VALET','ROOF'],
     calls:[['Front desk','CONCIERGE'],['Guard post','SECURITY'],['Lift car','ELEVATOR'],
            ['Operator','OPERATOR'],['Valet','VALET'],['Helipad','ROOF']]},
    {id:2,name:'FLOOR 2 — GUEST FLOORS EXCHANGE',time:70,need:8,
     dests:['SUITE 201','SUITE 204','HOUSEKEEPING','ROOM SERVICE','SPA','BALLROOM','KITCHEN','LAUNDRY'],
     calls:[['Guest 201','SUITE 201'],['Guest 204','SUITE 204'],['Head housekeeper','HOUSEKEEPING'],
            ['Room service','ROOM SERVICE'],['Spa desk','SPA'],['Events','BALLROOM'],
            ['Chef','KITCHEN'],['Laundry','LAUNDRY']]},
    {id:3,name:'FLOOR 3 — PENTHOUSE EXCHANGE',time:65,need:10,
     dests:['PENTHOUSE','MANAGER','FIRE STN','RADIO','BAKERY','BANK','DOCK 7','HOSPITAL','AIRPORT','POLICE HQ'],
     calls:[['Penthouse guest','PENTHOUSE'],['Hotel manager','MANAGER'],['Fire chief','FIRE STN'],
            ['DJ','RADIO'],['Baker','BAKERY'],['Banker','BANK'],['Captain','DOCK 7'],
            ['Surgeon','HOSPITAL'],['Tower','AIRPORT'],['Officer Bennett','POLICE HQ']]},
    {id:4,name:'FLOOR 4 — ROOF EXCHANGE',time:60,need:8,
     dests:['HELIPAD','ANTENNA','WATER TOWER','SKY BAR','OBSERVATORY','SIGNAL','BEACON','OPERATOR'],
     calls:[['Pilot','HELIPAD'],['Engineer','ANTENNA'],['Plumber','WATER TOWER'],
            ['Bartender','SKY BAR'],['Astronomer','OBSERVATORY'],['Signal tech','SIGNAL'],
            ['Beacon keeper','BEACON'],['Operator','OPERATOR']]}
  ];
  var COLORS=['#37e0ff','#ffb340','#ff5c8a','#46ff7a','#c792ff','#ff7847','#4dd0e1','#ffd54f','#81c784','#f06292'];
  var box=null,state=null,timer=null;
  /* Lines must match floor to floor, in order, for the phone to ring.
     Each floor's patched lines are kept; the escape phone only rings
     once every floor's lines are connected in sequence. */
  function linesDone(){
    try{return JSON.parse(localStorage.getItem('xtrix-board3-lines')||'[]');}
    catch(e){return [];}
  }
  function markFloorLines(id){
    var d=linesDone();if(d.indexOf(id)<0)d.push(id);
    d.sort();try{localStorage.setItem('xtrix-board3-lines',JSON.stringify(d));}catch(e){}
    return d;
  }
  function nextFloorNeeded(){
    var d=linesDone();
    for(var i=1;i<=FLOORS.length;i++)if(d.indexOf(i)<0)return i;
    return 0; /* all connected */
  }

  function el(tag,cls,text){var e=doc.createElement(tag);if(cls)e.className=cls;
    if(text!=null)e.textContent=text;return e;}
  function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));
    var t=a[i];a[i]=a[j];a[j]=t;}return a;}
  function unlocked(){
    return !!((root.JackSave&&JackSave.boardDone&&JackSave.boardDone(2))||
      (root.XtrixFreed&&XtrixFreed.isFreed&&XtrixFreed.isFreed()));
  }
  function ensure(){
    if(box)return;
    box=el('div','b3 hidden');box.id='board3';doc.body.appendChild(box);
  }
  function open(){
    if(!unlocked())return;
    ensure();root.XTRIX_BOARD=3;
    box.classList.remove('hidden');doc.body.style.overflow='hidden';
    try{var de=doc.documentElement,rf=de.requestFullscreen||de.webkitRequestFullscreen;
      if(rf&&!doc.fullscreenElement){var p=rf.call(de);if(p&&p.catch)p.catch(function(){});}}catch(e){}
    hub();
  }
  function close(){
    stopTimer();if(typeof stopRun==='function')stopRun();state=null;root.XTRIX_BOARD=1;
    if(box){box.classList.add('hidden');box.innerHTML='';}
    doc.body.style.overflow='';
  }
  function stopTimer(){if(timer){clearInterval(timer);timer=null;}}

  function artBg(key){
    var a=root.XTRIX_BOARD3_ART;
    /* Cinematic, not a faded wash: art stays visible, edges/bottom
       fall to black so the panels and controls read on top. */
    box.style.backgroundImage=a&&a[key]?
      'radial-gradient(115% 90% at 50% 38%,rgba(1,8,5,.08) 0%,rgba(1,8,5,.42) 62%,rgba(0,3,2,.88) 100%),'+
      'linear-gradient(rgba(1,8,5,.18),rgba(1,8,5,.08) 40%,rgba(0,3,2,.72)),url('+a[key]+')':'';
    box.style.backgroundSize='cover';box.style.backgroundPosition='center';
  }
  /* Graphics-only image cache (Board 3 art + existing Runner/phone sprites). */
  var imgCache={};
  function cachedImg(key,src){
    if(!src)return null;
    if(!imgCache[key]){var i=new Image();i.src=src;imgCache[key]=i;}
    var im=imgCache[key];return im.complete&&im.naturalWidth?im:null;
  }
  function b3Img(key){var a=root.XTRIX_BOARD3_ART;return cachedImg('b3:'+key,a&&a[key]);}
  /* Level 1 props, reused (D.L., Dec 13): the same embedded sprites
     and numbers as Board 1 — no new art. Terminals are optional
     Trace relief only, never a patch gate; cameras are what make
     Trace real in the hotel. */
  function propImg(key){var p=root.XtrixPropSprites&&root.XtrixPropSprites[key];
    return cachedImg('prop:'+key,p&&p.src);}
  function drawProp(g,key,cx,bottom,h,maxW){
    var im=propImg(key);if(!im)return false;
    var w=h*im.naturalWidth/im.naturalHeight;if(maxW&&w>maxW)w=maxW;
    g.drawImage(im,cx-w/2,bottom-h,w,h);return true;
  }
  function b3Props(){return {
    terms:[{x:560,hacked:false},{x:1450,hacked:false}],
    cams:[{x:1000,ph:0},{x:2150,ph:2.2}]};}
  function camCentre(c,t){return c.x+Math.sin(t*0.7+c.ph)*150;}
  function nearTerm(r){var best=null,bd=70;
    r.terms.forEach(function(tm){var d=Math.abs(r.x-tm.x);
      if(!tm.hacked&&d<bd){bd=d;best=tm;}});return best;}
  /* Side-on floor art per exchange; y aligns each painting's floor
     lane with the Runner's feet (canvas H-90). Gameplay unchanged. */
  var RUN_ART={1:{key:'run1',y:-68},2:{key:'run2',y:-78},3:{key:'run3',y:-52},4:{key:'run4',y:-30}};
  function hub(){
    stopTimer();state=null;box.innerHTML='';artBg('lobby');
    var c=el('div','b3-card');
    c.appendChild(el('p','b3-k','ACT 3 — THE SWITCHBOARD'));
    c.appendChild(el('h2','','The lines are damaged.'));
    c.appendChild(el('p','b3-dim','The hotel lines are down. Behind every maintenance door, a switchboard. Patch each incoming call to the correct jack before it drops. Wrong jack: spark, time lost.'));
    var done=linesDone(),need=nextFloorNeeded();
    c.appendChild(el('p','b3-dim','Line chain: '+FLOORS.map(function(f){
      return (done.indexOf(f.id)>=0?'✓':'○')+' Floor '+f.id;}).join(' → ')+
      (need===0?' — all lines match. The phone can ring.':
       ' — connect Floor '+need+' next, in order, or the phone will not ring.')));
    FLOORS.forEach(function(f){
      var locked=f.id!==need&&done.indexOf(f.id)<0;
      var b=el('button','b3-floor',
        (locked?'🔒 ':'')+f.name+'  ·  '+f.need+' calls  ·  '+f.time+'s'+
        (done.indexOf(f.id)>=0?'  ✓ lines connected':''));
      b.disabled=locked;
      b.addEventListener('click',function(){door(f);});
      c.appendChild(b);
    });
    var x=el('button','b3-exit','EXIT');x.addEventListener('click',close);c.appendChild(x);
    box.appendChild(c);
  }

  /* Running level: side-scroll hotel floor. Run to the maintenance
     door (the hide) — only inside do you see the switchboard.
     After patching, run to the ringing escape phone. */
  var run=null,runKeys={},runRAF=null;
  function door(f){
    stopRun();box.innerHTML='';artBg((RUN_ART[f.id]||RUN_ART[1]).key);
    var wrap=el('div','b3-board');
    var head=el('div','b3-head');
    head.appendChild(el('span','b3-k',f.name+' — FIND THE MAINTENANCE DOOR'));
    var x=el('button','b3-exit','EXIT');x.addEventListener('click',hub);head.appendChild(x);
    wrap.appendChild(head);
    var cv=doc.createElement('canvas');cv.className='b3-run';cv.width=1100;cv.height=420;
    wrap.appendChild(cv);
    var ctl=el('div','b3-controls');
    [['◀ MOVE','left'],['MOVE ▶','right'],['RUN','shift'],['HIDE','hide'],
     ['CODE','code'],['THROW','throw'],['ENTER','enter']].forEach(function(b){
      var btn=el('button','b3-ctl',b[0]);
      btn.addEventListener('pointerdown',function(e){e.preventDefault();runKeys[b[1]]=true;});
      ['pointerup','pointerleave','pointercancel'].forEach(function(ev){
        btn.addEventListener(ev,function(){runKeys[b[1]]=false;});});
      ctl.appendChild(btn);
    });
    wrap.appendChild(ctl);
    wrap.appendChild(el('p','b3-msg','Same controls as Board 1: MOVE, RUN, HIDE at doors, CODE vision, THROW decoy. Hold ENTER at a terminal to hack Trace down; watch the cameras. ENTER the maintenance door to patch lines.'));
    box.appendChild(wrap);
    run={floor:f,x:120,world:2600,doorX:1900,phoneX:2450,patched:false,face:1,step:0,
      trace:0,hidden:false,code:0,decoys:2,decoy:null,caught:0,t:0,
      terms:b3Props().terms,cams:b3Props().cams,hackP:0,hackTarget:null,camWarnT:-9,
      npcs:[{x:700,dir:1,role:'CONCIERGE',host:false},{x:1250,dir:-1,role:'GUEST',host:false},
            {x:1650,dir:1,role:'HOUSEKEEPING',host:true},{x:2200,dir:-1,role:'BELLHOP',host:false}],
      agent:null};
    drawRun(cv);
    var last=performance.now();
    function loop(now){
      if(!run)return;
      var dt=Math.min(0.05,(now-last)/1000);last=now;run.t+=dt;
      /* ENTER is contextual (no new button): near an unhacked
         terminal it is hold-to-HACK, Level 1 numbers — 2.4s,
         feet planted, Trace -22, once per terminal per floor run.
         Optional relief only; patching never requires it. */
      var term=run.hidden?null:nearTerm(run);
      var hacking=!!(runKeys.enter&&term);
      if(hacking){
        if(run.hackTarget!==term){run.hackTarget=term;run.hackP=0;}
        run.hackP+=dt/2.4;
        if(run.hackP>=1){
          term.hacked=true;run.hackP=0;run.hackTarget=null;
          run.trace=Math.max(0,run.trace-22);
          run.msg='HACKED \u2713 TRACE CUT \u2713';
          if(root.XtrixSfx)XtrixSfx.play('success');
        }
      }else if(run.hackP>0){ /* released: progress decays, Board 1 style */
        run.hackP=Math.max(0,run.hackP-dt*0.18);
        if(!run.hackP||!term||term!==run.hackTarget){run.hackP=0;run.hackTarget=null;}
      }
      var sp=runKeys.shift?330:215;
      if(!hacking){ /* feet planted while you work */
        if(runKeys.left){run.x-=sp*dt;run.face=-1;run.step+=dt*9;}
        if(runKeys.right){run.x+=sp*dt;run.face=1;run.step+=dt*9;}
      }
      run.x=Math.max(40,Math.min(run.world-40,run.x));
      /* NPCs patrol the hotel floor; one is the secret host */
      run.npcs.forEach(function(n){
        if(run.agent&&n.host)return;
        n.x+=n.dir*55*dt;
        if(n.x<200)n.dir=1;if(n.x>run.world-200)n.dir=-1;
      });
      /* Trace rises when running near people; host transforms */
      var nearNpc=run.npcs.some(function(n){return Math.abs(n.x-run.x)<260;});
      if(!run.hidden)run.trace=Math.min(100,run.trace+dt*(runKeys.shift&&nearNpc?7:nearNpc?2.5:0.6));
      /* Level 1 cameras: sweeping cone, +5.5/s inside 72px of its
         centre, hidden exempt, throttled warning. */
      var onCam=!run.hidden&&run.cams.some(function(c){
        return Math.abs(run.x-camCentre(c,run.t))<72;});
      if(onCam){
        run.trace=Math.min(100,run.trace+dt*5.5);
        if(run.t-run.camWarnT>2.6){run.camWarnT=run.t;run.msg='\u26a0 CAM';
          if(root.XtrixSfx)XtrixSfx.play('warn');}
      }
      if(!run.agent&&run.trace>=55){
        var host=run.npcs.filter(function(n){return n.host;})[0];
        run.agent={x:host.x,state:'chase',timer:0};
        run.msg='⚠ HE IS HERE — hide in the maintenance room!';
        if(root.XtrixSfx)XtrixSfx.play('warn');
      }
      if(run.agent){
        var a=run.agent;
        if(run.decoy&&Math.abs(a.x-run.decoy.x)<60){
          a.state='trapped';a.timer=3;run.decoy=null;run.msg='TRAPPED — 3s';
        }
        if(a.state==='trapped'){a.timer-=dt;if(a.timer<=0){a.state='chase';run.msg="HE'S OUT";}}
        else if(run.hidden){
          a.x+= (a.x<run.doorX?1:-1)*190*dt; /* bypass the hide */
          if(Math.abs(a.x-run.doorX)>560){run.agent=null;run.trace=20;run.msg='He passed. You are clear — for now.';}
        }else{
          var target=run.decoy?run.decoy.x:run.x;
          a.x+=Math.sign(target-a.x)*196*dt;
          if(Math.abs(a.x-run.x)<42){
            run.caught++;run.trace=85;run.agent=null;run.x=120;
            run.msg='CAUGHT — back to the start of the floor. Trace 85.';
            if(root.XtrixSfx)XtrixSfx.play('caught');
            if(navigator.vibrate)try{navigator.vibrate(160);}catch(e){}
          }
        }
      }
      if(runKeys.hide){
        runKeys.hide=false;
        if(Math.abs(run.x-run.doorX)<80){
          run.hidden=!run.hidden;
          run.msg=run.hidden?'HIDDEN — he will bypass the door.':'Out of the hide.';
          if(run.hidden)run.trace=Math.max(0,run.trace-35);
        }else run.msg='HIDE works at the maintenance door.';
      }
      if(runKeys.code){runKeys.code=false;run.code=run.code>0?0:4;}
      if(run.code>0)run.code-=dt;
      if(runKeys.throw){
        runKeys.throw=false;
        if(run.decoys>0){run.decoys--;run.decoy={x:run.x+run.face*320};
          run.msg='Decoy thrown. '+run.decoys+' left.';}
        else run.msg='No decoys left this floor.';
      }
      if(runKeys.enter&&!term){
        runKeys.enter=false;
        if(Math.abs(run.x-run.doorX)<70&&!run.patched){stopRun();start(f);return;}
        if(run.patched&&Math.abs(run.x-run.phoneX)<70){
          if(run.rings){stopRun();finishRun(f);return;}
          run.msg='The phone is silent — lines must match floor to floor, in order. Next: Floor '+nextFloorNeeded()+'.';
        }
      }
      drawRun(cv);
      runRAF=requestAnimationFrame(loop);
    }
    runRAF=requestAnimationFrame(loop);
  }
  function stopRun(){run=null;if(runRAF)cancelAnimationFrame(runRAF);runRAF=null;}
  function drawRun(cv){
    var g=cv.getContext('2d'),W=cv.width,H=cv.height;
    var cam=Math.max(0,Math.min(run.world-W,run.x-W/2));
    g.clearRect(0,0,W,H);
    var grad=g.createLinearGradient(0,0,0,H);
    grad.addColorStop(0,'#06231a');grad.addColorStop(.75,'#03150d');grad.addColorStop(1,'#010805');
    g.fillStyle=grad;g.fillRect(0,0,W,H);
    /* Cinematic side-on floor painting, mirrored tiles (no seams),
       scrolling 1:1 with the camera. Flat corridor stays as the
       fallback until the embedded WebP decodes. */
    var ra=RUN_ART[run.floor.id]||RUN_ART[1],bg=b3Img(ra.key);
    if(bg){
      var bh=470,bw=bh*bg.naturalWidth/bg.naturalHeight;
      var first=Math.floor(cam/bw);
      for(var ti=first;ti*bw<cam+W;ti++){
        var tx=ti*bw-cam;
        if(Math.abs(ti%2)===1){g.save();g.translate(tx+bw,0);g.scale(-1,1);
          g.drawImage(bg,0,ra.y,bw,bh);g.restore();}
        else g.drawImage(bg,tx,ra.y,bw,bh);
      }
      /* ground contact shadow + top/bottom cinematic falloff */
      var fg=g.createLinearGradient(0,0,0,H);
      fg.addColorStop(0,'rgba(0,3,2,.55)');fg.addColorStop(.22,'rgba(0,3,2,0)');
      fg.addColorStop(.8,'rgba(0,3,2,0)');fg.addColorStop(1,'rgba(0,3,2,.62)');
      g.fillStyle=fg;g.fillRect(0,0,W,H);
      g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,H-90,W,3);
    }else{
      /* hotel corridor: columns, doors, sconces */
      for(var wx=80;wx<run.world;wx+=260){
        var sx=wx-cam;if(sx<-160||sx>W+160)continue;
        g.fillStyle='rgba(20,70,45,.85)';g.fillRect(sx,60,26,H-150);
        g.fillStyle='rgba(255,200,110,.9)';
        g.beginPath();g.arc(sx+13,110,7,0,7);g.fill();
        var lg=g.createRadialGradient(sx+13,110,4,sx+13,110,120);
        lg.addColorStop(0,'rgba(255,190,90,.28)');lg.addColorStop(1,'rgba(255,190,90,0)');
        g.fillStyle=lg;g.fillRect(sx-110,0,246,260);
        g.fillStyle='rgba(8,34,22,.95)';g.fillRect(sx+70,150,84,H-240);
        g.strokeStyle='rgba(255,200,110,.35)';g.strokeRect(sx+70,150,84,H-240);
        g.fillStyle='rgba(255,220,150,.8)';g.fillRect(sx+140,265,5,5);
      }
      /* carpet + floor */
      g.fillStyle='#0a2e1c';g.fillRect(0,H-90,W,90);
      g.fillStyle='rgba(180,40,60,.55)';g.fillRect(0,H-90,W,10);
      g.fillStyle='rgba(255,210,130,.5)';
      for(var fx=-(cam%90);fx<W;fx+=90)g.fillRect(fx,H-46,44,3);
    }
    /* Level 1 terminals + cameras, sprite with code fallback */
    run.terms.forEach(function(tm){
      var tx=tm.x-cam;if(tx<-90||tx>W+90)return;
      g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(tx,H-86,30,6,0,0,7);g.fill();
      if(!drawProp(g,tm.hacked?'terminalHacked':'terminalActive',tx,H-88,120,76)){
        g.fillStyle='#2c352e';g.fillRect(tx-26,H-140,52,7);g.fillRect(tx-4,H-133,8,43);
        g.fillStyle='#0d1710';g.fillRect(tx-22,H-192,44,48);
        g.strokeStyle=tm.hacked?'#3a4a3e':'#46ff7a';g.lineWidth=2;g.strokeRect(tx-22,H-192,44,48);
        g.fillStyle=tm.hacked?'#3f5a46':'#46ff7a';
        if(tm.hacked){g.font='10px monospace';g.textAlign='center';g.fillText('HACKED',tx,H-164);}
        else{g.fillRect(tx-15,H-184,30,4);g.fillRect(tx-15,H-174,20,4);g.fillRect(tx-15,H-164,25,4);}
      }
      if(!tm.hacked){g.fillStyle='rgba(157,184,163,.9)';g.font='12px monospace';
        g.textAlign='center';g.fillText('\u26a1',tx,H-216);}
      if(run.hackTarget===tm&&run.hackP>0){
        g.fillStyle='rgba(0,5,3,.85)';g.fillRect(tx-46,H-244,92,12);
        g.fillStyle='#37e0ff';g.fillRect(tx-44,H-242,88*Math.min(1,run.hackP),8);
        g.fillStyle='#eafff1';g.font='700 13px monospace';g.textAlign='center';
        g.fillText('HACKING\u2026',tx,H-252);
      }else if(!tm.hacked&&!run.hidden&&Math.abs(run.x-tm.x)<70){
        g.fillStyle='#eafff1';g.font='700 15px monospace';g.textAlign='center';
        g.fillText('HOLD ENTER \u2014 HACK',tx,H-232);
      }
    });
    run.cams.forEach(function(c){
      var cx=c.x-cam;if(cx<-260||cx>W+260)return;
      var ctr=camCentre(c,run.t)-cam;
      g.fillStyle='rgba(255,80,50,.07)';
      g.beginPath();g.moveTo(cx,84);g.lineTo(ctr-78,H-90);g.lineTo(ctr+78,H-90);
      g.closePath();g.fill();
      if(!drawProp(g,'cameraCeiling',cx,98,52,64)){
        g.fillStyle='#22282a';g.fillRect(cx-14,62,28,16);}
      g.fillStyle=(Math.floor(run.t*2)%2)?'#ff3b30':'#7a1d16';
      g.beginPath();g.arc(cx,88,3.5,0,7);g.fill();
      g.fillStyle='rgba(255,120,100,.8)';g.font='10px monospace';g.textAlign='center';
      g.fillText('CAM',cx,58);
    });
    /* maintenance door (the hide) */
    var dx=run.doorX-cam;
    var doorImg=b3Img('door');
    g.save();g.shadowColor=run.patched?'rgba(70,255,122,.85)':'rgba(255,179,64,.7)';g.shadowBlur=26;
    if(doorImg)g.drawImage(doorImg,535,80,340,590,dx-64,112,128,H-202);
    else{g.fillStyle=run.patched?'#123524':'#1a2b33';g.fillRect(dx-46,120,92,H-210);}
    g.restore();
    g.strokeStyle=run.patched?'#46ff7a':'#ffb340';g.lineWidth=3;g.strokeRect(dx-64,112,128,H-202);
    g.fillStyle=run.patched?'#46ff7a':'#ffb340';
    g.font='700 15px monospace';g.textAlign='center';
    g.fillStyle='rgba(0,5,3,.78)';g.fillRect(dx-82,86,164,24);g.fillStyle=run.patched?'#46ff7a':'#ffb340';
    g.fillText(run.patched?'✓ LINES FIXED':'MAINTENANCE',dx,103);
    g.fillRect(dx+30,268,7,7);
    if(!run.patched&&Math.abs(run.x-run.doorX)<70){
      g.fillStyle='#eafff1';g.font='700 18px monospace';
      g.fillText('ENTER — OPEN THE DOOR',dx,78);
    }
    /* escape phone */
    var px=run.phoneX-cam;
    g.fillStyle=run.patched?'#46ff7a':'rgba(180,220,195,.85)';
    g.font='700 15px monospace';
    g.fillStyle='rgba(0,5,3,.78)';g.fillRect(px-52,132,104,24);
    g.fillStyle=run.patched?'#46ff7a':'rgba(180,220,195,.9)';
    g.fillText(run.patched?'☎ ESCAPE':'☎',px,149);
    var propKey=run.patched&&run.rings?'phoneRinging':(run.patched?'phoneEscapeOn':'phoneEscapeOff');
    var prop=root.XtrixPropSprites&&root.XtrixPropSprites[propKey];
    var phoneImg=cachedImg('prop:'+propKey,prop&&prop.src);
    if(phoneImg){var ph=168,pw=ph*phoneImg.naturalWidth/phoneImg.naturalHeight;
      g.save();if(run.patched){g.shadowColor='rgba(70,255,122,.9)';g.shadowBlur=24;}
      g.drawImage(phoneImg,px-pw/2,H-90-ph,pw,ph);g.restore();}
    else g.fillRect(px-16,170,32,120);
    if(run.patched&&run.rings){
      var pulse=8+Math.sin(performance.now()/160)*5;
      g.strokeStyle='rgba(70,255,122,.8)';g.lineWidth=2;
      g.beginPath();g.arc(px,190,pulse+14,0,7);g.stroke();
      if(Math.abs(run.x-run.phoneX)<70){
        g.fillStyle='#eafff1';g.font='700 18px monospace';
        g.fillText('ENTER — JACK OUT',px,120);
      }
    }
    /* runner */
    var rx=run.x-cam,ry=H-90,bob=Math.abs(Math.sin(run.step))*5;
    g.fillStyle='rgba(0,0,0,.45)';
    g.beginPath();g.ellipse(rx,ry+4,26,7,0,0,7);g.fill();
    var rid=root.XtrixCharacters&&XtrixCharacters.runnerId?XtrixCharacters.runnerId():'runnerM';
    var moving=runKeys.left||runKeys.right;
    var spr=root.XtrixRunnerSprites&&root.XtrixRunnerSprites[rid]&&
      root.XtrixRunnerSprites[rid][moving?'run':'idle'];
    var sprImg=spr&&cachedImg('runner:'+rid+':'+(moving?'run':'idle'),spr.src);
    if(sprImg){
      var sc=.82;g.save();g.translate(rx,ry);g.scale(run.face,1);
      g.shadowColor='rgba(70,255,170,.45)';g.shadowBlur=14;
      g.drawImage(sprImg,-spr.ax*sc,-spr.ay*sc-(moving?bob:0),
        sprImg.naturalWidth*sc,sprImg.naturalHeight*sc);g.restore();
    }else{
      g.save();g.translate(rx,ry-bob);g.scale(run.face,1);
      g.fillStyle='#0d0d12'; /* long coat */
      g.beginPath();g.moveTo(-13,-108);g.lineTo(13,-108);g.lineTo(20,-8);g.lineTo(-20,-8);g.closePath();g.fill();
      g.fillStyle='#c1272d';g.fillRect(8,-104,5,88); /* red lining */
      g.fillStyle='#5b3a29';g.beginPath();g.arc(0,-122,13,0,7);g.fill(); /* head */
      g.fillStyle='#111';g.fillRect(-13,-138,26,10); /* hair */
      g.strokeStyle='#0d0d12';g.lineWidth=8;g.lineCap='round';
      var sw=Math.sin(run.step)*16;
      g.beginPath();g.moveTo(0,-96);g.lineTo(sw,-58);g.stroke();
      g.beginPath();g.moveTo(0,-96);g.lineTo(-sw,-58);g.stroke();
      g.beginPath();g.moveTo(-6,-10);g.lineTo(sw*.8,0);g.stroke();
      g.beginPath();g.moveTo(6,-10);g.lineTo(-sw*.8,0);g.stroke();
      g.restore();
    }
    /* NPCs + Agent */
    run.npcs.forEach(function(n){
      if(run.agent&&n.host)return;
      var nx=n.x-cam;if(nx<-80||nx>W+80)return;
      g.save();g.translate(nx,ry);g.scale(n.dir,1);
      g.fillStyle=n.role==='HOUSEKEEPING'?'#274b63':n.role==='CONCIERGE'?'#5b2333':'#333a45';
      g.beginPath();g.moveTo(-11,-100);g.lineTo(11,-100);g.lineTo(16,-6);g.lineTo(-16,-6);g.closePath();g.fill();
      g.fillStyle='#c9a07a';g.beginPath();g.arc(0,-114,11,0,7);g.fill();
      g.fillStyle='#1a1a1a';g.fillRect(-11,-128,22,8);
      g.restore();
      g.fillStyle=run.code>0?(n.host?'#ff5c5c':'#37e0ff'):'rgba(214,255,224,.75)';
      g.font='11px monospace';g.textAlign='center';
      g.fillText(run.code>0?(n.host?'HOST':'CODE') : n.role,nx,ry-140);
    });
    if(run.agent){
      var ax=run.agent.x-cam;
      g.save();g.translate(ax,ry);g.scale(run.agent.x<run.x?1:-1,1);
      g.shadowColor='rgba(255,60,60,.8)';g.shadowBlur=18;
      g.fillStyle='#050507';
      g.beginPath();g.moveTo(-14,-112);g.lineTo(14,-112);g.lineTo(20,-6);g.lineTo(-20,-6);g.closePath();g.fill();
      g.fillStyle='#e8e0d0';g.beginPath();g.arc(0,-126,12,0,7);g.fill();
      g.fillStyle='#000';g.fillRect(-12,-140,24,9);
      g.fillStyle='#d4af37';g.fillRect(2,-122,10,5); /* gold shades */
      g.fillStyle='#c1272d';g.fillRect(8,-100,5,10); /* pocket square */
      g.restore();
      g.fillStyle='#ff5c5c';g.font='700 13px monospace';g.textAlign='center';
      g.fillText(run.agent.state==='trapped'?'TRAPPED':'AGENT',ax,ry-152);
    }
    if(run.decoy){
      var ddx=run.decoy.x-cam,pr=(run.t*40)%50;
      g.strokeStyle='rgba(255,179,64,'+(1-pr/50)+')';g.lineWidth=2;
      g.beginPath();g.arc(ddx,ry-4,8+pr,0,7);g.stroke();
      if(!drawProp(g,'decoy',ddx,ry+2,18,30)){
        g.fillStyle='#ffb340';g.beginPath();
        g.arc(ddx,ry-8,7+Math.sin(performance.now()/120)*2,0,7);g.fill();}
    }
    if(run.hidden){
      g.fillStyle='rgba(1,10,6,.55)';g.fillRect(0,46,W,H-46);
      g.fillStyle='#46ff7a';g.font='700 20px monospace';g.textAlign='center';
      g.fillText('HIDDEN',W/2,90);
    }
    if(run.code>0){
      g.fillStyle='rgba(55,224,255,.08)';g.fillRect(0,46,W,H-46);
      /* code-drawn system nodes, Board 1 labels and colours */
      var node=function(x,y,col,label,ring){
        var sx=x-cam;if(sx<-70||sx>W+70)return;
        g.strokeStyle=col;g.fillStyle=col;g.lineWidth=1.5;
        if(ring){g.beginPath();g.arc(sx,y,16+3*Math.sin(run.t*5),0,7);g.stroke();}
        g.save();g.translate(sx,y);g.rotate(Math.PI/4);g.fillRect(-5,-5,10,10);g.restore();
        g.beginPath();g.moveTo(sx,y+8);g.lineTo(sx,ry);g.stroke();
        g.font='10px monospace';g.textAlign='center';g.fillText(label,sx,y-24);
      };
      run.terms.forEach(function(tm){node(tm.x,ry-80,
        tm.hacked?'rgba(120,150,130,.6)':'#37e0ff',tm.hacked?'BURNED':'TERMINAL',!tm.hacked);});
      run.cams.forEach(function(c){node(c.x,84,'#ff3b30','CAM');});
      node(run.doorX,ry-110,'rgba(255,179,64,.85)','MAINTENANCE',!run.patched);
      node(run.phoneX,ry-100,'#ffb340','ESCAPE',true);
    }
    /* Trace bar */
    g.fillStyle='rgba(0,5,3,.8)';g.fillRect(W-270,54,250,18);
    g.fillStyle=run.trace>70?'#ff5c5c':run.trace>40?'#ffb340':'#46ff7a';
    g.fillRect(W-268,56,246*run.trace/100,14);
    g.fillStyle='#eafff1';g.font='12px monospace';g.textAlign='right';
    g.fillText('TRACE '+Math.round(run.trace),W-24,67);
    /* objective */
    g.fillStyle='rgba(0,5,3,.72)';g.fillRect(0,0,W,46);
    g.fillStyle='rgba(214,255,224,.96)';g.font='16px monospace';g.textAlign='left';
    g.fillText(run.msg||(run.patched?
      (run.rings?'All lines match. The phone is ringing ▸':
       'Floor lines connected. Next floor in order: Floor '+nextFloorNeeded()+' — exit and continue ▸'):
      'The lines are damaged. Find the maintenance door ▸'),18,30);
  }
  function finishRun(f){
    state={floor:f,score:state?state.score:0,done:true};
    if(f.id===FLOORS.length&&root.JackSave&&JackSave.completeBoard)JackSave.completeBoard(3);
    box.innerHTML='';artBg('lobby');
    var c=el('div','b3-card');
    c.appendChild(el('p','b3-k',f.name));
    c.appendChild(el('h2','','Out. Lines restored.'));
    c.appendChild(el('p','b3-dim','Score '+state.score+'.'+
      (f.id===FLOORS.length?' ACT 3 COMPLETE — the hotel can hear itself again.':'')));
    var next=FLOORS[f.id];
    var b=el('button','b3-primary',next?'NEXT FLOOR':'BACK TO FLOORS');
    b.addEventListener('click',function(){if(next)door(next);else hub();});
    c.appendChild(b);
    var back=el('button','b3-exit','BACK TO FLOORS');
    back.addEventListener('click',hub);c.appendChild(back);
    box.appendChild(c);
    if(root.XtrixSfx)XtrixSfx.play('success');
  }

  function start(f){
    state={floor:f,calls:shuffle(f.calls),dests:shuffle(f.dests),idx:0,score:0,time:f.time,
      selected:null,patched:{},done:false};
    render();
    stopTimer();
    timer=setInterval(function(){
      if(!state||state.done)return;
      state.time-=0.25;
      var t=doc.getElementById('b3Time');
      if(t)t.textContent=Math.max(0,Math.ceil(state.time))+'s';
      if(state.time<=0)finish(false);
    },250);
  }

  function render(){
    var f=state.floor;box.innerHTML='';artBg('board');
    var wrap=el('div','b3-board');
    var head=el('div','b3-head');
    head.appendChild(el('span','b3-k',f.name));
    var hud=el('span','b3-hud');
    hud.innerHTML='PATCHED <b>'+state.idx+'/'+f.need+'</b> · SCORE <b>'+state.score+
      '</b> · <b id="b3Time">'+Math.ceil(state.time)+'s</b>';
    head.appendChild(hud);
    var x=el('button','b3-exit','EXIT');x.addEventListener('click',hub);head.appendChild(x);
    wrap.appendChild(head);

    var main=el('div','b3-main');
    /* incoming calls */
    var left=el('div','b3-calls');
    left.appendChild(el('p','b3-k','INCOMING CALLS'));
    state.calls.forEach(function(call,i){
      var done=i<state.idx,active=i===state.idx;
      var card=el('button','b3-call'+(active?' active':'')+(done?' done':''),
        (done?'✓ ':'☎ ')+call[0]+(active?' → patch to '+call[1]:''));
      card.disabled=!active;
      if(active)card.addEventListener('click',function(){
        state.selected=i;render();});
      left.appendChild(card);
    });
    main.appendChild(left);

    /* switchboard */
    var board=el('div','b3-grid');
    var svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','b3-cables');board.appendChild(svg);
    state.dests.forEach(function(dest){
      var patched=state.patched[dest]!=null;
      var cell=el('button','b3-jack'+(patched?' patched':''));
      cell.innerHTML='<span class="b3-jack-name">'+dest+'</span>'+
        '<span class="b3-lights"><i class="'+(patched?'on-green':'on-red')+'"></i>'+
        '<i class="'+(patched?'on-green':'')+'"></i><i></i></span>'+
        '<span class="b3-socket"'+(patched?' style="border-color:'+COLORS[state.patched[dest]%COLORS.length]+';box-shadow:0 0 14px '+COLORS[state.patched[dest]%COLORS.length]+'"':'')+'></span>';
      cell.disabled=patched;
      cell.addEventListener('click',function(){patch(dest,cell);});
      board.appendChild(cell);
    });
    main.appendChild(board);
    wrap.appendChild(main);
    var msg=el('p','b3-msg',state.msg||'Tap the ringing call, then its jack.');
    wrap.appendChild(msg);
    box.appendChild(wrap);
    drawCables(svg);
  }

  function drawCables(svg){
    /* cables from patched sockets down to the operator rail */
    requestAnimationFrame(function(){
      var board=svg.parentNode;if(!board)return;
      var br=board.getBoundingClientRect();
      svg.setAttribute('viewBox','0 0 '+br.width+' '+br.height);
      var socks=board.querySelectorAll('.b3-jack.patched .b3-socket');
      socks.forEach(function(s,i){
        var r=s.getBoundingClientRect();
        var x=r.left-br.left+r.width/2,y=r.top-br.top+r.height/2;
        var path=doc.createElementNS('http://www.w3.org/2000/svg','path');
        var sag=60+((i*37)%50);
        path.setAttribute('d','M '+x+' '+y+' C '+x+' '+(y+sag)+', '+(br.width/2)+' '+(br.height-30)+', '+(br.width/2)+' '+br.height);
        path.setAttribute('fill','none');
        path.setAttribute('stroke',COLORS[i%COLORS.length]);
        path.setAttribute('stroke-width','4');
        path.setAttribute('stroke-linecap','round');
        path.setAttribute('opacity','0.9');
        svg.appendChild(path);
      });
    });
  }

  function patch(dest,cell){
    if(!state||state.done)return;
    var call=state.calls[state.idx];
    if(!call)return;
    if(dest===call[1]){
      state.patched[dest]=state.idx;
      state.idx++;state.score+=250+Math.ceil(state.time)*5;
      state.msg='✓ '+call[0]+' connected to '+dest+'.';
      if(root.XtrixSfx)XtrixSfx.play('success');
      if(state.idx>=state.floor.need){
        var f2=state.floor,sc=state.score;state.done=true;stopTimer();
        markFloorLines(f2.id);
        door(f2);run.patched=true;run.x=run.doorX;
        run.rings=nextFloorNeeded()===0;
        state={floor:f2,score:sc,done:false};
        return;}
      render();
    }else{
      state.time=Math.max(0,state.time-4);state.score=Math.max(0,state.score-100);
      state.msg='⚡ SPARK — wrong jack. '+call[0]+' needs '+call[1]+'. −4s';
      if(root.XtrixSfx)XtrixSfx.play('deny');
      if(navigator.vibrate)try{navigator.vibrate(80);}catch(e){}
      cell.classList.add('spark');
      setTimeout(render,450);
    }
  }

  function finish(won){
    if(!state||state.done)return;
    state.done=true;stopTimer();
    if(won&&state.floor.id===3&&root.JackSave&&JackSave.completeBoard)
      JackSave.completeBoard(3);
    box.innerHTML='';
    var c=el('div','b3-card');
    c.appendChild(el('p','b3-k',state.floor.name));
    c.appendChild(el('h2','',won?'Lines restored.':'The board went dark.'));
    c.appendChild(el('p','b3-dim',won?
      'Every call patched. Score '+state.score+'.'+
      (state.floor.id===3?' ACT 3 COMPLETE — the hotel can hear itself again.':''):
      'Calls dropped. Score '+state.score+'. The Operator believes in you. Again.'));
    var again=el('button','b3-primary',won?'NEXT FLOOR':'RETRY');
    again.addEventListener('click',function(){
      var next=FLOORS[state.floor.id]; /* id is 1-based: next index = id */
      if(won&&next)door(next);else if(won)hub();else start(state.floor);
    });
    c.appendChild(again);
    var back=el('button','b3-exit','BACK TO FLOORS');
    back.addEventListener('click',hub);c.appendChild(back);
    box.appendChild(c);
    if(root.XtrixSfx)XtrixSfx.play(won?'success':'caught');
  }

  function wire(){
    var b=doc.getElementById('board3Btn');
    if(b&&!b.__b3){b.__b3=true;b.addEventListener('click',open);}
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',wire);else wire();
  doc.addEventListener('keydown',function(e){
    if(!box||box.classList.contains('hidden'))return;
    if(e.key==='Escape'){stopRun();hub();return;}
    if(e.key==='ArrowLeft'||e.key==='a')runKeys.left=true;
    if(e.key==='ArrowRight'||e.key==='d')runKeys.right=true;
    if(e.key==='Shift')runKeys.shift=true;
    if(e.key==='Enter'||e.key==='e')runKeys.enter=true;
    if(e.key==='h')runKeys.hide=true;
    if(e.key==='c')runKeys.code=true;
    if(e.key==='f')runKeys.throw=true;
  });
  doc.addEventListener('keyup',function(e){
    if(e.key==='ArrowLeft'||e.key==='a')runKeys.left=false;
    if(e.key==='ArrowRight'||e.key==='d')runKeys.right=false;
    if(e.key==='Shift')runKeys.shift=false;
    if(e.key==='Enter'||e.key==='e')runKeys.enter=false;
  });
  root.XtrixBoard3={open:open,close:close,unlocked:unlocked,
    _state:function(){return state;},_run:function(){return run;},
    _props:{b3Props:b3Props,camCentre:camCentre,nearTerm:nearTerm},FLOORS:FLOORS};
})(typeof window!=='undefined'?window:globalThis);
