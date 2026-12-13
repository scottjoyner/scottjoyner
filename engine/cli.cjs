#!/usr/bin/env node
"use strict";
const fs=require("node:fs");
const {VERSION,run,verify}=require("./index.cjs");
const MAX_BYTES=8*1024*1024;
function read(path){
  const s=fs.statSync(path);
  if(!s.isFile()||s.size>MAX_BYTES)throw Error("expected regular JSON file no larger than 8 MiB");
  return JSON.parse(fs.readFileSync(path,"utf8"));
}
try{
  const [cmd,...args]=process.argv.slice(2);
  if(cmd==="--version"&&!args.length)console.log(VERSION);
  else if(cmd==="run"&&args.length===1)console.log(JSON.stringify(run(read(args[0])),null,2));
  else if(cmd==="verify"&&args.length===2){
    const result=verify(read(args[0]),read(args[1]));
    console.log(JSON.stringify(result));if(!result.valid)process.exitCode=1;
  }else{
    console.error("Usage: verified-graph run REQUEST.json | verify REQUEST.json RECEIPT.json | --version");process.exitCode=2;
  }
}catch(e){console.error(e.message);process.exitCode=2;}
