const fs=require('fs'),path=require('path');let n=0,f=0;
function ok(c,m){n++;if(!c){f++;console.log('FAIL',m);}}
const W=path.join(__dirname,'..');
const op=fs.readFileSync(path.join(W,'js/op-voice.js'),'utf8');
const phone=fs.readFileSync(path.join(W,'js/phone.js'),'utf8');
const b3=fs.readFileSync(path.join(W,'js/board3.js'),'utf8');
const df=fs.readFileSync(path.join(W,'js/dev-fight.js'),'utf8');
const idx=fs.readFileSync(path.join(W,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(W,'sw.js'),'utf8');
const gkeys=[...op.matchAll(/"(g[A-Z][A-Za-z0-9]+)"/g)].map(m=>m[1]);
const uniq=[...new Set(gkeys)];
ok(uniq.length>=46,'46 g keys '+uniq.length);
for(const k of uniq.slice(0,46)){
  const p=path.join(W,'assets/voice',k+'.mp3.b64');
  ok(fs.existsSync(p),'clip '+k);
  if(fs.existsSync(p)){const b=Buffer.from(fs.readFileSync(p,'utf8'),'base64');
    ok(b.length>10000&&b[0]===0x49&&b[1]===0x44,'mp3 '+k+' '+b.length);}
}
ok(op.includes('Try Code vision')&&op.includes('gCodeVision'),'Code exact text');
ok(!phone.includes('CODE vision is yours'),'no CODE spelling line');
ok(phone.includes("Code's already moving ahead of you"),'diveStart conversational');
ok(phone.includes('Scramble him. Mess up his lock'),'scramble line');
ok(b3.includes('gB3Start')&&b3.includes('gB3Drones')&&b3.includes('gB3Phone'),'board3 g triggers');
ok(df.includes('gB4Timer')&&df.includes('gB5Wave')&&df.includes('gB5Freed'),'board4/5 g triggers');
ok(idx.includes('VERSION v254')&&idx.includes('>v254<'),'index v254');
ok(sw.includes("jack-in-v254"),'sw v254');
ok(idx.includes('op-voice.js?v=254')&&idx.includes('phone.js?v=254'),'script queries');
console.log((n-f)+'/'+n);process.exit(f?1:0);
