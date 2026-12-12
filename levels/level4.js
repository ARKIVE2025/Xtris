/* Jack In — Board 1, Level 4: Lobby. Run for the ringing phone. */
"use strict";
var LEVEL4={
  id:4,name:'Meridian Office — Lobby',short:'LOBBY',floorNo:1,
  world:2600,startX:220,escapeX:64,finalPhoneX:2520,exit:'phone',
  objective:'escape',findText:'☎ RUN — PHONE ▶▶',doneText:'☎ PHONE ▶▶',
  operator:'Phone is ringing. Run.',
  workers:7,transformTime:0.8,hostSpeed:72,sight:350,hackTraceCut:18,
  theme:{wall:'#141a12',wall2:'#1e2618',floor:'#232a1e',accent:'#ffb340',win:'atrium',light:'rgba(255,230,180,.20)'},
  rooms:[[150,'LIFT'],[600,'LOBBY'],[1300,'ATRIUM'],[1950,'DESK'],[2350,'PHONE']],
  spots:[
    {x:420,label:'Planter',kind:'plant'},{x:900,label:'Lobby desk',kind:'desk'},
    {x:1450,label:'Planter',kind:'plant'},{x:2000,label:'Reception desk',kind:'desk'}],
  hides:[{x:700},{x:1600},{x:2200}],
  terminals:[{x:1150},{x:2050}],
  cameras:[{x:850,ph:0.6},{x:1800,ph:2.8}]
};
