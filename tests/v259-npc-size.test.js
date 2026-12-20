"use strict";
/* v259: NPC size audit whole game. Illusion NPCs were sprite-h
   (hotel guests 184) beside 114 Runner; now Board 1 height. */
const fs=require('fs'),path=require('path'),vm=require('vm');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const W=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(W,p),'utf8');
const ill=read('js/board2-illusion.js'),game=read('js/game.js'),
 b3=read('js/board3.js'),df=read('js/dev-fight.js'),
 idx=read('index.html'),sw=read('sw.js');

/* Load real NPC sprite table + draw, capture drawn heights */
const draws=[];
const ctx={save(){},restore(){},translate(){},scale(){},
 ellipse(){},beginPath(){},fill(){},
 drawImage(img,x,y,w,h){draws.push({y,h})}};
const sb={window:{},document:{createElement:()=>({getContext:()=>ctx})},
 Image:class{constructor(){this.complete=true;this.naturalWidth=320;
   this.naturalHeight=512}set src(v){this._s=v}get src(){return this._s}}};
sb.window=sb;vm.createContext(sb);
vm.runInContext(read('js/npc-sprites.js'),sb);
const N=sb.XtrixNpc,S=sb.XtrixNpcSprites;
ok(N.BOARD1_H===114&&N.BOARD3_H===184,'board human heights exported');
/* every Board1/illusion cast slot draws <=114, back lane 95% */
for(const floor of [1,2,3,4])for(let slot=0;slot<10;slot++){
  const key=N.castFor(floor,slot);draws.length=0;
  const painted=N.draw(ctx,key,slot%2?'walk':'idle',0,0,1,
    N.BOARD1_H*(slot%2?1:0.95),0.92,null,0);
  ok(painted&&draws.length===1,'cast paints '+floor+'/'+slot+' '+key);
  /* crown-to-sole = -y of draw (ay scaled), within 1px of target */
  ok(Math.abs(-draws[0].y-N.BOARD1_H*(slot%2?1:0.95))<1.5,
    'cast height '+key+' '+(-draws[0].y).toFixed(1));
}
/* hotel guest sprite h stays 184 for Board 3, unused on illusion */
ok(S.guest.h===184&&S.office01.h===114,'sprite home heights unchanged');
ok(ill.includes('XtrixNpc.BOARD1_H')&&
  !ill.includes('XtrixNpcSprites[key].h'),'illusion uses board height');
ok(game.includes('XtrixNpc.BOARD1_H||114'),'board1 uses board height');
/* Board 3: NPC 184 vs Runner 228*.82=187, Agent 244*.78=190 */
ok(b3.includes('h:184')&&b3.includes('var sc=.82')&&
  b3.includes('var asc=0.78'),'board3 scale anchors');
ok(Math.abs(184-228*.82)<4,'board3 npc matches runner');
/* Fight: one human height, enforcers .92, depth .95-1.03 */
ok(df.includes("(S.rooftop?168:234)*ds*")&&
  df.includes("?.92:1"),'fight human heights');
ok(df.includes('return .95+t*.08'),'fight depth compressed');
/* fallbacks: figure ~101px *1.13=114 front, 1.07 back */
ok(ill.includes('scale:w.lane===0?1.07:1.13'),'illusion fallback scale');
ok(b3.includes('g.scale(n.dir*1.44,1.44)'),'board3 fallback ~180');
/* version markers */
ok(idx.includes('VERSION v259')&&idx.includes('>v259<'),'index v259');
ok(sw.includes('jack-in-v259'),'sw v259');
for(const q of ['npc-sprites.js?v=259','board2-illusion.js?v=259'])
  ok(idx.includes(q),'query '+q);
ok(read('js/main.js').includes('dev-fight.js?v=259'),'main lazy v259');
ok(read('js/devtools.js').includes('dev-fight.js?v=259'),'devtools lazy v259');
console.log((n-f)+'/'+n);process.exit(f?1:0);
