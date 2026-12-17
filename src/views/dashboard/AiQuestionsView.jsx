'use client';
import { useEffect, useState } from 'react';
import { FaComments, FaRegCalendarCheck, FaTrash, FaUsers, FaBrain, FaCheck, FaBan, FaPen, FaUndo, FaFlask } from 'react-icons/fa';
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
import { Textarea } from '@/components/forms/FormField';

const REVIEW = {
  pending: { label: 'To review', color: 'amber' },
  approved: { label: 'Approved', color: 'green' },
  rejected: { label: 'Rejected', color: 'red' },
};
const reviewOf = (item) => (REVIEW[item.review] ? item.review : 'pending');

function SourceBadge({ item }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {item.source === 'brain' ? <Badge color="blue" className="normal-case">Own AI v{item.brainVersion}</Badge> : <Badge className="normal-case">{item.provider || 'AI'}</Badge>}
      {item.channel === 'app' && <Badge color="green" className="normal-case">App</Badge>}
      {item.sample && <Badge color="amber" className="normal-case">Test</Badge>}
    </span>
  );
}

// Adds or removes the ~2000 test questions (saved with sample: true)
function TestDataButton({ count, onDone, onStatus }) {
  const [busy, setBusy] = useState(false);
  async function run() {
    const adding = !count;
    const ok = adding
      ? window.confirm('Add 2000 test questions and answers? They are marked "Test" and can all be deleted with one click.')
      : window.confirm(`Delete all ${count} test questions? The own AI stops using them at once.`);
    if (!ok) return;
    setBusy(true);
    try {
      const res = adding ? await apiSecure.post('/ai-questions/samples') : await apiSecure.delete('/ai-questions/samples');
      const d = res.data.data;
      onStatus({ type: 'success', message: adding ? `Added ${d.added} test Q&A. Train the own AI to try it out.` : `Deleted ${d.removed} test Q&A.` });
      onDone();
    } catch (err) {
      onStatus({ type: 'error', message: apiError(err, 'Could not change the test data.') });
    } finally {
      setBusy(false);
    }
  }
  return (
    <Button variant={count ? 'ghost' : 'secondary'} className={count ? 'text-red-600' : ''} onClick={run} disabled={busy || count === undefined}>
      <FaFlask aria-hidden /> {busy ? (count ? 'Deleting…' : 'Adding…') : count ? `Delete test Q&A (${count})` : 'Add 2000 test Q&A'}
    </Button>
  );
}

