#!/usr/bin/env python3
"""First mechanical pass over the dry-run merge's conflicts: normalise the host-bound tokens on both
sides (estate names, organisation and repository names, package scopes, bot names, product words)
and re-merge; a conflict hunk that disappears under normalisation is a host-binding, every other
hunk is a wording or substance difference for the ledger's read. The eighth argument is required: a
regular expression of the other repo's own host names, normalised with the rest."""
import re, subprocess, sys, tempfile, os
def read_lines(path):
    with open(path, encoding='utf-8') as f:
        return f.readlines()
def write_text(path, text):
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
if len(sys.argv) != 9:
    sys.exit('usage: classify_conflicts.py OTHER OTHERREF OCE OCEREF BASE LISTING OUT OTHER_HOST_REGEX')
other, otherref, oce, oceref, base, listing, out, OTHER_HOST = sys.argv[1:9]
SUBS = [(r'<sibling-site>|<owner>|' + OTHER_HOST, 'HOST'), (r'open-curriculum-ecosystem|EngraphCode|@engraph|engraph', 'HOST'),
        (r'oak-open-curriculum|@oaknational|oaknational|Oak National|Oak', 'HOST'), (r'el-graphael|jimbot-of-the-devonshire-jimbots', 'BOT'),
        (r'\bmain\b|\bengraph\b', 'DEFAULT'), (r'castr', 'HOST'), (r'curriculum', 'HOST')]
def norm(t):
    for pat, rep in SUBS: t = re.sub(pat, rep, t)
    return t
def blob(root, ref, path):
    return subprocess.run(['git','-C',root,'show',f'{ref}:{path}'], capture_output=True, text=True).stdout
files = [l[3:].split('`')[0] for l in read_lines(listing) if l.startswith('- `') and l.rstrip().split()[-1].isdigit()]
rows = []; gone = 0; left = 0
with tempfile.TemporaryDirectory() as td:
    for p in files:
        ours, theirs, bs = [os.path.join(td, n) for n in ('o','t','b')]
        write_text(ours, norm(blob(other,otherref,p))); write_text(theirs, norm(blob(oce,oceref,p))); write_text(bs, norm(blob(oce,base,p)))
        r = subprocess.run(['git','merge-file','-p',ours,bs,theirs], capture_output=True, text=True)
        n = r.stdout.count('<<<<<<<') if r.returncode else 0
        rows.append((p, n))
        if n == 0: gone += 1
        else: left += 1
lines = [f"# Conflicts after host-token normalisation: {gone} files resolve (host binding only), {left} files keep {sum(n for _,n in rows)} hunks (wording or substance)", "",
         "## Still conflicting (file, hunks after normalisation)", *[f"- `{p}` {n}" for p,n in rows if n], "",
         "## Resolved by normalisation (host bindings)", *[f"- `{p}`" for p,n in rows if not n]]
write_text(out, '\n'.join(lines)+'\n'); print(lines[0])
