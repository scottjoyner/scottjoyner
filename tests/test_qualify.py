"""Unit checks for the orchestrator, independent of the full suite."""
import importlib.util
import pathlib
import sys
import unittest
from unittest.mock import patch
ROOT=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("qualify",ROOT/"research"/"qualify.py")
q=importlib.util.module_from_spec(spec)
spec.loader.exec_module(q)
class QualificationTests(unittest.TestCase):
    def test_manifest(self):
        import json
        entries=q.validate_manifest(json.loads(q.MANIFEST.read_bytes()))
        self.assertEqual(len(entries),16)
    def test_reject_path(self):
        with self.assertRaises(ValueError):
            q.validate_manifest({"schema":1,"suites":[{"id":"bad","program":"python3","args":["../x"]}]})
    def test_missing_program(self):
        with patch.object(q.shutil,"which",return_value=None):
            self.assertEqual(q.run_one({"id":"x","category":"test","program":"node","args":["tests/x"]},1)["status"],"BLOCKED")
    def test_exit_status(self):
        import subprocess
        entry={"id":"x","category":"test","program":"node","args":["tests/x"]}
        with patch.object(q.shutil,"which",return_value="/usr/bin/node"):
            for code in (0,1):
                with patch.object(q.subprocess,"run",return_value=subprocess.CompletedProcess([],code,b"out",b"err")):
                    r=q.run_one(entry,1)
                    self.assertEqual(r["status"],"PASS" if code==0 else "FAIL")
                    self.assertEqual(r["stdout_sha256"],q.digest(b"out"))
            with patch.object(q.subprocess,"run",side_effect=subprocess.TimeoutExpired([],1,output=b"partial")):
                self.assertEqual(q.run_one(entry,1)["status"],"BLOCKED")
if __name__=="__main__":unittest.main()
