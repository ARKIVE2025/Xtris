const fs=require('fs'),assert=require('assert');
const U=require(__dirname+'/../js/update.js');
const idx=fs.readFileSync(__dirname+'/../index.html','utf8');
const sw=fs.readFileSync(__dirname+'/../sw.js','utf8');
const main=fs.readFileSync(__dirname+'/../js/main.js','utf8');
const ver=fs.readFileSync(__dirname+'/../js/version.js','utf8');
const lock=fs.readFileSync(__dirname+'/../docs/LOCK_LIST.md','utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
/* version + gate wiring */
ok(ver.includes("'v366'"),'version v366 only in version.js');
ok(idx.includes('<script src="js/version.js?v=366"></script>'),'version sync before gate');
ok(idx.includes('<script src="js/update.js?v=366"></script>'),'update gate sync');
ok(idx.indexOf('js/update.js')<idx.indexOf('id="companySplash"'),'gate loads before splash');
ok(idx.includes('XtrixUpdate.whenReady(window.__xtrixStartSplash)'),'splash waits for gate');
ok(sw.includes("'js/update.js'"),'update.js precached');
ok(sw.includes("searchParams.has('xtrix-live-check')"),'live check network-only in SW');
ok(main.includes('no auto-reload at all'),'v336 SW no-auto-reload preserved');
/* parse + compare */
ok(U.parseVersion("g.XTRIX_VERSION='v367';")==='v367','parse live version');
ok(U.parseVersion('garbage')===null,'parse garbage null');
ok(U.isNewer('v367','v366')&&!U.isNewer('v366','v366')&&!U.isNewer('v365','v366'),'compare');
/* decisions: old/new/offline/midplay/loop */
const D=o=>U.decide(Object.assign({current:'v366',guard:null,phase:'entry',safe:false,returnedToTitle:false},o));
ok(D({live:'v367'})==='apply','entry newer -> apply before intro');
ok(D({live:'v366'})==='proceed','same -> proceed');
ok(D({live:null})==='proceed','offline/timeout -> cached plays');
ok(D({live:'v367',guard:'v367'})==='banner','guard -> no reload loop');
ok(D({live:'v367',phase:'play',safe:false})==='banner','mid-play -> banner only');
ok(D({live:'v367',phase:'play',safe:true})==='banner','at title -> tap banner');
ok(D({live:'v367',phase:'play',safe:true,returnedToTitle:true})==='apply','return to title -> apply');
ok(D({live:'v367',phase:'play',safe:false,returnedToTitle:true})==='banner','unsafe never applies');
/* saves/auth untouched: only jack-in caches cleared */
const src=fs.readFileSync(__dirname+'/../js/update.js','utf8');
ok(src.includes("k.indexOf('jack-in-')===0"),'only game caches cleared');
ok(!/localStorage\.(clear|removeItem)/.test(src),'localStorage saves/auth untouched');
ok(src.includes("cache:'no-store'"),'live check bypasses cache');
ok(src.includes('2500'),'check timeout fallback');
ok(src.includes('UPDATE READY'),'update ready banner');
/* Lock #6 recorded */
ok(lock.includes('Lock #6')&&lock.includes('forced latest update'),'Lock #6 in lock list');
console.log('v366-forced-update '+n+'/'+n);
