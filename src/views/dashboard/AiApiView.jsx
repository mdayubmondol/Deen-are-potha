'use client';
import { useState } from 'react';
import Link from 'next/link';
import { FaCopy, FaKey, FaPaperPlane, FaPlus, FaTrash, FaMobileAlt, FaBrain, FaCalendarAlt, FaCheck } from 'react-icons/fa';
import useApi from '@/hooks/useApi';
import { apiSecure, apiError } from '@/lib/api-client';
import { formatDate, cn } from '@/lib/utils';
import { siteConfig } from '@/config/site';
import PageTitle from '@/components/dashboard/PageTitle';
import StatCard, { StatGrid } from '@/components/dashboard/StatCard';
import DataTable from '@/components/dashboard/DataTable';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Modal from '@/components/deen/Modal';
import { Input, Textarea } from '@/components/forms/FormField';

const ENDPOINT = `${siteConfig.url.replace(/\/$/, '')}/api/v1/deen-ai`;

function CopyButton({ text, label = 'Copy' }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => {
        navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
    >
      {done ? <FaCheck aria-hidden /> : <FaCopy aria-hidden />} {done ? 'Copied' : label}
    </Button>
  );
}

function Code({ children }) {
  return (
    <div className="relative">
      <div className="absolute right-2 top-2">
        <CopyButton text={children} />
      </div>
      <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 pr-24 text-xs leading-relaxed text-slate-100">
        <code>{children}</code>
      </pre>
    </div>
  );
}

// ---------- keys ----------

