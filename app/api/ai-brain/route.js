import { route, ok, readJson } from '@/server/http';
import { getBrainOverview, saveBrainSettings } from '@/server/services/ai-brain.service';

export const dynamic = 'force-dynamic';

// Admin: own AI overview (versions, training data, settings)
export const GET = route(async () => ok(await getBrainOverview()), { roles: ['admin'] });

// Admin: { enabled?, strictness?, target? }
export const PUT = route(
  async ({ req, session }) => {
    const settings = await saveBrainSettings(await readJson(req), { userId: session._id });
    return ok({ _id: 'ai-brain', title: 'settings', settings }, 'Saved.');
  },
  { roles: ['admin'] }
);
