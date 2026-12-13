import 'server-only';
import { adminHandler } from '@/server/http/admin';
import { saveSettings } from './save';
import { saveSiteImage } from './site-image';

export const handleSaveConfig = adminHandler(
  '配置保存失败。',
  async (request) => {
    const result = await saveSettings(await request.json());
    return Response.json({ message: '配置保存成功。', result });
  },
);

export const handleSiteImage = adminHandler(
  '站点图片上传失败。',
  async (request) => {
    return Response.json(await saveSiteImage(await request.formData()));
  },
);
