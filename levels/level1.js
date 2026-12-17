/* Jack In — Board 1 (Meridian Office), Level 1 data.
   The engine in js/game.js reads this shape for every floor. */
"use strict";
var LEVEL1={
  id:1,name:'Meridian Office — Office',short:'OFFICE',floorNo:14,
  world:4140,startX:220,escapeX:64,elevatorX:4070,exit:'elevator',
  objective:'search',item:'KEYCARD',findText:'◎ FIND KEYCARD',
  doneText:'▣ KEYCARD ✓ → ELEVATOR ▶',operator:'Keycard in hand. Elevator is yours.',
  workers:10,hackTraceCut:22,
  theme:{wall:'#0c1610',wall2:'#16281a',floor:'#1c261d',accent:'#46ff7a',win:'city',light:'rgba(210,255,220,.16)'},
  rooms:[[150,'RECEPTION'],[800,'CUBICLES'],[1650,'GLASS OFFICE'],[2450,'SERVER'],[3150,'BREAK'],[3800,'LIFT']],
  spots:[
    {x:600,label:'Reception desk drawer',kind:'desk'},{x:1000,label:'Copier',kind:'copier'},
    {x:1400,label:'Filing cabinet',kind:'cabinet'},{x:1800,label:'Cubicle desk',kind:'desk'},
    {x:2200,label:'Glass office safe',kind:'safe'},{x:2600,label:'Planter',kind:'plant'},
    {x:3000,label:'Server rack',kind:'server'},{x:3400,label:'Break-room locker',kind:'locker'},
    {x:3800,label:'Storage shelves',kind:'shelf'}],
  hides:[{x:500},{x:1200},{x:2000},{x:2800},{x:3600}],
  terminals:[{x:820},{x:1640},{x:2460},{x:3280}],
  cameras:[{x:1400,ph:0},{x:2300,ph:2.2},{x:3200,ph:4.0}]
};
