import { route, ok, readJson } from '@/server/http';
import { getAppResource } from '@/config/app-admin';
import { updateAppRow, deleteAppRow } from '@/server/services/app-admin.service';

export const dynamic = 'force-dynamic';

// _id and title are what the activity log shows
const logInfo = ({ resource, id }) => ({ _id: `${resource}/${id}`, title: `${getAppResource(resource).label} #${id}` });

// Admin: { changes, original } — only the changed columns
export const PUT = route(
  async ({ req, params }) => {
    const item = await updateAppRow(params.resource, params.id, await readJson(req));
    return ok({ ...logInfo(params), item }, 'Saved.');
  },
  { roles: ['admin'] }
);

export const DELETE = route(
  async ({ params }) => {
    await deleteAppRow(params.resource, params.id);
    return ok(logInfo(params), 'Deleted.');
  },
  { roles: ['admin'] }
);
