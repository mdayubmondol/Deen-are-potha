import { route } from '@/server/http';
import * as users from '@/server/controllers/users.controller';

export const dynamic = 'force-dynamic';

export const GET = route(users.read, { roles: ['admin'] });
export const PUT = route(users.update, { roles: ['admin'] });
export const DELETE = route(users.remove, { roles: ['admin'] });
