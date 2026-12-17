import { route, created } from '@/server/http';
import { trainBrain } from '@/server/services/ai-brain.service';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

// Admin: train a new version from the saved Q&A and start using it
export const POST = route(
  async ({ session }) => {
    const brain = await trainBrain(session);
    return created({ ...brain, title: `version ${brain.version}` }, `Version ${brain.version} is trained and now answers: it knows ${brain.pairs} questions (${brain.newPairs} new).`);
  },
  { roles: ['admin'] }
);
