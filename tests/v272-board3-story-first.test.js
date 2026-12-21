const fs=require('fs'),assert=require('assert');
const b3=fs.readFileSync('js/board3.js','utf8'),
 comic=fs.readFileSync('js/comic.js','utf8'),
 main=fs.readFileSync('js/main.js','utf8'),
 story=fs.readFileSync('js/story.js','utf8'),
 b5=fs.readFileSync('js/board5.js','utf8'),
 idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
let n=0;const t=(name,fn)=>{fn();n++;console.log('ok',name)};
const open=b3.slice(b3.indexOf('function open(){'),b3.indexOf('function close(){'));
// Board 3: story before hub/level select, every entry path goes through open()
t('story plays before showBox/hub',()=>{
  assert(open.indexOf('playAct3')<open.indexOf('showBox();hub();',open.indexOf('playAct3')));
  assert(!open.includes('act3Shown=true;hub();'));});
t('hub only in comic callback or repeat entry',()=>{
  assert(open.includes('act3Playing=false;showBox();hub();'));
  assert(open.includes('}else{showBox();hub();}'));});
t('once per session, no double pop while playing',()=>{
  assert(open.includes('!act3Shown'));assert(open.includes('act3Playing)return'));});
t('entry button jack-in seat then open (story)',()=>{
  assert(b3.includes('XtrixJackInTransition(function(){open();})'));});
t('skip/Esc/final tap finish comic to callback',()=>{
  assert(comic.includes("e.key==='Escape'"));assert(comic.includes('comicSkip'));
  assert(comic.includes('var cb=done;done=null;if(cb)cb();'));});
t('DEV floor jump bypasses story (test dive)',()=>{
  const dev=b3.slice(b3.indexOf('function devOpenFloor'));
  assert(!dev.slice(0,300).includes('playAct3'));});
// Audit other boards: same bug?
t('B1 comic before gameplay',()=>assert(main.indexOf('XtrixComic.play(')<main.indexOf('startGame();',main.indexOf('XtrixComic.play('))));
t('B1->B2 panel before jack-in/Chair',()=>assert(main.includes('XtrixStory.transition(1,2,go2)')));
t('B5 PG story is B4-completion, roof click gameplay',()=>{
  assert(b5.includes('story/demo/lesson are Board 4 completion')||main.includes('PG story/demo/lesson belong to Board 4 completion'));});
t('markers v272',()=>{assert(idx.includes('board3.js?v=272'));assert(idx.includes('VERSION v272'));assert(sw.includes('jack-in-v272'));});
console.log(n+'/'+n);
