"""Independently reconstruct paired seed deltas and deterministic bootstrap intervals."""
import json
import math
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
def load(name):
    return json.loads((ROOT / "docs" / name).read_text())
def summary(rows):
    x = [r["delta"] for r in rows]
    n = len(x)
    state = 20261212
    means = []
    for _ in range(10000):
        total = 0.0
        for _ in range(n):
            state = (state * 1664525 + 1013904223) & 0xffffffff
            total += x[(state * n) >> 32]
        means.append(total / n)
    means.sort()
    return dict(n=n, mean=sum(x)/n, low=means[249], high=means[9749],
                positive=sum(v>0 for v in x), tied=sum(v==0 for v in x), negative=sum(v<0 for v in x))
def main():
    graph=load("adaptive-results.json")
    learn=load("learning-results.json")
    temporal=load("temporal-results.json")
    expected={}
    expected["graph-bidirectional-v-forward"]=[dict(seed=r["seed"],delta=100*(int(r["policies"]["bidirectional"]["status"]=="PROVED")-int(r["policies"]["forward"]["status"]=="PROVED"))) for r in graph["balanced"]["rows"] if r["budget"]==32 and r["reachable"]]
    for split in ("standard","shift"):
        expected["learning-count-matched-"+split]=[dict(seed=r["seed"],delta=100*(sum(v[split] for v in r["matched"])/len(r["matched"])-r["success"][split])/64) for r in learn["matched_count"]["rows"]]
    expected["temporal-fusion-v-gated"]=[dict(seed=r["seed"],delta=100*(r["policies"]["fusion"]["correct"]-r["policies"]["gated"]["correct"])/r["policies"]["fusion"]["positives"]) for r in temporal["overlap"]["rows"] if r["policies"]["fusion"]["positives"]>0]
    report=load("paired-analysis.json")
    assert set(expected)=={c["id"] for c in report["comparisons"]}
    for c in report["comparisons"]:
        rows=expected[c["id"]]
        assert rows==c["values"], c["id"]
        assert len({r["seed"] for r in rows})==len(rows)
        for k,v in summary(rows).items():
            assert math.isclose(v,c["summary"][k],rel_tol=1e-12,abs_tol=1e-12), (c["id"],k)
    print("PASS: four paired comparisons, seed-level deltas and 40,000 bootstrap replicates")
if __name__=="__main__":
    main()
