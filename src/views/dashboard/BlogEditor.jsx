'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaBold, FaHeading, FaImage, FaListUl, FaQuoteRight, FaTrash, FaUpload, FaLink } from 'react-icons/fa';
import useApi from '@/hooks/useApi';
import { apiSecure, apiError } from '@/lib/api-client';
import PageTitle from '@/components/dashboard/PageTitle';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import { Input, Textarea, Select } from '@/components/forms/FormField';
import { FormSkeleton } from '@/components/loading/PageSkeletons';
import BlogContent from '@/components/deen/BlogContent';

const EMPTY = { title: '', slug: '', category: '', author: '', excerpt: '', coverImage: '', content: '', status: 'draft', featured: false };
const CATEGORIES = ['', 'ইসলামিক জ্ঞান', 'নামাজ', 'রমজান', 'যাকাত ও দান', 'হাদিস', 'পরিবার', 'সমাজসেবা', 'ঘোষণা'];

async function uploadImage(file) {
  const body = new FormData();
  body.append('file', file);
  const res = await apiSecure.post('/media', body);
  return res.data.data.url;
}

function Toolbar({ onWrap, onLine, onImage, uploading }) {
  const btn = 'flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-line/10 hover:text-ink';
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-t-lg border border-b-0 border-line/20 bg-canvas px-2 py-1">
      <button type="button" className={btn} title="Heading" onClick={() => onLine('## ')}><FaHeading /></button>
      <button type="button" className={btn} title="Bold" onClick={() => onWrap('**', '**')}><FaBold /></button>
      <button type="button" className={btn} title="List item" onClick={() => onLine('- ')}><FaListUl /></button>
      <button type="button" className={btn} title="Quote" onClick={() => onLine('> ')}><FaQuoteRight /></button>
      <button type="button" className={btn} title="Link" onClick={() => onWrap('[', '](https://)')}><FaLink /></button>
      <label className={`${btn} cursor-pointer`} title="Upload image into the post">
        <FaImage />
        <input type="file" accept="image/*" multiple className="hidden" onChange={onImage} disabled={uploading} />
      </label>
      {uploading && <span className="ml-2 text-xs text-subtle">Uploading…</span>}
      <span className="ml-auto hidden text-xs text-subtle sm:inline">Blank line = new paragraph</span>
    </div>
  );
}

