import { route, ok } from '@/server/http';
import { listParticipants } from '@/server/services/fajr.service';

export const dynamic = 'force-dynamic';

// Admin: Fajr challenge participants (?page=&search=&cert=&progress=)
export const GET = route(
  async ({ query }) =>
    ok(
      await listParticipants({
        page: Math.max(1, Number(query.get('page')) || 1),
        search: query.get('search') || '',
        cert: query.get('cert') || '',
        progress: query.get('progress') || '',
      })
    ),
  { roles: ['admin'] }
);
