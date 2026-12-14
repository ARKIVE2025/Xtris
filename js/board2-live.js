/* XTRIX Board 2 — fresh mission wording (D.L. 2026-12-13).
   This is a game with a mission, not a technical quiz. Board 2 code
   owns the skill, step order, teach line, choices, correct answer,
   hint, output, save and the Chair one-lesson lock. Groq, when the
   backend is deployed and reachable, only rewords the mission
   moment for allowlisted Files / Terminal / Code steps. Capability
   stays scripted. Gameplay never waits: a step shown before the
   reply lands uses scripted wording, and bad, slow, offline or
   rate-limited replies fall back silently. Topics repeat; recent
   wording does not (hashes only, on this device, no personal data). */
"use strict";
(function(root){
  var RECENT_KEY='xtrix-board2-wording-v1';
  /* program -> step index -> allowlisted backend id. Code color (4)
     and the final action (6) are the player's own, never reworded. */
  var IDS={
    files:{0:'files-1',1:'files-2',2:'files-3',3:'files-4',4:'files-5'},
    terminal:{0:'terminal-1',1:'terminal-2',2:'terminal-3',3:'terminal-4',4:'terminal-5',5:'terminal-6'},
    code:{0:'code-1',1:'code-2',2:'code-3',3:'code-4',5:'code-5'}
  };
  var ALTERNATES={
    'files-1':['The manifest is somewhere in this archive and the clock is not kind. Which folder door do you open?',
      'Four doors, one stolen manifest. Where does a text file live?'],
    'files-2':['You found manifest.txt. What is the ending of that name telling you?',
      'Before we move the manifest, read its name. What kind of file is it?'],
    'files-3':['The copy needs a name future-you can trust in the dark. What do you call it?',
      'Name the copy clearly, so the crew can find it without you. Which name works?'],
    'files-4':['I need the full address of the manifest copy, folder by folder. Which one reaches it?',
      'The ship cannot fetch the manifest copy without its whole address. Which address is right?'],
    'files-5':['If this archive is wiped tonight, the manifest cannot go with it. How do you protect it?',
      'One copy is a gamble with everybody on that manifest. What do you do?'],
    'terminal-1':['I lost your position in this corridor. What do you enter to show me where you are standing?',
      'No signs in here and I need your location before the gate moves. What do you enter?'],
    'terminal-2':['The gate is open and the corridor is dark. What do you enter to see what is around you?',
      'Before you move, look at everything here. What do you enter?'],
    'terminal-3':['The log is inside the ship folder, right in front of you. What do you enter to walk in?',
      'Ship folder, straight ahead. How do you get yourself inside it?'],
    'terminal-4':['The ship log knows whether the chair is ready. What do you enter to read it?',
      'Read the log before we trust this place. What do you enter?'],
    'terminal-5':['The crew needs a backups folder right here, before anything else is stored. What do you enter?',
      'Make room for the backups where you stand. What do you enter?'],
    'terminal-6':['Last gate, two moves in order: up one folder, then read the manifest copy. Which two do you enter?',
      'The manifest copy is one floor of folders away. Which two moves, in order, get it read?'],
    'code-1':['The ship needs a sign on this wall that says SIGNAL. Which line puts it up?',
      'Empty room, no marker. How do you put SIGNAL where I can find you?'],
    'code-2':['There is still no way out of here. Which line creates the door?',
      'Build the door first, named door, or we are both stuck. Which line does it?'],
    'code-3':['A door nobody can open is just a wall. Which line adds the button?',
      'Give yourself a button to press when it is time to leave. Which line works?'],
    'code-4':['The door is there but invisible. Which style gives the door a border you can see?',
      'I can hear the door in the code but you cannot see its edge. Which style fixes that?'],
    'code-5':['The door is too narrow to walk through. Which style makes it wide enough?',
      'You built the door for a ghost, not a Runner. Which style opens it up?']
  };
  function hash(text){
    var s=String(text||'').toLowerCase().replace(/\s+/g,' ').trim(),h=5381;
    for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;
    return h.toString(36);
  }
  function valid(text){
    if(typeof text!=='string')return null;
    text=text.trim().replace(/\s+/g,' ');
    if(text.length<20||text.length>175||/[\r\n`<>\\\/{};=|#*_\[\]"]/.test(text))return null;
    if((text.match(/\?/g)||[]).length!==1||text.slice(-1)!=='?')return null;
    return text;
  }
  function storageOf(state){return state.storage||root.localStorage;}
  function recent(state){
    try{var d=JSON.parse(storageOf(state).getItem(RECENT_KEY)||'{}');
      return d&&typeof d==='object'?d:{};}catch(e){return {};}
  }
  function remember(state,id,text){
    var d=recent(state),list=Array.isArray(d[id])?d[id]:[];
    list=list.filter(function(h){return h!==hash(text);});
    list.push(hash(text));d[id]=list.slice(-2);
    try{storageOf(state).setItem(RECENT_KEY,JSON.stringify(d));}catch(e){}
  }
  function enabled(){
    try{return !(root.JackSave&&JackSave.getSetting('liveOperator')===false);}
    catch(e){return true;}
  }
  var pending={};
  function begin(program,opts){
    opts=opts||{};
    if(!IDS[program])return null;
    if(!opts.fresh&&pending[program]){var p=pending[program];delete pending[program];return p;}
    var state={program:program,live:{},shown:{},choices:{},
      storage:opts.storage||null,random:opts.random||Math.random,promise:null};
    var fetchFn=opts.fetch||(typeof fetch!=='undefined'?fetch:null);
    var endpoint=opts.endpoint||
      (root.XtrixOperatorLive&&XtrixOperatorLive.endpoint&&XtrixOperatorLive.endpoint())||'';
    if(!fetchFn||!endpoint||!enabled()){state.promise=Promise.resolve(state);return state;}
    var nonce='';var chars='abcdefghijklmnopqrstuvwxyz0123456789';
    for(var i=0;i<16;i++)nonce+=chars[Math.floor(state.random()*chars.length)];
    var ctl=(typeof AbortController!=='undefined')?new AbortController():null;
    var timer=ctl?setTimeout(function(){ctl.abort();},opts.timeout||4000):null;
    try{
      state.promise=fetchFn(endpoint,{method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({kind:'board2Questions',program:program,nonce:nonce}),
        signal:ctl?ctl.signal:undefined,cache:'no-store',credentials:'omit'
      }).then(function(r){if(!r||!r.ok)throw new Error('unavailable');return r.json();})
      .then(function(d){
        var q=d&&d.questions&&typeof d.questions==='object'?d.questions:{};
        Object.keys(IDS[program]).forEach(function(idx){
          var id=IDS[program][idx],text=valid(q[id]);
          if(text)state.live[id]=text;
        });
        return state;
      }).catch(function(){return state;})
      .then(function(){if(timer)clearTimeout(timer);return state;});
    }catch(e){state.promise=Promise.resolve(state);}
    return state;
  }
  function prefetch(program,opts){
    if(IDS[program]&&!pending[program])pending[program]=begin(program,Object.assign({},opts,{fresh:true}));
    return pending[program]||null;
  }
  function question(state,idx,original){
    if(!state||!IDS[state.program]||!IDS[state.program][idx])return original;
    var id=IDS[state.program][idx];
    if(state.shown[id])return state.shown[id];
    var seen=recent(state)[id]||[];
    var text=state.live[id];
    if(!text||seen.indexOf(hash(text))>=0){
      var pool=[original].concat(ALTERNATES[id]||[]);
      var fresh=pool.filter(function(q){return seen.indexOf(hash(q))<0;});
      if(fresh.length)pool=fresh;
      text=pool[Math.floor(state.random()*pool.length)]||original;
    }
    state.shown[id]=text;remember(state,id,text);return text;
  }
  function options(state,idx,step){
    var list=(step.options||[]).slice();
    if(!state||!IDS[state.program]||!IDS[state.program][idx]||step.any||step.action)return list;
    if(state.choices[idx])return state.choices[idx].slice();
    for(var i=list.length-1;i>0;i--){
      var j=Math.floor(state.random()*(i+1)),t=list[i];list[i]=list[j];list[j]=t;
    }
    state.choices[idx]=list.slice();return list;
  }
  var api={IDS:IDS,ALTERNATES:ALTERNATES,begin:begin,prefetch:prefetch,
    question:question,options:options,hash:hash,valid:valid,RECENT_KEY:RECENT_KEY};
  root.XtrixBoard2Live=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
