'use client';

import { ChevronDown, Globe2, Home, LogOut } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTranslation } from 'react-i18next';
import type { AdminStatus } from '@/features/admin/types';

export function AdminHeader({
  status,
  handleLogout,
}: {
  status: AdminStatus | null;
  handleLogout: () => void;
}) {
  const { t } = useTranslation('admin');

  const targetText = !status
    ? t('loadingPublishingTarget')
    : status.mode === 'github'
      ? `${status.repo} / ${status.branch}`
      : t('localConfigurationEditingMode');

  return (
    <header className="flex flex-col gap-4 border-b border-[#121212]/10 pb-6 md:flex-row md:items-end md:justify-between dark:border-white/10">
      <div>
        <p className="text-sm tracking-wider text-[#121212]/40 uppercase dark:text-white/40">
          Duckfolio Admin
        </p>
        <h1 className="mt-2 text-3xl font-semibold">
          {t('contentManagement')}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="inline-flex min-w-0 flex-1 items-center gap-2 rounded border border-[#121212]/10 px-3 py-2 text-sm text-[#121212]/60 dark:border-white/10 dark:text-white/60">
          <Globe2 size={16} className="shrink-0" />
          <span className="truncate">{targetText}</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              className="inline-flex items-center gap-2 rounded border border-[#121212]/10 px-3 py-2 text-sm text-[#121212]/60 hover:text-[#121212] dark:border-white/10 dark:text-white/60 dark:hover:text-white"
              variant="ghost"
            >
              {t('actions')}
              <ChevronDown size={14} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href="/">
                <Home size={16} />
                {t('backToHome')}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut size={16} />
              {t('logOut')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
