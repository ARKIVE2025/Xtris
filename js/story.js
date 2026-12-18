/* XTRIX story carry-through: the goal is freeing as many people as
   we can. Freed count persists across boards; board-to-board
   transitions show generated story panels with the count. */
"use strict";
(function(root){
  var doc=root.document;
  var KEY='xtrix-story';
  function load(){
    try{return JSON.parse(localStorage.getItem(KEY)||'{}');}catch(e){return {};}
  }
  function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}
  function freedCount(){return load().freed||0;}
  function freePeople(n,board){
    if(root.XtrixDevTest&&root.XtrixDevTest.active())return freedCount();
    var s=load();s.freed=(s.freed||0)+n;
    s.boards=s.boards||{};s.boards[board]=(s.boards[board]||0)+n;
    save(s);return s.freed;
  }
  var PANELS={
    '1-2':{art:'t12',title:'ACT 1 COMPLETE — YOU MADE IT OUT',
      lines:['The phone rings. The code lets go.',
             'On the ship, the Chair is waiting. Learn it. Then we go back in —',
             'because freeing yourself was only the first one.']},
    '2-3':{art:'t23',title:'ACT 2 COMPLETE — BACK INSIDE',
      lines:['You know the Chair now. You know the code.',
             'The hotel lines are down, and people inside are cut off.',
             'Patch them through. Every line you fix frees someone.']}
  };
  function transition(from,to,done){
    var p=PANELS[from+'-'+to];
    if(!p){if(done)done();return;}
    var art=root.XTRIX_STORY_ART&&root.XTRIX_STORY_ART[p.art];
    var box=doc.createElement('div');
    box.className='xtrix-story';
    box.setAttribute('role','dialog');
    box.innerHTML=
      (art?'<img class="xtrix-story-img" alt="" src="'+art+'" />':'')+
      '<div class="xtrix-story-body"><p class="xtrix-story-k">'+p.title+'</p>'+
      p.lines.map(function(l){return '<p>'+l+'</p>';}).join('')+
      '<p class="xtrix-story-count">PEOPLE FREED: '+freedCount()+'</p>'+
      '<button type="button" class="xtrix-story-btn">CONTINUE ▸</button></div>';
    doc.body.appendChild(box);if(root.XtrixOpVoice)root.XtrixOpVoice.speak('story'+from+to,{urgent:true});
    /* One shot (D.L., Dec 15 2026: two Operator popups). CONTINUE
       is inside the box, so a tap on it bubbles to the tap-anywhere
       listener too - without this guard both fired and Board 2
       opened twice, with two illusion loops and two cards. */
    var gone=false;
    var go=function(){if(gone)return;gone=true;if(root.XtrixOpVoice)root.XtrixOpVoice.stop();box.remove();if(done)done();};
    box.querySelector('.xtrix-story-btn').addEventListener('click',go);
    box.addEventListener('click',go); /* tap anywhere continues */
  }
  root.XtrixStory={freedCount:freedCount,freePeople:freePeople,
    transition:transition};
})(typeof window!=='undefined'?window:globalThis);
