// Donations: payment methods + transparency figures (Setting 'donation', edited in Dashboard → Donations)
// and online payments through SSLCommerz (Donation model).
import crypto from 'node:crypto';
import connectDB from '@/lib/db';
import Setting from '@/models/Setting';
import Donation from '@/models/Donation';
import { encrypt, decrypt } from '@/lib/secret-box';
import { HttpError } from '@/server/http';
import { str, toPlain } from '@/server/validate';
import { siteConfig } from '@/config/site';
import { TRANSPARENCY } from '@/data/transparency';

const KEY = 'donation';
export const METHOD_KINDS = ['mobile', 'bank', 'other'];

// First-run values (the numbers that used to be hard-coded)
const DEFAULTS = {
  methods: [
    { id: 'bkash', kind: 'mobile', name: 'বিকাশ', accountType: 'Personal', number: TRANSPARENCY.methods[0].number, enabled: true },
    { id: 'nagad', kind: 'mobile', name: 'নগদ', accountType: 'Personal', number: TRANSPARENCY.methods[1].number, enabled: true },
    { id: 'rocket', kind: 'mobile', name: 'রকেট', accountType: 'Personal', number: TRANSPARENCY.methods[2].number, enabled: true },
  ],
  sslcommerz: { enabled: false, sandbox: true, storeId: '', storePassword: '', presets: [100, 500, 1000, 5000], minAmount: 10 },
  transparency: { offlineCollected: TRANSPARENCY.collected, expenses: TRANSPARENCY.expenses },
};

async function readStored() {
  await connectDB();
  const doc = await Setting.findOne({ key: KEY }).lean();
  const v = doc?.value || {};
  return {
    methods: v.methods || DEFAULTS.methods,
    sslcommerz: { ...DEFAULTS.sslcommerz, ...(v.sslcommerz || {}) },
    transparency: { ...DEFAULTS.transparency, ...(v.transparency || {}) },
  };
}

// Money received online (paid SSLCommerz donations)
async function onlineTotal() {
  const [row] = await Donation.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]);
  return { total: row?.total || 0, count: row?.count || 0 };
}

// Public: enabled methods, whether online payment is on, and the transparency totals. Never throws.
export async function getPublicDonationInfo() {
  try {
    const s = await readStored();
    const online = await onlineTotal();
    const spent = s.transparency.expenses.reduce((t, e) => t + (Number(e.amount) || 0), 0);
    const collected = (Number(s.transparency.offlineCollected) || 0) + online.total;
    return {
      methods: s.methods.filter((m) => m.enabled),
      online: { enabled: Boolean(s.sslcommerz.enabled && s.sslcommerz.storeId), presets: s.sslcommerz.presets, minAmount: s.sslcommerz.minAmount },
      transparency: { collected, spent, deficit: collected - spent, expenses: s.transparency.expenses, onlineCount: online.count },
    };
  } catch (error) {
    console.error('Donation info failed:', error.message);
    const spent = DEFAULTS.transparency.expenses.reduce((t, e) => t + e.amount, 0);
    return {
      methods: DEFAULTS.methods,
      online: { enabled: false, presets: DEFAULTS.sslcommerz.presets, minAmount: DEFAULTS.sslcommerz.minAmount },
      transparency: { collected: DEFAULTS.transparency.offlineCollected, spent, deficit: DEFAULTS.transparency.offlineCollected - spent, expenses: DEFAULTS.transparency.expenses, onlineCount: 0 },
    };
  }
}

// Admin: everything, with the store password masked
export async function getDonationSettings() {
  const s = await readStored();
  const password = s.sslcommerz.storePassword ? decrypt(s.sslcommerz.storePassword) : '';
  return toPlain({
    ...s,
    sslcommerz: { ...s.sslcommerz, storePassword: '', hasPassword: Boolean(password), passwordPreview: password ? `••••${password.slice(-3)}` : '' },
    online: await onlineTotal(),
  });
}

const num = (v, max = 1e9) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));

export async function saveDonationSettings(input = {}, { userId } = {}) {
  const current = await readStored();
  const methods = (Array.isArray(input.methods) ? input.methods : current.methods).slice(0, 20).map((m, i) => {
    const kind = METHOD_KINDS.includes(m.kind) ? m.kind : 'other';
    const name = str(m.name, 60);
    if (!name) throw new HttpError(400, `Method ${i + 1}: name is required.`);
    return {
      id: str(m.id, 40) || crypto.randomBytes(4).toString('hex'),
      kind,
      name,
      accountType: str(m.accountType, 40),
      number: str(m.number, 40),
      accountName: str(m.accountName, 100),
      bankName: str(m.bankName, 100),
      branch: str(m.branch, 100),
      routing: str(m.routing, 40),
      note: str(m.note, 200),
      enabled: m.enabled !== false,
    };
  });

  const ssl = input.sslcommerz || {};
  const presets = (Array.isArray(ssl.presets) ? ssl.presets : current.sslcommerz.presets).map((p) => num(p, 1e7)).filter(Boolean).slice(0, 6);
  const sslcommerz = {
    enabled: Boolean(ssl.enabled ?? current.sslcommerz.enabled),
    sandbox: ssl.sandbox === undefined ? current.sslcommerz.sandbox : Boolean(ssl.sandbox),
    storeId: ssl.storeId === undefined ? current.sslcommerz.storeId : str(ssl.storeId, 100),
    // Empty = keep the saved password; `removePassword` clears it
    storePassword: ssl.removePassword ? '' : ssl.storePassword ? encrypt(str(ssl.storePassword, 200)) : current.sslcommerz.storePassword,
    presets: presets.length ? presets : DEFAULTS.sslcommerz.presets,
    minAmount: Math.max(10, num(ssl.minAmount ?? current.sslcommerz.minAmount, 1e6)),
  };
  if (sslcommerz.enabled && (!sslcommerz.storeId || !sslcommerz.storePassword)) {
    throw new HttpError(400, 'Enter the SSLCommerz Store ID and Store Password before turning online payment on.');
  }

  const t = input.transparency || {};
  const transparency = {
    offlineCollected: num(t.offlineCollected ?? current.transparency.offlineCollected),
    expenses: (Array.isArray(t.expenses) ? t.expenses : current.transparency.expenses)
      .map((e) => ({ label: str(e.label, 120), amount: num(e.amount) }))
      .filter((e) => e.label)
      .slice(0, 30),
  };

  await Setting.updateOne({ key: KEY }, { $set: { value: { methods, sslcommerz, transparency }, updatedBy: userId } }, { upsert: true });
  return getDonationSettings();
}

