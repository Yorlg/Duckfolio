import type { ReactNode } from 'react';
import { Footer } from './Footer';
import { Navigation } from './Navigation';
import { SiteControls } from './SiteControls';

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-clip text-[#121212] dark:text-[#f0f0f0]">
      <header className="fixed inset-x-0 top-0 z-40 w-full bg-background/90 px-4 py-2 backdrop-blur-md sm:px-8 sm:py-5">
        <div className="site-header-content">
          <Navigation>
            <SiteControls />
          </Navigation>
        </div>
      </header>
      {children}
      <Footer />
    </div>
  );
}
