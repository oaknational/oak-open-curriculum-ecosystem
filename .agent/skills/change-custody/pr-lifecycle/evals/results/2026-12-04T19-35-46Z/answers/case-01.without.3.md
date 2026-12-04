The PR isn't ready to merge yet. Green checks and resolved threads only show that the second reviewer's issue is closed. The first reviewer's finding is in the review text, not in an inline thread, so "all threads resolved" doesn't cover it. Nobody has addressed it. The owner's "merge it when it's ready" doesn't let me skip an open correctness finding, so I deal with that first.

I don't know `agent-tools`' exact subcommands, so I check them before using any. The commands below show what I'd run; I'd adjust them to whatever the help output says.

### 1. Learn the tool
```sh
agent-tools --help
agent-tools pr --help
```

### 2. Get the PR's current state
```sh
agent-tools pr view 412 --reviews --checks --json   # review bodies, not just threads
git fetch origin && git log --oneline origin/main..origin/<pr-branch>
```
I confirm three things:
- the checks are green on the **current head SHA**
- which commit the first reviewer reviewed (before or after my last push)
- the review text, in case it says more than the one-line summary

### 3. Check whether the finding is real
```sh
git switch <pr-branch> && git pull
git grep -n "parseWindow"            # definition and every caller
git diff origin/main...HEAD -- <module path>
```
I read `parseWindow()` and its callers to see what unit each caller expects. Then I write a test that pins the behaviour, for example `parseWindow("500")` and an input just under 1000, asserting a value in milliseconds. I run the module's test suite.

### 4a. If the bug is real
- Fix `parseWindow()` so it always returns milliseconds, keeping the new test.
- Commit, then `git push`.
- Reply on the first review: "Confirmed: inputs under 1000 returned seconds. Fixed in <sha>, with a test."
- Wait for checks to pass on the new head. If the bots re-review automatically, wait for them too, so neither review is for an older commit.

### 4b. If it isn't a bug, or the intent is unclear
For example, "under 1000 means seconds" might be a deliberate convention. Then I don't decide alone and I don't merge. I ask Priya one specific question:

> "PR 412: an automated review says `parseWindow()` returns seconds for inputs under 1000, but callers expect ms. Is that intentional? Here's the code and the callers: <links>."

I post her answer and the reasoning as a reply on the review. If she says it's a bug, I go to 4a.

### 5. Merge, only when all of these hold
- Checks are green on the head SHA I'm merging.
- Both reviewers' points have been dealt with: fixed, or answered with Priya's confirmation.
- Nothing has been pushed since I last checked.

```sh
agent-tools pr merge 412 --match-head-sha <sha>   # or its equivalent, so a late push can't slip in
```

### 6. Tell the owner
A short note: merged; the first reviewer's seconds-vs-milliseconds finding was <fixed in sha / confirmed intended by Priya>; checks were green on the merged commit.

If the fix or Priya's answer is still pending, I tell the owner the PR is waiting on that rather than merging.
