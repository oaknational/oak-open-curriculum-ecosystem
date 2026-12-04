# Instruments

Every script the survey used, as text, and the record of each run.

## Agreement between two readers (`agree.py`)

Save the block below as `agree.py`. From this directory, `python3 agree.py . pilot pilot r3 r4` reproduces the second run's figures from the committed rows.

It checks every row against the record format (keys, the allowed values of each closed field, the length limits, the check ids, the layer values) and exits 1 on any fault. It pairs rows of the same rule whose line ranges overlap by at least half the shorter range, taking the best pairs first and settling equal overlaps by how alike the two sentences are. It then prints agreement by field, rows per rule, and the share of rows at each field's catch-all value.

```python
"""Validate two readers' rows and layers, and compute their agreement.
Usage: python3 agree.py <study dir> <rows dir, relative to it> <batch> <reader1> <reader2>
Example, from the study directory: python3 agree.py . pilot pilot r3 r4
Exits 1 if any row or layer line breaks the record format."""
import collections, difflib, json, sys

D, sub, batch, r1, r2 = sys.argv[1:6]
KEYS = ["rule", "from", "to", "instruction", "kind", "moment", "marker", "marker_detail", "enforcement",
        "check_ids", "enforcement_claim", "carriers_cited", "breach_after", "breach_dates", "harmed", "undo",
        "whole_in_300", "scope", "search_terms", "note"]
SETS = {
    "kind": {"pointer", "definition", "grant", "prohibition", "manual", "procedure", "habit", "value"},
    "moment": {"open", "plan", "edit", "doc", "commit", "push_pr", "review", "team", "outward", "wait", "any"},
    "marker": {"command", "path", "content", "document", "session", "state", "none"},
    "enforcement": {"none", "partial", "full"},
    "harmed": {"owner", "peers", "users", "third", "repo", "self"},
    "undo": {"easy", "costly", "no"},
    "whole_in_300": {"yes", "no"},
}
LIMITS = {"instruction": 300, "enforcement_claim": 150, "note": 200}
LAYERS = {"instruction", "ruling", "incident", "howto", "reason", "meta"}
CATCH_ALL = {"moment": "any", "marker": "none", "marker_detail": "-", "enforcement": "none",
             "enforcement_claim": "-", "scope": "all", "note": ""}
checks = {l.split("\t")[0] for l in open(f"{D}/enforcement.tsv").read().splitlines()[1:]}

def scope_ok(v):
    return v in ("all", "team") or any(str(v).startswith(p) for p in ("platform:", "path:", "activity:"))

def load(r):
    rows, bad = [], collections.Counter()
    for line in open(f"{D}/{sub}/rows-{batch}-{r}.jsonl"):
        if not line.strip(): continue
        try: o = json.loads(line)
        except ValueError: bad["unparseable"] += 1; continue
        if set(o) != set(KEYS): bad["keys"] += 1; continue
        for k, allowed in SETS.items():
            if o[k] not in allowed: bad[k] += 1
        if not scope_ok(o["scope"]): bad["scope"] += 1
        if any(c not in checks for c in o["check_ids"]): bad["check_id"] += 1
        for k, n in LIMITS.items():
            if len(str(o[k])) > n: bad[f"{k} over {n}"] += 1
        if not (isinstance(o["from"], int) and isinstance(o["to"], int) and o["from"] <= o["to"]): bad["lines"] += 1
        rows.append(o)
    for line in open(f"{D}/{sub}/layers-{batch}-{r}.jsonl"):
        if not line.strip(): continue
        try: o = json.loads(line)
        except ValueError: bad["layers unparseable"] += 1; continue
        if any(x.get("layer") not in LAYERS for x in o.get("layers", [])): bad["layer value"] += 1
    return rows, bad

A, badA = load(r1); B, badB = load(r2)
print("rows", len(A), len(B), "| format faults", dict(badA), dict(badB))

def overlap(a, b):
    lo, hi = max(a["from"], b["from"]), min(a["to"], b["to"])
    return 0 if hi < lo else (hi - lo + 1) / min(a["to"] - a["from"] + 1, b["to"] - b["from"] + 1)

def likeness(a, b):
    return difflib.SequenceMatcher(None, a["instruction"], b["instruction"]).ratio()

# candidate pairs: same rule, ranges overlapping by half the shorter; best pairs taken first,
# equal overlaps settled by how alike the two sentences are
cands = sorted(((overlap(a, b), likeness(a, b), i, j) for i, a in enumerate(A) for j, b in enumerate(B)
                if a["rule"] == b["rule"] and overlap(a, b) >= 0.5), reverse=True)
usedA, usedB, pairs = set(), set(), []
for o, s, i, j in cands:
    if i in usedA or j in usedB: continue
    usedA.add(i); usedB.add(j); pairs.append((A[i], B[j]))
distinct = len(A) + len(B) - len(pairs)
print(f"matched {len(pairs)} distinct {distinct} split agreement {len(pairs) / distinct:.0%}")
for f in ("kind", "moment", "marker", "enforcement", "harmed", "undo", "whole_in_300"):
    print(f"{f:13s} {sum(a[f] == b[f] for a, b in pairs) / len(pairs):.0%}")
print("rows per rule (reader 1, reader 2, matched):")
for rule in sorted({a["rule"] for a in A}):
    print(f"  {rule:42s} {sum(a['rule'] == rule for a in A):3d} {sum(b['rule'] == rule for b in B):3d} {sum(a['rule'] == rule for a, _ in pairs):3d}")
print("kind confusions", collections.Counter((a["kind"], b["kind"]) for a, b in pairs if a["kind"] != b["kind"]).most_common(6))
print("share of rows at the catch-all value (reader 1, reader 2):")
for k, v in CATCH_ALL.items():
    print(f"  {k:18s} {sum(o[k] == v for o in A) / len(A):.0%} {sum(o[k] == v for o in B) / len(B):.0%}")
sys.exit(1 if badA or badB else 0)
```

