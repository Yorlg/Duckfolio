import 'server-only';
import { adminHandler } from '@/server/http/admin';
import { AdminHttpError } from '@/server/http/error';
import { deleteRepositoryMediaFile, listRepositoryMedia } from './repository';
import { uploadMedia } from './upload';

export const handleListMedia = adminHandler('媒体列表读取失败。', async () => {
  return Response.json({ files: await listRepositoryMedia() });
});

export const handleUploadMedia = adminHandler(
  '文件上传失败。',
  async (request) => {
    const form = await request.formData();
    return Response.json(await uploadMedia(form.get('file')));
  },
);

export const handleDeleteMedia = adminHandler(
  '媒体文件删除失败。',
  async (request) => {
    const mediaPath = new URL(request.url).searchParams.get('path');
    if (!mediaPath) throw new AdminHttpError('请指定要删除的媒体路径。', 400);
    return Response.json({
      message: '媒体文件已删除。',
      result: await deleteRepositoryMediaFile(mediaPath),
    });
  },
);
