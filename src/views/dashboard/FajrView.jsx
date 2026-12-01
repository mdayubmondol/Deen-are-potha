'use client';
import { useState } from 'react';
import { FaUsers, FaFlagCheckered, FaInbox, FaCertificate, FaMosque, FaTrash, FaExternalLinkAlt, FaBan, FaCopy } from 'react-icons/fa';
import useApi from '@/hooks/useApi';
import { apiSecure, apiError } from '@/lib/api-client';
import { formatDate } from '@/lib/utils';
import PageTitle from '@/components/dashboard/PageTitle';
import StatCard, { StatGrid } from '@/components/dashboard/StatCard';
import DataTable from '@/components/dashboard/DataTable';
import FilterBar from '@/components/dashboard/FilterBar';
import Pagination from '@/components/dashboard/Pagination';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Modal from '@/components/deen/Modal';
import { Input } from '@/components/forms/FormField';

const TOTAL = 40;
const CERT = {
  none: { label: 'Not requested', color: 'gray' },
  requested: { label: 'Requested', color: 'amber' },
  issued: { label: 'Issued', color: 'green' },
  revoked: { label: 'Revoked', color: 'red' },
};

const DAY = 86400000;
const ymdToUtc = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const utcToYmd = (ms) => new Date(ms).toISOString().slice(0, 10);
const certUrl = (number) => `${window.location.origin}/fajr/certificate/${number}`;

