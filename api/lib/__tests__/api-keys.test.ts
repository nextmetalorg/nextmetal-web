import test from 'node:test';
import assert from 'node:assert/strict';
import { generateApiKey, hashApiKey } from '../api-keys.js';

test('generateApiKey returns 64 hex chars', () => {
  const key = generateApiKey();
  assert.equal(key.length, 64);
  assert.match(key, /^[0-9a-f]+$/);
});

test('hashApiKey returns 64 hex chars and is deterministic', () => {
  const key = 'sample';
  const h1 = hashApiKey(key);
  const h2 = hashApiKey(key);
  assert.equal(h1, h2);
  assert.equal(h1.length, 64);
  assert.match(h1, /^[0-9a-f]+$/);
});
