'use client';

import { BarChart3, Camera, ImageIcon, List, Settings2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import type { AdminTab } from '@/features/admin/admin-tab';

export function AdminNavigation({
  tab,
  onNavigate,
}: {
  tab: AdminTab;
  onNavigate: (tab: AdminTab) => void;
}) {
  const { t } = useTranslation('admin');

  return (
    <aside className="grid min-w-0 grid-cols-2 gap-2 md:w-[220px] md:shrink-0 md:grid-cols-1 md:self-start">
      <NavButton
        active={tab === 'home'}
        icon={<BarChart3 size={18} />}
        label={t('dashboard')}
        onClick={() => onNavigate('home')}
      />
      <NavButton
        active={tab === 'posts'}
        icon={<List size={18} />}
        label={t('postList')}
        onClick={() => onNavigate('posts')}
      />
      <NavButton
        active={tab === 'media'}
        icon={<ImageIcon size={18} />}
        label={t('mediaLibrary')}
        onClick={() => onNavigate('media')}
      />
      <NavButton
        active={tab === 'photos'}
        icon={<Camera size={18} />}
        label={t('photoManagement')}
        onClick={() => onNavigate('photos')}
      />
      <NavButton
        active={tab === 'config'}
        icon={<Settings2 size={18} />}
        label={t('siteConfiguration')}
        onClick={() => onNavigate('config')}
      />
    </aside>
  );
}

function NavButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      className={[
        'h-auto w-full justify-start rounded-lg px-4 py-3 text-left text-sm transition-colors',
        active
          ? 'bg-[#121212] text-white hover:bg-[#121212] hover:text-white dark:bg-white dark:text-black dark:hover:bg-white dark:hover:text-black'
          : 'bg-transparent text-[#121212]/60 hover:bg-[#121212]/5 hover:text-[#121212] dark:bg-transparent dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-white',
      ].join(' ')}
      type="button"
      variant="ghost"
      onClick={onClick}
    >
      {icon}
      {label}
    </Button>
  );
}
