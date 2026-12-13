import Image from 'next/image';
import { ProfileSocialLinks } from './ProfileSocialLinks';
import type {
  Profile as ProfileType,
  SocialLink,
} from '@/features/settings/types';

interface ProfileProps {
  profile: ProfileType;
  socialLinks: SocialLink[];
}

export function Profile({ profile, socialLinks }: ProfileProps) {
  return (
    <section className="site-page-enter flex flex-1 flex-col justify-center px-3 pt-32 pb-24 sm:px-4 sm:pt-36 sm:pb-32">
      <div className="grid w-full max-w-2xl items-center gap-10 sm:grid-cols-[minmax(0,1fr)_160px] sm:gap-16">
        <div className="min-w-0">
          <h1 className="text-5xl/tight font-semibold tracking-tight wrap-break-word sm:text-6xl">
            {profile.name}
          </h1>
          {profile.bio && (
            <p className="mt-5 max-w-sm text-base/8 text-muted-foreground">
              {profile.bio}
            </p>
          )}
          <div className="mt-6">
            <ProfileSocialLinks links={socialLinks} />
          </div>
        </div>
        {profile.avatar && (
          <div className="relative order-first size-24 overflow-hidden rounded-full bg-muted sm:order-last sm:size-40">
            <Image
              src={profile.avatar}
              alt={profile.name}
              fill
              sizes="(max-width: 639px) 96px, 160px"
              className="object-cover"
              priority
            />
          </div>
        )}
      </div>
    </section>
  );
}
