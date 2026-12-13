import type { ProfileConfig } from '@/features/settings/types';
import { PixelProfile } from './PixelProfile';
import { ProfileSocialLinks } from './ProfileSocialLinks';
import { SprigProfile } from './SprigProfile';

export function Profile({
  config,
  previewStyle,
}: {
  config: ProfileConfig;
  previewStyle?: ProfileConfig['profile']['style'];
}) {
  const { profile, socialLinks } = config;
  const style = previewStyle ?? profile.style;
  if (style === 'sprig') {
    return <SprigProfile config={config} preview={!!previewStyle} />;
  }
  const meadow = <PixelProfile profile={profile} preview={!!previewStyle} />;
  if (previewStyle) return meadow;

  return (
    <section className="site-page-enter profile-home flex flex-1 flex-col">
      <div className="profile-stage @container relative isolate grid flex-1 items-center">
        {meadow}
      </div>
      <div className="profile-contacts min-h-11 pr-24">
        <ProfileSocialLinks links={socialLinks} />
      </div>
    </section>
  );
}
