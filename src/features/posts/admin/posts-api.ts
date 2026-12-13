import type { AdminPostDetail, AdminPostSummary } from '@/features/posts/types';
import { readAdminResponse } from '@/lib/admin-api';

interface PublishPostInput {
  content: string;
  date: string;
  description: string;
  draft: boolean;
  originalSlug: string | null;
  slug: string;
  tags: string[];
  title: string;
}

interface PublishPostResponse {
  message?: string;
  result?: { mode?: string; path?: string; repo?: string };
  slug?: string;
  cleanupError?: string;
}

export async function fetchAdminPosts(adminToken: string, fallback: string) {
  const response = await fetch('/api/admin/posts', {
    headers: { 'x-admin-token': adminToken },
  });
  return readAdminResponse<{ posts: AdminPostSummary[] }>(response, fallback);
}

export async function fetchAdminPost(
  adminToken: string,
  slug: string,
  fallback: string,
) {
  const response = await fetch(
    `/api/admin/posts?slug=${encodeURIComponent(slug)}`,
    {
      headers: {
        'x-admin-token': adminToken,
      },
    },
  );
  return readAdminResponse<{ post: AdminPostDetail }>(response, fallback);
}

export async function setPostDraft(
  adminToken: string,
  slug: string,
  draft: boolean,
  fallback: string,
) {
  const response = await fetch('/api/admin/posts', {
    body: JSON.stringify({
      draft,
      operation: 'visibility',
      slug,
    }),
    headers: {
      'Content-Type': 'application/json',
      'x-admin-token': adminToken,
    },
    method: 'PATCH',
  });
  return readAdminResponse<{ message?: string }>(response, fallback);
}

export async function deleteAdminPost(
  adminToken: string,
  slug: string,
  fallback: string,
) {
  const response = await fetch(
    `/api/admin/posts?slug=${encodeURIComponent(slug)}`,
    {
      headers: {
        'x-admin-token': adminToken,
      },
      method: 'DELETE',
    },
  );
  return readAdminResponse<{ message?: string }>(response, fallback);
}

export async function saveAdminPost(
  adminToken: string,
  post: PublishPostInput,
  fallback: string,
) {
  const response = await fetch('/api/admin/posts', {
    body: JSON.stringify(post),
    headers: {
      'Content-Type': 'application/json',
      'x-admin-token': adminToken,
    },
    method: 'POST',
  });
  return readAdminResponse<PublishPostResponse>(response, fallback);
}
