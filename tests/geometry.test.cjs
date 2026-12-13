"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {linearCKA,synthetic,validateGeometry}=require("../docs/geometry-core.js");
const raw=fs.readFileSync(path.join(__dirname,"../docs/geometry-data.js"),"utf8");
const d=JSON.parse(raw.trim().replace(/^const GEOMETRY_DATA = /,"").replace(/;$/,""));
const checks=validateGeometry(d);let n=0;
for(const angle of [0,15,45,90,135,180,270,360]){const r=synthetic(angle,1,0);assert.ok(Math.abs(r.cka-1)<1e-12);assert.ok(Math.abs(linearCKA(r.x,r.y.map(row=>row.map(v=>7*v+4)))-1)<1e-12);n+=2;}
assert.ok(synthetic(45,8,0).cka<.85);assert.ok(synthetic(45,1,2).cka<.5);n+=2;
const a=synthetic(0,1,0).x;assert.ok(Math.abs(linearCKA(a,a)-1)<1e-12);n++;
for(const bad of [[[1,2]],[[1,1],[1,1]],[[1,2],[3]]]){assert.throws(()=>linearCKA(bad,bad));n++;}
console.log(checks.length+" data checks and "+n+" mathematical assertions passed");
