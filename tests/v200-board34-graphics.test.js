"use strict";
/* v200: Board 3/4 graphics blank on phone. Real headless frames
   (arena, Board 3, Board 4, Board 5) with real art globals and a
   counting canvas, plus version/SW/story-key invariants. */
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
/* Board 3 frame */
{
  const{sb,body,frame}=makeSb();
  load(sb,['js/capabilities.js','js/runner-engine.js','js/board3-art.js',
    'js/prop-sprites.js','js/runner-sprites.js','js/npc-sprites.js',
    'js/cycle-sprites.js','js/motion-sprites.js','js/runner-anim.js',
    'js/board3-grates.js','js/board3-door.js','js/board3.js']);
  ok(!!sb.XTRIX_BOARD3_ART,'board3 art global');
  sb.XtrixBoard3.open();
  const b=walk(body).find(e=>e.tagName==='BUTTON'&&
    e.textContent.includes('FLOOR 1'));
  ok(!!b,'board3 floor button');
  (b.listeners.click||[]).forEach(ff=>ff({preventDefault(){}}));
  counts={};frame(3);
  ok((counts.drawImage||0)>10,'board3 frame draws images '+(counts.drawImage||0));
  ok((counts.fillRect||0)>5,'board3 frame paints');
}
/* Fight boards: arena / Board 4 / Board 5 */
for(const mode of['arena','board4','rooftop']){
  const{sb,body,frame}=makeSb();
  load(sb,['js/fight-art.js','assets/board4-sprites/sprites-data.js',
    'assets/board4-background/board4-server-floor-bg-data.js',
    'assets/board4-story/story-images-data.js','js/cycle-fight.js',
    'js/flow-art.js','js/prop-sprites.js','js/motion-sprites.js',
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
/* Version + SW invariants */
const idx=read('index.html'),sw=read('sw.js');
ok(idx.includes('VERSION v200')&&idx.includes('>v200<'),'displays v200');
ok(sw.includes("CACHE='jack-in-v200'"),'sw cache v200');
const all=idx+read('js/main.js')+read('js/devtools.js')+
  read('js/dev-fight.js')+read('js/board2.js')+read('js/board3.js');
ok(!/\?v=(?!200\b)\d+/.test(all),'every asset query v200');
ok(sw.includes('caches.open(CACHE)')&&!sw.includes('caches.match('),
  'sw current cache only');
ok(sw.includes('isBoardArt')&&sw.includes('cacheFirst=isAsset&&!isBoardArt'),
  'board art network-first');
ok(read('js/main.js').includes('controllerchange'),'sw update reload');
const story=read('assets/board4-story/story-images-data.js');
ok(story.includes('board4-v2-02-writing-code-female'),'female story key exists');
console.log(`v200 ${n-f}/${n}`);process.exit(f?1:0);
