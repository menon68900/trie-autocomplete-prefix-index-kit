import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Trie, buildTrie } from '../src/index.js';

test('empty trie returns no completions', () => {
  const trie = new Trie();
  assert.deepEqual(trie.completions('a'), []);
  assert.equal(trie.wordCount, 0);
});

test('insert returns true for new words and false for duplicates', () => {
  const trie = new Trie();
  assert.equal(trie.insert('apple'), true);
  assert.equal(trie.insert('apple'), false);
  assert.equal(trie.insert(''), false);
  assert.equal(trie.wordCount, 1);
});

test('completions returns all words with the given prefix, sorted', () => {
  const trie = buildTrie(['banana', 'apple', 'app', 'apricot', 'bat']);
  assert.deepEqual(trie.completions('ap'), ['app', 'apple', 'apricot']);
  assert.deepEqual(trie.completions('app'), ['app', 'apple']);
  assert.deepEqual(trie.completions('b'), ['banana', 'bat']);
});

test('completions for a full word includes the word itself', () => {
  const trie = buildTrie(['cat', 'catalog', 'category']);
  assert.deepEqual(trie.completions('cat'), ['cat', 'catalog', 'category']);
});

test('completions for a non-existent prefix returns empty array', () => {
  const trie = buildTrie(['hello', 'help']);
  assert.deepEqual(trie.completions('xyz'), []);
  assert.deepEqual(trie.completions('helloz'), []);
});

test('empty prefix returns all words sorted', () => {
  const trie = buildTrie(['zebra', 'apple', 'mango']);
  assert.deepEqual(trie.completions(''), ['apple', 'mango', 'zebra']);
});

test('has returns true only for complete words', () => {
  const trie = buildTrie(['app', 'apple']);
  assert.equal(trie.has('app'), true);
  assert.equal(trie.has('apple'), true);
  assert.equal(trie.has('ap'), false);
  assert.equal(trie.has('apples'), false);
  assert.equal(trie.has(''), false);
});

test('buildTrie ignores non-string and empty entries', () => {
  const trie = buildTrie(['ok', '', null, undefined, 42, 'fine']);
  assert.equal(trie.wordCount, 2);
  assert.deepEqual(trie.completions(''), ['fine', 'ok']);
});

test('buildTrie handles null input gracefully', () => {
  const trie = buildTrie(null);
  assert.equal(trie.wordCount, 0);
  assert.deepEqual(trie.completions('a'), []);
});

test('completions with non-string prefix returns empty array', () => {
  const trie = buildTrie(['alpha']);
  assert.deepEqual(trie.completions(123), []);
  assert.deepEqual(trie.completions(null), []);
});

test('unicode characters are treated as individual code points', () => {
  const trie = buildTrie(['café', 'cafeteria']);
  assert.deepEqual(trie.completions('café'), ['café']);
  assert.deepEqual(trie.completions('cafe'), ['cafeteria']);
});

test('inserting overlapping words does not corrupt the trie', () => {
  const trie = new Trie();
  trie.insert('a');
  trie.insert('ab');
  trie.insert('abc');
  trie.insert('abcd');
  assert.deepEqual(trie.completions('a'), ['a', 'ab', 'abc', 'abcd']);
  assert.deepEqual(trie.completions('abc'), ['abc', 'abcd']);
  assert.equal(trie.wordCount, 4);
});
