# Instruments

Every script the survey used, as text, and the record of each run.

## Agreement between two readers (`agree.py`)

Validates both readers' rows against the keys and the check table, matches rows whose line ranges overlap by at least half the shorter range, and prints agreement by field.

```python
"""Validate two readers' rows and compute split, kind, marker and enforcement agreement.
Usage: python3 agree.py <survey dir> <batch> <reader1> <reader2>"""
import json, sys, collections
E, batch, r1, r2 = sys.argv[1:5]
KEYS = ["rule","from","to","instruction","kind","moment","marker","marker_detail","enforcement","check_ids","enforcement_claim","carriers_cited","breach_after","breach_dates","harmed","undo","whole_in_300","scope","search_terms","note"]
KINDS = {"pointer","definition","grant","prohibition","manual","procedure","habit","value"}
checks = {l.split("\t")[0] for l in open(f"{E}/enforcement.tsv").read().splitlines()[1:]}
def load(r):
    rows, bad = [], collections.Counter()
    for n, line in enumerate(open(f"{E}/out/rows-{batch}-{r}.jsonl"), 1):
        if not line.strip(): continue
        try: o = json.loads(line)
        except Exception: bad["unparseable"] += 1; continue
        if set(o) != set(KEYS): bad["keys"] += 1
        if o.get("kind") not in KINDS: bad["kind"] += 1
        if any(c not in checks for c in o.get("check_ids") or []): bad["check_id"] += 1
        if len(str(o.get("instruction",""))) > 300: bad["over300"] += 1
        rows.append(o)
    return rows, bad
A, badA = load(r1); B, badB = load(r2)
print("rows", len(A), len(B), "bad", dict(badA), dict(badB))
def overlap(a, b):
    lo, hi = max(a["from"], b["from"]), min(a["to"], b["to"])
    if hi < lo: return 0
    return (hi - lo + 1) / min(a["to"]-a["from"]+1, b["to"]-b["from"]+1)
pairs, usedB = [], set()
for a in A:
    best, bi = 0, None
    for i, b in enumerate(B):
        if i in usedB or b["rule"] != a["rule"]: continue
        o = overlap(a, b)
        if o > best: best, bi = o, i
    if bi is not None and best >= 0.5:
        usedB.add(bi); pairs.append((a, B[bi]))
distinct = len(A) + len(B) - len(pairs)
print(f"matched {len(pairs)} distinct {distinct} split agreement {len(pairs)/distinct:.0%}")
for f in ("kind","moment","marker","enforcement","harmed","undo","whole_in_300"):
    print(f"{f:13s} {sum(a[f]==b[f] for a,b in pairs)/len(pairs):.0%}")
print("per rule: rows r1 / r2 / matched")
for rule in sorted({a["rule"] for a in A}):
    print(f"  {rule:45s} {sum(a['rule']==rule for a in A):3d} {sum(b['rule']==rule for b in B):3d} {sum(a['rule']==rule for a,_ in pairs):3d}")
conf = collections.Counter((a["kind"], b["kind"]) for a, b in pairs if a["kind"] != b["kind"])
print("kind confusions", conf.most_common(8))
for name, R in ((r1, A), (r2, B)):
    print(name, "kinds", dict(collections.Counter(o["kind"] for o in R)), "| marker none", sum(o["marker"]=="none" for o in R), "| enforcement", dict(collections.Counter(o["enforcement"] for o in R)))
```

## Run record: pilot, 2026-12-04

Ten rules, pinned at commit `0ff765236` of `main`. Middle-tier readers, each given the brief of `survey-plan.md` section 5.6 and the short check table.

| Run | Readers | Rows | Split | Kind | Marker | Enforcement | Tokens per reader |
| --- | --- | --- | --- | --- | --- | --- | --- |
| First | r1, r2 | 121, 130 | 82 % | 77 % | 63 % | 97 % | 180,000 and 201,000 |
| After repair | r3, r4 | 113, 148 | 74 % | 82 % | 75 % | 96 % | 182,000 and 219,000 |

The check table (`enforcement.tsv`, 137 rows) was built once by one cheapest-tier agent for 155,000 tokens. The pilot in all: about 0.94 million tokens, against an estimate of 0.5 million for one run; the second run was the repair.

Each reader of the second run made 23 reads and 4 writes and used no other tool. Which files the reads opened was not checked.