function Editor({ initial, id }) {
  const router = useRouter();
  const contentRef = useRef(null);
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const [tab, setTab] = useState('write');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  // Insert text at the cursor in the content box
  function edit(transform) {
    const el = contentRef.current;
    const start = el?.selectionStart ?? form.content.length;
    const end = el?.selectionEnd ?? form.content.length;
    const { text, cursor } = transform(form.content, start, end);
    setForm((f) => ({ ...f, content: text }));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(cursor, cursor);
    });
  }
  const wrap = (before, after) =>
    edit((t, s, e) => ({ text: t.slice(0, s) + before + t.slice(s, e) + after + t.slice(e), cursor: e + before.length + after.length }));
  const line = (prefix) =>
    edit((t, s) => {
      const lineStart = t.lastIndexOf('\n', s - 1) + 1;
      return { text: t.slice(0, lineStart) + prefix + t.slice(lineStart), cursor: s + prefix.length };
    });

  async function insertImages(e) {
    const files = [...e.target.files];
    e.target.value = '';
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = await Promise.all(files.map(uploadImage));
      const block = `\n\n${urls.map((u) => `![](${u})`).join('\n')}\n\n`;
      edit((t, s) => ({ text: t.slice(0, s) + block + t.slice(s), cursor: s + block.length }));
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Upload failed.') });
    } finally {
      setUploading(false);
    }
  }

  async function uploadCover(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setForm((f) => ({ ...f, coverImage: url }));
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Upload failed.') });
    } finally {
      setUploading(false);
    }
  }

  async function save(e, nextStatus) {
    e?.preventDefault();
    setSaving(true);
    setStatus({ type: '', message: '' });
    const body = { ...form, status: nextStatus || form.status };
    try {
      const res = id ? await apiSecure.put(`/blogs/${id}`, body) : await apiSecure.post('/blogs', body);
      const saved = res.data.data;
      setForm((f) => ({ ...f, ...saved }));
      setStatus({ type: 'success', message: res.data.message });
      if (!id) router.replace(`/dashboard/blogs/${saved._id}`);
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not save the post.') });
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete “${form.title}”? This cannot be undone.`)) return;
    try {
      await apiSecure.delete(`/blogs/${id}`);
      router.push('/dashboard/blogs');
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not delete the post.') });
    }
  }

  return (
    <form onSubmit={save} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <Alert type={status.type || 'info'}>{status.message}</Alert>
        <Card>
          <div className="space-y-4">
            <Input label="Title" name="title" value={form.title} onChange={set('title')} required placeholder="পোস্টের শিরোনাম" />
            <Textarea label="Short summary (optional)" name="excerpt" rows={2} value={form.excerpt} onChange={set('excerpt')} placeholder="Left empty → the first lines of the post are used" />
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-medium text-body">Content <span className="text-red-500">*</span></span>
                <div className="flex gap-1 text-xs">
                  {['write', 'preview'].map((t) => (
                    <button key={t} type="button" onClick={() => setTab(t)} className={`rounded px-2 py-1 capitalize ${tab === t ? 'bg-primary-600 text-white' : 'text-muted hover:bg-line/5'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              {tab === 'write' ? (
                <>
                  <Toolbar onWrap={wrap} onLine={line} onImage={insertImages} uploading={uploading} />
                  <textarea
                    ref={contentRef}
                    value={form.content}
                    onChange={set('content')}
                    rows={22}
                    required
                    placeholder={'প্রথম অনুচ্ছেদ…\n\n## উপশিরোনাম\nআরও লেখা…\n\n![ছবির বিবরণ](https://…)'}
                    className="w-full rounded-b-lg border border-line/20 bg-surface px-3 py-2 font-bangla text-sm leading-7 text-ink focus:border-primary-500 focus:outline-none"
                  />
                </>
              ) : (
                <div className="min-h-[300px] rounded-lg border border-line/20 bg-surface p-5">
                  {form.content ? <BlogContent content={form.content} /> : <p className="text-sm text-subtle">Nothing to preview yet.</p>}
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <Card title="Publish">
          <div className="space-y-4">
            <Select
              label="Status"
              name="status"
              value={form.status}
              onChange={set('status')}
              options={[{ value: 'draft', label: 'Draft (hidden)' }, { value: 'published', label: 'Published' }]}
            />
            <label className="flex items-center gap-2 text-sm text-body">
              <input type="checkbox" checked={form.featured} onChange={set('featured')} className="h-4 w-4 accent-primary-600" />
              Featured (shown first on /blog)
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={saving || uploading}>{saving ? 'Saving…' : 'Save'}</Button>
              {form.status !== 'published' && (
                <Button variant="secondary" disabled={saving || uploading} onClick={(e) => save(e, 'published')}>Save &amp; publish</Button>
              )}
            </div>
            {id && form.status === 'published' && form.slug && (
              <a href={`/blog/${form.slug}`} target="_blank" rel="noreferrer" className="block text-sm text-primary-600 hover:underline">
                View post →
              </a>
            )}
          </div>
        </Card>

        <Card title="Cover image">
          {form.coverImage && (
            // eslint-disable-next-line @next/next/no-img-element -- preview of any URL
            <img src={form.coverImage} alt="" className="mb-3 aspect-video w-full rounded-lg object-cover" />
          )}
          <Input name="coverImage" value={form.coverImage} onChange={set('coverImage')} placeholder="https://… or upload" />
          <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line/20 px-3 py-1.5 text-sm text-body hover:bg-line/5">
            <FaUpload aria-hidden /> Upload image
            <input type="file" accept="image/*" className="hidden" onChange={uploadCover} disabled={uploading} />
          </label>
          <p className="mt-1 text-xs text-subtle">JPG, PNG or WebP, up to 2 MB.</p>
        </Card>

        <Card title="Details">
          <div className="space-y-4">
            <Select label="Category" name="category" value={form.category} onChange={set('category')} options={CATEGORIES.map((c) => ({ value: c, label: c || '— None —' }))} />
            <Input label="Author" name="author" value={form.author} onChange={set('author')} placeholder="Defaults to your name" />
            <Input label="URL slug" name="slug" value={form.slug} onChange={set('slug')} placeholder="Made from the title" />
          </div>
        </Card>

        {id && (
          <Button variant="danger" onClick={remove} className="w-full">
            <FaTrash aria-hidden /> Delete post
          </Button>
        )}
      </div>
    </form>
  );
}

export default function BlogEditor({ id }) {
  const { data, loading, error } = useApi(id ? `/blogs/${id}` : null, { select: (res) => res.data });
  return (
    <>
      <PageTitle title={id ? 'Edit post' : 'New post'} actions={<Button href="/dashboard/blogs" variant="secondary">← All posts</Button>} />
      {id && loading ? (
        <FormSkeleton />
      ) : id && error ? (
        <Alert type="error">{error}</Alert>
      ) : (
        <Editor key={data?._id || 'new'} id={id} initial={data || EMPTY} />
      )}
    </>
  );
}
