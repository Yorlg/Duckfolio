import { handleSaveConfig } from '@/features/settings/server/handlers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export const POST = handleSaveConfig;
