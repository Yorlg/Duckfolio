'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { SITE_NAVIGATION } from '@/config/navigation';
import { useSwipeNavigation } from '@/hooks/useSwipeNavigation';

export function Navigation({
  children,
  homeNavigation,
}: {
  children: ReactNode;
  homeNavigation?: ReactNode;
}) {
  const pathname = usePathname();
  const { t } = useTranslation();
  useSwipeNavigation(pathname);
  const home = pathname === '/';
  if (home && homeNavigation) return homeNavigation;
  const activeSection = SITE_NAVIGATION.find(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  )?.name;

  return (
    <div
      className={
        home
          ? 'flex items-center justify-between'
          : 'grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 sm:gap-x-6'
      }
    >
      <Link
        href="/"
        className="justify-self-start"
        aria-label={t('nav.profile')}
        aria-current={home ? 'page' : undefined}
      >
        <Image
          src="/logo.png"
          alt=""
          width={40}
          height={40}
          className={home ? '-ml-2 size-12' : undefined}
          priority
        />
      </Link>

      {!home && (
        <nav className="order-last col-span-3 flex min-w-0 items-center justify-center gap-6 max-[375px]:justify-between max-[375px]:gap-1 sm:order-0 sm:col-span-1 sm:justify-end sm:gap-7">
          {SITE_NAVIGATION.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              aria-current={activeSection === item.name ? 'page' : undefined}
              className={`relative inline-flex h-8 shrink-0 items-center text-sm font-medium tracking-wide whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground max-[375px]:text-xs sm:h-11 sm:text-[15px] ${
                activeSection === item.name
                  ? 'text-[#121212] dark:text-white'
                  : 'text-[#121212]/70 hover:text-[#121212] dark:text-white/75 dark:hover:text-white'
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
      )}
      <div className="col-start-3 justify-self-end">{children}</div>
    </div>
  );
}
