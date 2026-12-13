import assert from 'node:assert/strict';
import test from 'node:test';
import { saveRepositoryPhotos } from '@/features/photos/server/gallery';
import { uploadRepositoryPhoto } from '@/features/photos/server/upload';
import { BranchConflict } from '@/server/github/trees';
import { readPhotoTree } from '@/features/photos/server/storage';

test('a truncated recursive gallery is walked by directory and never treated as a partial gallery', async (t) => {
  const target = {
    mode: 'github',
    token: 'isolated',
    repo: 'sample/site',
    branch: 'deploy',
  } as const;
  const head = { sha: 'commit', tree: { sha: 'root' } };
  let incomplete = false;
  t.mock.method(globalThis, 'fetch', async (input: string) => {
    const url = new URL(input);
    const sha = url.pathname.split('/').at(-1);
    if (sha === 'root')
      return Response.json({
        tree: [{ type: 'tree', path: 'photos', sha: 'album' }],
      });
    if (sha === 'album' && url.searchParams.has('recursive'))
      return Response.json({ truncated: true, tree: [] });
    if (sha === 'album')
      return Response.json({
        truncated: incomplete,
        tree: [{ type: 'tree', path: '2025', sha: 'folder' }],
      });
    assert.equal(sha, 'folder');
    return Response.json({ tree: [{ type: 'blob', path: 'lake.png' }] });
  });
  const items = await readPhotoTree(target, head);
  assert.deepEqual(
    items.map((item) => item.path),
    ['2025/lake.png'],
  );
  incomplete = true;
  await assert.rejects(readPhotoTree(target, head), {
    code: 'photoDirectoryTooLarge',
    status: 500,
  });
});

test('a stale gallery cannot overwrite concurrent work; a retried upload chooses a free name and commits both files', async (t) => {
  const saved = process.env;
  process.env = {
    NODE_ENV: 'test',
    GITHUB_TOKEN: 'isolated',
    GITHUB_REPO: 'sample/site',
  };
  t.after(() => {
    process.env = saved;
  });
  const prefix = 'p-2025-01-01-00-00-00-000';
  const batches: { path: string; content?: string; sha?: string }[][] = [];
  let revision = 1;
  t.mock.method(
    globalThis,
    'fetch',
    async (input: string, init: RequestInit) => {
      const endpoint = new URL(input);
      const api = endpoint.pathname.replace('/repos/sample/site/git/', '');
      const body = init.body && JSON.parse(String(init.body));
      switch (api) {
        case 'ref/heads/deploy':
          return Response.json({ object: { sha: `head${revision}` } });
        case `commits/head${revision}`:
          return Response.json({
            sha: `head${revision}`,
            tree: { sha: `root${revision}` },
          });
        case `trees/root${revision}`:
          return Response.json({
            tree: [{ type: 'tree', path: 'photos', sha: 'album' }],
          });
        case 'trees/album': {
          const names = ['lake.jpg', 'lake.png'];
          if (revision === 3) names.push(`${prefix}-1.gif`);
          return Response.json({
            tree: names.map((path) => ({ type: 'blob', mode: '100644', path })),
          });
        }
        case 'blobs':
          assert.equal(Buffer.from(body.content, 'base64').toString(), 'photo');
          return Response.json({ sha: 'image' });
        case 'trees':
          assert.equal(body.base_tree, `root${revision}`);
          batches.push(body.tree);
          return Response.json({ sha: 'next' });
        case 'commits':
          assert.deepEqual(body.parents, [`head${revision}`]);
          return Response.json({
            sha: 'candidate',
            html_url: 'https://example.invalid/candidate',
          });
        case 'refs/heads/deploy':
          assert.equal(init.method, 'PATCH');
          assert.deepEqual(body, { sha: 'candidate', force: false });
          if (revision < 3)
            return Response.json(
              { message: 'branch advanced' },
              { status: revision++ === 1 ? 409 : 422 },
            );
          return Response.json({});
        default:
          throw new Error(`Unexpected GitHub request: ${api}`);
      }
    },
  );
  await assert.rejects(
    saveRepositoryPhotos([
      { id: 'lake.png', alt: 'PNG', hidden: true },
      { id: 'lake.jpg', alt: 'JPEG', hidden: false },
    ]),
    BranchConflict,
  );
  assert.deepEqual(
    batches[0].map((entry) => [entry.path, JSON.parse(entry.content!)]),
    [
      ['photos/lake.png.json', { alt: 'PNG', hidden: true, order: 0 }],
      ['photos/lake.jpg.json', { alt: 'JPEG', hidden: false, order: 1 }],
    ],
  );
  const upload = await uploadRepositoryPhoto(
    new File(['photo'], 'City.png', { type: 'image/png' }),
    '2025-01-01T00:00:00.000Z',
  );
  assert.equal(upload.photo.id, `${prefix}-2.png`);
  assert.deepEqual(
    batches[2].map((entry) => entry.path),
    [`photos/${prefix}-2.json`, `photos/${prefix}-2.png`],
  );
  assert.equal(JSON.parse(batches[2][0].content!).alt, 'City');
  assert.equal(batches[2][1].sha, 'image');
});
