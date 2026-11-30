// Donations: payment methods + transparency figures (Setting 'donation', edited in Dashboard → Donations)
// and online payments through SSLCommerz or PayStation (Donation model).
import crypto from 'node:crypto';
import connectDB from '@/lib/db';
import Setting from '@/models/Setting';
import Donation from '@/models/Donation';
import { encrypt, decrypt } from '@/lib/secret-box';
import { HttpError } from '@/server/http';
import { str, toPlain } from '@/server/validate';
import { siteConfig } from '@/config/site';
import { TRANSPARENCY } from '@/data/transparency';
import { DEFAULT_FUND, findFund } from '@/data/donation-funds';

const KEY = 'donation';
export const METHOD_KINDS = ['mobile', 'bank', 'other'];

// First-run values (the numbers that used to be hard-coded)
const DEFAULTS = {
  methods: [
    { id: 'bkash', kind: 'mobile', name: 'বিকাশ', accountType: 'Personal', number: TRANSPARENCY.methods[0].number, enabled: true },
    { id: 'nagad', kind: 'mobile', name: 'নগদ', accountType: 'Personal', number: TRANSPARENCY.methods[1].number, enabled: true },
    { id: 'rocket', kind: 'mobile', name: 'রকেট', accountType: 'Personal', number: TRANSPARENCY.methods[2].number, enabled: true },
  ],
  // `enabled`, `presets` and `minAmount` here apply to online donations whichever gateway is active
  sslcommerz: { enabled: false, sandbox: true, storeId: '', storePassword: '', presets: [100, 500, 1000, 5000], minAmount: 10 },
  // Which gateway takes online donations
  gateway: 'paystation',
  paystation: { sandbox: true, merchantId: '', password: '', payWithCharge: false },
  transparency: { offlineCollected: TRANSPARENCY.collected, expenses: TRANSPARENCY.expenses },
};
export const GATEWAYS = ['sslcommerz', 'paystation'];

async function readStored() {
  await connectDB();
  const doc = await Setting.findOne({ key: KEY }).lean();
  const v = doc?.value || {};
  return {
    methods: v.methods || DEFAULTS.methods,
    sslcommerz: { ...DEFAULTS.sslcommerz, ...(v.sslcommerz || {}) },
    gateway: GATEWAYS.includes(v.gateway) ? v.gateway : DEFAULTS.gateway,
    paystation: { ...DEFAULTS.paystation, ...(v.paystation || {}) },
    transparency: { ...DEFAULTS.transparency, ...(v.transparency || {}) },
  };
}

// The active gateway has its credentials filled in
const gatewayReady = (s) => (s.gateway === 'paystation' ? Boolean(s.paystation.merchantId && s.paystation.password) : Boolean(s.sslcommerz.storeId && s.sslcommerz.storePassword));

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
      // Manual send-money methods are no longer shown on the site (online donations only)
      online: { enabled: Boolean(s.sslcommerz.enabled && gatewayReady(s)), gateway: s.gateway, presets: s.sslcommerz.presets, minAmount: s.sslcommerz.minAmount },
      transparency: { collected, spent, deficit: collected - spent, expenses: s.transparency.expenses, onlineCount: online.count },
    };
  } catch (error) {
    console.error('Donation info failed:', error.message);
    const spent = DEFAULTS.transparency.expenses.reduce((t, e) => t + e.amount, 0);
    return {
      online: { enabled: false, gateway: DEFAULTS.gateway, presets: DEFAULTS.sslcommerz.presets, minAmount: DEFAULTS.sslcommerz.minAmount },
      transparency: { collected: DEFAULTS.transparency.offlineCollected, spent, deficit: DEFAULTS.transparency.offlineCollected - spent, expenses: DEFAULTS.transparency.expenses, onlineCount: 0 },
    };
  }
}

