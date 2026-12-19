/* v182 D.L.: Board5 more space + NPCs scale with waves; jump
   parallax + steer/landing challenge; Xtrix Arts demo actually
   demonstrates; second lesson not forced another (visit clears). */
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..');let n=0,f=0;
const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
const read=p=>fs.readFileSync(path.join(R,p),'utf8');
const df=read('js/dev-fight.js'),b5=read('js/board5.js'),
  b2=read('js/board2.js'),css=read('css/board2.css');

/* sim: rooftop world + npcs */
const sb={console,Math};sb.window=sb;sb.globalThis=sb;
sb.XtrixDevTest={active:()=>true,canUse:()=>true};
vm.createContext(sb);vm.runInContext(df,sb);
const F=sb.XtrixDevFight;
ok(F.ROOF.worldW===2560,'roof world 2560');
ok(F.roofNpcs(1).length===2&&F.roofNpcs(3).length===6&&
  F.roofNpcs(5).length===10,'npcs scale 2/6/10 by wave');
const S=F.create({rooftop:true,flow:true});
ok(!!S,'rooftop creates');
ok(S.player.x===420,'player starts left, room to fight');
ok(S.npcs.length===2,'wave1 witnesses present');
ok(F.camera(S,900)>=0,'camera over wide roof');
S.player.x=2400;ok(F.camera(S,900)>1200,'camera follows to far roof');
/* npcs wander/flee in step */
const x0=S.npcs[0].x;S.player.x=S.npcs[0].x+40;
for(let i=0;i<60;i++)F.step(S,1/60,{});
ok(S.npcs[0].x!==x0,'npc moves/scatters');
ok(df.includes("ROOF.trappedX"),'trapped signal far right');
ok(df.includes('XtrixNpc.draw'),'npc sprites drawn');
ok(df.includes('0.45'),'roof bg parallax');

/* jump: parallax layers + steer + ring + ledge retry */
ok(b5.includes('parallax'),'jump parallax');
ok(b5.includes('STEER')&&b5.includes('ArrowLeft'),'steer input');
ok(b5.includes('LAND')&&b5.includes('ringX'),'landing ring');
ok(b5.includes('WIND'),'wind gusts');
ok(b5.includes('ledge'),'miss = ledge retry, no death');
ok(b5.includes('release in the green'),'release timing challenge');

/* demo demonstrates */
ok(b2.includes('cap-arts-enforcer'),'demo enforcer actor');
ok(b2.includes("flowSrc('enforcer'"),'enforcer flow poses');
ok(b2.includes("'parry'")&&b2.includes("'takedown'"),'runner parry/takedown poses');
ok(b2.includes('cap-arts-meter')&&b2.includes('STRUCTURE'),'structure meter');
ok(css.includes('capArtsStrike')&&css.includes('capArtsDown'),'demo animations');
ok(!b2.includes("sc.id.indexOf('arts-')===0?'chase'"),'no idle Agent in demo');

/* lesson loop */
ok(b2.includes("setVisit({choice:null,from:5})"),'visit clears after PG lesson');
ok(b2.includes('XtrixBoard5.rooftop()'),'still straight to rooftop');
console.log(`v182 ${n-f}/${n}`);process.exit(f?1:0);
