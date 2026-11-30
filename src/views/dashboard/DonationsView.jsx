'use client';
import { useState } from 'react';
import { FaCreditCard, FaPlus, FaReceipt, FaTrash, FaChartBar } from 'react-icons/fa';
import useApi from '@/hooks/useApi';
import { apiSecure, apiError } from '@/lib/api-client';
import { formatDate } from '@/lib/utils';
import { findFund } from '@/data/donation-funds';
import PageTitle from '@/components/dashboard/PageTitle';
import DataTable from '@/components/dashboard/DataTable';
import Pagination from '@/components/dashboard/Pagination';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import { Input } from '@/components/forms/FormField';

const STATUS_COLORS = { paid: 'green', pending: 'amber', failed: 'red', cancelled: 'gray' };

function Section({ icon: Icon, title, description, children }) {
  return (
    <Card className="p-0">
      <div className="flex items-start gap-3 border-b border-line/10 px-5 py-4">
        <span className="rounded-lg bg-primary-50 p-2.5 text-primary-600 dark:bg-primary-500/15 dark:text-primary-300"><Icon /></span>
        <div>
          <h2 className="text-base">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-subtle">{description}</p>}
        </div>
      </div>
      <div className="space-y-4 px-5 py-5">{children}</div>
    </Card>
  );
}

