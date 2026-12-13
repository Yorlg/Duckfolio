import 'server-only';
import { AdminHttpError } from '@/server/http/error';
import { writeRepositoryFile } from '@/server/storage/repository';

const MAX_MEDIA_SIZE = 50 * 1024 * 1024;

const allowedExtensions = new Set([
  'aac',
  'avif',
  'csv',
  'gif',
  'jpeg',
  'jpg',
  'm4a',
  'mov',
  'mp3',
  'mp4',
  'ogg',
  'pdf',
  'png',
  'txt',
  'wav',
  'webm',
  'webp',
  'zip',
]);

export async function uploadMedia(file: FormDataEntryValue | null) {
  if (!(file instanceof File)) {
    throw new AdminHttpError('请选择要上传的文件。', 400);
  }

  if (file.size <= 0) {
    throw new AdminHttpError('文件不能为空。', 400);
  }

  if (file.size > MAX_MEDIA_SIZE) {
    throw new AdminHttpError('文件不能超过 50MB。', 400);
  }

  const extension = getSafeExtension(file);

  if (!extension || !allowedExtensions.has(extension)) {
    throw new AdminHttpError('不支持该文件类型。', 400);
  }

  const now = new Date();
  const mediaType = getMediaType(file.type);
  const year = String(now.getFullYear());
  const fileName = `${formatTimestamp(now)}-${crypto.randomUUID().slice(0, 8)}.${extension}`;
  const mediaPath = `${mediaType}/${year}/${fileName}`;
  const repositoryPath = `content/media/${mediaPath}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const result = await writeRepositoryFile({
    content: buffer,
    filePath: repositoryPath,
    message: `feat: upload media ${fileName}`,
  });

  return {
    file: {
      appUrl: `/media/${mediaPath}`,
      key: repositoryPath,
      name: file.name,
      size: file.size,
      type: file.type,
      url: `/media/${mediaPath}`,
    },
    message: '文件上传成功。',
    result,
  };
}

function getMediaType(mimeType: string) {
  if (mimeType.startsWith('image/')) return 'photos';
  if (mimeType.startsWith('video/')) return 'videos';
  if (mimeType.startsWith('audio/')) return 'audio';

  return 'files';
}

function getSafeExtension(file: File) {
  const nameExtension = file.name.split('.').pop()?.toLowerCase() || '';

  return nameExtension.replace(/[^a-z0-9]/g, '');
}

function formatTimestamp(date: Date) {
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());

  return `${month}-${day}-${hours}-${minutes}-${seconds}`;
}

function pad(value: number) {
  return String(value).padStart(2, '0');
}
