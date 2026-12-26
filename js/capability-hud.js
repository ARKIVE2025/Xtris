/* XTRIX OS readable Nokia sliding sidebar phone (v297, D.L.
   Dec 21 2026): entire phone hidden off the right edge while
   playing, slim tab only (never blocks Board 3/Trace/controls).
   Tap tab: whole phone slides out fitted below HUD/Trace and
   above the action buttons; screen + one row of physical
   push-button controls CAP/TEXT/MODAL/SET, no bottom keypad
   half, no numbers, original sliding design, no logo.
   Readable first: big spaced screen text/rows, 48px+ push
   buttons, screen scrolls instead of shrinking type.
   TEXT spot LOCKED/reserved (v301 D.L.: Operator lines are
   what the Operator says/shows on her HUD - not duplicated
   in this phone; spot kept for a future replacement),
   Modal locked After Board 5,
   comic/story/Modal/Chair hidden, alert peek + idle retract.
   Capabilities selected ONLY at ship/Chair (unlocked != owned,
   CODE VISION starting owned) - this phone grants nothing. */
"use strict";
(function(root){
  var DEFS=[
    {id:'codeVision',label:'CODE VISION',icon:'◎',
     detail:'Starting capability, owned from the start. Full charge about 4s, Trace +1.5/s while on, needs 25 charge to start, recharges 8/s. Shows hosts/system underneath; the item is never marked.'},
    {id:'throw',label:'THROW',icon:'◉',
     detail:'Base tool. 2 decoys a floor, thrown 300px the way you face. Lands: Trace −18, scramble 3.5s, he checks the false signal and you can pass by. Needs 150px from a watching Agent.'},
    {id:'throwPlus',label:'THROW+',icon:'◎',
     detail:'Unlock: Board 1 (choose 1) or Board 3 (the other). Select at ship/Chair. Effect: Trace −28, scramble 4.5s, contact traps him 4.5s. Still needs 150px alone; with POINT-BLANK traps at any distance.'},
    {id:'pointBlank',label:'POINT-BLANK',icon:'✦',
     detail:'Unlock: Board 1 (choose 1) or Board 3 (the other). Select at ship/Chair. Effect: decoy works at any distance, pass-by included. No trap alone; with THROW+ traps at any distance.'},
    {id:'faster',label:'FASTER',icon:'»',
     detail:'FASTER RUN. Unlock: Board 3. Select LEARN at ship/Chair. Effect: walk 198 (was 182), sprint heat grace 3.0s (was 1.5s), heat rate 5.5 (was 8.5). Sprint stays 296, Agent chase 297.'},
    {id:'flow',label:'XTRIX ARTS',icon:'☯',
     detail:'Unlock: Board 4. Select LEARN at ship/Chair. Effect: FLOW fighting on Boards 4/5 - parry, structure break, takedown. Never works on the Agent.'}];
  function chipStates(st){
    st=st||{};
    return DEFS.map(function(d){
      var base={id:d.id,label:d.label,icon:d.icon,detail:d.detail};
      if(d.id==='codeVision'){base.state='owned';base.note='STARTING';return base;}
      if(d.id==='throw'){base.state='owned';base.note='TOOL';return base;}
      if(st[d.id]){base.state='owned';base.note='OWNED';return base;}
      var selectable=false;
      if(d.id==='throwPlus'||d.id==='pointBlank')
        selectable=!!(st.canChoose||(st.canClaimBoard3&&st.board3Ability===d.id));
      else selectable=!!(st.unlocked&&st.unlocked[d.id]);
      if(selectable){base.state='unlocked';base.note='SHIP';return base;}
      base.state='locked';
      base.note=(d.id==='faster')?'LOCKED · B3':(d.id==='flow')?'LOCKED · B4':
        (st.boards&&st.boards[1])?'LOCKED · B3':'LOCKED · B1';
      return base;
    });
  }
  function parseDecoys(text){
    if(!text)return null;
    var m=String(text).match(/◉\s*(\d+)/)||String(text).match(/SCRAMBLE\s*×\s*(\d+)/);
    return m?parseInt(m[1],10):null;
  }
  /* v301: TEXT locked. Operator spoken/HUD lines never enter
     this phone (no thread, unread, badge or peek). API kept
     so callers stay safe; spot reserved for future use. */
  var inbox={thread:[],unread:0,banner:null};
  function receiveText(){return null;}
  var expanded=false,screen='cap',detailId=null,peekUntil=0,lastTouch=0;
  /* v362 Board 6: words live in this phone (GRID screen) —
     objective/message/prompt/checklist pushed by the board. */
  var boardInfo=null,lastBoardMsg='';
  function setBoardInfo(info){
    if(!info){boardInfo=null;lastBoardMsg='';if(screen==='board')screen='cap';
      if(root.document)paint();return;}
    var newMsg=info.message&&info.message!==lastBoardMsg;
    boardInfo=info;lastBoardMsg=info.message||'';
    if(screen==='cap')screen='board';
    if(info.urgent){expanded=true;screen='board';touch();}
    else if(newMsg&&!expanded)peekUntil=0; /* v364: tab dot only, peek covered BLOCK/buttons */
    if(root.document)paint();}
  function touch(){lastTouch=Date.now();}
  function openThread(){
    inbox.unread=0;inbox.banner=null;expanded=true;screen='text';touch();
    if(root.document)paint();
  }
  var api={DEFS:DEFS,chipStates:chipStates,parseDecoys:parseDecoys,
    text:receiveText,openThread:openThread,setBoardInfo:setBoardInfo,
    boardInfo:function(){return boardInfo;},
    isOpen:function(){return expanded;},
    inbox:function(){return {thread:inbox.thread.slice(),unread:inbox.unread,banner:inbox.banner};}};
  root.XtrixCapabilityHud=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(!root.document)return;
  var doc=root.document,phone=null,lastKey='';
  var SURFACES=['#phaseIn','#board3','#xtrixDevFight','.b2-illusion','.xtrix-board6'];
  function visible(e){
    if(!e||e.classList.contains('hidden'))return false;
    var cs=root.getComputedStyle?root.getComputedStyle(e):null;
    if(cs&&(cs.display==='none'||cs.visibility==='hidden'))return false;
    var r=e.getBoundingClientRect&&e.getBoundingClientRect();
    return !r||(r.width>0&&r.height>0);
  }
  function storyOpen(){
    var m=doc.getElementById('xtrixModal');
    if(m&&m.style.display!=='none'&&visible(m))return true;
    return !!doc.querySelector('#comicIntro.open,.xtrix-story,.xtrix-board5');
  }
  function playing(){
    if(storyOpen())return false;
    return SURFACES.some(function(sel){return visible(doc.querySelector(sel));});
  }
  function decoyCount(){
    var els=doc.querySelectorAll('#objList,.b3-objList,.b2i-objList,.df-acts');
    for(var i=0;i<els.length;i++){
      if(!visible(els[i]))continue;
      var n=parseDecoys(els[i].textContent);
      if(n!=null)return n;
    }
    return null;
  }
  function tracePct(){
    var els=doc.querySelectorAll('#tracePct,.b3-tracePct,.df-trace');
    for(var i=0;i<els.length;i++){
      if(!visible(els[i]))continue;
      var m=String(els[i].textContent).match(/(\d+)\s*%/);
      if(m)return m[1]+'%';
    }
    return '--%';
  }
  function modalUnlocked(){
    try{return !!(root.XtrixModal&&root.XtrixModal.canOpen&&root.XtrixModal.canOpen());}
    catch(e){return false;}
  }
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function build(){
    phone=doc.createElement('div');phone.id='capHud';
    phone.className='cap-phone os-mini';
    phone.setAttribute('aria-label','Xtrix OS phone');
    doc.body.appendChild(phone);
    phone.addEventListener('click',function(e){
      var t=e.target.closest?e.target.closest('[data-os]'):null;
      touch();
      if(!expanded){expanded=true;peekUntil=0;paint();return;}
      if(!t)return;
      var act=t.getAttribute('data-os');
      if(act==='close'||act==='tab'){expanded=false;detailId=null;}
      else if(act==='cap'||act==='text'||act==='modal'||act==='set'||act==='board'){screen=act;detailId=null;
        if(act==='text'){inbox.unread=0;inbox.banner=null;}}
      else if(act==='openset'){expanded=false;paint();
        var b=doc.getElementById('xtrixSettingsBtn');if(b)b.click();return;}
      else if(act==='card'){detailId=t.getAttribute('data-id');}
      else if(act==='back'){detailId=null;}
      else if(act==='openmodal'){expanded=false;paint();
        if(root.XtrixModal)root.XtrixModal.open();return;}
      paint();
    });
    var swipeX=null;
    phone.addEventListener('touchstart',function(e){
      swipeX=e.touches&&e.touches[0]?e.touches[0].clientX:null;touch();},{passive:true});
    phone.addEventListener('touchend',function(e){
      var x=e.changedTouches&&e.changedTouches[0]?e.changedTouches[0].clientX:null;
      if(expanded&&swipeX!=null&&x!=null&&x-swipeX>56){expanded=false;detailId=null;paint();}
      swipeX=null;},{passive:true});
  }
  function rail(){
    function btn(id,label,badge){
      return '<button type="button" class="os-push'+(screen===id?' os-on':'')+
        '" data-os="'+id+'" aria-label="'+label+'">'+label+
        (badge?'<span class="os-badge">'+badge+'</span>':'')+'</button>';
    }
    return '<nav class="os-pushrow" aria-label="Phone controls">'+
      (boardInfo?btn('board','GRID'):'')+btn('cap','CAP')+
      btn('text','TEXT')+
      btn('modal','MODAL')+btn('set','SET')+'</nav>';
  }
  function setScreen(){
    return '<div class="os-modal"><b>SET</b>'+
      '<p>Sound, screen, controller and data live in Settings.</p>'+
      '<button type="button" class="os-big-btn" data-os="openset">OPEN SETTINGS</button></div>';
  }
  function capScreen(st,n){
    var cards=chipStates(st).filter(function(c){return c.id!=='throw';});
    if(detailId){
      var c=chipStates(st).filter(function(x){return x.id===detailId;})[0];
      if(c)return '<div class="os-detail"><b>'+esc(c.label)+'</b>'+
        '<span class="os-pill os-'+c.state+'">'+esc(c.note)+'</span>'+
        '<p>'+esc(c.detail)+'</p>'+
        (c.state==='unlocked'?'<p class="os-ship">Select at the ship.</p>':'')+
        '<button type="button" class="os-big-btn" data-os="back">BACK</button></div>';
    }
    return '<div class="os-cards os-rows">'+cards.map(function(c){
      return '<button type="button" class="os-card os-row os-'+c.state+'" data-os="card" data-id="'+c.id+'">'+
        '<b>'+esc(c.label)+'</b><span class="os-pill os-'+c.state+'">'+esc(c.note)+'</span></button>';
    }).join('')+'</div>'+
    '<div class="os-foot">THROW · DECOY ×'+(n==null?'–':n)+
    (n!=null?(n>0?' READY':' EMPTY'):'')+'</div>';
  }
  function textScreen(){
    return '<div class="os-modal"><b>TEXT</b>'+
      '<p>\uD83D\uDD12 LOCKED</p>'+
      '<p class="os-dim">Reserved. The Operator speaks for herself.</p></div>'+
      '<button type="button" class="os-big-btn" data-os="cap">BACK TO CAPABILITIES</button>';
  }
  function modalScreen(){
    return modalUnlocked()?
      '<div class="os-modal"><b>MODAL</b><p>Developer access open.</p>'+
      '<button type="button" class="os-big-btn" data-os="openmodal">OPEN MODAL — DEVELOPER ONLY →</button></div>':
      '<div class="os-modal"><b>MODAL</b><p>LOCKED — After Board 5</p>'+
      '<p class="os-dim">Developer access opens it.</p></div>';
  }
  function boardScreen(){
    if(!boardInfo)return capScreen({},null);
    var steps=(boardInfo.steps||[]).map(function(st){
      var mark=st.state==='done'?'\u2713':st.state==='next'?'\u25b8':'\u00b7';
      return '<div class="os-step os-step-'+st.state+'"><span>'+mark+
        '</span><b>'+esc(st.label)+'</b></div>';}).join('');
    return '<div class="os-board"><b class="os-board-title">'+
      esc(boardInfo.title||'BOARD')+'</b>'+
      '<p class="os-board-obj">'+esc(boardInfo.objective||'')+'</p>'+
      '<p class="os-board-msg">'+esc(boardInfo.message||'')+'</p>'+
      (boardInfo.prompt?'<p class="os-board-prompt">'+esc(boardInfo.prompt)+'</p>':'')+
      (boardInfo.hackPct!=null?'<div class="os-hackbar" role="progressbar" aria-valuenow="'+
        boardInfo.hackPct+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+
        boardInfo.hackPct+'%"></i><b>HACKING '+boardInfo.hackPct+'%</b></div>':'')+
      '<div class="os-steps">'+steps+'</div>'+
      (boardInfo.doors?'<p class="os-dim">'+esc(boardInfo.doors)+'</p>':'')+
      '</div>';}
  function paint(){
    if(!phone)build();
    if(!playing()){phone.classList.add('hidden');expanded=false;peekUntil=0;lastKey='';return;}
    phone.classList.remove('hidden');
    if(expanded&&lastTouch&&Date.now()-lastTouch>9000){expanded=false;detailId=null;}
    var peek=!expanded&&Date.now()<peekUntil;
    var st=root.XtrixCapabilities?root.XtrixCapabilities.status():{};
    var n=decoyCount(),dots=chipStates(st).filter(function(c){return c.id!=='throw';}).map(function(c){
      return '<i class="os-dot os-'+c.state+'"></i>';}).join('');
    var key=[expanded,peek,screen,detailId,inbox.unread,inbox.thread.length,n,
      tracePct(),modalUnlocked(),
      chipStates(st).map(function(c){return c.state;}).join(','),
      boardInfo?JSON.stringify(boardInfo):''].join('|');
    if(key===lastKey)return;lastKey=key;
    phone.className='cap-phone '+(expanded?'os-open':peek?'os-peek':'os-mini');
    var dot=inbox.unread?'os-alert':(chipStates(st).some(function(c){return c.state==='unlocked';})?'os-wait':'os-ok');
    var tab='<button type="button" class="os-tab" data-os="tab" aria-label="'+
      (expanded?'Hide Xtrix OS phone':'Show Xtrix OS phone')+'"><span class="os-tab-arrow">'+
      (expanded?'\u25b8':'\u25c2')+'</span><span class="os-tab-dot '+dot+'"></span>'+
      (inbox.unread?'<span class="os-badge">'+Math.min(9,inbox.unread)+'</span>':'')+'</button>';
    var main=screen==='board'&&boardInfo?boardScreen():screen==='text'?textScreen():screen==='modal'?modalScreen():
      screen==='set'?setScreen():capScreen(st,n);
    phone.innerHTML=tab+'<div class="os-device"><div class="os-speaker"></div>'+
      '<div class="os-screen"><header class="os-top"><b>XTRIX OS</b><span>TRACE '+tracePct()+'</span>'+
      '<button type="button" class="os-close" data-os="close" aria-label="Hide phone">\u00d7</button></header>'+
      '<main class="os-main">'+main+'</main></div>'+
      '<div class="os-brand">XTRIX</div>'+rail()+'</div>';
    var th=phone.querySelector('.os-thread');
    if(th)th.scrollTop=th.scrollHeight;
  }
  function render(){paint();}
  function start(){paint();setInterval(paint,400);}
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start);
  else start();
  api.render=render;
})(typeof window!=='undefined'?window:globalThis);
