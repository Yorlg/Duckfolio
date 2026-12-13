import assert from 'node:assert/strict';
import test from 'node:test';
import { POST as verify } from '@/app/api/admin/verify/route';
import { POST as publish } from '@/app/api/admin/publish-post/route';
import { GET, PATCH, DELETE } from '@/app/api/admin/posts/route';
import { PUT as editPhotos } from '@/app/api/admin/photos/route';
import { getAdminErrorMessage, readAdminResponse } from '@/lib/admin-api';

test('unknown server error codes preserve the original message', () => {
  assert.equal(
    getAdminErrorMessage({ code: 'futureError', message: 'Server detail' }),
    'Server detail',
  );
});

const password = 'isolated-admin';
const url = 'https://example.invalid/api/admin/posts';
function request(method: string, body?: unknown, slug?: string) {
  return new Request(slug ? `${url}?slug=${encodeURIComponent(slug)}` : url, {
    headers: { 'x-admin-token': password, 'Content-Type': 'application/json' },
    method,
    body: JSON.stringify(body),
  });
}

test('auth runs before parsing, and callers keep the original verify and error semantics', async (t) => {
  const saved = process.env;
  process.env = { NODE_ENV: 'test', ADMIN_PASSWORD: password };
  t.after(() => {
    process.env = saved;
  });
  const unauthorized = new Request(url, { method: 'POST', body: '{' });
  const denied = verify(unauthorized);
  assert.equal(denied.status, 401);
  assert.deepEqual(await denied.json(), { ok: false });
  const blocked = await publish(unauthorized);
  assert.equal(blocked.status, 401);
  assert.deepEqual(await blocked.json(), {
    message: '管理员口令未配置或不正确。',
    code: 'invalidAdminPassword',
  });
  assert.deepEqual(await verify(request('POST')).json(), { ok: true });
  const invalid = await publish(
    request('POST', { title: 'Empty', content: ' ' }),
  );
  assert.equal(invalid.status, 400);
  await assert.rejects(
    readAdminResponse(invalid, 'fallback'),
    /postBodyCannotBeEmpty/,
  );
  const photos = await editPhotos(
    request('PUT', { photos: [{ id: '../a.jpg', hidden: false, alt: '' }] }),
  );
  assert.equal(photos.status, 400);
  assert.equal((await photos.json()).code, 'invalidPhotoList');
  const local = await publish(
    request('POST', { title: 'A', content: 'first' }),
  );
  assert.equal(local.status, 500);
  assert.equal((await local.json()).code, 'localPostCreateBlocked');
  delete process.env.ADMIN_PASSWORD;
  assert.equal(verify(request('POST')).status, 401);
});

test('publishing, hiding, renaming and deleting use the configured branch and existing file revision', async (t) => {
  const saved = process.env;
  process.env = {
    NODE_ENV: 'test',
    ADMIN_PASSWORD: password,
    GH_TOKEN: 'isolated',
    GITHUB_REPO: 'sample/site',
    GITHUB_BRANCH: 'personal/content',
  };
  t.after(() => {
    process.env = saved;
  });
  const files = new Map<string, { content: string; sha: string }>();
  let revision = 0;
  t.mock.method(
    globalThis,
    'fetch',
    async (input: string, init: RequestInit) => {
      const endpoint = new URL(input);
      assert.equal(endpoint.origin, 'https://api.github.com');
      assert.equal(
        new Headers(init.headers).get('Authorization'),
        'Bearer isolated',
      );
      const path = decodeURIComponent(endpoint.pathname);
      assert.match(path, /^\/repos\/sample\/site\/contents\/posts\/[^/]+\.md$/);
      const existing = files.get(path);
      if (!init.method || init.method === 'GET') {
        assert.equal(endpoint.searchParams.get('ref'), 'personal/content');
        return existing
          ? Response.json(existing)
          : new Response(null, { status: 404 });
      }
      const data = JSON.parse(String(init.body));
      assert.equal(data.branch, 'personal/content');
      assert.equal(data.sha, existing?.sha);
      if (init.method === 'DELETE') files.delete(path);
      else {
        assert.equal(init.method, 'PUT');
        files.set(path, { sha: String(++revision), content: data.content });
      }
      return Response.json({
        commit: { html_url: 'https://example.invalid/commit' },
      });
    },
  );
  const post = {
    title: '文章',
    date: '2026-01-01',
    content: '# 一',
    tags: ['tag'],
  };
  const created = await publish(request('POST', post));
  assert.equal(created.status, 200);
  assert.equal((await created.json()).result.path, 'posts/文章.md');
  const visibility = await PATCH(
    request('PATCH', { operation: 'visibility', slug: '文章', draft: true }),
  );
  assert.equal(visibility.status, 200);
  const draft = (await (await GET(request('GET', undefined, '文章'))).json())
    .post;
  assert.equal(draft.draft, true);
  assert.equal(draft.content.trim(), '# 一');
  const updated = await PATCH(
    request('PATCH', {
      ...post,
      content: 'Updated',
      originalSlug: '文章',
      slug: 'Renamed',
    }),
  );
  assert.equal((await updated.json()).cleanupError, '');
  assert.equal((await GET(request('GET', undefined, '文章'))).status, 404);
  const renamed = (
    await (await GET(request('GET', undefined, 'renamed'))).json()
  ).post;
  assert.equal(renamed.content.trim(), 'Updated');
  assert.equal(renamed.draft, false);
  assert.equal(
    (await DELETE(request('DELETE', undefined, 'renamed'))).status,
    200,
  );
  assert.equal(files.size, 0);
});
