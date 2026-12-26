/* XTRIX Board 7 — idle monitor sandbox (v368, Luna; v369 concept graphics, D.L. pick).
   TEST / NOT APPROVED: developer space only (admin or Freed developer
   mode). No guest entry, no progression, no win/developer grant.
   Player is the Operator watching NPC sandboxes through monitors.
   Seen = earned: hack cycles pop DATA on that screen, a person
   reaching the phone flashes FREED. Phone TEXT spot stays locked,
   reserved for future player-to-player communication (no chat here). */
(function(g){
"use strict";
var SAVE_KEY='xtrix-board7-test-v1';
var MONITORS=[
 {id:'office',name:'OFFICE',cam:'CAM 01 · MERIDIAN',hue:'#46ff7a',prop:'desk'},
 {id:'hotel',name:'HOTEL',cam:'CAM 02 · SWITCHBOARD',hue:'#ffb340',prop:'desk'},
 {id:'vault',name:'VAULT',cam:'CAM 03 · SERVER VAULT',hue:'#37e0ff',prop:'rack'},
 {id:'roof',name:'ROOF',cam:'CAM 04 · PG ROOFTOP',hue:'#8fd0ff',prop:'antenna'},
 {id:'grid',name:'GRID ROOM',cam:'CAM 05 · CUT THE GRID',hue:'#ff5f6d',prop:'core'},
 {id:'modal',name:'MODAL WORLD',cam:'CAM 06 · MODAL',hue:'#c792ff',prop:'cube'}];
var MONITOR_COST=[0,150,1200,9000,60000,400000];
var GENS=[
 {id:'phone',name:'PHONE LINES',base:15,rate:0.2,note:'more exits, faster freeing'},
 {id:'terminal',name:'TERMINALS',base:100,rate:1,note:'NPC hacks pay more'},
 {id:'runner',name:'RUNNERS',base:1100,rate:8,note:'more hands in the sandboxes'},
 {id:'chair',name:'CHAIR PROGRAMS',base:12000,rate:47,note:'automation runs the loop'},
 {id:'modal',name:'MODAL WORLDS',base:130000,rate:260,note:'whole worlds earning'}];
var OFFLINE_CAP_S=8*3600, WIN_FREED=555;
function fresh(){return{data:0,totalData:0,freed:0,totalFreed:0,prestige:0,
  writeAccess:0,monitors:1,gens:{phone:0,terminal:0,runner:0,chair:0,modal:0},
  trace:[0,0,0,0,0,0],staticS:[0,0,0,0,0,0],cycle:[0,0,0,0,0,0],
  freedTimer:0,focus:0,zoom:false,win555:false,lastSeen:Date.now(),log:[]};}
function mult(s){return 1+s.writeAccess*0.25;}
function dps(s){var r=0;GENS.forEach(function(x){r+=(s.gens[x.id]||0)*x.rate;});
  return r*mult(s)*(0.6+0.4*s.monitors);}
function genCost(s,id){var x=GENS.filter(function(y){return y.id===id;})[0];
  return Math.ceil(x.base*Math.pow(1.15,s.gens[id]||0));}
function freedInterval(s){return 90/Math.max(1,s.monitors*(1+(s.gens.phone||0)*0.15));}
function log(s,msg){s.log.unshift(msg);s.log=s.log.slice(0,6);}
function gain(s,n){s.data+=n;s.totalData+=n;}
/* Pure tick: returns events [{type:'data'|'freed'|'caught',monitor,amount}]
   so the UI can pop/flash exactly where it happened (seen = earned). */
function tick(s,dt){
  var ev=[];if(!(dt>0))return ev;dt=Math.min(dt,5);
  gain(s,dps(s)*dt);
  for(var i=0;i<s.monitors;i++){
    if(s.staticS[i]>0){s.staticS[i]=Math.max(0,s.staticS[i]-dt);continue;}
    s.cycle[i]+=dt*(0.25+dps(s)*0.01+s.gens.runner*0.02);
    s.trace[i]=Math.min(100,Math.max(0,s.trace[i]+dt*(0.55+s.monitors*0.12)-dt*0.35));
    if(s.cycle[i]>=1){s.cycle[i]-=1;var amt=Math.max(1,Math.round((2+dps(s)*0.5)*mult(s)));
      gain(s,amt);ev.push({type:'data',monitor:i,amount:amt});}
    if(s.trace[i]>=100){s.trace[i]=40;s.staticS[i]=20;s.cycle[i]=0;
      ev.push({type:'caught',monitor:i});log(s,MONITORS[i].name+': Runner caught — feed static, rebooting.');}
  }
  s.freedTimer+=dt;
  while(s.freedTimer>=freedInterval(s)){s.freedTimer-=freedInterval(s);
    s.freed++;s.totalFreed++;var m=Math.floor(Math.random()*s.monitors);
    ev.push({type:'freed',monitor:m,amount:1});
    log(s,MONITORS[m].name+': a person reached the phone. FREED '+s.totalFreed+'/'+WIN_FREED);
    if(s.totalFreed>=WIN_FREED&&!s.win555){s.win555=true;
      log(s,'555 FREED — test win state only. No developer grant (not approved).');}}
  return ev;
}
function manualHack(s){var amt=Math.max(1,Math.round(mult(s)*(1+dps(s)*0.02)));
  gain(s,amt);return amt;}
function buyGen(s,id){var c=genCost(s,id);if(s.data<c)return false;
  s.data-=c;s.gens[id]++;log(s,GENS.filter(function(x){return x.id===id;})[0].name+' level '+s.gens[id]+'.');return true;}
function buyMonitor(s){if(s.monitors>=6)return false;var c=MONITOR_COST[s.monitors];
  if(s.data<c)return false;s.data-=c;s.monitors++;
  log(s,'Monitor online: '+MONITORS[s.monitors-1].name+'.');return true;}
function emergency(s,kind){var i=s.focus;
  if(kind==='scramble'){if(s.data<25)return false;s.data-=25;s.trace[i]=Math.max(0,s.trace[i]-50);
    log(s,MONITORS[i].name+': trace scrambled.');return true;}
  if(kind==='cut'){s.staticS[i]=10;s.trace[i]=0;log(s,MONITORS[i].name+': feed cut. Agent loses the trail.');return true;}
  if(kind==='extract'){var c=100+s.totalFreed*10;if(s.data<c)return false;s.data-=c;
    s.freed++;s.totalFreed++;s.trace[i]=Math.min(100,s.trace[i]+20);
    if(s.totalFreed>=WIN_FREED)s.win555=true;
    log(s,MONITORS[i].name+': emergency extract. FREED '+s.totalFreed+'/'+WIN_FREED);return true;}
  return false;}
function prestigeGain(s){return Math.floor(Math.sqrt(s.freed/10));}
function prestige(s){var gainWa=prestigeGain(s);if(gainWa<1)return false;
  var keep={totalFreed:s.totalFreed,totalData:s.totalData,prestige:s.prestige+1,
    writeAccess:s.writeAccess+gainWa,win555:s.win555,log:s.log};
  var n=fresh();Object.keys(keep).forEach(function(k){n[k]=keep[k];});
  Object.keys(n).forEach(function(k){s[k]=n[k];});
  log(s,'WRITE ACCESS +'+gainWa+' — monitors rebooted stronger.');return true;}
/* Capped offline progress at half rate; returns Luna's report or null. */
function offline(s,now){
  var away=Math.floor((now-(isFinite(s.lastSeen)?s.lastSeen:now))/1000);
  if(away<60)return null;
  var capped=Math.min(away,OFFLINE_CAP_S);
  var data=Math.floor(dps(s)*capped*0.5);
  var freed=Math.min(50,Math.floor(capped/freedInterval(s)*0.5));
  gain(s,data);s.freed+=freed;s.totalFreed+=freed;
  if(s.totalFreed>=WIN_FREED)s.win555=true;
  s.lastSeen=now;
  return{awayS:away,cappedS:capped,data:data,freed:freed};}
function sanitize(raw){
  var s=fresh();if(!raw||typeof raw!=='object')return s;
  ['data','totalData','freed','totalFreed','prestige','writeAccess'].forEach(function(k){
    if(isFinite(raw[k])&&raw[k]>=0)s[k]=Math.min(raw[k],1e15);});
  s.monitors=Math.max(1,Math.min(6,Math.round(raw.monitors)||1));
  GENS.forEach(function(x){var v=raw.gens&&raw.gens[x.id];
    s.gens[x.id]=isFinite(v)?Math.max(0,Math.min(999,Math.round(v))):0;});
  ['trace','staticS','cycle'].forEach(function(k){
    if(Array.isArray(raw[k]))for(var i=0;i<6;i++)
      s[k][i]=isFinite(raw[k][i])?Math.max(0,Math.min(k==='trace'?100:60,raw[k][i])):0;});
  s.focus=Math.max(0,Math.min(s.monitors-1,Math.round(raw.focus)||0));
  s.win555=!!raw.win555||s.totalFreed>=WIN_FREED;
  s.lastSeen=isFinite(raw.lastSeen)?raw.lastSeen:Date.now();
  if(Array.isArray(raw.log))s.log=raw.log.slice(0,6).map(String);
  return s;}
var Pure={fresh:fresh,mult:mult,dps:dps,genCost:genCost,tick:tick,
  manualHack:manualHack,buyGen:buyGen,buyMonitor:buyMonitor,
  emergency:emergency,prestige:prestige,prestigeGain:prestigeGain,
  offline:offline,sanitize:sanitize,MONITORS:MONITORS,GENS:GENS,
  MONITOR_COST:MONITOR_COST,OFFLINE_CAP_S:OFFLINE_CAP_S,WIN_FREED:WIN_FREED};
if(typeof module!=='undefined'&&module.exports){module.exports=Pure;return;}

/* ---------------- UI (browser only) ---------------- */
var state=null,rootEl=null,canvas=null,ctx=null,raf=0,lastT=0,pops=[],report=null,saveT=0;
var ART={},artReady=false,hackFlash=0;
function artImg(name){return ART[name]&&ART[name].complete&&ART[name].naturalWidth?ART[name]:null;}
function loadArt(){
  function pack(){var a=g.XtrixBoard7Art;if(!a)return;
    Object.keys(a).forEach(function(k){var im=new Image();im.src=a[k];ART[k]=im;});
    artReady=true;if(rootEl)renderSide();}
  if(g.XtrixBoard7Art){pack();return;}
  var sc=document.createElement('script');sc.src='js/board7-art.js?v=369';
  sc.onload=pack;sc.onerror=function(){};document.head.appendChild(sc);}
var spriteCache={};
function sprite(entry){
  if(!entry||!entry.src)return null;
  if(!spriteCache[entry.src]){var im=new Image();im.src=entry.src;spriteCache[entry.src]=im;}
  var im=spriteCache[entry.src];
  return im.complete&&im.naturalWidth?{im:im,ax:entry.ax,ay:entry.ay}:null;}
function drawSprite(sp,x,floor,h,flip,alpha,refAy){
  if(!sp)return false;var scale=h/((refAy||sp.ay)*1.06),w=sp.im.naturalWidth*scale,hh=sp.im.naturalHeight*scale;
  ctx.save();if(alpha!=null)ctx.globalAlpha=alpha;
  if(flip){ctx.translate(x*2,0);ctx.scale(-1,1);}
  ctx.drawImage(sp.im,x-sp.ax*scale,floor-sp.ay*scale,w,hh);ctx.restore();return true;}
var CAST=[['office01','office02','office03'],['bellhop','guest','concierge'],
  ['security01','office05','guest02'],['security01','guest03','housekeeping'],
  ['office02','security01','guest'],['guest02','housekeeping','office03']];
function canOpen(){var f=g.XtrixFreed;if(!f)return false;
  return !!((f.isAdmin&&f.isAdmin())||(f.isFreed&&f.isFreed()&&f.developerMode&&f.developerMode()));}
function load(){try{return sanitize(JSON.parse(localStorage.getItem(SAVE_KEY)||'null'));}
  catch(e){return fresh();}}
function save(){if(!state)return;state.lastSeen=Date.now();
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));}catch(e){}
  /* Backend sync (code shipped v368; live after xtrixFreed redeploy).
     Server timestamps + bounds-checks; failure never blocks test play. */
  var f=g.XtrixFreed;
  if(f&&f.backendApi&&f.isSignedIn&&f.isSignedIn()){
    f.backendApi('syncBoard7',{board7:{data:Math.floor(state.data),
      totalData:Math.floor(state.totalData),freed:state.freed,
      totalFreed:state.totalFreed,prestige:state.prestige,
      writeAccess:state.writeAccess,monitors:state.monitors,
      gens:state.gens,win555:state.win555}}).catch(function(){});}}
