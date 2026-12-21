/* v274 Modal scroll + Board Look before/after visible (D.L.:
   "There is no scroll for modal - Before and after system
   cannot be seen"). Root was overflow:hidden with a fixed
   bottom band; loop panel clipped before/after + thumbs. */
const fs=require('fs'),assert=require('assert');
const m=fs.readFileSync('js/modal.js','utf8'),idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
let n=0;const ok=(c,x)=>{assert(c,x);n++;};
ok(idx.includes('VERSION v274')&&idx.includes('js/modal.js?v=274'),'markers v274');
ok(sw.includes('jack-in-v274'),'sw v274');
// Real touch scroll area below the fixed top bar
ok(m.includes(".m-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior:contain"),'scroll area CSS');
ok(m.includes("scroll.id='xtrixModalScroll'"),'scroll container built');
ok(m.includes('SCROLL'),'scroll hint shown');
['scroll.appendChild(entry)','scroll.appendChild(cards)','scroll.appendChild(bottom)'].forEach(x=>ok(m.includes(x),'in scroll: '+x));
ok(m.includes("scroll.appendChild(el('p','m-status',statusLine()))"),'status in scroll');
ok(!m.includes('root.appendChild(cards)')&&!m.includes('root.appendChild(bottom)'),'cards/bottom no longer clipped by root');
// Scroll position survives re-renders (chip taps, loop, submit)
ok(m.includes('state._scroll=prevScroll.scrollTop'),'scroll saved before re-render');
ok(m.includes('scroll.scrollTop=state._scroll||0'),'scroll restored after re-render');
// Board Look: selecting it scrolls before/after into view
ok(m.includes('if(o.id===2)state._showBA=true'),'Board Look select flags before/after');
ok(m.includes("scroll.querySelector('.m-ba')")&&m.includes('scrollIntoView'),'before/after scrolled into view');
// Before/after + thumbs sized to be seen, loop panel not clipping
ok(m.includes('.m-loop{overflow:visible}'),'loop panel no clip');
ok(m.includes('.m-ba img{height:clamp(88px,25dvh,200px)}'),'before/after image height');
ok(m.includes('.m-thumbs img{height:clamp(36px,9.5dvh,68px)}'),'thumb height');
ok(m.includes('.m-cards{flex:0 0 auto;height:clamp(148px,34dvh,310px)}'),'cards fixed height in scroll flow');
ok(m.includes('.m-bottom{flex:0 0 auto;min-height:clamp(96px,22dvh,170px)'),'bottom grows in scroll flow');
// Geometry: before/after block fits inside the scroll viewport
// on SE / Ultra / portrait, and total content exceeds it so
// scrolling is real (not clipped).
const clamp=(lo,v,hi)=>Math.max(lo,Math.min(v,hi));
[['iPhone SE',667,375],['S25 Ultra',915,412],['portrait',375,667]].forEach(([name,w,h])=>{
  const topH=w<h?clamp(96,.18*h,150)+70:clamp(96,.24*h,170);
  const viewH=h-topH-24;                       // scroll viewport
  const baH=20+clamp(88,.25*h,200)+6+clamp(36,.095*h,68)+16; // captions+imgs+thumbs
  const loopH=54+baH;                          // expert text + ba
  ok(baH<viewH,name+' before/after fits scroll viewport ('+Math.round(baH)+'<'+Math.round(viewH)+')');
  const content=18+30+clamp(148,.34*h,310)+Math.max(clamp(96,.22*h,170),loopH);
  ok(content>viewH,name+' content scrolls instead of clipping');
});
console.log(`v274 modal scroll ${n}/${n}`);
