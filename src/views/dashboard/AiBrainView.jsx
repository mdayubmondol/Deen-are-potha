'use client';
import { useState } from 'react';
import Link from 'next/link';
import { FaBrain, FaDatabase, FaRobot, FaCheckCircle, FaPlay, FaUndo, FaTrash, FaFlask } from 'react-icons/fa';
import useApi from '@/hooks/useApi';
import { apiSecure, apiError } from '@/lib/api-client';
import { cn, formatDate } from '@/lib/utils';
import PageTitle from '@/components/dashboard/PageTitle';
import StatCard, { StatGrid } from '@/components/dashboard/StatCard';
import { DonutChart } from '@/components/dashboard/Charts';
import DataTable from '@/components/dashboard/DataTable';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Skeleton from '@/components/ui/Skeleton';
import { Input, Select, Textarea } from '@/components/forms/FormField';

const num = (n) => Number(n || 0).toLocaleString('en-US');
const pct = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}%` : '—');

function TrainCard({ data, onTrained, setStatus }) {
  const [busy, setBusy] = useState(false);
  const { trainable, newSinceLast, settings, minPairs, active } = data;
  const progress = Math.min(100, (trainable / settings.target) * 100);
  const ready = trainable >= minPairs;

  async function train() {
    const note = trainable < settings.target ? `\n\nYou have ${num(trainable)} of your goal of ${num(settings.target)} Q&A. Training now works, but it knows fewer questions.` : '';
    if (!window.confirm(`Train version ${(data.versions[0]?.version || 0) + 1} from ${num(trainable)} Q&A and start using it?${note}`)) return;
    setBusy(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await apiSecure.post('/ai-brain/train');
      setStatus({ type: 'success', message: res.data.message });
      onTrained();
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Training failed.') });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-subtle">Training data</p>
          <p className="mt-1 text-2xl font-bold text-ink tabular-nums">
            {num(trainable)} <span className="text-base font-normal text-subtle">/ {num(settings.target)} Q&A goal</span>
          </p>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-line/10" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Training data goal">
            <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${progress}%`, background: 'var(--chart-bar)' }} />
          </div>
          <p className="mt-2 text-sm text-subtle">
            {active ? `${num(newSinceLast)} new since version ${active} was trained.` : 'No version trained yet.'} {trainable >= settings.target ? 'Goal reached — a good time to train.' : `${num(settings.target - trainable)} more to the goal.`}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-stretch gap-2 md:w-56">
          <Button size="lg" onClick={train} disabled={busy || !ready}>
            <FaPlay aria-hidden /> {busy ? 'Training…' : 'Train new version'}
          </Button>
          {!ready && <p className="text-center text-xs text-subtle">Needs at least {minPairs} answered questions.</p>}
        </div>
      </div>
    </Card>
  );
}

function SettingsCard({ data, onSaved, setStatus }) {
  const [form, setForm] = useState({ enabled: data.settings.enabled, strictness: data.settings.strictness, target: String(data.settings.target) });
  const [busy, setBusy] = useState(false);

  async function save(changes) {
    const next = { ...form, ...changes };
    setForm(next);
    setBusy(true);
    try {
      await apiSecure.put('/ai-brain', { ...next, target: Number(next.target) });
      setStatus({ type: 'success', message: 'Settings saved.' });
      onSaved();
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not save.') });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title="Settings">
      <label className="flex items-start gap-3">
        <input type="checkbox" className="mt-1 h-4 w-4 accent-primary-600" checked={form.enabled} disabled={busy} onChange={(e) => save({ enabled: e.target.checked })} />
        <span>
          <span className="block text-sm font-medium text-ink">Own AI answers questions it knows</span>
          <span className="block text-xs text-subtle">Off: every question goes to the outside AI (questions are still saved for training).</span>
        </span>
      </label>
      <div className="mt-4 space-y-3">
        <Select
          label="How sure must it be?"
          name="strictness"
          value={form.strictness}
          disabled={busy}
          onChange={(e) => save({ strictness: e.target.value })}
          options={Object.entries(data.strictness).map(([value, label]) => ({ value, label }))}
        />
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            save({});
          }}
        >
          <div className="flex-1">
            <Input label="Training goal (Q&A)" name="target" type="number" min={data.minPairs} value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} />
          </div>
          <Button type="submit" variant="secondary" disabled={busy}>Save</Button>
        </form>
      </div>
    </Card>
  );
}

