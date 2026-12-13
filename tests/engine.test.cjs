"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),cp=require("node:child_process");
const engine=require("../engine/index.cjs");
const sample=require("../examples/engine-request.json");
let checks=0;
const check=(fn)=>{fn();checks++;};
const copy=x=>JSON.parse(JSON.stringify(x));
const receipt=engine.run(sample);
check(()=>assert.equal(receipt.metrics.proved,2));
check(()=>assert.equal(receipt.metrics.utility,7));
check(()=>assert.equal(receipt.metrics.unresolved,1));
check(()=>assert.equal(receipt.metrics.deferred,0));
check(()=>assert.deepEqual(engine.verify(sample,receipt),{valid:true,reason:"MATCHED_REPLAY"}));
for(const mutate of [r=>r.metrics.utility++,r=>r.receipts[0].proof.reverse(),r=>r.receipts[0].acquired.push("fake"),r=>r.receipts[0].reads++,r=>r.requestSha256="0".repeat(64),r=>r.receipts[0].status="UNRESOLVED",r=>r.calibrationSha256="0".repeat(64)]){
  const r=copy(receipt);mutate(r);check(()=>assert.equal(engine.verify(sample,r).valid,false));
}
for(const mutate of [x=>x.tasks.push(x.tasks[0]),x=>x.tasks[0].graph.edges.push(x.tasks[0].graph.edges[0]),x=>x.tasks[0].graph.edges[0].to="MISSING",x=>x.tasks[0].graph.source=x.tasks[0].graph.target,x=>x.budget=-1,x=>x.tasks[0].priority=0,x=>x.policy="unknown"]){
  const x=copy(sample);mutate(x);check(()=>assert.throws(()=>engine.run(x)));
}
for(const policy of ["uniform-forward","uniform-bidirectional","uniform-calibrated","priority-first","learned-allocation"]){
  for(const budget of [0,8,24,96]){
    const x={...sample,policy,budget},r=engine.run(x);
    check(()=>assert.ok(r.metrics.reads<=r.metrics.reserved&&r.metrics.reserved<=budget));
    check(()=>assert.ok(engine.verify(x,r).valid));
    check(()=>assert.equal(r.metrics.proved+r.metrics.unresolved+r.metrics.deferred,x.tasks.length));
  }
}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"verified-graph-test-"));
try{
  const request=path.join(tmp,"request.json"),output=path.join(tmp,"receipt.json"),cli=path.resolve(__dirname,"../engine/cli.cjs");
  fs.writeFileSync(request,JSON.stringify(sample));
  const out=cp.execFileSync(process.execPath,[cli,"run",request]);
  fs.writeFileSync(output,out);
  check(()=>assert.deepEqual(JSON.parse(out),receipt));
  check(()=>assert.equal(JSON.parse(cp.execFileSync(process.execPath,[cli,"verify",request,output],{encoding:"utf8"})).valid,true));
  const bad=copy(receipt);bad.metrics.utility=999;fs.writeFileSync(output,JSON.stringify(bad));
  check(()=>assert.equal(cp.spawnSync(process.execPath,[cli,"verify",request,output]).status,1));
  check(()=>assert.equal(cp.spawnSync(process.execPath,[cli,"run",path.join(tmp,"missing")]).status,2));
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
console.log("ENGINE_RECEIPT "+JSON.stringify({checks,example:receipt.metrics,version:engine.VERSION}));