// Admin: everything, with the gateway passwords masked
export async function getDonationSettings() {
  const s = await readStored();
  const password = s.sslcommerz.storePassword ? decrypt(s.sslcommerz.storePassword) : '';
  const psPassword = s.paystation.password ? decrypt(s.paystation.password) : '';
  return toPlain({
    ...s,
    sslcommerz: { ...s.sslcommerz, storePassword: '', hasPassword: Boolean(password), passwordPreview: password ? `••••${password.slice(-3)}` : '' },
    paystation: { ...s.paystation, password: '', hasPassword: Boolean(psPassword), passwordPreview: psPassword ? `••••${psPassword.slice(-3)}` : '' },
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
  const gateway = GATEWAYS.includes(input.gateway) ? input.gateway : current.gateway;
  const ps = input.paystation || {};
  const paystation = {
    sandbox: ps.sandbox === undefined ? current.paystation.sandbox : Boolean(ps.sandbox),
    merchantId: ps.merchantId === undefined ? current.paystation.merchantId : str(ps.merchantId, 100),
    // Empty = keep the saved password; `removePassword` clears it
    password: ps.removePassword ? '' : ps.password ? encrypt(str(ps.password, 200)) : current.paystation.password,
    payWithCharge: ps.payWithCharge === undefined ? current.paystation.payWithCharge : Boolean(ps.payWithCharge),
  };
  if (sslcommerz.enabled && !gatewayReady({ gateway, sslcommerz, paystation })) {
    throw new HttpError(
      400,
      gateway === 'paystation'
        ? 'Enter the PayStation Merchant ID and Password before turning online payment on.'
        : 'Enter the SSLCommerz Store ID and Store Password before turning online payment on.'
    );
  }

  const t = input.transparency || {};
  const transparency = {
    offlineCollected: num(t.offlineCollected ?? current.transparency.offlineCollected),
    expenses: (Array.isArray(t.expenses) ? t.expenses : current.transparency.expenses)
      .map((e) => ({ label: str(e.label, 120), amount: num(e.amount) }))
      .filter((e) => e.label)
      .slice(0, 30),
  };

  await Setting.updateOne({ key: KEY }, { $set: { value: { methods, sslcommerz, gateway, paystation, transparency }, updatedBy: userId } }, { upsert: true });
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

// Checks the amount, creates a pending donation and returns the payment page URL of the active gateway.
// `user` = signed-in donor (optional) — their name/email/mobile fill in blanks and the donation is linked to them
export async function startOnlineDonation(body, origin, user) {
  const s = await readStored();
  if (!s.sslcommerz.enabled || !gatewayReady(s)) throw new HttpError(503, 'অনলাইন পেমেন্ট এখন চালু নেই।');
  const amount = num(body.amount, 1e7);
  if (amount < s.sslcommerz.minAmount) throw new HttpError(400, `ন্যূনতম অনুদান ${s.sslcommerz.minAmount} টাকা।`);
  // Quick forms send one "contact" field (mobile number or email) instead of phone + email
  const contact = str(body.contact, 160);
  const contactIsEmail = contact.includes('@');
  const donor = {
    amount,
    name: str(body.name, 100) || user?.name || 'Anonymous',
    phone: str(body.phone, 20) || (!contactIsEmail && contact.slice(0, 20)) || user?.mobile || '01700000000',
    email: (str(body.email, 160) || (contactIsEmail && contact) || '').toLowerCase() || user?.email || 'donor@example.com',
    message: str(body.message, 500),
    fund: findFund(body.fund)?.id || DEFAULT_FUND,
  };
  const tranId = `DEP-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const base = siteConfig.url.startsWith('http://localhost') ? origin : siteConfig.url;
  if (s.gateway === 'paystation') return startPayStation({ tranId, donor, user, base });
  return startSslCommerz({ tranId, donor, user, base });
}

async function startSslCommerz({ tranId, donor, user, base }) {
  const config = await sslConfig();
  const { amount, name, phone, email } = donor;
  await Donation.create({ tranId, user: user?._id, ...donor, gateway: 'sslcommerz', sandbox: config.sandbox });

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

// ---------- PayStation ----------
// POST /initiate-payment (form encoded, merchantId + password in the body) → { status_code: '200', status: 'success', payment_url }
// POST /transaction-status (form encoded invoice_number, merchantId header) → { status_code: '200', status: 'success', data: { trx_status, trx_id, ... } }
// Our tranId is sent as PayStation's invoice_number (it must be unique per attempt).

const PS_BASE = (sandbox) => (sandbox ? 'https://sandbox.paystation.com.bd' : 'https://api.paystation.com.bd');

async function psConfig() {
  const { paystation } = await readStored();
  const password = paystation.password ? decrypt(paystation.password) : '';
  if (!paystation.merchantId || !password) throw new HttpError(503, 'অনলাইন পেমেন্ট এখন চালু নেই।');
  return { ...paystation, password };
}

async function psPost(config, path, fields, headers = {}) {
  const res = await fetch(`${PS_BASE(config.sandbox)}${path}`, {
    method: 'POST',
    headers: { Accept: 'application/json', ...headers },
    body: new URLSearchParams(fields),
    signal: AbortSignal.timeout(30000),
  });
  const data = await res.json().catch(() => ({}));
  return { data, accepted: String(data.status_code) === '200' && String(data.status).toLowerCase() === 'success' };
}

// Local 11-digit mobile number (PayStation expects 01XXXXXXXXX)
function bdPhone(phone) {
  let digits = String(phone || '').replace(/\D+/g, '');
  if (digits.startsWith('880') && digits.length > 11) digits = digits.slice(3);
  if (digits.length === 10 && digits.startsWith('1')) digits = `0${digits}`;
  return /^01\d{9}$/.test(digits) ? digits : '01700000000';
}

async function startPayStation({ tranId, donor, user, base }) {
  const config = await psConfig();
  await Donation.create({ tranId, user: user?._id, ...donor, gateway: 'paystation', sandbox: config.sandbox });
  const { data, accepted } = await psPost(config, '/initiate-payment', {
    merchantId: config.merchantId,
    password: config.password,
    invoice_number: tranId,
    currency: 'BDT',
    payment_amount: donor.amount.toFixed(2),
    pay_with_charge: config.payWithCharge ? '1' : '0', // 1 = donor pays the gateway charge
    reference: tranId,
    cust_name: donor.name,
    cust_phone: bdPhone(donor.phone),
    cust_email: donor.email,
    cust_address: 'Bangladesh',
    callback_url: `${base}/api/donations/paystation/callback`,
    checkout_items: 'Donation - Deen er Pothe',
  });
  if (!accepted || !data.payment_url) {
    await Donation.updateOne({ tranId }, { status: 'failed' });
    console.error('PayStation init failed:', data.status_code, data.message);
    throw new HttpError(502, 'পেমেন্ট শুরু করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।');
  }
  return { url: data.payment_url, tranId };
}

const PS_CANCELLED = ['cancel', 'cancelled', 'canceled', 'aborted'];

// Called from the PayStation callback (browser return or IPN). Never trusts the callback itself:
// asks PayStation's transaction-status API, then checks the invoice number and amount.
export async function confirmPayStationDonation({ invoiceNumber, reportedStatus = '' }) {
  const donation = await Donation.findOne({ tranId: invoiceNumber, gateway: 'paystation' });
  if (!donation) return null;
  if (donation.status === 'paid') return donation;
  const config = await psConfig();
  const { data, accepted } = await psPost(config, '/transaction-status', { invoice_number: invoiceNumber }, { merchantId: config.merchantId });
  const info = (accepted && data.data) || {};
  const trxStatus = String(info.trx_status || '').toLowerCase();
  const paidAmount = Number(info.request_amount ?? info.payment_amount ?? info.trx_amount);

  if (['success', 'successful', 'completed', 'paid'].includes(trxStatus) && String(info.invoice_number || invoiceNumber) === invoiceNumber && Math.round(paidAmount) >= donation.amount) {
    Object.assign(donation, { status: 'paid', bankTranId: String(info.trx_id || ''), cardType: String(info.payment_method || ''), paidAt: new Date() });
  } else if (['processing', 'pending', 'initiated'].includes(trxStatus)) {
    return donation; // not settled yet — a later callback / IPN finishes it
  } else {
    // PayStation sometimes reports an abandoned checkout as "failed"; the browser's own status tells them apart
    donation.status = PS_CANCELLED.includes(trxStatus) || PS_CANCELLED.includes(String(reportedStatus).toLowerCase()) ? 'cancelled' : 'failed';
  }
  await donation.save();
  return donation;
}

export async function markDonation(tranId, status) {
  await Donation.updateOne({ tranId, status: 'pending' }, { status });
}

// Signed-in user's own online donations + total paid
export async function listMyDonations(userId) {
  const items = await Donation.find({ user: userId }).sort({ createdAt: -1 }).limit(100).select('tranId amount status cardType gateway createdAt paidAt sandbox message').lean();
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
