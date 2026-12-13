"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {plan,execute,calibration,tasksFor,sweep}=require("../research/economics.cjs");
const result=sweep();
assert.equal(result.rows.length,288);
assert.ok(result.calibrationSeeds[1]<result.evaluationSeeds[0]);
const tally=calibration();
assert.ok(tally.every(x=>x.count===192&&x.successes>=0&&x.successes<=x.count));
const tasks=tasksFor(0,2001),meta=tasks.map(({id,priority})=>({id,priority}));
assert.ok(plan(meta,0,"learned-allocation",tally).every(o=>o.cap===0));
assert.throws(()=>execute(tasks,tasks.map(()=>({method:"bidirectional",cap:64})),48));
assert.throws(()=>plan(meta,-1,"learned-allocation",tally));
const demo=execute(tasks,plan(meta,96,"learned-allocation",tally),96);
assert.equal(demo.receipts.length,6);
const summary={...result};delete summary.rows;
const saved=path.join(__dirname,"../docs/economics-results.json");
if(fs.existsSync(saved)){const receipt=JSON.parse(fs.readFileSync(saved,"utf8"));assert.deepEqual(receipt.result,summary);}
console.log("ECONOMICS_RECEIPT "+JSON.stringify(summary));
if(process.argv.includes("--rows"))console.log(JSON.stringify(result));
