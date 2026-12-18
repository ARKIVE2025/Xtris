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
// v166 once-only + guided sequence (D.L. Dec 18)
const game=fs.readFileSync(R+'js/game.js','utf8');
const save=fs.readFileSync(R+'js/save.js','utf8');
const op=fs.readFileSync(R+'backend/operator/functions/lib/operator.js','utf8');
T('asked flag persists in save',/cleanFlags/.test(save)&&/setFlag/.test(save)&&/flag:flag/.test(save));
T('flag cloud-merged',/flags:flags/.test(freed));
T('feedback ride gated by asked flag',/feedbackRide[\s\S]{0,300}elevatorFeedbackAsked/.test(game));
T('only L3 to L4 ride',/toId===4&&LV\.id===3/.test(game));
T('mark asked on open',/markFeedbackAsked\(\)/.test(freed));
const topics=['controls','agent','clarity','difficulty','bugs','improvement'];
T('guided topics in order',topics.every((x,i)=>freed.indexOf("topic:'"+x+"'")>=0&&(i===0||freed.indexOf("topic:'"+x+"'")>freed.indexOf("topic:'"+topics[i-1]+"'"))));
T('guided follow-up short answer',/text\.length<15&&!guided\.followed/.test(freed));
T('summary saved once',/guidedSummary\(guided\.answers\)/.test(freed)&&/summary saved PENDING/.test(freed));
T('partial save on skip',/Skipping mid-sequence/.test(freed));
T('backend guided prompt',/GUIDED sequence/.test(op)&&/terminal leads/.test(op));
T('backend guided validation',/"guided"/.test(op)&&/topics\.includes\(g\.topic\)/.test(op));
console.log(`elevator-cli-guided ${pass}/${pass+fail.length}`);if(fail.length){console.error(fail);process.exit(1)}
