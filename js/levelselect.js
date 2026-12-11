/* Jack In — level select plug-in (ship front end).
   Registry pattern: each levels/levelN.js defines LEVELN; register it here.
   Slots beyond the registry show LOCKED, or SOON once unlocked by a win. */
"use strict";
window.JackLevels=(function(){
  var REGISTRY={};
  if(typeof LEVEL1!=='undefined')REGISTRY[LEVEL1.id]=LEVEL1;
  var SLOTS=4;
  var NAMES={1:'OFFICE',2:'—',3:'—',4:'—'};
  var current=1;
  function available(id){return !!REGISTRY[id];}
  function playable(id){return available(id)&&window.JackSave.isUnlocked(id);}
  function applyCurrent(){
    var L=REGISTRY[current];
    if(!L)return;
    WORLD=L.world;PHONE_X=L.phoneX;
    SPOT_DEFS=L.spots;HIDE_DEFS=L.hides;TERM_DEFS=L.terminals;CAM_DEFS=L.cameras;
    var tag=document.getElementById('hudLevel');
    if(tag)tag.textContent='L'+current;
  }
  function render(){
    var box=document.getElementById('levelSelect');
    if(!box)return;
    box.innerHTML='';
    for(var id=1;id<=SLOTS;id++){
      (function(id){
        var b=document.createElement('button');
        b.type='button';b.className='lvl-card';
        var unlocked=window.JackSave.isUnlocked(id);
        var best=window.JackSave.best(id);
        var state=playable(id)?'open':(unlocked?'soon':'locked');
        b.classList.add(state);
        if(id===current&&state==='open')b.classList.add('sel');
        b.disabled=state!=='open';
        b.setAttribute('aria-label','Level '+id+' '+(state==='open'?NAMES[id]:state));
        var sub=state==='locked'?'LOCKED':(state==='soon'?'SOON':(best?'★ '+window.JackSave.fmtTime(best.time):NAMES[id]));
        b.innerHTML='<b>L'+id+'</b><small>'+sub+'</small>';
        b.addEventListener('click',function(){
          if(!playable(id))return;
          current=id;render();
          if(typeof openJackIn==='function')openJackIn();
        });
        box.appendChild(b);
      })(id);
    }
  }
  return {current:function(){return current;},applyCurrent:applyCurrent,
    refresh:render,playable:playable,available:available};
})();
document.addEventListener('DOMContentLoaded',function(){window.JackLevels.refresh();});
if(document.readyState!=='loading')window.JackLevels.refresh();
