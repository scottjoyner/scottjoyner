"use strict";
const {createHash}=require("node:crypto");
const {isDeepStrictEqual}=require("node:util");
const {indexedSolve,verifyProof,prepareIndexedGraph}=require("../docs/adaptive-core.js");
const {calibration,plan,POLICIES}=require("../research/economics.cjs");
const VERSION="0.2.0";
const LIMITS=Object.freeze({tasks:32,nodes:512,edges:4096,budget:2048,priority:1000});
const id=x=>typeof x==="string"&&/^[A-Za-z0-9_.:-]{1,80}$/.test(x);
const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
const digest=x=>createHash("sha256").update(JSON.stringify(x),"utf8").digest("hex");
function normalizeGraph(g){
  if(!g||!Array.isArray(g.nodes)||!Array.isArray(g.edges)||g.nodes.length<2||g.nodes.length>LIMITS.nodes||g.edges.length>LIMITS.edges||!g.nodes.every(id)||new Set(g.nodes).size!==g.nodes.length)throw Error("invalid graph");
  const nodes=new Set(g.nodes),ids=new Set();
  if(!nodes.has(g.source)||!nodes.has(g.target)||g.source===g.target)throw Error("distinct known query endpoints required");
  const edges=g.edges.map(e=>{
    if(!e||!id(e.id)||ids.has(e.id)||!nodes.has(e.from)||!nodes.has(e.to))throw Error("invalid or duplicate edge");
    ids.add(e.id);return {id:e.id,from:e.from,to:e.to};
  });
  return {source:g.source,target:g.target,nodes:[...g.nodes],edges};
}
function normalizeRequest(x){
  if(!x||x.schema!==1||!POLICIES.includes(x.policy)||!int(x.budget,0,LIMITS.budget)||!Array.isArray(x.tasks)||x.tasks.length<1||x.tasks.length>LIMITS.tasks)throw Error("invalid request");
  const ids=new Set(),tasks=x.tasks.map(t=>{
    if(!t||!id(t.id)||ids.has(t.id)||!int(t.priority,1,LIMITS.priority))throw Error("invalid or duplicate task");
    ids.add(t.id);return {id:t.id,priority:t.priority,graph:normalizeGraph(t.graph)};
  });
  return {schema:1,policy:x.policy,budget:x.budget,tasks};
}
let cachedCalibration;
function prior(){
  if(!cachedCalibration)cachedCalibration=calibration();
  return cachedCalibration;
}
function runInternal(request,solver=indexedSolve){
  const x=normalizeRequest(request),table=prior();
  const choices=plan(x.tasks.map(({id,priority})=>({id,priority})),x.budget,x.policy,table);
  const metrics={reserved:0,reads:0,lookups:0,proved:0,unresolved:0,deferred:0,utility:0};
  const receipts=x.tasks.map((t,i)=>{
    const o=choices[i];metrics.reserved+=o.cap;
    let r={status:"DEFERRED",reads:0,lookups:0,proof:null,acquired:[]};
    if(o.cap)r=solver(t.graph,o.cap,o.method);
    const set=new Set(r.acquired),edges=t.graph.edges.filter(e=>set.has(e.id));
    if(r.reads>o.cap||set.size!==r.acquired.length||edges.length!==set.size||set.size>r.reads)throw Error("evidence accounting");
    if(r.status==="PROVED"){
      if(!verifyProof(edges,t.graph.source,t.graph.target,r.proof))throw Error("invalid proof");
      metrics.proved++;metrics.utility+=t.priority;
    }else if(r.status==="UNRESOLVED"&&r.proof===null)metrics.unresolved++;
    else if(r.status==="DEFERRED"&&r.proof===null)metrics.deferred++;
    else throw Error("unexpected result");
    metrics.reads+=r.reads;metrics.lookups+=r.lookups;
    return {id:t.id,graphSha256:digest(t.graph),method:o.method,cap:o.cap,status:r.status,reads:r.reads,lookups:r.lookups,proof:r.proof,acquired:r.acquired};
  });
  if(metrics.reads>metrics.reserved||metrics.reserved>x.budget)throw Error("budget invariant");
  return {schema:1,engineVersion:VERSION,requestSha256:digest(x),calibrationSha256:digest(table),policy:x.policy,budget:x.budget,metrics,receipts};
}
/* Independent directed-chain check plus deterministic replay of the entire execution.
   The caller supplies the trusted request; receipt digests alone provide no authentication. */
function verifyInternal(request,receipt,solver=indexedSolve){
  try{
    const x=normalizeRequest(request);
    if(!receipt||receipt.requestSha256!==digest(x)||!Array.isArray(receipt.receipts)||receipt.receipts.length!==x.tasks.length)return {valid:false,reason:"REQUEST_OR_RECEIPT_MISMATCH"};
    for(let i=0;i<x.tasks.length;i++){
      const task=x.tasks[i],r=receipt.receipts[i];
      if(!r||r.id!==task.id||r.graphSha256!==digest(task.graph)||!Array.isArray(r.acquired))return {valid:false,reason:"TASK_MISMATCH"};
      const set=new Set(r.acquired),edges=task.graph.edges.filter(e=>set.has(e.id));
      if(set.size!==r.acquired.length||edges.length!==set.size)return {valid:false,reason:"UNKNOWN_OR_DUPLICATE_EVIDENCE"};
      if(r.status==="PROVED"&&!verifyProof(edges,task.graph.source,task.graph.target,r.proof))return {valid:false,reason:"INVALID_PATH"};
    }
    return isDeepStrictEqual(runInternal(x,solver),receipt)?{valid:true,reason:"MATCHED_REPLAY"}:{valid:false,reason:"REPLAY_MISMATCH"};
  }catch{return {valid:false,reason:"INVALID_INPUT"};}
}
function run(request){return runInternal(request);}
function verify(request,receipt){return verifyInternal(request,receipt);}
function createSession(maxEntries=16){
  if(!int(maxEntries,1,64))throw Error("invalid cache capacity");
  const cache=new Map();
  let builds=0,hits=0,evictions=0;
  function solver(g,budget,policy){
    const key=digest({nodes:g.nodes,edges:g.edges});
    let prepared=cache.get(key);
    if(prepared){hits++;cache.delete(key);}
    else{
      builds++;prepared=prepareIndexedGraph(g.edges);
      if(cache.size===maxEntries){cache.delete(cache.keys().next().value);evictions++;}
    }
    cache.set(key,prepared);
    return prepared(g,budget,policy);
  }
  return Object.freeze({run:request=>runInternal(request,solver),verify:(request,receipt)=>verifyInternal(request,receipt,solver),stats:()=>({builds,hits,evictions,entries:cache.size,capacity:maxEntries})});
}
module.exports={VERSION,LIMITS,normalizeGraph,normalizeRequest,run,verify,createSession};
