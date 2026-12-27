/* XTRIX Admin Console (v335 pending highlight; v332, D.L. 24 Dec 2026).
   Dedicated page: player-admin controls live here, not on the
   title screen. This page is public code and grants nothing by
   itself — Google sign-in + the xtrixFreed backend decide who is
   admin (verified email configured server-side at deploy time,
   never in this repo). No stats, emails or buttons load until
   the server confirms admin; every action re-checks server-side.
   Tracking is a combined report (v333): aggregate counts PLUS
   individual player rows, here only, approved admins only.
   Early-access emails likewise appear only here, only for admin. */
"use strict";
(function(){
  var SDK='https://www.gstatic.com/firebasejs/10.14.1/';
  var user=null,isAdmin=false,auth=null;
  function el(id){return document.getElementById(id);}
  function escapeHtml(s){return String(s==null?'':s).replace(/[&<>\"']/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function n(v){return Number.isFinite(Number(v))?Math.max(0,Math.round(Number(v))):0;}
  function fmtTime(s){s=Math.round(Number(s)||0);
    return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}

  /* ---------- combined tracking render (pure, unit-tested) ---------- */
  function card(label,value,sub,alert){
    return '<div class="card'+(alert?' pending-alert':'')+'"><div class="card-v">'+escapeHtml(value)+'</div>'+
      '<div class="card-l">'+escapeHtml(label)+'</div>'+
      (sub?'<div class="card-s">'+escapeHtml(sub)+'</div>':'')+'</div>';}
  function fmtDate(t){return t?new Date(t).toLocaleDateString():'—';}
  function playersHTML(d){
    var rows=Array.isArray(d.players)?d.players:null;
    if(!rows)return '<h3>INDIVIDUAL PLAYERS</h3><p class="dim">'+
      'Player rows arrive with the next backend deploy.</p>';
    if(!rows.length)return '<h3>INDIVIDUAL PLAYERS</h3>'+
      '<p class="dim">No signed-in players yet.</p>';
    var h='<h3>INDIVIDUAL PLAYERS ('+n(d.playersTotal||rows.length)+
      (d.playersTotal>rows.length?' — showing '+rows.length+' most recent':'')+
      ')</h3><div class="scroll-x"><table><thead><tr><th>PLAYER</th>'+
      '<th>LAST SEEN</th><th>JOINED</th><th>PROGRESS</th><th>LEVELS</th>'+
      '<th>TOP SCORE</th><th>FASTEST</th><th>FREED</th><th>BOARDS</th>'+
      '</tr></thead><tbody>';
    h+=rows.map(function(p){
      var who=p.gamertag||p.freedName||p.displayName||p.email||'RUNNER';
      var sub=[p.email&&p.email!==who?p.email:null,
        p.displayName&&p.displayName!==who?p.displayName:null,
        p.runner==='runnerF'?'female Runner':p.runner==='runnerM'?'male Runner':null]
        .filter(Boolean).join(' · ');
      var boards=[1,2,3,4,5].map(function(id){
        var b=(p.boards&&(p.boards[id]||p.boards[String(id)]))||{};
        return 'B'+id+(b.completed?'✓':'·')+
          (b.score!=null?' '+n(b.score)+'/'+fmtTime(b.time):'');
      }).join('  ');
      return '<tr><td><b>'+escapeHtml(who)+'</b>'+
        (sub?'<br><span class="dim">'+escapeHtml(sub)+'</span>':'')+'</td>'+
        '<td>'+escapeHtml(fmtDate(p.lastSeen))+'</td>'+
        '<td>'+escapeHtml(fmtDate(p.createdAt))+'</td>'+
        '<td>BOARD '+n(p.board)+' · LEVEL '+n(p.level)+
        '<br><span class="dim">highest done: '+
        (p.highestCompleted?'BOARD '+n(p.highestCompleted):'none')+'</span></td>'+
        '<td><b>'+n(p.levelsCompleted)+'</b>/5</td>'+
        '<td>'+n(p.topScore)+'</td>'+
        '<td>'+(p.fastestTime?fmtTime(p.fastestTime):'—')+'</td>'+
        '<td>'+(p.freed?'FREED':'—')+'</td>'+
        '<td>'+escapeHtml(boards)+'</td></tr>';
    }).join('');
    return h+'</tbody></table></div>';
  }
  function statsHTML(d){
    d=d||{};
    var h='<div class="cards">'+
      card('SIGNED IN (LOGINS)',n(d.signedIn),'jacked in with Google at least once')+
      card('ACTIVE 24H',n(d.active24h))+card('ACTIVE 7D',n(d.active7d))+
      card('ACTIVE 30D',n(d.active30d))+
      card('NEW 24H',n(d.new24h))+card('NEW 7D',n(d.new7d))+
      card('FREED',n(d.freed),'all Boards 1-5 complete')+
      card('FREED 7D',n(d.freed7d))+
      card('PLAYERS WITH SCORES',n(d.playersWithScores))+
      card('HIGHEST SCORE',n(d.highestScore))+
      card('FASTEST CLEAR',d.fastestTime?fmtTime(d.fastestTime):'—')+
      card('LEVELS COMPLETED',n(d.levelsCompleted),'board completions, all players')+
      card('PENDING REVIEW',n(d.pendingSuggestions),n(d.pendingSuggestions)?'needs your decision':null,n(d.pendingSuggestions)>0)+
      '</div>';
    if(Array.isArray(d.trend))
      h+='<p class="dim">Last seen by day (today → 6d ago): '+d.trend.map(n).join(' · ')+'</p>';
    if(d.publicScores){
      var p=d.publicScores;
      h+='<h3>PUBLIC LIST (GUESTS INCLUDED)</h3><div class="cards">'+
        card('PUBLIC PLAYERS',n(p.players),'guest + signed-in score rows')+
        card('GUEST ROWS',n(p.guestRows),'no gamertag shown')+
        card('PUBLIC ACTIVE 7D',n(p.active7d))+
        card('PUBLIC ACTIVE 30D',n(p.active30d))+
        card('PUBLIC LEVELS DONE',n(p.levelsCompleted))+'</div>';
    }
    if(d.playersByHighest){
      h+='<h3>PLAYERS BY HIGHEST BOARD COMPLETED</h3><p>'+
        [0,1,2,3,4,5].map(function(b){
          return (b===0?'NONE':'BOARD '+b)+' <b>'+n(d.playersByHighest[b])+'</b>';
        }).join(' · ')+'</p>';
    }
    if(d.boards){
      var names={1:'B1 OFFICE',2:'B2 CHAIR',3:'B3 SWITCHBOARD',4:'B4 VAULT',5:'B5 ROOF'};
      h+='<h3>PER BOARD</h3><table><thead><tr><th>BOARD</th><th>COMPLETED</th>'+
        '<th>TRACKED</th><th>TOP SCORE</th><th>AVG SCORE</th><th>FASTEST</th></tr></thead><tbody>'+
        [1,2,3,4,5].map(function(id){
          var b=d.boards[id]||d.boards[String(id)]||{};
          return '<tr><td>'+names[id]+'</td><td><b>'+n(b.completed)+'</b></td><td>'+
            n(b.players)+'</td><td>'+n(b.highestScore)+'</td><td>'+n(b.avgScore)+
            '</td><td>'+(b.fastestTime?fmtTime(b.fastestTime):'—')+'</td></tr>';
        }).join('')+'</tbody></table>';
    }
    if(d.pending){
      var pp=d.pending,parts=[];
      Object.keys(pp.bySource||{}).forEach(function(k){parts.push(n(pp.bySource[k])+' '+k);});
      Object.keys(pp.byCategory||{}).forEach(function(k){parts.push(n(pp.byCategory[k])+' '+k);});
      h+='<h3>REVIEW QUEUE</h3><p'+(n(pp.pending)?' class="pending-banner"':'')+'><b>'+n(pp.pending)+'</b> PENDING'+
        (parts.length?' — '+escapeHtml(parts.join(' · ')):'')+
        (pp.earlyAccess?' · early access <span class="pending-count">'+n(pp.earlyAccess.pending)+
          ' pending</span> / <b>'+n(pp.earlyAccess.approved)+'</b> approved / <b>'+
          n(pp.earlyAccess.rejected)+'</b> rejected':'')+'</p>';
      if(pp.oldestPendingAt)
        h+='<p class="dim">Oldest pending: '+
          escapeHtml(new Date(pp.oldestPendingAt).toLocaleDateString())+'</p>';
    }
    if(d.accuracy&&(d.accuracy.invalidScores||d.accuracy.noActivityStamp))
      h+='<p class="dim">Data check: '+n(d.accuracy.invalidScores)+
        ' invalid score entries excluded · '+n(d.accuracy.noActivityStamp)+
        ' accounts with no activity stamp.</p>';
    return h+playersHTML(d)+'<p class="dim">Combined report: aggregate counts '+
      'plus individual signed-in players, approved admins only. '+
      'Guests appear only in the public-list totals.</p>';
  }
  function earlyHTML(reqs){
    if(!reqs||!reqs.length)return '<p class="dim">No early access requests yet.</p>';
    var sorted=reqs.slice().sort(function(a,b){
      return (a.status==='pending'?0:1)-(b.status==='pending'?0:1);});
    var pending=sorted.filter(function(x){return x.status==='pending';}).length;
    var h=pending?'<p class="pending-banner" role="alert">⚠ '+pending+
      ' PENDING — waiting for your approval</p>':'';
    return h+sorted.map(function(x){
      var isPending=x.status==='pending';
      return '<div class="item'+(isPending?' pending':'')+'"><div class="item-main"><b>'+escapeHtml(x.email)+'</b>'+
        (isPending?'<span class="pending-badge">PENDING</span>':'')+
        '<span class="dim">'+escapeHtml(x.status)+
        (x.createdAt?' · '+escapeHtml(new Date(x.createdAt).toLocaleDateString()):'')+
        '</span></div><div class="item-actions">'+
        '<button type="button" class="btn" data-early-approve="'+escapeHtml(x.id)+'">APPROVE</button>'+
        '<button type="button" class="btn" data-early-reject="'+escapeHtml(x.id)+'">REJECT</button>'+
        '</div></div>';}).join('');
  }
  function suggestionsHTML(items){
    var pending=(items||[]).filter(function(x){return x.status==='pending';});
    if(!pending.length)return '<p class="dim">No pending suggestions.</p>';
    return '<p class="pending-banner" role="alert">⚠ '+pending.length+
      ' PENDING — waiting for your review</p>'+pending.map(function(x){
      return '<div class="item pending"><div class="item-main"><b>'+escapeHtml(x.title)+'</b>'+
        '<span class="pending-badge">PENDING</span>'+
        '<span class="dim">'+escapeHtml(x.category||'')+' · by '+
        escapeHtml(x.freedName||'FREED')+
        ((x.context&&(x.context.floorId||x.context.room))?
          ' · '+escapeHtml(x.context.floorId||'')+' '+escapeHtml(x.context.room||''):'')+
        '</span><p>'+escapeHtml(x.details)+'</p></div>'+
        '<div class="item-actions">'+
        '<button type="button" class="btn" data-review="approved" data-id="'+escapeHtml(x.id)+'">APPROVE</button>'+
        '<button type="button" class="btn" data-review="rejected" data-id="'+escapeHtml(x.id)+'">REJECT</button>'+
        '</div></div>';}).join('');
  }

  /* ---------- Modal submissions: preview + review (v339) ---------- */
  function modalSorted(items){
    return (items||[]).slice().sort(function(a,b){
      return (a.status==='pending'?0:1)-(b.status==='pending'?0:1);});
  }
  function modalHTML(items){
    var sorted=modalSorted(items);
    if(!sorted.length)return '<p class="dim">No Modal submissions yet.</p>';
    var pending=sorted.filter(function(x){return x.status==='pending';}).length;
    var h=pending?'<p class="pending-banner" role="alert">⚠ '+pending+
      ' PENDING — Modal board packages waiting for your review</p>':'';
    return h+sorted.map(function(x,i){
      var pkg=x.package||{},b=pkg.board||{};
      var isPending=x.status==='pending';
      var details=[b.type,b.theme,'objective '+(b.objective||'—'),
        'exit '+(b.exit||'—'),'length '+n(b.length),n(b.floors)+' floor(s)',
        n(b.npcs)+' NPCs',n(b.enforcers)+' enforcers',
        'Agent '+(b.agent?'hunts':'off'),
        (b.props&&b.props.length?'props: '+b.props.join(', '):'no props'),
        ((pkg.mechanics||[]).length?'mechanics: '+pkg.mechanics.map(function(m){
          return m.id==='firearm'?('FIREARM holder '+m.holder+' · dmg '+m.damage+
            ' · fire '+m.fireRateMs+'ms · mag '+m.magazine+' · reload '+
            m.reloadMs+'ms · range '+m.range+' · projectile '+m.projectileSpeed+
            ' · Agent unkillable · NPCs not targets')
            :m.id==='bullet-time'?('BULLET TIME trigger '+m.trigger+' · world '+
              m.slowPct+'% · '+m.durationMs+'ms · cooldown '+m.cooldownMs+'ms'):m.id;}).join('; ')
          :'no mechanics')]
        .filter(Boolean).join(' · ');
      return '<div class="item'+(isPending?' pending':'')+'"><div class="item-main">'+
        '<b>'+escapeHtml(pkg.title||'UNTITLED BOARD')+'</b>'+
        (isPending?'<span class="pending-badge">PENDING</span>':'')+
        (x.status==='shipped'?'<span class="pending-badge">SHIPPED — LIVE IN THE GAME</span>':'')+
        (x.shippedInvalid?'<span class="pending-badge">⚠ SHIPPED BUT INVALID — NOT LIVE, UNSHIP IT</span>':'')+
        '<span class="dim">'+escapeHtml(x.status||'')+' · kind '+escapeHtml(pkg.kind||'board')+' · by '+
        escapeHtml(x.creatorName||(pkg.creator&&pkg.creator.name)||'FREED')+
        (x.freedName?' ('+escapeHtml(x.freedName)+')':'')+
        (x.createdAt?' · '+escapeHtml(new Date(x.createdAt).toLocaleDateString()):'')+
        '</span><span>'+escapeHtml(details)+'</span>'+
        '<span class="dim">fragments: '+
        escapeHtml((pkg.fragments||[]).join(' + ')||'none')+
        ' · creator completed loop: '+
        (pkg.proof&&pkg.proof.creatorCompleted?'yes':'no')+
        ' · original work: '+(pkg.rights&&pkg.rights.original?'yes':'no')+'</span>'+
        (b.notes?'<p>'+escapeHtml(b.notes)+'</p>':'')+
        (x.reviewNote?'<p class="dim">Review note: '+escapeHtml(x.reviewNote)+'</p>':'')+
        '<canvas class="modal-preview" width="720" height="225" data-preview="'+i+
        '" aria-label="Board preview"></canvas></div>'+
        '<div class="item-actions">'+
        '<button type="button" class="btn" data-modal-play="'+i+'">PLAY LOOP</button>'+
        '<button type="button" class="btn" data-modal-review="approved" data-id="'+escapeHtml(x.id)+'">APPROVE</button>'+
        (x.status==='approved'?'<button type="button" class="btn" data-modal-review="shipped" data-id="'+escapeHtml(x.id)+'">🚀 SHIP — GO LIVE IN THE GAME</button>':'')+
        (x.status==='shipped'?'<button type="button" class="btn" data-modal-review="approved" data-id="'+escapeHtml(x.id)+'">UNSHIP — TAKE OUT OF THE GAME</button>':'')+
        '<button type="button" class="btn" data-modal-review="needs-changes" data-id="'+escapeHtml(x.id)+'">NEEDS CHANGES</button>'+
        '<button type="button" class="btn" data-modal-review="rejected" data-id="'+escapeHtml(x.id)+'">REJECT</button>'+
        '</div></div>';}).join('');
  }
  /* Canvas strip preview: a readable sketch of the submitted board,
     not the game. Runner runs the route; Agent trails if it hunts. */
  function drawPreview(cv,pkg,t){
    if(!cv||!cv.getContext)return;
    var g=cv.getContext('2d');if(!g)return;
    var W=cv.width||720,H=cv.height||225;
    pkg=pkg||{};var b=pkg.board||{};
    t=((Number(t)||0)%1+1)%1;
    var themes={office:['#06283a','#02120c'],hotel:['#2a1a3a','#0c0616'],
      vault:['#0a2a3a','#020c12'],rooftop:['#123a2a','#04120c'],
      ship:['#0a1e3a','#020812'],street:['#1e2a3a','#060a10'],
      custom:['#123324','#02120c']};
    var cols=themes[b.theme]||themes.custom;
    var grad=g.createLinearGradient(0,0,0,H);
    grad.addColorStop(0,cols[0]);grad.addColorStop(1,cols[1]);
    g.fillStyle=grad;g.fillRect(0,0,W,H);
    var floors=Math.max(1,Math.min(6,n(b.floors)||1));
    var ground=H-34;
    g.strokeStyle='rgba(70,255,122,.75)';g.lineWidth=2;
    for(var f=0;f<floors;f++){
      var y=ground-f*((H-70)/Math.max(1,floors));
      g.beginPath();g.moveTo(8,y);g.lineTo(W-8,y);g.stroke();}
    function figure(x,feet,h,color,label){
      g.strokeStyle=color;g.fillStyle=color;g.lineWidth=Math.max(2,h/16);
      g.beginPath();g.arc(x,feet-h,h*0.13,0,Math.PI*2);g.fill();
      g.beginPath();
      g.moveTo(x,feet-h*0.86);g.lineTo(x,feet-h*0.45);
      g.moveTo(x,feet-h*0.45);g.lineTo(x-h*0.18,feet);
      g.moveTo(x,feet-h*0.45);g.lineTo(x+h*0.18,feet);
      g.moveTo(x,feet-h*0.74);g.lineTo(x-h*0.2,feet-h*0.5);
      g.moveTo(x,feet-h*0.74);g.lineTo(x+h*0.2,feet-h*0.5);
      g.stroke();
      if(label){g.font='700 10px monospace';g.textAlign='center';
        g.fillText(label,x,feet-h-8);g.textAlign='left';}}
    var props=Array.isArray(b.props)?b.props.slice(0,10):[];
    props.forEach(function(prop,i){
      var x=40+i*((W-140)/Math.max(1,props.length));
      g.fillStyle='rgba(85,230,255,.28)';
      g.strokeStyle='rgba(85,230,255,.8)';g.lineWidth=1;
      g.fillRect(x,ground-26,34,26);g.strokeRect(x,ground-26,34,26);
      g.fillStyle='rgba(216,255,226,.85)';g.font='9px monospace';
      g.fillText(String(prop).slice(0,10),x,ground-30);});
    var npcs=Math.min(14,n(b.npcs));
    for(var i2=0;i2<npcs;i2++){
      var nx=36+i2*((W-120)/Math.max(1,npcs))+
        Math.sin(t*Math.PI*2+i2)*6;
      figure(nx,ground,44,'rgba(180,240,255,.9)');}
    var enfs=Math.min(8,n(b.enforcers));
    for(var i3=0;i3<enfs;i3++){
      var ex=W*0.45+i3*((W*0.42)/Math.max(1,enfs));
      figure(ex,ground,52,'#ff4655',i3===0?'ENFORCER':'');}
    var rx=W*(0.07+0.8*t);
    if(b.agent)figure(Math.max(24,rx-52),ground,62,'#ff2233','AGENT');
    figure(rx,ground,56,'#46ff7a','RUNNER');
    var exitX=W-44;
    g.strokeStyle='#ffd166';g.lineWidth=2;
    g.strokeRect(exitX-16,ground-64,32,64);
    g.fillStyle='#ffd166';g.font='700 10px monospace';g.textAlign='center';
    g.fillText(String(b.exit||'EXIT').toUpperCase(),exitX,ground-72);
    g.beginPath();g.moveTo(exitX-26,ground-32);g.lineTo(exitX-18,ground-32);
    g.lineTo(exitX-24,ground-38);g.moveTo(exitX-18,ground-32);
    g.lineTo(exitX-24,ground-26);g.stroke();g.textAlign='left';
    var gun=(pkg.mechanics||[]).filter(function(m){return m.id==='firearm';})[0];
    if(gun){
      var gy=ground-36,shot=(t*3)%1;
      if(gun.holder==='player'||gun.holder==='both'){
        g.strokeStyle='#ffd166';g.lineWidth=3;
        g.beginPath();g.moveTo(rx+10,gy);g.lineTo(rx+32,gy);g.stroke();
        var tx=rx+36+shot*Math.min(W*0.34,(gun.range||520)*0.45);
        g.strokeStyle='rgba(255,209,102,.95)';g.lineWidth=2;
        g.beginPath();g.moveTo(tx-18,gy);g.lineTo(tx,gy);g.stroke();
        g.fillStyle='#ffd166';g.beginPath();g.arc(tx,gy,3,0,Math.PI*2);g.fill();
        if(shot>0.92){g.strokeStyle='#7dffb0';
          g.strokeRect(tx+4,gy-16,14,32);}
      }
      if((gun.holder==='enforcer'||gun.holder==='both')&&enfs>0){
        var ex0=W*0.45;
        g.strokeStyle='#ff8a5c';g.lineWidth=3;
        g.beginPath();g.moveTo(ex0-10,gy);g.lineTo(ex0-32,gy);g.stroke();
        var etx=ex0-36-shot*Math.min(W*0.3,(gun.range||520)*0.4);
        g.strokeStyle='rgba(255,138,92,.95)';g.lineWidth=2;
        g.beginPath();g.moveTo(etx+18,gy);g.lineTo(etx,gy);g.stroke();
      }
      var spent=Math.min(gun.magazine||8,Math.floor(t*3)+1);
      g.fillStyle='#ffd166';g.font='700 11px monospace';
      g.fillText('FIREARM '+String(gun.holder||'player').toUpperCase()+
        ' · DMG '+(gun.damage||12)+' · AMMO '+
        Math.max(0,(gun.magazine||8)-spent)+'/'+(gun.magazine||8)+
        (spent>=(gun.magazine||8)?' · RELOADING '+(gun.reloadMs||1200)+'ms':'')+
        (b.agent?' · AGENT UNHARMED':''),12,58);
    }
    g.fillStyle='#eafff0';g.font='700 15px monospace';
    g.fillText(String(pkg.title||'UNTITLED BOARD').slice(0,42),12,22);
    g.fillStyle='rgba(216,255,226,.8)';g.font='11px monospace';
    g.fillText(((b.type||'')+' · '+(b.theme||'')+' · objective '+
      (b.objective||'—')).slice(0,64),12,40);
  }
  function playPreview(cv,pkg,btn){
    if(!cv)return;
    if(cv._playTimer){
      clearInterval(cv._playTimer);cv._playTimer=null;
      if(btn)btn.textContent='PLAY LOOP';return;}
    var start=Date.now();
    if(btn)btn.textContent='STOP LOOP';
    drawPreview(cv,pkg,0);
    cv._playTimer=setInterval(function(){
      if(!document.body.contains(cv)){
        clearInterval(cv._playTimer);cv._playTimer=null;return;}
      drawPreview(cv,pkg,((Date.now()-start)%3200)/3200);
    },50);
  }

  /* ---------- backend (server decides admin, every call) ---------- */
  function api(action,payload){
    if(!user)return Promise.reject(new Error('sign_in_required'));
    return user.getIdToken().then(function(tok){
      return fetch(window.XTRIX_FREED_ENDPOINT,{method:'POST',
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},
        body:JSON.stringify(Object.assign({action:action},payload||{}))
      }).then(function(r){
        return r.json().catch(function(){return {};}).then(function(d){
          if(!r.ok)throw new Error(d.error||('http_'+r.status));
          return d;});});
    });
  }
  function loadScript(src){
    return new Promise(function(resolve,reject){
      var s=document.createElement('script');s.src=src;s.async=true;
      s.onload=resolve;s.onerror=reject;setTimeout(reject,8000);
      document.head.appendChild(s);});
  }
  function ensureAuth(){
    if(auth)return Promise.resolve(auth);
    var ready=(window.firebase&&window.firebase.auth)?Promise.resolve()
      :loadScript(SDK+'firebase-app-compat.js')
        .then(function(){return loadScript(SDK+'firebase-auth-compat.js');});
    return ready.then(function(){
      if(!window.firebase||!window.XTRIX_FIREBASE_CONFIG)throw new Error('no_firebase');
      if(!firebase.apps||!firebase.apps.length)
        firebase.initializeApp(window.XTRIX_FIREBASE_CONFIG);
      auth=firebase.auth();auth.onAuthStateChanged(onUser);return auth;});
  }
  function show(id,on){var e=el(id);if(e)e.classList.toggle('hidden',!on);}
  function setStatus(msg){var e=el('adminStatus');if(e)e.textContent=msg||'';}
  function onUser(u){
    user=u||null;isAdmin=false;
    show('adminConsole',false);show('adminSignInBox',!user);
    show('adminSignOut',!!user);
    if(!user){setStatus('Sign in with the approved admin Google account.');return;}
    setStatus('Verifying admin access with the server…');
    /* profile returns the server-decided isAdmin and nothing else
       is loaded until it confirms. */
    api('profile').then(function(d){
      isAdmin=d&&d.isAdmin===true;
      if(!isAdmin){
        setStatus('This account is not an approved admin. No controls are available.');
        return;}
      setStatus('Admin verified by server.');
      show('adminConsole',true);refresh();
    }).catch(function(){
      setStatus('Could not verify with the server — try again.');});
  }
  function refresh(){
    if(!isAdmin)return;
    var stats=el('adminStats');
    if(stats)api('adminStats').then(function(d){
      if(el('adminStats')===stats)stats.innerHTML=statsHTML(d);
    }).catch(function(){if(el('adminStats')===stats)
      stats.innerHTML='<p class="dim">Counts arrive with the next backend deploy.</p>';});
    api('listEarlyAccess').then(function(d){
      var eb=el('adminEarlyList');if(!eb)return;
      eb.innerHTML=earlyHTML(d.requests||[]);
      eb.querySelectorAll('[data-early-approve]').forEach(function(b){
        b.addEventListener('click',function(){
          if(!window.confirm('Approve this player for access?'))return;
          api('reviewEarlyAccess',{id:b.getAttribute('data-early-approve'),
            status:'approved'}).then(refresh)
            .catch(function(){setStatus('Approval failed — admin only.');});});});
      eb.querySelectorAll('[data-early-reject]').forEach(function(b){
        b.addEventListener('click',function(){
          if(!window.confirm('Reject this access request?'))return;
          api('reviewEarlyAccess',{id:b.getAttribute('data-early-reject'),
            status:'rejected'}).then(refresh)
            .catch(function(){setStatus('Rejection failed — admin only.');});});});
    }).catch(function(){var eb=el('adminEarlyList');
      if(eb)eb.innerHTML='<p class="dim">Arrives with the next backend deploy.</p>';});
    api('listSuggestions').then(function(d){
      var box=el('adminSuggestionList');if(!box)return;
      box.innerHTML=suggestionsHTML(d.suggestions||[]);
      box.querySelectorAll('[data-review]').forEach(function(b){
        b.addEventListener('click',function(){
          var status=b.getAttribute('data-review');
          if(!window.confirm((status==='approved'?'Approve':'Reject')+
            ' this suggestion? Nothing ships by itself either way.'))return;
          api('reviewSuggestion',{id:b.getAttribute('data-id'),status:status})
            .then(refresh)
            .catch(function(){setStatus('Review failed — admin only.');});});});
    }).catch(function(){var box=el('adminSuggestionList');
      if(box)box.innerHTML='<p class="dim">Could not load suggestions.</p>';});
    api('listModalSubmissions').then(function(d){
      var box=el('adminModalList');if(!box)return;
      var items=modalSorted(d.submissions||[]);
      box.innerHTML=modalHTML(items);
      box.querySelectorAll('canvas.modal-preview').forEach(function(cv){
        var item=items[Number(cv.getAttribute('data-preview'))];
        drawPreview(cv,item&&item.package,0.25);});
      box.querySelectorAll('[data-modal-play]').forEach(function(btn){
        btn.addEventListener('click',function(){
          var item=items[Number(btn.getAttribute('data-modal-play'))];
          var cv=box.querySelector('canvas[data-preview="'+
            btn.getAttribute('data-modal-play')+'"]');
          playPreview(cv,item&&item.package,btn);});});
      box.querySelectorAll('[data-modal-review]').forEach(function(btn){
        btn.addEventListener('click',function(){
          var status=btn.getAttribute('data-modal-review');
          /* v416: SHIP is the one action that changes the live
             game — say exactly what it does before it happens.
             UNSHIP is the same button path back to approved. */
          if(status==='shipped'&&!window.confirm(
            'SHIP this build? It goes LIVE in the game: playable from the SHIPPED BUILDS list, and the builder is credited on the credits page. You can unship it later.'))return;
          if(status==='approved'&&btn.textContent.indexOf('UNSHIP')===0&&!window.confirm(
            'UNSHIP this build? It leaves the game list on the next read and the builder credit comes off the credits page. The submission stays approved.'))return;
          var note=window.prompt('Review note for this board ('+status+
            ')? Nothing ships by itself either way.','');
          if(note===null)return;
          api('reviewModalSubmission',{id:btn.getAttribute('data-id'),
            status:status,note:note}).then(refresh)
            .catch(function(){setStatus('Modal review failed — admin only.');});});});
    }).catch(function(){var box=el('adminModalList');
      if(box)box.innerHTML='<p class="dim">Modal submissions arrive with the next backend deploy.</p>';});
  }
  function init(){
    var si=el('adminSignIn');
    if(si)si.addEventListener('click',function(){
      setStatus('Opening Google sign-in…');
      ensureAuth().then(function(a){
        return a.signInWithPopup(new firebase.auth.GoogleAuthProvider());
      }).catch(function(){setStatus('Sign-in did not complete.');});});
    var so=el('adminSignOut');
    if(so)so.addEventListener('click',function(){
      if(auth)auth.signOut().catch(function(){});});
    var rf=el('adminRefresh');
    if(rf)rf.addEventListener('click',refresh);
    ensureAuth().catch(function(){
      setStatus('Sign-in service unreachable — reload to retry.');});
  }
  if(typeof document!=='undefined'){
    if(document.readyState==='loading')
      document.addEventListener('DOMContentLoaded',init);
    else init();
  }
  /* pure helpers for tests */
  window.XtrixAdmin={statsHTML:statsHTML,playersHTML:playersHTML,earlyHTML:earlyHTML,
    suggestionsHTML:suggestionsHTML,modalHTML:modalHTML,drawPreview:drawPreview,
    escapeHtml:escapeHtml};
})();
