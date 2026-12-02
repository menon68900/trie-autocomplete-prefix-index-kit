/**
 * Public entry point for trie-autocomplete-prefix-index-kit.
 *
 * Re-exports the Trie class and provides a convenience factory for building
 * a trie from an array of words.
 */

import { Trie } from './core.js';

export { Trie };

/**
 * Build a Trie from an iterable of words.
 *
 * The factory is provided because the common case is "I have a list, give me
 * completions" and constructing the Trie manually adds noise. Duplicates are
 * silently ignored, matching Trie.insert semantics.
 *
 * @param {Iterable<string>} words
 * @returns {Trie}
 */
export function buildTrie(words) {
  const trie = new Trie();
  if (words == null) {
    return trie;
  }
  for (const word of words) {
    trie.insert(word);
  }
  return trie;
}
