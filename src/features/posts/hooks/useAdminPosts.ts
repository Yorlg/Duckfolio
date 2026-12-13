'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminErrorKey } from '@/lib/admin-api';
import { adminMessageKeys } from '@/lib/admin-message-keys';
import { notify } from '@/lib/admin-notify';
import type { AdminPostSummary } from '@/features/posts/types';
import {
  fetchAdminPosts,
  fetchAdminPost,
  setPostDraft,
  deleteAdminPost,
  saveAdminPost,
} from '@/features/posts/admin/posts-api';
import { uploadPendingMediaAndRewriteContent } from '@/features/media/publish-pending-media';
import { createEmptyPostForm } from '@/features/posts/admin/post-form';
import {
  parseDateTime,
  toDatetimeLocal,
} from '@/features/posts/admin/post-dates';

const PUBLISH_LIST_REFRESH_DELAY_MS = 1600;

export function useAdminPosts(
  adminToken: string,
  listView: 'home' | 'posts' | null,
  navigate: (tab: 'post' | 'posts') => void,
) {
  const { t } = useTranslation('admin');

  const [isPublishing, setIsPublishing] = useState(false);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [posts, setPosts] = useState<AdminPostSummary[]>([]);
  const [post, setPost] = useState(createEmptyPostForm);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [editorKey, setEditorKey] = useState(0);
  const [mutatingPostSlug, setMutatingPostSlug] = useState<string | null>(null);
  const skipNextPostsAutoLoadRef = useRef(false);
  const pendingPublishedPostRef = useRef<AdminPostSummary | null>(null);

  const updatePost = (patch: Partial<typeof post>) => {
    setPost((current) => ({
      ...current,
      ...patch,
    }));
  };

  const clearPostForm = useCallback(() => {
    setPost(createEmptyPostForm());
    setEditingSlug(null);
    setEditorKey((current) => current + 1);
  }, []);

  const resetPostForm = useCallback(() => {
    clearPostForm();
    navigate('post');
  }, [clearPostForm, navigate]);

  const cancelPostEditing = useCallback(() => {
    clearPostForm();
    navigate('posts');
  }, [clearPostForm, navigate]);

  const loadPosts = useCallback(
    async (options?: { silentError?: boolean }) => {
      if (!adminToken) {
        setPosts([]);
        return;
      }

      setIsLoadingPosts(true);

      try {
        const data = await fetchAdminPosts(
          adminToken,
          t('failedToLoadThePostList'),
        );

        const nextPosts = data.posts || [];
        const pendingPost = pendingPublishedPostRef.current;
        const hasPendingPost =
          pendingPost &&
          nextPosts.some((item) => item.slug === pendingPost.slug);

        if (hasPendingPost) {
          pendingPublishedPostRef.current = null;
        }

        setPosts(
          pendingPost && !hasPendingPost
            ? [pendingPost, ...nextPosts]
            : nextPosts,
        );
      } catch (error) {
        if (!options?.silentError) {
          notify(t(adminErrorKey(error, 'failedToLoadThePostList')), 'error');
        }
      } finally {
        setIsLoadingPosts(false);
      }
    },
    [adminToken, t],
  );

  const editPost = async (slug: string) => {
    if (!adminToken) {
      notify(t('adminPasswordRequired'), 'warning');
      return;
    }

    setMutatingPostSlug(slug);

    try {
      const data = await fetchAdminPost(
        adminToken,
        slug,
        t('failedToLoadThePost'),
      );

      const detail = data.post;
      const date = parseDateTime(detail.date) ?? new Date();

      setPost({
        content: detail.content,
        date: toDatetimeLocal(date),
        description: detail.description,
        draft: detail.draft,
        slug: detail.slug,
        tags: detail.tags.join(', '),
        title: detail.title,
      });
      setEditingSlug(detail.slug);
      setEditorKey((current) => current + 1);
      navigate('post');
    } catch (error) {
      notify(t(adminErrorKey(error, 'failedToLoadThePost')), 'error');
    } finally {
      setMutatingPostSlug(null);
    }
  };

  const togglePostVisibility = async (targetPost: AdminPostSummary) => {
    if (!adminToken) {
      notify(t('adminPasswordRequired'), 'warning');
      return;
    }

    const nextDraft = !targetPost.draft;
    setMutatingPostSlug(targetPost.slug);

    try {
      const data = await setPostDraft(
        adminToken,
        targetPost.slug,
        nextDraft,
        t('failedToUpdatePostStatus'),
      );

      setPosts((current) =>
        current.map((item) =>
          item.slug === targetPost.slug ? { ...item, draft: nextDraft } : item,
        ),
      );

      if (editingSlug === targetPost.slug) {
        updatePost({ draft: nextDraft });
      }

      notify(
        data.message
          ? t(adminMessageKeys[data.message] ?? data.message)
          : t('postStatusUpdated'),
        'success',
      );
    } catch (error) {
      notify(t(adminErrorKey(error, 'failedToUpdatePostStatus')), 'error');
    } finally {
      setMutatingPostSlug(null);
    }
  };

  const deletePost = async (slug: string) => {
    if (!adminToken) {
      notify(t('adminPasswordRequired'), 'warning');
      return;
    }

    if (!window.confirm(t('confirmDeletePost', { slug }))) {
      return;
    }

    setMutatingPostSlug(slug);

    try {
      const data = await deleteAdminPost(
        adminToken,
        slug,
        t('failedToDeleteThePost'),
      );

      setPosts((current) => current.filter((item) => item.slug !== slug));
      if (pendingPublishedPostRef.current?.slug === slug) {
        pendingPublishedPostRef.current = null;
      }

      if (editingSlug === slug) {
        clearPostForm();
      }

      notify(
        data.message
          ? t(adminMessageKeys[data.message] ?? data.message)
          : t('postDeleted'),
        'success',
      );
    } catch (error) {
      notify(t(adminErrorKey(error, 'failedToDeleteThePost')), 'error');
    } finally {
      setMutatingPostSlug(null);
    }
  };

  useEffect(() => {
    if (listView) {
      if (skipNextPostsAutoLoadRef.current) {
        skipNextPostsAutoLoadRef.current = false;
        return;
      }

      void loadPosts();
    }
  }, [loadPosts, listView]);

  const publishPost = async () => {
    setIsPublishing(true);

    try {
      const finalContent = await uploadPendingMediaAndRewriteContent(
        post.content,
        adminToken,
      );
      const publishedDate = new Date(post.date || Date.now()).toISOString();
      const postTags = post.tags
        .split(/[,，]/)
        .map((tag) => tag.trim())
        .filter(Boolean);

      const data = await saveAdminPost(
        adminToken,
        {
          content: finalContent,
          date: publishedDate,
          description: post.description,
          draft: post.draft,
          originalSlug: editingSlug,
          slug: post.slug,
          tags: postTags,
          title: post.title,
        },
        t('failedToPublishThePost'),
      );

      const targetMessage = data.result
        ? data.result.mode === 'github'
          ? t('pushedToRepoPath', {
              path: data.result.path ?? '',
              repo: data.result.repo ?? '',
            })
          : t('writtenToPath', { path: data.result.path ?? '' })
        : t('postSaved');

      const publishedMessage = data.cleanupError
        ? t('postSavedOldPathCleanupFailed', {
            reason: t(adminMessageKeys[data.cleanupError] ?? data.cleanupError),
          })
        : data.message
          ? t(adminMessageKeys[data.message] ?? data.message)
          : '';
      const successMessage = publishedMessage
        ? publishedMessage + ' ' + targetMessage
        : targetMessage;
      const publishedSlug = data.slug || post.slug;
      const publishedPost: AdminPostSummary = {
        date: publishedDate,
        description: post.description,
        draft: post.draft,
        path: data.result?.path || `posts/${publishedSlug}.md`,
        slug: publishedSlug,
        tags: postTags,
        title: post.title,
      };

      clearPostForm();
      pendingPublishedPostRef.current = publishedPost;
      setPosts((current) => [
        publishedPost,
        ...current.filter((item) => item.slug !== publishedSlug),
      ]);
      skipNextPostsAutoLoadRef.current = true;
      navigate('posts');
      notify(successMessage, 'success');
      window.setTimeout(() => {
        void loadPosts({ silentError: true });
      }, PUBLISH_LIST_REFRESH_DELAY_MS);
    } catch (error) {
      notify(t(adminErrorKey(error, 'failedToPublishThePost')), 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  return {
    isPublishing,
    isLoadingPosts,
    posts,
    post,
    editingSlug,
    editorKey,
    mutatingPostSlug,
    updatePost,
    resetPostForm,
    cancelPostEditing,
    loadPosts,
    editPost,
    togglePostVisibility,
    deletePost,
    publishPost,
  };
}
