"use strict";
const fs=require("node:fs"),path=require("node:path");
const {createHash,randomUUID}=require("node:crypto");
const {normalizeGraph,normalizeRequest,createSession}=require("./index.cjs");
const MAX_BYTES=8*1024*1024;
const digest=s=>createHash("sha256").update(s,"utf8").digest("hex");
const validHash=s=>typeof s==="string"&&/^[a-f0-9]{64}$/.test(s);
function normalizeTopology(x){
  if(!x||!Array.isArray(x.nodes)||x.nodes.length<2)throw Error("invalid topology");
  const g=normalizeGraph({nodes:x.nodes,edges:x.edges,source:x.nodes[0],target:x.nodes[1]});
  return {schema:1,nodes:g.nodes,edges:g.edges};
}
function openStore(directory,capacity=16){
  const root=path.resolve(directory);
  fs.mkdirSync(root,{recursive:true});
  const session=createSession(capacity);
  const filename=key=>{if(!validHash(key))throw Error("invalid snapshot digest");return path.join(root,key+".json");};
  function load(key){
    const file=filename(key),stat=fs.lstatSync(file);
    if(!stat.isFile()||stat.size>MAX_BYTES)throw Error("invalid snapshot file");
    const raw=fs.readFileSync(file,"utf8");
    const topology=normalizeTopology(JSON.parse(raw));
    if(raw!==JSON.stringify(topology)||digest(raw)!==key)throw Error("snapshot integrity failure");
    return topology;
  }
  function put(input){
    const raw=JSON.stringify(normalizeTopology(input)),key=digest(raw),dest=filename(key);
    const temp=path.join(root,".tmp-"+randomUUID());
    let fd;
    try{
      fd=fs.openSync(temp,"wx",0o600);
      fs.writeFileSync(fd,raw,"utf8");fs.fsyncSync(fd);fs.closeSync(fd);fd=undefined;
      try{fs.linkSync(temp,dest);}catch(e){if(e.code!=="EEXIST")throw e;}
      load(key); // Never silently accept an existing corrupt file.
      // Persist the directory entry on supported local POSIX filesystems.
      const dir=fs.openSync(root,"r");try{fs.fsyncSync(dir);}finally{fs.closeSync(dir);}
    }finally{
      if(fd!==undefined)fs.closeSync(fd);
      try{fs.unlinkSync(temp);}catch(e){if(e.code!=="ENOENT")throw e;}
    }
    return key;
  }
  function resolve(request){
    if(!request||!Array.isArray(request.tasks)||request.tasks.length<1||request.tasks.length>32)throw Error("invalid stored request");
    const snapshots=new Map();
    const tasks=request.tasks.map(t=>{
      if(!t||!validHash(t.snapshot))throw Error("invalid snapshot reference");
      if(!snapshots.has(t.snapshot))snapshots.set(t.snapshot,load(t.snapshot));
      const g=snapshots.get(t.snapshot);
      return {id:t.id,priority:t.priority,graph:{source:t.source,target:t.target,nodes:g.nodes,edges:g.edges}};
    });
    return normalizeRequest({schema:request.schema,policy:request.policy,budget:request.budget,tasks});
  }
  return Object.freeze({put,load,resolve,run:r=>session.run(resolve(r)),verify:(r,receipt)=>{try{return session.verify(resolve(r),receipt);}catch{return {valid:false,reason:"SNAPSHOT_OR_REQUEST_INVALID"};}},stats:session.stats});
}
module.exports={openStore,normalizeTopology};
