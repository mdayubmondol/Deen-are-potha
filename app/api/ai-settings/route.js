import { route, ok, readJson } from '@/server/http';
import { getAiSettings, saveAiSettings } from '@/server/services/ai.service';

export const dynamic = 'force-dynamic';

// Admin: Deen AI provider, models and (masked) API keys
export const GET = route(async () => ok(await getAiSettings()), { roles: ['admin'] });

export const PUT = route(
  async ({ req, session }) => ok({ ...(await saveAiSettings(await readJson(req), { userId: session._id })), title: 'Deen AI' }, 'Saved.'),
  { roles: ['admin'] }
);