## Run record: pilot, 2026-12-04

Ten rules, pinned at commit `0ff765236` of `main`. Middle-tier readers, each given the brief of `survey-plan.md` section 5.6 and the short check table.

| Run | Readers | Rows | Split | Kind | Marker | Enforcement | Tokens per reader |
| --- | --- | --- | --- | --- | --- | --- | --- |
| First | r1, r2 | 121, 130 | 82 % | 80 % | 66 % | 97 % | 180,000 and 201,000 |
| After repair | r3, r4 | 113, 148 | 74 % | 84 % | 77 % | 97 % | 182,000 and 219,000 |

The first run's rows are not committed; its figures were computed by the same script.

Second run, per reader:

| Measure | r3 | r4 |
| --- | --- | --- |
| Tool calls | 23 reads, 4 writes | 23 reads, 4 writes |
| Files opened | the brief once; the check table and each of the ten rules twice | the same |
| Output, rows file | 77,145 characters | 102,926 characters |
| Output, layers file | 3,163 characters | 5,212 characters |
| Format faults | none | one `instruction` over 300 characters |

Turns were not measured: the run records give tool calls and total tokens, not a count of turns.

Rows per rule, second run (r3, r4, matched):

| Rule | r3 | r4 | Matched |
| --- | --- | --- | --- |
| `confident-seats-proceed-and-report` | 6 | 11 | 6 |
| `coordination-branch-rotation` | 13 | 17 | 13 |
| `lint-after-edit` | 9 | 13 | 9 |
| `never-commit-to-main` | 2 | 3 | 2 |
| `no-speed-pressure` | 8 | 10 | 8 |
| `present-verdicts-not-menus` | 22 | 27 | 22 |
| `read-agent-md` | 4 | 5 | 4 |
| `sonarqube-mcp-instructions` | 23 | 36 | 23 |
| `stage-by-explicit-pathspec` | 19 | 20 | 18 |
| `watcher-stops-after-three-quiet-periods` | 7 | 6 | 6 |

Share of rows at a field's catch-all value, second run (r3, r4): `moment` `any` 33 % and 34 %; `marker` `none` 46 % and 39 %; `scope` `all` 38 % and 50 %; `enforcement` `none` 88 % and 90 %; `enforcement_claim` `-` 95 % and 95 %; `note` empty in none.

The check table (`enforcement.tsv`, 137 rows) was built once by one cheapest-tier agent for 155,000 tokens. The pilot in all: about 0.94 million tokens, against an estimate of 0.5 million for one run; the second run was the repair.
