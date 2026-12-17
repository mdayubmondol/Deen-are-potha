import { route, ok, created, readJson } from '@/server/http';
import { getAppResource } from '@/config/app-admin';
import { listAppRows, createAppRow } from '@/server/services/app-admin.service';

export const dynamic = 'force-dynamic';

// Admin: rows of one app table (?page=&search=&filter=&sort=&flagged=1)
export const GET = route(
  async ({ params, query }) =>
    ok(
      await listAppRows(params.resource, {
        page: Math.min(100000, Math.max(1, Math.floor(Number(query.get('page'))) || 1)),
        search: query.get('search') || '',
        filter: query.get('filter') || '',
        sort: query.get('sort') || '',
        flagged: query.get('flagged') === '1',
      })
    ),
  { roles: ['admin'] }
);

// Admin: add a row — { values }
export const POST = route(
  async ({ req, params }) => {
    const item = await createAppRow(params.resource, await readJson(req));
    // _id and title are what the activity log shows
    return created({ _id: `${params.resource}/${item.id}`, title: `${getAppResource(params.resource).label} #${item.id}`, item }, 'Added to the app.');
  },
  { roles: ['admin'] }
);
