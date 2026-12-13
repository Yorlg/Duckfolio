import { ClassicProfile } from '@/features/profile/ClassicProfile';
import { Profile } from '@/features/profile/Profile';
import { getConfig } from '@/features/settings/server/config';

export default function Home() {
  const { profile, socialLinks } = getConfig();
  const Layout = profile.style === 'minimal' ? Profile : ClassicProfile;
  return <Layout profile={profile} socialLinks={socialLinks} />;
}
