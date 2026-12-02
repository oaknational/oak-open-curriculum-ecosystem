I couldn't check the seam because there's nothing here to check. The working directory (`<workspace>`) is empty. The repo around it holds only a `.gitconfig` and git metadata, with no commits, no source code and no specs. I haven't seen either the API or the mapping tool, so I can't say whether they fit together.

To run the check I need:

1. **Which two things, and which versions.** The name, plus the exact version or commit, of the API and of the tool that maps its subjects. They need to be the versions you plan to ship.
2. **Where each one's rules are written down.** For example the API's OpenAPI or schema docs, the tool's README or design notes, and any tests or fixtures. If the only record is the code, point me to the repos.
3. **What the tool's output will be used for.** What a downstream system or person will do with the mapped result, and at what scale.

Once I have those, I'll test whether the API's promises cover what the tool takes for granted. Typical failures at a mapping step like this are:
- **Identity:** subject IDs that aren't stable, or the same subject appearing twice.
- **Meaning and units:** output that passes schema checks but means something different, such as the same field name with a different meaning or unit.
- **Missing or changing data:** nulls, unknown values, enums that gain new values, pagination and ordering.
- **Versions and failures:** a mismatch between the API version and what the tool expects, retries, partial failures, and what happens to input the tool can't map.

For each problem I'll give a concrete case where both sides work fine alone but fail together, and say which side needs to add the missing promise or check. If the check passes and you want a ship / don't-ship call for this release, that's a separate assessment I can do next.

Do you want to send paths or repos, or paste the two contracts here?
