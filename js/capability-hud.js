/* XTRIX player capability phone (v280 landscape, D.L. Dec 21 2026):
   "The phone is just for capabilities as of now - we can add
   a text like feature for immediate information from operator."
   D.L.'s phone sprite is the capability HUD container while
   playing: owned selected capabilities bright, unlocked-but-
   unselected dim with SELECT AT SHIP (unlocked != owned, v274 -
   nothing here grants anything), locked sealed with its board,
   decoy count/state. Compact with a collapse toggle so it never
   sits on the touch controls. The Operator popup is NOT in the
   phone: normal Operator lines use the Modal Operator HUD
   separate, entire game. Immediate/urgent Operator information
   arrives as a text-message banner + badge on this phone; tap
   opens the Operator text thread inside the phone screen.
   Voice stays elevator + ship only. */
"use strict";
(function(root){
  var DEFS=[
    {id:'throw',label:'THROW',icon:'◉'},
    {id:'throwPlus',label:'THROW+',icon:'◎'},
    {id:'pointBlank',label:'POINT-BLANK',icon:'✦'},
    {id:'faster',label:'FASTER RUN',icon:'»'},
    {id:'flow',label:'XTRIX ARTS',icon:'☯'}];
  function chipStates(st){
    st=st||{};
    return DEFS.map(function(d){
      if(d.id==='throw')return {id:d.id,label:d.label,icon:d.icon,state:'owned',note:'BASE'};
      if(st[d.id])return {id:d.id,label:d.label,icon:d.icon,state:'owned',note:'SELECTED'};
      var selectable=false;
      if(d.id==='throwPlus'||d.id==='pointBlank')
        selectable=!!(st.canChoose||(st.canClaimBoard3&&st.board3Ability===d.id));
      else selectable=!!(st.unlocked&&st.unlocked[d.id]);
      if(selectable)return {id:d.id,label:d.label,icon:d.icon,state:'unlocked',note:'SELECT AT SHIP'};
      var board=(d.id==='faster')?'BOARD 3':(d.id==='flow')?'BOARD 4':
        (st.boards&&st.boards[1])?'BOARD 3':'BOARD 1';
      return {id:d.id,label:d.label,icon:d.icon,state:'locked',note:board};
    });
  }
  function parseDecoys(text){
    if(!text)return null;
    var m=String(text).match(/◉\s*(\d+)/)||String(text).match(/SCRAMBLE\s*×\s*(\d+)/);
    return m?parseInt(m[1],10):null;
  }
  var inbox={thread:[],unread:0,banner:null};
  function receiveText(text){
    text=String(text||'').trim();if(!text)return null;
    var msg={from:'OPERATOR',text:text,at:Date.now()};
    inbox.thread.push(msg);
    if(inbox.thread.length>8)inbox.thread.splice(0,inbox.thread.length-8);
    inbox.unread++;inbox.banner=msg;
    if(root.document)paintText();
    return msg;
  }
  function openThread(){
    inbox.unread=0;inbox.banner=null;
    if(root.document){setCollapsed(false);setThreadOpen(true);paintText();}
  }
  var api={DEFS:DEFS,chipStates:chipStates,parseDecoys:parseDecoys,
    text:receiveText,openThread:openThread,
    inbox:function(){return {thread:inbox.thread.slice(),unread:inbox.unread,banner:inbox.banner};}};
  root.XtrixCapabilityHud=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(!root.document)return;
  var doc=root.document,phone=null,chipsEl=null,badgeEl=null,bannerEl=null,
      threadEl=null,lastHtml='',collapsed=false,threadOpen=false,bannerTimer=null;
  var SURFACES=['#phaseIn','#board3','#xtrixDevFight','.b2-illusion'];
  function visible(e){
    if(!e||e.classList.contains('hidden'))return false;
    /* offsetParent is null for position:fixed surfaces (Board 4/5
       fight/roof, Board 3) in Android Chrome - that hid the phone
       in real gameplay (D.L. Dec 20). Use computed style + rect. */
    var cs=root.getComputedStyle?root.getComputedStyle(e):null;
    if(cs&&(cs.display==='none'||cs.visibility==='hidden'))return false;
    var r=e.getBoundingClientRect&&e.getBoundingClientRect();
    return !r||(r.width>0&&r.height>0);
  }
  function storyOpen(){
    /* v279 D.L.: no HUD/phone in comic stories. */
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
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function setCollapsed(v){
    collapsed=!!v;
    if(phone)phone.classList.toggle('cap-collapsed',collapsed);
    var t=phone&&phone.querySelector('.cap-toggle');
    if(t){t.textContent=collapsed?'CAP':'–';
      t.setAttribute('aria-label',collapsed?'Show capabilities':'Hide capabilities');}
  }
  function setThreadOpen(v){
    threadOpen=!!v;
    if(phone)phone.classList.toggle('cap-thread-open',threadOpen);
  }
  function paintText(){
    if(!phone)return;
    if(badgeEl){
      badgeEl.textContent=inbox.unread>9?'9+':String(inbox.unread);
      badgeEl.classList.toggle('hidden',!inbox.unread);
    }
    if(bannerEl){
      if(inbox.banner&&!threadOpen){
        bannerEl.innerHTML='<b>OPERATOR · TEXT</b><span>'+esc(inbox.banner.text)+'</span>';
        bannerEl.classList.remove('hidden');
        if(bannerTimer)clearTimeout(bannerTimer);
        bannerTimer=setTimeout(function(){
          inbox.banner=null;
          if(bannerEl)bannerEl.classList.add('hidden');
        },5200);
      }else bannerEl.classList.add('hidden');
    }
    if(threadEl){
      threadEl.innerHTML='<div class="cap-thread-head"><button type="button" class="cap-back" aria-label="Back to capabilities">‹</button><b>OPERATOR</b><small>TEXT</small></div>'+
        '<div class="cap-thread-body">'+(inbox.thread.length?
          inbox.thread.map(function(m){
            return '<div class="cap-text"><small>'+esc(m.from)+'</small><p>'+esc(m.text)+'</p></div>';
          }).join(''):'<div class="cap-text cap-text-empty"><p>No texts yet.</p></div>')+
        '</div>';
      var back=threadEl.querySelector('.cap-back');
      if(back)back.addEventListener('click',function(e){
        e.stopPropagation();setThreadOpen(false);paintText();});
      var body=threadEl.querySelector('.cap-thread-body');
      if(body)body.scrollTop=body.scrollHeight;
    }
  }
  function build(){
    phone=doc.createElement('div');phone.id='capHud';
    phone.className='cap-phone';
    phone.setAttribute('aria-label','Capability phone');
    phone.innerHTML=
      '<button type="button" class="cap-text-banner hidden" aria-label="Open Operator text"></button>'+
      '<div class="cap-screen">'+
        '<div class="cap-head"><b>CAPABILITIES</b>'+
        '<button type="button" class="cap-toggle" aria-label="Hide capabilities">–</button></div>'+
        '<div class="cap-chips"></div>'+
        '<div class="cap-thread"></div>'+
      '</div>'+
      '<span class="cap-badge hidden">0</span>';
    doc.body.appendChild(phone);
    chipsEl=phone.querySelector('.cap-chips');
    badgeEl=phone.querySelector('.cap-badge');
    bannerEl=phone.querySelector('.cap-text-banner');
    threadEl=phone.querySelector('.cap-thread');
    phone.querySelector('.cap-toggle').addEventListener('click',function(e){
      e.stopPropagation();setCollapsed(!collapsed);});
    bannerEl.addEventListener('click',function(e){
      e.stopPropagation();openThread();});
    badgeEl.addEventListener('click',function(e){
      e.stopPropagation();openThread();});
    phone.addEventListener('click',function(){
      if(collapsed)setCollapsed(false);});
    paintText();
  }
  function render(){
    if(!phone)build();
    if(!playing()){phone.classList.add('hidden');lastHtml='';return;}
    var st=root.XtrixCapabilities?root.XtrixCapabilities.status():{};
    var chips=chipStates(st).map(function(c){
      return '<span class="cap-chip cap-'+c.state+'" title="'+c.label+' — '+c.note+'">'+
        '<b>'+c.icon+' '+c.label+'</b><small>'+c.note+'</small></span>';}).join('');
    var n=decoyCount();
    if(n!=null)chips+='<span class="cap-chip cap-decoy'+(n<=0?' cap-empty':'')+'">'+
      '<b>◉ DECOY ×'+n+'</b><small>'+(n>0?'READY':'EMPTY')+'</small></span>';
    if(chips!==lastHtml){chipsEl.innerHTML=chips;lastHtml=chips;}
    phone.classList.remove('hidden');
  }
  function start(){render();setInterval(render,400);}
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start);
  else start();
  api.render=render;
})(typeof window!=='undefined'?window:globalThis);
