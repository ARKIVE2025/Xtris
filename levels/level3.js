/* Jack In — Board 1, Level 3: Server floor. The drive is here. */
"use strict";
var LEVEL3={
  id:3,name:'Meridian Office — Servers',short:'SERVERS',floorNo:5,
  world:4350,startX:220,escapeX:64,elevatorX:4280,exit:'elevator',
  objective:'search',item:'DRIVE',findText:'◎ FIND DRIVE',
  doneText:'▣ DRIVE ✓ → ELEVATOR ▶',operator:'That is the manifest. Do not get touched.',
  workers:10,hackTraceCut:18,
  theme:{wall:'#050b0d',wall2:'#081417',floor:'#0c1618',accent:'#37e0ff',win:'racks',light:'rgba(140,230,255,.13)'},
  rooms:[[150,'COOLING'],[900,'RACKS A'],[1950,'RACKS B'],[2950,'VAULT'],[3800,'LIFT']],
  spots:[
    {x:650,label:'Server rack A1',kind:'server'},{x:1150,label:'Server rack A2',kind:'server'},
    {x:1650,label:'Tool locker',kind:'locker'},{x:2150,label:'Server rack B1',kind:'server'},
    {x:2650,label:'Server rack B2',kind:'server'},{x:3200,label:'Data safe',kind:'safe'},
    {x:3800,label:'Cold storage',kind:'cabinet'}],
  hides:[{x:750},{x:1450},{x:2200},{x:2950},{x:3650},{x:4100}],
  terminals:[{x:900},{x:1900},{x:2900},{x:3600}],
  cameras:[{x:1250,ph:1.1},{x:2350,ph:3.4},{x:3350,ph:5.2}]
};
