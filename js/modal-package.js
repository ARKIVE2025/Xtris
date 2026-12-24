/* XTRIX Modal Package v1 — data-only NEW BOARD packages.
   A Freed developer (or their Muse) authors this JSON; Modal
   validates it, loop-proofs it, and submits it for review.
   No arbitrary code, URLs, HTML or scripts can ride in a package.
   Approval never auto-applies: Luna/Cliff integrate, test, credit. */
"use strict";
(function(g){
  var SCHEMA='xtrix.modal.board',VERSION=1,MAX_BYTES=65536;
  var TYPES=['side-scroller','fight','rooftop'];
  var THEMES=['office','hotel','vault','rooftop','ship','street','custom'];
  var OBJECTIVES=['escape','hack','rescue','survive','retrieve'];
  var EXITS=['phone','door','elevator','roof-jump'];
  var FRAGMENTS=['SHELL','LAYOUT','OBJECTIVE','EXIT'];
  /* v344 developer mechanics: Freed developers may add new mechanics
     to THEIR boards as bounded data. Firearm first. Core Boards 1-5
     and Locks #1/#2/#3 never change; the Agent can never be killed,
     grabbed or structure-broken by a firearm; NPCs are never targets. */
  var MECHANIC_IDS=['firearm'];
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
    });
    return out.slice(0,4);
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
    return {schema:SCHEMA,version:VERSION,id:'my-new-board',title:'MY NEW BOARD',
      creator:{name:''},
      board:{type:'side-scroller',theme:'office',length:2600,floors:1,
        objective:'escape',exit:'phone',npcs:10,enforcers:0,agent:true,
        props:['desk','plant','terminal'],notes:'One clear route. Start left, exit right.'},
      mechanics:[],
      fragments:FRAGMENTS.slice(),
      proof:{creatorCompleted:false},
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
      id:slug(p.id||p.title),title:str(p.title,64).toUpperCase(),
      creator:{name:str(c.name,48)},
      board:{type:TYPES.indexOf(b.type)>=0?b.type:'side-scroller',
        theme:THEMES.indexOf(b.theme)>=0?b.theme:'custom',
        length:num(b.length,1200,8000,2600),floors:num(b.floors,1,6,1),
        objective:OBJECTIVES.indexOf(b.objective)>=0?b.objective:'escape',
        exit:EXITS.indexOf(b.exit)>=0?b.exit:'phone',
        npcs:num(b.npcs,0,40,10),enforcers:num(b.enforcers,0,24,0),
        agent:b.agent!==false,props:props,notes:str(b.notes,600)},
      mechanics:normMechanics(p.mechanics),
      fragments:frags,
      proof:{creatorCompleted:proof.creatorCompleted===true},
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
    if(!p.title||p.title.length<3)errors.push('Give the board a title (3+ characters).');
    if(!p.id)errors.push('Board id could not be made from the title.');
    if(!p.creator.name)errors.push('Creator name is required for credit.');
    FRAGMENTS.forEach(function(f){if(p.fragments.indexOf(f)<0)errors.push('Missing fragment: '+f+'.');});
    if(p.board.type==='side-scroller'&&p.board.npcs<1)errors.push('Side-scroller boards need at least 1 NPC.');
    if(p.board.type!=='side-scroller'&&p.board.enforcers<1)errors.push('Fight/rooftop boards need at least 1 enforcer.');
    if(!p.board.notes||p.board.notes.length<12)errors.push('Board notes must explain the route (12+ characters).');
    if(!p.rights.original)errors.push('Confirm the work is original.');
    if(input.mechanics!==undefined&&!Array.isArray(input.mechanics))
      errors.push('mechanics must be a list.');
    if(Array.isArray(input.mechanics)){
      if(input.mechanics.length>4)errors.push('At most 4 mechanics per board.');
      var seenMech={};
      input.mechanics.forEach(function(m){
        if(!m||typeof m!=='object'||MECHANIC_IDS.indexOf(m.id)<0)
          errors.push('Unknown mechanic. Supported: firearm.');
        else if(seenMech[m.id])errors.push('Duplicate mechanic: '+m.id+'.');
        else seenMech[m.id]=1;
        if(m&&m.id==='firearm'&&m.holder!==undefined&&
           FIREARM_HOLDERS.indexOf(m.holder)<0)
          errors.push('Firearm holder must be player, enforcer or both.');
      });
    }
    var gun=p.mechanics.filter(function(m){return m.id==='firearm';})[0];
    if(gun&&(gun.holder==='enforcer'||gun.holder==='both')&&p.board.enforcers<1)
      errors.push('Enforcer firearms need at least 1 enforcer on the board.');
    return {ok:errors.length===0,errors:errors,package:p};
  }
  function parse(text){
    if(typeof text!=='string'||text.length>MAX_BYTES)return {ok:false,errors:['Package text is empty or over 64 KB.'],package:null};
    var data;try{data=JSON.parse(text);}catch(e){return {ok:false,errors:['That is not valid JSON.'],package:null};}
    return validate(data);
  }
  g.XtrixModalPackage={SCHEMA:SCHEMA,VERSION:VERSION,MAX_BYTES:MAX_BYTES,
    TYPES:TYPES,THEMES:THEMES,OBJECTIVES:OBJECTIVES,EXITS:EXITS,FRAGMENTS:FRAGMENTS,
    MECHANIC_IDS:MECHANIC_IDS,FIREARM_HOLDERS:FIREARM_HOLDERS,firearm:firearm,
    INVITE:INVITE,sample:sample,normalize:normalize,validate:validate,parse:parse};
})(typeof self!=='undefined'?self:this);
