import { ConfigIcon } from '@/features/settings/icon-registry';
import type { SocialLink } from '@/features/settings/types';
import { SocialLinkAnimation } from './SocialLinkAnimation';

export function ProfileSocialLinks({
  links,
  preview = false,
}: {
  links: SocialLink[];
  preview?: boolean;
}) {
  if (!links.length) return null;
  if (preview) {
    return (
      <div className="flex">
        {links.map(({ id, icon }, index) => (
          <span
            key={id || index}
            className="profile-social-link flex items-center justify-center"
          >
            <ConfigIcon icon={icon} aria-hidden="true" />
          </span>
        ))}
      </div>
    );
  }
  return (
    <SocialLinkAnimation className="flex flex-wrap gap-y-1 sm:gap-x-1">
      {links.map((link) => {
        const mail = /^mailto:/i.test(link.url);
        const label = link.platform || link.url;
        return (
          <a
            key={link.id}
            href={link.url}
            target={mail ? undefined : '_blank'}
            rel={mail ? undefined : 'noopener noreferrer'}
            aria-label={label}
            title={label}
            className="profile-social-link flex size-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current motion-safe:transition-transform motion-safe:hover:-translate-y-0.5"
          >
            <ConfigIcon
              className="size-5 shrink-0"
              aria-hidden="true"
              icon={link.icon}
            />
          </a>
        );
      })}
    </SocialLinkAnimation>
  );
}
