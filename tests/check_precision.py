#!/usr/bin/env python3
"""Separate FP32 input rounding, exponent approximation and accumulation error."""
import ctypes as C
import json
import math
import pathlib
import random
import subprocess
import tempfile

ROOT=pathlib.Path(__file__).resolve().parents[1]
MODES=('fp32_naive','fp32_compensated','fp64_sum_expf','fp64_sum_exp')
BUDGETS=(1e-7,1e-6,1e-5,1e-4)

def reference(a,t):
    m=max(a); z=math.log(math.fsum(math.exp(v-m) for v in a))
    return [(a[i]-m)-z for i in t]

def main():
    rows=[]; invalid=0
    with tempfile.TemporaryDirectory() as tmp:
        so=pathlib.Path(tmp)/'precision.so'
        subprocess.run(['gcc','-std=c11','-O3','-Wall','-Wextra','-Werror','-shared','-fPIC',str(ROOT/'native/scoring_precision.c'),'-lm','-o',str(so)],check=True)
        f=C.CDLL(str(so)).score_precision
        f.argtypes=[C.POINTER(C.c_float),C.c_size_t,C.POINTER(C.c_size_t),C.c_size_t,C.POINTER(C.c_double),C.c_int]; f.restype=C.c_int
        for seed in (1,2,3,4):
            for n in (257,4096,32768,262144):
                rng=random.Random(seed*1000003+n)
                for dist in ('ordinary','wide','equal','dominant_first','large_shift'):
                    a=([rng.uniform(-10,10) for _ in range(n)] if dist=='ordinary' else
                       [rng.uniform(-1000,1000) for _ in range(n)] if dist=='wide' else
                       [42.0]*n if dist=='equal' else
                       [0.0]+[-17.0]*(n-1) if dist=='dominant_first' else
                       [1e8+rng.uniform(-10,10) for _ in range(n)])
                    packed=(C.c_float*n)(*a); rounded=list(packed)
                    ids=[0,n//2,n-1,min(range(n),key=a.__getitem__)]
                    t=(C.c_size_t*4)(*ids); o=(C.c_double*4)()
                    exact=reference(a,ids); ref=reference(rounded,ids)
                    input_error=max(abs(x-y) for x,y in zip(exact,ref))
                    errors={}
                    for i,mode in enumerate(MODES):
                        assert f(packed,n,t,4,o,i)==0
                        err=max(abs(x-y) for x,y in zip(o,ref))
                        assert all(math.isfinite(x) for x in o)
                        if i==3: assert err<=1e-9,(n,dist,err)
                        errors[mode]=err
                    rows.append(dict(seed=seed,n=n,distribution=dist,input_error=input_error,errors=errors))
        a=(C.c_float*2)(0,1); t=(C.c_size_t*1)(0); o=(C.c_double*1)(123)
        for mode in range(4):
            for n,k in ((0,1),(2,0)):
                assert f(a,n,t,k,o,mode)==-1 and o[0]==123; invalid+=1
            t[0]=2; assert f(a,2,t,1,o,mode)==-1 and o[0]==123; invalid+=1; t[0]=0
            for v in (float('nan'),float('inf'),-float('inf')):
                a[1]=v; assert f(a,2,t,1,o,mode)==-1 and o[0]==123; invalid+=1
            a[1]=1
        for mode in (-1,4):
            assert f(a,2,t,1,o,mode)==-1 and o[0]==123; invalid+=1
    summary={m:dict(max_error=max(r['errors'][m] for r in rows),pass_counts={str(b):sum(r['errors'][m]<=b for r in rows) for b in BUDGETS}) for m in MODES}
    print(json.dumps(dict(kind='fp32_input_precision_sweep',rows=rows,summary=summary,comparisons=len(rows)*4*4,invalid_cases=invalid,compiler=subprocess.check_output(['gcc','--version'],text=True).splitlines()[0],max_input_rounding_error=max(r['input_error'] for r in rows)),sort_keys=True))
if __name__=='__main__': main()
