import 'server-only';
import { AdminHttpError } from '@/server/http/error';
import { writeRepositoryFile } from '@/server/storage/repository';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

const PNG_END = Buffer.from([0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130]);

const imagePaths = {
  avatar: 'public/avatar.png',
  logo: 'public/logo.png',
} as const;

export async function saveSiteImage(formData: FormData) {
  const kind = formData.get('kind');
  const file = formData.get('file');

  if (kind !== 'avatar' && kind !== 'logo') {
    throw new AdminHttpError('请选择头像或 Logo。', 400);
  }

  if (
    !(file instanceof File) ||
    file.type !== 'image/png' ||
    file.size < 45 ||
    file.size > MAX_IMAGE_SIZE
  ) {
    throw new AdminHttpError('请上传不超过 5MB 的 PNG 图片。', 400);
  }

  const content = Buffer.from(await file.arrayBuffer());
  const ihdr = content.subarray(12, 16).toString('ascii') === 'IHDR';
  if (
    !content.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE) ||
    content.readUInt32BE(8) !== 13 ||
    !ihdr ||
    content.readUInt32BE(16) === 0 ||
    content.readUInt32BE(20) === 0 ||
    !content.subarray(-PNG_END.length).equals(PNG_END)
  ) {
    throw new AdminHttpError('PNG 图片内容无效。', 400);
  }

  const filePath = imagePaths[kind];
  const result = await writeRepositoryFile({
    content,
    filePath,
    message: `chore: update site ${kind}`,
  });

  return {
    message: '站点图片已更新。',
    result,
    url: `/${kind}.png`,
  };
}
