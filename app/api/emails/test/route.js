import { route, ok } from '@/server/http';
import { verifySmtp } from '@/server/services/email.service';

export const dynamic = 'force-dynamic';

// Admin: check the SMTP login (sends nothing)
export const GET = route(async () => ok(await verifySmtp()), { roles: ['admin'] });
