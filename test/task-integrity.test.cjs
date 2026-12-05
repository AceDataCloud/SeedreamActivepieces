const assert = require('node:assert/strict');
const test = require('node:test');
const { invoke, normalizeResult, prepareRequest } = require('../dist/src/lib/client.js');
const { httpClient } = require('../dist/src/lib/secure-http.js');

test('a missing or mismatched task never becomes a success', () => {
  assert.throws(() => normalizeResult({}, 'task', { retrieved: true }), /not found/);
  assert.throws(() => normalizeResult({ id: 'other', finished_at: 1, response: { task_id: 'other', data: [{ image_url: 'https://example.test/other.png' }] } }, 'task', { retrieved: true }), /original task/);
  assert.throws(() => normalizeResult({ finished_at: 1, response: { data: [{ image_url: 'https://example.test/no-id.png' }] } }, 'task', { retrieved: true }), /original task/);
  assert.throws(() => normalizeResult({ id: 'task', finished_at: 1, response: { success: true, data: [] } }, 'task', { retrieved: true }), /no final image/);
});

test('pending and failed task previews are withheld from every result field', () => {
  const pending = normalizeResult({ id: 'task', response: { data: [{ state: 'succeeded', image_url: 'https://example.test/preview.png', b64_json: 'preview-encoded' }] } }, 'task', { retrieved: true });
  assert.equal(pending.status, 'pending'); assert.deepEqual(pending.media_urls, []);
  assert.doesNotMatch(JSON.stringify(pending), /preview/);
  const child = normalizeResult({ id: 'task', finished_at: 1, response: { data: [{ state: 'pending', image_url: 'https://example.test/wait.png' }] } }, 'task', { retrieved: true });
  assert.equal(child.status, 'pending'); assert.doesNotMatch(JSON.stringify(child), /wait\.png/);
});

test('partial groups expose only successful images and suppress failed previews', () => {
  const result = normalizeResult({ id: 'task', finished_at: 1, response: { success: true, data: [
    { image_url: 'https://example.test/good.png' },
    { error: { code: 'failed' }, image_url: 'https://example.test/bad.png' },
    { success: false, image_url: 'https://example.test/failed-preview.png', b64_json: 'failed-encoded' },
  ] } }, 'task', { retrieved: true, partialAllowed: true });
  assert.equal(result.status, 'partial'); assert.equal(result.success, false);
  assert.deepEqual(result.media_urls, ['https://example.test/good.png']);
  assert.doesNotMatch(JSON.stringify(result), /bad\.png|failed-preview|failed-encoded/);
});

test('batch lookup preserves requested order and reports missing records', async () => {
  const original = httpClient.sendRequest, calls = [];
  httpClient.sendRequest = async request => { calls.push(request); return { body: { count: 2, items: [
    { id: 'second', finished_at: null, response: { data: [{ image_url: 'https://example.test/preview.png' }] } },
    null,
    { id: 'first', finished_at: 1, response: { task_id: 'first', success: true, data: [{ image_url: 'https://example.test/first.png' }] } },
  ] } }; };
  try {
    const result = await invoke('seedream_tasks_retrieve_batch', { ids: 'first,second\nmissing' }, 'offline-test');
    assert.equal(calls.length, 1); assert.deepEqual(calls[0].body, { action: 'retrieve_batch', ids: ['first','second','missing'] });
    assert.deepEqual(result.data.map(item => [item.task_id, item.status]), [['first','succeeded'],['second','pending'],['missing','not_found']]);
    assert.equal(result.status, 'pending'); assert.deepEqual(result.media_urls, ['https://example.test/first.png']);
    assert.doesNotMatch(JSON.stringify(result), /preview\.png/);
    httpClient.sendRequest = async () => ({ body: { items: [], count: 0 } });
    const missing = await invoke('seedream_tasks_retrieve_batch', { ids: '["missing"]' }, 'offline-test');
    assert.equal(missing.success, false); assert.equal(missing.data[0].status, 'not_found');
    httpClient.sendRequest = async () => ({ body: { items: [{ id: 'other', finished_at: null }] } });
    await assert.rejects(invoke('seedream_tasks_retrieve_batch', { ids: 'first' }, 'offline-test'), /original tasks/);
  } finally { httpClient.sendRequest = original; }
});

test('invalid batch inputs and missing creation IDs are rejected without retries', async () => {
  for (const ids of ['', 'a,a', '["a",1]', JSON.stringify(Array.from({ length: 51 }, (_, n) => `task-${n}`))]) {
    assert.throws(() => prepareRequest('seedream_tasks_retrieve_batch', { ids }));
  }
  const original = httpClient.sendRequest, calls = [];
  httpClient.sendRequest = async request => { calls.push(request); return { body: { success: true, data: [{ image_url: 'https://example.test/preview.png' }] } }; };
  try {
    await assert.rejects(invoke('seedream_generate_image', { prompt: 'A cat' }, 'offline-test'), /No task ID/);
    assert.equal(calls.length, 1); assert.equal(calls[0].retries, 0);
  } finally { httpClient.sendRequest = original; }
});
