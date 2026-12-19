"use strict";
/* v210: Board 5 background reverted to old v196 single skyline.
   Cliff v201 painted sky/deck/facade layers were overwritten
   after v201. Real headless rooftop frame must draw all 3. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
let counts={},drawnSrcs=new Set();
function ctx2d(){return new Proxy({},{get:(t,k)=>{
  if(k in t)return t[k];
  if(k==='measureText')return()=>({width:80});
  if(String(k).startsWith('create'))return()=>({addColorStop(){}});
  return(...a)=>{counts[k]=(counts[k]||0)+1;
  if(k==='drawImage'&&a[0]&&a[0]._src)drawnSrcs.add(String(a[0]._src).length)};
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
  counts={};drawnSrcs=new Set();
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
  if(mode==='rooftop'){
    const bg=sb.XTRIX_BOARD5_BG;
    ok(bg&&typeof bg==='object'&&bg.sky&&bg.deck&&bg.facade,
      'v201 sky/deck/facade layers present');
    const lens=[bg.sky,bg.deck,bg.facade].map(x=>x.length);
    ok(lens.every(l=>drawnSrcs.has(l)),
      'rooftop frame draws sky+deck+facade '+lens+' drawn '+[...drawnSrcs]);
  }
}
const idx=read('index.html'),sw=read('sw.js');
ok(idx.includes('VERSION v210')&&idx.includes('>v210<'),'displays v210');
ok(sw.includes("CACHE='jack-in-v210'"),'sw cache v210');
const all=idx+read('js/main.js')+read('js/devtools.js')+
  read('js/dev-fight.js')+read('js/board2.js')+read('js/board5.js')+
  read('js/kling-frames.js');
ok(!/\?v=(?!210\b)\d+/.test(all),'every asset query v210');
ok(read('js/dev-fight.js').includes('U.S.artRunner'),'kling preload reads U.S');
ok(!read('js/dev-fight.js').includes('var kg=S.artRunner'),'no undefined S in open');
const df=read('js/dev-fight.js'),bgf=read('assets/board5-background/bg-data.js');
ok(bgf.includes('Board 5 background v201'),'bg asset is Cliff v201');
ok((bgf.match(/data:image\/webp/g)||[]).length===3,'3 webp layers');
ok(df.includes('deckTop:320,deckBot:452'),'v201 deck geometry');
ok(df.includes('U.roofBg.deck')&&df.includes('U.roofBg.facade'),'deck+facade wired');
ok(df.includes('348+(o.y-348)*.62'),'visual lane compression');
ok(df.includes('thick front lip'),'thick lip');
ok(df.includes("bg-data.js?v=210"),'bg lazy v210');
console.log(`v210 ${n-f}/${n}`);process.exit(f?1:0);
