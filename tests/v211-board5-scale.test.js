"use strict";
/* v211: Board 5 scale (D.L. screenshot) — enforcers giant vs
   downed Runner, props tiny. One 168 human height, gentler
   depth scale, downed body length matched, alpha-trimmed props
   drawn at visible human-relative heights, feet on deck. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..')+'/';
const read=f=>fs.readFileSync(R+f,'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
let counts={},drawnSrcs=new Set(),drawCalls=[];
function ctx2d(){return new Proxy({},{get:(t,k)=>{
  if(k in t)return t[k];
  if(k==='measureText')return()=>({width:80});
  if(k==='getImageData')return(x,y,w,h)=>{const d=new Uint8ClampedArray(w*h*4);
    for(let yy=Math.floor(h*.25);yy<Math.floor(h*.75);yy++)
      for(let xx=Math.floor(w*.1);xx<Math.floor(w*.9);xx++)
        d[(yy*w+xx)*4+3]=255;
    return{data:d}};
  if(String(k).startsWith('create'))return()=>({addColorStop(){}});
  return(...a)=>{counts[k]=(counts[k]||0)+1;
  if(k==='drawImage'){drawCalls.push(a);if(a[0]&&a[0]._src)drawnSrcs.add(String(a[0]._src).length)}};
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
    XtrixSfx:{play(){},buzz(){},preloadFight(){}},
    XTRIX_ROOFTOP_SPRITES:{'roof-ac-unit':'data:ac','roof-vent':'data:vent',
      'roof-crates':'data:crates','roof-water-tower':'data:tower',
      'roof-antenna':'data:antenna','roof-parapet':'data:parapet'}};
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
  counts={};drawnSrcs=new Set();drawCalls=[];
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
    /* v211 props: trimmed content drawn at visible height, base 356 */
    const propDraws=drawCalls.filter(a=>a.length===9&&a[0]&&
      ['data:ac','data:vent','data:crates','data:tower'].includes(a[0]._src));
    const bySrc={};propDraws.forEach(a=>bySrc[a[0]._src]=a);
    const want={'data:ac':150,'data:vent':132,'data:crates':128,'data:tower':330};
    for(const k in want){const a=bySrc[k];
      ok(!!a,k+' prop drawn');
      if(a){ok(a[8]===want[k],k+' visible height '+a[8]+' want '+want[k]);
        ok(a[6]+a[8]===356,k+' base on deck '+(a[6]+a[8]));
        ok(a[4]<450,k+' source alpha-trimmed h='+a[4]);}}
  }
}
const idx=read('index.html'),sw=read('sw.js');
ok(idx.includes('VERSION v211')&&idx.includes('>v211<'),'displays v211');
ok(sw.includes("CACHE='jack-in-v211'"),'sw cache v211');
const all=idx+read('js/main.js')+read('js/devtools.js')+
  read('js/dev-fight.js')+read('js/board2.js')+read('js/board5.js')+
  read('js/kling-frames.js');
ok(!/\?v=(?!211\b)\d+/.test(all),'every asset query v211');
ok(read('js/dev-fight.js').includes('U.S.artRunner'),'kling preload reads U.S');
ok(!read('js/dev-fight.js').includes('var kg=S.artRunner'),'no undefined S in open');
const df=read('js/dev-fight.js');
ok(df.includes('var h=(S.rooftop?168:234)*ds;'),'one 168 human height Board 5');
ok(df.includes('return rooftop?.95+t*.08:.88+t*.18;'),'gentler rooftop depth scale');
ok(!df.includes('S.rooftop?180:234'),'no 180 giant scale');
ok(df.includes("(o.mode==='down'||o.mode==='dead')?1.18:1"),'downed body length matched');
ok(df.includes('acH:150,ventH:132,cratesH:128,towerH:330,antennaH:342'),'prop visible heights');
ok(df.includes('im._trim'),'alpha-trim prop drawing');
ok(df.includes('348+(o.y-348)*.62'),'feet lane on deck unchanged');
ok(df.includes('deckTop:320,deckBot:452'),'deck geometry unchanged');
console.log(`v211 ${n-f}/${n}`);process.exit(f?1:0);
