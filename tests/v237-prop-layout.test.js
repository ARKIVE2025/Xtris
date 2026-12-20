"use strict";
/* v236 overnight: getup/female-hurt/stationary animation size,
   Board5 spawn slots, final-gap jump, prop layout/shadow.
   Real headless frames arena/Board4/Board5 with kling loaded. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
let counts={};
function ctx2d(){return new Proxy({},{get:(t,k)=>{
  if(k in t)return t[k];
  if(k==='measureText')return()=>({width:80});
  if(String(k).startsWith('create'))return()=>({addColorStop(){}});
  return()=>{counts[k]=(counts[k]||0)+1};
},set:(t,k,v)=>{t[k]=v;return true}})}
class El{constructor(tag){this.tagName=String(tag||'div').toUpperCase();
  this.style={};this.children=[];this.parentNode=null;this._cls=new Set();
  this.listeners={};this.attrs={};this._text='';this.id='';
  this.width=1100;this.height=420;this._q={};}
 get className(){return[...this._cls].join(' ')}
 set className(v){this._cls=new Set(String(v||'').split(/\s+/).filter(Boolean))}
 get classList(){const s=this._cls;return{add:(...c)=>c.forEach(x=>s.add(x)),
  remove:(...c)=>c.forEach(x=>s.delete(x)),contains:c=>s.has(c),
  toggle:(c,ff)=>{(ff===undefined?!s.has(c):ff)?s.add(c):s.delete(c)}}}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}
 set textContent(v){this._text=String(v==null?'':v);this.children=[]}
 get innerHTML(){return this._html||''}
 set innerHTML(v){this._html=v;if(v==='')this.children=[]}
 appendChild(c){if(c.parentNode)c.remove();c.parentNode=this;
  this.children.push(c);return c}
 remove(){if(this.parentNode){this.parentNode.children=
   this.parentNode.children.filter(x=>x!==this);this.parentNode=null}}
 setAttribute(k,v){this.attrs[k]=String(v);if(k==='id')this.id=String(v)}
 getAttribute(k){return this.attrs[k]}
 addEventListener(nn,ff){(this.listeners[nn]=this.listeners[nn]||[]).push(ff)}
 removeEventListener(nn,ff){this.listeners[nn]=
   (this.listeners[nn]||[]).filter(x=>x!==ff)}
 getContext(){return this._ctx||(this._ctx=ctx2d())}
 getBoundingClientRect(){return{width:900,height:380,left:0,top:0}}
 setPointerCapture(){}
 querySelector(s){return this._q[s]||
   (this._q[s]=new El(s.includes('run')?'canvas':'div'))}
 querySelectorAll(){return[]}}
function walk(e,out=[]){if(!e)return out;out.push(e);
  (e.children||[]).forEach(c=>walk(c,out));return out}
function makeSb(){
  let now=0,rafCb=null,rafId=0;const docL={},winL={};
  const body=new El('body'),head=new El('head');
  const document={readyState:'complete',hidden:false,body,head,
    documentElement:new El('html'),
    createElement:t=>new El(t),createElementNS:(ns,t)=>new El(t),
    getElementById:id=>walk(body).find(e=>e.id===id)||null,
    addEventListener:(nn,ff)=>{(docL[nn]=docL[nn]||[]).push(ff)},
    removeEventListener:(nn,ff)=>{docL[nn]=(docL[nn]||[]).filter(x=>x!==ff)}};
  const store={'xtrix-board3-lines':'[1,2,3,4]',
    'xtrix-board2-v1':JSON.stringify({done:['build']})};
  const sb={console,Math,JSON,Date,Promise,document,devicePixelRatio:1,
    navigator:{},performance:{now:()=>now},
    requestAnimationFrame:cb=>{rafCb=cb;return++rafId},
    cancelAnimationFrame:()=>{rafCb=null},
    Image:class{constructor(){this.complete=true;
      this.naturalWidth=800;this.naturalHeight=450}
      set src(v){this._src=v}get src(){return this._src}},
    matchMedia:()=>({matches:false}),getComputedStyle:()=>({display:'none'}),
    addEventListener:(nn,ff)=>{(winL[nn]=winL[nn]||[]).push(ff)},
    removeEventListener:(nn,ff)=>{winL[nn]=(winL[nn]||[]).filter(x=>x!==ff)},
    setTimeout:()=>0,clearTimeout(){},setInterval:()=>1,clearInterval(){},
    localStorage:{getItem:k=>store[k]||null,
      setItem:(k,v)=>store[k]=String(v),removeItem:k=>delete store[k]},
    XtrixDevTest:{canUse:()=>true,active:()=>null,clearProtection(){}},
    XtrixCharacters:{runnerId:()=>'runnerF'},
    JackSave:{boardDone:()=>true,completeBoard(){},
      data:()=>({boards:{1:true,3:true,4:true}})},
    XtrixCapabilities:{has:()=>true},
    XtrixSfx:{play(){},buzz(){},preloadFight(){}}};
  sb.window=sb;sb.globalThis=sb;vm.createContext(sb);
  const frame=(m=1)=>{for(let i=0;i<m;i++){now+=50;
    const cb=rafCb;rafCb=null;if(cb)cb(now)}};
  return{sb,body,frame};
}
function load(sb,files){files.forEach(file=>
  vm.runInContext(read(file),sb,{filename:file}))}
/* Fight boards: arena / Board 4 / Board 5 */
for(const mode of['arena','board4','rooftop']){
  const{sb,body,frame}=makeSb();
  load(sb,['js/fight-art.js','assets/board4-sprites/sprites-data.js',
    'assets/board4-background/board4-server-floor-bg-data.js',
    'assets/board4-story/story-images-data.js','js/cycle-fight.js',
    'js/flow-art.js','js/kling-frames.js','js/prop-sprites.js','js/motion-sprites.js',
    'assets/board5-background/bg-data.js','js/dev-fight.js']);
  counts={};
  const opened=mode==='arena'?sb.XtrixDevFight.open():
    mode==='board4'?sb.XtrixDevFight.openBoard4():
    sb.XtrixDevFight.openRooftop({});
  ok(opened===true,mode+' opens');
  ok((counts.fillRect||0)>10,mode+' open frame paints '+(counts.fillRect||0));
  ok((counts.drawImage||0)>0,mode+' open frame images '+(counts.drawImage||0));
  /* Board 4 story overlay must carry a real image (female key) */
  if(mode==='board4'){
    const img=walk(body).find(e=>e.tagName==='IMG');
    ok(!!(img&&img.src&&String(img.src).startsWith('data:image')),
      'board4 story image present');
    const nx=walk(body).find(e=>e.tagName==='BUTTON'&&e._text==='CONTINUE');
    if(nx){(nx.listeners.click||[]).forEach(ff=>ff({preventDefault(){}}));
      (nx.listeners.click||[]).forEach(ff=>ff({preventDefault(){}}));}
  }
  counts={};frame(3);
  ok((counts.fillRect||0)>10,mode+' loop frame paints '+(counts.fillRect||0));
}
const df=read('js/dev-fight.js'),idx=read('index.html'),sw=read('sw.js');
ok(df.includes("frame:ff(clamp(1-o.t/.38,0,1),8,9)"),'enemy getup rise frames');
ok(df.includes("frame:ff(clamp(1-o.t/.30,0,1),0,2)"),'female hurt fallback sheet');
ok(df.includes("return {name:e+'-walk',anchor:.5,frame:0}"),'stationary enforcer guard');
ok(df.includes('[780,1140,1440,980][i%4]'),'rooftop spawn slots');
ok(df.includes('ROOF.jumpVel=875'),'final gap jump');
ok(df.includes('sx0+1520-po*.4')&&df.includes('sx0+1180+po*.6'),'prop layout per roof');
ok(!df.includes('propShadow('),'no offset double shadows');
ok(df.includes('si<5&&!roofImg'),'phone roof no floating props');
ok(df.includes('var laneY=348+(438-348)*.62'),'trapped/phone on visual lane');
ok(df.includes('ty-62,12,62'),'trapped figure legs');
ok(df.includes("?.62:o.mode==='getup'?.82"),'kneel health bar height');
ok((df.match(/vignette grade/g)||[]).length===1,'single vignette');
ok(df.includes('contact shadow'),'prop shadow');
ok(df.includes('acH:150,ventH:132,cratesH:128,towerH:330,antennaH:342'),'prop heights');
ok(!df.includes('top+9,'),'structure bar offset');
ok(idx.includes('VERSION v237')&&idx.includes('>v237<'),'displays v237');
ok(sw.includes("CACHE='jack-in-v237'"),'sw v237');
ok(read('js/main.js').includes('dev-fight.js?v=237'),'lazy v237');
ok(read('js/devtools.js').includes('dev-fight.js?v=237'),'devtools lazy v237');
process.stdout.write('v237-prop-layout '+(n-f)+'/'+n+'\n');
process.exit(f?1:0);
