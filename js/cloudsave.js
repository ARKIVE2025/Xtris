/* XTRIX cross-device cloud save (v421, D.L. Dec 27 2026:
   "ensure when a person is jacked in, they can play from cross
   device").

   The core save (unlocks, bests, board scores + completions,
   progress, gamertag, runner + whitelisted settings) already
   syncs through XtrixFreed.syncSave. Everything below used to
   live ONLY on one device — this module carries it in one
   account cloud save (xtrixFreed actions getCloudSave /
   syncCloudSave, doc field xtrixUsers/{uid}.cloudSave):

     capabilities   xtrix-capabilities-v1 (owned/selected/claims)
     buttons        xtrix-buttonMap + xtrix-fightButtonMap +
                    xtrixPadSettings (touch diamonds + pad)
     chair          xtrix-board2-v1 done[] lesson list (the
                    player's call-sign `signal` is marked
                    localOnly in board2.js and stays local)
     board3         xtrix-board3-lines (switchboard matched lines)
     story          xtrix-story freed count (PEOPLE FREED)
     board7         xtrix-board7-test-v1 FULL playable state (the
                    older syncBoard7 carries lifetime counters for
                    Admin/anti-cheat only; it never restored play)
     settings       operatorVoice, music mute, Board 7 sound —
                    keys the syncSave sanitizer does not whitelist
     marks          once-only seen markers (capability demo,
                    Xtrix Arts demo, Act 3 comic, illusion seen)

   The Modal developer session (xtrix-modal-session-v1) stays
   device-local on purpose: it is an unsubmitted draft (brief +
   picked fragments); submitted packages are already server-side.

   MERGE RULES (mirror: backend/functions/lib.js mergeCloudSave —
   the two implementations must agree; tests pin both):
   - Wipe tombstone: a side whose wipedAt is newer than the other
     side's last change wins outright (v235 rule, extended).
   - Capabilities: per board slot, the FIRST claim wins (claimedAt
     stamps in js/capabilities.js); a tie or missing stamps goes
     to the account's existing choice. NEVER a union of the
     either/or pool — two devices choosing differently can never
     grant both from one board. A Board 3 claim that depended on
     a losing Board 1 choice is dropped; Board 3 completion syncs
     through the core save, so the player can re-claim in the
     Chair. FASTER RUN / XTRIX ARTS: union (learned is learned).
   - Buttons + settings + Board 7: most recent wins, whole block
     (a button permutation cannot be unioned; Board 7 is one
     evolving state — its own lastSeen orders it). Ties go to
     the account copy, so devices converge instead of flip-flop.
   - Chair lessons, Board 3 lines, seen markers: union.
   - Story PEOPLE FREED: the max (the count only ever grows).
   Nothing here ever runs for a guest: guests stay local-only,
   exactly as before. Admin DEV test mode never pushes. */
