import { route, ok } from '@/server/http';
import { getEmailLog, deleteEmailLog } from '@/server/services/email.service';

export const dynamic = 'force-dynamic';

// Admin: one logged email with its body
export const GET = route(async ({ params }) => ok(await getEmailLog(params.id)), { roles: ['admin'] });
export const DELETE = route(async ({ params }) => ok(await deleteEmailLog(params.id), 'Deleted.'), { roles: ['admin'] });
