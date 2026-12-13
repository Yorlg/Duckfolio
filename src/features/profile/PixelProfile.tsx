import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { TranslatedText } from '@/components/common/TranslatedText';
import { HOME_DESTINATIONS } from '@/config/navigation';
import type { Profile } from '@/features/settings/types';
import { PixelMeadow, PixelSky } from './PixelLandscape';

// Full-width characters and wide capitals need more room in a wordmark.
function nameScale(name: string) {
  let width = 0;
  for (const char of name) {
    width += char.charCodeAt(0) > 255 || char === 'W' || char === 'M' ? 2 : 1;
  }
  return 6 / Math.max(6, width);
}

export function PixelProfile({
  profile,
  preview,
}: {
  profile: Profile;
  preview: boolean;
}) {
  const { avatar, bio, name } = profile;
  const Heading = preview ? 'span' : 'h1';
  const Menu = preview ? 'div' : 'nav';
  const portrait = avatar && (
    <Image
      alt=""
      className="profile-avatar"
      height={128}
      priority={!preview}
      src={avatar}
      width={128}
    />
  );

  return (
    <>
      <PixelSky />
      <div className="profile-pixel">
        <div className="profile-identity">
          <Heading
            className="profile-name"
            dir="auto"
            style={{ '--name-scale': nameScale(name) } as CSSProperties}
          >
            {name || <TranslatedText message="nav.profile" />}
          </Heading>
          {(portrait || bio) && (
            <div className="pixel-intro">
              {portrait}
              {bio && (
                <p className="profile-bio">
                  <span dir="auto">{bio}</span>
                  {!preview &&
                    HOME_DESTINATIONS.map(({ name }) => (
                      <span key={name} aria-hidden="true" data-hint={name}>
                        <TranslatedText message={`profile.visit.${name}`} />
                      </span>
                    ))}
                </p>
              )}
            </div>
          )}
        </div>
        <Menu className="profile-routes">
          {HOME_DESTINATIONS.map(({ href, name }) => {
            const label = (
              <>
                <svg aria-hidden="true" viewBox="0 0 20 21">
                  <use href={`/profile-pixels.svg#${name}`} />
                </svg>
                <TranslatedText message={`nav.${name}`} />
              </>
            );
            return preview ? (
              <span key={href}>{label}</span>
            ) : (
              <Link key={href} href={href} data-route={name}>
                {label}
              </Link>
            );
          })}
        </Menu>
      </div>
      <PixelMeadow />
    </>
  );
}
