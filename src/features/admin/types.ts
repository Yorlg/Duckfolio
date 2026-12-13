export interface AdminStatus {
  branch: string;
  hasAdminPassword: boolean;
  hasGitHubConfig: boolean;
  mode: 'github' | 'local';
  repo?: string;
}
