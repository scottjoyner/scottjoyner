function median(values){if(!values.length)throw Error("Empty group");const s=[...values].sort((a,b)=>a-b),m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2;}

function summarize(rows,m){const options=rows.map(r=>{const o=r.options.find(x=>x.m===m);if(!o)throw Error("Missing shortlist");return o;});return {n:rows.length,exact:median(rows.map(r=>r.exact_ms)),rerank:median(options.map(o=>o.ms)),recall:options.reduce((s,o)=>s+o.recall,0)/options.length,minRecall:Math.min(...options.map(o=>o.recall)),setup:median(rows.map(r=>r.setup_ms))};}

function prng(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}

function dot(a,b){let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s;}

function normalize(a){const norm=Math.sqrt(dot(a,a));if(!norm)throw Error("Zero vector");return a.map(x=>x/norm);}

function generate(seed,n,d,mode){const rnd=prng(seed),noise=()=>rnd()+rnd()+rnd()+rnd()-2;const centers=Array.from({length:8},()=>normalize(Array.from({length:d},noise)));const vector=(i)=>normalize(Array.from({length:d},(_,j)=>mode==="clustered"?centers[i%8][j]+0.12*noise():noise()));return {vectors:Array.from({length:n},(_,i)=>vector(i)),queries:Array.from({length:16},(_,i)=>vector(i))};}

function quantize(v){return v.map(x=>Math.max(-127,Math.min(127,Math.round(127*x))));}

function rank(scores,k){return scores.map((score,id)=>({id,score})).sort((a,b)=>b.score-a.score||a.id-b.id).slice(0,k).map(x=>x.id);}

function evaluate(seed,n,d,mode,m){if(!Number.isInteger(seed)||!Number.isInteger(n)||!Number.isInteger(d)||!Number.isInteger(m)||n<5||n>4096||d<2||d>128||m<5||m>n||!["independent","clustered"].includes(mode))throw Error("Invalid experiment");const {vectors,queries}=generate(seed,n,d,mode),qv=vectors.map(quantize);let hits=0,rawHits=0;const cases=[];for(const q of queries){const scores=vectors.map(v=>dot(v,q)),truth=rank(scores,5),qq=quantize(q),approx=qv.map(v=>dot(v,qq)),candidates=rank(approx,m),raw=rank(approx,5),refined=candidates.map(id=>({id,score:scores[id]})).sort((a,b)=>b.score-a.score||a.id-b.id).slice(0,5).map(x=>x.id);const h=refined.filter(id=>truth.includes(id)).length;hits+=h;rawHits+=raw.filter(id=>truth.includes(id)).length;cases.push({truth,raw,refined,hits:h});}return {queries:queries.length,recall:hits/(queries.length*5),rawRecall:rawHits/(queries.length*5),floatPayload:n*d*4,int8Payload:n*d,retainedPayload:n*d*5,cases};}
if(typeof module!=="undefined")module.exports={median,summarize,evaluate};
