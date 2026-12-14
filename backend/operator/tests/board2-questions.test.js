"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const B2=require("../functions/lib/board2-questions");
const {createHandler,SYSTEM_PROMPT}=require("../functions/lib/operator");

function mockRes(){return {statusCode:null,body:null,headers:{},
  status(c){this.statusCode=c;return this;},set(k,v){this.headers[k]=v;return this;},
  json(b){this.body=b;return this;},send(b){this.body=b;return this;}};}
function mockReq(body){return {method:"POST",body,ip:"203.0.113.9",
  headers:{origin:"https://arkive2025.github.io","content-type":"application/json"}};}

test("payload: program and nonce only",()=>{
  assert.equal(B2.validateBoard2Payload({kind:"board2Questions",program:"files",nonce:"abc12345"}).ok,true);
  assert.equal(B2.validateBoard2Payload({kind:"board2Questions",program:"build",nonce:"abc12345"}).ok,false);
  assert.equal(B2.validateBoard2Payload({kind:"board2Questions",program:"files",nonce:"abc12345",prompt:"hi"}).ok,false);
  assert.equal(B2.validateBoard2Payload({kind:"board2Questions",program:"files",nonce:"x"}).ok,false);
});

test("questions: mission wording passes, answers and code never do",()=>{
  const out=B2.validateQuestions("terminal",JSON.stringify([
    {id:"terminal-1",question:"I lost your position in this dark corridor. What do you enter to show me where you are standing?"},
    {id:"terminal-3",question:"The ship folder is ahead, so why not cd ship?"},
    {id:"terminal-4",question:"Read the log? And also the manifest?"},
    {id:"unknown",question:"This unknown step should never be returned?"},
    {id:"terminal-1",question:"A duplicate location question should not replace the first?"}
  ]));
  assert.deepEqual(Object.keys(out),["terminal-1"]);
  const code=B2.validateQuestions("code",[
    {id:"code-2",question:"There is no way out yet. Which line creates the door?"},
    {id:"code-5",question:"The door needs width 160px, right?"},
    {id:"code-1",question:"Put <h1>SIGNAL</h1> on the wall?"}
  ]);
  assert.deepEqual(Object.keys(code),["code-2"]);
  assert.deepEqual(B2.validateQuestions("files","not json"),{});
});

test("every allowlisted step has a mission, Capability none",()=>{
  assert.equal(Object.values(B2.PROGRAMS).flat().length,16);
  assert.equal(B2.PROGRAMS.build,undefined);
  assert.match(B2.BOARD2_SYSTEM,/Mission first/);
  assert.match(B2.BOARD2_SYSTEM,/Not a quiz/);
});

test("handler: one batched call, validated questions only",async()=>{
  let calls=0,upstream=null;
  const handler=createHandler({getApiKey:()=>"test-key-not-real",
    fetchImpl:async(url,opts)=>{calls++;upstream=JSON.parse(opts.body);
      return {ok:true,status:200,json:async()=>({choices:[{message:{content:JSON.stringify([
        {id:"files-1",question:"The manifest is somewhere in this archive and time is short. Which folder door do you open?"},
        {id:"files-5",question:"Copy the manifest to backups, yes?"}
      ])}}]})};}});
  const res=mockRes();
  await handler(mockReq({kind:"board2Questions",program:"files",nonce:"run12345"}),res);
  assert.equal(calls,1);
  assert.equal(res.statusCode,200);
  assert.deepEqual(Object.keys(res.body.questions),["files-1"]);
  assert.match(upstream.messages[0].content,/Mission first/);
  assert.doesNotMatch(JSON.stringify(upstream),/test-key-not-real/);
});

test("operator canon: caught is a penalty, not the end",()=>{
  assert.match(SYSTEM_PROMPT,/back a floor/);
  assert.doesNotMatch(SYSTEM_PROMPT,/touch ends the dive/);
});
