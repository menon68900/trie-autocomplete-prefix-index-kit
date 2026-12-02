/**
 * Core trie implementation for prefix-based autocomplete.
 *
 * The trie stores words as sequences of characters, with each node holding a
 * map of child characters to child nodes. A terminal flag marks the end of a
 * word. This structure allows O(k) prefix lookup where k is the prefix length,
 * followed by a depth-first collection of all completions.
 *
 * The implementation is intentionally minimal: no ranking, no frequency
 * weighting, no deletion. Those would complicate the API and the tests without
 * serving the stated purpose of returning matching completions.
 */

export class Trie {
  constructor() {
    this.root = { children: new Map(), terminal: false };
    this.size = 0;
  }

  /**
   * Insert a word into the trie. Duplicate insertions are ignored so that
   * `size` reflects the number of distinct words, which is what callers
   * usually expect from a word list.
   *
   * @param {string} word
   * @returns {boolean} true if the word was newly inserted, false if it was
   *   already present or empty.
   */
  insert(word) {
    if (typeof word !== 'string' || word.length === 0) {
      return false;
    }

    let node = this.root;
    for (const ch of word) {
      let next = node.children.get(ch);
      if (next === undefined) {
        next = { children: new Map(), terminal: false };
        node.children.set(ch, next);
      }
      node = next;
    }

    if (node.terminal) {
      return false;
    }
    node.terminal = true;
    this.size += 1;
    return true;
  }

  /**
   * Return all words in the trie that start with the given prefix.
   * The result is sorted lexicographically so that callers get a stable,
   * deterministic order regardless of insertion order.
   *
   * @param {string} prefix
   * @returns {string[]}
   */
  completions(prefix) {
    if (typeof prefix !== 'string') {
      return [];
    }

    let node = this.root;
    for (const ch of prefix) {
      const next = node.children.get(ch);
      if (next === undefined) {
        return [];
      }
      node = next;
    }

    const results = [];
    this._collect(node, prefix, results);
    results.sort();
    return results;
  }

  /**
   * Depth-first walk from `node`, appending terminal words to `out`.
   * The prefix parameter carries the path taken so far so we do not need to
   * reconstruct it from parent pointers.
   *
   * @param {{children: Map<string, any>, terminal: boolean}} node
   * @param {string} prefix
   * @param {string[]} out
   */
  _collect(node, prefix, out) {
    if (node.terminal) {
      out.push(prefix);
    }
    // Iterating a Map preserves insertion order, but we sort at the end, so
    // the order here does not affect the final result.
    for (const [ch, child] of node.children) {
      this._collect(child, prefix + ch, out);
    }
  }

  /**
   * Number of distinct words stored in the trie.
   * @returns {number}
   */
  get wordCount() {
    return this.size;
  }

  /**
   * Check whether a complete word exists in the trie.
   * @param {string} word
   * @returns {boolean}
   */
  has(word) {
    if (typeof word !== 'string' || word.length === 0) {
      return false;
    }
    let node = this.root;
    for (const ch of word) {
      const next = node.children.get(ch);
      if (next === undefined) {
        return false;
      }
      node = next;
    }
    return node.terminal;
  }
}
