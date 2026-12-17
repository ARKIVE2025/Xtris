/* Jack In — Board 1, Level 4: Lobby. Run for the ringing phone. */
"use strict";
var LEVEL4={
  id:4,name:'Meridian Office — Lobby',short:'LOBBY',floorNo:1,
  world:3900,startX:220,escapeX:64,finalPhoneX:3820,exit:'phone',
  objective:'escape',findText:'☎ RUN — PHONE ▶▶',doneText:'☎ PHONE ▶▶',
  operator:'Phone is ringing. Run.',
  workers:10,hackTraceCut:18,
  theme:{wall:'#141a12',wall2:'#1e2618',floor:'#232a1e',accent:'#ffb340',win:'atrium',light:'rgba(255,230,180,.20)'},
  rooms:[[150,'LIFT'],[800,'LOBBY'],[1800,'ATRIUM'],[2750,'DESK'],[3500,'PHONE']],
  spots:[
    {x:650,label:'Planter',kind:'plant'},{x:1450,label:'Lobby desk',kind:'desk'},
    {x:2180,label:'Planter',kind:'plant'},{x:3200,label:'Reception desk',kind:'desk'}],
  hides:[{x:800},{x:1550},{x:2400},{x:3150},{x:3650}],
  terminals:[{x:1050},{x:2000},{x:3000}],
  cameras:[{x:1200,ph:0.6},{x:2150,ph:2.8},{x:3100,ph:4.6}]
};
