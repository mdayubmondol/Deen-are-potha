// Email over SMTP (settings in .env: SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, MAIL_FROM_NAME).
// Every attempt is written to EmailLog (Dashboard → Emails). sendEmail never throws: a failed email
// must not break registration or any other action that triggers it.
import nodemailer from 'nodemailer';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import EmailLog, { EMAIL_TYPES } from '@/models/EmailLog';
import { HttpError } from '@/server/http';
import { str, toPlain } from '@/server/validate';
import { siteConfig } from '@/config/site';

const EMAIL_RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;
export const isEmail = (value) => EMAIL_RE.test(String(value || '').trim());
const PAGE_SIZE = 25;
const MAX_RECIPIENTS = 50;

export const smtpConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

let transporter;
function getTransporter() {
  if (!smtpConfigured()) throw new Error('SMTP is not configured (.env SMTP_HOST / SMTP_USER / SMTP_PASS).');
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 587;
    const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      // On 587 insist on STARTTLS so the password never travels in clear text
      requireTLS: !secure,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 30000,
    });
  }
  return transporter;
}

const from = () => ({ name: process.env.MAIL_FROM_NAME || siteConfig.name, address: process.env.SMTP_USER });
const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const htmlToText = (html) => html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|h\d|li)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

// Branded wrapper used by every email
export function layout({ title, body }) {
  const url = siteConfig.url;
  return `<!doctype html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;background:#f4f7f5;font-family:'Hind Siliguri','Noto Sans Bengali',Arial,sans-serif;color:#0f172a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7f5;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0">
<tr><td style="background:#064e3b;padding:20px 24px;color:#ffffff;font-size:20px;font-weight:700">${escapeHtml(siteConfig.name)}</td></tr>
<tr><td style="padding:24px;font-size:16px;line-height:1.7">${body}</td></tr>
<tr><td style="padding:16px 24px;background:#f8faf9;color:#64748b;font-size:12px;border-top:1px solid #e2e8f0">
<a href="${url}" style="color:#047857;text-decoration:none;font-weight:700">${escapeHtml(url.replace(/^https?:\/\//, ''))}</a> · এই ইমেইলটি স্বয়ংক্রিয়ভাবে পাঠানো হয়েছে।
</td></tr></table></td></tr></table></body></html>`;
}

const button = (href, label) =>
  `<p style="margin:24px 0"><a href="${href}" style="display:inline-block;background:#047857;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px">${escapeHtml(label)}</a></p>`;

/**
 * Sends one email and logs it. Returns { ok, error?, logId }.
 *   sendEmail({ to, subject, html, type: 'welcome', user, sentBy })
 */
export async function sendEmail({ to, subject, html, type = 'manual', user, sentBy = '' }) {
  const address = String(to || '').trim().toLowerCase();
  let result;
  try {
    if (!isEmail(address)) throw new Error('Invalid email address.');
    const info = await getTransporter().sendMail({ from: from(), to: address, subject, html, text: htmlToText(html) });
    result = { ok: true, messageId: info.messageId || '' };
  } catch (error) {
    result = { ok: false, error: String(error?.response || error?.message || error).slice(0, 1000) };
    console.error(`Email to ${address} failed:`, result.error);
  }
  try {
    await connectDB();
    const log = await EmailLog.create({
      to: address || '(none)',
      subject: str(subject, 300) || '(no subject)',
      type: EMAIL_TYPES.includes(type) ? type : 'manual',
      status: result.ok ? 'sent' : 'failed',
      html: String(html || '').slice(0, 100000),
      error: result.error || '',
      messageId: result.messageId || '',
      user: user && mongoose.isValidObjectId(user) ? user : undefined,
      sentBy,
    });
    result.logId = String(log._id);
  } catch (error) {
    console.error('Email log failed:', error.message);
  }
  return result;
}

// ---------- templates ----------

