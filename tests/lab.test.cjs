"use strict";
const assert=require("node:assert/strict");
const {evaluate,summarize}=require("../docs/lab-core.js");
let count=0;
for(const mode of ["independent","clustered"])for(let seed=1;seed<=8;seed++){
const a=evaluate(seed,128,32,mode,5),b=evaluate(seed,128,32,mode,20),c=evaluate(seed,128,32,mode,128);
assert.equal(c.recall,1);assert.ok(a.recall<=b.recall+1e-12);assert.ok(b.recall>=b.rawRecall);assert.equal(b.retainedPayload,b.floatPayload+b.int8Payload);assert.deepEqual(b,evaluate(seed,128,32,mode,20));count+=5;
}
assert.throws(()=>evaluate(1,128,32,"unknown",20));assert.throws(()=>evaluate(1,128,32,"clustered",129));count+=2;
console.log(count+" retrieval algorithm assertions passed");
