/* XTRIX SHIPPED BUILDS (v416, D.L.: "complete it all").
   The last mile of the Modal system: brief → your Muse builds →
   package → Modal loop + proof → submit → Admin review → SHIP.
   When an Admin ships a build, it goes LIVE here: this module
   reads the public shipped channel (xtrixFreed action
   listShippedModalBuilds — creator name + package data only, no
   accounts, no emails), re-validates every package on read, and
   PLAYS shipped board packages on a data-only runner: the package
   is interpreted as data on the game's own rails — no package
   code ever runs, ever. A package that fails validation on read
   is skipped and counted, never served and never crashes the
   list. Unshipping removes the build on the next fetch.
   Until the backend redeploy lights the public channel up, the
   channel honestly falls back to this device's own submission
   mirror and says so — nothing is faked live. */
"use strict";
window.XtrixShipped=(function(){
  var MIRROR_KEY='xtrix-modal-submissions-v1';
  var cache=null; /* {builds:[],channel:'live'|'local'|'offline',invalidCount:n} */
  var previewPkg=null; /* mechanic package chosen for the fighting-copy preview */

  function pkgApi(){return window.XtrixModalPackage||null;}
  function valid(pkg){
    var a=pkgApi();if(!a)return null;
    var r=a.validate(pkg);return r.ok?r.package:null;
  }
  function view(id,pkg,source){
    return {id:String(id||pkg.id||''),kind:pkg.kind,title:pkg.title,
      creatorName:(pkg.creator&&pkg.creator.name)||'FREED BUILDER',
      package:pkg,source:source||'live'};
  }
  /* The local mirror: this device's own submission records (the
     same store Modal's submit writes). Only records already
     marked SHIPPED count — approving alone never lists a build. */
  function mirrorBuilds(){
    var out=[],invalid=0;
    try{
      var all=JSON.parse(localStorage.getItem(MIRROR_KEY)||'[]');
      (Array.isArray(all)?all:[]).forEach(function(rec,i){
        if(!rec||rec.status!=='SHIPPED'||!rec.package)return;
        var p=valid(rec.package);
        if(p)out.push(view('local-'+i,p,'local'));else invalid++;
      });
    }catch(e){}
    return {builds:out,invalidCount:invalid};
  }
  /* Public channel first. Any failure — endpoint not deployed
     yet, offline, bad answer — degrades to the local mirror and
     SAYS which channel answered. An empty live list is a real
     answer ("no shipped builds yet"), not a failure. */
  function fetchBuilds(){
    var endpoint=window.XTRIX_FREED_ENDPOINT;
    var local=mirrorBuilds();
    if(!endpoint)return Promise.resolve({builds:local.builds,channel:'local',invalidCount:local.invalidCount});
    var ctl=(typeof AbortController!=='undefined')?new AbortController():null;
    var timer=ctl?setTimeout(function(){ctl.abort();},9000):null;
    return fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},
      signal:ctl?ctl.signal:undefined,
      body:JSON.stringify({action:'listShippedModalBuilds'})})
      .then(function(r){return r.json().catch(function(){return {};}).then(function(d){
        if(!r.ok||!Array.isArray(d.builds))throw new Error('channel_down');
        return d;});})
      .then(function(d){
        if(timer)clearTimeout(timer);
        var out=[],invalid=Number(d.invalidCount)||0;
        d.builds.forEach(function(b){
          var p=b&&valid(b.package);
          if(p)out.push(view(b.id,p,'live'));else invalid++;
        });
        cache={builds:out,channel:'live',invalidCount:invalid};
        return cache;
      })
      .catch(function(){
        if(timer)clearTimeout(timer);
        cache={builds:local.builds,channel:'local',invalidCount:local.invalidCount};
        return cache;
      });
  }
  function cached(){return cache;}
  function cachedMechanics(){
    if(!cache)return [];
    var out=[];
    cache.builds.forEach(function(b){
      if(b.kind==='mechanic')(b.package.mechanics||[]).forEach(function(m){out.push({build:b,mechanic:m});});
      if(b.kind==='board')(b.package.mechanics||[]).forEach(function(m){out.push({build:b,mechanic:m});});
    });
    return out;
  }
  function setPreview(pkg){previewPkg=pkg||null;
    try{document.dispatchEvent(new CustomEvent('xtrix-shipped-preview'));}catch(e){}
    return previewPkg;}
  function previewMechanic(){
    if(!previewPkg)return null;
    return (previewPkg.mechanics||[]).filter(function(m){return m.id==='bullet-time';})[0]||null;
  }
  function previewPackage(){return previewPkg;}

  /* ---------- data-only board runner ----------
     The package is DATA: type/theme/length/floors/objective/exit,
     NPC + enforcer counts, the Agent flag, props as scenery, and
     the bounded mechanics registry. The runner interprets it with
     fixed game rules — speeds, the Agent unkillable and never
     grabbable, NPCs never targets — exactly the validator's
     promises, played. */
  var GROUND=0; /* sim units: x in board units, one ground line */
  function newSim(pkg){
    var b=pkg.board;
    var sim={pkg:pkg,W:Math.max(1200,b.length),t:0,x:70,dir:1,hp:3,
      done:false,won:false,msg:'',invuln:0,fireCd:0,reload:0,
      ammo:0,btUntil:-1,btCd:0,hacked:{},freedNpc:{},gotItem:false,
      surviveNeed:(b.objective==='survive')?30:0,hackNeed:0};
    var gun=(pkg.mechanics||[]).filter(function(m){return m.id==='firearm';})[0]||null;
    sim.gun=gun;sim.ammo=gun?gun.magazine:0;
    sim.bt=(pkg.mechanics||[]).filter(function(m){return m.id==='bullet-time';})[0]||null;
    sim.npcs=[];sim.enfs=[];sim.props=[];sim.terms=[];
    var i;
    for(i=0;i<b.npcs;i++)sim.npcs.push({x:180+((sim.W-360)*(b.npcs===1?0.5:i/(b.npcs))),ph:i*1.7});
    for(i=0;i<b.enforcers;i++)sim.enfs.push({x:sim.W*(0.35+0.5*(b.enforcers===1?0.5:i/Math.max(1,b.enforcers-1||1))),down:false,ph:i*2.1});
    (b.props||[]).forEach(function(p,i2){sim.props.push({name:p,x:140+i2*((sim.W-280)/Math.max(1,(b.props||[]).length))});});
    if(b.objective==='hack'){
      sim.hackNeed=Math.max(2,Math.min(4,b.floors+2));
      for(i=0;i<sim.hackNeed;i++)sim.terms.push({x:sim.W*(0.22+0.6*(sim.hackNeed===1?0.5:i/(sim.hackNeed-1))),prog:0});
    }
    sim.agent=b.agent?{x:-240}:null;
    sim.item=(b.objective==='retrieve')?{x:sim.W*0.7}:null;
    sim.exitX=sim.W-70;
    return sim;
  }
  function btActive(sim){return sim.bt&&sim.t<sim.btUntil;}
  function worldFactor(sim){return btActive(sim)?sim.bt.slowPct/100:1;}
  function stepSim(sim,input,dt){
    if(sim.done)return sim;
    input=input||{};
    sim.t+=dt;
    var wf=worldFactor(sim);
    /* bullet-time triggers */
    if(sim.bt&&sim.t>=sim.btCd){
      var trig=sim.bt.trigger;
      if((trig==='manual'&&input.bt)||
         (trig==='on-low-health'&&sim.hp<=1)||
         (trig==='on-spotted'&&sim.agent&&Math.abs(sim.agent.x-sim.x)<320)||
         (trig==='on-hack'&&input.hacking)){
        sim.btUntil=sim.t+sim.bt.durationMs/1000;
        sim.btCd=sim.t+(sim.bt.durationMs+sim.bt.cooldownMs)/1000;
      }
    }
    /* runner movement: walk 240, sprint 330 — the Agent is 300,
       so sprinting still never beats him for long (Lock rule). */
    var sp=input.sprint?330:240;
    if(input.left){sim.x-=sp*dt;sim.dir=-1;}
    if(input.right){sim.x+=sp*dt;sim.dir=1;}
    sim.x=Math.max(30,Math.min(sim.W-30,sim.x));
    if(sim.invuln>0)sim.invuln-=dt;
    /* NPCs wander gently; they are people, never targets. */
    sim.npcs.forEach(function(n){n.x+=Math.sin(sim.t*0.7+n.ph)*14*dt*wf;});
    /* enforcers drift toward the runner on their patch */
    sim.enfs.forEach(function(e){
      if(e.down)return;
      var d=sim.x-e.x;
      if(Math.abs(d)<260)e.x+=Math.sign(d)*46*dt*wf;
      if(Math.abs(d)<26&&sim.invuln<=0){
        sim.hp-=1;sim.invuln=1.1;sim.x-=sim.dir*46;
        sim.msg=sim.hp>0?'Enforcer hit you — '+sim.hp+' hearts left.':'The enforcers stopped you.';
        if(sim.hp<=0){sim.done=true;sim.won=false;}
      }
    });
    /* the Agent hunts at 300 and can never be harmed */
    if(sim.agent){
      var ad=sim.x-sim.agent.x;
      sim.agent.x+=Math.sign(ad)*300*dt*wf;
      if(Math.abs(ad)<24){sim.done=true;sim.won=false;sim.msg='The Agent caught you. He always could — no build can hurt him.';}
    }
    /* firearm (player/both): bounded data, enforcers only */
    if(sim.fireCd>0)sim.fireCd-=dt;
    if(sim.gun&&(sim.gun.holder==='player'||sim.gun.holder==='both')){
      if(sim.reload>0){sim.reload-=dt;if(sim.reload<=0)sim.ammo=sim.gun.magazine;}
      else if(input.fire&&sim.fireCd<=0){
        if(sim.ammo<=0){sim.reload=sim.gun.reloadMs/1000;sim.msg='Reloading…';}
        else{
          sim.ammo--;sim.fireCd=sim.gun.fireRateMs/1000;
          sim.shot={x:sim.x+sim.dir*20,dir:sim.dir,left:sim.gun.range};
        }
      }
    }
    if(sim.shot){
      var s=sim.shot;s.x+=s.dir*sim.gun.projectileSpeed*dt;s.left-=sim.gun.projectileSpeed*dt;
      sim.enfs.forEach(function(e){
        if(!e.down&&Math.abs(e.x-s.x)<20){e.down=true;s.left=0;sim.msg='Enforcer down — structure broken, takedown counted.';}
      });
      if(s.left<=0)sim.shot=null;
    }
    /* enforcer firearm: bounded return fire, never at NPCs */
    if(sim.gun&&(sim.gun.holder==='enforcer'||sim.gun.holder==='both')&&sim.invuln<=0){
      sim.enfs.forEach(function(e){
        if(e.down)return;
        if(Math.abs(e.x-sim.x)<sim.gun.range&&Math.random()<dt*0.5){
          sim.hp-=1;sim.invuln=1.1;sim.msg=sim.hp>0?'Enforcer fire hit you — '+sim.hp+' hearts left.':'Enforcer fire stopped you.';
          if(sim.hp<=0){sim.done=true;sim.won=false;}
        }
      });
    }
    /* objectives */
    var b=sim.pkg.board;
    input.hacking=false;
    if(b.objective==='hack'){
      sim.terms.forEach(function(tm,i){
        if(Math.abs(tm.x-sim.x)<44&&sim.hacked[i]!==true){
          input.hacking=true;
          if(input.hack){tm.prog+=dt;if(tm.prog>=1.2){sim.hacked[i]=true;sim.msg='Terminal '+(i+1)+' hacked.';}}
        }
      });
    }
    if(b.objective==='rescue'){
      sim.npcs.forEach(function(n,i){if(!sim.freedNpc[i]&&Math.abs(n.x-sim.x)<30){sim.freedNpc[i]=true;sim.msg='Person freed — '+(Object.keys(sim.freedNpc).length)+' of '+sim.npcs.length+'.';}});
    }
    if(b.objective==='retrieve'&&sim.item&&!sim.gotItem&&Math.abs(sim.item.x-sim.x)<30){
      sim.gotItem=true;sim.msg='Got it — carry it back to the start.';
    }
    function allDone(){
      if(b.objective==='escape')return true;
      if(b.objective==='hack')return sim.terms.every(function(_,i){return sim.hacked[i];});
      if(b.objective==='rescue')return sim.npcs.every(function(_,i){return sim.freedNpc[i];});
      if(b.objective==='survive')return sim.t>=sim.surviveNeed;
      if(b.objective==='retrieve')return sim.gotItem;
      return true;
    }
    var exitAt=(b.objective==='retrieve')?70:sim.exitX;
    if(allDone()&&Math.abs(sim.x-exitAt)<40){
      sim.done=true;sim.won=true;
      sim.msg='YOU MADE IT OUT — board complete.';
    }
    return sim;
  }
  function objectiveLine(sim){
    var b=sim.pkg.board;
    if(b.objective==='escape')return 'Reach the '+(b.exit||'exit')+' at the far end.';
    if(b.objective==='hack')return 'Hold HACK at every terminal ('+sim.terms.filter(function(_,i){return sim.hacked[i];}).length+'/'+sim.terms.length+'), then reach the '+(b.exit||'exit')+'.';
    if(b.objective==='rescue')return 'Walk to every person to free them ('+Object.keys(sim.freedNpc).length+'/'+sim.npcs.length+'), then reach the '+(b.exit||'exit')+'.';
    if(b.objective==='survive')return 'Survive '+Math.max(0,Math.ceil(sim.surviveNeed-sim.t))+'s, then reach the '+(b.exit||'exit')+'.';
    if(b.objective==='retrieve')return sim.gotItem?'Carry it back to the start.':'Reach the item, grab it, bring it back.';
    return 'Reach the exit.';
  }

  /* ---------- overlay player (browser) ---------- */
  function css(){
    if(document.getElementById('xtrix-shipped-css'))return;
    var s=document.createElement('style');s.id='xtrix-shipped-css';
    s.textContent=[
    '#xtrixShippedPlay{position:fixed;inset:0;z-index:10001;background:rgba(1,6,4,.96);color:#eafff0;font-family:\'Segoe UI\',system-ui,-apple-system,Roboto,Arial,sans-serif;display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box}',
    '#xtrixShippedPlay .s-panel{width:min(860px,96vw);max-height:94dvh;overflow-y:auto;border:1px solid rgba(43,255,160,.85);background:linear-gradient(180deg,rgba(0,26,22,.97),rgba(0,10,8,.97));padding:14px 16px;box-sizing:border-box;box-shadow:0 0 30px rgba(0,255,170,.25)}',
    '#xtrixShippedPlay h2{margin:0;color:#2bff9a;letter-spacing:.14em;font-size:clamp(15px,3vmin,21px)}',
    '#xtrixShippedPlay p{margin:5px 0;line-height:1.4;font-size:clamp(12px,2.3vmin,14.5px)}',
    '#xtrixShippedPlay .s-sub{color:#c8ffd8}',
    '#xtrixShippedPlay canvas{width:100%;height:auto;display:block;border:1px solid rgba(43,255,160,.5);background:#02120c}',
    '#xtrixShippedPlay .s-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}',
    '#xtrixShippedPlay button{background:rgba(0,24,14,.92);color:#eafff0;border:1px solid rgba(43,255,160,.9);padding:10px 16px;font:inherit;font-weight:700;letter-spacing:.08em;cursor:pointer;touch-action:none}',
    '#xtrixShippedPlay .s-hud{color:#ffd166;font-weight:700;min-height:1.4em}'
    ].join('');
    document.head.appendChild(s);
  }
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  var THEMES={office:['#06283a','#02120c'],hotel:['#2a1a3a','#0c0616'],vault:['#0a2a3a','#020c12'],rooftop:['#123a2a','#04120c'],ship:['#0a1e3a','#020812'],street:['#1e2a3a','#060a10'],custom:['#123324','#02120c']};
  function draw(cv,sim){
    var g=cv.getContext('2d');if(!g)return;
    var W=cv.width,H=cv.height,b=sim.pkg.board;
    var cols=THEMES[b.theme]||THEMES.custom;
    var grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,cols[0]);grad.addColorStop(1,cols[1]);
    g.fillStyle=grad;g.fillRect(0,0,W,H);
    var cam=Math.max(0,Math.min(sim.W-W,sim.x-W/2));
    var feet=H-36;
    g.strokeStyle='rgba(70,255,122,.75)';g.lineWidth=2;
    g.beginPath();g.moveTo(0,feet);g.lineTo(W,feet);g.stroke();
    function fig(x,y,h,color,label){
      if(x<-30||x>W+30)return;
      g.strokeStyle=color;g.fillStyle=color;g.lineWidth=Math.max(2,h/16);
      g.beginPath();g.arc(x,y-h,h*0.13,0,Math.PI*2);g.fill();
      g.beginPath();g.moveTo(x,y-h*0.86);g.lineTo(x,y-h*0.45);
      g.moveTo(x,y-h*0.45);g.lineTo(x-h*0.18,y);g.moveTo(x,y-h*0.45);g.lineTo(x+h*0.18,y);
      g.moveTo(x,y-h*0.74);g.lineTo(x-h*0.2,y-h*0.5);g.moveTo(x,y-h*0.74);g.lineTo(x+h*0.2,y-h*0.5);g.stroke();
      if(label){g.font='700 10px monospace';g.textAlign='center';g.fillText(label,x,y-h-8);g.textAlign='left';}
    }
    sim.props.forEach(function(p){var x=p.x-cam;
      g.fillStyle='rgba(85,230,255,.25)';g.fillRect(x-17,feet-26,34,26);
      g.fillStyle='rgba(216,255,226,.85)';g.font='9px monospace';g.fillText(String(p.name).slice(0,10),x-16,feet-30);});
    sim.terms.forEach(function(tm,i){var x=tm.x-cam;
      g.fillStyle=sim.hacked[i]?'#2bff9a':'#19d3ff';g.fillRect(x-12,feet-52,24,52);
      g.fillStyle='#02120c';g.font='700 9px monospace';g.fillText(sim.hacked[i]?'DONE':'HACK',x-11,feet-56);
      if(!sim.hacked[i]&&tm.prog>0){g.fillStyle='#ffd166';g.fillRect(x-12,feet-60,24*Math.min(1,tm.prog/1.2),4);}});
    if(sim.item&&!sim.gotItem){var ix=sim.item.x-cam;g.fillStyle='#ffd166';g.beginPath();g.arc(ix,feet-20,8,0,Math.PI*2);g.fill();}
    sim.npcs.forEach(function(n,i){fig(n.x-cam,feet,44,sim.freedNpc[i]?'#7dffb0':'rgba(180,240,255,.9)',sim.freedNpc[i]?'FREED':'');});
    sim.enfs.forEach(function(e){if(!e.down)fig(e.x-cam,feet,52,'#ff4655','ENFORCER');});
    if(sim.agent)fig(sim.agent.x-cam,feet,62,'#ff2233','AGENT');
    var exitAt=(b.objective==='retrieve')?70:sim.exitX,ex=exitAt-cam;
    g.strokeStyle='#ffd166';g.lineWidth=2;g.strokeRect(ex-16,feet-64,32,64);
    g.fillStyle='#ffd166';g.font='700 10px monospace';g.textAlign='center';
    g.fillText(String(b.exit||'EXIT').toUpperCase(),ex,feet-72);g.textAlign='left';
    if(sim.shot){g.strokeStyle='#ffd166';g.lineWidth=3;g.beginPath();g.moveTo(sim.shot.x-cam-14,feet-34);g.lineTo(sim.shot.x-cam,feet-34);g.stroke();}
    fig(sim.x-cam,feet,56,sim.invuln>0&&Math.floor(sim.t*10)%2?'rgba(70,255,122,.35)':'#46ff7a','YOU');
    if(btActive(sim)){g.fillStyle='rgba(25,211,255,.10)';g.fillRect(0,0,W,H);
      g.fillStyle='#19d3ff';g.font='700 12px monospace';
      g.fillText('BULLET TIME — WORLD AT '+sim.bt.slowPct+'% SPEED',10,18);}
    g.fillStyle='#eafff0';g.font='700 13px monospace';
    g.fillText('♥ '.repeat(Math.max(0,sim.hp))+(sim.gun?' · AMMO '+(sim.reload>0?'RELOADING':sim.ammo+'/'+sim.gun.magazine):''),10,H-10);
  }
  function play(build){
    if(typeof document==='undefined'||!build||!build.package)return false;
    var pkg=valid(build.package);if(!pkg||pkg.kind!=='board')return false;
    css();
    var old=document.getElementById('xtrixShippedPlay');if(old)old.remove();
    var root=el('div');root.id='xtrixShippedPlay';root.setAttribute('role','dialog');
    var panel=el('div','s-panel');
    panel.appendChild(el('h2',null,'▶ '+(pkg.title||'SHIPPED BUILD')));
    panel.appendChild(el('p','s-sub','A shipped build by '+((pkg.creator&&pkg.creator.name)||'FREED BUILDER')+' — played from its package data on the game\u2019s own rails. No package code runs.'));
    var hud=el('p','s-hud','');panel.appendChild(hud);
    var cv=document.createElement('canvas');cv.width=820;cv.height=300;panel.appendChild(cv);
    panel.appendChild(el('p',null,'Move: ◀ ▶ or A/D · Sprint: SHIFT · '+(pkg.board.objective==='hack'?'HACK: hold E at a terminal · ':'')+((pkg.mechanics||[]).some(function(m){return m.id==='firearm';})?'FIRE: F · ':'')+((pkg.mechanics||[]).some(function(m){return m.id==='bullet-time';})?'BULLET TIME: B · ':'')+'On touch screens, hold the buttons below.'));
    var row=el('div','s-row');
    var keys={};
    function hold(btn,code){var on=function(e){e.preventDefault();keys[code]=true;},off=function(){keys[code]=false;};
      btn.addEventListener('pointerdown',on);btn.addEventListener('pointerup',off);btn.addEventListener('pointerleave',off);btn.addEventListener('pointercancel',off);}
    [['◀','left'],['▶','right'],['SPRINT','sprint'],['HACK','hack'],['FIRE','fire'],['TIME','bt']].forEach(function(pair){
      var b=el('button',null,pair[0]);b.type='button';hold(b,pair[1]);row.appendChild(b);});
    var closeB=el('button',null,'CLOSE');closeB.type='button';row.appendChild(closeB);
    panel.appendChild(row);
    root.appendChild(panel);document.body.appendChild(root);
    var sim=newSim(pkg),last=performance.now(),raf=0,closed=false;
    function kd(e){var k=e.key.toLowerCase();
      if(k==='arrowleft'||k==='a')keys.left=true;else if(k==='arrowright'||k==='d')keys.right=true;
      else if(k==='shift')keys.sprint=true;else if(k==='f')keys.fire=true;else if(k==='b')keys.bt=true;else if(k==='e')keys.hack=true;
      if(['arrowleft','arrowright'].indexOf(k)>=0)e.preventDefault();}
    function ku(e){var k=e.key.toLowerCase();
      if(k==='arrowleft'||k==='a')keys.left=false;else if(k==='arrowright'||k==='d')keys.right=false;
      else if(k==='shift')keys.sprint=false;else if(k==='f')keys.fire=false;else if(k==='b')keys.bt=false;else if(k==='e')keys.hack=false;}
    document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);
    function close(){if(closed)return;closed=true;cancelAnimationFrame(raf);
      document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku);root.remove();}
    closeB.addEventListener('click',close);
    hud.textContent=objectiveLine(sim);
    (function frame(now){
      if(closed)return;
      var dt=Math.min(0.05,(now-last)/1000);last=now;
      stepSim(sim,keys,dt);draw(cv,sim);
      hud.textContent=sim.done
        ?(sim.won?('BOARD COMPLETE — "'+(pkg.title||'UNTITLED')+'" by '+((pkg.creator&&pkg.creator.name)||'FREED BUILDER')+'. This build shipped through Modal review, and you just played it live in the game.'):('RUN OVER — '+(sim.msg||'try again.')+' Close and play it again any time.'))
        :(objectiveLine(sim)+(sim.msg?' · '+sim.msg:''));
      if(!sim.done)raf=requestAnimationFrame(frame);
    })(last);
    return true;
  }

  /* ---------- Modal section ---------- */
  function sectionCss(){
    if(document.getElementById('xtrix-shipped-sec-css'))return;
    var s=document.createElement('style');s.id='xtrix-shipped-sec-css';
    s.textContent=[
    '.m-shipped{border:1px solid rgba(255,209,102,.8);background:rgba(24,18,0,.9);padding:10px 12px;display:flex;flex-direction:column;gap:7px}',
    '.m-shipped h3{margin:0;color:#ffd166;letter-spacing:.16em;font-size:clamp(13px,2.6vmin,18px)}',
    '.m-shipped p{margin:0;line-height:1.35;font-size:clamp(11px,2.2vmin,14px)}',
    '.m-shipped .s-build{border:1px solid rgba(43,255,160,.5);background:rgba(0,18,12,.8);padding:8px 10px}',
    '.m-shipped .s-build b{color:#fff;letter-spacing:.05em}',
    '.m-shipped .s-build span{color:#c8ffd8}',
    '.m-shipped button{background:rgba(0,40,24,.95);color:#eafff0;border:1px solid #2bff9a;padding:8px 14px;font:inherit;font-weight:800;letter-spacing:.06em;cursor:pointer;margin-top:6px}'
    ].join('');
    document.head.appendChild(s);
  }
  function featureNote(pkg){
    return 'SHIPPED FEATURE — "'+(pkg.title||'UNTITLED')+'" by '+((pkg.creator&&pkg.creator.name)||'FREED BUILDER')+'. What it promises, in its builder\u2019s own brief: '+(pkg.brief&&pkg.brief.goal?pkg.brief.goal:'(no goal written)')+' Honest rule: a feature is live only where the game already supports what it describes. Anything in it that needs new engine code needs a game update — it is listed here, credited, and NOT faked as running.';
  }
  function section(){
    sectionCss();
    var box=el('section','m-shipped');box.id='xtrixShippedSection';
    box.appendChild(el('h3',null,'SHIPPED BUILDS — PLAY WHAT THE COMMUNITY BUILT'));
    var body=el('div');body.appendChild(el('p',null,'Loading shipped builds…'));
    box.appendChild(body);
    fetchBuilds().then(function(res){
      body.innerHTML='';
      body.appendChild(el('p',null,res.channel==='live'
        ?'These builds passed Admin review and were SHIPPED — they are live in the game right now. Playing one runs its package as data on the game\u2019s own rails; no package code ever runs.'
        :'The live shipped channel is not answering yet (it lights up with the next backend update), so this list shows builds shipped on THIS device. Nothing here is faked: if it is not shipped, it is not listed.'));
      if(res.invalidCount)body.appendChild(el('p',null,res.invalidCount+' shipped package(s) failed the safety check on read and were skipped — Admin can see and unship them.'));
      if(!res.builds.length){body.appendChild(el('p',null,'No shipped builds yet. Finish the loop above — brief, package, proof, submit, review, SHIP — and the first build here could be yours.'));return;}
      res.builds.forEach(function(b){
        var row=el('div','s-build');
        row.appendChild(el('b',null,b.title||'UNTITLED BUILD'));
        row.appendChild(el('span',null,' — by '+b.creatorName+' · '+(b.kind||'board').toUpperCase()+(b.source==='local'?' · shipped on this device':'')));
        if(b.kind==='board'){
          row.appendChild(el('p',null,(b.package.board.type||'')+' · '+(b.package.board.theme||'')+' · objective '+(b.package.board.objective||'')+' · exit '+(b.package.board.exit||'')+((b.package.mechanics&&b.package.mechanics.length)?' · mechanics: '+b.package.mechanics.map(function(m){return m.id;}).join(', '):'')));
          var pb=el('button',null,'▶ PLAY THIS BOARD');pb.type='button';
          pb.addEventListener('click',function(){play(b);});
          row.appendChild(pb);
        }else if(b.kind==='mechanic'){
          row.appendChild(el('p',null,'SHIPPED MECHANIC — live in the fighting-copy preview list: pick mode 3 FIGHTING MECHANICS and the copy can preview it. Mechanics in this build: '+(b.package.mechanics||[]).map(function(m){return m.id;}).join(', ')+'.'));
          var vb=el('button',null,'PREVIEW IN THE FIGHTING COPY');vb.type='button';
          vb.addEventListener('click',function(){setPreview(b.package);});
          row.appendChild(vb);
        }else{
          row.appendChild(el('p',null,featureNote(b.package)));
        }
        body.appendChild(row);
      });
      var mechs=cachedMechanics();
      if(mechs.length){
        body.appendChild(el('p',null,'FIGHTING-COPY PREVIEW LIST — shipped mechanics anyone can preview: '+mechs.map(function(x){return x.mechanic.id+' (from "'+(x.build.title||'UNTITLED')+'")';}).join(' · ')+'. Tap PREVIEW on a mechanic build, then run the mode 3 loop floor.'));
      }
    });
    return box;
  }

  return {fetchBuilds:fetchBuilds,cached:cached,cachedMechanics:cachedMechanics,
    mirrorBuilds:mirrorBuilds,setPreview:setPreview,previewMechanic:previewMechanic,
    previewPackage:previewPackage,newSim:newSim,stepSim:stepSim,objectiveLine:objectiveLine,
    featureNote:featureNote,play:play,section:section};
})();
