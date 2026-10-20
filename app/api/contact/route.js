import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import ContactMessage from '@/models/ContactMessage';
import { findRecentDuplicate } from '@/lib/dedupe-guard';
import { getClientIp } from '@/lib/visitor';
import { isRateLimited } from '@/lib/rate-limit';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Public: submit the contact form (messages are listed on the dashboard overview)
export async function POST(req) {
  try {
    if (isRateLimited(`contact:${getClientIp(req)}`, { limit: 5, windowMs: 60 * 60 * 1000 })) {
      return NextResponse.json({ success: false, message: 'অনেক বেশি বার্তা পাঠানো হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।' }, { status: 429 });
    }
    const body = await req.json();
    const data = {
      fullName: String(body.fullName || '').trim().slice(0, 120),
      email: String(body.email || '').trim().toLowerCase().slice(0, 160),
      phone: String(body.phone || '').trim().slice(0, 30),
      subject: String(body.subject || '').trim().slice(0, 200),
      message: String(body.message || '').trim().slice(0, 5000),
    };

    if (!data.fullName || !data.message || !EMAIL_RE.test(data.email)) {
      return NextResponse.json({ success: false, message: 'নাম, সঠিক ইমেইল ও বার্তা লিখুন।' }, { status: 400 });
    }

    await connectDB();
    const existing = await findRecentDuplicate(ContactMessage, { email: data.email, message: data.message });
    if (existing) {
      return NextResponse.json({ success: true, message: 'আপনার বার্তাটি আমরা আগেই পেয়েছি — শীঘ্রই উত্তর দেব, ইনশাআল্লাহ।' });
    }

    await ContactMessage.create(data);
    return NextResponse.json({ success: true, message: 'জাযাকাল্লাহু খাইরান! আপনার বার্তা পাঠানো হয়েছে।' }, { status: 201 });
  } catch (error) {
    console.error('Contact POST error:', error);
    return NextResponse.json({ success: false, message: 'বার্তা পাঠানো যায়নি। আবার চেষ্টা করুন।' }, { status: 500 });
  }
}
