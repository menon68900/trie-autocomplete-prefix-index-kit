# trie-autocomplete-prefix-index-kit

Builds a trie from a word list and returns matching completions for a given prefix.

```js
import { buildTrie } from 'trie-autocomplete-prefix-index-kit';

const trie = buildTrie(['apple', 'app', 'apricot', 'banana']);
trie.completions('ap');   // ['app', 'apple', 'apricot']
trie.completions('app');  // ['app', 'apple']
trie.has('app');          // true
trie.wordCount;           // 4
```

The package exports two names:

- `Trie` — the class. Construct with `new Trie()`, then `insert(word)`, `completions(prefix)`, `has(word)`, and the `wordCount` getter.
- `buildTrie(words)` — a factory that takes an iterable of words and returns a populated `Trie`.

## Why this exists

A plain array scan for completions is O(n·k) per query: every word is checked
against the prefix. A trie walks the prefix once and then only visits the
subtree under that prefix, which is what you want when the same index is
queried many times.

The trade-off is memory: each node holds a `Map` of children, so a sparse word
list costs more than a flat array. The implementation deliberately omits
ranking, frequency counts, and deletion. Those features change the shape of
the data structure and the API, and they are not needed to answer "which words
start with this prefix?".

## Edge cases

- Empty strings are ignored by `insert` and `buildTrie`; they are not words.
- Duplicate insertions are no-ops. `wordCount` counts distinct words.
- `completions` sorts its result lexicographically, so the order is stable
  regardless of insertion order. If you need relevance ranking, sort the
  returned array yourself with your own scoring function.
- A prefix that is itself a complete word is included in the results (e.g.
  `completions('app')` includes `'app'` if it was inserted).
- Non-string arguments to `insert`, `completions`, and `has` are handled
  without throwing: `insert` returns `false`, `completions` returns `[]`, and
  `has` returns `false`.
- Unicode is handled at the code-point level via `for...of`, so `'café'` and
  `'cafe'` are distinct prefixes.
