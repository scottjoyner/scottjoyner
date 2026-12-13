"""Offline integrity check for the public portfolio's local website references."""
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.links = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.append(a["id"])
        self.links.extend(a[k] for k in ("href", "src") if k in a)

def read_data(name, variable):
    text = (DOCS / name).read_text(encoding="utf-8").strip()
    prefix = "const " + variable + " = "
    assert text.startswith(prefix) and text.endswith(";"), name
    return json.loads(text[len(prefix):-1])

def main():
    pages = {}
    for path in sorted(DOCS.glob("*.html")):
        p = Page()
        p.feed(path.read_text(encoding="utf-8"))
        assert len(p.ids) == len(set(p.ids)), f"{path.name}: duplicate IDs"
        pages[path] = p
    count = 0
    for path, p in pages.items():
        for link in p.links:
            u = urlsplit(link)
            if u.scheme or u.netloc:
                assert u.scheme == "https", f"Unexpected URL: {link}"
                continue
            target = (path.parent / unquote(u.path)).resolve() if u.path else path
            assert target.is_relative_to(DOCS), f"Outside publishing root: {link}"
            assert target.is_file(), f"Missing {path.name}: {link}"
            if u.fragment:
                assert target in pages and unquote(u.fragment) in pages[target].ids, f"Missing anchor: {link}"
            count += 1
    catalog = json.loads((DOCS / "projects.json").read_text(encoding="utf-8"))
    projects = catalog["projects"]
    assert len(projects) == len({p["repository"] for p in projects})
    index = (DOCS / "index.html").read_text(encoding="utf-8")
    for project in projects:
        assert project["repository"] in index and project["evidence"] in index
    retrieval = read_data("lab-data.js", "LAB_DATA")
    geometry = read_data("geometry-data.js", "GEOMETRY_DATA")
    assert len(retrieval["retrieval"]) == 50 and len(retrieval["concurrency"]) == 72
    assert len(geometry["pairs"]) == 50 and len(geometry["domains"]) == 300
    assert len(geometry["health"]) == 25 and len(geometry["bootstrap"]) == 200 and len(geometry["permutation"]) == 50
    for data in (retrieval, geometry):
        assert re.fullmatch(r"[0-9a-f]{40}", data["source_commit"])
        for source in data["sources"]:
            assert re.fullmatch(r"[0-9a-f]{40}", source["blob"])
            assert "/" + data["source_commit"] + "/" in source["url"]
    graph = json.loads((DOCS / "graph-results.json").read_text(encoding="utf-8"))
    assert graph["kind"] == "synthetic_deterministic_logic"
    assert len(graph["fixtures"]) == 7 and graph["combinations"] == 80
    assert graph["assertions"] == 414
    for fixture in graph["fixtures"]:
        assert fixture["full"]["status"] == fixture["expected"]
        assert fixture["partial"]["status"] == "UNRESOLVED"
    flagships = json.loads((DOCS / "flagships.json").read_text(encoding="utf-8"))["dossiers"]
    flagship_page = (DOCS / "flagships.html").read_text(encoding="utf-8")
    assert len(flagships) == 4 and len({d["id"] for d in flagships}) == 4
    for dossier in flagships:
        revision = dossier["revision"]
        assert re.fullmatch(r"[0-9a-f]{40}", revision)
        assert dossier["commit"].endswith("/commit/" + revision)
        assert dossier["commit"] in flagship_page
        assert dossier["limit"] and dossier["evidence_class"]
        for artifact in dossier["artifacts"]:
            assert "/blob/" + revision + "/" in artifact["url"]
            assert artifact["url"] in flagship_page
            if artifact["blob"] is not None:
                assert re.fullmatch(r"[0-9a-f]{40}", artifact["blob"])
    allocation = json.loads((DOCS / "allocation-results.json").read_text(encoding="utf-8"))
    assert allocation["kind"] == "synthetic_static_assignment"
    assert allocation["scenarios"] == 192 and allocation["checks"] == 960
    assert allocation["totals"]["exact"]["utility"] >= allocation["totals"]["fastest"]["utility"]
    assert allocation["totals"]["exact"]["utility"] >= allocation["totals"]["priority"]["utility"]
    learning = json.loads((DOCS / "learning-results.json").read_text(encoding="utf-8"))
    assert learning["kind"] == "synthetic_verified_correction"
    assert len(learning["rows"]) == 64 and learning["checks"] == 320
    for policy in learning["totals"].values():
        assert policy["standard"]["total"] == policy["shift"]["total"] == 4096
    assert learning["matched_count"]["repeats"] == 8
    assert len(learning["matched_count"]["rows"]) == 64
    assert learning["matched_count"]["checks"] == 1536
    temporal = json.loads((DOCS / "temporal-results.json").read_text(encoding="utf-8"))
    assert temporal["kind"] == "synthetic_temporal_association"
    assert len(temporal["rows"]) == 288 and temporal["checks"] == 3744
    assert len(temporal["totals"]) == 9
    assert len(temporal["overlap"]["rows"]) == 96
    assert temporal["overlap"]["checks"] == 1344
    receipt = json.loads((DOCS / "receipt-fixture.json").read_text(encoding="utf-8"))
    assert receipt == read_data("receipt-data.js", "RECEIPT_FIXTURE")
    assert len(receipt["records"]) == 4 and len(receipt["leaves"]) == 4
    assert re.fullmatch(r"[0-9a-f]{64}", receipt["root"])
    assert receipt["expected"].count("SEMANTIC_FAILURE") == 1
    adaptive = json.loads((DOCS / "adaptive-results.json").read_text(encoding="utf-8"))
    assert adaptive["kind"] == "synthetic_directed_reachability"
    assert len(adaptive["rows"]) == 768 and adaptive["checks"] == 7680
    assert len(adaptive["totals"]) == 16
    for policy in adaptive["totals"].values():
        assert policy["proved"] <= policy["reachable"]
        assert policy["proved"] + policy["unresolved"] == policy["scenarios"]
    assert len(adaptive["balanced"]["rows"]) == 384
    assert adaptive["balanced"]["checks"] == 5856
    assert len(adaptive["balanced"]["totals"]) == 12
    native = json.loads((DOCS / "native-results.json").read_text(encoding="utf-8"))
    assert native["kind"] == "native_cpu_full_vocabulary_scoring"
    assert native["qualification"]["comparisons"] == 480
    assert native["qualification"]["invalid_cases"] == 7
    assert native["qualification"]["max_abs_error"] <= 1e-9
    assert len(native["timings"]) == 8
    assert {(r["vocabulary"], r["targets"]) for r in native["timings"]} == {(n, k) for n in (32768, 262144) for k in (1, 4, 16, 32)}
    registry = json.loads((DOCS / "evidence-registry.json").read_text(encoding="utf-8"))
    assert len(registry["labs"]) == 10 and len(registry["projects"]) == 12
    assert len({l["id"] for l in registry["labs"]}) == 10
    assert re.fullmatch(r"[0-9a-f]{40}", registry["snapshot_revision"])
    for lab in registry["labs"]:
        assert (DOCS / lab["page"]).is_file()
        assert lab["limit"] and lab["kind"] and len(lab["artifacts"]) == 3
        for artifact in lab["artifacts"]:
            assert re.fullmatch(r"[0-9a-f]{40}", artifact["blob"])
            assert "/blob/" + registry["snapshot_revision"] + "/" + artifact["path"] in artifact["url"]
            assert (ROOT / artifact["path"]).is_file()
    assert {p["url"] for p in registry["projects"]} == {p["evidence"] for p in projects}
    assert all(re.fullmatch(r"[0-9a-f]{40}", p["observed_blob"]) for p in registry["projects"])
    economics = json.loads((DOCS / "economics-results.json").read_text(encoding="utf-8"))
    assert economics["result"]["checks"] == 42385 and len(economics["result"]["totals"]) == 15
    assert economics["result"]["calibrationSeeds"][1] < economics["result"]["evaluationSeeds"][0]
    for key, row in economics["result"]["totals"].items():
        assert row["reads"] <= row["reserved"] <= int(key.split(":")[0]) * 96
        assert row["proved"] + row["deferred"] + row["unresolved"] == 576
        assert row["utility"] <= row["availableUtility"]
    print(f"PASS: {len(pages)} pages, {count} local references, {len(projects)} projects, 747 research records")
if __name__ == "__main__":
    main()
