import { route, ok } from '@/server/http';
import { listMyDonations } from '@/server/services/donation.service';

export const dynamic = 'force-dynamic';

// Signed-in user: my online donations (shown on /profile)
export const GET = route(async ({ session }) => ok(await listMyDonations(session._id)), { auth: true });
