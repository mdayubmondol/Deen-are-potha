'use client';
import { useState } from 'react';
import { FaCheckCircle, FaKey, FaRobot, FaTrash } from 'react-icons/fa';
import useApi from '@/hooks/useApi';
import { apiSecure, apiError } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import PageTitle from '@/components/dashboard/PageTitle';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';
import { Input } from '@/components/forms/FormField';
import { FormSkeleton } from '@/components/loading/PageSkeletons';

function Editor({ initial, onSaved }) {
  const [provider, setProvider] = useState(initial.provider);
  const [models, setModels] = useState(Object.fromEntries(Object.entries(initial.providers).map(([id, p]) => [id, p.model])));
  const [keys, setKeys] = useState({});
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [testAnswer, setTestAnswer] = useState('');
  const info = initial.providers[provider];

  async function save(removeKeys = []) {
    setSaving(true);
    setStatus({ type: '', message: '' });
    try {
      const res = await apiSecure.put('/ai-settings', { provider, models, keys, removeKeys });
      setKeys({});
      onSaved(res.data.data);
      setStatus({ type: 'success', message: `Saved. Deen AI now answers with ${res.data.data.providers[provider].name}.` });
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not save.') });
    } finally {
      setSaving(false);
    }
  }

  async function test() {
    setTesting(true);
    setTestAnswer('');
    setStatus({ type: '', message: '' });
    try {
      const res = await apiSecure.post('/ai-settings/test', { provider, model: models[provider], key: keys[provider] || '' });
      setTestAnswer(res.data.data.text || '(empty answer)');
      setStatus({ type: 'success', message: 'It works — the provider answered.' });
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Test failed.') });
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card title="1. Choose the AI">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Object.entries(initial.providers).map(([id, p]) => (
            <button
              key={id}
              type="button"
              onClick={() => setProvider(id)}
              className={cn('rounded-xl border p-4 text-left transition', id === provider ? 'border-primary-600 bg-primary-50 ring-2 ring-primary-600/20 dark:bg-primary-500/10' : 'border-line/15 hover:border-primary-400')}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-ink">{p.name}</span>
                {id === initial.provider && <Badge color="green">Active</Badge>}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {p.free && <Badge color="blue">Free</Badge>}
                {p.hasKey ? <Badge color="green">Key saved {p.keyPreview}</Badge> : p.keyOptional ? <Badge>No key needed</Badge> : <Badge color="amber">No key</Badge>}
              </div>
            </button>
          ))}
        </div>
      </Card>

      <Card title={`2. ${info.name} settings`}>
        <div className="space-y-4">
          <div>
            <Input
              label="Model"
              name="model"
              list="model-options"
              value={models[provider] || ''}
              onChange={(e) => setModels((m) => ({ ...m, [provider]: e.target.value }))}
            />
            <datalist id="model-options">
              {info.models.map((m) => <option key={m} value={m} />)}
            </datalist>
            <p className="mt-1 text-xs text-subtle">Pick a suggestion or type any model name the provider supports. Default: {info.defaultModel}</p>
          </div>

          <div>
            <Input
              label={info.keyOptional ? 'API key (optional — removes the free rate limit)' : 'API key'}
              name="apiKey"
              type="password"
              autoComplete="off"
              value={keys[provider] || ''}
              onChange={(e) => setKeys((k) => ({ ...k, [provider]: e.target.value }))}
              placeholder={info.hasKey ? `Saved (${info.keyPreview}) — type a new key to replace it` : 'Paste the secret key'}
            />
            <p className="mt-1 text-xs text-subtle">
              Get a key: <a href={info.keyHint} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline">{info.keyHint}</a>. Keys are encrypted in the database and never shown again.
            </p>
            {info.keyUnreadable && <Alert type="warning" className="mt-2">The saved key can&apos;t be decrypted (SETTINGS_SECRET / JWT_SECRET changed). Enter it again.</Alert>}
          </div>

          {provider === 'pollinations' && (
            <Alert type="warning">
              Without a key, Pollinations answers only 1 question every 30 seconds for the whole website. Good for trying things out; for real visitors use Gemini (its free tier needs a free key) or OpenRouter free models.
            </Alert>
          )}
          {provider === 'openrouter' && <Alert type="info">Models ending in “:free” cost nothing. A free OpenRouter account allows a limited number of requests per day.</Alert>}

          <Alert type={status.type || 'info'}>{status.message}</Alert>
          {testAnswer && <p className="rounded-lg bg-canvas px-4 py-3 font-bangla text-sm text-body"><FaRobot className="mr-2 inline text-primary-600" />{testAnswer}</p>}

          <div className="flex flex-wrap gap-2">
            <Button onClick={() => save()} disabled={saving}>
              <FaCheckCircle aria-hidden /> {saving ? 'Saving…' : `Save & use ${info.name}`}
            </Button>
            <Button variant="secondary" onClick={test} disabled={testing}>
              <FaKey aria-hidden /> {testing ? 'Testing…' : 'Test'}
            </Button>
            {info.hasKey && (
              <Button variant="ghost" onClick={() => window.confirm(`Delete the saved ${info.name} key?`) && save([provider])} disabled={saving}>
                <FaTrash aria-hidden /> Remove key
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function AiSettingsView() {
  const { data, setData, loading, error } = useApi('/ai-settings', { select: (res) => res.data });
  return (
    <>
      <PageTitle title="Deen AI" description="Choose which AI answers questions on /deen-ai and save its secret key." />
      {loading ? <FormSkeleton /> : error ? <Alert type="error">{error}</Alert> : <Editor initial={data} onSaved={setData} />}
    </>
  );
}
