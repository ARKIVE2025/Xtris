/* v161 company splash + intro/selection copy. */
"use strict";
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
let pass=0;const fail=[];function T(n,c){c?pass++:fail.push(n)}
const idx=fs.readFileSync(path.join(R,'index.html'),'utf8');
const intro=fs.readFileSync(path.join(R,'js/intro.js'),'utf8');
const sw=fs.readFileSync(path.join(R,'sw.js'),'utf8');
const logo=path.join(R,'assets/company-logo.svg');
T('company logo asset exists + lean',fs.existsSync(logo)&&fs.statSync(logo).size<90000);
T('logo embeds WebP',fs.readFileSync(logo,'utf8').includes('data:image/webp;base64,'));
T('logo transparent cutout dims 400x566, no square bg',fs.readFileSync(logo,'utf8').includes('width="400" height="566"'));
const body=idx.split('<body>')[1];
T('splash is first in body',body.trimStart().startsWith('<div id="companySplash"'));
T('splash fades + tap skip + hard timeout',idx.includes('#companySplash.out')&&
  idx.includes("el.addEventListener('pointerdown'")&&idx.includes('setTimeout(finish,3400)'));
T('splash img error fail-safe',idx.includes("img.addEventListener('error',finish)"));
T('intro waits for splash',intro.includes('companySplash')&&intro.includes('__xtrixIntroWaited'));
const boot=idx.split('id="bootLoader"')[1].split('id="top"')[0];
T('intro page mentions no boards',!/BOARD|MERIDIAN|SWITCHBOARD|CHAIR/i.test(boot));
T('intro trace mentions no boards',!/BOARD|MERIDIAN/.test(intro));
T('intro tagline + version',boot.includes('HE KNOWS YOU ARE INSIDE')&&boot.includes('VERSION v161'));
T('selection current copy',idx.includes('BETA · STEALTH-ACTION')&&
  idx.includes('Board 1 — Meridian Office')&&
  idx.includes('BOARD 2 — THE CHAIR<small>Learn real skills · earn capabilities</small>')&&
  idx.includes('BOARD 3 — THE SWITCHBOARD<small>Patch the hotel lines · stay unseen</small>'));
T('selection feature chips',idx.includes('feature-chips')&&idx.includes('CODE VISION'));
T('no Board 4/FLOW promise on selection',!idx.split('class="title-screen"')[1].split('id="capladder"')[0].includes('BOARD 4'));
T('cache v161 + logo precached',sw.includes("var CACHE='jack-in-v161'")&&sw.includes('assets/company-logo.svg'));
console.log('v161-splash '+pass+'/'+(pass+fail.length)+(fail.length?' FAIL '+fail.join('; '):''));
process.exit(fail.length?1:0);
