import type { ProfileConfig } from '@/features/settings/types';

export interface SettingsSectionProps {
  config: ProfileConfig;
  onConfigChange: (config: ProfileConfig) => void;
}
