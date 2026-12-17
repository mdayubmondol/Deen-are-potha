// Deen AI: which provider answers, chosen in Dashboard → Deen AI — Gemini, ChatGPT (OpenAI), Claude,
// OpenRouter (free models with a free key) or Pollinations (free, no key, 1 reply / 30 s per server).
// Settings live in the Setting document 'ai': { provider, models: { … }, keys: { … encrypted } }.
// API keys are encrypted at rest and never sent to the browser — the dashboard only sees "••••abcd".
import Anthropic from '@anthropic-ai/sdk';
import connectDB from '@/lib/db';
import Setting from '@/models/Setting';
import { encrypt, decrypt } from '@/lib/secret-box';
import { HttpError } from '@/server/http';
import { str } from '@/server/validate';

export const PROVIDERS = {
  gemini: {
    name: 'Google Gemini',
    keyHint: 'https://aistudio.google.com/apikey',
    defaultModel: 'gemini-2.5-flash',
    models: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.5-flash-lite'],
  },
  openai: {
    name: 'ChatGPT (OpenAI)',
    keyHint: 'https://platform.openai.com/api-keys',
    defaultModel: 'gpt-4o-mini',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini', 'gpt-4.1'],
  },
  claude: {
    name: 'Claude (Anthropic)',
    keyHint: 'https://platform.claude.com/settings/keys',
    defaultModel: 'claude-opus-5-5',
    models: ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'],
  },
  openrouter: {
    name: 'OpenRouter — free models',
    keyHint: 'https://openrouter.ai/settings/keys',
    defaultModel: 'google/gemma-4-31b-it:free',
    models: ['google/gemma-4-31b-it:free', 'google/gemma-4-26b-a4b-it:free', 'nvidia/nemotron-3-super-120b-a12b:free', 'minimax/minimax-m3.1-flash:free'],
    free: true,
  },
  pollinations: {
    name: 'Pollinations — free, no key',
    keyHint: 'https://enter.pollinations.ai',
    defaultModel: 'openai',
    models: ['openai', 'openai-fast', 'mistral'],
    free: true,
    keyOptional: true,
  },
};
const IDS = Object.keys(PROVIDERS);
const SETTING_KEY = 'ai';
// provider 'random' = each question goes to a randomly picked AI from `pool`; if it fails, the next one is tried
export const RANDOM = 'random';
const MODES = [...IDS, RANDOM];

export const SYSTEM_PROMPT = `তুমি "দীন এর পথে" ওয়েবসাইটের দ্বীন AI সহকারী। বাংলাদেশের মুসলিমদের ইসলামিক প্রশ্নের উত্তর দাও।
নিয়ম:
- উত্তর সহজ, শুদ্ধ বাংলায় দাও (প্রশ্ন ইংরেজিতে হলে ইংরেজিতে)।
- উত্তর সংক্ষিপ্ত ও গোছানো রাখো: ছোট অনুচ্ছেদ, প্রয়োজনে "- " দিয়ে তালিকা। টেবিল, HTML বা কোড ব্যবহার করবে না — উত্তরটি মোবাইলে পড়া হবে।
- সংখ্যা ও পরিমাণ নির্ভুল দেবে; যেমন যাকাতের নিসাব সাড়ে সাত ভরি (৮৭.৪৮ গ্রাম) সোনা বা সাড়ে বায়ান্ন ভরি (৬১২.৩৬ গ্রাম) রুপা বা তার সমমূল্যের সম্পদ।
- কুরআন ও সহিহ সুন্নাহর আলোকে উত্তর দাও; সম্ভব হলে সূরা ও আয়াত নম্বর বা হাদিস গ্রন্থ ও নম্বর উল্লেখ করো। নিশ্চিত না হলে রেফারেন্স বানিয়ে বলবে না।
- বাংলাদেশে অধিকাংশ মানুষ হানাফি মাযহাব অনুসরণ করেন; মাসআলায় মতভেদ থাকলে হানাফি মত আগে বলো এবং অন্য মতও সংক্ষেপে উল্লেখ করো।
- ফতোয়া, তালাক, উত্তরাধিকার বা জটিল ব্যক্তিগত বিষয়ে সাধারণ ধারণা দিয়ে বিশ্বস্ত আলেম বা মুফতির সাথে পরামর্শ করতে বলো।
- স্বাস্থ্য, আইন বা অর্থের বিষয়ে প্রয়োজনে বিশেষজ্ঞের পরামর্শ নিতে বলো।
- কোনো মাযহাব, দল বা ব্যক্তিকে কটাক্ষ করবে না; ভদ্র ও সম্মানজনক থাকবে।
- ইসলামের সাথে সম্পর্কহীন প্রশ্নে বিনয়ের সাথে জানাও যে তুমি শুধু ইসলামিক বিষয়ে সাহায্য করো।`;

