import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { confirmPayStationDonation } from '@/server/services/donation.service';

export const dynamic = 'force-dynamic';

// PayStation sends the donor's browser back here (GET with query params) and may also notify the server
// (POST, JSON or form). Field names vary, so several spellings are accepted. The payment is only marked
// paid after PayStation's transaction-status API confirms it.
const pick = (data, keys) => {
  for (const key of keys) {
    const value = data[key];
    if (value !== undefined && value !== null && String(value).trim() !== '') return String(value).trim();
  }
  return '';
};

async function handle(data) {
  const invoiceNumber = pick(data, ['invoice_number', 'invoiceNumber', 'invoice_no', 'reference', 'ref']);
  const reportedStatus = pick(data, ['status', 'trx_status', 'payment_status']);
  let status = 'failed';
  try {
    await connectDB();
    if (invoiceNumber) {
      const donation = await confirmPayStationDonation({ invoiceNumber, reportedStatus });
      status = donation?.status === 'pending' ? 'pending' : donation?.status || 'failed';
    }
  } catch (error) {
    console.error('PayStation callback failed:', error.message);
  }
  return { invoiceNumber, status };
}

const resultUrl = (req, { status, invoiceNumber }) => new URL(`/donate/result?status=${status}&tran=${encodeURIComponent(invoiceNumber)}`, req.url);

// Browser return from the PayStation checkout
export async function GET(req) {
  const result = await handle(Object.fromEntries(new URL(req.url).searchParams));
  return NextResponse.redirect(resultUrl(req, result), 303);
}

// Server-to-server notification (or a browser POST, which gets redirected)
export async function POST(req) {
  const query = Object.fromEntries(new URL(req.url).searchParams);
  const type = req.headers.get('content-type') || '';
  let body = {};
  if (type.includes('application/json')) {
    const json = await req.json().catch(() => ({}));
    body = { ...json, ...(json?.data && typeof json.data === 'object' ? json.data : {}) };
  } else {
    const form = await req.formData().catch(() => null);
    if (form) body = Object.fromEntries(form);
  }
  const result = await handle({ ...query, ...body });
  if (type.includes('application/json')) return NextResponse.json({ status: 'success', received: true });
  return NextResponse.redirect(resultUrl(req, result), 303);
}
