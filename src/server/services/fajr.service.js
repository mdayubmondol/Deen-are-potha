// "ফজরের বীর" 40-day Fajr challenge: tracker data saved from /fajr, read and certified in Dashboard → Fajr Challenge.
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import FajrParticipant from '@/models/FajrParticipant';
import { HttpError } from '@/server/http';
import { str, toPlain } from '@/server/validate';

export const TOTAL_DAYS = 40;
const KEY_RE = /^[a-f0-9]{32,64}$/;
const YMD_RE = /^\d{4}-\d{2}-\d{2}$/;
const PAGE_SIZE = 20;

const ymdToUtc = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const utcToYmd = (ms) => new Date(ms).toISOString().slice(0, 10);

function checkKey(key) {
  if (!KEY_RE.test(String(key || ''))) throw new HttpError(400, 'Invalid tracker key.');
  return String(key);
}

function checkStart(start) {
  const s = str(start, 10);
  if (!YMD_RE.test(s) || Number.isNaN(ymdToUtc(s))) throw new HttpError(400, 'শুরুর তারিখ সঠিক নয়।');
  return s;
}

// Only the 40 days of the challenge, never more than a day ahead (time zones), values 1 or 2
function cleanDays(days, start) {
  const from = ymdToUtc(start);
  const latest = Date.now() + 36 * 3600 * 1000;
  const out = {};
  if (!days || typeof days !== 'object') return out;
  for (let i = 0; i < TOTAL_DAYS; i++) {
    const ms = from + i * 86400000;
    if (ms > latest) break;
    const key = utcToYmd(ms);
    const v = Number(days[key]);
    if (v === 1 || v === 2) out[key] = v;
  }
  return out;
}

// Matching keys for restoring a tracker on another phone: name + guardian phone/email.
// Bangla digits become ASCII; a phone keeps its last 11 digits (01XXXXXXXXX); emails are lower-cased.
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const asciiDigits = (v) => String(v || '').replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
export const nameKey = (v) => asciiDigits(v).normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
export function contactKey(v) {
  const s = asciiDigits(v).trim().toLowerCase();
  if (!s) return '';
  if (s.includes('@')) return s;
  const digits = s.replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-11) : '';
}

const publicCert = (c) => ({ status: c?.status || 'none', number: c?.status === 'issued' ? c.number : '' });

// Public: save one tracker profile (create or update), optionally ask for a certificate or delete it
export async function syncParticipant(body) {
  const key = checkKey(body.key);

  if (body.remove) {
    await FajrParticipant.deleteOne({ key });
    return { removed: true };
  }

  const p = body.profile || {};
  const name = str(p.name, 60);
  const mosque = str(p.mosque, 100);
  if (!name || !mosque) throw new HttpError(400, 'নাম ও মসজিদ লিখুন।');
  const start = checkStart(p.start);
  const days = cleanDays(p.days, start);
  const values = Object.values(days);

  const update = {
    $set: {
      name,
      mosque,
      age: str(p.age, 20),
      contact: str(p.contact, 80),
      start,
      days,
      daysDone: values.length,
      takbir: values.filter((v) => v === 2).length,
      lastActiveAt: new Date(),
    },
    $setOnInsert: { key },
  };

  const existing = await FajrParticipant.findOne({ key }).select('certificate contactKey').lean();
  const req = body.certRequest;
  if (req && existing?.certificate?.status !== 'issued') {
    const imam = str(req.imam, 60);
    if (!imam) throw new HttpError(400, 'ইমাম সাহেবের নাম লিখুন।');
    Object.assign(update.$set, {
      'certificate.status': 'requested',
      'certificate.imam': imam,
      'certificate.imamPhone': str(req.imamPhone, 20),
      'certificate.requestedAt': new Date(),
    });
    if (req.contact) update.$set.contact = str(req.contact, 80);
  }
  update.$set.nameKey = nameKey(name);
  update.$set.contactKey = contactKey(update.$set.contact);

  const doc = await FajrParticipant.findOneAndUpdate({ key }, update, { upsert: true, returnDocument: 'after', runValidators: true })
    .select('name mosque contact start certificate')
    .lean();

  // Emails for the guardian (sent by the route, only when the contact is an email address):
  // 'welcome' when a tracker starts or its email is added/changed, 'request' when a certificate is requested
  const isEmailContact = update.$set.contactKey.includes('@');
  const notify = [];
  if (isEmailContact && existing?.contactKey !== update.$set.contactKey) notify.push('welcome');
  if (isEmailContact && req && update.$set['certificate.status'] === 'requested' && existing?.certificate?.status !== 'requested') notify.push('request');

  return { certificate: publicCert(doc.certificate), notify, participant: toPlain(doc) };
}

