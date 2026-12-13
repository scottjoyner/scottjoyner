function rng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}

function target(x){return (x[0]>0?1:0)+(x[1]>0?2:0);}

function episode(rand,id,shift){const sign=()=>rand()<.5?-1:1;const mag=()=>1+Math.floor(rand()*5);const x=[sign()*mag(),sign()*mag(),(rand()<.5?-1:1)*mag()];if(shift){x[0]=Math.abs(x[0]);x[1]=rand()<.8?Math.abs(x[1]):-Math.abs(x[1]);}const truth=target(x);const attempted=rand()<.65?0:Math.floor(rand()*4);const proposed=rand()<.7?truth:(truth+1+Math.floor(rand()*3))%4;return {id,x,truth,attempted,proposed};}

function datasets(seed){const a=rng(seed*17+101),b=rng(seed*17+102),c=rng(seed*17+103);return {train:Array.from({length:24},(_,i)=>episode(a,"train:"+seed+":"+i,false)),test:Array.from({length:64},(_,i)=>episode(b,"test:"+seed+":"+i,false)),shift:Array.from({length:64},(_,i)=>episode(c,"shift:"+seed+":"+i,true))};}

function selectExamples(train,policy){if(!["raw","success","verified"].includes(policy))throw Error("unknown policy");const out=[];let rejected=0,corrected=0;for(const e of train){if(policy==="raw")out.push({id:e.id,x:e.x,label:e.attempted});else if(e.attempted===target(e.x))out.push({id:e.id,x:e.x,label:e.attempted});else if(policy==="verified"){if(e.proposed===target(e.x)){out.push({id:e.id,x:e.x,label:e.proposed});corrected++;}else rejected++;}}return {examples:out,rejected,corrected};}

function predict(w,x){let best=0,bestScore=-Infinity;for(let k=0;k<4;k++){const s=w[k][0]+x.reduce((v,z,j)=>v+z*w[k][j+1],0);if(s>bestScore){best=k;bestScore=s;}}return best;}

function fit(examples){const w=Array.from({length:4},()=>[0,0,0,0]);for(let epoch=0;epoch<12;epoch++)for(const e of examples){const p=predict(w,e.x);if(p!==e.label){const f=[1,...e.x];for(let j=0;j<f.length;j++){w[e.label][j]+=f[j];w[p][j]-=f[j];}}}return w;}

function evaluate(w,episodes){const correct=episodes.reduce((n,e)=>n+Number(predict(w,e.x)===e.truth),0);return {correct,total:episodes.length};}

function experiment(seed){const d=datasets(seed),ids=[...d.train,...d.test,...d.shift].map(e=>e.id);if(new Set(ids).size!==ids.length)throw Error("episode overlap");const policies={};for(const policy of ["raw","success","verified"]){const s=selectExamples(d.train,policy),w=fit(s.examples);if(policy!=="raw"&&s.examples.some(e=>e.label!==target(e.x)))throw Error("invalid label accepted");policies[policy]={examples:s.examples.length,corrected:s.corrected,rejected:s.rejected,standard:evaluate(w,d.test),shift:evaluate(w,d.shift)};}return {seed,policies,train:d.train.length,test:d.test.length,shift:d.shift.length};}

function sweep(){const rows=Array.from({length:64},(_,i)=>experiment(i+1)),totals={};let checks=0;for(const p of ["raw","success","verified"]){const t={examples:0,corrected:0,rejected:0,standard:{correct:0,total:0},shift:{correct:0,total:0}};for(const row of rows){const v=row.policies[p];if(v.examples>row.train||v.standard.correct>v.standard.total||v.shift.correct>v.shift.total)throw Error("invalid counts");checks++;for(const k of ["examples","corrected","rejected"])t[k]+=v[k];for(const k of ["standard","shift"]){t[k].correct+=v[k].correct;t[k].total+=v[k].total;}}totals[p]=t;}for(const row of rows){const a=row.policies.success,b=row.policies.verified;if(b.examples!==a.examples+b.corrected||b.examples+b.rejected!==row.train)throw Error("label accounting");checks++;if(JSON.stringify(row)!==JSON.stringify(experiment(row.seed)))throw Error("nondeterministic replay");checks++;}return {rows,totals,checks};}
if(typeof module!=="undefined")module.exports={target,datasets,selectExamples,experiment,sweep};
