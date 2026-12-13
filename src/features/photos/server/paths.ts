import 'server-only';
import path from 'node:path';

const imageTypes: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
};

export function isSafePhotoPath(filePath: string): boolean {
  return filePath
    .split('/')
    .every(
      (part) =>
        Boolean(part) && !part.startsWith('.') && !/[\\\x00-\x1f:]/.test(part),
    );
}

export function photoContentType(filePath: string): string | undefined {
  return imageTypes[path.extname(filePath).toLowerCase()];
}

export function isPhotoPath(filePath: string): boolean {
  return isSafePhotoPath(filePath) && Boolean(photoContentType(filePath));
}

export function photoMetadataPath(filePath: string): string {
  return filePath.replace(/\.[^.]+$/, '.json');
}
