"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),cp=require("node:child_process");
const {openStore}=require("../engine/store.cjs"),engine=require("../engine/index.cjs");
const {balancedFixture,indexedSolve,prepareIndexedGraph}=require("../docs/adaptive-core.js");
const sample=require("../examples/engine-request.json");
let checks=0;
const check=fn=>{fn();checks++;};
let parity=0;
for(let seed=3001;seed<=3032;seed++){
  const g=balancedFixture(seed),prepared=prepareIndexedGraph(g.edges);
  for(const method of ["forward","reverse","bidirectional"])for(const budget of [0,8,16,32,64]){
    check(()=>assert.deepEqual(prepared(g,budget,method),indexedSolve(g,budget,method)));parity++;
  }
}
const root=fs.mkdtempSync(path.join(os.tmpdir(),"verified-graph-store-"));
try{
  const store=openStore(root,2),graph=sample.tasks[0].graph,key=store.put(graph);
  check(()=>assert.equal(store.put(graph),key));
  check(()=>assert.equal(fs.readdirSync(root).length,1));
  const request={schema:1,policy:sample.policy,budget:sample.budget,tasks:sample.tasks.map(t=>({id:t.id,priority:t.priority,snapshot:key,source:t.graph.source,target:t.graph.target}))};
  const expected=engine.run(sample),first=store.run(request);
  check(()=>assert.deepEqual(first,expected));
  check(()=>assert.deepEqual(store.stats(),{builds:1,hits:2,evictions:0,entries:1,capacity:2}));
  check(()=>assert.deepEqual(store.run(request),first));
  check(()=>assert.equal(store.stats().builds,1));
  check(()=>assert.equal(store.stats().hits,5));
  check(()=>assert.equal(store.verify(request,first).valid,true));
  check(()=>assert.equal(store.stats().hits,8));
  const restarted=openStore(root,2);
  check(()=>assert.deepEqual(restarted.run(request),first));
  check(()=>assert.equal(restarted.stats().builds,1));
  const cli=path.resolve(__dirname,"../engine/cli.cjs"),file=path.join(root,"request.json"),receipt=path.join(root,"receipt.json");
  fs.writeFileSync(file,JSON.stringify(request));fs.writeFileSync(receipt,JSON.stringify(first));
  check(()=>assert.deepEqual(JSON.parse(cp.execFileSync(process.execPath,[cli,"run-stored",root,file])),first));
  check(()=>assert.equal(JSON.parse(cp.execFileSync(process.execPath,[cli,"verify-stored",root,file,receipt])).valid,true));
  const altered={...graph,edges:[...graph.edges,{id:"new",from:"D",to:"C"}]},key2=store.put(altered);
  check(()=>assert.notEqual(key2,key));
  check(()=>assert.equal(store.load(key).edges.length,graph.edges.length));
  const r2={...request,tasks:request.tasks.map(t=>({...t,snapshot:key2}))};
  check(()=>assert.equal(store.run(r2).metrics.proved,3));
  check(()=>assert.equal(store.verify(r2,first).valid,false));
  const key3=store.put({...graph,edges:graph.edges.slice(0,1)});
  store.run({...request,tasks:request.tasks.map(t=>({...t,snapshot:key3}))});
  check(()=>assert.equal(store.stats().evictions,1));
  store.run(request);check(()=>assert.equal(store.stats().builds,4));
  check(()=>assert.throws(()=>store.load("../invalid")));
  check(()=>assert.throws(()=>store.put({...graph,edges:[...graph.edges,graph.edges[0]]})));
  fs.writeFileSync(path.join(root,key+".json"),"{}");
  check(()=>assert.throws(()=>store.run(request)));
  check(()=>assert.throws(()=>store.put(graph)));
  check(()=>assert.equal(store.verify(request,first).valid,false));
  check(()=>assert.ok(!fs.readdirSync(root).some(n=>n.startsWith(".tmp-"))));
  console.log("STORE_RECEIPT "+JSON.stringify({checks,parity,initialQueries:9,indexBuilds:1,indexHits:8,restartParity:true,version:engine.VERSION}));
}finally{fs.rmSync(root,{recursive:true,force:true});}
