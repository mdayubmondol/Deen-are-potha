'use client';
import { FIELD_GROUPS, NISAB_GOLD_BHORI, NISAB_SILVER_BHORI, TOLA_GRAMS, ZAKAT_FIELDS, ZAKAT_RATE } from '@/data/zakat';
import useStoredState from '@/hooks/useStoredState';
import { toBn } from '@/lib/bn';
import { cn } from '@/lib/utils';

const EMPTY = { goldBhori: '', goldPrice: '', silverBhori: '', silverPrice: '', nisabBasis: 'auto' };
const num = (v) => Math.max(0, Number(String(v).replace(/,/g, '')) || 0);
const taka = (n) => `৳ ${toBn(Math.round(n).toLocaleString('en-IN'))}`;

function MoneyInput({ label, value, onChange, suffix = '৳', hint }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-body">{label}</span>
      <span className="mt-1 flex items-center rounded-xl border border-line/15 bg-surface focus-within:border-brand-500">
        <span className="pl-3 text-muted">{suffix}</span>
        <input inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ''))} placeholder="0" className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-ink outline-none" />
      </span>
      {hint && <span className="mt-1 block text-xs text-subtle">{hint}</span>}
    </label>
  );
}

// Zakat in taka. Gold and silver are entered in ভরি with the day's price per ভরি (BAJUS rate).
export default function ZakatCalculator() {
  const [values, setValues] = useStoredState('deen:zakat', EMPTY);
  const v = { ...EMPTY, ...values };
  const set = (key) => (value) => setValues((old) => ({ ...EMPTY, ...old, [key]: value }));

  const goldValue = num(v.goldBhori) * num(v.goldPrice);
  const silverValue = num(v.silverBhori) * num(v.silverPrice);
  const sum = (group) => ZAKAT_FIELDS.filter((f) => f.group === group).reduce((t, f) => t + num(v[f.key]), 0);
  const assets = goldValue + silverValue + sum('cash') + sum('business');
  const liabilities = sum('liability');
  const net = Math.max(0, assets - liabilities);

  // Only gold (nothing else) → gold nisab; anything mixed → silver nisab (Hanafi)
  const onlyGold = goldValue > 0 && assets === goldValue;
  const basis = v.nisabBasis === 'auto' ? (onlyGold ? 'gold' : 'silver') : v.nisabBasis;
  const nisab = basis === 'gold' ? NISAB_GOLD_BHORI * num(v.goldPrice) : NISAB_SILVER_BHORI * num(v.silverPrice);
  const nisabKnown = nisab > 0;
  const due = nisabKnown && net >= nisab;
  const zakat = due ? net * ZAKAT_RATE : 0;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <section className="rounded-3xl border border-line/10 bg-surface p-5">
          <h2 className="text-lg font-bold text-ink">স্বর্ণ ও রুপা</h2>
          <p className="mt-1 text-sm text-muted">১ ভরি = ১ তোলা = {toBn(TOLA_GRAMS)} গ্রাম = ১৬ আনা। আজকের বাজুস ঘোষিত দর লিখুন (যে ক্যারেটের অলংকার, সেই দর)।</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <MoneyInput label="স্বর্ণের পরিমাণ (ভরি)" suffix="ভরি" value={v.goldBhori} onChange={set('goldBhori')} hint="যেমন ২ ভরি ৮ আনা = ২.৫" />
            <MoneyInput label="স্বর্ণের দাম (প্রতি ভরি)" value={v.goldPrice} onChange={set('goldPrice')} />
            <MoneyInput label="রুপার পরিমাণ (ভরি)" suffix="ভরি" value={v.silverBhori} onChange={set('silverBhori')} />
            <MoneyInput label="রুপার দাম (প্রতি ভরি)" value={v.silverPrice} onChange={set('silverPrice')} hint="নিসাব হিসাবের জন্য রুপা না থাকলেও দর লিখুন" />
          </div>
        </section>

        {FIELD_GROUPS.map((group) => (
          <section key={group.key} className="rounded-3xl border border-line/10 bg-surface p-5">
            <h2 className="text-lg font-bold text-ink">{group.title}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {ZAKAT_FIELDS.filter((f) => f.group === group.key).map((f) => (
                <MoneyInput key={f.key} label={f.label} value={v[f.key] || ''} onChange={set(f.key)} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="card-green space-y-4 p-6">
          <h2 className="text-xl font-bold text-white">আপনার যাকাত</h2>
          <div>
            <p className="text-sm text-white/80">নিসাবের ভিত্তি</p>
            <div className="mt-1 grid grid-cols-3 gap-1 rounded-xl bg-white/10 p-1 text-sm">
              {[
                ['auto', 'স্বয়ংক্রিয়'],
                ['silver', 'রুপা'],
                ['gold', 'স্বর্ণ'],
              ].map(([key, label]) => (
                <button key={key} type="button" onClick={() => set('nisabBasis')(key)} className={cn('rounded-lg py-1.5', v.nisabBasis === key ? 'bg-white font-semibold text-brand-800' : 'text-white')}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <dl className="space-y-2">
            <div className="flex justify-between"><dt>মোট সম্পদ</dt><dd className="font-semibold">{taka(assets)}</dd></div>
            <div className="flex justify-between"><dt>দায়-দেনা</dt><dd className="font-semibold">− {taka(liabilities)}</dd></div>
            <div className="flex justify-between border-t border-white/20 pt-2"><dt>যাকাতযোগ্য সম্পদ</dt><dd className="font-bold">{taka(net)}</dd></div>
            <div className="flex justify-between text-sm text-white/85">
              <dt>নিসাব ({basis === 'gold' ? `${toBn(NISAB_GOLD_BHORI)} ভরি স্বর্ণ` : `${toBn(NISAB_SILVER_BHORI)} ভরি রুপা`})</dt>
              <dd>{nisabKnown ? taka(nisab) : '—'}</dd>
            </div>
          </dl>
          <div className="rounded-2xl bg-white p-4 text-center text-brand-800">
            <p className="text-sm">প্রদেয় যাকাত (২.৫%)</p>
            <p className="text-3xl font-bold">{taka(zakat)}</p>
          </div>
          <p className="text-sm text-white/90">
            {!nisabKnown
              ? `নিসাব হিসাব করতে ${basis === 'gold' ? 'স্বর্ণের' : 'রুপার'} প্রতি ভরির দাম লিখুন।`
              : due
                ? 'আপনার সম্পদ নিসাব পরিমাণ ছাড়িয়েছে। এক হিজরি বছর পূর্ণ হলে উপরের পরিমাণ যাকাত আদায় করুন।'
                : 'আপনার যাকাতযোগ্য সম্পদ নিসাবের চেয়ে কম, তাই যাকাত ফরজ নয়।'}
          </p>
          <button type="button" onClick={() => setValues(EMPTY)} className="w-full rounded-xl border border-white/40 py-2 text-white hover:bg-white/10">
            সব মুছে ফেলুন
          </button>
        </div>
        <p className="mt-3 text-xs text-subtle">তথ্য শুধু আপনার ব্রাউজারে থাকে। হিসাবটি সাধারণ নির্দেশনা; জটিল ক্ষেত্রে আলেমের পরামর্শ নিন।</p>
      </aside>
    </div>
  );
}
