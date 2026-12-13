import { getConfig } from '@/features/settings/server/config';
import { Links } from '@/features/links/Links';

export default function LinksPage() {
  const config = getConfig();

  return <Links websiteLinks={config.websiteLinks} />;
}
