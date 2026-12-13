import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getRepositoryTarget, type RepositoryTarget } from '@/server/env';
import { readGitHubImage } from './files';
import { isPhotoPath, photoMetadataPath } from '@/features/photos/server/paths';
import {
  getLocalPhotoPath,
  readContainedPhoto,
} from '@/features/photos/server/local';
import { createPhoto } from '@/features/photos/server/entries';
import { readHead, BranchConflict } from '@/server/github/trees';
import { readPhotoTree, writePhotoFiles } from './storage';
import {
  photoTimestamp,
  nextPhotoSequence,
  PhotoRequestError,
} from '@/features/photos/server/validation';

async function uploadLocalPhoto(
  { prefix, extension, metadata }: PreparedPhoto,
  content: Buffer,
) {
  const photosDirectory = getLocalPhotoPath();
  await fs.mkdir(photosDirectory, { recursive: true });
  let sequence = nextPhotoSequence(prefix, await fs.readdir(photosDirectory));
  const temporary = getLocalPhotoPath(`.${crypto.randomUUID()}.tmp`);
  try {
    await fs.writeFile(temporary, content, { flag: 'wx' });
    for (;;) {
      const id = `${prefix}-${sequence++}${extension}`;
      const metadataPath = getLocalPhotoPath(photoMetadataPath(id));
      let reservation;
      try {
        // The shared sidecar reserves the name across formats and server processes.
        reservation = await fs.open(metadataPath, 'wx');
        await reservation.writeFile(`${JSON.stringify(metadata, null, 2)}\n`);
        await reservation.close();
        // Publish the completed image without replacing an existing file.
        await fs.link(temporary, getLocalPhotoPath(id));
        return {
          photo: createPhoto(id, metadata),
          result: { mode: 'local', path: 'photos/' },
        };
      } catch (error) {
        if (reservation) {
          await reservation.close();
          await fs.unlink(metadataPath);
        }
        if ((error as NodeJS.ErrnoException).code === 'EEXIST') continue;
        throw error;
      }
    }
  } finally {
    await fs.unlink(temporary).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
  }
}

interface PreparedPhoto {
  prefix: string;
  extension: string;
  metadata: { alt: string; order: number };
}

function preparePhoto(
  name: string,
  size: number,
  timestamp: unknown,
): PreparedPhoto {
  const extension = path.extname(name).toLowerCase();
  if (!isPhotoPath(`image${extension}`))
    throw new PhotoRequestError('unsupportedFileType');
  if (size <= 0) throw new PhotoRequestError('fileCannotBeEmpty');
  if (size > 50 * 1024 * 1024)
    throw new PhotoRequestError('fileMustBe50MBOrSmaller');
  const date = photoTimestamp(timestamp);
  const prefix = `p-${date.toISOString().slice(0, -1).replace(/[T:.]/g, '-')}`;
  const metadata = {
    alt: name.replace(/\.[^.]+$/, ''),
    order: -date.getTime(),
  };
  return { prefix, extension, metadata };
}

async function storePhoto(
  target: RepositoryTarget,
  photo: PreparedPhoto,
  content: Buffer,
) {
  if (target.mode === 'local') return uploadLocalPhoto(photo, content);

  const { prefix, extension, metadata } = photo;
  for (let attempt = 0; ; attempt++) {
    const head = await readHead(target);
    const names = (await readPhotoTree(target, head)).map(
      (entry) => entry.path,
    );
    const id = `${prefix}-${nextPhotoSequence(prefix, names)}${extension}`;
    const files = new Map<string, string | Buffer>([
      [photoMetadataPath(id), `${JSON.stringify(metadata, null, 2)}\n`],
      [id, content],
    ]);
    try {
      const result = await writePhotoFiles(
        target,
        files,
        `feat: upload photo ${id}`,
        head,
      );
      return { photo: createPhoto(id, metadata), result };
    } catch (error) {
      // Another upload may have claimed this name after we read the branch.
      if (!(error instanceof BranchConflict) || attempt >= 4) throw error;
    }
  }
}

export async function uploadRepositoryPhoto(file: File, timestamp?: unknown) {
  const photo = preparePhoto(file.name, file.size, timestamp);
  return storePhoto(
    getRepositoryTarget(),
    photo,
    Buffer.from(await file.arrayBuffer()),
  );
}

async function readLocalMediaPhoto(mediaPath: string) {
  if (mediaPath.includes('..')) return null;
  const directory = path.join(process.cwd(), 'content', 'media', 'photos');
  const relative = mediaPath.slice('photos/'.length);
  return readContainedPhoto(
    fs.realpath(directory),
    fs.realpath(path.join(directory, relative)),
  );
}

export async function importRepositoryPhoto(
  mediaPath: unknown,
  timestamp?: unknown,
) {
  if (
    typeof mediaPath !== 'string' ||
    !/^photos\/\d{4}\/[a-z0-9][a-z0-9.-]*\.[a-z0-9]+$/.test(mediaPath) ||
    !isPhotoPath(mediaPath)
  )
    throw new PhotoRequestError('invalidPhotoPath');
  const target = getRepositoryTarget();
  const content =
    target.mode === 'github'
      ? await readGitHubImage(target, `content/media/${mediaPath}`)
      : await readLocalMediaPhoto(mediaPath);
  if (!content) throw new PhotoRequestError('photoNotFound');
  return storePhoto(
    target,
    preparePhoto(path.basename(mediaPath), content.length, timestamp),
    content,
  );
}
