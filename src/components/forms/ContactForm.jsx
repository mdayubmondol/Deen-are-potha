'use client';
import { useState } from 'react';
import { FaPaperPlane, FaCheckCircle } from 'react-icons/fa';
import { api } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import { Input, Textarea } from './FormField';

const EMPTY = { fullName: '', email: '', phone: '', subject: '', message: '' };
const MAX_MESSAGE = 5000; // same limit as POST /api/contact
// One tap fills the subject
const TOPICS = ['সাধারণ প্রশ্ন', 'ভুল সংশোধন', 'পরামর্শ', 'অনুদান সংক্রান্ত', 'অন্যান্য'];

// Saves to /api/contact → listed under "Latest messages" on the dashboard overview.
export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(null); // success message once sent
  const [submitting, setSubmitting] = useState(false);

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post('/contact', form);
      setSent({ message: res.data?.message || 'বার্তা পাঠানো হয়েছে।', email: form.email });
      setForm(EMPTY);
    } catch (err) {
      setError(err?.response?.data?.message || 'কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-green-500/30 bg-green-500/5 px-6 py-10 text-center">
        <FaCheckCircle className="text-5xl text-green-500" aria-hidden />
        <h3 className="mt-4 text-xl font-bold text-ink">বার্তা পাঠানো হয়েছে</h3>
        <p className="mt-1 max-w-sm text-sm text-muted">{sent.message} আমরা <span className="font-medium text-body">{sent.email}</span> ঠিকানায় উত্তর দেব, ইনশাআল্লাহ।</p>
        <Button variant="secondary" className="mt-6" onClick={() => setSent(null)}>আরেকটি বার্তা পাঠান</Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Alert type="error">{error}</Alert>

      <div>
        <p className="mb-2 text-sm font-medium text-body">কী বিষয়ে লিখছেন?</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="বিষয়">
          {TOPICS.map((topic) => {
            const active = form.subject === topic;
            return (
              <button
                key={topic}
                type="button"
                aria-pressed={active}
                onClick={() => setForm((f) => ({ ...f, subject: active ? '' : topic }))}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
                  active ? 'border-brand-500 bg-brand-500 text-white' : 'border-line/15 text-muted hover:border-brand-500/60 hover:text-ink'
                )}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="পূর্ণ নাম" name="fullName" value={form.fullName} onChange={update} placeholder="আপনার নাম" autoComplete="name" maxLength={120} required />
        <Input label="ইমেইল" name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" autoComplete="email" maxLength={160} required />
        <Input label="মোবাইল নম্বর (ঐচ্ছিক)" name="phone" type="tel" value={form.phone} onChange={update} placeholder="01XXXXXXXXX" autoComplete="tel" maxLength={30} />
        <Input label="বিষয়" name="subject" value={form.subject} onChange={update} placeholder="উপরে থেকে বেছে নিন বা লিখুন" maxLength={200} />
      </div>
      <div>
        <Textarea
          label="বার্তা"
          name="message"
          rows={6}
          value={form.message}
          onChange={update}
          placeholder="আপনার বার্তা লিখুন…"
          maxLength={MAX_MESSAGE}
          required
        />
        <p className={cn('mt-1 text-right text-xs', form.message.length > MAX_MESSAGE * 0.9 ? 'text-amber-600' : 'text-faint')}>
          {form.message.length} / {MAX_MESSAGE}
        </p>
      </div>
      <div className="flex flex-col gap-3 border-t border-line/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-subtle">আপনার তথ্য শুধু এই বার্তার উত্তর দিতে ব্যবহার করা হবে।</p>
        <Button type="submit" variant="brand" size="lg" disabled={submitting} className="w-full sm:w-auto">
          <FaPaperPlane aria-hidden /> {submitting ? 'পাঠানো হচ্ছে…' : 'বার্তা পাঠান'}
        </Button>
      </div>
    </form>
  );
}