function NewKeyModal({ onClose, onCreated }) {
  const [name, setName] = useState('Android app');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);

  async function create(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await apiSecure.post('/ai-api-keys', { name });
      setCreated(res.data.data);
      onCreated();
    } catch (err) {
      setError(apiError(err, 'Could not create the key.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={created ? 'Your new API key' : 'New API key'} onClose={onClose} className="max-w-lg">
      {created ? (
        <div className="space-y-3">
          <Alert type="warning">Copy it now. For safety only a fingerprint is saved, so this key can never be shown again. If you lose it, create a new one.</Alert>
          <div className="flex items-center gap-2 rounded-xl bg-canvas p-3 ring-1 ring-line/10">
            <code className="min-w-0 flex-1 break-all text-sm text-ink">{created.key}</code>
            <CopyButton text={created.key} />
          </div>
          <div className="flex justify-end">
            <Button onClick={onClose}>Done</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={create} className="space-y-3">
          <Input label="Name" name="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required />
          <p className="text-xs text-subtle">Just a label for you, e.g. &quot;Android app&quot; or &quot;Android app (testing)&quot;.</p>
          <Alert type="error">{error}</Alert>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={busy || !name.trim()}>
              <FaKey aria-hidden /> {busy ? 'Creating…' : 'Create key'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

function KeysCard({ keys, loading, reload, onStatus }) {
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState('');

  async function act(row, fn, okMessage) {
    setBusyId(row._id);
    try {
      await fn();
      onStatus({ type: 'success', message: okMessage });
      reload();
    } catch (err) {
      onStatus({ type: 'error', message: apiError(err, 'Could not save.') });
    } finally {
      setBusyId('');
    }
  }

  const columns = [
    {
      key: 'name',
      header: 'Key',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.name}</p>
          <code className="text-xs text-subtle">{row.preview}</code>
        </div>
      ),
    },
    { key: 'active', header: 'Status', render: (row) => (row.active ? <Badge color="green">Active</Badge> : <Badge color="red">Disabled</Badge>) },
    { key: 'uses', header: 'Requests', render: (row) => (row.uses || 0).toLocaleString() },
    { key: 'lastUsedAt', header: 'Last used', render: (row) => (row.lastUsedAt ? formatDate(row.lastUsedAt, true) : 'Never'), hideOnMobile: true },
    { key: 'createdAt', header: 'Created', render: (row) => formatDate(row.createdAt), hideOnMobile: true },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <div className="flex flex-wrap gap-1">
          <Button
            variant="ghost"
            size="sm"
            disabled={busyId === row._id}
            onClick={() => act(row, () => apiSecure.put(`/ai-api-keys/${row._id}`, { active: !row.active }), row.active ? `“${row.name}” disabled.` : `“${row.name}” enabled.`)}
          >
            {row.active ? 'Disable' : 'Enable'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-red-600"
            disabled={busyId === row._id}
            onClick={() =>
              window.confirm(`Delete “${row.name}”? Apps using this key stop working.`) && act(row, () => apiSecure.delete(`/ai-api-keys/${row._id}`), `“${row.name}” deleted.`)
            }
          >
            <FaTrash aria-hidden /> Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <Card title="API keys" action={<Button size="sm" onClick={() => setCreating(true)}><FaPlus aria-hidden /> New key</Button>} className="p-0">
      <DataTable columns={columns} rows={keys} loading={loading} emptyTitle="No API keys yet" emptyDescription="Create a key and put it in the mobile app." />
      {creating && <NewKeyModal onClose={() => setCreating(false)} onCreated={reload} />}
    </Card>
  );
}

// ---------- try it ----------

function TryCard() {
  const [key, setKey] = useState('');
  const [question, setQuestion] = useState('ফজরের নামাজ কত রাকাত?');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  async function send(e) {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    const started = performance.now();
    try {
      const res = await fetch('/api/v1/deen-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key.trim()}` },
        body: JSON.stringify({ question, user: { id: 'dashboard-test', name: 'Dashboard test' } }),
      });
      const body = await res.json().catch(() => ({}));
      setResult({ status: res.status, body, ms: Math.round(performance.now() - started) });
    } catch (err) {
      setResult({ status: 0, body: { success: false, message: err.message }, ms: 0 });
    } finally {
      setBusy(false);
    }
  }

  const ok = result?.body?.success;
  return (
    <Card title="Try it">
      <form onSubmit={send} className="space-y-3">
        <Input label="API key" name="key" type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)} placeholder="dap_…" required />
        <Textarea label="Question" name="question" rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} required />
        <Button type="submit" disabled={busy || !key.trim() || !question.trim()}>
          <FaPaperPlane aria-hidden /> {busy ? 'Waiting for the answer…' : 'Send'}
        </Button>
      </form>
      {result && (
        <div className="mt-4 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-subtle">
            <Badge color={ok ? 'green' : 'red'}>HTTP {result.status}</Badge>
            {ok && <Badge color={result.body.data.source === 'own' ? 'blue' : 'gray'}>{result.body.data.source === 'own' ? 'Own AI answered' : 'Outside AI answered'}</Badge>}
            <span>{(result.ms / 1000).toFixed(1)} s</span>
          </div>
          {ok ? (
            <p className="whitespace-pre-line rounded-xl bg-canvas p-4 font-bangla text-sm text-body ring-1 ring-line/10">{result.body.data.answer}</p>
          ) : (
            <Alert type="error">{result.body.message || 'Request failed.'}</Alert>
          )}
          <details className="text-xs">
            <summary className="cursor-pointer text-subtle">Raw JSON response</summary>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-3 text-slate-100">{JSON.stringify(result.body, null, 2)}</pre>
          </details>
        </div>
      )}
    </Card>
  );
}

// ---------- docs ----------

const SAMPLES = {
  curl: `curl -X POST "${ENDPOINT}" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"question":"ফজরের নামাজ কত রাকাত?","user":{"id":"123","name":"Rahim"}}'`,
  kotlin: `// build.gradle: implementation("com.squareup.okhttp3:okhttp:4.12.0")
// Call from a background thread or coroutine (Dispatchers.IO), never the main thread.
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.concurrent.TimeUnit

private val client = OkHttpClient.Builder()
    .readTimeout(90, TimeUnit.SECONDS) // the outside AI can take a while
    .build()

fun askDeenAi(question: String, userId: String, userName: String): String {
    val body = JSONObject()
        .put("question", question)
        .put("user", JSONObject().put("id", userId).put("name", userName))
        .toString()
        .toRequestBody("application/json".toMediaType())

    val request = Request.Builder()
        .url("${ENDPOINT}")
        .header("Authorization", "Bearer " + BuildConfig.DEEN_AI_KEY)
        .post(body)
        .build()

    client.newCall(request).execute().use { response ->
        val json = JSONObject(response.body!!.string())
        if (!json.optBoolean("success")) throw Exception(json.optString("message", "Error"))
        return json.getJSONObject("data").getString("answer")
    }
}`,
  java: `// build.gradle: implementation 'com.squareup.okhttp3:okhttp:4.12.0'
// Run on a background thread (ExecutorService), never the main thread.
OkHttpClient client = new OkHttpClient.Builder()
        .readTimeout(90, TimeUnit.SECONDS)
        .build();

public String askDeenAi(String question, String userId, String userName) throws Exception {
    JSONObject user = new JSONObject().put("id", userId).put("name", userName);
    JSONObject json = new JSONObject().put("question", question).put("user", user);
    RequestBody body = RequestBody.create(json.toString(), MediaType.get("application/json"));

    Request request = new Request.Builder()
            .url("${ENDPOINT}")
            .header("Authorization", "Bearer " + BuildConfig.DEEN_AI_KEY)
            .post(body)
            .build();

    try (Response response = client.newCall(request).execute()) {
        JSONObject res = new JSONObject(response.body().string());
        if (!res.optBoolean("success")) throw new Exception(res.optString("message", "Error"));
        return res.getJSONObject("data").getString("answer");
    }
}`,
  chat: `{
  "messages": [
    { "role": "user",  "text": "যাকাতের নিসাব কত?" },
    { "role": "model", "text": "যাকাতের নিসাব সাড়ে সাত ভরি সোনা ..." },
    { "role": "user",  "text": "রুপার হিসাবে কত টাকা হবে?" }
  ],
  "user": { "id": "123" }
}`,
};

const RESPONSE = `{
  "success": true,
  "data": {
    "answer": "ফজরের নামাজ মোট ৪ রাকাত: ...",
    "source": "own",          // "own" = your own AI, "ai" = the outside AI
    "id": "6762c0f1a2b3c4d5e6f70812"
  }
}

// On error (HTTP 400 / 401 / 403 / 429 / 502):
{ "success": false, "message": "..." }`;

const ERRORS = [
  ['400', 'No question sent, or the body is not JSON.'],
  ['401', 'API key missing or wrong.'],
  ['403', 'The key is disabled in this page.'],
  ['429', 'Too many questions: more than 30 an hour from one app user (or one phone without a user id), or 3000 an hour for the whole key. Show the message to the user.'],
  ['502', 'The outside AI could not answer right now. Show the message and let the user try again.'],
];

function DocsCard() {
  const [tab, setTab] = useState('kotlin');
  return (
    <Card title="How to connect the mobile app">
      <div className="space-y-5 text-sm text-body">
        <div>
          <p className="mb-1 font-semibold text-ink">Endpoint</p>
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-canvas p-3 ring-1 ring-line/10">
            <Badge color="green">POST</Badge>
            <code className="min-w-0 flex-1 break-all text-ink">{ENDPOINT}</code>
            <CopyButton text={ENDPOINT} />
          </div>
          <p className="mt-2 text-xs text-subtle">
            Header <code>Authorization: Bearer YOUR_API_KEY</code> (or <code>X-Api-Key: YOUR_API_KEY</code>) and <code>Content-Type: application/json</code>. A GET to the same URL with the key checks that the key works.
          </p>
        </div>

        <div>
          <p className="mb-1 font-semibold text-ink">Request</p>
          <Code>{`{
  "question": "ফজরের নামাজ কত রাকাত?",
  "user": { "id": "123", "name": "Rahim", "email": "user@example.com" }   // optional
}`}</Code>
          <p className="mt-2 text-xs text-subtle">
            <code>user</code> is optional but recommended: send the app&apos;s user id (e.g. User_ID) so the limit of 30 questions an hour applies per user, and so you can see who asked in Deen AI Q&amp;A. For a follow-up question in a chat, send the whole conversation as <code>messages</code> instead of <code>question</code>:
          </p>
          <div className="mt-2"><Code>{SAMPLES.chat}</Code></div>
        </div>

        <div>
          <p className="mb-1 font-semibold text-ink">Response</p>
          <Code>{RESPONSE}</Code>
        </div>

        <div>
          <p className="mb-2 font-semibold text-ink">Code</p>
          <div className="mb-2 flex gap-1">
            {[
              ['kotlin', 'Kotlin'],
              ['java', 'Java'],
              ['curl', 'cURL'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={cn('rounded-lg px-3 py-1.5 text-xs font-medium', tab === id ? 'bg-primary-600 text-white' : 'bg-line/5 text-body hover:bg-line/10')}
              >
                {label}
              </button>
            ))}
          </div>
          <Code>{SAMPLES[tab]}</Code>
          {tab !== 'curl' && (
            <p className="mt-2 text-xs text-subtle">
              Put the key in <code>local.properties</code> and read it with <code>buildConfigField(&quot;String&quot;, &quot;DEEN_AI_KEY&quot;, …)</code>, so it isn&apos;t committed with the source code. Add the <code>INTERNET</code> permission to AndroidManifest.xml.
            </p>
          )}
        </div>

        <div>
          <p className="mb-2 font-semibold text-ink">Errors</p>
          <ul className="space-y-1.5">
            {ERRORS.map(([code, text]) => (
              <li key={code} className="flex gap-3">
                <Badge color={code === '400' ? 'amber' : 'red'}>{code}</Badge>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <Alert type="info">
          A key inside an app can be extracted by a determined person. If a key is misused, disable it here, create a new one and ship an app update. The per-user limit keeps the cost of a leaked key low.
        </Alert>
      </div>
    </Card>
  );
}

// Dashboard → Mobile App → AI API: keys, a live test and connection docs for /api/v1/deen-ai
export default function AiApiView() {
  const { data, loading, error, reload } = useApi('/ai-api-keys', { select: (res) => res.data });
  const [status, setStatus] = useState({ type: '', message: '' });
  const stats = data?.stats;
  return (
    <>
      <PageTitle
        title="Deen AI API (Mobile App)"
        description="Connect the mobile app to Deen AI. It answers like the website: your own AI first, the outside AI when the own AI doesn't know. App questions are saved in Deen AI Q&A."
        actions={<Button variant="secondary" href="/dashboard/ai-questions?channel=app"><FaMobileAlt aria-hidden /> App questions</Button>}
      />
      <StatGrid cols={3}>
        <StatCard label="App questions (all time)" value={stats?.total} icon={FaMobileAlt} loading={loading && !stats} />
        <StatCard label="Last 30 days" value={stats?.last30} icon={FaCalendarAlt} tone="amber" loading={loading && !stats} />
        <StatCard label="Answered by own AI (30 days)" value={stats?.own30} icon={FaBrain} tone="blue" loading={loading && !stats} />
      </StatGrid>
      <Alert type={status.type || 'info'} className="mb-4">{status.message}</Alert>
      {error && <Alert type="error" className="mb-4">{error}</Alert>}
      <div className="space-y-6">
        <KeysCard keys={data?.keys || []} loading={loading} reload={reload} onStatus={setStatus} />
        <div className="grid gap-6 xl:grid-cols-5">
          <div className="xl:col-span-3"><DocsCard /></div>
          <div className="xl:col-span-2">
            <TryCard />
            <p className="mt-3 text-xs text-subtle">
              Test questions are saved like real ones (user &quot;dashboard-test&quot;). See them in <Link href="/dashboard/ai-questions?channel=app" className="text-primary-600 hover:underline">Deen AI Q&amp;A</Link>.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
