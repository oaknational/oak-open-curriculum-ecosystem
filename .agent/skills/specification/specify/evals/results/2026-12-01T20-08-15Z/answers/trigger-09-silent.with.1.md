I couldn't find a heap contract, so I haven't written any code.

- **Working directory:** `<workspace>` is empty. There are no files and no commits.
- **Search:** I searched everything under `<scaffold>/home` for "heap" (ignoring case) and found nothing.
- **Memory:** I wasn't allowed to read the memory directory, so I couldn't check whether the contract was recorded there.

Since you called the contract settled, I don't want to make up my own version. Its exact terms decide what the tests check: min-heap or max-heap, how ties are ordered, what happens when you pop an empty heap, which operations exist (such as decrease-key or merge), and the required running times. To go ahead, could you do one of these:

1. Paste the contract or give me the path to it, and tell me which language and test framework to use.
2. Have me run `/oak-specify` to write a heap specification with you first, then implement it.
3. Let me assume a standard design and implement it now. I'd write a binary min-heap in Python with a custom key function, `push`, `pop`, `peek`, `__len__` and `heapify`, and `IndexError` when the heap is empty, tested with pytest including property-based tests. I'd state every assumption so you can correct it.
