import 'server-only';
import { z } from 'zod';
import { normalizePostSlug } from '@/features/posts/utils';
import { AdminHttpError } from '@/server/http/error';
import { writeRepositoryFile } from '@/server/storage/repository';
import { createPostMarkdown } from './article';
import { deleteRepositoryPost } from './repository';

const postInput = z.object({
  title: z.string().min(1, '请输入文章标题。'),
  slug: z.string().min(1, '请输入有效的文章路径。'),
  content: z.string().min(1, '文章正文不能为空。'),
  originalSlug: z.string(),
  date: z.string(),
  description: z.string(),
  tags: z.array(z.string()),
  draft: z.boolean(),
});

export function parsePostInput(input: unknown) {
  const body =
    input && typeof input === 'object'
      ? (input as Record<string, unknown>)
      : {};
  const title = String(body.title || '').trim();
  const parsed = postInput.safeParse({
    title,
    slug: normalizePostSlug(String(body.slug || title)),
    originalSlug: normalizePostSlug(String(body.originalSlug || '')),
    content: String(body.content || '').trim(),
    date: String(body.date || new Date().toISOString()),
    description: String(body.description || '').trim(),
    tags: Array.isArray(body.tags)
      ? body.tags.map((tag) => String(tag).trim()).filter(Boolean)
      : [],
    draft: Boolean(body.draft),
  });
  if (!parsed.success)
    throw new AdminHttpError(parsed.error.issues[0].message, 400);
  return parsed.data;
}

export async function savePost(body: unknown) {
  const input = parsePostInput(body);
  const { originalSlug, slug, title } = input;
  const result = await writeRepositoryFile({
    content: createPostMarkdown(input),
    filePath: `posts/${slug}.md`,
    message: originalSlug
      ? `chore: update post "${title}"`
      : `feat: publish post "${title}"`,
  });

  let cleanupError = '';
  if (originalSlug && originalSlug !== slug) {
    try {
      await deleteRepositoryPost(originalSlug);
    } catch (error) {
      cleanupError =
        error instanceof Error ? error.message : '旧文章路径删除失败。';
    }
  }

  return {
    cleanupError,
    message: cleanupError
      ? `文章已保存，但旧路径删除失败：${cleanupError}`
      : originalSlug
        ? '文章更新成功。'
        : '文章发布成功。',
    result,
    slug,
  };
}
