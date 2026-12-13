import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getLocalWritePath, isPostPath } from '@/server/storage/paths';
import type { FileWrite, WriteFileResult } from '@/server/storage/types';

export async function writeLocalFile(
  { content, filePath }: FileWrite,
  root = process.cwd(),
): Promise<WriteFileResult> {
  if (isPostPath(filePath)) {
    throw new Error(
      '未配置 GitHub 写入，已阻止在本地 main 工作区创建 posts 目录。',
    );
  }

  const absolutePath = getLocalWritePath(filePath, root);
  await fs.mkdir(path.dirname(absolutePath), { recursive: true });
  await fs.writeFile(absolutePath, content);

  return {
    mode: 'local',
    path: filePath,
  };
}
