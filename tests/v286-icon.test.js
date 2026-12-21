const fs=require('fs'),assert=require('assert');let n=0;const ok=(c,m)=>{assert(c,m);n++};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),man=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
ok(idx.includes('VERSION v286'),'version');ok(sw.includes("jack-in-v286"),'cache');
ok(!idx.includes('icon-192.png')&&!idx.includes('apple-touch-icon.png'),'old png refs gone');
ok(idx.includes('assets/icon.svg')&&idx.includes('assets/icon-192.svg')&&idx.includes('assets/icon-512.svg')&&idx.includes('assets/apple-touch-icon.svg'),'icon refs');
ok(man.icons.length===3&&man.icons.every(i=>i.src.endsWith('.svg')),'manifest svg icons');
for(const [f,s] of [['assets/icon.svg',512],['assets/icon-512.svg',512],['assets/icon-192.svg',192],['assets/apple-touch-icon.svg',180]]){const t=fs.readFileSync(f,'utf8');ok(t.includes(`width="${s}"`)&&t.includes('data:image/png;base64,iVBOR'),f);}
ok(!sw.includes('icon-192.png')&&sw.includes('assets/icon-512.svg'),'sw precache');
console.log(`v286-icon ${n}/${n}`);
