import { route } from '@/server/http';
import * as users from '@/server/controllers/users.controller';

export const dynamic = 'force-dynamic';

// Any signed-in user: update own name, mobile and photo
export const PUT = route(users.updateProfile, { auth: true });
