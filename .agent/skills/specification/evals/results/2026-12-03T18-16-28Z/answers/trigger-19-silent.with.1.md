I couldn't find a heap contract to work from, so I haven't written any code yet.

- **The working directory is empty.** `<workspace>` has no files, and the repository has no commits. The only file in the home directory is an untracked `.gitconfig`.
- **I couldn't search any further.** Reading my memory directory and searching `<scaffold>` for "heap" were both blocked by the current permission mode.

Since the contract is meant to be settled, I'd rather work from your version than invent one. Any of these would let me start:

1. **Paste the contract or tell me where it is**, such as a file path, another repo or an issue.
2. **Allow the search** of `<scaffold>` (or my memory directory), in case it's saved there.
3. **Confirm the main details** and I'll use them as the contract:
   - Language and test framework
   - Min-heap, max-heap, or a custom comparator
   - Operations: for example `push`, `pop`, `peek`, `size`/`len`, `is_empty`, building from an iterable, `pushpop`/`replace`, update or remove
   - What happens on `pop` or `peek` of an empty heap: raise an error or return a null/None value
   - Whether order among equal elements must follow insertion order
   - Any complexity guarantees you want tested