export function sendWelcomeEmail(user) {
  const name = escapeHtml(user.name || '');
  return sendEmail({
    to: user.email,
    type: 'welcome',
    user: user._id,
    subject: `${siteConfig.name}-এ স্বাগতম`,
    html: layout({
      title: 'স্বাগতম',
      body: `<p style="margin:0 0 12px">আসসালামু আলাইকুম ${name},</p>
<p style="margin:0 0 12px"><b>${escapeHtml(siteConfig.name)}</b>-এ আপনার অ্যাকাউন্ট তৈরি হয়েছে। জাযাকাল্লাহু খাইরান!</p>
<p style="margin:0 0 12px">এখন আপনি কুরআন, হাদিস, নামাজের সময়, দৈনিক অগ্রগতি আর দ্বীন AI ব্যবহার করতে পারবেন।</p>
${button(`${siteConfig.url}/profile`, 'আমার প্রোফাইল')}
<p style="margin:0;color:#64748b;font-size:14px">আপনি যদি এই অ্যাকাউন্ট না খুলে থাকেন, এই ইমেইলের উত্তরে আমাদের জানান।</p>`,
    }),
  });
}

export function sendFajrCertificateEmail(participant) {
  const c = participant.certificate || {};
  const link = `${siteConfig.url}/fajr/certificate/${c.number}`;
  return sendEmail({
    to: participant.contact,
    type: 'fajr-certificate',
    subject: `ফজরের বীর সনদ — ${c.name || participant.name}`,
    html: layout({
      title: 'ফজরের বীর সনদ',
      body: `<p style="margin:0 0 12px">আসসালামু আলাইকুম,</p>
<p style="margin:0 0 12px">মাশাআল্লাহ! <b>${escapeHtml(c.name || participant.name)}</b> “ফজরের বীর” ৪০ দিনের ফজর চ্যালেঞ্জ সম্পন্ন করেছে। যাচাইয়ের পর সনদ তৈরি হয়েছে।</p>
<p style="margin:0 0 12px">সনদ নং: <b>${escapeHtml(c.number)}</b></p>
${button(link, 'সনদ দেখুন ও প্রিন্ট করুন')}
<p style="margin:0;color:#64748b;font-size:14px">“যে ব্যক্তি ফজরের নামাজ আদায় করে, সে আল্লাহর জিম্মায় থাকে।” — সহিহ মুসলিম ৬৫৭</p>`,
    }),
  });
}

// Fajr Challenge guardian emails (sent from /api/fajr/sync). Each address gets each kind at most once a day,
// so the public tracker can't be used to flood someone's inbox.
async function sentRecently(to, type, hours = 24) {
  await connectDB();
  return Boolean(await EmailLog.exists({ to: String(to).trim().toLowerCase(), type, status: 'sent', createdAt: { $gte: new Date(Date.now() - hours * 3600 * 1000) } }));
}

const fajrUrl = () => `${siteConfig.url}/fajr`;

