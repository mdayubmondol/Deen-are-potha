import mongoose from 'mongoose';
import { route, ok, readJson, HttpError } from '@/server/http';
import TasbihLog from '@/models/TasbihLog';
import { DHIKR_KEYS } from '@/data/dhikr';
import { DATE_RE } from '@/lib/progress';
import { toPlain } from '@/server/validate';

export const dynamic = 'force-dynamic';

const MAX_PER_REQUEST = 10000;

const day = (value) => {
  const date = String(value || '');
  if (!DATE_RE.test(date)) throw new HttpError(400, 'Invalid date.');
  return date;
};

// Only known dhikr keys with whole, positive numbers → { "counts.subhanallah": 5 } for $inc
function increments(counts) {
  const inc = {};
  for (const key of DHIKR_KEYS) {
    const n = Math.floor(Number(counts?.[key]) || 0);
    if (n > 0) inc[`counts.${key}`] = Math.min(n, MAX_PER_REQUEST);
  }
  return inc;
}

// Signed-in user's tasbih counts.
//   GET ?date=2026-10-20 → { counts }   ·   GET ?days=30 → { items: [{ date, counts }], totals: { key: n } }
export const GET = route(
  async ({ query, session }) => {
    if (query.get('days')) {
      const user = new mongoose.Types.ObjectId(session._id);
      const [items, totalsRows] = await Promise.all([
        TasbihLog.find({ user }).sort({ date: -1 }).limit(Math.min(60, Number(query.get('days')) || 30)).lean(),
        TasbihLog.aggregate([
          { $match: { user } },
          { $project: { pairs: { $objectToArray: '$counts' } } },
          { $unwind: '$pairs' },
          { $group: { _id: '$pairs.k', total: { $sum: '$pairs.v' } } },
        ]),
      ]);
      return ok({
        items: toPlain(items.map(({ date, counts }) => ({ date, counts }))),
        totals: Object.fromEntries(totalsRows.map((r) => [r._id, r.total])),
      });
    }
    const doc = await TasbihLog.findOne({ user: session._id, date: day(query.get('date')) }).lean();
    return ok({ counts: doc?.counts || {} });
  },
  { auth: true }
);

// PUT { date, counts: { key: n } } → adds n to that day's counts (the browser batches taps)
export const PUT = route(
  async ({ req, session }) => {
    const body = await readJson(req);
    const inc = increments(body.counts);
    if (!Object.keys(inc).length) return ok({ counts: {} });
    const doc = await TasbihLog.findOneAndUpdate({ user: session._id, date: day(body.date) }, { $inc: inc }, { upsert: true, returnDocument: 'after' }).lean();
    return ok({ counts: doc.counts });
  },
  { auth: true }
);

// POST { entries: [{ date, counts }] } → adds counts saved in the browser before signing in
export const POST = route(
  async ({ req, session }) => {
    const { entries } = await readJson(req);
    const list = (Array.isArray(entries) ? entries : []).filter((e) => DATE_RE.test(String(e?.date))).slice(0, 400);
    for (const entry of list) {
      const inc = increments(entry.counts);
      if (Object.keys(inc).length) await TasbihLog.updateOne({ user: session._id, date: entry.date }, { $inc: inc }, { upsert: true });
    }
    return ok({ merged: list.length });
  },
  { auth: true }
);
