import assert from 'node:assert/strict';
import test from 'node:test';
import { createAiModelFactory } from '@/features/ai/server/model-provider';
import { POST as listModels } from '@/app/api/ai/models/route';

test('a custom endpoint cannot inherit the server key, but the configured endpoint keeps its model', (t) => {
  const saved = process.env;
  process.env = {
    NODE_ENV: 'test',
    AI_BASE_URL: 'https://default.example/v1',
    AI_GATEWAY_API_KEY: 'isolated',
    AI_MODEL: 'example/configured',
  };
  t.after(() => {
    process.env = saved;
  });
  const custom = 'https://custom.example/v1';
  assert.equal(createAiModelFactory({ baseURL: custom }), null);
  assert.equal(createAiModelFactory({})?.primaryModelId(), 'configured');
  assert.equal(
    createAiModelFactory({ baseURL: custom, apiKey: 'user' })?.primaryModelId(
      'custom/selected',
    ),
    'selected',
  );
});

test('model discovery rejects missing credentials and ignores non-string upstream IDs', async (t) => {
  const request = (apiKey: string) =>
    new Request('https://site.example/api/ai/models', {
      method: 'POST',
      body: JSON.stringify({ apiKey, baseURL: 'https://provider.example/v1/' }),
    });
  const upstream = t.mock.method(
    globalThis,
    'fetch',
    async (url: string, init: RequestInit) => {
      assert.equal(url, 'https://provider.example/v1/models');
      assert.equal(
        new Headers(init?.headers).get('authorization'),
        'Bearer user',
      );
      return Response.json({ data: [{ id: 'model' }, { id: 5 }, { id: '' }] });
    },
  );
  assert.equal((await listModels(request(' '))).status, 400);
  assert.equal(upstream.mock.callCount(), 0);
  const result = await listModels(request('user'));
  assert.deepEqual(await result.json(), {
    models: [{ label: 'model', value: 'model' }],
  });
});