// Public: find a saved tracker by name + guardian phone/email (new phone, cleared browser).
// Returns the tracker's key so this browser continues the same record.
export async function restoreParticipant(body) {
  const n = nameKey(str(body.name, 60));
  const c = contactKey(str(body.contact, 80));
  if (!n || !c) throw new HttpError(400, 'নাম এবং অভিভাবকের ফোন বা ইমেইল দিন।');
  const doc = await FajrParticipant.findOne({ nameKey: n, contactKey: c }).select('+key').sort({ lastActiveAt: -1 }).lean();
  if (!doc) return { found: false };
  return {
    found: true,
    key: doc.key,
    profile: { name: doc.name, age: doc.age, mosque: doc.mosque, contact: doc.contact, start: doc.start, days: toPlain(doc.days || {}) },
    certificate: publicCert(doc.certificate),
  };
}

// ---------- admin ----------

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function listParticipants({ page = 1, search = '', cert = '', progress = '' } = {}) {
  const filter = {};
  if (cert) filter['certificate.status'] = cert;
  if (progress === 'complete') filter.daysDone = { $gte: TOTAL_DAYS };
  if (progress === 'progress') filter.daysDone = { $gt: 0, $lt: TOTAL_DAYS };
  if (progress === 'active') filter.lastActiveAt = { $gte: new Date(Date.now() - 3 * 86400000) };
  if (search) {
    const re = new RegExp(escapeRegex(search.slice(0, 80)), 'i');
    filter.$or = [{ name: re }, { mosque: re }, { contact: re }, { 'certificate.number': re }, { 'certificate.imam': re }];
  }
  const [items, total, stats] = await Promise.all([
    FajrParticipant.find(filter)
      .sort({ 'certificate.requestedAt': -1, lastActiveAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    FajrParticipant.countDocuments(filter),
    participantStats(),
  ]);
  return { items: toPlain(items), total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)), stats };
}

async function participantStats() {
  const [all, completed, requested, issued, mosques] = await Promise.all([
    FajrParticipant.countDocuments(),
    FajrParticipant.countDocuments({ daysDone: { $gte: TOTAL_DAYS } }),
    FajrParticipant.countDocuments({ 'certificate.status': 'requested' }),
    FajrParticipant.countDocuments({ 'certificate.status': 'issued' }),
    FajrParticipant.distinct('mosque'),
  ]);
  return { all, completed, requested, issued, mosques: mosques.length };
}

async function findById(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid id.');
  const doc = await FajrParticipant.findById(id);
  if (!doc) throw new HttpError(404, 'Participant not found.');
  return doc;
}

// Unambiguous letters and digits (no 0/O, 1/I/L)
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newNumber = () => `DEP-FAJR-${Array.from(crypto.randomBytes(6), (b) => ALPHABET[b % ALPHABET.length]).join('')}`;

export async function issueCertificate(id, body, admin) {
  const doc = await findById(id);
  const name = str(body.name, 60) || doc.name;
  const mosque = str(body.mosque, 100) || doc.mosque;
  if (!doc.certificate.number) doc.certificate.number = newNumber();
  Object.assign(doc.certificate, {
    status: 'issued',
    name,
    mosque,
    note: str(body.note, 300),
    issuedAt: doc.certificate.status === 'issued' && doc.certificate.issuedAt ? doc.certificate.issuedAt : new Date(),
    issuedBy: admin?.name || admin?.email || '',
  });
  await doc.save();
  return toPlain(doc.toObject({ flattenMaps: true }));
}

export async function revokeCertificate(id) {
  const doc = await findById(id);
  if (doc.certificate.status !== 'issued') throw new HttpError(400, 'No issued certificate to revoke.');
  doc.certificate.status = 'revoked';
  await doc.save();
  return toPlain(doc.toObject({ flattenMaps: true }));
}

export async function deleteParticipant(id) {
  const doc = await findById(id);
  await doc.deleteOne();
  return { _id: doc._id, name: doc.name };
}

// Public: verify a certificate by its number. Returns null when unknown.
export async function getCertificate(number) {
  const n = str(number, 30).toUpperCase();
  if (!/^DEP-FAJR-[A-Z0-9]{4,10}$/.test(n)) return null;
  await connectDB();
  const doc = await FajrParticipant.findOne({ 'certificate.number': n, 'certificate.status': { $in: ['issued', 'revoked'] } })
    .select('name mosque start daysDone takbir certificate')
    .lean();
  if (!doc) return null;
  const c = doc.certificate;
  return toPlain({
    number: c.number,
    status: c.status,
    name: c.name || doc.name,
    mosque: c.mosque || doc.mosque,
    imam: c.imam,
    issuedAt: c.issuedAt,
    start: doc.start,
    daysDone: doc.daysDone,
    takbir: doc.takbir,
  });
}
