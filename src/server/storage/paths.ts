import 'server-only';
import path from 'node:path';

const allowedLocalFiles = new Set([
  'public/platform-config.json',
  'public/avatar.png',
  'public/logo.png',
]);

const mediaPathPattern =
  /^content\/media\/(photos|videos|audio|files)\/\d{4}\/[a-z0-9][a-z0-9.-]*\.[a-z0-9]+$/;

export function assertAllowedPath(filePath: string) {
  const normalized = filePath.replace(/\\/g, '/');

  if (
    !isPostPath(normalized) &&
    !allowedLocalFiles.has(normalized) &&
    !isMediaPath(normalized)
  ) {
    throw new Error('不允许写入该路径。');
  }

  if (normalized.includes('..')) {
    throw new Error('不允许写入该路径。');
  }
}

export function getLocalWritePath(filePath: string, root = process.cwd()) {
  assertAllowedPath(filePath);

  const normalized = filePath.replace(/\\/g, '/');

  if (allowedLocalFiles.has(normalized)) {
    return path.join(root, 'public', path.basename(normalized));
  }

  if (isMediaPath(normalized)) {
    const [, , mediaType, year, fileName] = normalized.split('/');

    return path.join(root, 'content', 'media', mediaType, year, fileName);
  }

  throw new Error('本地模式只允许保存站点配置和媒体文件。');
}

export function getLocalPostReadPath(filePath: string) {
  assertAllowedPath(filePath);

  const normalized = filePath.replace(/\\/g, '/');

  if (!isPostPath(normalized)) {
    throw new Error('不允许读取该路径。');
  }

  return path.join(process.cwd(), 'posts', path.basename(normalized));
}

export function isPostPath(filePath: string) {
  const normalized = filePath.replace(/\\/g, '/');

  return normalized.startsWith('posts/') && normalized.endsWith('.md');
}

function isMediaPath(filePath: string) {
  const normalized = filePath.replace(/\\/g, '/');

  return mediaPathPattern.test(normalized);
}

export function toContentMediaPath(mediaPath: string) {
  const normalized = mediaPath.replace(/\\/g, '/').replace(/^\/+/, '');
  const filePath = `content/media/${normalized}`;

  if (!isMediaPath(filePath)) {
    throw new Error('不允许读取该路径。');
  }

  return filePath;
}
