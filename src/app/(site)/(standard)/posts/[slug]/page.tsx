import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPostBySlug } from '@/features/posts/server/queries';
import { renderMarkdownToHtml } from '@/features/posts/server/markdown';
import { PostContent } from '@/features/posts/components/PostContent';

interface PostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return {};
  }

  return {
    title: post.title,
    description: post.description,
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const { content, ...summary } = post;
  return (
    <PostContent
      post={summary}
      contentHtml={await renderMarkdownToHtml(content)}
    />
  );
}
