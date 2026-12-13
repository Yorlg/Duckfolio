'use client';

import { Box, Camera, FileText, Languages, Moon, Users } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { SiteControls } from '@/components/layout/SiteControls';
import { DUCKFOLIO_URL, HOME_DESTINATIONS } from '@/config/navigation';

const icons = { links: Users, blog: FileText, projects: Box, photos: Camera };

export function SprigHeader({
  name,
  preview = false,
}: {
  name: string;
  preview?: boolean;
}) {
  const { t } = useTranslation();
  const mark =
    name === 'Yorlg' ? (
      <svg
        className="sprig-signature"
        aria-hidden="true"
        viewBox="0 -4 130 74"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.78"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          transform="rotate(-5 65 32)"
          pathLength="100"
          d="M8 15C6 9 16 4 19 9c3 7-3 30 1 31 4 1 15-16 20-27 4-9 1-11-2-2-7 20-13 44-21 50-7 5-14-2-11-10 3-8 23-11 36-20 9-6 4-13-3-7-4 4-7 18 1 16 6-1 11-11 9-16-2-6-8 1-2 6 7 5 14-3 15-9l-5 17c5-9 9-18 13-16 2 1-1 5 3 5 8 0 18-23 14-24-5-2-13 22-14 31-1 9 8 4 13-5 6-9 15-10 14-5-2-5-8-2-11 4-8 17 7 10 13-3l-3 10c-4 15-7 25-14 25-5 0-5-5 0-9 6-6 18-9 32-20"
        />
      </svg>
    ) : (
      name || 'Duckfolio'
    );
  const Menu = preview ? 'div' : 'nav';

  return (
    <div className="sprig-header">
      {preview ? (
        <span className="sprig-mark">{mark}</span>
      ) : (
        <a
          className="sprig-mark"
          href={DUCKFOLIO_URL}
          title="Duckfolio"
          aria-label={name ? `${name} · Duckfolio` : 'Duckfolio'}
          target="_blank"
          rel="noopener noreferrer"
        >
          {mark}
        </a>
      )}
      <Menu className="sprig-menu">
        {HOME_DESTINATIONS.map(({ href, name }) => {
          const Icon = icons[name];
          const label = t(`nav.${name}`);
          return preview ? (
            <span key={href}>{label}</span>
          ) : (
            <Link href={href} key={href} title={label} aria-label={label}>
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </Menu>
      {preview ? (
        <div className="site-controls flex">
          <Languages />
          <Moon />
        </div>
      ) : (
        <SiteControls compact />
      )}
    </div>
  );
}
