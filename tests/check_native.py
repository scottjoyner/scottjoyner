#!/usr/bin/env python3
"""Compile and independently qualify the educational native scoring kernel."""
import argparse
import ctypes as C
import json
import math
import pathlib
import random
import statistics
import subprocess
import tempfile
import time

ROOT = pathlib.Path(__file__).resolve().parents[1]
SOURCE = ROOT / "native" / "scoring.c"
def load(tmp):
    lib = pathlib.Path(tmp) / "scoring.so"
    subprocess.run(["gcc","-std=c11","-O3","-Wall","-Wextra","-Werror","-shared","-fPIC",str(SOURCE),"-lm","-o",str(lib)],check=True)
    dll = C.CDLL(str(lib))
    for name in ("score_targets","score_repeated"):
        f = getattr(dll,name)
        f.argtypes = [C.POINTER(C.c_double),C.c_size_t,C.c_size_t,C.POINTER(C.c_size_t),C.c_size_t,C.POINTER(C.c_double)]
        f.restype = C.c_int
    return dll
def reference(values,targets):
    maximum = max(values)
    z = math.log(math.fsum(math.exp(v-maximum) for v in values))
    return [(values[t]-maximum)-z for t in targets]
def buffers(values,targets):
    return (C.c_double*len(values))(*values),(C.c_size_t*len(targets))(*targets),(C.c_double*len(targets))()
def call(fn,values,targets,shard):
    a,t,o=buffers(values,targets)
    assert fn(a,len(a),shard,t,len(t),o)==0
    return list(o)
def qualify(lib):
    comparisons=0
    max_error=0.0
    for n in (1,17,257,4096,32768,262144):
        rng=random.Random(813+n)
        for mode in ("normal","extreme","shifted","equal"):
            values=([rng.uniform(-20,20) for _ in range(n)] if mode=="normal" else
                    [rng.uniform(-1000,1000) for _ in range(n)] if mode=="extreme" else
                    [1e12+rng.uniform(-5,5) for _ in range(n)] if mode=="shifted" else [42.0]*n)
            targets=[0,n//2,n-1,min(range(n),key=values.__getitem__)]
            expected=reference(values,targets)
            for shard in (1,31,256,4096,n+7):
                actual=call(lib.score_targets,values,targets,shard)
                for x,y in zip(actual,expected):
                    error=abs(x-y)
                    assert math.isfinite(x) and error <= 1e-9,(n,mode,shard,x,y)
                    max_error=max(max_error,error)
                    comparisons+=1
                repeated=call(lib.score_repeated,values,targets,shard)
                assert actual==repeated
    a,t,o=buffers([0.0,1.0],[0])
    assert lib.score_targets(a,0,1,t,1,o)==-1
    assert lib.score_targets(a,2,0,t,1,o)==-1
    assert lib.score_targets(a,2,1,t,0,o)==-1
    t[0]=2
    assert lib.score_targets(a,2,1,t,1,o)==-1
    t[0]=0
    for invalid in (float("nan"),float("inf"),-float("inf")):
        a[1]=invalid
        assert lib.score_targets(a,2,1,t,1,o)==-1
    return {"comparisons":comparisons,"max_abs_error":max_error,"invalid_cases":7,"max_vocabulary":262144}
def benchmark(lib):
    results=[]
    for n in (32768,262144):
        rng=random.Random(n)
        values=[rng.uniform(-10,10) for _ in range(n)]
        for k in (1,4,16,32):
            targets=[(j*7919)%n for j in range(k)]
            a,t,o=buffers(values,targets)
            fn=[lib.score_targets,lib.score_repeated]
            times=[[],[]]
            for f in fn: assert f(a,n,4096,t,k,o)==0
            for rep in range(9):
                for j in ([0,1] if rep%2==0 else [1,0]):
                    start=time.perf_counter_ns()
                    assert fn[j](a,n,4096,t,k,o)==0
                    times[j].append((time.perf_counter_ns()-start)/1e6)
            batch,repeated=map(statistics.median,times)
            results.append({"vocabulary":n,"targets":k,"batch_median_ms":batch,"repeated_median_ms":repeated,"observed_ratio":repeated/batch,"normalization_pass_ratio":k})
    return results
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--benchmark",action="store_true")
    args=parser.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        lib=load(tmp)
        output={"kind":"native_cpu_full_vocabulary_scoring","qualification":qualify(lib)}
        if args.benchmark: output["timings"]=benchmark(lib)
        print(json.dumps(output,sort_keys=True))
if __name__=="__main__":
    main()
