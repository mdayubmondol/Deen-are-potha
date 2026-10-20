import { route, ok, readJson, HttpError } from '@/server/http';
import DailyProgress from '@/models/DailyProgress';
import { cleanProgress, mergeProgress, DATE_RE, EMPTY_PROGRESS } from '@/lib/progress';
import { toPlain } from '@/server/validate';

export const dynamic = 'force-dynamic';

const day = (value) => {
  const date = String(value || '');
  if (!DATE_RE.test(date)) throw new HttpError(400, 'Invalid date.');
  return date;
};

// Signed-in user's progress. GET ?date=2026-10-20 → { prayers, checklist }; ?days=7 → last 7 saved days
export const GET = route(
  async ({ query, session }) => {
    if (query.get('days')) {
      const items = await DailyProgress.find({ user: session._id }).sort({ date: -1 }).limit(Math.min(60, Number(query.get('days')) || 7)).lean();
      return ok({ items: toPlain(items.map(({ date, prayers, checklist }) => ({ date, prayers, checklist }))) });
    }
    const doc = await DailyProgress.findOne({ user: session._id, date: day(query.get('date')) }).lean();
    return ok(doc ? cleanProgress(doc) : EMPTY_PROGRESS);
  },
  { auth: true }
);

// PUT { date, prayers, checklist } → replace that day
export const PUT = route(
  async ({ req, session }) => {
    const body = await readJson(req);
    const value = cleanProgress(body);
    await DailyProgress.updateOne({ user: session._id, date: day(body.date) }, { $set: value }, { upsert: true });
    return ok(value);
  },
  { auth: true }
);

// POST { entries: [{ date, prayers, checklist }] } → merge days saved in the browser before signing in
export const POST = route(
  async ({ req, session }) => {
    const { entries } = await readJson(req);
    const list = (Array.isArray(entries) ? entries : []).filter((e) => DATE_RE.test(String(e?.date))).slice(0, 400);
    for (const entry of list) {
      const existing = await DailyProgress.findOne({ user: session._id, date: entry.date }).lean();
      await DailyProgress.updateOne({ user: session._id, date: entry.date }, { $set: mergeProgress(existing, entry) }, { upsert: true });
    }
    return ok({ merged: list.length });
  },
  { auth: true }
);