function fmt(n){if(n>=1e9)return (n/1e9).toFixed(2)+'B';if(n>=1e6)return (n/1e6).toFixed(2)+'M';
  if(n>=1e3)return (n/1e3).toFixed(1)+'K';return String(Math.floor(n));}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;
  if(text!=null)e.textContent=text;return e;}
function build(){
  rootEl=el('div','b7-root');rootEl.id='board7Root';
  rootEl.setAttribute('role','dialog');rootEl.setAttribute('aria-label','Board 7 test');
  var style=el('style');style.textContent=
   '.b7-root{position:fixed;inset:0;z-index:900;background:#010604;color:#d6ffe0;'+
   'font-family:"Share Tech Mono",monospace;display:flex;flex-direction:column}'+
   '.b7-head{display:flex;gap:10px;align-items:center;padding:6px 10px;flex-wrap:wrap;'+
   'border-bottom:1px solid rgba(70,255,122,.4);font-size:13px}'+
   '.b7-head b{color:#46ff7a;letter-spacing:.14em}.b7-test{color:#ffb340;'+
   'border:1px solid #ffb340;padding:1px 7px}'+
   '.b7-main{flex:1;display:flex;min-height:0}.b7-canvas{flex:1;min-width:0;touch-action:manipulation}'+
   '.b7-side{width:248px;overflow-y:auto;padding:8px;border-left:1px solid rgba(55,224,255,.45);background:linear-gradient(180deg,rgba(3,22,30,.94),rgba(2,10,16,.96));'+
   'display:flex;flex-direction:column;gap:6px}'+
   '.b7-btn{background:linear-gradient(180deg,rgba(10,44,58,.92),rgba(4,20,30,.94));color:#d6ffe0;border:1px solid rgba(55,224,255,.55);border-radius:8px;box-shadow:inset 0 0 12px rgba(55,224,255,.14);'+
   'font-family:inherit;padding:9px 8px;text-align:left;cursor:pointer;font-size:12px}'+
   '.b7-btn:disabled{opacity:.38;cursor:default}.b7-hack{background:rgba(70,255,122,.25);'+
   'text-align:center;font-size:16px;letter-spacing:.2em;padding:14px}'+
   '.b7-log{font-size:11px;line-height:1.5;color:#9fd8ae}.b7-report{color:#37e0ff;font-size:12px;'+
   'border:1px solid rgba(55,224,255,.5);padding:7px}'+
   '@media (max-width:760px){.b7-side{width:196px}.b7-head{font-size:11px}}'+'.b7-luna{border:1px solid rgba(55,224,255,.6);border-radius:10px;overflow:hidden;background:#02141e}'+'.b7-luna img{width:100%;height:118px;object-fit:cover;object-position:top;display:block}'+'.b7-luna div{padding:5px 8px;font-size:11px;color:#9fe8ff}'+'.b7-gen{display:flex;gap:8px;align-items:center;width:100%}'+'.b7-gen img{width:38px;height:38px;flex:none}'+'.b7-map{width:100%;border:1px solid rgba(55,224,255,.5);border-radius:8px;display:block}'+'.b7-cap{font-size:11px;letter-spacing:.16em;color:#37e0ff}';
  rootEl.appendChild(style);
  var head=el('div','b7-head');head.id='b7Head';rootEl.appendChild(head);
  var main=el('div','b7-main');rootEl.appendChild(main);
  canvas=el('canvas','b7-canvas');canvas.id='b7Canvas';main.appendChild(canvas);
  ctx=canvas.getContext('2d');
  var side=el('div','b7-side');side.id='b7Side';main.appendChild(side);
  canvas.addEventListener('pointerup',function(e){
    var r=canvas.getBoundingClientRect();
    var x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    if(state.zoom){state.zoom=false;return;}
    var cols=3,rows=2,i=Math.min(5,Math.floor(y*rows)*cols+Math.floor(x*cols));
    if(i<state.monitors){if(state.focus===i)state.zoom=true;state.focus=i;}});
  document.body.appendChild(rootEl);
}
function renderSide(){
  var side=document.getElementById('b7Side');if(!side)return;side.innerHTML='';
  var luna=el('div','b7-luna');
  if(g.XtrixBoard7Art&&g.XtrixBoard7Art.luna){var li=el('img');li.src=g.XtrixBoard7Art.luna;li.alt='Luna, Operator';luna.appendChild(li);}
  var lstat=state.trace[state.focus]>70?'TRACE CRITICAL — scramble or cut the feed.':
    state.staticS[state.focus]>0?'Feed static. Runner rebooting.':
    'Board 7 is stable. Keep tapping — the signal is clean.';
  luna.appendChild(el('div',null,'LUNA · OPERATOR — '+lstat));side.appendChild(luna);
  if(report){var rp=el('div','b7-report','LUNA: while you were gone ('+
    Math.round(report.cappedS/60)+' min counted) monitors earned +'+fmt(report.data)+
    ' DATA and freed '+report.freed+'.');side.appendChild(rp);}
  var hack=el('button','b7-btn b7-hack','HACK +'+fmt(Math.max(1,mult(state))));
  if(g.XtrixBoard7Art)hack.style.backgroundImage='url('+g.XtrixBoard7Art[hackFlash>0?'hack-glow':'hack']+')';
  hack.onclick=function(){hackFlash=1;var a=manualHack(state);
    pops.push({m:state.focus,text:'+'+a+' DATA',t:0,color:'#46ff7a'});renderSide();};
  side.appendChild(hack);
  GENS.forEach(function(x){
    var c=genCost(state,x.id);
    var b=el('button','b7-btn b7-gen');
    if(g.XtrixBoard7Art&&g.XtrixBoard7Art['icon-'+x.id]){var ic=el('img');ic.src=g.XtrixBoard7Art['icon-'+x.id];ic.alt='';b.appendChild(ic);}
    b.appendChild(el('span',null,x.name+' Lv'+state.gens[x.id]+' — '+fmt(c)+' DATA\n'+x.note));
    b.disabled=state.data<c;b.onclick=function(){if(buyGen(state,x.id)){save();renderSide();}};
    side.appendChild(b);});
  if(state.monitors<6){var mc=MONITOR_COST[state.monitors];
    var mb=el('button','b7-btn','MONITOR '+(state.monitors+1)+' · '+
      MONITORS[state.monitors].name+' — '+fmt(mc)+' DATA');
    mb.disabled=state.data<mc;mb.onclick=function(){if(buyMonitor(state)){save();renderSide();}};
    side.appendChild(mb);}
  [['scramble','SCRAMBLE TRACE (25)'],['cut','CUT FEED'],
   ['extract','EXTRACT PERSON ('+fmt(100+state.totalFreed*10)+')']].forEach(function(a){
    var b=el('button','b7-btn',a[1]+' · '+MONITORS[state.focus].name);
    b.onclick=function(){if(emergency(state,a[0])){save();renderSide();}};
    side.appendChild(b);});
  var pg=prestigeGain(state);
  var pb=el('button','b7-btn b7-gen');
  if(g.XtrixBoard7Art){var wi=el('img');wi.src=g.XtrixBoard7Art['icon-write'];wi.alt='';pb.appendChild(wi);}
  pb.appendChild(el('span',null,'PRESTIGE — WRITE ACCESS +'+pg+' (needs 10 freed this run)'));
  pb.disabled=pg<1;pb.onclick=function(){if(prestige(state)){save();renderSide();}};
  side.appendChild(pb);
  var zb=el('button','b7-btn',state.zoom?'SHOW MONITOR WALL':'ZOOM FOCUSED MONITOR');
  zb.onclick=function(){state.zoom=!state.zoom;renderSide();};side.appendChild(zb);
  var xb=el('button','b7-btn','EXIT TEST');xb.onclick=close;side.appendChild(xb);
  var rb=el('button','b7-btn','RESET TEST SAVE');
  rb.onclick=function(){state=fresh();report=null;save();renderSide();};side.appendChild(rb);
  if(g.XtrixBoard7Art&&g.XtrixBoard7Art.sector){
    side.appendChild(el('div','b7-cap','SECTOR MAP · '+state.monitors+'/6 MONITORS LIVE'));
    var sm=el('img','b7-map');sm.src=g.XtrixBoard7Art.sector;sm.alt='Sector map';side.appendChild(sm);}
  var lg=el('div','b7-log');lg.innerHTML=state.log.map(function(m){
    return m.replace(/</g,'&lt;');}).join('<br>');side.appendChild(lg);
}
function renderHead(){
  var h=document.getElementById('b7Head');if(!h)return;
  h.innerHTML='<b>BOARD 7 — OPERATOR CONSOLE</b><span class="b7-test">TEST / NOT APPROVED</span>'+
   '<span>DATA <b>'+fmt(state.data)+'</b> (+'+fmt(dps(state))+'/s)</span>'+
   '<span>FREED <b>'+state.totalFreed+'/'+WIN_FREED+'</b></span>'+
   '<span>WRITE ACCESS <b>'+state.writeAccess+'</b> (x'+mult(state).toFixed(2)+')</span>'+
   '<span>MONITORS <b>'+state.monitors+'/6</b></span>'+
   (state.win555?'<span class="b7-test">555 — TEST WIN ONLY</span>':'');
}
/* One sandbox: room, props, civilians, Runner, Agent by Trace.
   Unfocused monitors draw simplified loops (performance rule). */