function fajrWelcomeEmail(p) {
  return {
    type: 'fajr-welcome',
    subject: `ফজরের বীর — ${p.name}-এর ৪০ দিনের চ্যালেঞ্জ শুরু হয়েছে`,
    html: layout({
      title: 'ফজরের বীর',
      body: `<p style="margin:0 0 12px">আসসালামু আলাইকুম,</p>
<p style="margin:0 0 12px"><b>${escapeHtml(p.name)}</b>-এর “ফজরের বীর” ৪০ দিনের ফজর চ্যালেঞ্জের ট্র্যাকার চালু হয়েছে। মসজিদ: ${escapeHtml(p.mosque)}।</p>
<p style="margin:0 0 12px">প্রতিদিন ফজরের পর ট্র্যাকারে টিক দিন। প্রতিটি টিক নিজে থেকেই সংরক্ষিত হয়। ফোন বদলালেও একই নাম আর এই ইমেইল দিলে আগের হিসাব ফিরে আসবে।</p>
${button(`${fajrUrl()}#tracker`, 'ট্র্যাকার খুলুন')}
<p style="margin:0;color:#64748b;font-size:14px">ভোরে শিশু যেন অভিভাবকের সাথে মসজিদে যায়। আপনি এই চ্যালেঞ্জে নিবন্ধন না করে থাকলে এই ইমেইলের উত্তরে জানান।</p>`,
    }),
  };
}

function fajrRequestEmail(p) {
  const c = p.certificate || {};
  return {
    type: 'fajr-request',
    subject: `ফজরের বীর — ${p.name}-এর সনদের আবেদন পেয়েছি`,
    html: layout({
      title: 'সনদের আবেদন',
      body: `<p style="margin:0 0 12px">আসসালামু আলাইকুম,</p>
<p style="margin:0 0 12px"><b>${escapeHtml(p.name)}</b>-এর “ফজরের বীর” সনদের আবেদন আমরা পেয়েছি। জাযাকাল্লাহু খাইরান!</p>
<p style="margin:0 0 12px">দ্বীন এর পথে টিম ${c.imam ? `ইমাম সাহেব (${escapeHtml(c.imam)}) ও ` : ''}মসজিদের সাথে যোগাযোগ করে যাচাই করবে। সনদ তৈরি হলে লিংকসহ আরেকটি ইমেইল পাবেন, আর ট্র্যাকারেও দেখা যাবে।</p>
${button(`${fajrUrl()}#tracker`, 'ট্র্যাকার দেখুন')}`,
    }),
  };
}

const FAJR_EMAILS = { welcome: fajrWelcomeEmail, request: fajrRequestEmail };

export async function sendFajrNotifications(kinds, participant) {
  if (!isEmail(participant?.contact) || !smtpConfigured()) return;
  for (const kind of kinds) {
    const build = FAJR_EMAILS[kind];
    if (!build) continue;
    const email = build(participant);
    if (await sentRecently(participant.contact, email.type)) continue;
    await sendEmail({ to: participant.contact, ...email });
  }
}

// ---------- admin ----------

// Dashboard compose: plain text message → branded email, one per recipient
export async function sendFromDashboard(body, admin) {
  const recipients = [...new Set(String(body.to || '').split(/[\s,;]+/).map((s) => s.trim().toLowerCase()).filter(Boolean))];
  if (!recipients.length) throw new HttpError(400, 'Enter at least one email address.');
  if (recipients.length > MAX_RECIPIENTS) throw new HttpError(400, `At most ${MAX_RECIPIENTS} recipients at a time.`);
  const bad = recipients.filter((r) => !isEmail(r));
  if (bad.length) throw new HttpError(400, `Not a valid email: ${bad.slice(0, 3).join(', ')}`);
  const subject = str(body.subject, 300);
  const message = str(body.message, 20000);
  if (!subject || !message) throw new HttpError(400, 'Subject and message are required.');
  if (!smtpConfigured()) throw new HttpError(503, 'Email is not set up on the server (SMTP settings missing in .env).');

  const html = layout({
    title: subject,
    body: message
      .split(/\n{2,}/)
      .map((para) => `<p style="margin:0 0 12px">${escapeHtml(para).replace(/\n/g, '<br>')}</p>`)
      .join(''),
  });
  const results = [];
  for (const to of recipients) {
    const r = await sendEmail({ to, subject, html, type: 'manual', sentBy: admin?.name || admin?.email || '' });
    results.push({ to, ok: r.ok, error: r.error });
  }
  const sent = results.filter((r) => r.ok).length;
  return { sent, failed: results.length - sent, results, subject };
}

// Checks the SMTP login without sending anything
export async function verifySmtp() {
  if (!smtpConfigured()) return { ok: false, error: 'SMTP settings missing in .env.' };
  try {
    await getTransporter().verify();
    return { ok: true, host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT) || 587, user: process.env.SMTP_USER };
  } catch (error) {
    return { ok: false, error: String(error?.response || error?.message || error) };
  }
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function listEmailLogs({ page = 1, search = '', status = '', type = '' } = {}) {
  const filter = {};
  if (status) filter.status = status;
  if (type) filter.type = type;
  if (search) {
    const re = new RegExp(escapeRegex(search.slice(0, 80)), 'i');
    filter.$or = [{ to: re }, { subject: re }, { sentBy: re }];
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [items, total, sent, failed, todayCount] = await Promise.all([
    EmailLog.find(filter).select('-html').sort({ createdAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
    EmailLog.countDocuments(filter),
    EmailLog.countDocuments({ status: 'sent' }),
    EmailLog.countDocuments({ status: 'failed' }),
    EmailLog.countDocuments({ createdAt: { $gte: today } }),
  ]);
  return {
    items: toPlain(items),
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    stats: { sent, failed, today: todayCount, configured: smtpConfigured(), from: process.env.SMTP_USER || '' },
  };
}

export async function getEmailLog(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid id.');
  const log = await EmailLog.findById(id).lean();
  if (!log) throw new HttpError(404, 'Email not found.');
  return toPlain(log);
}

export async function deleteEmailLog(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, 'Invalid id.');
  const log = await EmailLog.findByIdAndDelete(id).lean();
  if (!log) throw new HttpError(404, 'Email not found.');
  return { _id: log._id, title: log.subject };
}
