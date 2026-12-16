/* XTRIX — character PLACEHOLDERS.
   No names or backstories are canon yet. Callsigns below are working
   labels only; when the Character Bible picks are approved, fill in
   name / history / arc here and the game picks them up. Do not treat
   anything in this file as locked story. */
"use strict";
window.XtrixCharacters=(function(){
  var CAST={
    runnerM:{id:'runnerM',role:'Runner (male player)',callsign:'RUNNER-01',placeholder:true,
      name:null,history:null,personality:null,relationships:null,arc:null,
      look:{coat:'#181d1a',pants:'#10130f',skin:'#e0ac82',hair:'#0d0d0d',accent:'#46ff7a',longHair:false}},
    runnerF:{id:'runnerF',role:'Runner (female player)',callsign:'RUNNER-02',placeholder:true,
      name:null,history:null,personality:null,relationships:null,arc:null,
      look:{coat:'#14262b',pants:'#0d1417',skin:'#c98e64',hair:'#090909',accent:'#37e0ff',longHair:true}},
    operator:{id:'operator',role:'Operator',callsign:'OPERATOR',placeholder:true,
      name:null,history:null,personality:null,relationships:null,arc:null},
    captain:{id:'captain',role:'Captain',callsign:'CAPTAIN',placeholder:true,
      name:null,history:null,personality:null,relationships:null,arc:null},
    mechanic:{id:'mechanic',role:'Mechanic / Medic',callsign:'MECHANIC',placeholder:true,
      name:null,history:null,personality:null,relationships:null,arc:null},
    agent:{id:'agent',role:'Agent',callsign:'AGENT',placeholder:true,
      name:null,history:null,personality:null,relationships:null,arc:null},
    ship:{id:'ship',role:'Hovercraft',callsign:'THE SHIP',placeholder:true,
      name:null,history:null,meaning:null,arc:null}
  };
  function runnerId(){
    var t=window.XtrixDevTest&&XtrixDevTest.runnerId&&XtrixDevTest.runnerId();
    if(t==='runnerF'||t==='runnerM')return t; /* admin test session only */
    var v=window.JackSave&&JackSave.getSetting('runner');
    return (v==='runnerF'||v==='runnerM')?v:'runnerM';
  }
  function runner(){return CAST[runnerId()];}
  function setRunner(id){
    if(id!=='runnerM'&&id!=='runnerF')return runner();
    if(window.JackSave)JackSave.setSetting('runner',id);
    render();return CAST[id];
  }
  function render(){
    var box=document.getElementById('runnerSelect');
    if(!box)return;
    box.innerHTML='';
    ['runnerM','runnerF'].forEach(function(id){
      var c=CAST[id],b=document.createElement('button');
      b.type='button';b.className='lvl-card runner-card'+(id===runnerId()?' sel':'');
      b.setAttribute('aria-label','Play as '+c.role+', placeholder callsign '+c.callsign);
      b.setAttribute('aria-pressed',id===runnerId()?'true':'false');
      var art=window.XtrixRunnerArt&&XtrixRunnerArt[id];
      b.innerHTML=(art?'<img class="runner-portrait" src="'+art+'" alt="" />':'')+
        '<span class="runner-label"><b>'+(id==='runnerM'?'♂':'♀')+' '+c.callsign+'</b><small>'+
        (id==='runnerM'?'MALE RUNNER':'FEMALE RUNNER')+' · PLACEHOLDER</small></span>';
      var img=b.querySelector('img');
      if(img)img.addEventListener('error',function(){img.remove();b.classList.add('no-art');});
      b.addEventListener('click',function(){setRunner(id);});
      box.appendChild(b);
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);
  else render();
  return {cast:CAST,runner:runner,runnerId:runnerId,setRunner:setRunner,refresh:render};
})();