// ---------- SSLCommerz ----------

const GATEWAY = (sandbox) => (sandbox ? 'https://sandbox.sslcommerz.com' : 'https://securepay.sslcommerz.com');

async function sslConfig() {
  const { sslcommerz } = await readStored();
  const password = sslcommerz.storePassword ? decrypt(sslcommerz.storePassword) : '';
  if (!sslcommerz.enabled || !sslcommerz.storeId || !password) throw new HttpError(503, 'অনলাইন পেমেন্ট এখন চালু নেই।');
  return { ...sslcommerz, storePassword: password };
}

// Creates a pending donation and returns SSLCommerz's payment page URL
// `user` = signed-in donor (optional) — their name/email/mobile fill in blanks and the donation is linked to them
export async function startOnlineDonation(body, origin, user) {
  const config = await sslConfig();
  const amount = num(body.amount, 1e7);
  if (amount < config.minAmount) throw new HttpError(400, `ন্যূনতম অনুদান ${config.minAmount} টাকা।`);
  const name = str(body.name, 100) || user?.name || 'Anonymous';
  const phone = str(body.phone, 20) || user?.mobile || '01700000000';
  const email = str(body.email, 160).toLowerCase() || user?.email || 'donor@example.com';
  const tranId = `DEP-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  await Donation.create({ tranId, user: user?._id, amount, name, email, phone, message: str(body.message, 500), sandbox: config.sandbox });

  const base = siteConfig.url.startsWith('http://localhost') ? origin : siteConfig.url;
  const form = new URLSearchParams({
    store_id: config.storeId,
    store_passwd: config.storePassword,
    total_amount: String(amount),
    currency: 'BDT',
    tran_id: tranId,
    success_url: `${base}/api/donations/sslcommerz/success`,
    fail_url: `${base}/api/donations/sslcommerz/fail`,
    cancel_url: `${base}/api/donations/sslcommerz/cancel`,
    ipn_url: `${base}/api/donations/sslcommerz/ipn`,
    cus_name: name,
    cus_email: email,
    cus_phone: phone,
    cus_add1: 'Bangladesh',
    cus_city: 'Dhaka',
    cus_country: 'Bangladesh',
    shipping_method: 'NO',
    product_name: 'Donation - Deen er Pothe',
    product_category: 'Donation',
    product_profile: 'non-physical-goods',
    num_of_item: '1',
  });
  const res = await fetch(`${GATEWAY(config.sandbox)}/gwprocess/v4/api.php`, { method: 'POST', body: form, signal: AbortSignal.timeout(30000) });
  const data = await res.json().catch(() => ({}));
  if (data.status !== 'SUCCESS' || !data.GatewayPageURL) {
    await Donation.updateOne({ tranId }, { status: 'failed' });
    console.error('SSLCommerz init failed:', data.failedreason || res.status);
    throw new HttpError(502, 'পেমেন্ট শুরু করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।');
  }
  return { url: data.GatewayPageURL, tranId };
}

// Called from the success / IPN callbacks: asks SSLCommerz to confirm the payment before marking it paid
export async function confirmOnlineDonation({ tranId, valId }) {
  const donation = await Donation.findOne({ tranId });
  if (!donation) return null;
  if (donation.status === 'paid') return donation;
  if (!valId) return donation;
  const config = await sslConfig();
  const url = `${GATEWAY(config.sandbox)}/validator/api/validationserverAPI.php?${new URLSearchParams({ val_id: valId, store_id: config.storeId, store_passwd: config.storePassword, format: 'json' })}`;
  const data = await (await fetch(url, { signal: AbortSignal.timeout(30000) })).json().catch(() => ({}));
  const valid = ['VALID', 'VALIDATED'].includes(data.status) && data.tran_id === tranId && Math.round(Number(data.amount)) >= donation.amount;
  if (valid) {
    Object.assign(donation, { status: 'paid', valId, bankTranId: data.bank_tran_id || '', cardType: data.card_type || '', paidAt: new Date() });
  } else {
    donation.status = 'failed';
  }
  await donation.save();
  return donation;
}

export async function markDonation(tranId, status) {
  await Donation.updateOne({ tranId, status: 'pending' }, { status });
}

// Signed-in user's own online donations + total paid
export async function listMyDonations(userId) {
  const items = await Donation.find({ user: userId }).sort({ createdAt: -1 }).limit(100).select('tranId amount status cardType createdAt paidAt sandbox message').lean();
  const totalPaid = items.filter((d) => d.status === 'paid').reduce((t, d) => t + d.amount, 0);
  return { items: toPlain(items), totalPaid };
}

export async function listDonations({ page = 1, status = '' } = {}) {
  const filter = status ? { status } : {};
  const [items, total] = await Promise.all([
    Donation.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20).lean(),
    Donation.countDocuments(filter),
  ]);
  return { items: toPlain(items), total, page, pageCount: Math.max(1, Math.ceil(total / 20)) };
}
