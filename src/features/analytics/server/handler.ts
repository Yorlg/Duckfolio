import 'server-only';
import { adminHandler } from '@/server/http/admin';
import { getVisits } from './visits';

export const handleAnalytics = adminHandler(
  'Failed to load Vercel Analytics.',
  async () => {
    return Response.json(await getVisits(), {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  },
  { fallbackCode: 'analyticsLoadFailed' },
);
