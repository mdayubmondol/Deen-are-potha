'use client';
import { useState } from 'react';
import { FaComments, FaRegCalendarCheck, FaTrash, FaUsers } from 'react-icons/fa';
import useApi from '@/hooks/useApi';
import { apiSecure, apiError } from '@/lib/api-client';
import { formatDate } from '@/lib/utils';
import PageTitle from '@/components/dashboard/PageTitle';
import StatCard from '@/components/dashboard/StatCard';
import DataTable from '@/components/dashboard/DataTable';
import Pagination from '@/components/dashboard/Pagination';
import Card from '@/components/ui/Card';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Modal from '@/components/deen/Modal';

function Detail({ item, onClose, onDelete }) {
  return (
    <Modal title="Question" onClose={onClose} className="max-w-2xl">
      <p className="pr-8 text-xs text-subtle">
        {item.name || 'Unknown'} · {item.email} · {formatDate(item.createdAt, true)} · {item.provider}/{item.model}
      </p>
      <h2 className="mt-3 text-lg font-bold text-ink">{item.question}</h2>
      <div className="mt-4 max-h-[55vh] overflow-y-auto whitespace-pre-line rounded-xl bg-surface p-4 text-sm leading-relaxed text-body ring-1 ring-line/10">
        {item.answer}
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="danger" onClick={() => onDelete(item)}>
          <FaTrash aria-hidden /> Delete
        </Button>
        <Button variant="secondary" onClick={onClose}>Close</Button>
      </div>
    </Modal>
  );
}

// Dashboard → Deen AI Q&A: everything users asked and what the AI answered
export default function AiQuestionsView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(null);
  const [status, setStatus] = useState({ type: '', message: '' });
  const query = new URLSearchParams({ page: String(page), search }).toString();
  const { data, loading, error, reload } = useApi(`/ai-questions?${query}`, { select: (res) => res.data });

  async function remove(item) {
    if (!window.confirm('Delete this question and answer?')) return;
    try {
      await apiSecure.delete(`/ai-questions/${item._id}`);
      setOpen(null);
      setStatus({ type: 'success', message: 'Deleted.' });
      reload();
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not delete.') });
    }
  }

  const columns = [
    {
      key: 'question',
      header: 'Question',
      render: (row) => (
        <div className="min-w-0 max-w-xl">
          <p className="line-clamp-1 font-medium text-ink">{row.question}</p>
          <p className="line-clamp-1 text-xs text-subtle">{row.answer}</p>
        </div>
      ),
    },
    {
      key: 'name',
      header: 'User',
      render: (row) => (
        <div>
          <p className="text-ink">{row.name || '—'}</p>
          <p className="text-xs text-subtle">{row.email}</p>
        </div>
      ),
    },
    { key: 'provider', header: 'AI', render: (row) => <span className="text-xs">{row.provider}</span>, hideOnMobile: true },
    { key: 'createdAt', header: 'Asked', render: (row) => formatDate(row.createdAt, true) },
  ];

  const stats = data?.stats;
  return (
    <>
      <PageTitle title="Deen AI Q&A" description="Every question users asked Deen AI and the answer they got. Kept for 1 year." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="All questions" value={stats?.all} icon={FaComments} loading={loading && !stats} />
        <StatCard label="Today" value={stats?.today} icon={FaRegCalendarCheck} tone="amber" loading={loading && !stats} />
        <StatCard label="Users who asked" value={stats?.users} icon={FaUsers} tone="green" loading={loading && !stats} />
      </div>
      <Alert type={status.type || 'info'} className="mb-4">{status.message}</Alert>
      <Card className="p-0">
        <div className="border-b border-line/10 p-4">
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search question, answer, name or email…"
            className="w-full rounded-lg border border-line/20 bg-surface px-3 py-2 text-sm text-ink sm:w-80"
          />
        </div>
        {error && <p className="px-4 py-3 text-sm text-red-600">{error}</p>}
        <DataTable columns={columns} rows={data?.items || []} loading={loading} onRowClick={setOpen} emptyTitle="No questions yet" />
        <Pagination page={page} pageCount={data?.pageCount || 1} onChange={setPage} />
      </Card>
      {open && <Detail item={open} onClose={() => setOpen(null)} onDelete={remove} />}
    </>
  );
}
