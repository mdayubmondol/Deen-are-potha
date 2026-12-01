'use client';
import { useState } from 'react';
import { FaPaperPlane, FaCheckCircle, FaExclamationTriangle, FaCalendarDay, FaPlug, FaTrash } from 'react-icons/fa';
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
import { Input, Textarea } from '@/components/forms/FormField';

const TYPES = {
  welcome: 'Welcome (sign-up)',
  manual: 'Sent from dashboard',
  'fajr-welcome': 'Fajr tracker started',
  'fajr-request': 'Fajr certificate requested',
  'fajr-certificate': 'Fajr certificate issued',
  test: 'Test',
};

function Compose({ onSent }) {
  const [form, setForm] = useState({ to: '', subject: '', message: '' });
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [smtp, setSmtp] = useState(null);

  async function send(e) {
    e.preventDefault();
    setBusy(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await apiSecure.post('/emails', form);
      const failed = res.data.data.failed;
      setStatus({ type: failed ? 'error' : 'success', message: res.data.message });
      if (!failed) setForm({ to: '', subject: '', message: '' });
      onSent();
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not send.') });
    } finally {
      setBusy(false);
    }
  }

  async function check() {
    setSmtp({ checking: true });
    try {
      const res = await apiSecure.get('/emails/test');
      setSmtp(res.data.data);
    } catch (err) {
      setSmtp({ ok: false, error: apiError(err, 'Check failed.') });
    }
  }

  return (
    <Card className="mb-6">
      <form onSubmit={send} className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base"><FaPaperPlane aria-hidden /> Send an email</h2>
          <div className="flex items-center gap-2 text-sm">
            {smtp && !smtp.checking && (
              <span className={smtp.ok ? 'text-green-600' : 'text-red-600'}>
                {smtp.ok ? `Connected (${smtp.host}:${smtp.port} as ${smtp.user})` : smtp.error}
              </span>
            )}
            <Button size="sm" variant="secondary" onClick={check} disabled={smtp?.checking}>
              <FaPlug aria-hidden /> {smtp?.checking ? 'Checking…' : 'Test connection'}
            </Button>
          </div>
        </div>
        <Input label="To (separate several addresses with commas, up to 50)" name="to" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} placeholder="name@example.com, other@example.com" required />
        <Input label="Subject" name="subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} maxLength={300} required />
        <Textarea
          label="Message (plain text; a blank line starts a new paragraph — it is sent inside the site's email design)"
          name="message"
          rows={7}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          maxLength={20000}
          required
        />
        <Alert type={status.type || 'info'}>{status.message}</Alert>
        <div className="flex justify-end">
          <Button type="submit" disabled={busy}>
            <FaPaperPlane aria-hidden /> {busy ? 'Sending…' : 'Send'}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function Detail({ id, onClose, onDelete }) {
  const { data, loading, error } = useApi(`/emails/${id}`, { select: (res) => res.data });
  return (
    <Modal title="Email" onClose={onClose} className="max-w-3xl">
      {loading && <p className="text-sm text-subtle">Loading…</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {data && (
        <>
          <div className="pr-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge color={data.status === 'sent' ? 'green' : 'red'}>{data.status === 'sent' ? 'Sent' : 'Failed'}</Badge>
              <span className="text-xs text-subtle">{TYPES[data.type] || data.type}</span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-ink">{data.subject}</h2>
            <p className="text-xs text-subtle">
              To {data.to} · {formatDate(data.createdAt, true)}
              {data.sentBy && ` · by ${data.sentBy}`}
            </p>
          </div>
          {data.error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{data.error}</p>}
          {/* Sandboxed: the logged body is shown, never run */}
          <iframe title="Email body" sandbox="" srcDoc={data.html} className="mt-4 h-[55vh] w-full rounded-xl border border-line/10 bg-white" />
          <div className="mt-4 flex justify-between gap-2">
            <Button variant="ghost" className="text-red-600" onClick={() => onDelete(data)}>
              <FaTrash aria-hidden /> Delete log
            </Button>
            <Button variant="secondary" onClick={onClose}>Close</Button>
          </div>
        </>
      )}
    </Modal>
  );
}

// Dashboard → Emails: send emails over SMTP and see every email the site sent (sign-up, certificates, manual)
export default function EmailsView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [open, setOpen] = useState(null);
  const [notice, setNotice] = useState({ type: '', message: '' });
  const query = new URLSearchParams({ page: String(page), search, status, type }).toString();
  const { data, loading, error, reload } = useApi(`/emails?${query}`, { select: (res) => res.data });

  const filter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  async function remove(item) {
    if (!window.confirm('Delete this log entry?')) return;
    try {
      await apiSecure.delete(`/emails/${item._id}`);
      setOpen(null);
      setNotice({ type: 'success', message: 'Deleted.' });
      reload();
    } catch (err) {
      setNotice({ type: 'error', message: apiError(err, 'Could not delete.') });
    }
  }

  const columns = [
    {
      key: 'subject',
      header: 'Email',
      render: (row) => (
        <div className="min-w-0 max-w-md">
          <p className="line-clamp-1 font-medium text-ink">{row.subject}</p>
          <p className="line-clamp-1 text-xs text-subtle">{row.to}</p>
        </div>
      ),
    },
    { key: 'type', header: 'Type', render: (row) => <span className="text-xs">{TYPES[row.type] || row.type}</span> },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <div>
          <Badge color={row.status === 'sent' ? 'green' : 'red'}>{row.status === 'sent' ? 'Sent' : 'Failed'}</Badge>
          {row.error && <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-red-600">{row.error}</p>}
        </div>
      ),
    },
    { key: 'sentBy', header: 'By', render: (row) => row.sentBy || 'System', hideOnMobile: true },
    { key: 'createdAt', header: 'Time', render: (row) => formatDate(row.createdAt, true) },
  ];

  const stats = data?.stats;
  return (
    <>
      <PageTitle title="Emails" description={`Emails sent from ${stats?.from || 'the site address'}: welcome emails on sign-up, Fajr certificates and messages sent from here. Logs are kept for 1 year.`} />
      {stats && !stats.configured && (
        <Alert type="error" className="mb-4">Email is not set up: add SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS to the server’s .env and restart.</Alert>
      )}
      <StatGrid cols={3}>
        <StatCard label="Sent" value={stats?.sent} icon={FaCheckCircle} tone="green" loading={loading && !stats} />
        <StatCard label="Failed" value={stats?.failed} icon={FaExclamationTriangle} tone="red" loading={loading && !stats} />
        <StatCard label="Today" value={stats?.today} icon={FaCalendarDay} tone="amber" loading={loading && !stats} />
      </StatGrid>
      <Compose onSent={reload} />
      <Alert type={notice.type || 'info'} className="mb-4">{notice.message}</Alert>
      <Card className="p-0">
        <FilterBar
          search={search}
          onSearch={filter(setSearch)}
          placeholder="Search recipient, subject or sender…"
          filters={[
            { key: 'status', value: status, onChange: filter(setStatus), options: [{ value: '', label: 'All statuses' }, { value: 'sent', label: 'Sent' }, { value: 'failed', label: 'Failed' }] },
            { key: 'type', value: type, onChange: filter(setType), options: [{ value: '', label: 'All types' }, ...Object.entries(TYPES).map(([value, label]) => ({ value, label }))] },
          ]}
        />
        {error && <p className="px-4 py-3 text-sm text-red-600">{error}</p>}
        <DataTable columns={columns} rows={data?.items || []} loading={loading} onRowClick={(row) => setOpen(row._id)} emptyTitle="No emails yet" />
        <Pagination page={page} pageCount={data?.pageCount || 1} onChange={setPage} />
      </Card>
      {open && <Detail id={open} onClose={() => setOpen(null)} onDelete={remove} />}
    </>
  );
}
