import { route, ok } from '@/server/http';
import { getAppOverview } from '@/server/services/app-admin.service';

export const dynamic = 'force-dynamic';

// Admin: mobile app overview (numbers, charts, latest feedback and purchases)
export const GET = route(async () => ok(await getAppOverview()), { roles: ['admin'] });
