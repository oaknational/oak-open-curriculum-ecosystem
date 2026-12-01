I couldn't find a heap contract, so I haven't implemented anything yet.

- **The working directory is empty.** `<workspace>` has no files, and the repo has no commits yet. The only file in the parent directory is an untracked `.gitconfig`.
- **The rest of the search was blocked.** Reading the memory index and searching the wider directory for "heap" were both denied by the current permission settings.

I'd rather not make up a contract and call it "settled", because the details that matter would be guesses: min-heap or max-heap, the API, how an empty heap behaves, whether order is stable, the complexity bounds, and the language.

To go ahead, I need one of these:

1. **Where the contract is:** a file path, or paste the text here.
2. **Or permission** to search outside the working directory, if you think it's in memory or elsewhere under `<scaffold>`.
3. **Or the key terms**, and I'll write the contract down first, then build the heap and its tests against it. Those terms are the language, the ordering and comparator, the operations and their names, how errors on an empty heap work, and any complexity or stability rules.
