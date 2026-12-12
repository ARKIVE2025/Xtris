/* Jack In — Board 1, Level 2: Security floor. */
"use strict";
var LEVEL2={
  id:2,name:'Meridian Office — Security',short:'SECURITY',floorNo:9,
  world:2900,startX:220,escapeX:64,elevatorX:2830,exit:'elevator',
  objective:'hack',requiredHacks:3,findText:'⚡ HACK 3 TERMINALS',
  doneText:'⚡ SECURITY DOWN ✓ → ELEVATOR ▶',operator:'Cameras are blind. Going down.',
  workers:7,transformTime:0.9,hostSpeed:64,sight:340,hackTraceCut:12,
  theme:{wall:'#0a0f16',wall2:'#101826',floor:'#141a24',accent:'#ff5040',win:'slit',light:'rgba(160,200,255,.14)'},
  rooms:[[150,'CHECKPOINT'],[650,'MONITORS'],[1300,'SECURITY'],[1950,'CAMERAS'],[2500,'LIFT']],
  spots:[
    {x:340,label:'Checkpoint desk',kind:'desk'},{x:820,label:'Monitor bank',kind:'server'},
    {x:1180,label:'Filing cabinet',kind:'cabinet'},{x:1700,label:'Safe',kind:'safe'},
    {x:2200,label:'Lockers',kind:'locker'},{x:2580,label:'Storage',kind:'shelf'}],
  hides:[{x:620},{x:1420},{x:2050},{x:2620}],
  terminals:[{x:500},{x:1150},{x:1800},{x:2450}],
  cameras:[{x:760,ph:0},{x:1480,ph:2.2},{x:2180,ph:4.1}]
};