function drawMonitor(i,x,y,w,h,t,focused){
  var m=MONITORS[i],locked=i>=state.monitors;
  /* monitor bezel */
  ctx.fillStyle='#04121c';ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(x,y,w,h,10);else ctx.rect(x,y,w,h);ctx.fill();
  var warn=!locked&&state.trace[i]>70;
  ctx.strokeStyle=warn?(Math.sin(t*8)>0?'#ff5f6d':'#ffb340'):
    state.focus===i&&!state.zoom?'#37e0ff':'rgba(55,224,255,.4)';
  ctx.lineWidth=state.focus===i||warn?2.5:1.2;ctx.stroke();
  var ix=x+5,iy=y+5,iw=w-10,ih=h-10;
  ctx.save();ctx.beginPath();ctx.rect(ix,iy,iw,ih);ctx.clip();
  var bg=artImg(m.id);
  if(bg)ctx.drawImage(bg,ix,iy,iw,ih);
  else{ctx.fillStyle='#02120a';ctx.fillRect(ix,iy,iw,ih);}
  if(locked)ctx.fillStyle='rgba(1,6,10,.72)',ctx.fillRect(ix,iy,iw,ih);
  ctx.fillStyle=m.hue;ctx.font='bold '+Math.max(9,h*0.055)+'px monospace';
  ctx.shadowColor='rgba(0,0,0,.9)';ctx.shadowBlur=4;
  ctx.fillText(m.cam,ix+7,iy+h*0.085);
  var d=new Date();ctx.fillStyle='rgba(214,255,224,.85)';ctx.textAlign='right';
  ctx.fillText(d.toTimeString().slice(0,8),ix+iw-7,iy+h*0.085);ctx.textAlign='left';
  ctx.shadowBlur=0;
  if(locked){ctx.fillStyle='rgba(214,255,224,.55)';ctx.font='bold '+Math.max(10,h*0.08)+'px monospace';
    ctx.fillText('NO SIGNAL — '+fmt(MONITOR_COST[i])+' DATA',ix+iw*0.1,iy+ih*0.55);}
  else if(state.staticS[i]>0){for(var n=0;n<(focused?500:140);n++){
      ctx.fillStyle='rgba(200,255,220,'+(Math.random()*0.5)+')';
      ctx.fillRect(ix+Math.random()*iw,iy+Math.random()*ih,2,2);}
    ctx.fillStyle='#ff5f6d';ctx.font='bold '+Math.max(10,h*0.085)+'px monospace';
    ctx.fillText('STATIC — REBOOT '+Math.ceil(state.staticS[i])+'s',ix+iw*0.12,iy+ih*0.55);}
  else{
    var floor=iy+ih*0.9,ph=ih*0.42,civ=focused?3:2,drawn=false;
    var npc=g.XtrixNpcSprites||{};
    for(var c=0;c<civ;c++){
      var cx=ix+iw*(0.24+0.24*c)+Math.sin(t*0.4+c*2+i)*iw*0.045;
      var cast=npc[CAST[i][c%3]];
      var sp=cast&&sprite(Math.sin(t*0.4+c*2+i)>0?cast.walk:cast.idle);
      if(drawSprite(sp,cx,floor,ph*0.94,Math.cos(t*0.4+c*2+i)<0,0.92,442))drawn=true;}
    /* Runner: walk/hack/search/crouch by cycle, existing sheets */
    var rx=ix+iw*(0.52+Math.sin(t*0.7+i*1.7)*0.28);
    var rs=g.XtrixRunnerSprites&&(i%2?g.XtrixRunnerSprites.runnerF:g.XtrixRunnerSprites.runnerM);
    var pose=state.cycle[i]>0.72?'hack':state.cycle[i]>0.45?'search':
      state.trace[i]>70?'crouch':'walk';
    var rsp=rs&&sprite(rs[pose]||rs.idle);
    if(!drawSprite(rsp,rx,floor,ph,Math.cos(t*0.7+i*1.7)<0,1,228)){
      ctx.fillStyle='#37e0ff';ctx.beginPath();ctx.arc(rx,floor-ph,ph*0.16,0,7);ctx.fill();
      ctx.fillRect(rx-ph*0.13,floor-ph*0.86,ph*0.26,ph*0.86);}
    if(state.trace[i]>35){var ax=ix+iw*(0.52+Math.sin(t*0.7+i*1.7-0.9)*0.28);
      var asp=g.XtrixAgentSprites&&sprite(state.trace[i]>70?g.XtrixAgentSprites.chase:g.XtrixAgentSprites.walk);
      if(!drawSprite(asp,ax,floor,ph*1.02,Math.cos(t*0.7+i*1.7-0.9)<0,1,244)){
        ctx.fillStyle='#ff5f6d';ctx.beginPath();ctx.arc(ax,floor-ph,ph*0.16,0,7);ctx.fill();
        ctx.fillRect(ax-ph*0.13,floor-ph*0.86,ph*0.26,ph*0.86);}
      ctx.fillStyle='#ff5f6d';ctx.font='bold '+Math.max(8,h*0.055)+'px monospace';
      ctx.fillText('AGENT',ax-h*0.08,floor-ph*1.18);}
    if(warn){var wi2=artImg('icon-warn');
      if(wi2)ctx.drawImage(wi2,ix+iw-34,iy+16,28,28);}
  }
  /* hack progress + trace */
  ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(ix+6,iy+ih-17,iw-12,13);
  ctx.fillStyle='rgba(70,255,122,.3)';ctx.fillRect(ix+8,iy+ih-15,iw-16,4);
  ctx.fillStyle='#46ff7a';ctx.fillRect(ix+8,iy+ih-15,(iw-16)*Math.min(1,state.cycle[i]),4);
  ctx.fillStyle=state.trace[i]>70?'#ff5f6d':'#ffb340';
  ctx.fillRect(ix+8,iy+ih-8,(iw-16)*state.trace[i]/100,3);
  ctx.font=Math.max(8,h*0.045)+'px monospace';ctx.fillStyle='rgba(214,255,224,.9)';
  ctx.shadowColor='rgba(0,0,0,.9)';ctx.shadowBlur=3;
  ctx.fillText('TRACE '+Math.round(state.trace[i])+'%',ix+7,iy+h*0.16);ctx.shadowBlur=0;
  /* glass + scanlines */
  var gl=ctx.createLinearGradient(ix,iy,ix+iw,iy+ih);
  gl.addColorStop(0,'rgba(190,240,255,.14)');gl.addColorStop(0.35,'rgba(190,240,255,.02)');
  gl.addColorStop(0.6,'rgba(190,240,255,.08)');gl.addColorStop(1,'rgba(0,0,0,.16)');
  ctx.fillStyle=gl;ctx.fillRect(ix,iy,iw,ih);
  ctx.fillStyle='rgba(0,0,0,.16)';
  for(var sy=iy;sy<iy+ih;sy+=4)ctx.fillRect(ix,sy,iw,1);
  ctx.restore();
}
function frame(ts){
  if(!rootEl)return;
  var dt=lastT?Math.min(0.1,(ts-lastT)/1000):0.016;lastT=ts;
  var ev=tick(state,dt);
  ev.forEach(function(e){
    if(e.type==='data')pops.push({m:e.monitor,text:'+'+e.amount+' DATA',t:0,color:'#46ff7a'});
    if(e.type==='freed')pops.push({m:e.monitor,text:'FREED +1',t:0,color:'#37e0ff'});
    if(e.type==='caught')pops.push({m:e.monitor,text:'CAUGHT',t:0,color:'#ff5f6d'});});
  var r=canvas.getBoundingClientRect(),dpr=Math.min(2,g.devicePixelRatio||1);
  if(canvas.width!==Math.round(r.width*dpr)){canvas.width=r.width*dpr;canvas.height=r.height*dpr;}
  ctx.setTransform(dpr,0,0,dpr,0,0);
  var cbg=artImg('console');
  if(cbg){var sc=Math.max(r.width/cbg.naturalWidth,r.height/cbg.naturalHeight);
    ctx.drawImage(cbg,(r.width-cbg.naturalWidth*sc)/2,(r.height-cbg.naturalHeight*sc)/2,
      cbg.naturalWidth*sc,cbg.naturalHeight*sc);
    ctx.fillStyle='rgba(1,8,12,.45)';ctx.fillRect(0,0,r.width,r.height);}
  else{ctx.fillStyle='#010604';ctx.fillRect(0,0,r.width,r.height);}
  if(hackFlash>0)hackFlash=Math.max(0,hackFlash-dt*2);
  var t=ts/1000,rects=[];
  if(state.zoom){drawMonitor(state.focus,4,4,r.width-8,r.height-8,t,true);
    rects[state.focus]=[4,4,r.width-8,r.height-8];}
  else{var cw=r.width/3,ch=r.height/2;
    for(var i=0;i<6;i++){var x=(i%3)*cw,y=Math.floor(i/3)*ch;
      drawMonitor(i,x+3,y+3,cw-6,ch-6,t,i===state.focus);rects[i]=[x,y,cw,ch];}}
  pops=pops.filter(function(p){p.t+=dt;return p.t<1.4;});
  pops.forEach(function(p){var rc=rects[p.m];if(!rc)return;
    ctx.fillStyle=p.color;ctx.font='bold 15px monospace';ctx.shadowColor=p.color;ctx.shadowBlur=9;
    ctx.fillText(p.text,rc[0]+rc[2]*0.38,rc[1]+rc[3]*0.4-p.t*34);ctx.shadowBlur=0;});
  renderHead();
  saveT+=dt;if(saveT>2){saveT=0;save();renderSide();}
  raf=requestAnimationFrame(frame);
}
function start(){
  if(!canOpen())return false;
  if(rootEl)return true;
  state=load();report=offline(state,Date.now());
  if(report)log(state,'Luna: monitors kept running while you were gone.');
  build();loadArt();renderSide();renderHead();lastT=0;
  raf=requestAnimationFrame(frame);save();
  return true;
}
function close(){save();if(raf)cancelAnimationFrame(raf);raf=0;
  if(rootEl&&rootEl.parentNode)rootEl.parentNode.removeChild(rootEl);
  rootEl=null;canvas=null;ctx=null;}
g.XtrixBoard7={start:start,close:close,canOpen:canOpen,_pure:Pure,
  _state:function(){return state;}};
})(typeof window!=='undefined'?window:this);
