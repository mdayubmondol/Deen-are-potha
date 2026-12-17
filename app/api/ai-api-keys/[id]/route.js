import { route, ok, readJson } from '@/server/http';
import { deleteApiKey, updateApiKey } from '@/server/services/api-key.service';

export const dynamic = 'force-dynamic';

// Admin: { active: true | false, name } → enable / disable / rename a key; DELETE removes it
export const PUT = route(async ({ req, params }) => ok(await updateApiKey(params.id, await readJson(req)), 'Saved.'), { roles: ['admin'] });

export const DELETE = route(async ({ params }) => ok(await deleteApiKey(params.id), 'Deleted. Apps using this key stop working.'), { roles: ['admin'] });
