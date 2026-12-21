/* v274: no auto capabilities - unlocked != owned, must select at ship */
const assert=require('assert'),fs=require('fs'),path=require('path');
const C=require('../js/capabilities.js');
let n=0;const t=(name,fn)=>{fn();n++;console.log('ok',name);};
function store(init){const m=Object.assign({},init||{});
  return{getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v);},
    removeItem:k=>{delete m[k];},_m:m};}
const B1={1:true},B13={1:true,3:true},B134={1:true,3:true,4:true};

t('fresh: nothing owned, nothing selectable',()=>{
  const s=store(),st=C.status({},s);
  assert(!st.throwPlus&&!st.pointBlank&&!st.faster&&!st.flow&&!st.canChoose);});
t('Board1 done, no select: unlocked, not owned',()=>{
  const s=store(),st=C.status(B1,s);
  assert(st.canChoose&&st.unlocked.throwPlus&&!st.throwPlus&&!st.pointBlank);});
t('choose THROW+ only',()=>{
  const s=store();C.choose('throwPlus',B1,s);const st=C.status(B1,s);
  assert(st.throwPlus&&!st.pointBlank&&st.selected.throwPlus);});
t('choose POINT-BLANK only, no THROW+',()=>{
  const s=store();C.choose('pointBlank',B1,s);const st=C.status(B1,s);
  assert(!st.throwPlus&&st.pointBlank);});
t('Board3 done: other unlocked, NOT auto-granted',()=>{
  const s=store();C.choose('pointBlank',B1,s);
  const st=C.status(B13,s);
  assert(st.canClaimBoard3&&st.board3Ability==='throwPlus'&&!st.throwPlus);});
t('ship select later: TAKE other after Board3',()=>{
  const s=store();C.choose('pointBlank',B1,s);C.claimBoard3(B13,s);
  const st=C.status(B13,s);assert(st.throwPlus&&st.pointBlank);});
t('Board3 done before any choice: still must choose, none owned',()=>{
  const s=store(),st=C.status(B13,s);
  assert(!st.throwPlus&&!st.pointBlank&&st.canChoose&&!st.canClaimBoard3);});
t('FASTER/ARTS unlocked not owned until LEARN select',()=>{
  const s=store();let st=C.status(B134,s);
  assert(st.canClaimFaster&&st.canClaimFlow&&!st.faster&&!st.flow);
  C.claimFaster(B134,s);st=C.status(B134,s);
  assert(st.faster&&!st.flow);C.claimFlow(B134,s);
  assert(C.status(B134,s).flow);});
t('migration: Chair build done grants NOTHING (root cause)',()=>{
  const s=store({'xtrix-board2-v1':JSON.stringify({done:['build']})});
  const st=C.status(B1,s);
  assert(!st.throwPlus&&!st.pointBlank&&st.canChoose);});
t('migration: legacy point-blank key carries as selection',()=>{
  const s=store({'xtrix-board2-v1':JSON.stringify({done:['build']}),
    'xtrix-cap-pointblank':'1'});
  const st=C.status(B13,s);
  assert(st.pointBlank&&!st.throwPlus&&st.canClaimBoard3);});
t('unselected ownership stripped, selectable again',()=>{
  const s=store({[C.KEY]:JSON.stringify({v:1,throwPlus:true,
    pointBlank:true,claimed:{1:'pointBlank'}})});
  const st=C.status(B13,s);
  assert(st.pointBlank&&!st.throwPlus&&st.canClaimBoard3);
  assert(!JSON.parse(s._m[C.KEY]).throwPlus);});
t('owned with no selection record stripped',()=>{
  const s=store({[C.KEY]:JSON.stringify({v:1,throwPlus:true,claimed:{}})});
  assert(!C.status(B1,s).throwPlus);});
t('legit claimed selection kept',()=>{
  const s=store({[C.KEY]:JSON.stringify({v:1,throwPlus:true,
    claimed:{1:'throwPlus'}})});
  assert(C.status(B1,s).throwPlus);});
t('reset/wipe: fresh store owns nothing',()=>{
  const s=store();C.choose('throwPlus',B1,s);
  const s2=store();assert(!C.status(B1,s2).throwPlus);});
t('no auto-grant call sites / Freed bypass in code',()=>{
  const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
  assert(!read('js/board5.js').includes('claimFlow()'));
  assert(!/freedDev\(\)\|\|/.test(read('js/game.js').split('throwUpgraded')[1].slice(0,400)));
  assert(!read('js/board3.js').includes("isFreed&&XtrixFreed.isFreed())}"));
  const b2=read('js/board2.js');
  assert(b2.includes('NOT NOW — SELECT LATER AT THE SHIP'));
  assert(!b2.includes('LOAD XTRIX ARTS'));
  assert(read('js/modal.js').indexOf('XtrixCapabilities')<0);
  assert(read('js/freed.js').indexOf('throwPlus')<0);});
console.log(n+'/'+n+' v274 capability select');