"use strict";
window.XtrixCloudSave=(function(){
  var CAP_KEY='xtrix-capabilities-v1',CAP_LEGACY='xtrix-cap-pointblank';
  var SIDE_KEY='xtrix-buttonMap',FIGHT_KEY='xtrix-fightButtonMap',PAD_KEY='xtrixPadSettings';
  var CHAIR_KEY='xtrix-board2-v1',B3_KEY='xtrix-board3-lines',STORY_KEY='xtrix-story';
  var B7_KEY='xtrix-board7-test-v1',MUTE_KEY='jackin-music-muted',B7SOUND_KEY='xtrix-board7-sound';
  var META_KEY='xtrix-cloudsave-meta-v1';
  var POOL=['throwPlus','pointBlank'];
  var SIDE_ACTIONS=['search','hide','throw','run'],FIGHT_ACTIONS=['kick','punch','grab','context'];
  var POSITIONS=['top','left','right','bottom'];
  var SIDE_DEF={top:'hide',left:'run',right:'throw',bottom:'search'};
  var FIGHT_DEF={top:'kick',left:'punch',right:'grab',bottom:'context'};
  var PAD_ACTIONS=['confirm','punch','kick','grab','block','scramble','code','dash','back','pause'];
  var PAD_DEF={confirm:0,grab:1,punch:2,kick:3,block:4,scramble:5,code:6,dash:7,back:8,pause:9};
  var MAX_B7_JSON=200000;

  /* ---------- pure cleans (mirror backend lib.js) ---------- */
  function stamp(v){v=Number(v);return isFinite(v)&&v>0?Math.min(v,8.64e15):0;}
  function num(v,max){v=Number(v);return isFinite(v)?Math.max(0,Math.min(max,v)):0;}
  function cleanCaps(c){
    var p={v:2,throwPlus:false,pointBlank:false,faster:false,flow:false,wireFu:false,
      claimed:{},selected:{},claimedAt:{},updatedAt:0};
    if(!c||typeof c!=='object')return p;
    if(c.claimed&&typeof c.claimed==='object')[1,3].forEach(function(b){
      var id=c.claimed[b]||c.claimed[String(b)];
      if(POOL.indexOf(id)>=0&&p.claimed[1]!==id&&p.claimed[3]!==id){
        p.claimed[b]=id;p[id]=true;p.selected[id]=true;
        var t=Number(c.claimedAt&&(c.claimedAt[b]||c.claimedAt[String(b)]));
        if(isFinite(t)&&t>0)p.claimedAt[b]=t;}});
    ['faster','flow','wireFu'].forEach(function(id){
      var sel=c.selected&&c.selected[id]===true;
      if(sel||(c.v!==2&&c[id]===true)){p[id]=true;p.selected[id]=true;}});
    p.updatedAt=stamp(c.updatedAt);
    return p;
  }
  function cleanDiamond(actions,defs,m){
    var out={},used={};
    POSITIONS.forEach(function(p){var a=m&&m[p];
      if(actions.indexOf(a)>=0&&!used[a]){out[p]=a;used[a]=1;}});
    POSITIONS.forEach(function(p){if(!out[p]&&!used[defs[p]]){out[p]=defs[p];used[defs[p]]=1;}});
    var missing=actions.filter(function(a){return !used[a];});
    POSITIONS.forEach(function(p){if(!out[p])out[p]=missing.shift();});
    return out;
  }
  function cleanPad(o){
    o=(o&&typeof o==='object')?o:{};
    var b={},used={};
    PAD_ACTIONS.forEach(function(a){var v=o.bindings&&o.bindings[a];
      if(typeof v!=='number'||v<0||v>9||used[v])v=PAD_DEF[a];
      if(used[v]){for(var i=0;i<10;i++)if(!used[i]){v=i;break;}}
      b[a]=v;used[v]=1;});
    var dz=Number(o.deadzone);if(!isFinite(dz))dz=0.35;
    var tr=Number(o.trigger);if(!isFinite(tr))tr=0.4;
    return {deadzone:Math.max(0.15,Math.min(0.5,dz)),
      trigger:Math.max(0.1,Math.min(0.9,tr)),
      vibration:o.vibration!==false,bindings:b};
  }
  function cleanButtons(b){
    b=(b&&typeof b==='object')?b:{};
    return {side:cleanDiamond(SIDE_ACTIONS,SIDE_DEF,b.side),
      fight:cleanDiamond(FIGHT_ACTIONS,FIGHT_DEF,b.fight),
      pad:cleanPad(b.pad),updatedAt:stamp(b.updatedAt)};
  }
  function cleanChair(c){
    var done=[];
    if(c&&Array.isArray(c.done))c.done.forEach(function(id){
      if(typeof id==='string'&&/^[a-z0-9-]{1,24}$/.test(id)&&done.indexOf(id)<0&&done.length<16)done.push(id);});
    return {done:done};
  }
  function cleanB3(b){
    var lines=[];
    if(b&&Array.isArray(b.lines))b.lines.forEach(function(n){
      n=Number(n);if(Number.isInteger(n)&&n>=1&&n<=4&&lines.indexOf(n)<0)lines.push(n);});
    return {lines:lines.sort()};
  }
  function cleanB7(b){
    if(!b||typeof b!=='object'||!b.state||typeof b.state!=='object'||Array.isArray(b.state))
      return {state:null,updatedAt:0};
    var raw;try{raw=JSON.stringify(b.state);}catch(e){return {state:null,updatedAt:0};}
    if(!raw||raw.length>MAX_B7_JSON)return {state:null,updatedAt:0};
    return {state:JSON.parse(raw),updatedAt:stamp(b.updatedAt)};
  }
  function cleanSettings(s){
    s=(s&&typeof s==='object')?s:{};
    return {operatorVoice:s.operatorVoice!==false,
      musicMuted:s.musicMuted===true,board7Sound:s.board7Sound!==false,
      updatedAt:stamp(s.updatedAt)};
  }
  function cleanMarks(m){
    m=(m&&typeof m==='object')?m:{};
    return {capDemo:m.capDemo===true,artsDemo:m.artsDemo===true,
      act3Story:m.act3Story===true,illusion:m.illusion===true};
  }
  function clean(input){
    var d=(input&&typeof input==='object')?input:{};
    var out={v:1,wipedAt:stamp(d.wipedAt),
      capabilities:cleanCaps(d.capabilities),buttons:cleanButtons(d.buttons),
      chair:cleanChair(d.chair),board3:cleanB3(d.board3),
      story:{freed:Math.floor(num(d.story&&d.story.freed,1000000))},
      board7:cleanB7(d.board7),settings:cleanSettings(d.settings),
      marks:cleanMarks(d.marks)};
    out.updatedAt=Math.max(out.wipedAt,out.capabilities.updatedAt,
      out.buttons.updatedAt,out.settings.updatedAt,out.board7.updatedAt);
    return out;
  }

  /* ---------- merge (a = account copy, wins ties; b = challenger) ---------- */
  function mergeCaps(a,b){
    var out={v:2,throwPlus:false,pointBlank:false,faster:false,flow:false,wireFu:false,
      claimed:{},selected:{},claimedAt:{},
      updatedAt:Math.max(a.updatedAt,b.updatedAt)};
    [1,3].forEach(function(slot){
      var ca=a.claimed[slot],cb=b.claimed[slot];
      if(ca&&cb&&ca!==cb){
        var ta=a.claimedAt[slot]||0,tb=b.claimedAt[slot]||0;
        if(tb&&(!ta||tb<ta)){out.claimed[slot]=cb;out.claimedAt[slot]=tb;}
        else{out.claimed[slot]=ca;if(ta)out.claimedAt[slot]=ta;}
      }else if(ca||cb){
        out.claimed[slot]=ca||cb;
        var t=(ca?a.claimedAt[slot]:0)||(cb?b.claimedAt[slot]:0);
        if(t)out.claimedAt[slot]=t;
      }});
    /* A Board 3 claim that repeats the Board 1 winner depended on
       the losing device's own Board 1 choice — drop it (the player
       re-claims in the Chair; Board 3 completion itself syncs). */
    if(out.claimed[1]&&out.claimed[1]===out.claimed[3]){
      delete out.claimed[3];delete out.claimedAt[3];}
    Object.keys(out.claimed).forEach(function(k){
      var id=out.claimed[k];out[id]=true;out.selected[id]=true;});
    ['faster','flow','wireFu'].forEach(function(id){
      if(a[id]||b[id]){out[id]=true;out.selected[id]=true;}});
    return out;
  }
  function merge(aIn,bIn){
    var a=clean(aIn),b=clean(bIn);
    /* Wipe tombstone (v235): a wipe newer than the other side's
       last change wins outright — a merge must never resurrect
       what the player deliberately wiped. */
    if(b.wipedAt>a.updatedAt)return b;
    if(a.wipedAt>b.updatedAt)return a;
    var out={v:1,wipedAt:Math.max(a.wipedAt,b.wipedAt),
      capabilities:mergeCaps(a.capabilities,b.capabilities),
      buttons:b.buttons.updatedAt>a.buttons.updatedAt?b.buttons:a.buttons,
      chair:{done:a.chair.done.concat(b.chair.done.filter(function(id){
        return a.chair.done.indexOf(id)<0;}))},
      board3:{lines:a.board3.lines.concat(b.board3.lines.filter(function(n){
        return a.board3.lines.indexOf(n)<0;})).sort()},
      story:{freed:Math.max(a.story.freed,b.story.freed)},
      board7:b.board7.updatedAt>a.board7.updatedAt?b.board7:a.board7,
      settings:b.settings.updatedAt>a.settings.updatedAt?b.settings:a.settings,
      marks:{capDemo:a.marks.capDemo||b.marks.capDemo,
        artsDemo:a.marks.artsDemo||b.marks.artsDemo,
        act3Story:a.marks.act3Story||b.marks.act3Story,
        illusion:a.marks.illusion||b.marks.illusion}};
    out.updatedAt=Math.max(out.wipedAt,out.capabilities.updatedAt,
      out.buttons.updatedAt,out.settings.updatedAt,out.board7.updatedAt);
    return out;
  }

  /* ---------- build from / apply to this device ---------- */
  function readJSON(storage,key){
    try{var raw=storage.getItem(key);return raw?JSON.parse(raw):null;}catch(e){return null;}}
  function hashOf(payload){
    try{return JSON.stringify(payload);}catch(e){return '';}
  }
  function metaLoad(storage){
    var m=readJSON(storage,META_KEY)||{};
    return {stamps:(m.stamps&&typeof m.stamps==='object')?m.stamps:{},
      sectionHash:(m.sectionHash&&typeof m.sectionHash==='object')?m.sectionHash:{}};
  }
  function metaSave(storage,meta){
    try{storage.setItem(META_KEY,JSON.stringify(meta));}catch(e){}}
  /* Per-section recency stamps live in a small meta key: a section
     is re-stamped only when its content actually changes, so the
     "most recent wins" sections (buttons/settings/board7) compare
     real edit times, not sync times. */
  function stampedSection(meta,name,value){
    var h;try{h=JSON.stringify(value);}catch(e){h='';}
    if(meta.sectionHash[name]!==h){
      meta.sectionHash[name]=h;meta.stamps[name]=Date.now();}
    return meta.stamps[name]||0;
  }
  function buildLocal(storage){
    storage=storage||window.localStorage;
    var meta=metaLoad(storage);
    var capsRaw=readJSON(storage,CAP_KEY);
    var caps=cleanCaps(capsRaw||{});
    /* Legacy caps (pre-v421) have no stamps: an existing claim is
       dated by the meta stamp from its first build. */
    caps.updatedAt=stampedSection(meta,'capabilities',{
      claimed:caps.claimed,selected:caps.selected,
      throwPlus:caps.throwPlus,pointBlank:caps.pointBlank,
      faster:caps.faster,flow:caps.flow});
    [1,3].forEach(function(slot){
      if(caps.claimed[slot]&&!caps.claimedAt[slot])caps.claimedAt[slot]=caps.updatedAt;});
    var side=readJSON(storage,SIDE_KEY),fight=readJSON(storage,FIGHT_KEY),
        pad=readJSON(storage,PAD_KEY);
    var buttons=cleanButtons({side:side,fight:fight,pad:pad});
    buttons.updatedAt=stampedSection(meta,'buttons',{
      side:buttons.side,fight:buttons.fight,pad:buttons.pad});
    var chairRaw=readJSON(storage,CHAIR_KEY);
    var chair=cleanChair(chairRaw||{});
    var b3raw=readJSON(storage,B3_KEY);
    var storyRaw=readJSON(storage,STORY_KEY);
    var b7raw=readJSON(storage,B7_KEY);
    var board7=cleanB7({state:b7raw||null,updatedAt:0});
    if(board7.state)board7.updatedAt=stampedSection(meta,'board7',board7.state);
    var js=(window.JackSave&&JackSave.data)?JackSave.data():null;
    var settings=cleanSettings({
      operatorVoice:js&&js.settings?js.settings.operatorVoice:undefined,
      musicMuted:storage.getItem(MUTE_KEY)==='1',
      board7Sound:storage.getItem(B7SOUND_KEY)!=='0'});
    settings.updatedAt=stampedSection(meta,'settings',{
      operatorVoice:settings.operatorVoice,musicMuted:settings.musicMuted,
      board7Sound:settings.board7Sound});
    var marks=cleanMarks({
      capDemo:storage.getItem('xtrix-cap-demo')==='seen',
      artsDemo:storage.getItem('xtrix-arts-demo')==='seen',
      act3Story:storage.getItem('xtrix-board3-story-v1')==='1',
      illusion:!!storage.getItem('xtrix-board2-illusion-v1')});
    metaSave(storage,meta);
    return clean({v:1,wipedAt:js?js.wipedAt:0,capabilities:caps,
      buttons:buttons,chair:chair,board3:{lines:Array.isArray(b3raw)?b3raw:[]},
      story:{freed:storyRaw?storyRaw.freed:0},board7:board7,
      settings:settings,marks:marks});
  }
  function applyLocal(payload,storage){
    storage=storage||window.localStorage;
    var p=clean(payload);
    /* capabilities */
    try{storage.setItem(CAP_KEY,JSON.stringify(p.capabilities));}catch(e){}
    try{if(p.capabilities.pointBlank)storage.setItem(CAP_LEGACY,'1');
      else storage.removeItem(CAP_LEGACY);}catch(e){}
    /* buttons: device keys + the JackSave mirror (button-map.js
       save() keeps both; its xtrix-save listener re-reads live) */
    try{storage.setItem(SIDE_KEY,JSON.stringify(p.buttons.side));}catch(e){}
    try{storage.setItem(FIGHT_KEY,JSON.stringify(p.buttons.fight));}catch(e){}
    try{storage.setItem(PAD_KEY,JSON.stringify(p.buttons.pad));}catch(e){}
    if(window.JackSave&&JackSave.setSetting){
      try{JackSave.setSetting('buttonMap',p.buttons.side);}catch(e){}
      try{JackSave.setSetting('fightButtonMap',p.buttons.fight);}catch(e){}
      try{if(p.settings.operatorVoice!==undefined)
        JackSave.setSetting('operatorVoice',p.settings.operatorVoice);}catch(e){}
    }
    /* chair: merge the done list into the existing record so the
       player's local call-sign (signal, localOnly) is untouched */
    var chairRaw=readJSON(storage,CHAIR_KEY)||{v:1,done:[],signal:null};
    chairRaw.done=p.chair.done.slice();
    chairRaw.cleared=['files','terminal','code','build'].every(function(id){
      return chairRaw.done.indexOf(id)>=0;});
    chairRaw.powerDone=chairRaw.done.indexOf('power')>=0;
    try{storage.setItem(CHAIR_KEY,JSON.stringify(chairRaw));}catch(e){}
    try{storage.setItem(B3_KEY,JSON.stringify(p.board3.lines));}catch(e){}
    var storyRaw=readJSON(storage,STORY_KEY)||{};
    storyRaw.freed=p.story.freed;
    try{storage.setItem(STORY_KEY,JSON.stringify(storyRaw));}catch(e){}
    if(p.board7.state){
      try{storage.setItem(B7_KEY,JSON.stringify(p.board7.state));}catch(e){}}
    try{storage.setItem(MUTE_KEY,p.settings.musicMuted?'1':'0');}catch(e){}
    try{storage.setItem(B7SOUND_KEY,p.settings.board7Sound?'1':'0');}catch(e){}
    if(p.marks.capDemo)try{storage.setItem('xtrix-cap-demo','seen');}catch(e){}
    if(p.marks.artsDemo)try{storage.setItem('xtrix-arts-demo','seen');}catch(e){}
    if(p.marks.act3Story)try{storage.setItem('xtrix-board3-story-v1','1');}catch(e){}
    if(p.marks.illusion)try{storage.setItem('xtrix-board2-illusion-v1','1');}catch(e){}
    /* Pin the meta to the applied content with the payload's own
       stamps, so the next build does not read its own apply as a
       fresh local edit (which would make this device look newest
       forever and win every recency compare). */
    var meta=metaLoad(storage);
    meta.stamps={capabilities:p.capabilities.updatedAt,buttons:p.buttons.updatedAt,
      settings:p.settings.updatedAt,board7:p.board7.updatedAt};
    meta.sectionHash={capabilities:hashOf({claimed:p.capabilities.claimed,
        selected:p.capabilities.selected,throwPlus:p.capabilities.throwPlus,
        pointBlank:p.capabilities.pointBlank,faster:p.capabilities.faster,
        flow:p.capabilities.flow}),
      buttons:hashOf({side:p.buttons.side,fight:p.buttons.fight,pad:p.buttons.pad}),
      settings:hashOf({operatorVoice:p.settings.operatorVoice,
        musicMuted:p.settings.musicMuted,board7Sound:p.settings.board7Sound}),
      board7:p.board7.state?hashOf(p.board7.state):''};
    metaSave(storage,meta);
    return p;
  }

  /* ---------- sync engine (browser only; inert for guests) ---------- */
  var status='off',lastHash='',pulled=false,pushing=false,watchTimer=null,
      debounceTimer=null,statusFns=[];
  function setStatus(s){
    if(status===s)return;status=s;
    statusFns.forEach(function(f){try{f(s);}catch(e){}});}
  function statusLine(){
    if(status==='saved')return 'SAVED TO YOUR ACCOUNT ✓ — plays on any device';
    if(status==='saving')return 'SAVING TO YOUR ACCOUNT…';
    if(status==='syncing')return 'SYNCING WITH YOUR ACCOUNT…';
    if(status==='offline')return 'OFFLINE — WILL SYNC WHEN ONLINE';
    return '';}
  function freed(){return window.XtrixFreed||null;}
  function signedIn(){
    var f=freed();
    return !!(f&&f.isSignedIn&&f.isSignedIn()&&f.backendApi);}
  function devActive(){
    return !!(window.XtrixDevTest&&XtrixDevTest.active&&XtrixDevTest.active());}
  function push(payload){
    var f=freed();if(!f||pushing)return Promise.resolve(null);
    pushing=true;setStatus('saving');
    return f.backendApi('syncCloudSave',{cloudSave:payload}).then(function(d){
      pushing=false;
      var merged=d&&d.cloudSave?clean(d.cloudSave):payload;
      var h=hashOf(merged);
      if(h!==lastHash){lastHash=h;applyLocal(merged);}
      setStatus('saved');return merged;
    }).catch(function(){
      pushing=false;setStatus('offline');return null;});
  }
  function pull(){
    var f=freed();if(!f)return Promise.resolve(null);
    setStatus('syncing');
    return f.backendApi('getCloudSave',{}).then(function(d){
      var cloud=d&&d.cloudSave?clean(d.cloudSave):null;
      var local=buildLocal();
      var merged=cloud?merge(cloud,local):local;
      applyLocal(merged);
      lastHash=hashOf(merged);pulled=true;
      return push(merged);
    }).catch(function(){setStatus('offline');return null;});
  }
  function kick(){
    if(!signedIn()||devActive())return;
    if(!pulled){pull();return;}
    var local=buildLocal(),h=hashOf(local);
    if(h!==lastHash){lastHash=h;push(local);}
    else if(status==='offline')push(local);
  }
  function start(){
    if(watchTimer)return;
    if(typeof window==='undefined')return;
    window.addEventListener('xtrix-save',function(){
      clearTimeout(debounceTimer);
      debounceTimer=setTimeout(kick,2500);});
    document.addEventListener('visibilitychange',function(){
      if(document.visibilityState==='hidden')kick();});
    window.addEventListener('pagehide',function(){kick();});
    window.addEventListener('online',function(){kick();});
    watchTimer=setInterval(kick,20000);
    kick();
  }
  if(typeof window!=='undefined'&&typeof document!=='undefined'){
    if(document.readyState==='loading')
      document.addEventListener('DOMContentLoaded',start);
    else start();
  }
  return {clean:clean,merge:merge,buildLocal:buildLocal,applyLocal:applyLocal,
    status:function(){return status;},statusLine:statusLine,
    onStatus:function(fn){if(typeof fn==='function')statusFns.push(fn);},
    start:start,kick:kick,_pull:pull,_push:push};
})();
