import { route } from '@/server/http';
import * as blog from '@/server/controllers/blog.controller';

export const dynamic = 'force-dynamic';

export const GET = route(blog.read, { roles: ['admin'] });
export const PUT = route(blog.update, { roles: ['admin'] });
export const DELETE = route(blog.remove, { roles: ['admin'] });
