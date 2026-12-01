// Numbers and chart series for the admin dashboard home (/api/stats).
// Days and months are counted in the site timezone (Dashboard → Settings).
import connectDB from '@/lib/db';
import VisitorLog from '@/models/VisitorLog';
import User from '@/models/User';
import Donation from '@/models/Donation';
import ContactMessage from '@/models/ContactMessage';
import AiQuestion from '@/models/AiQuestion';
import FajrParticipant from '@/models/FajrParticipant';
import EmailLog from '@/models/EmailLog';
import { getCachedSetting } from '@/server/services/settings.service';
import { DEFAULT_TIME_ZONE } from '@/lib/timezone';
import { toPlain } from '@/server/validate';

const DAYS = 14;
const MONTHS = 6;
const DAY_MS = 86400000;

async function siteTimeZone() {
  try {
    return (await getCachedSetting('site')).timezone || DEFAULT_TIME_ZONE;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
}

// 'YYYY-MM-DD' of a moment in the given timezone
const ymdIn = (date, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);

// Counts per day for one collection → { 'YYYY-MM-DD': n }
async function perDay(Model, since, tz, match = {}, field = 'createdAt') {
  const rows = await Model.aggregate([
    { $match: { ...match, [field]: { $gte: since } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: `$${field}`, timezone: tz } }, n: { $sum: 1 } } },
  ]);
  return Object.fromEntries(rows.map((r) => [r._id, r.n]));
}

const count = (Model, filter = {}) => Model.countDocuments(filter);

export async function getDashboardOverview() {
  await connectDB();
  const tz = await siteTimeZone();
  const now = new Date();
  const today = ymdIn(now, tz);
  // A little extra so the first day is complete whatever the timezone offset
  const since = new Date(now.getTime() - (DAYS + 1) * DAY_MS);
  const dayKeys = Array.from({ length: DAYS }, (_, i) => ymdIn(new Date(now.getTime() - (DAYS - 1 - i) * DAY_MS), tz));
  const yesterday = dayKeys[DAYS - 2];

  const monthStart = new Date(now.getFullYear(), now.getMonth() - (MONTHS - 1), 1);
  const monthKeys = Array.from({ length: MONTHS }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (MONTHS - 1) + i, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  const [
    visitorsTotal,
    visitorDays,
    signupDays,
    aiDays,
    fajrDays,
    sources,
    countries,
    users,
    admins,
    donationMonths,
    donationTotals,
    fajrBuckets,
    fajrRequested,
    fajrIssued,
    emailStatus,
    messages,
    unreadMessages,
    aiTotal,
    recentMessages,
  ] = await Promise.all([
    VisitorLog.estimatedDocumentCount(),
    perDay(VisitorLog, since, tz),
    perDay(User, since, tz),
    perDay(AiQuestion, since, tz),
    perDay(FajrParticipant, since, tz),
    VisitorLog.aggregate([{ $group: { _id: '$source', n: { $sum: 1 } } }]),
    VisitorLog.aggregate([{ $group: { _id: '$country', n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 6 }]),
    count(User),
    count(User, { role: 'admin' }),
    Donation.aggregate([
      { $match: { status: 'paid', paidAt: { $gte: monthStart } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$paidAt', timezone: tz } }, amount: { $sum: '$amount' }, n: { $sum: 1 } } },
    ]),
    Donation.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, amount: { $sum: '$amount' }, n: { $sum: 1 } } }]),
    FajrParticipant.aggregate([
      {
        $bucket: {
          groupBy: '$daysDone',
          boundaries: [0, 1, 10, 20, 30, 40, 1000],
          default: 'other',
          output: { n: { $sum: 1 } },
        },
      },
    ]),
    count(FajrParticipant, { 'certificate.status': 'requested' }),
    count(FajrParticipant, { 'certificate.status': 'issued' }),
    EmailLog.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
    ContactMessage.estimatedDocumentCount(),
    count(ContactMessage, { status: 'unread' }),
    AiQuestion.estimatedDocumentCount(),
    ContactMessage.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  const daily = dayKeys.map((date) => ({
    date,
    visitors: visitorDays[date] || 0,
    signups: signupDays[date] || 0,
    aiQuestions: aiDays[date] || 0,
    fajr: fajrDays[date] || 0,
  }));
  const sum = (key, from = 0) => daily.slice(from).reduce((t, d) => t + d[key], 0);

  const byMonth = Object.fromEntries(donationMonths.map((m) => [m._id, m]));
  const monthly = monthKeys.map((month) => ({ month, amount: byMonth[month]?.amount || 0, count: byMonth[month]?.n || 0 }));

  const bucketCount = (b) => fajrBuckets.find((x) => x._id === b)?.n || 0;
  const fajrProgress = [
    { label: 'Not started', value: bucketCount(0) },
    { label: '1–9 days', value: bucketCount(1) },
    { label: '10–19 days', value: bucketCount(10) },
    { label: '20–29 days', value: bucketCount(20) },
    { label: '30–39 days', value: bucketCount(30) },
    { label: '40 days', value: bucketCount(40) },
  ];
  const fajrTotal = fajrProgress.reduce((t, b) => t + b.value, 0);

  const sourceCount = (name) => sources.find((s) => s._id === name)?.n || 0;
  const emailCount = (status) => emailStatus.find((s) => s._id === status)?.n || 0;

  return {
    timeZone: tz,
    today,
    kpis: {
      visitors: { total: visitorsTotal, today: visitorDays[today] || 0, yesterday: visitorDays[yesterday] || 0, last7: sum('visitors', DAYS - 7) },
      users: { total: users, admins, last7: sum('signups', DAYS - 7) },
      donations: { amount: donationTotals[0]?.amount || 0, count: donationTotals[0]?.n || 0, thisMonth: monthly[MONTHS - 1].amount },
      fajr: { participants: fajrTotal, completed: bucketCount(40), requested: fajrRequested, issued: fajrIssued },
      emails: { sent: emailCount('sent'), failed: emailCount('failed') },
      messages: { total: messages, unread: unreadMessages },
      aiQuestions: { total: aiTotal, last7: sum('aiQuestions', DAYS - 7) },
    },
    daily,
    monthlyDonations: monthly,
    sources: [
      { key: 'direct', label: 'Direct', value: sourceCount('Direct') },
      { key: 'search', label: 'Search engines', value: sourceCount('Search Engine') },
      { key: 'referral', label: 'Other websites', value: sourceCount('Referral') },
    ],
    countries: countries.map((c) => ({ label: c._id || 'Unknown', value: c.n })),
    fajrProgress,
    recentMessages: toPlain(recentMessages),
  };
}
