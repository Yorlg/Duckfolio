import 'server-only';
import { getAnalyticsConfig } from '@/server/env';
import { AdminHttpError } from '@/server/http/error';

export async function getVisits() {
  const config = getAnalyticsConfig();
  if (!config)
    throw new AdminHttpError(
      'Analytics is not configured.',
      503,
      'analyticsNotConfigured',
    );
  const { token, projectId, teamId } = config;
  const now = new Date();
  const since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const base = new URL(
    'https://api.vercel.com/v1/query/web-analytics/visits/aggregate',
  );
  base.searchParams.set('projectId', projectId);
  base.searchParams.set('since', since.toISOString());
  base.searchParams.set('until', now.toISOString());
  if (teamId) base.searchParams.set('teamId', teamId);

  try {
    const headers = { Authorization: `Bearer ${token}` };
    const countUrl = new URL(base);
    countUrl.pathname = '/v1/query/web-analytics/visits/count';
    const pagesUrl = new URL(base);
    pagesUrl.searchParams.set('by', 'requestPath');
    pagesUrl.searchParams.set('limit', '5');
    const [countResponse, pagesResponse] = await Promise.all([
      fetch(countUrl, { headers, cache: 'no-store' }),
      fetch(pagesUrl, { headers, cache: 'no-store' }),
    ]);
    if (!countResponse.ok || !pagesResponse.ok) {
      throw new Error('Vercel Analytics query failed');
    }
    const count = (await countResponse.json()) as {
      data: { pageviews: number; visitors: number };
    };
    const pages = (await pagesResponse.json()) as {
      data: Array<{ requestPath: string; pageviews: number; visitors: number }>;
    };
    return { count: count.data, pages: pages.data };
  } catch {
    throw new AdminHttpError(
      'Failed to load Vercel Analytics.',
      502,
      'analyticsLoadFailed',
    );
  }
}
