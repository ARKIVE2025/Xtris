/* Jack In — Board 1 (Meridian Office), Level 1 data.
   The engine in js/game.js reads this shape for every floor. */
"use strict";
var LEVEL1={
  id:1,name:'Meridian Office — Office',short:'OFFICE',floorNo:14,
  world:2760,startX:220,escapeX:64,elevatorX:2690,exit:'elevator',
  objective:'search',item:'KEYCARD',findText:'◎ FIND KEYCARD',
  doneText:'▣ KEYCARD ✓ → ELEVATOR ▶',operator:'Keycard in hand. Elevator is yours.',
  workers:7,transformTime:1.0,hostSpeed:58,sight:320,hackTraceCut:22,
  theme:{wall:'#0c1610',wall2:'#16281a',floor:'#1c261d',accent:'#46ff7a',win:'city',light:'rgba(210,255,220,.16)'},
  rooms:[[150,'RECEPTION'],[592,'CUBICLES'],[1230,'GLASS OFFICE'],[1830,'SERVER'],[2230,'BREAK'],[2560,'LIFT']],
  spots:[
    {x:300,label:'Reception desk drawer',kind:'desk'},{x:560,label:'Copier',kind:'copier'},
    {x:830,label:'Filing cabinet',kind:'cabinet'},{x:1090,label:'Cubicle desk',kind:'desk'},
    {x:1360,label:'Glass office safe',kind:'safe'},{x:1620,label:'Planter',kind:'plant'},
    {x:1900,label:'Server rack',kind:'server'},{x:2180,label:'Break-room locker',kind:'locker'},
    {x:2470,label:'Storage shelves',kind:'shelf'}],
  hides:[{x:700},{x:1490},{x:2300}],
  terminals:[{x:450},{x:1225},{x:2080}],
  cameras:[{x:1000,ph:0},{x:2050,ph:2.2}]
};