function Progress({ done }) {
  const pct = Math.min(100, Math.round((done / TOTAL) * 100));
  return (
    <div className="w-32">
      <div className="flex justify-between text-xs">
        <span className="font-semibold text-ink">{done}/{TOTAL}</span>
        <span className="text-subtle">{pct}%</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line/10">
        <div className={`h-full rounded-full ${done >= TOTAL ? 'bg-amber-500' : 'bg-primary-600'}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// Read-only copy of the participant's 40-day grid
function DaysGrid({ start, days }) {
  const from = ymdToUtc(start);
  // Admin's local date (cells after it are still in the future)
  const [today] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  return (
    <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-10">
      {Array.from({ length: TOTAL }, (_, i) => {
        const key = utcToYmd(from + i * DAY);
        const v = days?.[key] || 0;
        const future = key > today;
        return (
          <div
            key={key}
            title={`Day ${i + 1} · ${key}${v === 2 ? ' · prayed, first takbir' : v ? ' · prayed' : ''}`}
            className={`flex h-11 flex-col items-center justify-center rounded-lg border text-[0.65rem] leading-tight ${
              v ? 'border-primary-600 bg-primary-600 text-white' : future ? 'border-line/10 bg-line/5 text-faint' : 'border-line/20 text-muted'
            }`}
          >
            <span className="font-semibold">{i + 1}</span>
            <span>{v === 2 ? '✓★' : v ? '✓' : future ? '·' : '✗'}</span>
          </div>
        );
      })}
    </div>
  );
}

function Detail({ item, onClose, onChanged, onDelete }) {
  const c = item.certificate || {};
  const [form, setForm] = useState({ name: c.name || item.name, mosque: c.mosque || item.mosque, note: c.note || '', notify: true });
  const contactIsEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item.contact || '');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [copied, setCopied] = useState(false);

  async function act(action) {
    if (action === 'issue' && item.daysDone < TOTAL && !window.confirm(`Only ${item.daysDone} of ${TOTAL} days are marked. Issue the certificate anyway?`)) return;
    if (action === 'revoke' && !window.confirm('Revoke this certificate? Its page will show it as revoked.')) return;
    setBusy(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await apiSecure.put(`/fajr/${item._id}`, { action, ...form, notify: contactIsEmail && form.notify });
      onChanged(res.data.data);
      setStatus({ type: 'success', message: res.data.message });
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not save.') });
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(certUrl(c.number));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.prompt('Copy this link:', certUrl(c.number));
    }
  }

  const info = [
    ['Age / class', item.age || '—'],
    ['Mosque', item.mosque],
    ['Guardian contact', item.contact || '—'],
    ['Start date', item.start],
    ['Days prayed', `${item.daysDone}/${TOTAL} (first takbir ${item.takbir})`],
    ['Last active', formatDate(item.lastActiveAt, true)],
    ['Joined', formatDate(item.createdAt, true)],
  ];
  if (c.imam) info.push(['Imam', `${c.imam}${c.imamPhone ? ` · ${c.imamPhone}` : ''}`]);
  if (c.requestedAt) info.push(['Certificate requested', formatDate(c.requestedAt, true)]);

  return (
    <Modal title={item.name} onClose={onClose} className="max-w-3xl">
      <div className="flex flex-wrap items-center gap-2 pr-8">
        <h2 className="text-xl font-bold text-ink">{item.name}</h2>
        <Badge color={CERT[c.status || 'none'].color}>{CERT[c.status || 'none'].label}</Badge>
      </div>
      <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        {info.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-subtle">{k}</dt>
            <dd className="text-body">{v}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-6 text-sm font-semibold text-ink">40-day tracker</h3>
      <div className="mt-2">
        <DaysGrid start={item.start} days={item.days} />
      </div>

      <div className="mt-6 rounded-2xl border border-line/10 bg-surface p-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-ink"><FaCertificate aria-hidden /> Certificate</h3>
        <p className="mt-1 text-xs text-subtle">Check with the mosque before issuing. The name and mosque below are printed on the certificate.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Input label="Name on certificate" name="certName" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={60} />
          <Input label="Mosque on certificate" name="certMosque" value={form.mosque} onChange={(e) => setForm({ ...form, mosque: e.target.value })} maxLength={100} />
          <div className="sm:col-span-2">
            <Input label="Internal note (not shown publicly)" name="certNote" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} maxLength={300} />
          </div>
        </div>
        {contactIsEmail && (
          <label className="mt-3 flex items-center gap-2 text-sm text-body">
            <input type="checkbox" checked={form.notify} onChange={(e) => setForm({ ...form, notify: e.target.checked })} className="h-4 w-4 accent-primary-600" />
            Email the certificate link to {item.contact} when issuing
          </label>
        )}
        {c.status === 'issued' && (
          <div className="mt-3 rounded-xl bg-green-50 p-3 text-sm text-green-800 dark:bg-green-500/10 dark:text-green-300">
            <p>
              <b>{c.number}</b> · issued {formatDate(c.issuedAt)} {c.issuedBy && `by ${c.issuedBy}`}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" href={`/fajr/certificate/${c.number}`} target="_blank" rel="noopener noreferrer">
                <FaExternalLinkAlt aria-hidden /> Open / print
              </Button>
              <Button size="sm" variant="secondary" onClick={copy}>
                <FaCopy aria-hidden /> {copied ? 'Copied' : 'Copy link'}
              </Button>
            </div>
          </div>
        )}
        <Alert type={status.type || 'info'} className="mt-3">{status.message}</Alert>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={() => act('issue')} disabled={busy}>
            <FaCertificate aria-hidden /> {c.status === 'issued' ? 'Update certificate' : c.status === 'revoked' ? 'Re-issue certificate' : 'Issue certificate'}
          </Button>
          {c.status === 'issued' && (
            <Button variant="secondary" onClick={() => act('revoke')} disabled={busy}>
              <FaBan aria-hidden /> Revoke
            </Button>
          )}
        </div>
      </div>

      <div className="mt-5 flex justify-between gap-2">
        <Button variant="ghost" onClick={() => onDelete(item)} className="text-red-600">
          <FaTrash aria-hidden /> Delete participant
        </Button>
        <Button variant="secondary" onClick={onClose}>Close</Button>
      </div>
    </Modal>
  );
}

// Dashboard → Fajr Challenge: online tracker data from /fajr and certificate issuing
export default function FajrView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [cert, setCert] = useState('');
  const [progress, setProgress] = useState('');
  const [open, setOpen] = useState(null);
  const [status, setStatus] = useState({ type: '', message: '' });
  const query = new URLSearchParams({ page: String(page), search, cert, progress }).toString();
  const { data, loading, error, reload } = useApi(`/fajr?${query}`, { select: (res) => res.data });

  const filter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  async function remove(item) {
    if (!window.confirm(`Delete “${item.name}” and all their tracker data? This cannot be undone.`)) return;
    try {
      await apiSecure.delete(`/fajr/${item._id}`);
      setOpen(null);
      setStatus({ type: 'success', message: 'Deleted.' });
      reload();
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not delete.') });
    }
  }

  const columns = [
    {
      key: 'name',
      header: 'Participant',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.name}</p>
          <p className="text-xs text-subtle">{[row.age, row.contact].filter(Boolean).join(' · ') || '—'}</p>
        </div>
      ),
    },
    { key: 'mosque', header: 'Mosque', render: (row) => <span className="line-clamp-2 max-w-xs">{row.mosque}</span> },
    { key: 'daysDone', header: 'Progress', render: (row) => <Progress done={row.daysDone} /> },
    { key: 'start', header: 'Started', render: (row) => row.start, hideOnMobile: true },
    {
      key: 'certificate',
      header: 'Certificate',
      render: (row) => {
        const s = row.certificate?.status || 'none';
        return (
          <div>
            <Badge color={CERT[s].color}>{CERT[s].label}</Badge>
            {s === 'issued' && <p className="mt-0.5 text-xs text-subtle">{row.certificate.number}</p>}
          </div>
        );
      },
    },
    { key: 'lastActiveAt', header: 'Last active', render: (row) => formatDate(row.lastActiveAt, true), hideOnMobile: true },
  ];

  const stats = data?.stats;
  return (
    <>
      <PageTitle title="Fajr Challenge" description="“ফজরের বীর” — trackers saved from /fajr. Open a participant to see their 40 days and issue a certificate." />
      <StatGrid cols={4}>
        <StatCard label="Participants" value={stats?.all} icon={FaUsers} loading={loading && !stats} hint={stats ? `${stats.mosques} mosques` : undefined} />
        <StatCard label="Completed 40 days" value={stats?.completed} icon={FaFlagCheckered} tone="green" loading={loading && !stats} />
        <StatCard label="Waiting for certificate" value={stats?.requested} icon={FaInbox} tone="amber" loading={loading && !stats} />
        <StatCard label="Certificates issued" value={stats?.issued} icon={FaMosque} tone="green" loading={loading && !stats} />
      </StatGrid>
      <Alert type={status.type || 'info'} className="mb-4">{status.message}</Alert>
      <Card className="p-0">
        <FilterBar
          search={search}
          onSearch={filter(setSearch)}
          placeholder="Search name, mosque, contact, imam or certificate no…"
          filters={[
            {
              key: 'certificate',
              value: cert,
              onChange: filter(setCert),
              options: [{ value: '', label: 'All certificates' }, ...Object.entries(CERT).map(([value, c]) => ({ value, label: c.label }))],
            },
            {
              key: 'progress',
              value: progress,
              onChange: filter(setProgress),
              options: [
                { value: '', label: 'All progress' },
                { value: 'complete', label: 'Completed 40 days' },
                { value: 'progress', label: 'In progress' },
                { value: 'active', label: 'Active in last 3 days' },
              ],
            },
          ]}
        />
        {error && <p className="px-4 py-3 text-sm text-red-600">{error}</p>}
        <DataTable columns={columns} rows={data?.items || []} loading={loading} onRowClick={setOpen} emptyTitle="No participants yet" emptyDescription="Trackers started on /fajr appear here." />
        <Pagination page={page} pageCount={data?.pageCount || 1} onChange={setPage} />
      </Card>
      {open && (
        <Detail
          key={open._id}
          item={open}
          onClose={() => setOpen(null)}
          onDelete={remove}
          onChanged={(updated) => {
            setOpen(updated);
            reload();
          }}
        />
      )}
    </>
  );
}
