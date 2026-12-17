import { route, ok, created } from '@/server/http';
import { addSamples, countSamples, removeSamples } from '@/server/services/ai-sample.service';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

// Admin: test data for Deen AI Q&A. GET → how many; POST → add ~2000; DELETE → remove them all
export const GET = route(async () => ok({ count: await countSamples() }), { roles: ['admin'] });
export const POST = route(async () => created(await addSamples(), 'Test Q&A added.'), { roles: ['admin'] });
export const DELETE = route(async () => ok(await removeSamples(), 'Test Q&A deleted.'), { roles: ['admin'] });
