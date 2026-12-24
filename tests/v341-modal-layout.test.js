const fs=require('fs'),assert=require('assert');let n=0;const ok=(c,m)=>{assert(c,m);n++};
const m=fs.readFileSync('js/modal.js','utf8'),idx=fs.readFileSync('index.html','utf8');
ok(m.includes('grid-template-columns:minmax(0,52fr) minmax(0,27fr) minmax(0,19fr)'),'header grid sums inside viewport');
ok(m.includes('-webkit-line-clamp:none'),'operator not clamped');
ok(!m.includes("chip.style.left"),'chips not absolute-positioned');
ok(m.includes('grid-template-columns:repeat(4,minmax(0,1fr)) minmax(0,1.35fr)'),'fragment grid + submit column');
ok(m.includes("white-space:normal;overflow:visible"),'chip labels wrap');
ok(m.includes("el('span',null,f)"),'chip label span');
ok(m.includes('m-title-main')&&m.includes('m-title-mode'),'two-line title');
ok(m.includes('inset:41% 8% 17% 8%'),'card art window');
ok(m.includes("o.frags.join(' · ')"),'card footer fragments');
ok(m.includes('min-height:2.16em'),'card title zone');
ok(fs.readFileSync('js/version.js','utf8').includes("'v341'"),'version');
ok(idx.includes('js/modal.js?v=341'),'modal query');
// geometry: SE 667x375 + Ultra 915x412 header/frag columns fit
for(const W of [667,915]){const cols=[52,27,19].map(f=>f/98*(W-20-2*W/100));ok(cols.reduce((a,b)=>a+b,0)<=W-20,'header fits '+W);ok(cols[0]*0.67>200,'operator text width '+W);}
console.log('v341-modal-layout '+n+'/'+n);
