const fs=require('fs');let p=0,f=0;const ok=(c,n)=>{c?p++:(f++,console.log('FAIL',n))};
const g=fs.readFileSync('js/game.js','utf8'),b=fs.readFileSync('js/board3.js','utf8'),
idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(g.includes("sp.kind==='desk'?54:sp.kind==='copier'?46:sp.kind==='server'?40"),'B1 desk/copier/server blockers');
ok(g.includes('terms.forEach(function(tm){blockers.push'),'B1 terminals blockers');
ok(g.includes('w.dir=side;w.target=w.x+side*280'),'B1 turn reverses dir+target');
ok(g.includes('w._stuckT>0.6'),'B1 stuck detector');
ok(b.includes('run.terms.forEach(function(tm){blockers.push'),'B3 terminals blockers');
ok(b.includes('blockers.push({x:run.doorX,hw:56})'),'B3 door blocker');
ok(b.includes('n.dir=side;n.target=n.x+side*280'),'B3 turn reverses');
ok(b.includes('n._stuckT>0.6'),'B3 stuck detector');
ok(idx.includes('v242')&&sw.includes('jack-in-v242'),'version v242');
// simulate: engine walks worker toward target beyond copier; blocker turn must free him
function sim(blockers,start,target){
  const w={x:start,dir:1,target,pauseT:0,_px:null,_stuckT:0};let minD=1e9,stuckFrames=0,lastX=start;
  for(let i=0;i<600;i++){const dt=1/60;
    // engine step toward target
    const d=w.target-w.x; if(Math.abs(d)>2)w.x+=Math.sign(d)*55*dt;
    for(const bl of blockers){if(Math.abs(w.x-bl.x)<bl.hw){const side=w.x<bl.x?-1:1;
      w.x=bl.x+side*bl.hw;w.dir=side;w.target=w.x+side*280;w.pauseT=0;w._stuckT=0;}}
    if(w._px!=null&&Math.abs(w.target-w.x)>30&&Math.abs(w.x-w._px)<0.4){
      w._stuckT+=dt; if(w._stuckT>0.6){w.dir*=-1;w.target=w.x+w.dir*280;w.x+=w.dir*6;w._stuckT=0;}
    }else w._stuckT=0;
    w._px=w.x; minD=Math.min(minD,Math.abs(w.x-blockers[0].x));
    if(Math.abs(w.x-lastX)<0.01&&Math.abs(w.target-w.x)>30)stuckFrames++; lastX=w.x;
    if(Math.abs(w.target-w.x)<=2)w.target=w.x+(w.dir>0?400:-400); // patrol repick
  }
  return {minD,stuckFrames,x:w.x};
}
let r=sim([{x:1000,hw:46}],800,1400); // into printer from left
ok(r.minD>=46,'copier: never inside footprint minD='+r.minD.toFixed(1));
ok(r.stuckFrames<40,'copier: not pinned stuckFrames='+r.stuckFrames);
r=sim([{x:1000,hw:54}],1200,600); // into desk from right
ok(r.minD>=54&&r.stuckFrames<40,'desk from right turns, minD='+r.minD.toFixed(1));
r=sim([{x:1000,hw:46}],1000,1400); // spawned inside printer
ok(r.minD>=45&&r.stuckFrames<40,'spawned inside pushed out+turns');
console.log(`v242 ${p}/${p+f}`);process.exit(f?1:0);
