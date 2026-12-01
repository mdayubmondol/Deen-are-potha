import { route, ok, readJson } from '@/server/http';
import { listEmailLogs, sendFromDashboard } from '@/server/services/email.service';

export const dynamic = 'force-dynamic';

// Admin: email log (?page=&search=&status=&type=)
export const GET = route(
  async ({ query }) =>
    ok(
      await listEmailLogs({
        page: Math.max(1, Number(query.get('page')) || 1),
        search: query.get('search') || '',
        status: query.get('status') || '',
        type: query.get('type') || '',
      })
    ),
  { roles: ['admin'] }
);

// Admin: send an email { to: 'a@x.com, b@y.com', subject, message }
export const POST = route(
  async ({ req, session }) => {
    const result = await sendFromDashboard(await readJson(req), session);
    const message = result.failed ? `Sent ${result.sent}, failed ${result.failed}. See the log for details.` : `Sent to ${result.sent} recipient${result.sent === 1 ? '' : 's'}.`;
    return ok({ ...result, title: result.subject }, message);
  },
  { roles: ['admin'] }
);
