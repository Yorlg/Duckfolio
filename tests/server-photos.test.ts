import assert from 'node:assert/strict';
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test, { type TestContext } from 'node:test';
import { createPhotoEntries } from '@/features/photos/server/entries';
import { readLocalPhoto } from '@/features/photos/server/local';
import { isPhotoPath } from '@/features/photos/server/paths';
import {
  importRepositoryPhoto,
  uploadRepositoryPhoto,
} from '@/features/photos/server/upload';
import {
  parsePhotoEdits,
  photoTimestamp,
} from '@/features/photos/server/validation';

test('photo paths reject hidden, absolute and traversal segments, including a symlinked parent', async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), 'duckfolio-gallery-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const gallery = path.join(root, 'photos');
  const elsewhere = path.join(root, 'elsewhere');
  await Promise.all([mkdir(gallery), mkdir(elsewhere)]);
  await writeFile(path.join(elsewhere, 'private.png'), 'private');
  await symlink(elsewhere, path.join(gallery, 'album'), 'junction');
  await writeFile(path.join(gallery, 'public.png'), 'public');
  t.mock.method(process, 'cwd', () => root);
  assert.equal((await readLocalPhoto('public.png'))?.toString(), 'public');
  assert.equal(await readLocalPhoto('album/private.png'), null);
  for (const id of [
    '../private.png',
    '/a.png',
    'C:\\a.png',
    'a/.secret.jpg',
    'a/b.svg',
  ]) {
    assert.equal(isPhotoPath(id), false);
  }
});

test('extension-specific sidecars take precedence over shared legacy descriptions', async () => {
  const metadata: Record<string, string> = {
    '湖.json': '{"text":"legacy","order":1}',
    '湖.jpg.json': '{"alt":"jpeg","hidden":true,"order":2}',
  };
  const entries = await createPhotoEntries(
    ['湖.jpg', '湖.png', ...Object.keys(metadata)],
    async (file) => metadata[file],
    true,
  );
  assert.deepEqual(
    entries.map(({ photo }) => [photo.src, photo.alt, photo.hidden]),
    [
      ['/photos/%E6%B9%96.png', 'legacy', false],
      ['/photos/%E6%B9%96.jpg', 'jpeg', true],
    ],
  );
  await assert.rejects(
    createPhotoEntries(['a.jpg', 'a.json'], async () => '[]', true),
    /photoMetadataInvalid/,
  );
});

async function localWorkspace(t: TestContext) {
  const workspace = await mkdtemp(path.join(tmpdir(), 'duckfolio-upload-'));
  t.after(() => rm(workspace, { recursive: true, force: true }));
  t.mock.method(process, 'cwd', () => workspace);
  const env = process.env;
  t.after(() => {
    process.env = env;
  });
  process.env = { NODE_ENV: 'test' };
  return workspace;
}

test('gallery imports copy only photos inside the media library', async (t) => {
  const workspace = await localWorkspace(t);
  const media = path.join(workspace, 'content', 'media', 'photos');
  const elsewhere = path.join(workspace, 'elsewhere');
  await mkdir(path.join(media, '2025'), { recursive: true });
  await mkdir(elsewhere);
  await writeFile(path.join(media, '2025', 'lake.png'), 'lake bytes');
  await writeFile(path.join(elsewhere, 'lake.png'), 'private');
  await symlink(elsewhere, path.join(media, '2024'), 'junction');

  const { photo } = await importRepositoryPhoto('photos/2025/lake.png');
  assert.equal(photo.alt, 'lake');
  assert.equal((await readLocalPhoto(photo.id))?.toString(), 'lake bytes');
  for (const name of ['photos/2024/lake.png', 'photos/2025/missing.png']) {
    await assert.rejects(importRepositoryPhoto(name), {
      code: 'photoNotFound',
      status: 400,
    });
  }
  await assert.rejects(importRepositoryPhoto('files/2025/lake.png'), {
    code: 'invalidPhotoPath',
    status: 400,
  });
});

test('concurrent local uploads reserve distinct stems across image formats, beyond JS safe integers', async (t) => {
  const root = path.join(await localWorkspace(t), 'photos');
  await mkdir(root);
  const prefix = 'p-2025-01-01-00-00-00-000';
  await writeFile(
    path.join(root, `${prefix}-9007199254740992.gif`),
    'existing',
  );
  const formats = ['.jpg', '.png'];
  const uploads = await Promise.all(
    formats.map((ext) =>
      uploadRepositoryPhoto(
        new File([ext], `lake-${ext.slice(1)}${ext}`),
        '2025-01-01T00:00:00.000Z',
      ),
    ),
  );
  const stems = uploads.map(({ photo }) => path.parse(photo.id).name).sort();
  assert.deepEqual(stems, [
    `${prefix}-9007199254740993`,
    `${prefix}-9007199254740994`,
  ]);
  for (const { photo } of uploads) {
    assert.equal(
      await readFile(path.join(root, photo.id), 'utf8'),
      path.extname(photo.id),
    );
    const sidecar = await readFile(
      path.join(root, `${path.parse(photo.id).name}.json`),
      'utf8',
    );
    assert.equal(
      JSON.parse(sidecar).alt,
      `lake-${path.extname(photo.id).slice(1)}`,
    );
  }
});

test('photo edits reject duplicate sidecar writes and invalid calendar timestamps', () => {
  const edit = { id: 'album/same.jpg', hidden: false, alt: 'Caption' };
  assert.throws(
    () => parsePhotoEdits([edit, { ...edit, alt: 'Conflicting' }]),
    /invalidPhotoList/,
  );
  assert.throws(
    () => photoTimestamp('2025-02-30T00:00:00.000Z'),
    /invalidPhotoTimestamp/,
  );
});
