/* Jack In — Board 1, Level 3: Server floor. The drive is here. */
"use strict";
var LEVEL3={
  id:3,name:'Meridian Office — Servers',short:'SERVERS',floorNo:5,
  world:2900,startX:220,escapeX:64,elevatorX:2830,exit:'elevator',
  objective:'search',item:'DRIVE',findText:'◎ FIND DRIVE',
  doneText:'▣ DRIVE ✓ → ELEVATOR ▶',operator:'That is the manifest. Do not get touched.',
  workers:7,transformTime:0.65,hostSpeed:78,sight:370,hackTraceCut:18,
  theme:{wall:'#050b0d',wall2:'#081417',floor:'#0c1618',accent:'#37e0ff',win:'racks',light:'rgba(140,230,255,.13)'},
  rooms:[[150,'COOLING'],[650,'RACKS A'],[1350,'RACKS B'],[2050,'VAULT'],[2550,'LIFT']],
  spots:[
    {x:360,label:'Server rack A1',kind:'server'},{x:680,label:'Server rack A2',kind:'server'},
    {x:1020,label:'Tool locker',kind:'locker'},{x:1380,label:'Server rack B1',kind:'server'},
    {x:1720,label:'Server rack B2',kind:'server'},{x:2100,label:'Data safe',kind:'safe'},
    {x:2480,label:'Cold storage',kind:'cabinet'}],
  hides:[{x:540},{x:1220},{x:1900},{x:2620}],
  terminals:[{x:860},{x:1600},{x:2300}],
  cameras:[{x:980,ph:1.1},{x:1960,ph:3.4}]
};
