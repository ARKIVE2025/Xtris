/* Jack In — Board 1, Level 2: Security floor.
   D.L. Dec 25, 2026: hack ALL 4 terminals (was 3 of 4). */
"use strict";
var LEVEL2={
  id:2,name:'Meridian Office — Security',short:'SECURITY',floorNo:9,
  world:4350,startX:220,escapeX:64,elevatorX:4280,exit:'elevator',
  objective:'hack',requiredHacks:4,findText:'⚡ HACK 4 TERMINALS',
  doneText:'⚡ SECURITY DOWN ✓ → ELEVATOR ▶',operator:'Cameras are blind. Going down.',
  workers:10,hackTraceCut:12,
  theme:{wall:'#0a0f16',wall2:'#101826',floor:'#141a24',accent:'#ff5040',win:'slit',light:'rgba(160,200,255,.14)'},
  rooms:[[150,'CHECKPOINT'],[900,'MONITORS'],[1850,'SECURITY'],[2800,'CAMERAS'],[3750,'LIFT']],
  spots:[
    {x:560,label:'Checkpoint desk',kind:'desk'},{x:1280,label:'Monitor bank',kind:'server'},
    {x:1810,label:'Filing cabinet',kind:'cabinet'},{x:2680,label:'Safe',kind:'safe'},
    {x:3380,label:'Lockers',kind:'locker'},{x:4020,label:'Storage',kind:'shelf'}],
  hides:[{x:720},{x:1450},{x:2180},{x:2920},{x:3600},{x:4100}],
  terminals:[{x:900},{x:1680},{x:2460},{x:3700}],
  cameras:[{x:1050,ph:0},{x:1850,ph:2.2},{x:2750,ph:4.1},{x:3550,ph:1.2}]
};
