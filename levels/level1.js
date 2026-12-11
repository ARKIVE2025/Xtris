/* Jack In — Level 1 data. Future levels plug in the same way:
   copy this file to levels/levelN.js, change the data, load it before js/game.js. */
"use strict";
var LEVEL1={
  id:1,
  name:'Meridian Office — Floor 14',
  world:2760,
  phoneX:64,
  spots:[
    {x:300,label:'Reception desk drawer',kind:'desk'},
    {x:560,label:'Copier',kind:'copier'},
    {x:830,label:'Filing cabinet',kind:'cabinet'},
    {x:1090,label:'Cubicle desk',kind:'desk'},
    {x:1360,label:'Glass office safe',kind:'safe'},
    {x:1620,label:'Planter',kind:'plant'},
    {x:1900,label:'Server rack',kind:'server'},
    {x:2180,label:'Break-room locker',kind:'locker'},
    {x:2470,label:'Storage shelves',kind:'shelf'}
  ],
  hides:[{x:700},{x:1490},{x:2300}],
  terminals:[{x:450},{x:1450},{x:2080}],
  cameras:[{x:1000,ph:0},{x:2050,ph:2.2}]
};
