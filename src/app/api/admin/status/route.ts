import { getConfig } from '@/features/settings/server/config';
import { getAdminStatus } from '@/features/admin/server/status';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export function GET() {
  return Response.json({
    config: getConfig(),
    status: getAdminStatus(),
  });
}
