"use strict";
const assert=require("node:assert/strict");
const fixtures=require("../docs/graph-fixtures.js");
const {solve}=require("../docs/graph-core.js");
let count=0;
for(const f of fixtures){const total=f.records.reduce((s,r)=>s+r.cost,0);for(const policy of ["fixed","diverse"]){assert.equal(solve(f,total,policy).status,f.expected);count++;for(let b=0;b<=total;b++){const x=solve(f,b,policy);assert.ok(x.spent<=b);assert.equal(new Set(x.selected).size,x.selected.length);assert.ok(x.remaining===0||x.status==="UNRESOLVED");assert.equal(x.remaining+x.selected.length,f.records.length);assert.deepEqual(x,solve(f,b,policy));count+=5;}}}
assert.throws(()=>solve(fixtures[0],-1,"fixed"));assert.throws(()=>solve(fixtures[0],1,"invalid"));count+=2;
console.log(count+" evidence lab assertions passed");
