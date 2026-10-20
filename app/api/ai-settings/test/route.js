import { route, ok, readJson } from '@/server/http';
import { testAi } from '@/server/services/ai.service';

export const dynamic = 'force-dynamic';

// Admin: send one short question with a provider/model/key to check it works (nothing is saved)
export const POST = route(async ({ req }) => ok(await testAi(await readJson(req))), { roles: ['admin'] });
