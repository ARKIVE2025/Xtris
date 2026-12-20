const fs=require('fs'),path=require('path'),vm=require('vm');let n=0,f=0;
function ok(c,m){n++;if(!c){f++;console.log('FAIL',m);}}
const W=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(W,p),'utf8');
const hud=read('js/operator-hud.js'),phone=read('js/phone.js'),b3=read('js/board3.js'),
 ill=read('js/board2-illusion.js'),comic=read('js/comic.js'),story=read('js/story.js'),
 df=read('js/dev-fight.js'),game=read('js/game.js'),b2=read('js/board2.js'),
 idx=read('index.html'),sw=read('sw.js'),css=read('css/main.css'),live=read('js/operator-live.js');

/* Luna portrait builder */
const sandbox={window:{}};vm.runInNewContext(hud,sandbox);
const OH=sandbox.window.OperatorHud;
ok(OH&&typeof OH.html==='function','OperatorHud builder');
const html=OH.html('b3-phoneFrom','b3-phoneBody');
ok(html.includes('op-portrait')&&html.includes('data:image/jpeg;base64,'),'Luna portrait data URI');
ok(html.includes('alt="Luna, the Operator"'),'portrait alt Luna');
ok((html.match(/<i><\/i>/g)||[]).length===14,'waveform 14 bars');
ok(html.includes('OPERATOR')&&html.includes('b3-phoneBody'),'OPERATOR caps + body slot');
ok(hud.includes('headset')&&hud.includes('burgundy'),'attire/identity documented');

/* HUD wired on every board surface */
ok(idx.includes('id="phoneHud" class="op-hud hidden"'),'Board1 HUD shell');
ok(idx.includes('operator-hud.js?v=256'),'hud script loaded');
ok(phone.includes("OperatorHud.html('','', 'phoneFrom','phoneBody')"),'Board1 HUD fills');
ok(b3.includes("OperatorHud.html('b3-phoneFrom','b3-phoneBody')"),'Board3 HUD');
ok(ill.includes("OperatorHud.html('b2i-phoneFrom','b2i-phoneBody')"),'illusion HUD');
ok(df.includes("OperatorHud.html('df-opFrom','df-opBody')"),'Board4/5 HUD');
ok(df.includes('U.showOp')&&df.includes("Roof's clear"),'Board5 text beats');
ok(df.includes("He's in. You can't beat him"),'Board4 text beat');
ok(css.includes('clip-path:polygon')&&css.includes('.op-portrait'),'angular neon CSS');
ok(css.includes('@keyframes opwave')&&css.includes('.op-pulse .op-wave'),'waveform pulse once');
ok(css.includes('left:112px'),'top-left beside CODE');

/* Voice scope: boards silent, elevator + ship kept */
for(const [name,src] of [['phone',phone],['board3',b3],['illusion',ill],['comic',comic],['story',story],['dev-fight',df]])
  ok(!/XtrixOpVoice\.(speak|speakText)\(/.test(src),name+' no voice firing');
ok(game.includes("XtrixOpVoice.speak(kind==='caught'?'gotYou':'elev'"),'elevator voice kept');
ok(b2.includes('XtrixOpVoice.speak')&&b2.includes('speakText'),'ship voice kept');
ok(!live.includes('XtrixOpVoice.enabled()'),'live text not voice-gated');

/* Version markers together */
ok(idx.includes('VERSION v256')&&idx.includes('>v256<'),'index v256');
ok(sw.includes("jack-in-v256")&&sw.includes('js/operator-hud.js'),'sw v256 + hud precache');
for(const q of ['main.css?v=256','phone.js?v=256','board3.js?v=256','board2-illusion.js?v=256','comic.js?v=256','story.js?v=256','operator-live.js?v=256','settings-sfx.js?v=256'])
  ok(idx.includes(q),'query '+q);
ok(read('js/main.js').includes('dev-fight.js?v=256'),'main lazy dev-fight v256');
ok(read('js/devtools.js').includes('dev-fight.js?v=256'),'devtools lazy dev-fight v256');
console.log((n-f)+'/'+n);process.exit(f?1:0);
