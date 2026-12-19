/* v176: Board 3 roof drone detectors replace cameras (D.L. Dec 18) */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const sandbox={console,localStorage:{getItem:()=>'[]',setItem(){}},
  document:{readyState:'complete',addEventListener(){},getElementById:()=>null,
    createElement:()=>({style:{},classList:{add(){},remove(){}},appendChild(){},
      addEventListener(){},getContext:()=>({})}),body:{appendChild(){},style:{}}}};
sandbox.window=sandbox;sandbox.globalThis=sandbox;
vm.createContext(sandbox);
vm.runInContext(read('js/runner-engine.js')+'\n;\n'+read('js/board3.js'),sandbox);
const P=sandbox.XtrixBoard3._props;
/* roof: no cameras, three drones; other floors keep cameras */
const roof=P.b3Props(4);
ok(roof.cams.length===0,'roof has no cameras');
ok(roof.drones.length===3&&roof.drones.map(d=>d.x).join()==='1100,2150,3200','3 roof drones at old camera posts');
[1,2,3].forEach(id=>{const p=P.b3Props(id);
  ok(p.cams.length===3&&p.drones.length===0,'floor '+id+' keeps cameras, no drones');});
/* patrol: +-240 around post, direction flips with travel */
const d=roof.drones[0];
ok(Math.abs(P.droneX(d,0)-1100)<1e-9,'drone at post t0');
ok(Math.abs(P.droneX(d,Math.PI/0.9)-1340)<1e-6,'patrols +240');
ok(Math.abs(P.droneX(d,-Math.PI/0.9)-860)<1e-6,'patrols -240');
ok(P.droneDir(d,0)===1&&P.droneDir(d,Math.PI/0.45)===-1,'facing follows patrol');
ok(roof.drones.every((x,i)=>i===0||x.ph!==roof.drones[0].ph),'drones phase-offset');
/* detection: camera standard - 72px cone centre, hidden is safe */
ok(P.onDrone(roof.drones,1100,0,false)===true,'under drone detected');
ok(P.onDrone(roof.drones,1171,0,false)===true,'inside 72 detected');
ok(P.onDrone(roof.drones,1173,0,false)===false,'outside 72 clear');
ok(P.onDrone(roof.drones,1100,0,true)===false,'hidden in grate safe');
ok(P.onDrone([],1100,0,false)===false,'no drones no detection');
ok(P.onDrone(roof.drones,1340,Math.PI/0.9,false)===true,'cone moves with patrol');
/* sprite embedded true-alpha PNG in prop sprites */
const props=read('js/prop-sprites.js');
const m=props.match(/droneDetector:\{src:'data:image\/png;base64,([A-Za-z0-9+/=]+)'\}/);
ok(!!m,'droneDetector sprite embedded');
if(m){const buf=Buffer.from(m[1],'base64');
  ok(buf.slice(1,4).toString()==='PNG','sprite is PNG');
  ok(buf[25]===6,'sprite RGBA true alpha (color type 6)');
  ok(buf.readUInt32BE(16)===360&&buf.readUInt32BE(20)===139,'sprite 360x139');}
/* wiring: draw, cone, warning, HUD, CODE node, Operator line */
const b3=read('js/board3.js');
["propImg('droneDetector')","'DRONE'","⚠ DRONE","' DRONE'","node(dx2,52,'#ff3b30','DRONE',true)",
 "onCam:onCam||onDr","drone detectors patrol instead","drones:props.drones"]
 .forEach(t=>ok(b3.includes(t),'wired: '+t));
ok(b3.includes("g.scale(dir,1)"),'sprite flips with patrol direction');
const idx=read('index.html'),sw=read('sw.js');
ok(sw.includes('jack-in-v177')&&idx.includes('VERSION v177')&&idx.includes('board3.js?v=177'),'version v177');
console.log(`v176-roof-drones ${n-f}/${n}`);process.exit(f?1:0);
