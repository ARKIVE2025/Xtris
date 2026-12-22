const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');let pass=0,fail=0;
const t=(n,c)=>{c?pass++:(fail++,console.log('FAIL',n))};
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const idx=read('index.html'),sw=read('sw.js'),pad=read('js/gamepad.js'),
 b3=read('js/board3.js'),df=read('js/dev-fight.js'),set=read('js/settings-sfx.js'),
 game=read('js/game.js'),b2=read('js/board2.js'),ill=read('js/board2-illusion.js'),
 main=read('js/main.js');
/* controller options every board */
t('Board1 pause controller',/pauseMenu[\s\S]{0,600}data-padmap/.test(idx));
t('howto controller',idx.includes('CONTROLLER MAP'));
t('settings global controller',set.includes('data-padmap>🎮 CONTROLLER OPTIONS'));
t('Board3 pause controller',b3.includes('id="b3PauseResume"')&&b3.includes('data-padmap>🎮 CONTROLLER'));
t('fight pause menu controller',df.includes('df-pauseMenu')&&df.includes("padBtn.setAttribute('data-padmap','')"));
t('fight pause resume',df.includes("resumeBtn.addEventListener('click',function(){setPaused(false);})"));
t('fight pause toggles menu',df.includes("U.pauseMenu.classList.toggle('hidden',!U.paused)"));
t('ship pause controller',b2.includes("padB.setAttribute('data-padmap','')"));
t('illusion pause controller',ill.includes("pausePad.setAttribute('data-padmap','')"));
t('padmap above settings',pad.includes('z-index:10001'));
t('isOpen exported',pad.includes('XtrixGamepad.isOpen=mapOpen'));
for(const [n,s] of [['board1',game],['board3',b3],['fight',df],['illusion',ill]])
 t(n+' loop halts under map',s.includes('XtrixGamepad.isOpen'));
/* Board3 cameras: small ceiling mount, aligned cone/code vision */
const m=b3.match(/B3_CAM=\{top:(\d+),h:(\d+),maxW:(\d+),bottom:(\d+),lensY:(\d+),half:(\d+)\}/);
t('cam geom present',!!m);
if(m){const[,top,h,maxW,bottom,lens,half]=m.map(Number);
 t('cam small vs NPC 184',h<=32&&maxW<=38);
 t('cam ceiling mount',top<=6&&bottom===top+h);
 t('lens at sprite bottom',lens===bottom-4);
 t('cone half = detection 72',half===72);}
t('no old 52px cam',!b3.includes("drawProp(g,'cameraCeiling',cx,98,52,64)"));
t('cone apex at lens',b3.includes('g.moveTo(cx,B3_CAM.lensY)'));
t('cone floor detection width',b3.includes('ctr-B3_CAM.half,H-90')&&b3.includes('ctr+B3_CAM.half,H-90'));
t('code vision node aligned',b3.includes("node(c2.x,B3_CAM.lensY,'#ff3b30','CAM')"));
t('ceiling bracket plate',b3.includes('g.fillRect(cx-9,0,18,5)'));
t('hot cone brightens',b3.includes('hotC?'));
t('drone shrunk',/B3_DRONE=\{cy:80,w:96\}/.test(b3));
t('drone code node aligned',b3.includes("node(dx2,B3_DRONE.cy,'#ff3b30','DRONE',true)"));
/* markers */
t('intro v292',idx.includes('VERSION v292'));
t('title v292',idx.includes('id="titleVersion">v292'));
t('sw v292',sw.includes('jack-in-v292'));
for(const f of ['gamepad','board3','settings-sfx','game','board2','board2-illusion','main'])
 t(f+' query v292',idx.includes('js/'+f+'.js?v=292'));
t('dev-fight lazy v292',main.includes('js/dev-fight.js?v=292'));
console.log(`v292-controller-cameras ${pass}/${pass+fail}`);
process.exit(fail?1:0);