// ---------- settings ----------

async function readStored() {
  await connectDB();
  const doc = await Setting.findOne({ key: SETTING_KEY }).lean();
  return doc?.value || {};
}

const mask = (key) => (key ? `••••${key.slice(-4)}` : '');

// For the dashboard: provider, models, and which keys are saved (masked)
export async function getAiSettings() {
  const stored = await readStored();
  const providers = Object.fromEntries(
    IDS.map((id) => {
      const key = stored.keys?.[id] ? decrypt(stored.keys[id]) : null;
      return [id, { ...PROVIDERS[id], model: stored.models?.[id] || PROVIDERS[id].defaultModel, hasKey: Boolean(key), keyPreview: mask(key), keyUnreadable: Boolean(stored.keys?.[id]) && !key }];
    })
  );
  const fallback = process.env.GEMINI_API_KEY ? 'gemini' : 'pollinations';
  const pool = (stored.pool || []).filter((id) => IDS.includes(id));
  return { provider: MODES.includes(stored.provider) ? stored.provider : fallback, pool, providers, envFallback: Boolean(process.env.GEMINI_API_KEY) };
}

// input: { provider: id | 'random', pool: [id], models: { id: model }, keys: { id: 'new key' | '' (keep) }, removeKeys: [id] }
export async function saveAiSettings(input = {}, { userId } = {}) {
  const stored = await readStored();
  const provider = str(input.provider, 20);
  if (!MODES.includes(provider)) throw new HttpError(400, 'Choose an AI provider.');

  const models = { ...(stored.models || {}) };
  const keys = { ...(stored.keys || {}) };
  for (const id of IDS) {
    const model = str(input.models?.[id], 80);
    if (model) {
      if (!/^[\w.\-:/]+$/.test(model)) throw new HttpError(400, `Invalid model name for ${PROVIDERS[id].name}.`);
      models[id] = model;
    }
    const newKey = str(input.keys?.[id], 300);
    if (newKey) keys[id] = encrypt(newKey);
    if (input.removeKeys?.includes(id)) delete keys[id];
  }

  // Random pool: only AIs that can actually answer (key saved, or no key needed)
  const usable = (id) => Boolean(keys[id]) || PROVIDERS[id].keyOptional;
  const wanted = Array.isArray(input.pool) ? input.pool : stored.pool || [];
  const pool = IDS.filter((id) => wanted.includes(id) && usable(id));
  if (provider === RANDOM && pool.length < 2) throw new HttpError(400, 'Random mode needs at least 2 AIs with a saved key. Tick them below.');

  await Setting.updateOne({ key: SETTING_KEY }, { $set: { value: { provider, pool, models, keys }, updatedBy: userId } }, { upsert: true });
  cache = null;
  return getAiSettings();
}

// The AIs that may answer, with decrypted keys (server only). One entry normally; in Random mode the whole pool.
// Cached for a minute.
let cache = null;
async function getCandidates() {
  if (cache && cache.expires > Date.now()) return cache.value;
  let value = [];
  try {
    const stored = await readStored();
    const configOf = (provider) => {
      const key = stored.keys?.[provider] ? decrypt(stored.keys[provider]) : null;
      return key || PROVIDERS[provider].keyOptional ? { provider, key, model: stored.models?.[provider] || PROVIDERS[provider].defaultModel } : null;
    };
    const ids = stored.provider === RANDOM ? stored.pool || [] : [IDS.includes(stored.provider) ? stored.provider : 'gemini'];
    value = ids.filter((id) => IDS.includes(id)).map(configOf).filter(Boolean);
  } catch (error) {
    console.error('AI settings read failed:', error.message);
  }
  // Nothing saved in the dashboard → GEMINI_API_KEY from .env, if present
  if (!value.length && process.env.GEMINI_API_KEY) {
    value = [{ provider: 'gemini', key: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || PROVIDERS.gemini.defaultModel }];
  }
  // Still nothing → the free, keyless Pollinations API (slow: 1 reply / 30 s per server)
  if (!value.length) value = [{ provider: 'pollinations', key: '', model: PROVIDERS.pollinations.defaultModel }];
  cache = { value, expires: Date.now() + 60 * 1000 };
  return value;
}

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ---------- calling the providers ----------
// messages: [{ role: 'user' | 'model', text }] (last one is the user's question). Returns the answer text.

