import { route } from '@/server/http';
import * as blog from '@/server/controllers/blog.controller';

export const dynamic = 'force-dynamic';

export const GET = route(blog.list, { roles: ['admin'] });
export const POST = route(blog.create, { roles: ['admin'] });
