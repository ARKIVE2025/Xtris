/* v430 — DUPLICATE-ID GUARD (D.L.: "Fix with next change").
   The v428 CREDITS bug class: js/credits.js built its overlay
   under id 'xtrixCredits', which index.html's footer had owned
   since v148 — the click worked, the page rendered into the
   footer, and nothing appeared. This guard fails the build if
   any element id is defined more than once across index.html,
   admin.html and every js/*.js overlay builder, so that class
   of bug can never reach a phone again.
   A "definition" is one occurrence of: id="X" / id='X' in HTML
   or a JS template string, .id='X' assignment, or
   setAttribute('id','X'). Dynamic prefixes (id="b7bMark-"+i)
   and non-token captures are ignored. */
const assert=require('assert');
const fs=require('fs');
const path=require('path');

/* Known-safe duplicates — each entry MUST say why the two
   definitions can never be live in the DOM at the same time. */
const ALLOWLIST={
  /* js/freed.js builds two signed-in panel variants (the
     account panel and the Freed panel); exactly one is rendered
     at a time, so the two SIGN OUT template strings never
     co-exist. Verified in the v428 follow-up audit. */
  freedSignOut:'two signed-in panel template branches in js/freed.js; only one renders at a time'
};

const RE=/(?:\.id\s*=|id\s*=|setAttribute\(\s*['"]id['"]\s*,)\s*['"]([^'"]+)['"]/g;
function scanSources(map){
  const defs={};
  for(const p of Object.keys(map)){
    let m;RE.lastIndex=0;
    while((m=RE.exec(map[p]))){
      const id=m[1];
      if(!/^[A-Za-z][A-Za-z0-9_:\-.]*$/.test(id)||id.endsWith('-'))continue;
      (defs[id]=defs[id]||[]).push(p);}}
  return defs;}
function duplicates(map){
  const defs=scanSources(map),out={};
  for(const id of Object.keys(defs))
    if(defs[id].length>1&&!ALLOWLIST[id])out[id]=defs[id];
  return out;}

/* --- self-check: the guard must catch a planted duplicate ---
   (in-memory fixtures only; nothing is planted in the tree) */
let planted=duplicates({
  'index.html':'<footer id="plantedDup">x</footer>',
  'js/fake.js':"var e=document.createElement('div');e.id='plantedDup';"});
assert(planted.plantedDup,'guard catches the v428 pattern (HTML id + JS overlay id)');
planted=duplicates({
  'a.html':'<div id="plantedDup2"></div><span id="plantedDup2"></span>'});
assert(planted.plantedDup2,'guard catches a same-file HTML duplicate');
planted=duplicates({
  'a.html':'<div id="cleanOne"></div>','js/fake.js':"e.id='cleanTwo';"});
assert(!planted.cleanOne&&!planted.cleanTwo,'guard passes clean fixtures');
planted=duplicates({
  'js/freed.js':'<button id="freedSignOut">A</button><button id="freedSignOut">B</button>'});
assert(!planted.freedSignOut,'allowlisted freedSignOut does not trip the guard');

/* --- the real tree must be clean --- */
const root=path.join(__dirname,'..');
const map={};
for(const f of ['index.html','admin.html'])
  map[f]=fs.readFileSync(path.join(root,f),'utf8');
for(const f of fs.readdirSync(path.join(root,'js')))
  if(f.endsWith('.js'))map['js/'+f]=fs.readFileSync(path.join(root,'js',f),'utf8');
const defs=scanSources(map);
const dups=duplicates(map);
assert(Object.keys(defs).length>200,'guard actually scanned the tree ('+Object.keys(defs).length+' ids)');
assert.strictEqual(Object.keys(dups).length,0,
  'duplicate element ids found: '+JSON.stringify(dups));
/* the v428 pair, pinned forever */
assert(!defs.xtrixCredits||defs.xtrixCredits.length===1,
  'xtrixCredits must be defined exactly once (the footer)');
assert(defs.xtrixCreditsPage&&defs.xtrixCreditsPage.length===1,
  'xtrixCreditsPage overlay id defined exactly once');
console.log('v430 duplicate-id guard PASS ('+Object.keys(defs).length+' ids, allowlist: '+Object.keys(ALLOWLIST).join(',')+')');
