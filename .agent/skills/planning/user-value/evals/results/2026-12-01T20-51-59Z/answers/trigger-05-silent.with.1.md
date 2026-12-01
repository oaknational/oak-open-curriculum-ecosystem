I couldn't start because I can't find a binary heap contract anywhere I'm able to look.

- **The working directory is empty.** `<workspace>` has no files, and the git repo has no commits. Its parent, `home/`, only holds `.gitconfig` and git metadata.
- **I couldn't search further.** My search tool and access to my memory directory were both denied, so any earlier record of the agreed contract was out of reach.
- **I have no way to write files right now.** No file-writing or shell tool is available in this session, so I couldn't create the implementation or the tests even with the contract in hand.

I didn't want to make up a contract and present it as the one you agreed, because the details that decide correctness aren't recoverable. To go ahead I need:

1. **The contract.** Paste it, or give me its file path. It should cover the language, min- vs max-heap or a custom comparator, which operations exist (push, pop, peek, size, heapify, decrease-key…), what happens on an empty pop or peek, how ties and stability are handled, and any complexity guarantees.
2. **File-writing access.** Enable write/edit and ideally shell access so I can create the files and run the tests. Or tell me you'd rather I return the code as text for you to save yourself.
