/* v334: Admin Console shows the game version clearly (D.L. 24 Dec 2026). */
"use strict";
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let n=0,f=0;const T=(m,c)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const html=fs.readFileSync(path.join(R,'admin.html'),'utf8');
const ver=fs.readFileSync(path.join(R,'js/version.js'),'utf8');
T('version badge under title',/<h1>XTRIX ADMIN CONSOLE<\/h1>\s*<p class="version" data-xtrix-version="label">VERSION<\/p>/.test(html));
T('badge styled visible',html.includes('.version{')&&html.includes('font-weight:700'));
T('no buried unlabeled span',!html.includes('<span data-xtrix-version></span>'));
T('single source v334',ver.includes("g.XTRIX_VERSION='v334'"));
T('label renders VERSION + number',ver.includes("'VERSION '"));
T('admin queries v334',!html.includes('?v=333')&&(html.match(/\?v=334/g)||[]).length===3);
console.log((n-f)+'/'+n+' v334-admin-version');process.exit(f?1:0);
