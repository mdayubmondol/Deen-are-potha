import { route, ok, readJson } from '@/server/http';
import { testBrain } from '@/server/services/ai-brain.service';

export const dynamic = 'force-dynamic';

// Admin: { question, version? } → what the own AI would answer (nothing is saved)
export const POST = route(
  async ({ req }) => {
    const body = await readJson(req);
    return ok(await testBrain(body.question, body.version));
  },
  { roles: ['admin'] }
);
