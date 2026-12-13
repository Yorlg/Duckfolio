import 'server-only';

export type RepositoryTarget =
  | {
      branch: string;
      mode: 'github';
      repo: string;
      token: string;
    }
  | {
      branch: string;
      mode: 'local';
    };

export type GitHubTarget = Extract<RepositoryTarget, { mode: 'github' }>;

export function getRepositoryTarget(
  env: Readonly<Record<string, string | undefined>> = process.env,
): RepositoryTarget {
  const token = env.GITHUB_TOKEN || env.GH_TOKEN;
  const repo = env.GITHUB_REPO;
  const branch = env.GITHUB_BRANCH || 'deploy';

  if (token && repo) {
    return {
      branch,
      mode: 'github',
      repo,
      token,
    };
  }

  return {
    branch,
    mode: 'local',
  };
}

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD;
}

export function getAiConfig() {
  return {
    apiKey: process.env.AI_GATEWAY_API_KEY,
    baseURL: process.env.AI_BASE_URL,
    model: process.env.AI_MODEL,
  };
}

export function getAnalyticsConfig() {
  const {
    VERCEL_TOKEN: token,
    VERCEL_PROJECT_ID: projectId,
    VERCEL_TEAM_ID: teamId,
  } = process.env;
  return token && projectId ? { token, projectId, teamId } : null;
}
