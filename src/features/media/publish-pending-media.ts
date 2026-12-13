import { uploadMediaFile } from './media-api';
import { drainPendingMedia } from './pending-media';

export async function uploadPendingMediaAndRewriteContent(
  content: string,
  adminToken: string,
): Promise<string> {
  const pending = drainPendingMedia();

  if (pending.size === 0) {
    return content;
  }

  let rewritten = content;

  for (const [blobUrl, file] of pending) {
    if (!rewritten.includes(blobUrl)) {
      URL.revokeObjectURL(blobUrl);
      continue;
    }

    const response = await uploadMediaFile(
      adminToken,
      file,
      `媒体文件 ${file.name} 上传失败。`,
    );
    const data = (await response.json()) as { file?: { url?: string } };
    const finalUrl = data.file?.url;

    if (finalUrl) {
      rewritten = rewritten.split(blobUrl).join(finalUrl);
    }

    URL.revokeObjectURL(blobUrl);
  }

  return rewritten;
}
