"use strict";
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..')+'/';
let pass=0;const fail=[];function T(n,c){c?pass++:fail.push(n)}
const freed=fs.readFileSync(R+'js/freed.js','utf8');
const css=fs.readFileSync(R+'css/main.css','utf8');
T('chat row primary',/freedChatRow/.test(freed)&&/runner&gt;/.test(freed));
T('form fallback toggle',/freedFormToggle/.test(freed)&&/▤ FORM/.test(freed)&&/freed-form hidden/.test(freed));
T('chat saves pending',/saveSuggestionPayload\(chatSuggestion/.test(freed)&&/saved PENDING/.test(freed));
T('operator chat kind',/kind:'elevatorChat'/.test(freed));
T('skip in chat',/freedSkipChat/.test(freed));
T('matrix cli css',/\.freed-cli/.test(css)&&/scan|repeating-linear-gradient/.test(css)&&/caret-color:#46ff7a/.test(css));
T('guest no identity in chat payload',!/elevatorChat[\s\S]{0,200}email/.test(freed));
console.log(`elevator-cli ${pass}/${pass+fail.length}`);if(fail.length){console.error(fail);process.exit(1)}
