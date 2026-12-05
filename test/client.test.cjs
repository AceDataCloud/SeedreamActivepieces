const assert = require('node:assert/strict');
const test = require('node:test');
const { normalizeResult, prepareRequest } = require('../dist/src/lib/client.js');
const { endpoints } = require('../dist/src/lib/contracts.js');

test('every published action resolves to a bounded Ace API operation', () => {
  for (const [name, endpoint] of Object.entries(endpoints)) {
    assert.match(endpoint.path, /^\/[a-z0-9/_{}-]+$/i, name);
    assert.ok(['GET', 'POST', 'DELETE', 'PATCH', 'PUT'].includes(endpoint.method), name);
  }
});

test('an outer pending task hides preview media and nested success', () => {
  const result = normalizeResult({ id: 'same-task', finished_at: null, response: { state: 'succeeded', data: [{ image_url: 'https://example.com/preview.png' }] } }, 'same-task', { retrieved: true });
  assert.equal(result.status, 'pending');
  assert.deepEqual(result.media_urls, []);
  assert.doesNotMatch(JSON.stringify(result), /preview\.png/);
});

test('a completed task returns only final media and removes routing fields', () => {
  const result = normalizeResult({ id: 'same-task', finished_at: '2026-10-12T00:00:00Z', response: JSON.stringify({ state: 'completed', data: [{ image_url: 'https://example.com/final.png', supplier: 'internal' }] }) }, 'same-task', { retrieved: true });
  assert.equal(result.status, 'succeeded');
  assert.deepEqual(result.media_urls, ['https://example.com/final.png']);
  assert.equal(JSON.stringify(result).includes('internal'), false);
});

test('failure cannot be treated as successful preview media', () => {
  const result = normalizeResult({ id: 'same-task', finished_at: 1, response: { state: 'failed', error: { message: 'private detail' }, image_url: 'https://example.com/preview.png' } }, 'same-task', { retrieved: true });
  assert.equal(result.status, 'failed');
  assert.deepEqual(result.media_urls, []);
  assert.equal(JSON.stringify(result).includes('private detail'), false);
  assert.doesNotMatch(JSON.stringify(result), /preview\.png/);
});

test('Seedream generation uses async without a fake callback and validates required prompt', () => {
  const prepared = prepareRequest('seedream_generate_image', { prompt: 'Sunrise' });
  assert.equal(prepared.path, '/seedream/images');
  assert.equal(prepared.body.async, true);
  assert.equal(prepared.body.callback_url, undefined);
  assert.throws(() => prepareRequest('seedream_generate_image', {}), /prompt|required|Invalid/);
});

test('Seedream can return partial media without claiming full success', () => {
  const result = normalizeResult({ id: 'same-task', finished_at: '2026-10-12T00:00:00Z', response: { data: [{ state: 'succeeded', image_url: 'https://example.com/one.png' }, { state: 'failed', error: 'failed', image_url: 'https://example.com/bad-preview.png' }] } }, 'same-task', { retrieved: true, partialAllowed: true });
  assert.equal(result.status, 'partial');
  assert.equal(result.success, false);
  assert.deepEqual(result.media_urls, ['https://example.com/one.png']);
  assert.doesNotMatch(JSON.stringify(result), /bad-preview\.png/);
});

test('public contract examples prepare the documented request', () => {
  const examples = require('./contract-examples.json');
  for (const example of examples) {
    const prepared = prepareRequest(example.tool, example.inputs);
    assert.equal(prepared.method, example.method, example.name);
    assert.equal(prepared.path, example.path, example.name);
    for (const [key, value] of Object.entries(example.body || {})) {
      assert.deepEqual(prepared.body[key], value, `${example.name}: ${key}`);
    }
  }
});

test('Seedream exposes six image models and three split models without changing defaults', () => {
  const { seedream_generate_image, seedream_edit_image, seedream_decompose_image } = require('../dist/src/lib/actions.js');
  const { seedreamModels } = require('../dist/src/lib/contracts.js');
  for (const action of [seedream_generate_image, seedream_edit_image]) {
    assert.deepEqual(new Set(action.props.model.options.options.map(option => option.value)),
      new Set(Object.values(seedreamModels)));
    assert.equal(action.props.model.defaultValue, seedreamModels.lite);
  }
  assert.deepEqual(seedream_decompose_image.props.model.options.options.map(option => option.value),
    [seedreamModels.seedream55, seedreamModels.flash, seedreamModels.pro]);
  assert.equal(seedream_decompose_image.props.model.defaultValue, seedreamModels.pro);
});

test('every CE creation case prepares the intended async request or fails before HTTP', () => {
  const { cases } = require('../scripts/ce-fixture-cases.json');
  for (const entry of cases.filter(item => item.route === '/seedream/images')) {
    if (entry.request === null) {
      assert.throws(() => prepareRequest(entry.action, entry.input),
        error => error.message.toLowerCase().includes(entry.error.toLowerCase()), entry.name);
    } else {
      const request = prepareRequest(entry.action, entry.input);
      assert.equal(request.asynchronous, true, entry.name);
      assert.equal(request.readOnly, false, entry.name);
      assert.deepEqual(request.body, entry.request, entry.name);
    }
  }
});