function SettingsForm({ initial, onSaved }) {
  const [ssl, setSsl] = useState({ ...initial.sslcommerz, storePassword: '', presetsText: initial.sslcommerz.presets.join(', ') });
  const [gateway, setGateway] = useState(initial.gateway || 'paystation');
  const [ps, setPs] = useState({ sandbox: true, merchantId: '', payWithCharge: false, ...initial.paystation, password: '' });
  const [transparency, setTransparency] = useState(initial.transparency);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const setExpense = (i, key, value) => setTransparency((t) => ({ ...t, expenses: t.expenses.map((e, j) => (j === i ? { ...e, [key]: value } : e)) }));

  // removePassword: 'sslcommerz' | 'paystation' | false
  async function save(removePassword = false) {
    setSaving(true);
    setStatus({ type: '', message: '' });
    try {
      const body = {
        gateway,
        sslcommerz: {
          enabled: ssl.enabled,
          sandbox: ssl.sandbox,
          storeId: ssl.storeId,
          storePassword: ssl.storePassword,
          removePassword: removePassword === 'sslcommerz',
          minAmount: ssl.minAmount,
          presets: ssl.presetsText.split(/[,\s]+/).map(Number).filter(Boolean),
        },
        paystation: {
          sandbox: ps.sandbox,
          merchantId: ps.merchantId,
          password: ps.password,
          payWithCharge: ps.payWithCharge,
          removePassword: removePassword === 'paystation',
        },
        transparency,
      };
      const res = await apiSecure.put('/donation-settings', body);
      onSaved(res.data.data);
      setSsl((s) => ({ ...s, storePassword: '' }));
      setPs((p) => ({ ...p, password: '' }));
      setStatus({ type: 'success', message: 'Saved. The website shows the new details right away.' });
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not save.') });
    } finally {
      setSaving(false);
    }
  }

  const spent = transparency.expenses.reduce((t, e) => t + (Number(e.amount) || 0), 0);

  return (
    <div className="space-y-6">
      <Section icon={FaCreditCard} title="Online payment" description="Card, bKash, Nagad, Rocket and internet banking through SSLCommerz or PayStation. Pick the gateway that takes donations and enter its merchant credentials.">
        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 text-sm font-medium text-body">
            <input type="checkbox" checked={ssl.enabled} onChange={(e) => setSsl({ ...ssl, enabled: e.target.checked })} className="h-4 w-4 accent-primary-600" />
            Enable online donations
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-body">
            Gateway
            <select value={gateway} onChange={(e) => setGateway(e.target.value)} className="rounded-lg border border-line/20 bg-surface px-3 py-1.5 text-sm text-ink focus:border-primary-500 focus:outline-none">
              <option value="paystation">PayStation</option>
              <option value="sslcommerz">SSLCommerz</option>
            </select>
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="Amount buttons (taka, comma separated)" name="presets" value={ssl.presetsText} onChange={(e) => setSsl({ ...ssl, presetsText: e.target.value })} />
          <Input label="Minimum amount (taka)" name="minAmount" type="number" min={10} value={ssl.minAmount} onChange={(e) => setSsl({ ...ssl, minAmount: e.target.value })} />
        </div>

        {gateway === 'sslcommerz' ? (
          <div className="space-y-3 rounded-xl border border-line/10 p-4">
            <p className="text-sm font-semibold text-ink">SSLCommerz</p>
            <label className="flex items-center gap-2 text-sm font-medium text-body">
              <input type="checkbox" checked={ssl.sandbox} onChange={(e) => setSsl({ ...ssl, sandbox: e.target.checked })} className="h-4 w-4 accent-primary-600" />
              Sandbox (test mode — no real money)
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Store ID" name="storeId" value={ssl.storeId} onChange={(e) => setSsl({ ...ssl, storeId: e.target.value })} autoComplete="off" />
              <Input
                label="Store Password"
                name="storePassword"
                type="password"
                autoComplete="new-password"
                value={ssl.storePassword}
                onChange={(e) => setSsl({ ...ssl, storePassword: e.target.value })}
                placeholder={ssl.hasPassword ? `Saved (${ssl.passwordPreview}) — type to replace` : 'Store password'}
              />
            </div>
            <p className="text-xs text-subtle">
              Get the Store ID and Store Password from your SSLCommerz merchant panel. SSLCommerz sends payment results to /api/donations/sslcommerz/… on this site. A payment is only counted after SSLCommerz’s validation API confirms it.
            </p>
            {ssl.hasPassword && (
              <Button variant="ghost" onClick={() => window.confirm('Remove the saved SSLCommerz password?') && save('sslcommerz')}>
                <FaTrash aria-hidden /> Remove saved password
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3 rounded-xl border border-line/10 p-4">
            <p className="text-sm font-semibold text-ink">PayStation</p>
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 text-sm font-medium text-body">
                <input type="checkbox" checked={ps.sandbox} onChange={(e) => setPs({ ...ps, sandbox: e.target.checked })} className="h-4 w-4 accent-primary-600" />
                Sandbox (test mode — no real money)
              </label>
              <label className="flex items-center gap-2 text-sm font-medium text-body">
                <input type="checkbox" checked={ps.payWithCharge} onChange={(e) => setPs({ ...ps, payWithCharge: e.target.checked })} className="h-4 w-4 accent-primary-600" />
                Donor pays the gateway charge
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Merchant ID" name="psMerchantId" value={ps.merchantId} onChange={(e) => setPs({ ...ps, merchantId: e.target.value })} autoComplete="off" />
              <Input
                label="Password"
                name="psPassword"
                type="password"
                autoComplete="new-password"
                value={ps.password}
                onChange={(e) => setPs({ ...ps, password: e.target.value })}
                placeholder={ps.hasPassword ? `Saved (${ps.passwordPreview}) — type to replace` : 'PayStation password'}
              />
            </div>
            <p className="text-xs text-subtle">
              Merchant ID and password come from PayStation (sandbox and live credentials are different). Donors return to /api/donations/paystation/callback on this site. A payment is only counted after PayStation’s transaction-status API confirms it.
            </p>
            {ps.hasPassword && (
              <Button variant="ghost" onClick={() => window.confirm('Remove the saved PayStation password?') && save('paystation')}>
                <FaTrash aria-hidden /> Remove saved password
              </Button>
            )}
          </div>
        )}
        <p className="text-xs text-subtle">Passwords are encrypted in the database. Set NEXT_PUBLIC_SITE_URL to your live domain so the gateway can send donors back to this site.</p>
      </Section>

      <Section icon={FaChartBar} title="Transparency figures" description="Shown on /transparency and the home page. Online donations are added to “collected” automatically.">
        <Input
          label="Collected outside the website (earlier or offline, in taka)"
          name="offlineCollected"
          type="number"
          min={0}
          value={transparency.offlineCollected}
          onChange={(e) => setTransparency({ ...transparency, offlineCollected: e.target.value })}
        />
        <p className="text-sm text-muted">
          Online (paid): ৳{(initial.online.total || 0).toLocaleString('en-IN')} from {initial.online.count || 0} donations · Total spent below: ৳{spent.toLocaleString('en-IN')}
        </p>
        <div className="space-y-2">
          <p className="text-sm font-medium text-body">Expenses</p>
          {transparency.expenses.map((e, i) => (
            <div key={i} className="flex gap-2">
              <input value={e.label} onChange={(ev) => setExpense(i, 'label', ev.target.value)} placeholder="What the money was spent on" className="min-w-0 flex-1 rounded-lg border border-line/20 bg-surface px-3 py-2 text-sm text-ink" />
              <input type="number" min={0} value={e.amount} onChange={(ev) => setExpense(i, 'amount', ev.target.value)} className="w-32 rounded-lg border border-line/20 bg-surface px-3 py-2 text-sm text-ink" aria-label="Amount" />
              <button type="button" onClick={() => setTransparency((t) => ({ ...t, expenses: t.expenses.filter((_, j) => j !== i) }))} aria-label="Remove" className="rounded-lg px-3 text-muted hover:bg-red-500/10 hover:text-red-600">
                <FaTrash />
              </button>
            </div>
          ))}
          <Button variant="secondary" size="sm" onClick={() => setTransparency((t) => ({ ...t, expenses: [...t.expenses, { label: '', amount: 0 }] }))}>
            <FaPlus aria-hidden /> Add expense
          </Button>
        </div>
      </Section>

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-end gap-3 rounded-xl border border-line/10 bg-surface/95 p-3 shadow-lg backdrop-blur">
        <Alert type={status.type || 'info'} className="mr-auto py-1.5">{status.message}</Alert>
        <Button onClick={() => save()} disabled={saving}>{saving ? 'Saving…' : 'Save donation settings'}</Button>
      </div>
    </div>
  );
}

function OnlineDonations() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const { data, loading } = useApi(`/donations?${new URLSearchParams({ page: String(page), status })}`, { select: (res) => res.data });
  const columns = [
    { key: 'name', header: 'Donor', render: (row) => <div><p className="text-ink">{row.name}</p><p className="text-xs text-subtle">{row.phone} {row.email && `· ${row.email}`}</p></div> },
    { key: 'amount', header: 'Amount', render: (row) => <b className="text-ink">৳{row.amount.toLocaleString('en-IN')}</b> },
    { key: 'fund', header: 'Fund', render: (row) => findFund(row.fund)?.label || '—', hideOnMobile: true },
    { key: 'status', header: 'Status', render: (row) => <Badge color={STATUS_COLORS[row.status]}>{row.status}{row.sandbox ? ' (test)' : ''}</Badge> },
    { key: 'cardType', header: 'Paid with', render: (row) => row.cardType || '—', hideOnMobile: true },
    { key: 'tranId', header: 'Transaction', render: (row) => <span className="font-mono text-xs">{row.tranId}</span>, hideOnMobile: true },
    { key: 'createdAt', header: 'Date', render: (row) => formatDate(row.createdAt, true) },
  ];
  return (
    <Card className="p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/10 p-4">
        <h2 className="flex items-center gap-2 text-base"><FaReceipt className="text-primary-600" aria-hidden /> Online donations</h2>
        <div className="flex gap-1">
          {['', 'paid', 'pending', 'failed', 'cancelled'].map((s) => (
            <button
              key={s || 'all'}
              type="button"
              onClick={() => {
                setStatus(s);
                setPage(1);
              }}
              className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize ${status === s ? 'bg-primary-600 text-white' : 'text-muted hover:bg-line/5'}`}
            >
              {s || 'all'}
            </button>
          ))}
        </div>
      </div>
      <DataTable columns={columns} rows={data?.items || []} loading={loading} emptyTitle="No online donations yet" />
      <Pagination page={page} pageCount={data?.pageCount || 1} onChange={setPage} />
    </Card>
  );
}

export default function DonationsView() {
  const { data, setData, loading, error } = useApi('/donation-settings?admin=1', { select: (res) => res.data });
  return (
    <>
      <PageTitle title="Donations" description="Online payment (PayStation / SSLCommerz), transparency figures and online donations." />
      <div className="space-y-6">
        {loading ? <Card>Loading…</Card> : error ? <Alert type="error">{error}</Alert> : <SettingsForm initial={data} onSaved={setData} />}
        <OnlineDonations />
      </div>
    </>
  );
}
