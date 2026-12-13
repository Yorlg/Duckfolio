import { Circle } from 'lucide-react';
import { ConfigIcon } from '@/features/settings/icon-registry';
import type { SocialLink } from '@/features/settings/types';

import { SocialLinkAnimation } from './SocialLinkAnimation';
export function ProfileSocialLinks({
  links,
  centered = false,
}: {
  links: SocialLink[];
  centered?: boolean;
}) {
  if (!links.length) return null;
  return (
    <SocialLinkAnimation centered={centered}>
      {links.map((link) => (
        <a
          key={link.id}
          href={link.url}
          target={link.url.startsWith('mailto:') ? undefined : '_blank'}
          rel={
            link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'
          }
          aria-label={link.platform}
          title={link.platform}
          className="profile-social-link inline-flex size-11 items-center justify-center rounded-full text-[#121212]/55 transition-colors hover:bg-[#121212]/5 hover:text-(--theme-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground dark:text-white/60 dark:hover:bg-white/10 dark:hover:text-(--theme-secondary)"
        >
          <ConfigIcon
            className="size-5"
            fallback={Circle}
            icon={link.icon}
            svgClassName="[&_svg]:size-5"
          />
        </a>
      ))}
    </SocialLinkAnimation>
  );
}
