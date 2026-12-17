import { route, ok, HttpError } from '@/server/http';
import { switchVersion, deleteVersion } from '@/server/services/ai-brain.service';

export const dynamic = 'force-dynamic';

function versionOf(params) {
  if (!/^\d{1,6}$/.test(params.version)) throw new HttpError(400, 'Invalid version.');
  return Number(params.version);
}

// Admin: switch the own AI to this version
export const PUT = route(
  async ({ params }) => {
    const { version } = await switchVersion(versionOf(params));
    return ok({ _id: `v${version}`, title: `version ${version}` }, `Version ${version} now answers.`);
  },
  { roles: ['admin'] }
);

export const DELETE = route(
  async ({ params }) => {
    const { version } = await deleteVersion(versionOf(params));
    return ok({ _id: `v${version}`, title: `version ${version}` }, `Version ${version} deleted.`);
  },
  { roles: ['admin'] }
);
