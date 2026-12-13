import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  createPostMarkdown,
  parsePostDetail,
} from '@/features/posts/server/article';
import { getAllPosts, getPostBySlug } from '@/features/posts/server/queries';
import { deleteRepositoryPost } from '@/features/posts/server/repository';
import { parsePostInput } from '@/features/posts/server/save';
import { getRepositoryTarget } from '@/server/env';
import { writeLocalFile } from '@/server/storage/local';
import { getLocalWritePath, toContentMediaPath } from '@/server/storage/paths';

test('incomplete GitHub credentials block post mutations rather than changing the local workspace', async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), 'duckfolio-posts-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const target = getRepositoryTarget({ GH_TOKEN: 'test-token' });
  assert.deepEqual(target, { mode: 'local', branch: 'deploy' });
  await assert.rejects(
    writeLocalFile(
      { filePath: 'posts/entry.md', content: 'body', message: '' },
      root,
    ),
    /本地 main/,
  );
  await assert.rejects(deleteRepositoryPost('entry', target), /本地 main/);
  assert.deepEqual(await readdir(root), []);
  assert.deepEqual(
    getRepositoryTarget({
      GITHUB_REPO: 'example/site',
      GH_TOKEN: 'test-token',
    }),
    {
      mode: 'github',
      repo: 'example/site',
      token: 'test-token',
      branch: 'deploy',
    },
  );
});

test('media paths tolerate legacy separators but never escape the upload categories', () => {
  const root = path.resolve('fixture');
  const file = toContentMediaPath('/photos\\2025\\a-1.png');
  assert.equal(
    getLocalWritePath(file, root),
    path.join(root, 'content', 'media', 'photos', '2025', 'a-1.png'),
  );
  for (const unsafe of [
    'photos/2025/../a.png',
    'videos/2025/C:\\movie.mp4',
    'other/2025/a.png',
  ]) {
    assert.throws(() => toContentMediaPath(unsafe), /不允许读取/);
  }
  assert.throws(
    () => getLocalWritePath('public/../avatar.png', root),
    /不允许写入/,
  );
});

test('normalized post inputs round-trip quoted YAML, legacy scalar values and Unicode slugs', () => {
  const input = parsePostInput({
    title: '  测试: "One"  ',
    content: '  # Intro\n\nBody  ',
    tags: [42, '', ' x:y '],
    date: '2025-05-06',
    draft: 1,
  });
  assert.equal(input.slug, '测试-one');
  const detail = parsePostDetail(
    `posts/${input.slug}.md`,
    createPostMarkdown(input),
  );
  assert.equal(detail.title, '测试: "One"');
  assert.deepEqual(detail.tags, ['42', 'x:y']);
  assert.equal(detail.date, '2025-05-06');
  assert.equal(detail.draft, true);
  assert.equal(detail.content.trimStart(), '# Intro\n\nBody');
  assert.throws(
    () => parsePostInput({ title: 'hello', slug: '...', content: 'body' }),
    /请输入有效的文章路径/,
  );
});

test('public listing filters drafts and the special 404 page without sending article bodies', async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), 'duckfolio-list-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const posts = path.join(root, 'posts');
  await mkdir(posts);
  t.mock.method(process, 'cwd', () => root);
  const files = {
    'draft.md': '---\ndraft: true\n---\nNot yet published',
    '404.md': 'Special not-found page',
    'notes.txt': 'Not a post',
    'older.md': 'No frontmatter',
    '新.md':
      '---\ndate: 2025-04-05\ntags: first, second\n---\n' + 'abc '.repeat(201),
  };
  await Promise.all(
    Object.entries(files).map(([name, source]) =>
      writeFile(path.join(posts, name), source),
    ),
  );
  const summaries = getAllPosts();
  assert.deepEqual(
    summaries.map(({ slug }) => slug),
    ['新', 'older'],
  );
  assert.equal(
    getPostBySlug(encodeURIComponent('新'))?.content.trim(),
    'abc '.repeat(201).trim(),
  );
  for (const slug of ['draft', '%', '..%2F新', '..%5C新', 'missing']) {
    assert.equal(getPostBySlug(slug), null);
  }
  assert.equal(summaries[0].date, '2025-04-05T00:00:00.000Z');
  assert.deepEqual(summaries[0].tags, ['first', 'second']);
  assert.equal(summaries[0].readingTime, '2min');
  assert.ok(!('content' in summaries[0]) && !('draft' in summaries[0]));
});
