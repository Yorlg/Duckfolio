import type { ReactNode } from 'react';
import { SiteControls } from '@/components/layout/SiteControls';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import { getMessages } from '@/server/i18n';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider translations={getMessages('admin')}>
      <div className="relative flex min-h-screen w-full flex-col overflow-x-clip text-[#121212] dark:text-[#f0f0f0]">
        <header className="sticky inset-x-0 top-0 z-40 w-full bg-background/90 px-4 py-2 backdrop-blur-md sm:px-8 sm:py-5">
          <div className="site-header-content flex justify-end">
            <SiteControls />
          </div>
        </header>
        {children}
      </div>
    </LanguageProvider>
  );
}
