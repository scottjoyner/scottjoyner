#!/usr/bin/env python3
"""Compare sharded and global shared normalization on identical logits."""
import argparse
import ctypes as C
import json
import math
import pathlib
import platform
import random
import statistics
import subprocess
import tempfile
import time

ROOT=pathlib.Path(__file__).resolve().parents[1]
NATIVE=ROOT/'native'
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--benchmark',action='store_true')
    args=parser.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        so=pathlib.Path(tmp)/'compare.so'
        flags=['-std=c11','-O3','-Wall','-Wextra','-Werror','-shared','-fPIC']
        subprocess.run(['gcc',*flags,str(NATIVE/'scoring.c'),str(NATIVE/'scoring_baseline.c'),'-lm','-o',str(so)],check=True)
        lib=C.CDLL(str(so))
        fns=[lib.score_targets,lib.score_global]
        for f in fns:
            f.argtypes=[C.POINTER(C.c_double),C.c_size_t,C.c_size_t,C.POINTER(C.c_size_t),C.c_size_t,C.POINTER(C.c_double)]
            f.restype=C.c_int
        checks=0; errors=[0.0,0.0]; timings=[]
        for n in (17,4096,32768,262144):
            rng=random.Random(813+n)
            for mode in ('normal','extreme','shifted','equal'):
                vals=([rng.uniform(-20,20) for _ in range(n)] if mode=='normal' else
                      [rng.uniform(-1000,1000) for _ in range(n)] if mode=='extreme' else
                      [1e12+rng.uniform(-5,5) for _ in range(n)] if mode=='shifted' else [42.0]*n)
                a=(C.c_double*n)(*vals)
                indices=[0,n//2,n-1,min(range(n),key=vals.__getitem__)]
                t=(C.c_size_t*len(indices))(*indices); o=(C.c_double*len(t))()
                m=max(vals); z=math.log(math.fsum(math.exp(v-m) for v in vals))
                ref=[(vals[i]-m)-z for i in indices]
                for shard in (31,256,4096,n+7):
                    for j,f in enumerate(fns):
                        assert f(a,n,shard,t,len(t),o)==0
                        for x,y in zip(o,ref):
                            err=abs(x-y); assert math.isfinite(x) and err<=1e-9
                            errors[j]=max(errors[j],err); checks+=1
        a=(C.c_double*2)(0,1); t=(C.c_size_t*1)(0); o=(C.c_double*1)()
        invalid=0
        for f in fns:
            for n,shard,k in ((0,1,1),(2,0,1),(2,1,0)):
                assert f(a,n,shard,t,k,o)==-1; invalid+=1
            t[0]=2; assert f(a,2,1,t,1,o)==-1; invalid+=1; t[0]=0
            for v in (float('nan'),float('inf'),-float('inf')):
                a[1]=v; assert f(a,2,1,t,1,o)==-1; invalid+=1
            a[1]=1
        if args.benchmark:
            for n in (32768,262144):
                rng=random.Random(n); a=(C.c_double*n)(*[rng.uniform(-10,10) for _ in range(n)])
                for k in (1,32):
                    t=(C.c_size_t*k)(*[(j*7919)%n for j in range(k)]); o=(C.c_double*k)()
                    for shard in (256,4096,n):
                        for f in fns: assert f(a,n,shard,t,k,o)==0
                        times=[[],[]]
                        for rep in range(21):
                            for j in ([0,1] if rep%2==0 else [1,0]):
                                start=time.perf_counter_ns()
                                for _ in range(5): assert fns[j](a,n,shard,t,k,o)==0
                                times[j].append((time.perf_counter_ns()-start)/5e6)
                        s,g=map(statistics.median,times)
                        timings.append(dict(n=n,k=k,shard=shard,sharded_ms=s,global_ms=g,global_over_sharded=g/s))
        print(json.dumps(dict(kind='native_shared_normalization_comparison',comparisons=checks,invalid_cases=invalid,max_abs_error=errors,repetitions=21,calls_per_sample=5,compiler=subprocess.check_output(['gcc','--version'],text=True).splitlines()[0],platform=platform.machine(),timings=timings),sort_keys=True))
if __name__=='__main__': main()
