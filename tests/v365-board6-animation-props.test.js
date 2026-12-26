const assert=require('assert');const B=require('../js/board6.js');let n=0;const ok=(c,m)=>{assert(c,m);n++;};
// animation: walk cycle advances through all 6 frames
let S=B.newState('runnerM');S.player.moving=true;let seen=new Set();
for(let i=0;i<60;i++){S.player.walk=i/60*Math.PI*2;seen.add(B.animState(S).index);}
ok(seen.size===6,'walk 6 frames '+[...seen]);
S=B.newState('runnerF');S.player.moving=true;seen=new Set();
for(let i=0;i<60;i++){S.player.walk=i/60*Math.PI*2;seen.add(B.animState(S).index);}
ok(seen.size===6,'female walk 6 frames');
// fight frames map attack progress, idle/block/use kinds
S=B.newState('runnerM');ok(B.animState(S).kind==='idle','idle');
S.player.blocking=true;ok(B.animState(S).kind==='block','block');
S.player.blocking=false;S.player.useT=.5;ok(B.animState(S).kind==='use','use');
S.player.useT=0;B.playerTap(S,{x:1,y:0});let fi=new Set();
for(let t=.3;t>.02;t-=.02){S.player.attackT=t;let a=B.animState(S);ok(a.kind==='fight','fight');fi.add(a.index);}
ok(fi.size>=5,'fight frames advance '+[...fi]);
B.playerKick(S,{x:1,y:0});ok(B.animState(S).kind==='fight','kick fight');
// constant scale every pose
[100,150,228].forEach(h=>{ok(B.poseScale(h,{ay:129})===h/228,'const scale');ok(B.poseScale(h,{ay:228})===h/228,'const scale2');});
// exact prop sprites cover every station + inside image
['leftDesk','locker','crate','rightDesk','wallTerm'].forEach(id=>{
 ok(B.PROP_SPRITES.some(p=>p.station===id),'prop sprite '+id);});
B.PROP_SPRITES.forEach(p=>{ok(p.x>=0&&p.y>=0&&p.x+p.w<=1.001&&p.y+p.h<=1.001,'in image '+p.id);
 ok(p.front>p.y&&p.front<=1,'front '+p.id);});
// screens on pictured glass (measured bounds), each inside its prop sprite
const bounds={left1:[.055,.265,.105,.39],left2:[.095,.228,.157,.347],left3:[.145,.195,.204,.31],
 right1:[.727,.166,.786,.27],right2:[.773,.186,.827,.297],right3:[.812,.216,.856,.321],
 wallTerm:[.863,.291,.904,.376]};
B.SCREENS.forEach(sc=>{const prop=B.PROP_SPRITES.find(p=>p.id===sc.prop);
 ok(!!prop,'screen prop '+sc.id);
 sc.pts.forEach(pt=>ok(pt[0]>=prop.x-0.001&&pt[0]<=prop.x+prop.w+0.001&&
   pt[1]>=prop.y-0.001&&pt[1]<=prop.y+prop.h+0.001,'screen in prop '+sc.id));
 const b=bounds[sc.id];if(b)sc.pts.forEach(pt=>ok(pt[0]>=b[0]&&pt[0]<=b[2]&&pt[1]>=b[1]&&pt[1]<=b[3],'glass bounds '+sc.id));});
// quad bars stay inside quad
let pts=B.SCREENS[0].pts.map(p=>({x:p[0],y:p[1]}));
for(let u=0;u<=1;u+=.1)for(let v=0;v<=1;v+=.1){let q=B.quadPoint(pts,u,v);
 ok(q.x>=.06&&q.x<=.1&&q.y>=.27&&q.y<=.385,'quad inside');}
// doors/UI geometry preserved, sequence intact
let lay=B.layout(915,412);ok(lay.contained&&lay.drawW<=915&&lay.drawH<=412,'contained');
S=B.newState('runnerM');['leftDesk','locker','crate','rightDesk','wallTerm'].forEach(id=>B.useStation(S,id));
ok(S.complete&&S.power===0,'sequence complete');
ok(B.DOORS.length===3,'3 doors');
console.log('v365-board6-animation-props',n+'/'+n);
