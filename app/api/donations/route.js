import { route, ok } from '@/server/http';
import { listDonations } from '@/server/services/donation.service';

export const dynamic = 'force-dynamic';

// Admin: online donations (?page=&status=)
export const GET = route(
  async ({ query }) => ok(await listDonations({ page: Math.max(1, Number(query.get('page')) || 1), status: query.get('status') || '' })),
  { roles: ['admin'] }
);
