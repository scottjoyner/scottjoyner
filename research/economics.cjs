"use strict";
/* Integrated synthetic graph-workload allocation. Uses Lab 008 without modifying it. */
const {balancedFixture,indexedSolve,findPath,verifyProof}=require("../docs/adaptive-core.js");
const BUDGETS=[8,16,32,64], METHODS=["forward","reverse","bidirectional"];
const POLICIES=["uniform-forward","uniform-bidirectional","uniform-calibrated","priority-first","learned-allocation"];
const OPTIONS=[{method:"defer",cap:0},...BUDGETS.flatMap(cap=>METHODS.map(method=>({method,cap})))];
function calibration(){
  const tally=OPTIONS.map(o=>({...o,successes:0,count:0}));
  for(let seed=1201;seed<=1392;seed++){
    const g=balancedFixture(seed);
    for(const o of tally){o.count++;if(o.cap&&indexedSolve(g,o.cap,o.method).status==="PROVED")o.successes++;}
  }
  return tally;
}
function bestAt(tally,cap){
  return tally.filter(o=>o.cap===cap).sort((a,b)=>b.successes-a.successes||METHODS.indexOf(a.method)-METHODS.indexOf(b.method))[0];
}
function plan(tasks,budget,policy,tally){
  if(!POLICIES.includes(policy)||!Number.isInteger(budget)||budget<0)throw Error("invalid plan");
  if(policy.startsWith("uniform")){
    const cap=[0,...BUDGETS].filter(b=>b*tasks.length<=budget).at(-1);
    if(!cap)return tasks.map(()=>OPTIONS[0]);
    const method=policy==="uniform-forward"?"forward":policy==="uniform-bidirectional"?"bidirectional":bestAt(tally,cap).method;
    return tasks.map(()=>({method,cap}));
  }
  if(policy==="priority-first"){
    const out=tasks.map(()=>({...OPTIONS[0]}));
    let left=budget;
    for(const i of tasks.map((_,i)=>i).sort((a,b)=>tasks[b].priority-tasks[a].priority||a-b)){
      const cap=[0,...BUDGETS].filter(b=>b<=left).at(-1);
      out[i]=cap?{method:bestAt(tally,cap).method,cap}:OPTIONS[0];left-=cap;
    }
    return out;
  }
  // Exact multiple-choice knapsack on calibration success counts, not test outcomes.
  let dp=new Map([[0,{value:0,choices:[]}]]);
  for(const task of tasks){
    const next=new Map();
    for(const [used,prev] of dp)for(const o of tally){
      const cost=used+o.cap;if(cost>budget)continue;
      const value=prev.value+task.priority*o.successes;
      if(!next.has(cost)||value>next.get(cost).value)next.set(cost,{value,choices:[...prev.choices,{method:o.method,cap:o.cap}]});
    }
    dp=next;
  }
  return [...dp].sort((a,b)=>b[1].value-a[1].value||a[0]-b[0])[0][1].choices;
}
function execute(tasks,choices,budget){
  if(tasks.length!==choices.length||choices.reduce((s,o)=>s+o.cap,0)>budget)throw Error("reservation cap");
  const out={reserved:0,reads:0,lookups:0,proofEdges:0,proved:0,utility:0,deferred:0,unresolved:0,reachable:0,availableUtility:0,checks:0};
  const receipts=[];
  for(let i=0;i<tasks.length;i++){
    const task=tasks[i],o=choices[i],g=task.graph;
    const truth=findPath(g.edges,g.source,g.target)!==null;
    out.reachable+=Number(truth);if(truth)out.availableUtility+=task.priority;
    out.reserved+=o.cap;
    if(!o.cap){out.deferred++;receipts.push({id:task.id,method:o.method,cap:0,status:"DEFERRED",reads:0,lookups:0,proof:null,acquired:[]});continue;}
    const r=indexedSolve(g,o.cap,o.method);
    if(r.reads>o.cap||r.unique!==new Set(r.acquired).size||r.unique>r.reads)throw Error("retrieval accounting");
    out.checks+=3;
    const acquiredIds=new Set(r.acquired),acquired=g.edges.filter(e=>acquiredIds.has(e.id));
    if(acquired.length!==r.unique)throw Error("missing evidence");
    out.checks++;
    if(r.status==="PROVED"){
      if(!truth||!verifyProof(acquired,g.source,g.target,r.proof))throw Error("unverified proof");
      out.proved++;out.utility+=task.priority;out.proofEdges+=r.proof.length;
    }else{
      if(r.proof!==null)throw Error("unresolved proof");
      out.unresolved++;
    }
    out.checks++;
    out.reads+=r.reads;out.lookups+=r.lookups;
    receipts.push({id:task.id,method:o.method,cap:o.cap,status:r.status,reads:r.reads,lookups:r.lookups,proof:r.proof,acquired:r.acquired});
  }
  if(out.reads>out.reserved||out.reserved>budget||out.proved+out.deferred+out.unresolved!==tasks.length||out.utility>out.availableUtility)throw Error("batch invariant");
  out.checks+=4;
  return {metrics:out,receipts};
}
function tasksFor(batch,start){
  let x=(batch*12347+98761)>>>0;
  const next=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
  return Array.from({length:6},(_,i)=>{const seed=start+batch*6+i;return {id:"q"+seed,seed,priority:1+Math.floor(next()*5),graph:balancedFixture(seed)};});
}
function sweep(){
  const tally=calibration(),totals={},rows=[];let checks=0;
  for(let batch=0;batch<96;batch++){
    const tasks=tasksFor(batch,2001),metadata=tasks.map(({id,priority})=>({id,priority}));
    for(const budget of [48,96,192]){
      const row={batch,budget,policies:{}};
      for(const policy of POLICIES){
        const choices=plan(metadata,budget,policy,tally),{metrics:m}=execute(tasks,choices,budget);
        // The planner accepts only priorities and prior calibration, never test graphs.
        const again=plan(metadata.map(x=>({...x,truth:"masked"})),budget,policy,tally);
        if(JSON.stringify(again)!==JSON.stringify(choices))throw Error("planner leakage");
        checks+=1+m.checks;row.policies[policy]=m;
        const key=budget+":"+policy,t=totals[key]??(totals[key]=Object.fromEntries(Object.keys(m).map(k=>[k,0])));
        for(const k of Object.keys(m))t[k]+=m[k];
      }
      rows.push(row);
    }
  }
  return {kind:"synthetic_budgeted_verified_graph_workload",calibrationSeeds:[1201,1392],evaluationSeeds:[2001,2576],batchSize:6,batches:96,budgets:[48,96,192],calibration:tally,totals,checks,rows};
}
module.exports={calibration,plan,execute,tasksFor,sweep,POLICIES};
