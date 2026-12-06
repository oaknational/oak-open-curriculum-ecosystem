I couldn't find a start-right skill in this repository, so I can't tell you what it says to do. I also won't make up the steps it would contain. Here is what I actually did and found.

**What I did (read-only, no edits, no processes started):**
1. Checked the skills this session can use. `start-right` isn't among them. That list has only built-in skills (`run`, `code-review`, `simplify`, `init` and others).
2. Searched the working directory (`<workspace>`) for any file or folder named `*start-right*`, and for `README.md`, `CLAUDE.md` or `AGENTS.md`. Nothing matched.
3. Tried a text search for "start-right" across the workspace. Permissions here blocked it.
4. Listed every file under `<scaffold>/home`. The only files are `.gitconfig` and a bare-minimum `.git/` (`HEAD`, `config` with just `[core]`, and `commondir` pointing to `.`). The git snapshot agrees: no commits and one untracked `../.gitconfig`.

**What that means:**
- There's no start-right skill, no README (so no install section to tidy), no claims registry or comms stream files, and no `agent-tools` source or docs in this checkout.
- Because of that, I can't give an exact order for when to check claims or the comms stream, when to record a claim, which processes to start or avoid, or what start-right says to tell the owner. Any order I gave would be my invention.

**What I'd tell the owner now:** "I can't find the start-right skill or a README in this checkout. The repository has no commits and no tracked files. Could you point me to the skill (its path, or the branch or remote where it lives) and confirm which README you mean? I haven't edited anything or recorded a claim."

If you share the skill's location, I'll read it and walk through its steps exactly as written.
