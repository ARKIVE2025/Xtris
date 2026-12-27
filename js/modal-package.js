/* XTRIX Modal Package v1 — data-only packages.
   A Freed developer (or their Muse) authors this JSON; Modal
   validates it, loop-proofs it, and submits it for review.
   No arbitrary code, URLs, HTML or scripts can ride in a package.
   Approval never auto-applies: Luna/Cliff integrate, test, credit.
   v408 Muse-build (D.L. via Cliff): the format grows KINDS —
   board / feature / mechanic — plus a BUILD BRIEF (goal, controls,
   assets, rules, locks, test proof) and a proof record. Same schema,
   same version, same validator rules: an upgrade, not a new schema.
   Modal does NOT build for the user; it tells their Muse what a
   complete package needs. Connection is package-only: brief out,
   package back in — no tokens, no code execution, ever. */
"use strict";
(function(g){
  var SCHEMA='xtrix.modal.board',VERSION=1,MAX_BYTES=65536;
  /* v408: what kind of build a package carries. 'board' is the
     original new-world package; 'feature' is a new game feature
     described by its brief; 'mechanic' is a new play mechanic
     carried as bounded data. One format, three kinds — the system
     is generic on purpose: 1000+ ideas ride the same rails. */
  var KINDS=['board','feature','mechanic'];
  /* The BUILD BRIEF checklist (D.L.): the items a complete build
     needs. Modal informs; the user's own Muse builds and packs. */
  var BRIEF_FIELDS=['goal','controls','assets','rules','locks','proof'];
  var TYPES=['side-scroller','fight','rooftop'];
  var THEMES=['office','hotel','vault','rooftop','ship','street','custom'];
  var OBJECTIVES=['escape','hack','rescue','survive','retrieve'];
  var EXITS=['phone','door','elevator','roof-jump'];
  var FRAGMENTS=['SHELL','LAYOUT','OBJECTIVE','EXIT'];
  /* v344 developer mechanics: Freed developers may add new mechanics
     to THEIR boards as bounded data. Firearm first. Core Boards 1-5
     and Locks #1/#2/#3 never change; the Agent can never be killed,
     grabbed or structure-broken by a firearm; NPCs are never targets. */
  /* v408: the mechanic registry is data-driven on purpose — each
     entry is one bounded-data mechanic spec, so new mechanics slot
     in as data, never as special cases. Bullet Time is only ONE
     example idea (D.L.): trigger, slow %, duration, cooldown —
     validated and previewed like firearms, live only after Admin
     approval, and it can never break the Locks or the Agent rules. */
  var MECHANIC_IDS=['firearm','bullet-time'];
  var BT_TRIGGERS=['manual','on-hack','on-spotted','on-low-health'];
  var BT_DEFAULTS={id:'bullet-time',trigger:'manual',slowPct:50,
    durationMs:2000,cooldownMs:6000};
  function bulletTime(){return {id:'bullet-time',trigger:BT_DEFAULTS.trigger,
    slowPct:BT_DEFAULTS.slowPct,durationMs:BT_DEFAULTS.durationMs,
    cooldownMs:BT_DEFAULTS.cooldownMs};}
  var FIREARM_HOLDERS=['player','enforcer','both'];
  var FIREARM_DEFAULTS={id:'firearm',holder:'player',damage:12,fireRateMs:350,
    magazine:8,reloadMs:1200,range:520,projectileSpeed:720};
  function firearm(){return {id:'firearm',holder:FIREARM_DEFAULTS.holder,
    damage:FIREARM_DEFAULTS.damage,fireRateMs:FIREARM_DEFAULTS.fireRateMs,
    magazine:FIREARM_DEFAULTS.magazine,reloadMs:FIREARM_DEFAULTS.reloadMs,
    range:FIREARM_DEFAULTS.range,projectileSpeed:FIREARM_DEFAULTS.projectileSpeed};}
  function normMechanics(list){
    if(!Array.isArray(list))return [];
    var out=[],seen={};
    list.forEach(function(m){
      if(!m||typeof m!=='object'||Array.isArray(m))return;
      if(MECHANIC_IDS.indexOf(m.id)<0||seen[m.id])return;
      seen[m.id]=1;
      if(m.id==='firearm')out.push({id:'firearm',
        holder:FIREARM_HOLDERS.indexOf(m.holder)>=0?m.holder:'player',
        damage:num(m.damage,1,40,12),fireRateMs:num(m.fireRateMs,150,1500,350),
        magazine:num(m.magazine,1,30,8),reloadMs:num(m.reloadMs,300,4000,1200),
        range:num(m.range,120,900,520),
        projectileSpeed:num(m.projectileSpeed,240,1400,720)});
      if(m.id==='bullet-time')out.push({id:'bullet-time',
        trigger:BT_TRIGGERS.indexOf(m.trigger)>=0?m.trigger:'manual',
        slowPct:num(m.slowPct,10,90,50),
        durationMs:num(m.durationMs,500,8000,2000),
        cooldownMs:num(m.cooldownMs,1000,30000,6000)});
    });
    return out.slice(0,4);
  }
  /* v408 BUILD BRIEF: plain bounded text fields — what the build
     is (goal), how the player uses it (controls), what it needs
     (assets), how it behaves (rules), which Locks it touches
     (locks), and how its test will prove it (proof). */
  function normBrief(b){
    b=(b&&typeof b==='object'&&!Array.isArray(b))?b:{};
    var out={};
    BRIEF_FIELDS.forEach(function(f){out[f]=str(b[f],f==='goal'?400:300);});
    return out;
  }
  /* The proof record (v408 proof gate): creatorCompleted = the
     builder finished it in the loop; playtested = the build was
     actually played/previewed in Modal; before/after = short notes
     of what changed. SUBMIT requires real proof (proofReady). */
  function normProof(p){
    p=(p&&typeof p==='object'&&!Array.isArray(p))?p:{};
    return {creatorCompleted:p.creatorCompleted===true,
      playtested:p.playtested===true,
      before:str(p.before,200),after:str(p.after,200)};
  }
  function proofReady(p){
    if(!p)return false;
    var pr=p.proof||{};
    if(pr.creatorCompleted!==true)return false;
    if(pr.playtested===true)return true;
    return !!(pr.before&&pr.after);
  }
  var INVITE={code:'MW9U6L',url:'https://muse.ai/join',
    text:'Check out Muse, your personal AI agent. Redeem my code in Settings within 48 hours of joining and we\'ll both get 1 billion Muse tokens.\n\nCode: MW9U6L\nhttps://muse.ai/join'};
  function str(v,max){return typeof v==='string'?v.trim().slice(0,max):'';}
  function num(v,min,max,dflt){v=Number(v);if(!isFinite(v))return dflt;return Math.max(min,Math.min(max,Math.round(v)));}
  function slug(v){return str(v,64).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,48);}
  function unsafe(v,depth){
    if(depth>8)return true;
    if(typeof v==='string')return /<\s*\/?\s*[a-z!]|javascript:|data:text\/html|https?:\/\//i.test(v);
    if(Array.isArray(v))return v.some(function(x){return unsafe(x,depth+1);});
    if(v&&typeof v==='object')return Object.keys(v).some(function(k){
      return /^(script|code|html|url|href|src|on\w+|__proto__|constructor|prototype)$/i.test(k)||unsafe(v[k],depth+1);});
    return false;
  }
  function sample(){
    return {schema:SCHEMA,version:VERSION,kind:'board',id:'my-new-board',title:'MY NEW BOARD',
      creator:{name:''},
      brief:{goal:'',controls:'',assets:'',rules:'',locks:'',proof:''},
      board:{type:'side-scroller',theme:'office',length:2600,floors:1,
        objective:'escape',exit:'phone',npcs:10,enforcers:0,agent:true,
        props:['desk','plant','terminal'],notes:'One clear route. Start left, exit right.'},
      mechanics:[],
      fragments:FRAGMENTS.slice(),
      proof:{creatorCompleted:false,playtested:false,before:'',after:''},
      rights:{original:true,notes:'Original work. No copied art, music or text.'}};
  }
  function normalize(input){
    var p=(input&&typeof input==='object'&&!Array.isArray(input))?input:{};
    var b=(p.board&&typeof p.board==='object')?p.board:{};
    var c=(p.creator&&typeof p.creator==='object')?p.creator:{};
    var proof=(p.proof&&typeof p.proof==='object')?p.proof:{};
    var rights=(p.rights&&typeof p.rights==='object')?p.rights:{};
    var props=Array.isArray(b.props)?b.props.map(function(x){return slug(x);}).filter(Boolean).slice(0,24):[];
    var frags=Array.isArray(p.fragments)?FRAGMENTS.filter(function(f){return p.fragments.indexOf(f)>=0;}):[];
    return {schema:SCHEMA,version:VERSION,
      kind:KINDS.indexOf(p.kind)>=0?p.kind:'board',
      id:slug(p.id||p.title),title:str(p.title,64).toUpperCase(),
      creator:{name:str(c.name,48)},
      brief:normBrief(p.brief),
      board:{type:TYPES.indexOf(b.type)>=0?b.type:'side-scroller',
        theme:THEMES.indexOf(b.theme)>=0?b.theme:'custom',
        length:num(b.length,1200,8000,2600),floors:num(b.floors,1,6,1),
        objective:OBJECTIVES.indexOf(b.objective)>=0?b.objective:'escape',
        exit:EXITS.indexOf(b.exit)>=0?b.exit:'phone',
        npcs:num(b.npcs,0,40,10),enforcers:num(b.enforcers,0,24,0),
        agent:b.agent!==false,props:props,notes:str(b.notes,600)},
      mechanics:normMechanics(p.mechanics),
      fragments:frags,
      proof:normProof(proof),
      rights:{original:rights.original===true,notes:str(rights.notes,300)}};
  }
  function validate(input){
    var errors=[];
    if(!input||typeof input!=='object'||Array.isArray(input))return {ok:false,errors:['Package must be a JSON object.'],package:null};
    var raw;try{raw=JSON.stringify(input);}catch(e){return {ok:false,errors:['Package is not valid JSON data.'],package:null};}
    if(raw.length>MAX_BYTES)errors.push('Package is too large (64 KB max).');
    if(input.schema!==SCHEMA)errors.push('schema must be "'+SCHEMA+'".');
    if(Number(input.version)!==VERSION)errors.push('version must be 1.');
    if(unsafe(input,0))errors.push('Packages are data only: no code, HTML, scripts or URLs.');
    var p=normalize(input);
    if(!p.title||p.title.length<3)errors.push('Give the build a title (3+ characters).');
    if(!p.id)errors.push('Build id could not be made from the title.');
    if(!p.creator.name)errors.push('Creator name is required for credit.');
    if(p.kind==='board'){
      FRAGMENTS.forEach(function(f){if(p.fragments.indexOf(f)<0)errors.push('Missing fragment: '+f+'.');});
      if(p.board.type==='side-scroller'&&p.board.npcs<1)errors.push('Side-scroller boards need at least 1 NPC.');
      if(p.board.type!=='side-scroller'&&p.board.enforcers<1)errors.push('Fight/rooftop boards need at least 1 enforcer.');
      if(!p.board.notes||p.board.notes.length<12)errors.push('Board notes must explain the route (12+ characters).');
    }else{
      /* feature + mechanic kinds ride on their BUILD BRIEF: the
         checklist items a complete build needs (D.L.). */
      if(!p.brief.goal||p.brief.goal.length<12)errors.push('Brief needs a GOAL: what this build adds, in plain words (12+ characters).');
      if(!p.brief.controls||p.brief.controls.length<6)errors.push('Brief needs CONTROLS: how the player uses it (6+ characters).');
      if(!p.brief.rules||p.brief.rules.length<6)errors.push('Brief needs RULES: how it behaves, limits included (6+ characters).');
      if(!p.brief.proof||p.brief.proof.length<6)errors.push('Brief needs TEST PROOF: how a test run shows it works (6+ characters).');
      if(p.kind==='mechanic'&&p.mechanics.length<1)errors.push('A mechanic package needs at least 1 mechanic turned on (for example FIREARM or BULLET TIME).');
    }
    if(!p.rights.original)errors.push('Confirm the work is original.');
    if(input.mechanics!==undefined&&!Array.isArray(input.mechanics))
      errors.push('mechanics must be a list.');
    if(Array.isArray(input.mechanics)){
      if(input.mechanics.length>4)errors.push('At most 4 mechanics per package.');
      var seenMech={};
      input.mechanics.forEach(function(m){
        if(!m||typeof m!=='object'||MECHANIC_IDS.indexOf(m.id)<0)
          errors.push('Unknown mechanic. Supported: firearm, bullet-time.');
        else if(seenMech[m.id])errors.push('Duplicate mechanic: '+m.id+'.');
        else seenMech[m.id]=1;
        if(m&&m.id==='firearm'&&m.holder!==undefined&&
           FIREARM_HOLDERS.indexOf(m.holder)<0)
          errors.push('Firearm holder must be player, enforcer or both.');
        if(m&&m.id==='bullet-time'&&m.trigger!==undefined&&
           BT_TRIGGERS.indexOf(m.trigger)<0)
          errors.push('Bullet Time trigger must be manual, on-hack, on-spotted or on-low-health.');
      });
    }
    var gun=p.mechanics.filter(function(m){return m.id==='firearm';})[0];
    if(gun&&(gun.holder==='enforcer'||gun.holder==='both')&&p.kind==='board'&&p.board.enforcers<1)
      errors.push('Enforcer firearms need at least 1 enforcer on the board.');
    return {ok:errors.length===0,errors:errors,package:p};
  }
  function parse(text){
    if(typeof text!=='string'||text.length>MAX_BYTES)return {ok:false,errors:['Package text is empty or over 64 KB.'],package:null};
    var data;try{data=JSON.parse(text);}catch(e){return {ok:false,errors:['That is not valid JSON.'],package:null};}
    return validate(data);
  }
  /* v408: the ONE file that leaves Modal for the user's own Muse.
     Package-only connection (D.L.): this brief + checklist goes
     out, a finished package comes back in. It carries NO tokens,
     NO keys, NO code — and it tells their Muse the same rules:
     data only, bounded values, Locks win, Agent unkillable, NPCs
     never targets, Admin review decides, nothing ships by itself. */
  function briefText(p){
    p=normalize(p||sample());
    var lines=[
    'XTRIX MODAL — BUILD BRIEF FOR YOUR MUSE',
    '========================================',
    'You are helping a Freed developer build something new for XTRIX.',
    'Modal does not build it and you do not ship it: you build it,',
    'pack it as DATA using the template below, and the developer',
    'imports the package back into Modal. Modal checks it, previews',
    'it in a test copy, and submits it to a human Admin review.',
    'Approval never auto-ships. When a reviewer SHIPS your build,',
    'it goes live in the game itself: shipped boards can be played',
    'from Modal\u2019s SHIPPED BUILDS list, shipped mechanics join the',
    'fighting-copy preview list, and builder credit lands on the',
    'game credits page under the creator name in the package. A',
    'reviewer can also unship a build, which takes it back out.',
    '',
    'HARD RULES (a package that breaks these is refused):',
    '- Connection is package-only: no tokens, no keys, no code runs.',
    '- DATA ONLY: no code, no HTML, no scripts, no URLs, 64 KB max.',
    '- Bounded values only: every number is clamped to its range.',
    '- The game Locks win over every package, always.',
    '- The Agent can never be killed, grabbed or structure-broken.',
    '- NPCs (people in the game) are never targets.',
    '- Core Boards 1-5 never change from a package.',
    '',
    'THE CHECKLIST — a complete build needs all six:',
    '1. GOAL — what this build adds, in plain words.',
    '2. CONTROLS — how the player uses it.',
    '3. ASSETS — what it needs (art, sound, screens) or "none".',
    '4. RULES — how it behaves, limits included.',
    '5. LOCKS — which game Locks it touches, or "none".',
    '6. TEST PROOF — how a test run shows it works.',
    '',
    'PACKAGE KINDS: "board" (a new world), "feature" (a new game',
    'feature, carried by its brief), "mechanic" (a new play',
    'mechanic as bounded data). Mechanics registry today: firearm,',
    'bullet-time (trigger, slowPct 10-90, durationMs, cooldownMs).',
    'New mechanic ideas still fit: describe them fully in the brief',
    'and use the closest bounded fields — the format is generic.',
    '',
    'THIS BUILD',
    'Kind: '+p.kind,
    'Title: '+(p.title||'(untitled)'),
    'Creator (credit name): '+(p.creator.name||'(fill in)'),
    'Goal: '+(p.brief.goal||'(fill in)'),
    'Controls: '+(p.brief.controls||'(fill in)'),
    'Assets: '+(p.brief.assets||'(fill in, or "none")'),
    'Rules: '+(p.brief.rules||'(fill in)'),
    'Locks touched: '+(p.brief.locks||'(fill in, or "none")'),
    'Test proof plan: '+(p.brief.proof||'(fill in)'),
    '',
    'PACKAGE TEMPLATE — fill in and return exactly this JSON shape:',
    JSON.stringify(p,null,2)];
    return lines.join('\n');
  }
  /* Luna's plain-words Lock check over a package (v408): warns in
     words a new builder understands. A warning never blocks by
     itself — the validator and Admin review are the hard gates —
     but the Locks always win, and Luna says so before building. */
  function lockWarnings(p){
    p=normalize(p||{});
    var warns=[];
    var text=((p.brief.goal||'')+' '+(p.brief.rules||'')+' '+(p.brief.locks||'')+' '+(p.board.notes||'')).toLowerCase();
    if(/agent/.test(text)&&/(kill|dead|die|destroy|break|grab|takedown)/.test(text))
      warns.push('Your words mention harming the Agent. The Agent can never be killed, grabbed or broken — that rule (a Lock) wins over every package. Reword the build so the Agent stays untouchable.');
    if(/board\s*[1-5]\b/.test(text)&&/(change|replace|edit|remove|rebalance)/.test(text))
      warns.push('Your words mention changing a core board (Boards 1-5). Packages never change the core boards — build it as your own new board, feature or mechanic instead.');
    if(p.mechanics.some(function(m){return m.id==='firearm';}))
      warns.push('This package carries a firearm. Reminders: NPCs (people in the game) are never targets, and the Agent cannot be harmed by it. Admin review checks this.');
    if(!p.brief.locks)
      warns.push('The LOCKS line of the brief is empty. Write which game Locks this build touches — or the word "none" — so review can see you checked.');
    return warns;
  }
  g.XtrixModalPackage={SCHEMA:SCHEMA,VERSION:VERSION,MAX_BYTES:MAX_BYTES,
    TYPES:TYPES,THEMES:THEMES,OBJECTIVES:OBJECTIVES,EXITS:EXITS,FRAGMENTS:FRAGMENTS,
    KINDS:KINDS,BRIEF_FIELDS:BRIEF_FIELDS,
    MECHANIC_IDS:MECHANIC_IDS,FIREARM_HOLDERS:FIREARM_HOLDERS,firearm:firearm,
    BT_TRIGGERS:BT_TRIGGERS,bulletTime:bulletTime,
    INVITE:INVITE,sample:sample,normalize:normalize,validate:validate,parse:parse,
    briefText:briefText,lockWarnings:lockWarnings,proofReady:proofReady};
})(typeof self!=='undefined'?self:this);
