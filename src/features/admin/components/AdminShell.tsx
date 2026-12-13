'use client';

import { useMemo, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { useTranslation } from 'react-i18next';
import { Toaster } from 'sonner';
import type { AdminTab } from '@/features/admin/admin-tab';
import { AdminNoticeStack } from './AdminNoticeStack';
import { AdminHeader } from './AdminHeader';
import { AdminNavigation } from './AdminNavigation';
import { AdminLogin } from './AdminLogin';
import { useAdminAuth } from '@/features/admin/hooks/useAdminAuth';
import { useAdminStatus } from '@/features/admin/hooks/useAdminStatus';
import { useAdminSettings } from '@/features/settings/hooks/useAdminSettings';
import { useAdminPosts } from '@/features/posts/hooks/useAdminPosts';
import { PostsPanel } from '@/features/posts/admin/PostsPanel';
import { PostEditorPanel } from '@/features/posts/admin/PostEditorPanel';
import { PhotosPanel } from '@/features/photos/admin/PhotosPanel';
import { MediaPanel } from '@/features/media/admin/MediaPanel';
import { DashboardPanel } from '@/features/analytics/components/DashboardPanel';

const ConfigPanel = dynamic(() =>
  import('@/features/settings/admin/ConfigPanel').then(
    (module) => module.ConfigPanel,
  ),
);

export function AdminShell() {
  const { t } = useTranslation('admin');

  const [tab, setTab] = useState<AdminTab>('home');
  const [photosVisited, setPhotosVisited] = useState(false);

  const auth = useAdminAuth();
  const { adminToken } = auth;
  const { config, setConfig, isSavingConfig, saveConfig } =
    useAdminSettings(adminToken);
  const status = useAdminStatus(setConfig);
  const postManager = useAdminPosts(
    adminToken,
    tab === 'home' || tab === 'posts' ? tab : null,
    setTab,
  );

  const notices = useMemo<ReactNode[]>(() => {
    const nextNotices: ReactNode[] = [];

    if (!status?.hasAdminPassword) {
      nextNotices.push(t('missingAdminPasswordNotice'));
    }

    if (!status?.hasGitHubConfig) {
      nextNotices.push(t('missingGitHubConfigNotice'));
    }

    return nextNotices;
  }, [status?.hasAdminPassword, status?.hasGitHubConfig, t]);

  const navigate = (nextTab: AdminTab) => {
    if (nextTab === 'photos') setPhotosVisited(true);
    setTab(nextTab);
  };

  if (!auth.unlocked) return <AdminLogin {...auth} />;

  return (
    <main className="flex-1 overflow-x-hidden bg-white text-[#121212] dark:bg-black dark:text-white">
      <Toaster closeButton richColors position="top-center" />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 pt-6 pb-16 md:px-8 md:pt-8">
        <AdminHeader status={status} handleLogout={auth.handleLogout} />

        <AdminNoticeStack notices={notices} />

        <div className="flex flex-col gap-6 md:flex-row">
          <AdminNavigation tab={tab} onNavigate={navigate} />

          <div className="min-w-0 flex-1">
            {tab === 'home' ? (
              <DashboardPanel
                adminToken={adminToken}
                isLoading={postManager.isLoadingPosts}
                posts={postManager.posts}
              />
            ) : tab === 'post' ? (
              <PostEditorPanel
                editorKey={postManager.editorKey}
                editingSlug={postManager.editingSlug}
                isPublishing={postManager.isPublishing}
                post={postManager.post}
                onCancel={postManager.cancelPostEditing}
                onNewPost={postManager.resetPostForm}
                onPostChange={postManager.updatePost}
                onPublish={postManager.publishPost}
              />
            ) : tab === 'posts' ? (
              <PostsPanel
                isLoading={postManager.isLoadingPosts}
                mutatingSlug={postManager.mutatingPostSlug}
                posts={postManager.posts}
                onDeletePost={postManager.deletePost}
                onEditPost={postManager.editPost}
                onNewPost={postManager.resetPostForm}
                onRefresh={postManager.loadPosts}
                onToggleVisibility={postManager.togglePostVisibility}
              />
            ) : tab === 'media' ? (
              <MediaPanel adminToken={adminToken} />
            ) : tab === 'photos' ? null : (
              <ConfigPanel
                adminToken={adminToken}
                config={config}
                isSaving={isSavingConfig}
                onConfigChange={setConfig}
                onSave={saveConfig}
              />
            )}
            {photosVisited && (
              <div hidden={tab !== 'photos'}>
                <PhotosPanel adminToken={adminToken} />
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
