/* XTRIX shared running-board engine (D.L., Dec 13 2026).
   ONE player + Agent gameplay core for every board in this style:
   Board 1 Meridian, Board 3 Switchboard, and future running boards.
   Board 2 The Chair is a different style and does not use this file.

   A board supplies a state object (world, floor, player, agent,
   people, hides, trace, hunted, code, noise, proj, throws) plus
   config/hooks (trap mode, intercept, Freed, upgraded THROW,
   onEvent). It owns its objective, art, UI, messages and save.
   Every difficulty number lives here and nowhere else.
   See docs/XTRIX_RUNNER_ENGINE.md before adding a board. */
"use strict";
(function(root){
  var RULES={
    walk:182,sprint:296,fasterWalk:198,decoysPerFloor:2,
    /* Agent speed (D.L., Dec 14 2026): transformed chase 297,
       1 faster than the player's 296 sprint - a straight sprint no
       longer opens distance. Hunted stays 216. Host and NPC speeds
       untouched - no tell. Decoy, seek, bypass and patrol paces
       stay, so hide grace and the full 4.5s trap keep their windows. */
    agentChase:297,agentHunted:216,
    traceBase:0.5,traceWorking:1.7,traceSprint:0.9,traceCode:1.5,
    /* Sprint heat (D.L. Dec 17: bites earlier, levers 2+3): 1.5s
       grace so short bursts stay cheap (~4 Trace at 2s), then heat
       ramps 8.5/s to 38 cap - sustained sprint ~95 Trace by 6s,
       hunted ~6.2s (was ~7.1s). Speeds unchanged. */
    sprintGrace:1.5,sprintHeatRate:8.5,sprintHeatMax:38,sprintCoolRate:2.5,
    fasterSprintGrace:3.0,fasterHeatRate:5.5,
    /* FASTER RUN (D.L. Dec 18, Chair after Board 3; reworked same
       day): the player sprint is NEVER faster than the Agent -
       sprint stays 296 against his 297 chase, owned or not. The
       benefit is endurance and pace below sprint: walk 198 (was
       182), sprint heat grace 3.0s (was 1.5s) and heat rate 5.5
       (was 8.5), heat cap unchanged. He still closes on a straight
       sprint; you just cook slower and cover ground faster walking. */
    traceCamera:5.5,cameraRange:72,cameraSweep:150,cameraRate:0.7,
    hackTime:2.4,searchTime:2.1,workDecay:0.18,interactRange:72,
    codeMax:100,codeStart:25,codeDrain:25,codeRecharge:8,
    throwDist:300,throwFlight:0.45,noiseLife:10,trapTime:4.5,decoyGate:150,decoyLook:1.2,
    /* TRACE SCRAMBLER (D.L. Dec 19 2026): the decoy is a technical
       weapon, not a noise lure. On landing it broadcasts a false
       Runner signature: Trace cut (basic 18 / THROW+ 28 / too-close
       partial 6), Agent lock broken onto the false signal, and a
       scramble window (3.5s / THROW+ 4.5s) where Trace cannot rise
       from base, work, sprint heat, cameras or CODE. 2 a floor and
       the 150px gate (POINT-BLANK removes it) keep it balanced;
       sprint stays 296, never faster than his 297. */
    scrambleCut:18,scrambleCutPlus:28,scrambleCutClose:6,
    scrambleTime:3.5,scrambleTimePlus:4.5,scrambleTimeClose:1.0,
    decoyPassClear:90,decoyPassGrace:1.0,
    hideBypassDist:560,hideBypassMin:4.0,hideExitGrace:2.8,
    /* Hide-exit recognition: Dec 20 2026 halved 170/320 to
       85/160 (recognised from down the floor). Dec 27 2026
       D.L. phone: exiting fairly close behind him, he never
       returned to chase - 85 was too deaf. Now heard within
       200px behind him, following his way within 260px;
       check-back scan, then chase if he sees you. Far exit
       (320+) stays safe. */
    hideExitHearDist:200,hideExitFollowDist:260,
    hideTraceCut:35,giveUpTraceCut:35,transformTrace:75,
    pointBlank:72,hostSpawnDist:520,touchDist:30,caughtFreeze:1.7,
    /* Fight-controller lanes everywhere (D.L. Dec 19 2026):
       player/Agent laneY -laneRange..+laneRange (depth), lane
       pace is a fraction of ground speed, dash is the arena
       flick (committed, cooldown, no i-frames vs capture -
       stealth stays fair: Agent tracks your lane). */
    laneRange:26,lanePace:0.62,dashDist:150,dashTime:0.22,dashCd:0.55,
    laneTouch:20,
    /* Caught restart Trace (D.L. Dec 20 2026): was 85, too high -
       back a floor already hunted-adjacent (transform 75).
       40 = real penalty, well under transform 75/hunted 100,
       room to recover (hide/give-up cut 35, scramble 18/28).
       Clock +30s and decoy refill rules kept. */
    caughtTrace:40,caughtClock:30,checkbackTime:1.2,
    /* floor table, floor for floor on every running board */
    floors:{1:{sight:320,transformTime:1.0,hostSpeed:58},
            2:{sight:340,transformTime:0.9,hostSpeed:64},
            3:{sight:370,transformTime:0.65,hostSpeed:78},
            4:{sight:350,transformTime:0.8,hostSpeed:72}}
  };
  function tune(S){return RULES.floors[S.floor]||RULES.floors[1];}
  function emit(S,name,A){if(S.onEvent)S.onEvent(name,S,A);}
  /* Two-Agent boards (Board 3, D.L. Dec 18 2026): S.agents holds
     every Agent; S.agent stays as the primary alias so Board 1
     (agentCount 1, the default) and its adapter are unchanged. */
  function agentsOf(S){
    if(S.agents&&S.agents.length)return S.agents;
    return S.agent?[S.agent]:[];}
  function isHostPerson(S,w){
    return agentsOf(S).some(function(A){return A.host===w;});}
  function cutTrace(S,n){
    S.trace=Math.max(0,S.trace-n);
    if(S.hunted&&S.trace<100)S.hunted=false;
  }
  function moveToward(o,tx,sp,dt){
    var d=tx-o.x;
    /* clamp the step: overshoot oscillation reads as a stall */
    if(Math.abs(d)>4){o.dir=d>0?1:-1;o.x+=o.dir*Math.min(sp*dt,Math.abs(d));
      /* stride tied to ground speed (v140): phase rate = speed/stride
         length, per-person strideMul so cadence differs. Was dt*11 at
         any speed: slow NPCs churned a wide stride in place = glide. */
      o.phase=(o.phase||0)+dt*(sp/17.3)*(o.strideMul||1);o.moving=true;return true;}
    o.moving=false;return false;
  }
  function randomPatrolX(S){return 120+Math.random()*(S.world-240);}
  /* v248 anti-bunch (bugfix, Lock #1 preserved): patrol targets
     were uniform-random over the whole floor, so several NPCs
     picked near-identical far targets and marched there as a
     group. Pick the candidate farthest from everyone else's
     target + position. Scatter/speeds/pass-props untouched. */
  function patrolTargetFor(S,w,avoidDir){
    var best=null,bestScore=-1,away=null,awayScore=-1,far=null,farScore=-1;
    if(w.homeX==null)w.homeX=w.x;
    for(var k=0;k<14;k++){
      /* home-zone bias: patrol around your own stretch of floor
         instead of crossing everyone else's */
      var x=w.homeX+(Math.random()*2-1)*Math.min(720,S.world*0.2);
      x=Math.max(180,Math.min(S.world-180,x));
      var score=1e9;
      /* never pick a stand-still target merged with the player */
      if(S.player&&Math.abs(x-S.player.x)<52)score=1;
      (S.people||[]).forEach(function(o){
        if(o===w)return;
        score=Math.min(score,Math.abs(x-(o.target!=null?o.target:o.x)),
          Math.abs(x-o.x)+160);});
      if(score>bestScore){bestScore=score;best=x;}
      /* v253: a target on top of where you already stand is an
         idle loop — arrival pause, re-pick the same spot, pause
         again (simmed standing at a floor edge for 30s+).
         Prefer a real walk of 260px+. */
      if(Math.abs(x-w.x)>=260&&score>farScore){farScore=score;far=x;}
      /* v253 stuck re-target: prefer a target back the way you
         came, clear of whatever blocked you, over re-queueing
         behind the same person. */
      if(avoidDir&&(x-w.x)*avoidDir<=-240&&score>awayScore){
        awayScore=score;away=x;}}
    return away!=null?away:(far!=null?far:best);}
  function farPatrolX(S){
    for(var i=0;i<12;i++){var x=randomPatrolX(S);
      if(Math.abs(x-S.player.x)>=380)return x;}
    return S.player.x<S.world/2?S.world-160:160;
  }
  function laneOf(o){return o&&o.laneY||0;}
  function laneGap(S,A){return Math.abs(laneOf(S.player)-laneOf(A));}
  function canSee(S,range,A){
    A=A||S.agent;if(!A||S.player.hidden)return false;
    var d=S.player.x-A.x;
    /* cross-lane sight is shorter, never blind: lane-dodging
       buys a moment, not invisibility */
    var eff=range-Math.min(90,laneGap(S,A)*2.2);
    return Math.abs(d)<RULES.pointBlank||(d*A.dir>0&&Math.abs(d)<eff);
  }
  /* Agent/host lane tracking: chase aligns fast, host drifts
     slow (no tell), distracted/trapped holds lane. */
  function trackLane(S,A,dt){
    if(A.laneY==null)A.laneY=A.host&&A.host.lane===0?-13:13;
    var rate=A.state==='chase'?95:A.transformed?55:26;
    var d=laneOf(S.player)-A.laneY;
    A.laneY+=Math.max(-rate*dt,Math.min(rate*dt,d));
    if(A.host)A.host.laneY=A.laneY;
  }
  /* peopleOnFloor (Board 3 only, D.L. Dec 15 2026: more NPCs,
     and they stay): ORDINARY people never leave the floor, so a
     populated board cannot thin itself out.
     LOCK #2 (D.L. Dec 20 2026): "Agents walk through the ends
     of each side. They are not blocked by anything." The Agent
     / host is exempt from every floor-end clamp - he walks
     through either end, past props/doors/NPCs/edges, and only
     then regenerates in someone far. Never re-add an Agent
     clamp here without D.L. demanding it. */
  function onFloorX(S,x){return Math.max(40,Math.min(S.world-40,x));}
  function syncHost(S,a){a=a||S.agent;if(!a||!a.host)return;
    /* Lock #2: no floor-end clamp on the Agent, ever. */
    a.host.x=a.x;a.host.dir=a.dir;a.host.phase=a.phase;a.host.moving=a.moving;}
  function syncHosts(S){agentsOf(S).forEach(function(A){syncHost(S,A);});}
  /* Host is random and ordinary, never spawned on top of you:
     >520px away when anyone is, else the farthest person. */
  function pickHost(S,exclude,side){
    var ex=Array.isArray(exclude)?exclude:(exclude?[exclude]:[]);
    function ok(w){return ex.indexOf(w)<0&&!isHostPerson(S,w);}
    var far=S.people.filter(function(w){
      return ok(w)&&Math.abs(w.x-S.player.x)>RULES.hostSpawnDist;});
    if(side){var sided=far.filter(function(w){
        return (w.x-S.player.x)*side>0;});
      if(sided.length)far=sided;}
    if(far.length)return far[Math.floor(Math.random()*far.length)];
    var rest=S.people.filter(ok);
    rest.sort(function(a,b){
      return Math.abs(b.x-S.player.x)-Math.abs(a.x-S.player.x);});
    return rest[0]||S.people[0];
  }
  /* Spawn hosts on opposite approaches: one each side of the
     player when the floor allows; at a floor edge (player x120)
     nobody safe is behind, so split the floor instead - one
     nearer host ahead, one far host beyond the objective, at
     least 1200px apart, both >520px from the player. No instant
     pincer: neither starts transformed or in touch/sight grab. */
  function pickHosts(S,count){
    count=count||1;
    if(count===1)return [pickHost(S,null)];
    var far=S.people.filter(function(w){
      return Math.abs(w.x-S.player.x)>RULES.hostSpawnDist;});
    var left=far.filter(function(w){return w.x<S.player.x;});
    var right=far.filter(function(w){return w.x>S.player.x;});
    function rnd(a){return a[Math.floor(Math.random()*a.length)];}
    if(left.length&&right.length)return [rnd(left),rnd(right)];
    var pool=(right.length?right:left).slice().sort(function(a,b){
      return Math.abs(a.x-S.player.x)-Math.abs(b.x-S.player.x);});
    if(pool.length<2)return [pickHost(S,null),pickHost(S,pool[0])];
    var nearPool=pool.filter(function(w){
      return Math.abs(w.x-pool[pool.length-1].x)>=1200;});
    var near=rnd(nearPool.length?nearPool:pool.slice(0,Math.max(1,pool.length-1)));
    var farPool=pool.filter(function(w){
      return w!==near&&Math.abs(w.x-near.x)>=1200;});
    var farW=farPool.length?rnd(farPool):pool[pool.length-1];
    return near.x<farW.x?[near,farW]:[farW,near];
  }
  function possess(S,w,slot){
    slot=slot||0;
    var A={host:w,x:w.x,dir:w.dir,phase:w.phase||0,state:'host',slot:slot,
      side:slot===1?1:-1,
      transformed:false,glitchT:0,lastSeen:S.player.x,lostT:0,cycle:0,
      laneY:w.lane===0?-13:13,
      target:w.x,bypass:null,seekPhase:'go',seekT:0,seekDir:1,
      checkX:null,checkbackT:0,trapT:0,hostLookT:0,decoyPass:false,passGraceT:0,moving:false,noiseWait:0};
    if(!S.agents)S.agents=S.agent?[S.agent]:[];
    S.agents[slot]=A;
    if(slot===0||!S.agent)S.agent=A;
    S.people.forEach(function(m){
      if('host' in m)m.host=isHostPerson(S,m);});
    return A;
  }
  function spawnAgents(S,count){
    S.agents=[];S.agent=null;
    var hosts=pickHosts(S,count||S.agentCount||1);
    hosts.forEach(function(w,i){possess(S,w,i);});
    return S.agents;
  }
  /* Trace-scaled Agents (D.L. Dec 25 2026, specific demand —
     Lock #1 exception for COUNT only; reactions/speeds locked
     unchanged): board sets S.traceAgents=[thresholds], base is
     S.agentCount. Board 1 base 1, +1 at Trace 50, +1 at 75
     (cap 3). Board 3 base 2, +1 at 75 (cap 3). Extra spawns
     far (>520px, pickHost rule) with the 1.1s glitch tell,
     never on top of you; when Trace drops 5 under its
     threshold the extra is released back to an ordinary
     person (never mid-trap/bypass). Decoy/hide/pass-by are
     per-Agent already, so every Agent obeys them. */
  function traceAgentTarget(S){
    var base=S.agentCount||1,th=S.traceAgents||[],n=base;
    th.forEach(function(t){if(S.trace>=t)n++;});
    return Math.min(3,n);
  }
  function updateTraceAgents(S){
    if(!S.traceAgents||!S.traceAgents.length||S.freed)return;
    if(!S.agents)S.agents=S.agent?[S.agent]:[];
    var want=traceAgentTarget(S),base=S.agentCount||1;
    while(S.agents.length<want){
      var w=pickHost(S,null);
      if(!w||Math.abs(w.x-S.player.x)<=RULES.hostSpawnDist)return;
      var slot=S.agents.reduce(function(m,A){return Math.max(m,(A.slot||0)+1);},0);
      var A=possess(S,w,slot);
      A.state='glitch';A.glitchT=1.1;A.transformed=false;
      A.dir=S.player.x>=A.x?1:-1;A.lastSeen=S.player.x;A.lostT=0;
      emit(S,'agentSpawn',A);syncHost(S,A);
    }
    if(S.agents.length>want){
      for(var i=S.agents.length-1;i>=0&&S.agents.length>want;i--){
        var X=S.agents[i];
        if((X.slot||0)<base)continue;
        var th=S.traceAgents[(X.slot||0)-base];
        if(th!=null&&S.trace>=th-5)continue; /* hysteresis */
        if(X.state==='trapped'||X.bypass)continue;
        /* v412 (D.L. phone Dec 27): never release a close,
           actively hunting extra back into an NPC - the hide
           Trace cut could drop Trace under the threshold while
           he was right behind the player chasing. He is only
           released once far / no longer hunting. */
        if((X.transformed&&(X.state==='chase'||X.state==='seek'))||
           ((X.transformed||X.state==='glitch')&&
            Math.abs(X.x-S.player.x)<420))continue;
        S.agents.splice(i,1);
        if(X.host){X.host.host=false;X.host.pauseT=2;
          X.host.target=randomPatrolX(S);}
        S.people.forEach(function(m){
          if('host' in m)m.host=isHostPerson(S,m);});
        emit(S,'agentGone',X);
      }
    }
  }
  function updatePeople(S,dt){
    S.people.forEach(function(w){w._px=w.x;});
    S.people.forEach(function(w,i){
      if(w.strideMul==null)w.strideMul=0.9+((i*37)%10)*0.022; /* 0.90-1.10 cadence */
      if(w.yOff==null)w.yOff=0;
      if(isHostPerson(S,w))return; /* hosts are driven by updateAgent */
      /* v245 Agent scatter (D.L. Dec 20): a transformed Agent
         running into NPCs stuck to them — the v244 separation
         shoved the NPC ahead of the host frame after frame
         (surfing in lockstep). Now NPCs in his path step aside
         in depth + flee clear briefly, then resume patrol.
         Agent speed/capture untouched; he passes beside them. */
      if(w._scatterCoolT>0)w._scatterCoolT-=dt;
      if(!(w.scatterT>0)){
        var ags=agentsOf(S);
        for(var ai=0;ai<ags.length;ai++){var A=ags[ai];
          if(!A.transformed||!A.moving||A.state==='trapped')continue;
          /* v291 anti-herd (D.L. Dec 21, Lock #1 preserved):
             flee 230 < Agent 297, so he caught fleeing NPCs and
             retriggered scatter frame after frame — a snowplow
             herd bunched ahead of him (simmed min gap 0px, 6 in
             72px). One scatter per Agent pass: after scattering,
             the same-direction pass cannot retrigger them until
             he is clearly past (2.6s), and no scatter at all for
             0.6s, so Board 3's two Agents cannot ping-pong them
             frame to frame. A reversed Agent is a new pass and
             scatters again once that beat passes.
             Locked reaction unchanged: depth sidestep + flee
             230 for 0.75s, Agent passes beside. */
          if(w._scatterCoolT>0&&
             ((A.dir||1)===(w._scatterPassDir||0)||
              w._scatterCoolT>2.0))continue;
          var adx=w.x-A.x,ahead=adx*(A.dir||1);
          if(ahead>-34&&ahead<124){
            w.scatterT=0.75;
            w.scatterDir=adx>=0?1:-1;
            w._scatterCoolT=2.6;w._scatterPassDir=A.dir||1;
            w._scatterWall=false;
            /* v291 slot: if the flee lane ahead is already
               occupied, part around him the other way in depth
               instead of landing merged on that person — the
               crowd splits around the Agent. Only when the
               flip side is clear and not edge-pinned. */
            var blockedAhead=S.people.some(function(o){
              return o!==w&&!isHostPerson(S,o)&&
                (o.x-w.x)*w.scatterDir>0&&
                (o.x-w.x)*w.scatterDir<70&&!(o.scatterT>0);});
            var flipClear=!S.people.some(function(o){
              return o!==w&&!isHostPerson(S,o)&&
                Math.abs(o.x-(w.x-w.scatterDir*120))<56;})&&
              w.x-w.scatterDir*172>90&&
              w.x-w.scatterDir*172<S.world-90;
            if(blockedAhead&&flipClear)w.scatterDir=-w.scatterDir;
            /* v253: never flee pinned into a floor edge — flip
               past him in depth instead (same 230 / 0.75s).
               v291: if that flip lands in the following crowd,
               hold at the wall in depth + cooldown instead of
               flipping back into the herd. */
            if((w.x<140&&w.scatterDir<0)||
               (w.x>S.world-140&&w.scatterDir>0)){
              var edgeFlipClear=!S.people.some(function(o){
                return o!==w&&!isHostPerson(S,o)&&
                  Math.abs(o.x-(w.x-w.scatterDir*120))<56;});
              if(edgeFlipClear)w.scatterDir=-w.scatterDir;
              else w._scatterWall=true;}
            var depth=w.lane===0?-13:13;
            w.scatterY=depth<=(A.laneY||0)?-12:12;
            /* v291 depth slot: pick the offset whose TOTAL depth
               (lane base + offset) sits farthest from nearby
               scatterers' total depth and the Agent's lane, so
               same-x scatterers read as separate people. */
            var nearSc=S.people.filter(function(o){
              return o!==w&&o.scatterT>0&&Math.abs(o.x-w.x)<110;});
            if(nearSc.length){
              var bestY=w.scatterY,bestScore=-1;
              [-12,12,-6,6].forEach(function(cand){
                var tot=depth+cand,score=Math.abs(tot-(A.laneY||0));
                nearSc.forEach(function(o){
                  var oTot=(o.lane===0?-13:13)+(o.scatterY||0);
                  score=Math.min(score,Math.abs(tot-oTot));});
                if(cand===w.scatterY)score+=2; /* keep Lock #1 side on ties */
                if(score>bestScore){bestScore=score;bestY=cand;}});
              w.scatterY=bestY;}
            w.pauseT=0;w._passT=0;break;}}
      }
      if(w.scatterT>0){
        w.scatterT-=dt;w.moving=true;w.dir=w.scatterDir||w.dir;
        w.x+=w.dir*230*dt;
        w.x=w._scatterWall?Math.max(70,Math.min(S.world-70,w.x))
          :S.peopleOnFloor?onFloorX(S,w.x)
          :Math.max(-80,Math.min(S.world+80,w.x));
        w.phase=(w.phase||0)+dt*(230/17.3)*(w.strideMul||1);
        w.yOff+=((w.scatterY||0)-w.yOff)*Math.min(1,dt*10);
        if(w.scatterT<=0){
          /* v291 resume deconflicted: varied pause + fresh
             patrol target back the way the Agent came, instead
             of the whole herd resuming old converging targets
             together ahead of him. */
          w.pauseT=0.2+((i*37)%5)*0.14;w.moving=false;
          w.target=patrolTargetFor(S,w,-(w._scatterPassDir||1));
          w._scatterWall=false;}
        return;
      }
      if(S.peopleOnFloor){w.x=onFloorX(S,w.x);
        w.target=Math.max(180,Math.min(S.world-180,w.target));}
      /* v253: never stand merged with a transformed Agent who
         is not moving (trapped/patrol pause) — scatter only
         fires on a moving Agent. Step away in depth instead. */
      if(!(w.scatterT>0)){
        var ags2=agentsOf(S);
        for(var aj=0;aj<ags2.length;aj++){var A2=ags2[aj];
          if(A2.transformed&&!A2.moving&&Math.abs(w.x-A2.x)<44){
            w.pauseT=0;w._passT=Math.max(w._passT||0,1.0);
            if(w.target==null||Math.abs(w.target-A2.x)<120)
              w.target=patrolTargetFor(S,w,w.x>=A2.x?-1:1);
            break;}}}
      if(w._passT>0)w._passT-=dt;
      /* v253: a slower leader with someone merged right behind
         them (host drift catching a worker read as one stuck
         pair travelling together) hurries ahead in depth —
         anyone close behind triggers it, no host tell. */
      if(w.moving&&!(w.scatterT>0)){
        for(var hi=0;hi<S.people.length;hi++){var ho=S.people[hi];
          if(ho===w||!ho.moving||ho.dir!==w.dir)continue;
          if(w.lane!=null&&ho.lane!=null&&w.lane!==ho.lane)continue;
          var behind=(w.x-ho.x)*w.dir;
          if(behind>0&&behind<44){w._passT=Math.max(w._passT||0,0.7);break;}}}
      if(w.pauseT>0){w.pauseT-=dt;w.moving=false;return;}
      /* v248 anti-train: separation's positional push let a faster
         follower shove a slower leader frame after frame — a bunched
         group marching in near-lockstep (D.L. video Dec 20). A
         same-direction follower close behind now waits a varied
         beat (by slot) instead of pushing; the group strings out.
         Opposite-direction passing + Agent scatter unchanged.
         v253 sticking root fixes (Lock #1 preserved): the wait
         had no cap, so a follower queued forever behind a person
         who was themselves pinned (wait-chain deadlock, simmed
         idle 60s+); cross-lane people blocked too, chaining the
         queue across lanes; the host was exempt as a blocker, so
         followers walked into him and separation held them there;
         and the player was no blocker at all. Now: same lane
         only, host + player count as people to wait for, waits
         are shorter, and after ~0.9s total waiting the NPC
         passes in depth instead of sticking. */
      if(w.target!=null&&Math.abs(w.target-w.x)>24&&!(w._passT>0)){
        var fdir=w.target>w.x?1:-1,blocked=false,tdist=Math.abs(w.target-w.x);
        for(var fi=0;fi<S.people.length;fi++){var fo=S.people[fi];
          if(fo===w)continue;
          var fdx=(fo.x-w.x)*fdir;
          var sameLane=(w.lane==null||fo.lane==null||w.lane===fo.lane);
          /* 48px, not 86: at 86 a whole lane spaced ~86 apart
             blocked each other in both directions and the queue
             never drained (simmed wait/re-target loop, idle 20s+).
             Walk up behind them, wait a beat, then pass. */
          if(sameLane&&fdx>0&&fdx<48&&fdx<tdist-10&&
             (!fo.moving||fo.dir===fdir)){blocked=true;break;}}
        if(!blocked&&S.player&&!S.player.hidden){
          var pdx=(S.player.x-w.x)*fdir;
          var npcDepth=w.lane===0?-13:13;
          if(pdx>0&&pdx<52&&pdx<tdist-10&&
             Math.abs((S.player.laneY==null?13:S.player.laneY)-npcDepth)<20&&
             (!S.player.moving||S.player.dir!==fdir))blocked=true;}
        if(blocked){
          var waitBeat=0.3+((i*53)%10)*0.06;
          w._waitT=(w._waitT||0)+waitBeat;
          w.moving=false;
          if(w._waitT>0.9){w._waitT=0;w._stuckT=0;
            /* pass in depth around whoever is in the way —
               re-targeting just queued behind the next person */
            w._passT=1.6;w.pauseT=0;}
          else w.pauseT=waitBeat;
          return;}
        w._waitT=0;}
      if((w.x<-60||w.x>S.world+60)&&
         (w.target==null||w.target<-60||w.target>S.world+60)){
        /* walked off: re-enter far from player. v253: re-entry
           used to place people at edge+slotSpread (up to 720px
           past the edge), beyond this same trigger — so they
           re-teleported every frame and never came back (simmed
           frozen offscreen for minutes, floor thinning out).
           Enter at the edge, stagger by pause + home instead.
           A person already re-entering (target on the floor)
           simply walks in, scatter clamp included. */
        var slotSpread=((i*137)%9)*90;
        w.x=S.player.x<S.world/2?S.world+40:-40;
        w.homeX=S.player.x<S.world/2?S.world-360-slotSpread:360+slotSpread;
        w.target=patrolTargetFor(S,w);
        w.pauseT=((i*137)%9)*0.4;w.moving=false;return;
      }
      /* passing in depth: hurry around them, do not merge and
         travel together at matched speed */
      if(!moveToward(w,w.target,w.speed*(w._passT>0?1.55+((i*37)%10)*0.05:1),dt)){
        w.pauseT=1+Math.random()*3;
        w.target=!S.peopleOnFloor&&Math.random()<0.45?(Math.random()<0.5?-120:S.world+120)
          :patrolTargetFor(S,w); /* often walk off-screen, unless on-floor */
      }
    });
    separatePeople(S,dt);
    /* v253 stuck detector (Lock #1 preserving bugfix): anyone
       trying to walk somewhere but not actually displacing —
       separation equilibrium, a queue the wait-cap missed, a
       target behind a stationary person — re-targets back the
       other way after ~0.9s instead of sticking in place.
       Intentional pauses and Agent scatter are exempt. */
    S.people.forEach(function(w,i){
      if(isHostPerson(S,w)||w._px==null)return;
      var trying=w.pauseT<=0&&!(w.scatterT>0)&&
        w.target!=null&&Math.abs(w.target-w.x)>20;
      if(trying&&Math.abs(w.x-w._px)<6*dt){
        w._stuckT=(w._stuckT||0)+dt;
        if(w._stuckT>0.9){w._stuckT=0;w._waitT=0;
          w.target=patrolTargetFor(S,w,w.target>w.x?1:-1);
          w.pauseT=0.25+((i*29)%10)*0.05;w.moving=false;}
      }else w._stuckT=0;});
  }
  /* v244 separation + desync, v253 sticking root fix: the old
     positional push cancelled movement exactly — head-on pairs
     reached an equilibrium where each frame's walk step was
     pushed straight back, so two people stuck face to face
     (simmed overlap up to 20s on Board 3, 65% of frames with a
     pair merged), a mover shoved a stationary person ahead of
     them at walking speed (surfing pair), and cross-lane push
     chained three people into a frozen row. People now PASS
     each other in depth (the v140 sidestep below): no x-push
     head-on, none mover-vs-stationary, none cross-lane.
     Separation still resolves what it was for (v244): clone /
     spawn overlap (both stationary split apart) and same-
     direction trains (rear person gives ground, leader never
     pushed forward). Same-lane 36px, phase/speed desync,
     transformed-Agent exemption and scatter are Lock #1,
     unchanged. Exported so the illusion (own people update)
     separates the same way instead of merging. */
  function separatePeople(S,dt){
    for(var pass=0;pass<6;pass++)
    for(var si=0;si<S.people.length;si++){var sa=S.people[si];
      if(sa.id==null)sa.id='npc-'+si;
      for(var sj=si+1;sj<S.people.length;sj++){var sb=S.people[sj];
        if(sa.lane!=null&&sb.lane!=null&&sa.lane!==sb.lane)continue;
        /* v245: never separation-shove an NPC ahead of a
           transformed Agent — scatter clears his path.
           v253: that exemption merged the two Board 3 hosts
           when one transformed beside the other (ordinary NPC
           scatter never runs for a host). Host-vs-host still
           separates: the untransformed host steps aside. */
        if(agentsOf(S).some(function(A){return A.transformed&&
            (A.host===sa||A.host===sb);}))continue;
        var sdx=sb.x-sa.x,minSep=36;
        if(Math.abs(sdx)<minSep){
          if(Math.abs((sa.phase||0)-(sb.phase||0))<0.05)sb.phase=(sb.phase||0)+1.7;
          if(sa.speed===sb.speed)sb.speed*=1.07;
          var push=(minSep-Math.abs(sdx))/2,sgn=sdx<0?-1:1;
          var rear=sgn>0?sa:sb;
          if(sa.moving&&sb.moving){
            if(sa.dir!==sb.dir)continue; /* head-on: pass in depth */
            if(!isHostPerson(S,rear))rear.x-=sgn*push*2;
          }else if(!sa.moving&&!sb.moving){
            if(!isHostPerson(S,sa))sa.x-=sgn*push;
            if(!isHostPerson(S,sb))sb.x+=sgn*push;
          }
          /* one moving, one stationary: pass in depth, never
             shove the stationary person ahead of the mover */
        }}}
    /* depth sidestep (v140, fixed v155): people passing each other
       offset in depth instead of walking through; visual yOff only,
       x/speeds/host logic untouched. Host included so no tell. */
    for(var i=0;i<S.people.length;i++){var a=S.people[i],want=0,near=44;
      for(var j=0;j<S.people.length;j++){if(i===j)continue;var b=S.people[j];
        var dx=Math.abs(a.x-b.x);
        if(dx<near&&(a.moving||b.moving)&&
           (a.lane==null||b.lane==null||a.lane===b.lane)){
          near=dx;want=a.x<=b.x?-6:6;}}
      /* v253: the untransformed Board 3 host beside the
         transformed one steps deeper (x-push pinned them
         together travelling; scatter never runs for a host) */
      var hostStep=agentsOf(S).some(function(A){
        return A.transformed&&A.host!==a&&isHostPerson(S,a)&&
          Math.abs(a.x-A.host.x)<64;});
      if(hostStep)want=a.x<=agentsOf(S).filter(function(A){
        return A.transformed;})[0].host.x?-12:12;
      /* v291: hold the scatter depth slot while the Agent
         passes beside (cooldown), tapering back after. */
      var scatterHold=a._scatterCoolT>0&&a.scatterY;
      if(a.scatterT>0)want=a.scatterY||want;
      else if(scatterHold)
        want=a.scatterY*(a._scatterCoolT>2.0?1:0.5);
      a.yOff+=(want-a.yOff)*Math.min(1,dt*(a.scatterT>0?10:5));
      var yCap=(a.scatterT>0||hostStep||scatterHold)?14:6;
      if(a.yOff>yCap)a.yOff=yCap;else if(a.yOff<-yCap)a.yOff=-yCap;
      /* edge clamp after separation, or a pair at the wall is
         pushed out, clamped back, and stays merged (v253) */
      if(S.peopleOnFloor&&!isHostPerson(S,a))a.x=onFloorX(S,a.x);}
  }
  /* ---- player ---- */
  /* Sprint cap is absolute: 296, always under the Agent's 297. */
  function sprintSpeed(S){return RULES.sprint;}
  function walkSpeed(S){return S.fasterRun?RULES.fasterWalk:RULES.walk;}
  /* Analog fight-controller movement: mv/my -1..1, diagonal
     magnitude clamped so lanes never speed you up. Dash velocity
     (flick/double-tap) rides on top for dashTime. */
  function dashPlayer(S,dx,dy){
    var P=S.player;
    if(P.hidden||(P.dashCd||0)>0||(!dx&&!dy))return false;
    var m=Math.hypot(dx,dy);dx/=m;dy/=m;
    P.dashT=RULES.dashTime;P.dashCd=RULES.dashCd;
    P.dashVx=dx*RULES.dashDist/RULES.dashTime;
    P.dashVy=dy*RULES.dashDist*0.45/RULES.dashTime;
    if(dx)P.dir=dx>0?1:-1;
    emit(S,'dash');return true;
  }
  function movePlayer(S,mv,sprinting,dt,my){
    var P=S.player;my=my||0;
    if(P.laneY==null)P.laneY=13;
    P.dashCd=Math.max(0,(P.dashCd||0)-dt);
    var dashing=(P.dashT||0)>0&&!P.hidden;
    P.moving=((mv!==0||my!==0)||dashing)&&!P.hidden;
    P.sprinting=P.moving&&!!sprinting&&!dashing;
    if(P.moving){
      var mag=Math.hypot(mv,my);
      if(mag>1){mv/=mag;my/=mag;}
      if(mv)P.dir=mv>0?1:-1;
      var sp=P.sprinting?sprintSpeed(S):walkSpeed(S);
      P.x+=mv*sp*dt;
      P.laneY+=my*sp*RULES.lanePace*dt;
      if(dashing){
        P.dashT-=dt;P.x+=P.dashVx*dt;P.laneY+=P.dashVy*dt;
      }
      P.laneY=Math.max(-RULES.laneRange,Math.min(RULES.laneRange,P.laneY));
      var m=S.margin==null?28:S.margin;
      P.x=Math.max(m,Math.min(S.world-m,P.x));
    }
    return P.moving;
  }
  function cameraX(c,t){return c.x+Math.sin(t*RULES.cameraRate+c.ph)*RULES.cameraSweep;}
  function onCamera(S,cams,t){
    if(S.player.hidden)return false;
    return (cams||[]).some(function(c){
      return Math.abs(S.player.x-cameraX(c,t))<RULES.cameraRange;});
  }
  /* Trace: no decay. Returns true the frame it finds you. */
  function updateTrace(S,dt,opts){
    opts=opts||{};var found=false;
    if(S.player.sprinting)S.sprintT=(S.sprintT||0)+dt;
    else S.sprintT=Math.max(0,(S.sprintT||0)-dt*RULES.sprintCoolRate);
    var grace=S.fasterRun?RULES.fasterSprintGrace:RULES.sprintGrace,
        hRate=S.fasterRun?RULES.fasterHeatRate:RULES.sprintHeatRate;
    var heat=S.sprintT>grace?
      Math.min(RULES.sprintHeatMax,(S.sprintT-grace)*hRate):0;
    S.sprintHeat=heat;
    var scrambled=(S.scrambleT||0)>0;
    if(!S.hunted&&!opts.frozen&&!scrambled){
      S.trace=Math.min(100,S.trace+dt*RULES.traceBase+
        (opts.working?dt*RULES.traceWorking:0)+
        (S.player.sprinting?dt*(RULES.traceSprint+heat):0));
      if(S.trace>=100){S.hunted=true;found=true;}
    }
    if(opts.onCam&&!opts.frozen&&!scrambled){
      S.trace=Math.min(100,S.trace+dt*RULES.traceCamera);
      if(S.trace>=100&&!S.hunted){S.hunted=true;found=true;}
    }
    if(found)emit(S,'found');
    return found;
  }
  /* ---- CODE VISION ---- */
  function toggleCode(S){
    if(S.code.on)S.code.on=false;
    else if(S.freed||S.code.charge>=RULES.codeStart){
      S.code.on=true;emit(S,'codeOn');}
    else emit(S,'codeRecharging');
    return S.code.on;
  }
  function updateCode(S,dt){
    if(S.code.on&&S.freed){
      S.code.charge=RULES.codeMax; /* Freed read it as long as they like */
    }else if(S.code.on){
      S.code.charge=Math.max(0,S.code.charge-RULES.codeDrain*dt);
      if(!S.hunted&&!(S.scrambleT>0))S.trace=Math.min(100,S.trace+RULES.traceCode*dt);
      if(S.code.charge<=0){S.code.on=false;emit(S,'codeLow');}
    }else S.code.charge=Math.min(RULES.codeMax,
      S.code.charge+RULES.codeRecharge*dt);
  }
  /* ---- THROW / decoy ---- */
  /* POINT-BLANK gate, judged ONCE for a throw and then latched
     (D.L. phone report, Dec 14 2026: in a 297 chase the Agent
     bypassed 3 decoys). The old code re-checked 150px + sight
     every frame, so the 0.45s flight could carry a good throw
     inside the gate, and sight flipped him back to chase while he
     was walking to a noise he had already taken. POINT-BLANK
     works at any distance, with the basic decoy too (D.L., Dec 14
     2026: Board 1 earns ONE capability and the user chooses, so
     POINT-BLANK alone must be real - noise, check, pass-by, no
     trap; THROW+ alone keeps this gate and the 4.5s trap; both
     together trap at any distance). Otherwise the throw must
     start 150px out (or unseen and not right on you). A throw
     inside the gate says so instead of failing silently, and can
     still latch later if the gap genuinely opens. */
  function decoyPull(S){
    if(S.pointBlank)return true;
    /* Gate judged against BOTH Agents: either one right on you
       and seeing you makes it too close; otherwise it latches. */
    return !agentsOf(S).some(function(A){
      var dist=Math.abs(A.x-S.player.x);
      var sees=A.transformed&&canSee(S,tune(S).sight+40,A);
      return (sees||dist<100)&&dist<RULES.decoyGate;});
  }
  function throwDecoy(S){
    if(S.player.hidden||S.proj)return false;
    if(S.throws<=0){emit(S,'noDecoys');return false;}
    S.throws--;
    S.proj={x0:S.player.x,t:0,pull:decoyPull(S),
      x1:Math.max(40,Math.min(S.world-40,S.player.x+S.player.dir*RULES.throwDist))};
    if(!S.proj.pull)emit(S,'tooClose');
    return true;
  }
  function updateDecoy(S,dt){
    if(S.scrambleT>0)S.scrambleT=Math.max(0,S.scrambleT-dt);
    if(S.proj){S.proj.t+=dt/RULES.throwFlight;
      if(S.proj.t>=1){S.noise={x:S.proj.x1,age:0,wait:0,pull:!!S.proj.pull};
        S.proj=null;
        /* Scramble pulse: false signature takes his lock and cuts
           Trace (hunted clears if the cut drops it under 100).
           Too-close throw: partial cut only, no lock break. */
        if(S.noise.pull){
          cutTrace(S,S.upgraded?RULES.scrambleCutPlus:RULES.scrambleCut);
          S.scrambleT=S.upgraded?RULES.scrambleTimePlus:RULES.scrambleTime;
          agentsOf(S).forEach(function(A){A.lastSeen=S.noise.x;});
          emit(S,'scrambled');
        }else{
          cutTrace(S,RULES.scrambleCutClose);
          S.scrambleT=Math.max(S.scrambleT||0,RULES.scrambleTimeClose);
          emit(S,'scrambleWeak');
        }
        emit(S,'noise');}}
    if(S.noise){S.noise.age+=dt;if(S.noise.age>RULES.noiseLife)S.noise=null;}
  }
  function scrambled(S){return (S.scrambleT||0)>0;}
  /* Pass-by (D.L., Dec 14 2026: "Once decoy is thrown, and agent
     is distracted, player should be able to walk/run by agent").
     A latched ELIGIBLE decoy distracts from the throw itself -
     reproduced: a 250px throw in a 297 chase was touch-caught
     inside the 0.45s flight, and travelling/checking caught you
     crossing him too. Flight, travelling to the noise, checking
     it, the host's look and the THROW+ trap all count; a
     too-close throw grants nothing. */
  /* v308 (D.L. video Dec 22): distraction is PER AGENT. Board 3
     has two Agents; the noise stayed latched until BOTH checked
     it, and the far host never did — so the transformed Agent
     who had checked/released stayed 'distracted' forever: no
     capture, no sight, player ran through him and hid at his
     feet, Trace 0. An Agent who checked the false signal hunts
     again; the other Agent keeps his own pull. Board 1 (one
     Agent) is unchanged: checked = spent = normal rules. */
  function decoyDistractedFor(S,A){
    if(S.proj&&S.proj.pull)return true; /* flight: both, 0.45s */
    if(A.state==='trapped'||A.hostLookT>0)return true;
    return !!(S.noise&&S.noise.pull&&
      !(S.noise.checked&&S.noise.checked[A.slot||0]));
  }
  function decoyDistracted(S){
    return agentsOf(S).some(function(A){
      return decoyDistractedFor(S,A);});
  }
  /* A noise is only spent once every Agent has checked it (or
     been trapped by it): the first to arrive cannot consume it
     and free the second to grab you mid pass-by. */
  function markNoiseChecked(S,A){
    if(!S.noise)return;
    (S.noise.checked=S.noise.checked||{})[A.slot||0]=true;
    /* Spent once every Agent who could respond has checked it:
       transformed Agents and anyone near the signal. A far
       untransformed host across the floor is not required —
       requiring him latched the pull forever (v308). */
    if(agentsOf(S).every(function(X){
        return S.noise.checked[X.slot||0]||X.state==='trapped'||
          (!X.transformed&&agentsOf(S).length>1&&
           Math.abs(S.noise.x-X.x)>1100);}))
      S.noise=null;
  }
  /* ---- HIDE IS POWER (D.L., Dec 12) ----
     Behind a door he MUST bypass you. 560px beyond it (clamped),
     no vision/hearing/touch for at least 4s, leaving during it
     guarantees 2.8s more grace. Trace -35 on a FRESH bypass only,
     so re-hiding can never farm it (fixed in the shared engine). */
  function startBypass(S,A){
    A=A||S.agent;if(!A)return;
    var fresh=!A.bypass&&!S._hideCutDone,hideX=S.player.x,d=hideX-A.x,dir;
    if(Math.abs(d)>60)dir=d>0?1:-1; /* keep coming — and go past */
    else dir=A.dir||1; /* Lock #2: near an end he still goes
       past the door and through the end, never turned back */
    A.bypass={hideX:hideX,dir:dir,t:0,graceT:0,
      targetX:hideX+dir*RULES.hideBypassDist}; /* Lock #2: bypass may carry him through the end */
    if(A.state!=='glitch')A.state='bypass';
    if(fresh){S._hideCutDone=true;cutTrace(S,RULES.hideTraceCut);}
  }
  function unhide(S){
    if(!S.player.hidden)return;
    S.player.hidden=false;S._hideCutDone=false;
    agentsOf(S).forEach(function(A){
      if(A.bypass)A.bypass.graceT=Math.max(A.bypass.graceT,RULES.hideExitGrace);});
  }
  function hideAt(S,hideX){
    S.player.x=hideX; /* behind the door, not beside it */
    S.player.hidden=true;S.player.moving=false;
    agentsOf(S).forEach(function(A){
      if(A.bypass)startBypass(S,A);}); /* restart, no second cut */
  }
  function updateBypass(S,dt,A){
    A=A||S.agent;var P=S.player,b=A.bypass;b.t+=dt;
    if(b.graceT>0)b.graceT-=dt;
    if(A.state==='glitch'){
      A.glitchT-=dt;
      if(A.glitchT<=0){A.transformed=true;A.state='bypass';emit(S,'agent',A);}
      return;
    }
    A.state='bypass';
    /* Exiting and following him is not a free tail: behind him
       within hideExitHearDist (200, v412), or moving his way
       within hideExitFollowDist (260, v412) after 0.6s, and
       he checks back. Exiting away keeps full grace. */
    if(!P.hidden&&b.t>=0.6&&(P.x-A.x)*b.dir<0&&
        (Math.abs(A.x-P.x)<RULES.hideExitHearDist||
         (P.moving&&P.dir===b.dir&&Math.abs(A.x-P.x)<RULES.hideExitFollowDist))){
      A.bypass=null;A.lastSeen=P.x;A.lostT=0;
      A.state=A.transformed?'seek':'host';
      A.checkbackT=RULES.checkbackTime;
      if(A.transformed){A.seekPhase='look';A.seekT=0;A.seekDir=-b.dir;A.checkX=null;}
      emit(S,'heard');syncHost(S,A);return;
    }
    var sp=A.transformed?172:Math.max(105,tune(S).hostSpeed+45);
    /* v412 (D.L. phone Dec 27): facing IS the pass direction
       for the whole bypass - never walk past the door
       backwards on a stale dir. */
    A.dir=b.dir;
    var arrived=!moveToward(A,b.targetX,sp,dt);
    A.dir=b.dir; /* facing away from the door, never back at it */
    syncHost(S,A);
    if(arrived&&b.t>=RULES.hideBypassMin&&b.graceT<=0){
      var dir=b.dir;A.bypass=null;A.lostT=0;A.lastSeen=A.x;A.cycle=0;
      A.state=A.transformed?'patrol':'host';
      var cont=A.x+dir*420; /* Lock #2: through the end, unclamped */
      A.target=Math.abs(cont-P.x)>=320?cont:farPatrolX(S);
    }
  }
  /* Sprint intercept, EVERY running floor (D.L. phone report,
     Dec 14 2026: "I was just able to sprint to the elevator
     untouched once agent passed" - this was Lobby-only, and
     neither adapter saved sprintT between frames, so sprint
     heat never built in the live game). A board supplies
     S.intercept={finalX} plus persisted dash/cooldown/sprintT.
     Unopposed rightward distance the system tolerates shrinks
     as Trace climbs (1400 at 0, 915 at 50, 430 at 100; sprint
     heat lowers it as you run), then he re-possesses someone
     ahead or glitches in ahead. Fair: never closer than 420px,
     1.1s glitch tell, 2.5s cooldown, never in the earned last
     stretch, never hidden / bypass / trapped / latched decoy /
     Freed, and an Agent already ahead resets the count. */
  function dashLimit(S){return 1400-9.7*S.trace;}
  function updateIntercept(S,dt){
    var P=S.player,agents=agentsOf(S);
    if(!S.intercept||S.freed||!agents.length||!P)return;
    if(S.cooldown>0)S.cooldown-=dt;
    if(decoyDistracted(S)||agents.some(function(A){return A.passGraceT>0;})){
      S.dash=0;return;}
    /* An Agent already ahead inside the band is the encounter;
       with two Agents that is the pincer working, no teleport. */
    var ahead=agents.some(function(A){
      return A.x>P.x+60&&!(P.sprinting&&P.moving&&P.dir>0&&A.x>P.x+760);});
    if(ahead){S.dash=0;return;}
    if(P.hidden)return;
    if(P.moving&&P.dir>0)S.dash+=(P.sprinting?sprintSpeed(S):RULES.walk)*dt;
    else S.dash=Math.max(0,S.dash-120*dt);
    if(S.cooldown>0||S.dash<dashLimit(S))return;
    var A=agents.filter(function(X){
      /* v412 (D.L. phone Dec 27): intercept is for an Agent
         already passed/lost - never steal one close behind
         the player actively chasing/seeking/glitching, or he
         visibly turns back into an NPC instead of chasing. */
      return !X.bypass&&X.state!=='trapped'&&
        !(X.transformed&&(X.state==='chase'||X.state==='seek'||
          Math.abs(X.x-P.x)<420))&&X.state!=='glitch'&&
        !(S.noise&&(S.noise.pull||X.state==='decoy'));})[0];
    if(!A)return;
    var finalX=S.intercept.finalX;
    var target=Math.min(P.x+560,finalX-170);
    if(target-P.x<420)return;
    var best=null,bd=1e9;
    S.people.forEach(function(w){
      if(isHostPerson(S,w)||w.x<P.x+420||w.x>P.x+760||w.x>finalX-140)return;
      var d=Math.abs(w.x-target);if(d<bd){bd=d;best=w;}});
    var old=A.host,slot=A.slot||0;
    if(best)A=possess(S,best,slot);else A.x=target;
    if(old&&old!==A.host){old.pauseT=2;old.target=randomPatrolX(S);}
    A.transformed=false;A.state='glitch';A.glitchT=1.1;A.dir=-1;
    A.bypass=null;A.lastSeen=P.x;A.lostT=0;
    S.dash=0;S.cooldown=2.5;
    emit(S,'intercept',A);syncHost(S,A);
  }
  /* ---- the Agent ---- */
  function updateAgent(S,dt){
    if(S._giveUpCutCd>0)S._giveUpCutCd-=dt;
    updateTraceAgents(S);
    if(!S.freed)updateIntercept(S,dt);
    var agents=agentsOf(S).slice();
    for(var i=0;i<agents.length;i++){
      updateOneAgent(S,dt,agents[i]);
      if(S.caught)break; /* one capture, once, whoever grabbed */
    }
  }
  function updateOneAgent(S,dt,A){
    var P=S.player;
    if(!decoyDistractedFor(S,A)&&A.state!=='trapped')trackLane(S,A,dt);
    if(S.freed){
      /* Freed: he cannot touch you AND does not stick to you —
         the host just patrols like a worker, unaware. */
      A.moving=false;
      if(Math.abs(A.x-A.target)<10||Math.abs(A.target-P.x)<320||
          Math.abs(A.x-P.x)<140)A.target=farPatrolX(S);
      moveToward(A,A.target,tune(S).hostSpeed,dt);
      /* v131 (D.L. phone, Dec 16): no 46px separation shove - it
         let a sprinting Freed/dev player surf the host NPC all
         the way to the exit ("simply pushed to the end"). He
         steps off to a far patrol instead; immunity is kept,
         the player passes, nobody gets pushed. */
      syncHost(S,A);return;
    }
    /* Distracted = pass-by: no touch, and sight, hearing,
       check-back, transformation or the intercept cannot cancel
       it or grab you mid-pass. If you are still beside him
       (inside 90px) when it ends, a clear-out grace holds him
       until you are 90px clear or 1.0s passes, whichever is
       first - camping on him still gets you caught, and normal
       rules resume the moment you have cleared. */
    var distracted=decoyDistractedFor(S,A);
    if(A.decoyPass&&!distracted&&!P.hidden&&
        Math.abs(A.x-P.x)<RULES.decoyPassClear)
      A.passGraceT=RULES.decoyPassGrace;
    A.decoyPass=distracted;
    if(!distracted&&A.passGraceT>0){
      A.passGraceT-=dt;
      if(Math.abs(A.x-P.x)>=RULES.decoyPassClear)A.passGraceT=0;
      else if(A.passGraceT>0){A.moving=false;syncHost(S,A);return;}
    }
    /* Trapped is trapped: the full 4.5s. Nothing cancels it. */
    if(A.state==='trapped'){
      A.trapT-=dt;A.moving=false;
      if(A.trapT<=0){A.state='patrol';A.lostT=0;A.target=farPatrolX(S);emit(S,'out',A);}
      syncHost(S,A);return;
    }
    /* v131 contact rule (D.L. phone, Dec 16): sprinting INTO the
       host/Agent is a grab, in every state. Host, glitch,
       check-back and bypass used to return before the touch
       check at the bottom, so a sprint passed straight through
       him during the transform/scan and the 297 chase could
       never close the lead. Exemptions stay exactly as designed:
       hidden, latched eligible decoy (distracted) + clear-out
       grace, trapped (above), Freed (above), and hide-exit
       bypass grace. */
    if(!distracted&&!(A.passGraceT>0)&&!P.hidden&&
        !(A.bypass&&A.bypass.graceT>0)&&
        Math.abs(A.x-P.x)<RULES.touchDist&&laneGap(S,A)<=RULES.laneTouch){
      if(!S.caught){S.caught=true;P.moving=false;A.dir=P.x>A.x?1:-1;
        emit(S,'caught',A);}syncHost(S,A);return;
    }
    var dist=Math.abs(A.x-P.x);
    A.moving=false;
    if(distracted){A.bypass=null;A.checkbackT=0;}
    if(P.hidden&&!distracted&&!A.bypass&&(A.state==='glitch'||A.state==='chase'||
        (A.state==='seek'&&dist<=900)||(A.transformed&&S.hunted&&dist<=760)||dist<=320))
      startBypass(S,A);
    if(A.bypass){updateBypass(S,dt,A);syncHost(S,A);return;}
    /* Check-back stand, transformed or not (shared fix: the
       untransformed host used to skip the 1.2s scan, and the
       stale timer could freeze him after a later transform). */
    if(A.checkbackT>0){
      A.checkbackT-=dt;A.moving=false;A.dir=P.x>=A.x?1:-1;
      syncHost(S,A);return;
    }
    if(A.state==='host'){
      A.cycle+=dt;
      /* v308: a far host does not trek across the floor to a
         decoy, and his unchecked slot cannot latch the pull. */
      if(S.noise&&agentsOf(S).length>1&&
          !(S.noise.checked&&S.noise.checked[A.slot||0])&&
          Math.abs(S.noise.x-A.x)>1100){
        markNoiseChecked(S,A);distracted=decoyDistractedFor(S,A);}
      var hears=!P.hidden&&((S.working&&dist<520)||(P.sprinting&&dist<380));
      if(A.hostLookT>0){
        A.hostLookT-=dt;A.moving=false; /* checking the noise, ordinary */
      }else if(!distracted&&!P.hidden&&(canSee(S,tune(S).sight,A)||S.trace>=RULES.transformTrace)){
        A.state='glitch';A.glitchT=tune(S).transformTime;
        A.dir=P.x>=A.x?1:-1;emit(S,'glitch',A);
      }else if(S.noise&&!(S.noise.checked&&S.noise.checked[A.slot||0])){
        /* Shared fix: the host investigates a decoy too — a person
           checking a noise, at a person's pace. No trap, no tell
           beyond behaviour; sight and Trace above still win. */
        if(Math.abs(S.noise.x-A.x)>30)moveToward(A,S.noise.x,82,dt);
        else{A.hostLookT=1.3;A.moving=false;markNoiseChecked(S,A);}
      }else if(distracted){
        A.moving=false; /* eligible decoy in flight: no drift, no tell */
      }else if(P.hidden){
        if(Math.abs(A.x-A.target)<10||Math.abs(A.target-P.x)<320)A.target=farPatrolX(S);
        moveToward(A,A.target,tune(S).hostSpeed,dt);
      }else if(hears){
        moveToward(A,P.x,82,dt);
      }else if(A.cycle%5<3.2){
        moveToward(A,P.x,tune(S).hostSpeed,dt); /* drifts your way, too steady */
      }else{
        A.dir=P.x>=A.x?1:-1; /* stands and stares, 1.8s */
      }
      syncHost(S,A);return;
    }
    if(A.state==='glitch'){
      A.glitchT-=dt;if(!P.hidden)A.dir=P.x>=A.x?1:-1;
      if(A.glitchT<=0){A.transformed=true;A.state=P.hidden?'seek':'chase';
        if(A.state==='seek'){A.seekPhase='go';A.seekT=0;A.checkX=null;}
        else A.lastSeen=P.x;
        emit(S,'agent',A);}
      syncHost(S,A);return;
    }
    /* transformed */
    /* v308: never stand passive in 'decoy' with no live signal
       (spent by the other Agent, or expired) — resume the hunt. */
    if(A.state==='decoy'&&(!S.noise||
        (S.noise.checked&&S.noise.checked[A.slot||0]))){
      A.state='seek';A.seekPhase='go';A.seekT=0;A.checkX=null;
      A.lastSeen=S.noise?S.noise.x:A.x;}
    var sees=canSee(S,tune(S).sight+40,A);
    var hears2=!P.hidden&&((S.working&&dist<520)||(P.sprinting&&dist<380));
    if(S.noise&&!S.noise.pull&&decoyPull(S))S.noise.pull=true;
    if(S.noise&&S.noise.pull&&!(S.noise.checked&&S.noise.checked[A.slot||0])){
      /* Latched: he goes to the noise even if he has run past it,
         and sight cannot cancel the pull on the way there. */
      var was=A.state;A.state='decoy';
      if(was==='chase'&&!S.noise.pulled){S.noise.pulled=true;emit(S,'pulled',A);}
    }else if(P.hidden){
      if(A.state==='chase'){A.state='seek';A.seekPhase='go';A.seekT=0;A.checkX=null;}
    }else if(sees||(dist<100&&(S.hunted||A.state==='seek'||A.state==='decoy'||A.state==='chase'))){
      A.state='chase';A.lastSeen=P.x;A.lostT=0;
    }else if(A.state==='chase'){
      A.state='seek';A.seekPhase='go';A.seekT=0;A.checkX=null;
    }else if(hears2&&(A.state==='seek'||A.state==='patrol')){
      A.lastSeen=P.x+(Math.random()*240-120); /* noise is a direction, not an address */
      if(A.state==='patrol'){A.state='seek';A.seekPhase='go';A.seekT=0;A.checkX=null;}
    }
    if(A.state==='chase'){
      moveToward(A,S.hunted?P.x:A.lastSeen,S.hunted?RULES.agentHunted:RULES.agentChase,dt);
    }else if(A.state==='decoy'&&S.noise){
      if(Math.abs(S.noise.x-A.x)>30){A.noiseWait=0;moveToward(A,S.noise.x,156,dt);}
      else if(S.upgraded){
        if(S.trap==='door'){
          var nd=null,ndd=1e9;
          (S.hides||[]).forEach(function(h){
            var d=Math.abs(h.x-A.x);if(d<ndd){ndd=d;nd=h;}});
          if(nd){A.x=nd.x;syncHost(S,A);}
        }
        A.state='trapped';A.trapT=RULES.trapTime;A.moving=false;
        markNoiseChecked(S,A);
        emit(S,'trapped',A);
      }else if((A.noiseWait=(A.noiseWait||0)+dt)<RULES.decoyLook){
        A.moving=false; /* at the noise, checking it - the pull holds */
      }else{
        A.lastSeen=S.noise.x;A.noiseWait=0;A.state='seek';
        markNoiseChecked(S,A);
        A.seekPhase='look';A.seekT=0;A.seekDir=A.dir;A.checkX=null;
        emit(S,'bait',A);
      }
    }else if(A.state==='seek'){
      /* search, don't camp: last-seen, look, one more point, give up */
      if(A.seekPhase==='go'){
        if(!moveToward(A,A.lastSeen,150,dt)){A.seekPhase='look';A.seekT=0;A.seekDir=A.dir;}
      }else if(A.seekPhase==='look'){
        A.moving=false;A.seekT+=dt;
        A.dir=A.seekT<0.65?A.seekDir:-A.seekDir;
        if(A.seekT>=1.3){
          A.seekPhase='check';A.seekT=0;
          A.checkX=A.lastSeen+(A.x<A.lastSeen?170:-170); /* Lock #2: check point may sit past the end */
        }
      }else if(A.seekPhase==='check'){
        if(!moveToward(A,A.checkX,132,dt)){A.seekPhase='look2';A.seekT=0;A.seekDir=A.dir;}
      }else{
        A.moving=false;A.seekT+=dt;
        A.dir=A.seekT<0.5?A.seekDir:-A.seekDir;
        if(A.seekT>=1.0){
          A.state='patrol';A.lostT=0;
          /* far zone on his assigned side: exit window, and the
             two Agents re-cover opposite approaches */
          A.target=agentsOf(S).length>1?(A.side<0?200:S.world-200)
            :(P.x<S.world/2?S.world-200:200);
          var wasHunted=S.hunted;
          if(!(S._giveUpCutCd>0)){cutTrace(S,RULES.giveUpTraceCut);
            if(agentsOf(S).length>1)S._giveUpCutCd=8;}
          if(wasHunted&&!S.hunted)emit(S,'lost',A);
        }
      }
    }else{ /* patrol: off your screen, he may be someone else — far only */
      A.state='patrol';A.lostT+=dt;
      if(A.lostT>2&&dist>650){
        var far=S.people.filter(function(n){
          return !isHostPerson(S,n)&&Math.abs(n.x-P.x)>RULES.hostSpawnDist;});
        var sided=far.filter(function(n){return (n.x-P.x)*(A.side||-1)>0;});
        if(sided.length)far=sided;
        if(far.length){
          var old=A.host;
          possess(S,far[Math.floor(Math.random()*far.length)],A.slot||0);
          old.pauseT=2;old.target=randomPatrolX(S);return;
        }
        A.lostT=0; /* nobody far: he stays himself (shared fix) */
      }
      /* Lock #2: no peopleOnFloor clamp on the Agent - patrol
         walks him through either end, then he regenerates in
         someone far (same on Board 1 and Board 3). */
      if(A.x<-80||A.x>S.world+80){ /* walked off: regenerate in someone far */
        var far2=S.people.filter(function(n){
          return !isHostPerson(S,n)&&Math.abs(n.x-P.x)>RULES.hostSpawnDist;});
        if(far2.length){var old2=A.host;
          possess(S,far2[Math.floor(Math.random()*far2.length)],A.slot||0);
          old2.x=P.x<S.world/2?S.world+40:-40;old2.target=randomPatrolX(S);return;}
        A.target=P.x<S.world/2?S.world+120:-120;
      }
      if(Math.abs(A.x-A.target)<10||(P.hidden&&Math.abs(A.target-P.x)<320))
        A.target=Math.random()<0.5?(A.x<S.world/2?-120:S.world+120) /* Lock #2: patrol target past the end */
          :(P.hidden?farPatrolX(S)
            :agentsOf(S).length>1
              ?(A.side<0?180+Math.random()*Math.max(200,S.world/2-180)
                        :S.world/2+Math.random()*Math.max(200,S.world/2-180))
              :randomPatrolX(S));
      moveToward(A,A.target,100,dt);
    }
    syncHost(S,A);
    if(!distracted&&!(A.passGraceT>0)&&
        Math.abs(A.x-P.x)<RULES.touchDist&&laneGap(S,A)<=RULES.laneTouch&&!P.hidden){
      if(!S.caught){S.caught=true;P.moving=false;A.dir=P.x>A.x?1:-1;
        emit(S,'caught',A);}
    }
  }
  /* Bruno's CAUGHT effect, shared: red flash, glitch slices,
     shaking CAUGHT over the 1.7s grab freeze. */
  function drawCaught(g,W,H){
    g.fillStyle='rgba(255,30,30,'+(0.16+Math.random()*0.18)+')';
    g.fillRect(0,0,W,H);
    for(var i=0;i<14;i++){
      g.fillStyle='rgba('+(Math.random()<0.5?'255,60,60':'70,255,122')+','+(0.2+Math.random()*0.4)+')';
      g.fillRect(Math.random()*W,Math.random()*H,80+Math.random()*220,3+Math.random()*5);
    }
    g.fillStyle='#ff5c5c';g.font='700 54px monospace';g.textAlign='center';
    g.shadowColor='rgba(255,0,0,.9)';g.shadowBlur=26;
    g.fillText('CAUGHT',W/2+(Math.random()-0.5)*10,H/2);
    g.shadowBlur=0;
  }
  root.XtrixRunner={RULES:RULES,tune:tune,cutTrace:cutTrace,
    moveToward:moveToward,randomPatrolX:randomPatrolX,farPatrolX:farPatrolX,
    canSee:canSee,syncHost:syncHost,syncHosts:syncHosts,agentsOf:agentsOf,
    pickHost:pickHost,pickHosts:pickHosts,possess:possess,spawnAgents:spawnAgents,
    traceAgentTarget:traceAgentTarget,updateTraceAgents:updateTraceAgents,
    updatePeople:updatePeople,separatePeople:separatePeople,movePlayer:movePlayer,dashPlayer:dashPlayer,
    laneGap:laneGap,trackLane:trackLane,cameraX:cameraX,
    onCamera:onCamera,updateTrace:updateTrace,toggleCode:toggleCode,
    updateCode:updateCode,decoyPull:decoyPull,throwDecoy:throwDecoy,updateDecoy:updateDecoy,
    decoyDistracted:decoyDistracted,decoyDistractedFor:decoyDistractedFor,scrambled:scrambled,
    startBypass:startBypass,unhide:unhide,hideAt:hideAt,
    updateBypass:updateBypass,dashLimit:dashLimit,
    updateIntercept:updateIntercept,updateAgent:updateAgent,
    drawCaught:drawCaught};
})(typeof window!=='undefined'?window:globalThis);
