'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { SITE_NAVIGATION } from '@/config/navigation';
import { useSwipeNavigation } from '@/hooks/useSwipeNavigation';

export function Navigation({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { t } = useTranslation();
  useSwipeNavigation(pathname);
  const activeSection = SITE_NAVIGATION.find(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  )?.name;

  return (
    <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 sm:gap-x-6">
      <div className="text-xl font-medium">
        <Link href="/">
          <Image src="/logo.png" alt="Logo" width={40} height={40} priority />
        </Link>
      </div>

      <nav className="order-last col-span-3 flex min-w-0 items-center justify-center gap-6 sm:order-0 sm:col-span-1 sm:justify-end sm:gap-7">
        {SITE_NAVIGATION.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            aria-current={activeSection === item.name ? 'page' : undefined}
            className={`relative inline-flex h-8 shrink-0 items-center text-sm font-medium tracking-wide whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground sm:h-11 sm:text-[15px] ${
              activeSection === item.name
                ? 'text-[#121212] dark:text-white'
                : 'text-[#121212]/60 hover:text-[#121212] dark:text-white/60 dark:hover:text-white'
            }`}
          >
            {t('nav.' + item.name)}
            {activeSection === item.name && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0.5 h-0.5 bg-[#121212] sm:bottom-1 dark:bg-white"
              />
            )}
          </Link>
        ))}
      </nav>
      <div className="col-start-3">{children}</div>
    </div>
  );
}
