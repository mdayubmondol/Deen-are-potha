import { route, ok, created, readJson } from '@/server/http';
import { createApiKey, listApiKeys } from '@/server/services/api-key.service';

export const dynamic = 'force-dynamic';

// Admin: mobile app API keys (Dashboard → Mobile App → AI API)
export const GET = route(async () => ok(await listApiKeys()), { roles: ['admin'] });

export const POST = route(async ({ req, session }) => created(await createApiKey(await readJson(req), session), 'Key created.'), { roles: ['admin'] });
