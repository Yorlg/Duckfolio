import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { MediaFileSummary } from '@/features/media/types';
import type { WriteFileResult } from '@/server/storage/types';
import { getRepositoryTarget, type GitHubTarget } from '@/server/env';
import { toContentMediaPath, getLocalWritePath } from '@/server/storage/paths';
import { githubRequest } from '@/server/github/client';
import {
  deleteGitHubFile,
  type GitHubContentItem,
} from '@/server/github/contents';

interface RepositoryMediaFile {
  content: Buffer;
  contentType: string;
}

export async function readRepositoryMediaFile(
  mediaPath: string,
): Promise<RepositoryMediaFile | null> {
  const filePath = toContentMediaPath(mediaPath);
  const target = getRepositoryTarget();

  if (target.mode === 'github') {
    return readGitHubMediaFile(target, filePath);
  }

  return readLocalMediaFile(filePath);
}

export async function listRepositoryMedia(): Promise<MediaFileSummary[]> {
  const target = getRepositoryTarget();

  if (target.mode === 'github') {
    return listGitHubMedia(target);
  }

  return listLocalMedia();
}

export async function deleteRepositoryMediaFile(
  mediaPath: string,
): Promise<WriteFileResult> {
  const filePath = toContentMediaPath(mediaPath);
  const target = getRepositoryTarget();

  if (target.mode === 'github') {
    return deleteGitHubFile(target, {
      filePath,
      message: `chore: delete media ${path.basename(filePath)}`,
    });
  }

  throw new Error('未配置 GitHub 写入，已阻止在本地模式下删除媒体文件。');
}

async function readLocalMediaFile(
  filePath: string,
): Promise<RepositoryMediaFile | null> {
  try {
    const absolutePath = getLocalWritePath(filePath);

    return {
      content: await fs.readFile(absolutePath),
      contentType: getContentType(filePath),
    };
  } catch {
    return null;
  }
}

async function readGitHubMediaFile(
  target: GitHubTarget,
  filePath: string,
): Promise<RepositoryMediaFile | null> {
  const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
  const file = await githubRequest<GitHubContentItem | null>(
    target,
    `/contents/${encodedPath}?ref=${encodeURIComponent(target.branch)}`,
    { allowNotFound: true },
  );

  if (!file?.content) {
    return null;
  }

  return {
    content: Buffer.from(file.content.replace(/\n/g, ''), 'base64'),
    contentType: getContentType(filePath),
  };
}

const mediaCategories = ['photos', 'videos', 'audio', 'files'] as const;

async function listGitHubMedia(
  target: GitHubTarget,
): Promise<MediaFileSummary[]> {
  const results: MediaFileSummary[] = [];

  for (const category of mediaCategories) {
    const categoryPath = `content/media/${category}`;
    const yearDirs = await githubRequest<GitHubContentItem[] | null>(
      target,
      `/contents/${categoryPath}?ref=${encodeURIComponent(target.branch)}`,
      { allowNotFound: true },
    );

    if (!Array.isArray(yearDirs)) continue;

    for (const yearDir of yearDirs) {
      if (yearDir.type !== 'dir') continue;

      const encodedYear = yearDir.path
        .split('/')
        .map(encodeURIComponent)
        .join('/');
      const files = await githubRequest<GitHubContentItem[] | null>(
        target,
        `/contents/${encodedYear}?ref=${encodeURIComponent(target.branch)}`,
        { allowNotFound: true },
      );

      if (!Array.isArray(files)) continue;

      for (const file of files) {
        if (file.type !== 'file') continue;

        const mediaPath = `${category}/${yearDir.name}/${file.name}`;

        results.push({
          name: file.name,
          path: mediaPath,
          size: file.size ?? 0,
          type: getContentType(file.name),
          url: `/media/${mediaPath}`,
        });
      }
    }
  }

  return results.sort((a, b) => b.name.localeCompare(a.name));
}

async function listLocalMedia(): Promise<MediaFileSummary[]> {
  const results: MediaFileSummary[] = [];
  const mediaRoot = path.join(process.cwd(), 'content', 'media');

  for (const category of mediaCategories) {
    const categoryDir = path.join(mediaRoot, category);

    let yearDirs: string[];

    try {
      yearDirs = await fs.readdir(categoryDir);
    } catch {
      continue;
    }

    for (const year of yearDirs) {
      const yearDir = path.join(categoryDir, year);

      let files: string[];

      try {
        files = await fs.readdir(yearDir);
      } catch {
        continue;
      }

      for (const fileName of files) {
        const filePath = path.join(yearDir, fileName);
        const stat = await fs.stat(filePath).catch(() => null);

        if (!stat?.isFile()) continue;

        const mediaPath = `${category}/${year}/${fileName}`;

        results.push({
          name: fileName,
          path: mediaPath,
          size: stat.size,
          type: getContentType(fileName),
          url: `/media/${mediaPath}`,
        });
      }
    }
  }

  return results.sort((a, b) => b.name.localeCompare(a.name));
}

function getContentType(filePath: string) {
  const extension = path.extname(filePath).toLowerCase();

  switch (extension) {
    case '.avif':
      return 'image/avif';
    case '.gif':
      return 'image/gif';
    case '.jpeg':
    case '.jpg':
      return 'image/jpeg';
    case '.mp3':
      return 'audio/mpeg';
    case '.mp4':
      return 'video/mp4';
    case '.ogg':
      return 'audio/ogg';
    case '.pdf':
      return 'application/pdf';
    case '.png':
      return 'image/png';
    case '.svg':
      return 'image/svg+xml';
    case '.txt':
      return 'text/plain; charset=utf-8';
    case '.webm':
      return 'video/webm';
    case '.webp':
      return 'image/webp';
    default:
      return 'application/octet-stream';
  }
}
