/* XTRIX — Live Operator V1 plug-in.
   Words only: this never controls gameplay. Urgent warnings stay
   scripted and instant. Calm beats may ask the backend for one live
   Operator line, with the scripted line as the silent fallback.

   OPERATOR_ENDPOINT stays empty until the Firebase function is
   deployed. Empty endpoint = exactly the old scripted behavior.
   No API key ever belongs in this public game. */
"use strict";
window.XtrixOperatorLive=(function(){
  var OPERATOR_ENDPOINT='https://us-central1-modals-270fa.cloudfunctions.net/xtrixOperator';
  var URGENT={trace100:1,camera:1,glitch:1,agent:1,lobby:1,caught:1};
  var CALM={diveStart:1,floor:1,upload:1,trace50:1,trace75:1,
    objective:1,hacked:1,escape:1,codeLow:1,
    adviceDecoy:1,adviceHide:1,adviceHeat:1,adviceTerminal:1,advicePhone:1};
  var FLOORS={14:'OFFICE',9:'SECURITY',5:'SERVERS',1:'LOBBY'};
  var OBJECTIVES={search:1,hack:1,escape:1};
  var generation=0,urgentSeq=0,currentFloor=null;
  var originalSend=null,originalReset=null;

  function enabled(){
    try{
      if(window.JackSave&&JackSave.getSetting('liveOperator')===false)return false;
      if(window.XtrixOpVoice&&XtrixOpVoice.enabled())return false; /* v172: voiced scripted lines, no unvoiced dynamic text */
    }catch(e){}
    return true;
  }
  function cleanCtx(ctx){
    ctx=ctx||{};
    var floorNo=Number(ctx.floorNo);
    if(!FLOORS[floorNo]||ctx.floorName!==FLOORS[floorNo])return null;
    if(ctx.runner!=='runnerM'&&ctx.runner!=='runnerF')return null;
    if(!OBJECTIVES[ctx.objective])return null;
    var trace=Number(ctx.trace);
    if(!isFinite(trace))return null;
    return {runner:ctx.runner,floorNo:floorNo,floorName:ctx.floorName,
      objective:ctx.objective,trace:Math.max(0,Math.min(100,Math.round(trace)))};
  }
  function validText(text){
    if(typeof text!=='string')return null;
    text=text.trim();
    if(!text||text.length>140||/[\r\n]/.test(text))return null;
    if(/^["'“”‘’].*["'“”‘’]$/.test(text))return null;
    if(/[`*_#[\]<>]/.test(text))return null;
    if(/^\(/.test(text))return null;
    return text;
  }
  function show(event,text,ctx,urgent){
    if(window.JackPhone&&JackPhone.sendText)
      return JackPhone.sendText(event,text,ctx,!!urgent);
    return originalSend?originalSend(event,ctx,!!urgent):null;
  }
  function scripted(event,ctx,urgent){
    return originalSend?originalSend(event,ctx,!!urgent):null;
  }
  function send(event,ctx,urgent){
    ctx=ctx||{};
    if(ctx.floorNo!=null)currentFloor=Number(ctx.floorNo);
    var isUrgent=!!urgent||!!URGENT[event];
    if(isUrgent){
      urgentSeq++;generation++;
      return scripted(event,ctx,true);
    }
    if(!OPERATOR_ENDPOINT||!enabled()||!CALM[event]||typeof fetch!=='function')
      return scripted(event,ctx,false);

    var clean=cleanCtx(ctx);
    if(!clean)return scripted(event,ctx,false);

    var myGeneration=generation,myUrgent=urgentSeq,myFloor=currentFloor;
    var payload={event:event,runner:clean.runner,floorNo:clean.floorNo,
      floorName:clean.floorName,objective:clean.objective,trace:clean.trace};
    var controller=typeof AbortController!=='undefined'?new AbortController():null;
    var timer=controller?setTimeout(function(){controller.abort();},1200):null;
    var settled=false;
    function fallback(){
      if(settled)return null;settled=true;
      if(timer)clearTimeout(timer);
      if(myGeneration!==generation||myUrgent!==urgentSeq||myFloor!==currentFloor)
        return null; /* stale: the moment has passed */
      return scripted(event,ctx,false);
    }
    try{
      fetch(OPERATOR_ENDPOINT,{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(payload),
        signal:controller?controller.signal:undefined,
        cache:'no-store',
        credentials:'omit'
      }).then(function(res){
        if(!res||!res.ok)throw new Error('operator unavailable');
        return res.json();
      }).then(function(data){
        if(settled)return;settled=true;
        if(timer)clearTimeout(timer);
        if(myGeneration!==generation||myUrgent!==urgentSeq||myFloor!==currentFloor)
          return; /* stale reply dropped */
        var text=validText(data&&data.text);
        if(text)show(event,text,ctx,false);
        else scripted(event,ctx,false);
      }).catch(fallback);
    }catch(e){return fallback();}
    return null; /* gameplay never waits; message follows or falls back */
  }
  function reset(){
    generation++;urgentSeq++;currentFloor=null;
    if(originalReset)originalReset();
  }
  function install(){
    if(!window.JackPhone||JackPhone.__liveOperatorInstalled)return false;
    originalSend=JackPhone.send;
    originalReset=JackPhone.reset;
    JackPhone.send=send;
    JackPhone.reset=reset;
    JackPhone.__liveOperatorInstalled=true;
    return true;
  }
  install();
  return {install:install,send:send,reset:reset,
    endpoint:function(){return OPERATOR_ENDPOINT;},
    /* Test/deploy seam only; production value is the constant above. */
    _setEndpointForTest:function(url){OPERATOR_ENDPOINT=String(url||'');}};
})();
