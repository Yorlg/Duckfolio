import { Profile } from '@/features/profile/Profile';
import { getConfig } from '@/features/settings/server/config';

export default function Home() {
  return <Profile config={getConfig()} />;
}
