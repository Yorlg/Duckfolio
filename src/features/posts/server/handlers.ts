import 'server-only';
import { normalizePostSlug } from '@/features/posts/utils';
import { adminHandler } from '@/server/http/admin';
import { AdminHttpError } from '@/server/http/error';
import {
  deleteRepositoryPost,
  listRepositoryPosts,
  readRepositoryPost,
  updateRepositoryPostDraft,
} from './repository';
import { savePost } from './save';

function requireSlug(value: unknown) {
  const slug = normalizePostSlug(String(value || ''));
  if (!slug) throw new AdminHttpError('请输入有效的文章路径。', 400);
  return slug;
}

export const handleGetPosts = adminHandler(
  '文章列表读取失败。',
  async (request) => {
    const slug = new URL(request.url).searchParams.get('slug');
    if (!slug) return Response.json({ posts: await listRepositoryPosts() });
    const post = await readRepositoryPost(slug);
    if (!post) throw new AdminHttpError('文章不存在。', 404);
    return Response.json({ post });
  },
);

export const handlePublishPost = adminHandler(
  '文章发布失败。',
  async (request) => {
    return Response.json(await savePost(await request.json()));
  },
);

export const handleUpdatePost = adminHandler(
  '文章更新失败。',
  async (request) => {
    const body = await request.json();
    if (body?.operation !== 'visibility')
      return Response.json(await savePost(body));
    const slug = requireSlug(body.slug);
    const draft = Boolean(body.draft);
    const result = await updateRepositoryPostDraft(slug, draft);
    return Response.json({
      message: draft ? '文章已设为草稿。' : '文章已设为公开。',
      result,
      slug,
    });
  },
);

export const handleDeletePost = adminHandler(
  '文章删除失败。',
  async (request) => {
    const slug = requireSlug(new URL(request.url).searchParams.get('slug'));
    return Response.json({
      message: '文章已删除。',
      result: await deleteRepositoryPost(slug),
      slug,
    });
  },
);
