/* XTRIX Board 7 — idle monitor sandbox (v368, Luna, D.L. direction).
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
   '.b7-side{width:230px;overflow-y:auto;padding:8px;border-left:1px solid rgba(70,255,122,.3);'+
   'display:flex;flex-direction:column;gap:6px}'+
   '.b7-btn{background:rgba(0,255,140,.1);color:#d6ffe0;border:1px solid rgba(70,255,122,.55);'+
   'font-family:inherit;padding:9px 8px;text-align:left;cursor:pointer;font-size:12px}'+
   '.b7-btn:disabled{opacity:.38;cursor:default}.b7-hack{background:rgba(70,255,122,.25);'+
   'text-align:center;font-size:16px;letter-spacing:.2em;padding:14px}'+
   '.b7-log{font-size:11px;line-height:1.5;color:#9fd8ae}.b7-report{color:#37e0ff;font-size:12px;'+
   'border:1px solid rgba(55,224,255,.5);padding:7px}'+
   '@media (max-width:760px){.b7-side{width:168px}.b7-head{font-size:11px}}';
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
  if(report){var rp=el('div','b7-report','LUNA: while you were gone ('+
    Math.round(report.cappedS/60)+' min counted) monitors earned +'+fmt(report.data)+
    ' DATA and freed '+report.freed+'.');side.appendChild(rp);}
  var hack=el('button','b7-btn b7-hack','HACK +'+fmt(Math.max(1,mult(state))));
  hack.onclick=function(){var a=manualHack(state);
    pops.push({m:state.focus,text:'+'+a+' DATA',t:0,color:'#46ff7a'});renderSide();};
  side.appendChild(hack);
  GENS.forEach(function(x){
    var c=genCost(state,x.id);
    var b=el('button','b7-btn',x.name+' Lv'+state.gens[x.id]+' — '+fmt(c)+' DATA\n'+x.note);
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
  var pb=el('button','b7-btn','PRESTIGE — WRITE ACCESS +'+pg+' (needs 10 freed this run)');
  pb.disabled=pg<1;pb.onclick=function(){if(prestige(state)){save();renderSide();}};
  side.appendChild(pb);
  var zb=el('button','b7-btn',state.zoom?'SHOW MONITOR WALL':'ZOOM FOCUSED MONITOR');
  zb.onclick=function(){state.zoom=!state.zoom;renderSide();};side.appendChild(zb);
  var xb=el('button','b7-btn','EXIT TEST');xb.onclick=close;side.appendChild(xb);
  var rb=el('button','b7-btn','RESET TEST SAVE');
  rb.onclick=function(){state=fresh();report=null;save();renderSide();};side.appendChild(rb);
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
  ctx.fillStyle='#02120a';ctx.fillRect(x,y,w,h);
  ctx.strokeStyle=state.focus===i&&!state.zoom?'#46ff7a':'rgba(70,255,122,.35)';
  ctx.lineWidth=state.focus===i?2:1;ctx.strokeRect(x+1,y+1,w-2,h-2);
  ctx.fillStyle=m.hue;ctx.font='bold '+Math.max(9,h*0.055)+'px monospace';
  ctx.fillText(m.cam,x+8,y+h*0.09);
  var d=new Date();
  ctx.fillStyle='rgba(214,255,224,.75)';ctx.textAlign='right';
  ctx.fillText(d.toTimeString().slice(0,8),x+w-8,y+h*0.09);ctx.textAlign='left';
  if(locked){ctx.fillStyle='rgba(214,255,224,.4)';ctx.font='bold '+h*0.09+'px monospace';
    ctx.fillText('NO SIGNAL — '+fmt(MONITOR_COST[i])+' DATA',x+w*0.12,y+h*0.55);return;}
  if(state.staticS[i]>0){for(var n=0;n<(focused?500:140);n++){
      ctx.fillStyle='rgba(200,255,220,'+(Math.random()*0.5)+')';
      ctx.fillRect(x+Math.random()*w,y+Math.random()*h,2,2);}
    ctx.fillStyle='#ff5f6d';ctx.font='bold '+h*0.09+'px monospace';
    ctx.fillText('STATIC — REBOOT '+Math.ceil(state.staticS[i])+'s',x+w*0.14,y+h*0.55);return;}
  var floor=y+h*0.82;
  ctx.fillStyle='rgba(70,255,122,.08)';ctx.fillRect(x,floor,w,h*0.18);
  ctx.strokeStyle='rgba(70,255,122,.25)';
  for(var gx=0;gx<6;gx++){ctx.beginPath();ctx.moveTo(x+w*gx/6,floor);
    ctx.lineTo(x+w*gx/6-w*0.03,y+h);ctx.stroke();}
  /* props */
  ctx.fillStyle='rgba(55,224,255,.5)';
  if(m.prop==='rack'){for(var r2=0;r2<3;r2++)ctx.fillRect(x+w*(0.62+r2*0.1),y+h*0.34,w*0.07,h*0.48);}
  else if(m.prop==='core'){ctx.beginPath();ctx.arc(x+w*0.74,y+h*0.55,h*0.17,0,7);ctx.fill();}
  else if(m.prop==='cube'){ctx.strokeStyle=m.hue;ctx.strokeRect(x+w*0.66,y+h*0.36,w*0.16,h*0.34);}
  else if(m.prop==='antenna'){ctx.fillRect(x+w*0.74,y+h*0.28,3,h*0.54);
    ctx.beginPath();ctx.arc(x+w*0.74,y+h*0.26,4+Math.sin(t*4)*2,0,7);ctx.fill();}
  else{ctx.fillRect(x+w*0.58,y+h*0.62,w*0.3,h*0.05);ctx.fillRect(x+w*0.62,y+h*0.5,w*0.1,h*0.12);}
  /* escape phone */
  ctx.fillStyle='#46ff7a';ctx.fillRect(x+w*0.06,floor-h*0.2,w*0.035,h*0.2);
  ctx.font=h*0.07+'px monospace';ctx.fillText('☎',x+w*0.045,floor-h*0.22);
  function person(px,ph,color,coat){
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(px,floor-ph,ph*0.16,0,7);ctx.fill();
    ctx.fillRect(px-ph*0.13,floor-ph*0.86,ph*0.26,ph*0.86);
    if(coat){ctx.fillStyle=coat;ctx.fillRect(px-ph*0.13,floor-ph*0.5,ph*0.26,ph*0.5);}}
  var ph=h*0.34,civ=focused?3:2;
  for(var c=0;c<civ;c++){
    var cx=x+w*(0.2+0.22*c)+Math.sin(t*0.4+c*2+i)*w*0.05;
    person(cx,ph*0.94,'rgba(140,230,170,.85)');}
  var rx=x+w*(0.5+Math.sin(t*0.7+i*1.7)*0.3);
  person(rx,ph,'#37e0ff','#062a3a');
  if(state.trace[i]>35){var ax=x+w*(0.5+Math.sin(t*0.7+i*1.7-0.9)*0.3);
    person(ax,ph*1.02,'#ff5f6d','#1a0508');
    ctx.fillStyle='#ff5f6d';ctx.font='bold '+h*0.06+'px monospace';
    ctx.fillText('AGENT',ax-h*0.09,floor-ph*1.25);}
  /* hack progress + trace */
  ctx.fillStyle='rgba(70,255,122,.25)';ctx.fillRect(x+8,y+h-16,w-16,4);
  ctx.fillStyle='#46ff7a';ctx.fillRect(x+8,y+h-16,(w-16)*Math.min(1,state.cycle[i]),4);
  ctx.fillStyle=state.trace[i]>70?'#ff5f6d':'#ffb340';
  ctx.fillRect(x+8,y+h-9,(w-16)*state.trace[i]/100,3);
  ctx.font=Math.max(8,h*0.045)+'px monospace';ctx.fillStyle='rgba(214,255,224,.8)';
  ctx.fillText('TRACE '+Math.round(state.trace[i])+'%',x+8,y+h*0.17);
  /* scanlines */
  ctx.fillStyle='rgba(0,0,0,.18)';
  for(var sy=y;sy<y+h;sy+=4)ctx.fillRect(x,sy,w,1);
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
  ctx.fillStyle='#010604';ctx.fillRect(0,0,r.width,r.height);
  var t=ts/1000,rects=[];
  if(state.zoom){drawMonitor(state.focus,4,4,r.width-8,r.height-8,t,true);
    rects[state.focus]=[4,4,r.width-8,r.height-8];}
  else{var cw=r.width/3,ch=r.height/2;
    for(var i=0;i<6;i++){var x=(i%3)*cw,y=Math.floor(i/3)*ch;
      drawMonitor(i,x+3,y+3,cw-6,ch-6,t,i===state.focus);rects[i]=[x,y,cw,ch];}}
  pops=pops.filter(function(p){p.t+=dt;return p.t<1.4;});
  pops.forEach(function(p){var rc=rects[p.m];if(!rc)return;
    ctx.fillStyle=p.color;ctx.font='bold 15px monospace';
    ctx.fillText(p.text,rc[0]+rc[2]*0.38,rc[1]+rc[3]*0.4-p.t*34);});
  renderHead();
  saveT+=dt;if(saveT>2){saveT=0;save();renderSide();}
  raf=requestAnimationFrame(frame);
}
function start(){
  if(!canOpen())return false;
  if(rootEl)return true;
  state=load();report=offline(state,Date.now());
  if(report)log(state,'Luna: monitors kept running while you were gone.');
  build();renderSide();renderHead();lastT=0;
  raf=requestAnimationFrame(frame);save();
  return true;
}
function close(){save();if(raf)cancelAnimationFrame(raf);raf=0;
  if(rootEl&&rootEl.parentNode)rootEl.parentNode.removeChild(rootEl);
  rootEl=null;canvas=null;ctx=null;}
g.XtrixBoard7={start:start,close:close,canOpen:canOpen,_pure:Pure,
  _state:function(){return state;}};
})(typeof window!=='undefined'?window:this);
