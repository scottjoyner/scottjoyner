#!/usr/bin/env python3
"""Reproduce the public research qualification suite, with fail-closed reporting."""
import argparse
import hashlib
import json
import pathlib
import platform
import shutil
import subprocess
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "research" / "qualification.json"
def digest(data):
    return hashlib.sha256(data).hexdigest()
def git(*args):
    try:
        return subprocess.check_output(["git", *args], cwd=ROOT, stderr=subprocess.DEVNULL, text=True).strip()
    except (OSError, subprocess.CalledProcessError):
        return None
def validate_manifest(data):
    entries = data["suites"]
    if data["schema"] != 1 or len(entries) != len({s["id"] for s in entries}):
        raise ValueError("invalid manifest")
    for s in entries:
        if s["program"] not in {"python3", "node"} or len(s["args"]) != 1:
            raise ValueError("unexpected command")
        path = pathlib.PurePosixPath(s["args"][0])
        if path.is_absolute() or ".." in path.parts or path.parts[0] != "tests":
            raise ValueError("unexpected test path")
        if not (ROOT / path).is_file():
            raise ValueError("missing test: " + str(path))
    return entries
def run_one(s, timeout):
    start = time.perf_counter_ns()
    command = [s["program"], *s["args"]]
    if not shutil.which(command[0]):
        return {"id":s["id"],"category":s["category"],"command":command,"status":"BLOCKED","reason":"missing interpreter","exit_code":None}
    try:
        result = subprocess.run(command, cwd=ROOT, capture_output=True, timeout=timeout)
        stdout, stderr = result.stdout, result.stderr
        record = {"status":"PASS" if result.returncode == 0 else "FAIL","exit_code":result.returncode}
    except subprocess.TimeoutExpired as exc:
        stdout, stderr = exc.stdout or b"", exc.stderr or b""
        record = {"status":"BLOCKED","reason":"timeout","exit_code":None}
    except OSError as exc:
        stdout, stderr = b"", str(exc).encode()
        record = {"status":"BLOCKED","reason":"process could not start","exit_code":None}
    return {"id":s["id"],"category":s["category"],"command":command,
            "elapsed_ns":time.perf_counter_ns()-start,
            "stdout_sha256":digest(stdout),"stderr_sha256":digest(stderr),
            "stdout_tail":stdout.decode("utf-8",errors="replace")[-1600:],
            "stderr_tail":stderr.decode("utf-8",errors="replace")[-1600:],**record}
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--suite",action="append",help="select specific suite IDs; default all")
    p.add_argument("--list",action="store_true")
    p.add_argument("--timeout",type=int,default=120)
    p.add_argument("--output",type=pathlib.Path)
    args=p.parse_args()
    if args.timeout<1: p.error("timeout must be positive")
    raw=MANIFEST.read_bytes()
    suites=validate_manifest(json.loads(raw))
    if args.list:
        for s in suites: print(s["id"],s["category"])
        return 0
    if args.suite:
        unknown=set(args.suite)-{s["id"] for s in suites}
        if unknown:p.error("unknown suites: "+", ".join(sorted(unknown)))
        suites=[s for s in suites if s["id"] in args.suite]
    records=[]
    revision=git("rev-parse","HEAD")
    tracked=git("status","--porcelain","--untracked-files=no")
    for s in suites:
        record=run_one(s,args.timeout)
        records.append(record)
        print(record["status"],record["id"],flush=True)
        if record["status"]!="PASS":print(record.get("stderr_tail",record.get("reason","")),flush=True)
    counts={status:sum(r["status"]==status for r in records) for status in ("PASS","FAIL","BLOCKED")}
    receipt={"schema":1,"source_revision":revision,"tracked_tree_clean":tracked=="" if tracked is not None else None,
             "manifest_sha256":digest(raw),"platform":platform.system(),"machine":platform.machine(),
             "python":platform.python_version(),"selection":"subset" if args.suite else "all",
             "counts":counts,"suites":records,"scope":"Test process outcomes, not production or model qualification. Timing is observational."}
    if args.output:
        args.output.parent.mkdir(parents=True,exist_ok=True)
        args.output.write_text(json.dumps(receipt,indent=2)+"\n",encoding="utf-8")
    print("QUALIFICATION_SUMMARY "+json.dumps({k:v for k,v in receipt.items() if k!="suites"},sort_keys=True))
    return 0 if counts["PASS"]==len(records) else 1
if __name__=="__main__":sys.exit(main())
