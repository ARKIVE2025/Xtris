"use strict";
/* v316: alpha-hole repair. Magenta keying ate bright skin/armor
   highlights, leaving enclosed transparent/semi holes in Kling
   sheets + embedded character packs. Repair restored alpha on
   enclosed weak components with retained non-magenta RGB only;
   legit gaps, smoke and effects untouched. This test guards the
   cache busts so phones actually fetch the repaired art. */
const fs=require('fs'),assert=require('assert');
let n=0;function ok(c,m){assert(c,m);n++;console.log('ok',n,m);}
const ver=fs.readFileSync('js/version.js','utf8');
ok(ver.includes("XTRIX_VERSION='v316'"),'version v316');
const kling=fs.readFileSync('js/kling-frames.js','utf8');
ok(/var VER=316;/.test(kling),'kling sheet VER bumped to 316');
const html=fs.readFileSync('index.html','utf8');
['version','agent-sprites','capability-art','motion-sprites','npc-sprites',
 'runner-art','runner-sprites','kling-frames'].forEach(f=>{
  ok(html.includes('js/'+f+'.js?v=316'),f+' query v316');});
const main=fs.readFileSync('js/main.js','utf8');
ok(main.includes('js/fight-art.js?v=316'),'fight-art query v316');
ok(main.includes('js/wire-fu-art.js?v=316'),'wire-fu-art query v316');
const sheets=['agent-grab','enforcer1-hurt-broken','enforcer1-punch-kick',
 'enforcer2-hurt-broken','enforcer2-punch-kick','female-block-parry',
 'female-grab-throw','female-hurt-down-getup','female-landing-roll',
 'female-punch','female-takedown','illusion-reveal','male-grab-throw',
 'male-hurt-down-getup','male-hurt-reaction','male-landing-roll',
 'male-punch','male-takedown'];
sheets.forEach(s=>{
  const b64=fs.readFileSync('assets/kling-frames/'+s+'.webp.b64','utf8').trim();
  const buf=Buffer.from(b64,'base64');
  ok(buf.slice(0,4).toString()==='RIFF'&&buf.slice(8,12).toString()==='WEBP',
     s+' decodes as WebP ('+buf.length+' bytes)');});
['agent-sprites','capability-art','fight-art','motion-sprites','npc-sprites',
 'runner-art','runner-sprites','wire-fu-art'].forEach(f=>{
  const src=fs.readFileSync('js/'+f+'.js','utf8');
  const uris=src.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g)||[];
  ok(uris.length>0,f+' has '+uris.length+' webp images');});
console.log(n+'/'+n+' passed');
