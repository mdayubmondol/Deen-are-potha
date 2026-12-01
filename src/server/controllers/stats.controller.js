// Admin dashboard home: counters and chart series
import { ok } from '@/server/http';
import { getDashboardOverview } from '@/server/services/dashboard.service';

export async function overview() {
  return ok(await getDashboardOverview());
}
