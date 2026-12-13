#!/usr/bin/env python3
"""Matched-team CPU comparison with raw alternating-order samples."""
import argparse, ctypes as C, json, math, os, pathlib, platform, random, statistics, subprocess, tempfile, time
ROOT=pathlib.Path(__file__).resolve().parents[1]
def main():
    p=argparse.ArgumentParser(); p.add_argument('--benchmark',action='store_true'); args=p.parse_args()
    os.environ['OMP_DYNAMIC']='FALSE'
    with tempfile.TemporaryDirectory() as tmp:
        so=pathlib.Path(tmp)/'scoring.so'
        subprocess.run(['gcc','-std=c11','-O3','-Wall','-Wextra','-Werror','-fopenmp','-shared','-fPIC',str(ROOT/'native/scoring_parallel.c'),'-lm','-o',str(so)],check=True)
        lib=C.CDLL(str(so)); fns=[lib.score_parallel_global,lib.score_parallel_sharded]
        for f in fns:
            f.argtypes=[C.POINTER(C.c_double),C.c_size_t,C.POINTER(C.c_size_t),C.c_size_t,C.POINTER(C.c_double),C.c_int]; f.restype=C.c_int
        lib.scoring_actual_team.argtypes=[C.c_int]; lib.scoring_actual_team.restype=C.c_int
        checks=0; invalid=0; errors=[0.0,0.0]; rows=[]
        teams=(1,2,4)
        for n in (1,17,4096,32768,262144):
            rng=random.Random(931+n)
            for mode in ('normal','extreme','shifted','equal'):
                vals=([rng.uniform(-20,20) for _ in range(n)] if mode=='normal' else [rng.uniform(-1000,1000) for _ in range(n)] if mode=='extreme' else [1e12+rng.uniform(-5,5) for _ in range(n)] if mode=='shifted' else [42.0]*n)
                a=(C.c_double*n)(*vals); ids=[0,n//2,n-1,min(range(n),key=vals.__getitem__)]; t=(C.c_size_t*4)(*ids); o=(C.c_double*4)()
                m=max(vals); z=math.log(math.fsum(math.exp(v-m) for v in vals)); ref=[(vals[i]-m)-z for i in ids]
                for team in teams:
                    for j,f in enumerate(fns):
                        assert f(a,n,t,4,o,team)==0
                        for x,y in zip(o,ref):
                            err=abs(x-y); assert math.isfinite(x) and err<=1e-9
                            errors[j]=max(errors[j],err); checks+=1
        a=(C.c_double*2)(0,1); t=(C.c_size_t*1)(0); o=(C.c_double*1)(123)
        for f in fns:
            for n,k,team in ((0,1,1),(2,0,1),(2,1,0),(2,1,65)):
                assert f(a,n,t,k,o,team)==-1 and o[0]==123; invalid+=1
            t[0]=2; assert f(a,2,t,1,o,2)==-1 and o[0]==123; invalid+=1; t[0]=0
            for v in (float('nan'),float('inf'),-float('inf')):
                a[1]=v; assert f(a,2,t,1,o,4)==-1 and o[0]==123; invalid+=1
            a[1]=1
        if args.benchmark:
            for n in (32768,262144,1048576):
                rng=random.Random(n); a=(C.c_double*n)(*[rng.uniform(-10,10) for _ in range(n)])
                t=(C.c_size_t*32)(*[(j*7919)%n for j in range(32)]); o=(C.c_double*32)()
                for team in teams:
                    actual=lib.scoring_actual_team(team); assert actual==team
                    for f in fns: assert f(a,n,t,32,o,team)==0
                    samples=[[],[]]
                    for rep in range(15):
                        for j in ([0,1] if rep%2==0 else [1,0]):
                            start=time.perf_counter_ns()
                            for _ in range(3): assert fns[j](a,n,t,32,o,team)==0
                            samples[j].append((time.perf_counter_ns()-start)/3e6)
                    g,s=map(statistics.median,samples)
                    rows.append(dict(n=n,targets=32,threads=actual,global_samples_ms=samples[0],sharded_samples_ms=samples[1],global_median_ms=g,sharded_median_ms=s,global_over_sharded=g/s))
        quota=pathlib.Path('/sys/fs/cgroup/cpu.max')
        print(json.dumps(dict(kind='matched_openmp_scoring',comparisons=checks,invalid_cases=invalid,max_abs_error=errors,compiler=subprocess.check_output(['gcc','--version'],text=True).splitlines()[0],machine=platform.machine(),affinity=sorted(os.sched_getaffinity(0)),cpu_max=quota.read_text().strip() if quota.exists() else None,repetitions=15,calls_per_sample=3,rows=rows),sort_keys=True))
if __name__=='__main__': main()
