import 'server-only';
import { getRepositoryTarget, getAdminPassword } from '@/server/env';
import type { AdminStatus } from '@/features/admin/types';

export function getAdminStatus(): AdminStatus {
  const target = getRepositoryTarget();
  const hasGitHubConfig = target.mode === 'github';

  return {
    branch: target.branch,
    hasAdminPassword: Boolean(getAdminPassword()),
    hasGitHubConfig,
    mode: target.mode,
    repo: hasGitHubConfig ? target.repo : undefined,
  };
}