function Detail({ item, onClose, onChanged, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [answer, setAnswer] = useState(item.answer);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const review = reviewOf(item);

  async function save(body) {
    setBusy(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await apiSecure.put(`/ai-questions/${item._id}`, body);
      onChanged(res.data.data);
      setEditing(false);
      setStatus({ type: 'success', message: res.data.message });
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not save.') });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title="Question" onClose={onClose} className="max-w-2xl">
      <div className="flex flex-wrap items-center gap-2 pr-10 text-xs text-subtle">
        <SourceBadge item={item} />
        <Badge color={REVIEW[review].color}>{REVIEW[review].label}</Badge>
        <span>
          {item.name || 'Unknown'}{item.email ? ` · ${item.email}` : ''}{item.appUserId ? ` · app user ${item.appUserId}` : ''} · {formatDate(item.createdAt, true)}
        </span>
      </div>
      <h2 className="mt-3 text-lg font-bold text-ink">{item.question}</h2>
      {item.source === 'brain' && (
        <p className="mt-1 text-xs text-subtle">
          Answered by own AI v{item.brainVersion} ({Math.round((item.score || 0) * 100)}% match) with the answer saved for: “{item.matchedId?.question || 'a deleted question'}”
        </p>
      )}

      {editing ? (
        <div className="mt-4">
          <Textarea label="Corrected answer" name="answer" rows={12} value={answer} onChange={(e) => setAnswer(e.target.value)} maxLength={20000} />
          <p className="mt-1 text-xs text-subtle">Saving also approves it, so the next training learns the corrected answer.</p>
        </div>
      ) : (
        <div className="mt-4 max-h-[50vh] overflow-y-auto whitespace-pre-line rounded-xl bg-surface p-4 text-sm leading-relaxed text-body ring-1 ring-line/10">{item.answer}</div>
      )}
      {item.originalAnswer !== undefined && !editing && (
        <details className="mt-2 text-xs text-subtle">
          <summary className="cursor-pointer">Corrected by {item.reviewedBy || 'an admin'} — show the original answer</summary>
          <p className="mt-2 whitespace-pre-line">{item.originalAnswer}</p>
        </details>
      )}
      <Alert type={status.type || 'info'} className="mt-3">{status.message}</Alert>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" className="text-red-600" onClick={() => onDelete(item)} disabled={busy}>
          <FaTrash aria-hidden /> Delete
        </Button>
        <div className="flex flex-wrap gap-2">
          {editing ? (
            <>
              <Button variant="secondary" onClick={() => setEditing(false)} disabled={busy}>Cancel</Button>
              <Button onClick={() => save({ answer, review: 'approved' })} disabled={busy || !answer.trim()}>Save &amp; approve</Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setEditing(true)} disabled={busy}>
                <FaPen aria-hidden /> Correct
              </Button>
              {review !== 'rejected' && (
                <Button variant="secondary" className="text-red-600" onClick={() => save({ review: 'rejected' })} disabled={busy}>
                  <FaBan aria-hidden /> Reject
                </Button>
              )}
              {review !== 'pending' && (
                <Button variant="secondary" onClick={() => save({ review: 'pending' })} disabled={busy}>
                  <FaUndo aria-hidden /> Undo review
                </Button>
              )}
              {review !== 'approved' && (
                <Button onClick={() => save({ review: 'approved' })} disabled={busy}>
                  <FaCheck aria-hidden /> Approve
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}

// Dashboard → Deen AI Q&A: everything users asked, who answered, and the review that trains the own AI
export default function AiQuestionsView({ initialReview = '', initialSource = '', initialChannel = '' }) {
  const [page, setPage] = useState(1);
  const [typed, setTyped] = useState('');
  const [search, setSearch] = useState('');
  const [source, setSource] = useState(initialSource);
  const [review, setReview] = useState(initialReview);
  const [channel, setChannel] = useState(initialChannel);
  const [open, setOpen] = useState(null);
  const [status, setStatus] = useState({ type: '', message: '' });
  const query = new URLSearchParams({ page: String(page), search, source, review, channel }).toString();
  const { data, loading, error, reload } = useApi(`/ai-questions?${query}`, { select: (res) => res.data });

  useEffect(() => {
    const id = setTimeout(() => {
      setSearch(typed);
      setPage(1);
    }, 300);
    return () => clearTimeout(id);
  }, [typed]);

  const change = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  async function remove(item) {
    if (!window.confirm('Delete this question and answer? The own AI also stops using this answer.')) return;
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
    { key: 'source', header: 'Answered by', render: (row) => <SourceBadge item={row} /> },
    { key: 'review', header: 'Review', render: (row) => <Badge color={REVIEW[reviewOf(row)].color}>{REVIEW[reviewOf(row)].label}</Badge> },
    { key: 'createdAt', header: 'Asked', render: (row) => formatDate(row.createdAt, true), hideOnMobile: true },
  ];

  const stats = data?.stats;
  return (
    <>
      <PageTitle
        title="Deen AI Q&A"
        description="Every question users asked and the answer they got, kept permanently. Approve, correct or reject answers: the own AI learns from them when you train it."
        actions={
          <>
            <TestDataButton count={stats ? stats.samples || 0 : undefined} onDone={reload} onStatus={setStatus} />
            <Button variant="secondary" href="/dashboard/ai-brain"><FaBrain aria-hidden /> Own AI</Button>
          </>
        }
      />
      <StatGrid cols={4}>
        <StatCard label="All questions" value={stats?.all} icon={FaComments} loading={loading && !stats} />
        <StatCard label="Answered by own AI" value={stats?.own} icon={FaBrain} tone="blue" loading={loading && !stats} />
        <StatCard label="Today" value={stats?.today} icon={FaRegCalendarCheck} tone="amber" loading={loading && !stats} />
        <StatCard label="Users who asked" value={stats?.users} icon={FaUsers} tone="green" loading={loading && !stats} />
      </StatGrid>
      <Alert type={status.type || 'info'} className="mb-4">{status.message}</Alert>
      <Card className="p-0">
        <FilterBar
          search={typed}
          onSearch={setTyped}
          placeholder="Search question, answer, name or email…"
          filters={[
            {
              key: 'Answered by',
              value: source,
              onChange: change(setSource),
              options: [
                { value: '', label: 'Answered by: all' },
                { value: 'brain', label: 'Own AI' },
                { value: 'ai', label: 'Outside AI' },
              ],
            },
            {
              key: 'Where',
              value: channel,
              onChange: change(setChannel),
              options: [
                { value: '', label: 'Asked on: all' },
                { value: 'web', label: 'Website' },
                { value: 'app', label: `Mobile app${stats?.app ? ` (${stats.app})` : ''}` },
                { value: 'test', label: `Test data${stats?.samples ? ` (${stats.samples})` : ''}` },
              ],
            },
            {
              key: 'Review',
              value: review,
              onChange: change(setReview),
              options: [{ value: '', label: 'Review: all' }, ...Object.entries(REVIEW).map(([value, r]) => ({ value, label: r.label }))],
            },
          ]}
        />
        {error && <p className="px-4 py-3 text-sm text-red-600">{error}</p>}
        <DataTable columns={columns} rows={data?.items || []} loading={loading} onRowClick={setOpen} emptyTitle="No questions here" />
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