function TestCard({ active }) {
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function test(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await apiSecure.post('/ai-brain/test', { question });
      setResult(res.data.data);
    } catch (err) {
      setError(apiError(err, 'Test failed.'));
      setResult(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title={`Test the own AI${active ? ` (version ${active})` : ''}`}>
      <form onSubmit={test} className="space-y-3">
        <Textarea name="testQuestion" rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="যেমন: ফজরের নামাজ কয় রাকাত?" maxLength={2000} />
        <Button type="submit" disabled={busy || !question.trim()}>
          <FaFlask aria-hidden /> {busy ? 'Checking…' : 'Test'}
        </Button>
      </form>
      <Alert type="error" className="mt-3">{error}</Alert>
      {result && (
        <div className="mt-4 space-y-3">
          <Alert type={result.answered ? 'success' : 'warning'}>
            {result.answered ? 'The own AI answers this itself with the first match below.' : 'Not sure enough — this question would go to the outside AI.'}
          </Alert>
          <p className="text-xs text-subtle">Words it looked at: {result.words.join(' · ') || '—'}</p>
          {result.matches.map((m, i) => (
            <div key={m.qa} className={cn('rounded-xl border p-3 text-sm', i === 0 && result.answered ? 'border-green-500/40 bg-green-500/5' : 'border-line/10')}>
              <div className="flex flex-wrap items-center gap-2 text-xs text-subtle">
                <span>Match {Math.round(m.score * 100)}%</span>·<span>words covered {Math.round(m.cover * 100)}%</span>·<span>back {Math.round(m.coverBack * 100)}%</span>
                {m.confident && <Badge color="green">confident</Badge>}
              </div>
              <p className="mt-1 font-medium text-ink">{m.question}</p>
              <p className="mt-1 line-clamp-3 whitespace-pre-line text-body">{m.answer}</p>
            </div>
          ))}
          {!result.matches.length && <p className="text-sm text-subtle">No saved question shares words with this one.</p>}
        </div>
      )}
    </Card>
  );
}

// Dashboard → Own AI: the site's own answering brain, trained from saved Deen AI Q&A
export default function AiBrainView() {
  const { data, loading, error, reload } = useApi('/ai-brain', { select: (res) => res.data });
  const [status, setStatus] = useState({ type: '', message: '' });
  const wait = loading && !data;

  async function act(version, action) {
    const verb = action === 'delete' ? 'Delete' : 'Switch to';
    if (!window.confirm(`${verb} version ${version}?`)) return;
    try {
      const res = action === 'delete' ? await apiSecure.delete(`/ai-brain/${version}`) : await apiSecure.put(`/ai-brain/${version}`);
      setStatus({ type: 'success', message: res.data.message });
      reload();
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not do that.') });
    }
  }

  const columns = [
    {
      key: 'version',
      header: 'Version',
      render: (v) => (
        <div className="flex items-center gap-2">
          <span className="font-semibold text-ink">v{v.version}</span>
          {v.active && <Badge color="green">in use</Badge>}
          {v.status === 'training' && <Badge color="amber">training</Badge>}
          {v.entriesRemoved && <Badge>archived</Badge>}
        </div>
      ),
    },
    { key: 'createdAt', header: 'Trained', render: (v) => <span className="whitespace-nowrap">{formatDate(v.createdAt, true)}</span> },
    { key: 'pairs', header: 'Knows', render: (v) => <span className="tabular-nums">{num(v.pairs)} <span className="text-xs text-subtle">(+{num(v.newPairs)} new, {num(v.approved)} approved)</span></span> },
    { key: 'hits', header: 'Answered itself', render: (v) => <span className="tabular-nums">{num(v.hits)} <span className="text-xs text-subtle">of {num(v.hits + v.misses)} · {pct(v.hits, v.hits + v.misses)}</span></span> },
    { key: 'trainedBy', header: 'By', hideOnMobile: true, render: (v) => v.trainedBy || '—' },
    {
      key: 'actions',
      header: '',
      render: (v) =>
        !v.active && v.status === 'ready' && (
          <div className="flex gap-1">
            {!v.entriesRemoved && (
              <Button size="sm" variant="secondary" onClick={() => act(v.version, 'switch')}>
                <FaUndo aria-hidden /> Use
              </Button>
            )}
            <Button size="sm" variant="ghost" className="text-red-600" onClick={() => act(v.version, 'delete')} aria-label={`Delete version ${v.version}`}>
              <FaTrash aria-hidden />
            </Button>
          </div>
        ),
    },
  ];

  const last30 = data ? data.last30.brain + data.last30.ai : 0;
  return (
    <>
      <PageTitle
        title="Own AI"
        description="Your own Deen AI: it answers from saved questions and answers, without an outside AI. Questions it doesn't know go to the outside AI, and those answers become training data for the next version."
        actions={<Button variant="secondary" href="/dashboard/ai-questions?review=pending">Review answers</Button>}
      />
      <Alert type="error" className="mb-4">{error}</Alert>
      <Alert type={status.type || 'info'} className="mb-4">{status.message}</Alert>

      {(wait || data) && (
        <>
          <StatGrid cols={4}>
            <StatCard label="Version in use" value={data ? (data.active ? `v${data.active}` : 'none') : undefined} icon={FaBrain} loading={wait} hint={data?.settings.enabled === false ? 'Turned off' : undefined} />
            <StatCard label="Training data" value={data?.trainable} icon={FaDatabase} tone="blue" loading={wait} />
            <StatCard label="Answered itself (30 days)" value={data?.last30.brain} icon={FaCheckCircle} tone="green" loading={wait} hint={data ? `${pct(data.last30.brain, last30)} of questions` : undefined} />
            <StatCard label="Sent to outside AI (30 days)" value={data?.last30.ai} icon={FaRobot} tone="amber" loading={wait} />
          </StatGrid>

          {wait ? <Skeleton className="h-36" /> : <TrainCard data={data} onTrained={reload} setStatus={setStatus} />}

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card title="Who answered (last 30 days)">
              {wait ? (
                <Skeleton className="h-44" />
              ) : (
                <DonutChart
                  label="Who answered questions in the last 30 days"
                  centerLabel="Questions"
                  data={[
                    { key: 'brain', label: 'Own AI', value: data.last30.brain, color: 'var(--chart-1)' },
                    { key: 'ai', label: 'Outside AI', value: data.last30.ai, color: 'var(--chart-2)' },
                  ]}
                />
              )}
            </Card>
            <Card title="Answer review" action={<Link href="/dashboard/ai-questions" className="text-sm font-medium text-primary-600 hover:underline">Open Q&A</Link>}>
              {wait ? (
                <Skeleton className="h-44" />
              ) : (
                <>
                  <p className="text-sm text-subtle">Approve good answers, correct wrong ones and reject bad ones. The next version learns from approved and corrected answers and never uses rejected ones. A rejected answer also stops being used right away.</p>
                  <ul className="mt-4 grid grid-cols-3 gap-2 text-center">
                    {[
                      ['pending', 'To review', 'amber'],
                      ['approved', 'Approved', 'green'],
                      ['rejected', 'Rejected', 'red'],
                    ].map(([key, label, color]) => (
                      <li key={key}>
                        <Link href={`/dashboard/ai-questions?review=${key}`} className="block rounded-xl border border-line/10 p-3 hover:bg-line/5">
                          <p className="text-xl font-bold text-ink tabular-nums">{num(data.reviews[key])}</p>
                          <Badge color={color} className="mt-1">{label}</Badge>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Card>
            <TestCard active={data?.active} />
            {data && <SettingsCard key={JSON.stringify(data.settings)} data={data} onSaved={reload} setStatus={setStatus} />}
          </div>

          <Card title="Versions" className="mt-4 p-0">
            <div className="px-4 pb-1 text-xs text-subtle sm:px-5">
              The last {data?.keepVersions ?? 5} versions can be switched back to. “Answered itself” counts questions asked while that version was in use.
            </div>
            <DataTable columns={columns} rows={data?.versions || []} rowKey="version" loading={wait} emptyTitle="No versions yet" emptyDescription="Press “Train new version” to create version 1." />
          </Card>
        </>
      )}
    </>
  );
}
