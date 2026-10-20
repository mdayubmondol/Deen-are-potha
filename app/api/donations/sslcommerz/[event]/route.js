import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { confirmOnlineDonation, markDonation } from '@/server/services/donation.service';

export const dynamic = 'force-dynamic';

// SSLCommerz posts form data here after payment: success | fail | cancel (browser redirect) and ipn (server to server).
// The payment is only marked paid after SSLCommerz's validation API confirms it.
export async function POST(req, { params }) {
  const { event } = await params;
  const form = await req.formData().catch(() => null);
  const tranId = String(form?.get('tran_id') || '');
  const valId = String(form?.get('val_id') || '');
  let status = event === 'cancel' ? 'cancelled' : 'failed';
  try {
    await connectDB();
    if (event === 'success' || event === 'ipn') {
      const donation = await confirmOnlineDonation({ tranId, valId });
      status = donation?.status || 'failed';
    } else if (tranId && (event === 'fail' || event === 'cancel')) {
      await markDonation(tranId, status);
    }
  } catch (error) {
    console.error(`SSLCommerz ${event} failed:`, error.message);
  }
  if (event === 'ipn') return NextResponse.json({ received: true });
  // 303 → the browser follows with GET
  return NextResponse.redirect(new URL(`/donate/result?status=${status}&tran=${encodeURIComponent(tranId)}`, req.url), 303);
}