async function askGemini({ key, model }, messages) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: messages.map((m) => ({ role: m.role === 'model' ? 'model' : 'user', parts: [{ text: m.text }] })),
      generationConfig: { temperature: 0.4, maxOutputTokens: 4096 },
    }),
    signal: AbortSignal.timeout(60000),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || `Gemini HTTP ${res.status}`);
  return (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('').trim();
}

// OpenAI-compatible chat completions (OpenAI, OpenRouter, Pollinations)
const CHAT_URLS = {
  openai: 'https://api.openai.com/v1/chat/completions',
  openrouter: 'https://openrouter.ai/api/v1/chat/completions',
  pollinations: 'https://text.pollinations.ai/openai',
};

async function askOpenAI({ provider, key, model }, messages) {
  const headers = { 'Content-Type': 'application/json' };
  if (key) headers.Authorization = `Bearer ${key}`;
  if (provider === 'openrouter') headers['X-Title'] = 'Deen er Pothe';
  const res = await fetch(CHAT_URLS[provider], {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages.map((m) => ({ role: m.role === 'model' ? 'assistant' : 'user', content: m.text }))],
    }),
    signal: AbortSignal.timeout(60000),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
  return (data.choices?.[0]?.message?.content || '').trim();
}

async function askClaude({ key, model }, messages) {
  const client = new Anthropic({ apiKey: key, timeout: 60000, maxRetries: 1 });
  const response = await client.beta.messages.create({
    model,
    max_tokens: 16000,
    system: SYSTEM_PROMPT,
    output_config: { effort: 'medium' },
    // If a safety classifier declines, the API retries on a fallback model inside the same call
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    messages: messages.map((m) => ({ role: m.role === 'model' ? 'assistant' : 'user', content: m.text })),
  });
  if (response.stop_reason === 'refusal') return '';
  return response.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('')
    .trim();
}

const CALLERS = { gemini: askGemini, openai: askOpenAI, claude: askClaude, openrouter: askOpenAI, pollinations: askOpenAI };

async function askOne(active, messages) {
  return { text: await CALLERS[active.provider](active, messages), provider: active.provider, model: active.model };
}

// With `config`: that AI only. Without: the saved choice — in Random mode a random AI from the pool,
// and if it errors or answers nothing, the next one (each AI is tried at most once).
export async function askAi(messages, config) {
  if (config) return askOne(config, messages);
  const order = shuffle(await getCandidates());
  let lastError = null;
  let empty = null;
  for (const active of order) {
    try {
      const result = await askOne(active, messages);
      if (result.text) return result;
      empty = result;
    } catch (error) {
      if (order.length > 1) console.error(`Deen AI: ${active.provider} failed, trying another:`, error.message);
      lastError = error;
    }
  }
  if (empty) return empty;
  throw lastError;
}

// Dashboard "Test" button: uses the saved key for `provider` (or a key typed but not yet saved)
export async function testAi({ provider, model, key }) {
  if (!IDS.includes(provider)) throw new HttpError(400, 'Choose an AI provider.');
  let apiKey = str(key, 300);
  if (!apiKey) {
    const stored = await readStored();
    apiKey = stored.keys?.[provider] ? decrypt(stored.keys[provider]) : '';
  }
  if (!apiKey && !PROVIDERS[provider].keyOptional) throw new HttpError(400, `Enter the ${PROVIDERS[provider].name} API key first.`);
  const config = { provider, key: apiKey, model: str(model, 80) || PROVIDERS[provider].defaultModel };
  try {
    return await askAi([{ role: 'user', text: 'এক বাক্যে বলুন: সূরা ফাতিহা কুরআনের কততম সূরা?' }], config);
  } catch (error) {
    throw new HttpError(400, `${PROVIDERS[provider].name}: ${error.message}`);
  }
}
