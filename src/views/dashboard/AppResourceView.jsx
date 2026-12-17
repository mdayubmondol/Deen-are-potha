'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaPlus, FaTrash, FaUpload, FaBell, FaReply } from 'react-icons/fa';
import useApi from '@/hooks/useApi';
import { apiSecure, apiError } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { getAppResource, appContent, appResourceHref, can, validateAppRow } from '@/config/app-admin';
import PageTitle from '@/components/dashboard/PageTitle';
import DataTable from '@/components/dashboard/DataTable';
import FilterBar from '@/components/dashboard/FilterBar';
import Pagination from '@/components/dashboard/Pagination';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Modal from '@/components/deen/Modal';
import { Input, Textarea, Select } from '@/components/forms/FormField';

const STATUS_COLORS = { SUCCESS: 'green', REFUNDED: 'red' };
const num = (n) => Number(n || 0).toLocaleString('en-US');

function Thumb({ src, className }) {
  // eslint-disable-next-line @next/next/no-img-element -- app images are hosted on other sites
  return <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" className={cn('rounded-lg border border-line/10 bg-line/5 object-cover', className)} />;
}

function Cell({ field, value }) {
  if (!value) return <span className="text-faint">—</span>;
  if (field.type === 'image') return <Thumb src={value} className="h-14 w-20" />;
  if (field.type === 'number') return <span className="tabular-nums">{num(value)}</span>;
  if (field.filter) return <Badge color={STATUS_COLORS[value] || 'blue'} className="normal-case">{field.options.find((o) => o.value === value)?.label || value}</Badge>;
  return <span dir={field.rtl ? 'rtl' : undefined} className={cn('line-clamp-2 max-w-md break-words', field.rtl && 'arabic text-base')}>{value}</span>;
}

// Upload to the website's own image storage. The app needs a public address, so not from localhost.
function ImageField({ field, value, onChange, onError }) {
  const [busy, setBusy] = useState(false);

  async function upload(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (['localhost', '127.0.0.1'].includes(window.location.hostname)) {
      onError('Uploads only work on the live website: the app can’t open an image stored at “localhost”. Paste an image link instead.');
      return;
    }
    setBusy(true);
    onError('');
    try {
      const body = new FormData();
      body.append('file', file);
      const res = await apiSecure.post('/media', body);
      onChange(`${window.location.origin}${res.data.data.url}`);
    } catch (err) {
      onError(apiError(err, 'Could not upload the image.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <Input label={`${field.label} link`} name={field.key} type="url" value={value} onChange={(e) => onChange(e.target.value)} required={field.required} maxLength={field.max} placeholder="https://…" />
      <label className={cn('inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line/20 bg-surface px-3 py-1.5 text-sm font-medium text-body hover:bg-line/5', busy && 'pointer-events-none opacity-60')}>
        <FaUpload aria-hidden /> {busy ? 'Uploading…' : 'Upload image (max 2 MB)'}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={upload} disabled={busy} />
      </label>
      {/^https?:\/\//.test(value) && <Thumb src={value} className="block max-h-60 w-auto" />}
    </div>
  );
}

function FormControl({ field, values, set, onError }) {
  const value = values[field.key];
  const props = { label: field.label, name: field.key, value, required: field.required, onChange: (e) => set(field.key, e.target.value) };

  if (field.type === 'image') return <ImageField field={field} value={value} onChange={(v) => set(field.key, v)} onError={onError} />;
  if (field.type === 'select') {
    const options = field.oneOf ? [...new Set(field.oneOf.map((k) => values[k].trim()).filter(Boolean))].map((v) => ({ value: v, label: v })) : field.options;
    // Keep showing a stored value that isn't one of the choices, so it isn't changed by accident
    const known = !value || options.some((o) => o.value === value);
    return <Select {...props} options={[{ value: '', label: 'Choose…' }, ...(known ? [] : [{ value, label: `${value} (not in the list)` }]), ...options]} />;
  }
  return (
    <div>
      {field.type === 'textarea' ? (
        <Textarea {...props} rows={4} maxLength={field.max} dir={field.rtl ? 'rtl' : undefined} className={field.rtl ? 'arabic text-lg' : undefined} />
      ) : (
        <Input {...props} maxLength={field.max} dir={field.rtl ? 'rtl' : undefined} inputMode={field.type === 'number' ? 'decimal' : undefined} className={field.rtl ? 'arabic text-lg' : undefined} />
      )}
      <p className="mt-1 flex justify-between gap-3 text-xs text-faint">
        <span>{field.help}</span>
        {field.type === 'textarea' && <span className="tabular-nums">{[...value].length}/{field.max}</span>}
      </p>
    </div>
  );
}

// Add / edit / view one row. row = null → new
function Editor({ slug, resource, row, onClose, onSaved, onDelete }) {
  const editable = row ? can.update(resource) : true;
  const [values, setValues] = useState(() => Object.fromEntries(resource.fields.map((f) => [f.key, (row?.[f.key] ?? '').trim()])));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (key, value) => setValues((v) => ({ ...v, [key]: value }));
  const title = row ? `${resource.label} #${row.id}` : `New ${resource.item}`;

  async function save(e) {
    e.preventDefault();
    const clean = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]));
    // Includes fields where only hidden spaces or line breaks were trimmed, so saving cleans them up
    const changed = resource.fields.filter((f) => !f.readOnly && clean[f.key] !== (row?.[f.key] ?? '')).map((f) => f.key);
    if (row && !changed.length) return onClose();
    const problem = validateAppRow(resource, clean, row ? changed : undefined);
    if (problem) return setError(problem);
    setBusy(true);
    setError('');
    try {
      const pick = (from) => Object.fromEntries(changed.map((k) => [k, from[k]]));
      const res = row
        ? await apiSecure.put(`/app/${slug}/${row.id}`, { changes: pick(clean), original: pick(row) })
        : await apiSecure.post(`/app/${slug}`, { values: clean });
      onSaved(res.data.message);
    } catch (err) {
      setError(apiError(err, 'Could not save.'));
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose} className="max-w-2xl">
      <h2 className="pr-10 text-xl font-bold text-ink">{title}</h2>
      {row && resource.userColumn && (
        <p className="mt-1 text-sm text-subtle">
          {row.userName || 'Deleted user'} {row.userEmail && `· ${row.userEmail}`} · user #{row.userId}
        </p>
      )}
      <form onSubmit={save} className="mt-5 space-y-4">
        {resource.fields.map((f) =>
          editable && !f.readOnly ? (
            <FormControl key={f.key} field={f} values={values} set={set} onError={setError} />
          ) : (
            <div key={f.key}>
              <p className="text-xs text-subtle">{f.label}</p>
              <p className="whitespace-pre-wrap break-words text-sm text-body">{row?.[f.key] || '—'}</p>
            </div>
          )
        )}
        <Alert type="error">{error}</Alert>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/10 pt-4">
          <div>
            {row && can.remove(resource) && (
              <Button variant="ghost" className="text-red-600" onClick={() => onDelete(row)} disabled={busy}>
                <FaTrash aria-hidden /> Delete
              </Button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {slug === 'feedback' && row.userEmail && (
              <a href={`mailto:${row.userEmail}`} className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
                <FaReply aria-hidden /> Reply by email
              </a>
            )}
            <Button variant="secondary" onClick={onClose}>{editable ? 'Cancel' : 'Close'}</Button>
            {editable && <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button>}
          </div>
        </div>
      </form>
    </Modal>
  );
}

function ContentTabs({ slug }) {
  return (
    <nav aria-label="App content" className="mb-4 flex flex-wrap gap-1.5">
      {appContent.map((c) => (
        <Link
          key={c.slug}
          href={appResourceHref(c.slug)}
          aria-current={c.slug === slug ? 'page' : undefined}
          className={cn(
            'rounded-full border px-3 py-1.5 text-sm font-medium transition-colors',
            c.slug === slug ? 'border-primary-600 bg-primary-600 text-white' : 'border-line/15 bg-surface text-muted hover:bg-line/5 hover:text-ink'
          )}
        >
          {c.label}
        </Link>
      ))}
    </nav>
  );
}

// Dashboard → Mobile App: one table of the app's database, driven by config/app-admin.js
export default function AppResourceView({ slug }) {
  const resource = getAppResource(slug);
  const filterField = resource.fields.find((f) => f.filter);
  const [page, setPage] = useState(1);
  const [typed, setTyped] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [sort, setSort] = useState('');
  const [flagged, setFlagged] = useState(false);
  const [editing, setEditing] = useState(undefined); // undefined = closed, null = new row
  const [status, setStatus] = useState({ type: '', message: '' });
  const query = new URLSearchParams({ page: String(page), search, filter, sort, ...(flagged && { flagged: '1' }) }).toString();
  const { data, loading, error, reload } = useApi(`/app/${slug}?${query}`, { select: (res) => res.data });
  const close = () => setEditing(undefined);

  // Search once typing pauses: the database is on another server
  useEffect(() => {
    const id = setTimeout(() => {
      setSearch(typed);
      setPage(1);
    }, 350);
    return () => clearTimeout(id);
  }, [typed]);

  const change = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  async function remove(row) {
    const extra = slug === 'users' ? ' Their points and coins are lost and they can no longer sign in to the app.' : '';
    if (!window.confirm(`Delete ${resource.item} #${row.id} from the live app?${extra} This cannot be undone.`)) return;
    try {
      await apiSecure.delete(`/app/${slug}/${row.id}`);
      setStatus({ type: 'success', message: 'Deleted.' });
      // The last row of the last page is gone: step back
      if (data?.items.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not delete.') });
    }
    close();
  }

  const listFields = (resource.list || resource.fields.map((f) => f.key)).map((key) => resource.fields.find((f) => f.key === key));
  const columns = listFields.map((f) => ({ key: f.key, header: f.label, render: (row) => <Cell field={f} value={row[f.key]} /> }));
  if (resource.userColumn) {
    columns.splice(1, 0, {
      key: 'userName',
      header: 'User',
      render: (row) => (
        <div className="min-w-0">
          <p className="text-ink">{row.userName || 'Deleted user'}</p>
          <p className="break-all text-xs text-subtle">{row.userEmail || `#${row.userId}`}</p>
        </div>
      ),
    });
  }
  if (slug === 'users') {
    columns.push({ key: 'hasPush', header: 'Push', render: (row) => (row.hasPush ? <FaBell className="text-green-600" aria-label="Has a notification token" /> : <span className="text-faint">—</span>) });
  }
  columns.push({ key: 'id', header: 'ID', hideOnMobile: true, render: (row) => <span className="text-xs text-subtle">#{row.id}</span> });

  const filters = [];
  if (filterField) {
    filters.push({ key: filterField.label, value: filter, onChange: change(setFilter), options: [{ value: '', label: `${filterField.label}: all` }, ...filterField.options] });
  }
  if (resource.sorts) filters.push({ key: 'Sort', value: sort, onChange: change(setSort), options: resource.sorts });

  return (
    <>
      <PageTitle
        title={resource.group === 'people' ? resource.label : 'App Content'}
        description={resource.readOnly ? 'From the live mobile app database. View only.' : 'From the live mobile app database. Changes here change the app’s data right away.'}
        actions={
          can.create(resource) && (
            <Button onClick={() => setEditing(null)}>
              <FaPlus aria-hidden /> Add {resource.item}
            </Button>
          )
        }
      />
      {resource.group !== 'people' && <ContentTabs slug={slug} />}
      <Alert type={status.type || 'info'} className="mb-4">{status.message}</Alert>
      {(flagged || data?.flagged > 0) && (
        <Alert type="warning" className="mb-4">
          <p><b>{resource.flag.label}: {data?.flagged ?? '…'}</b></p>
          <p className="mt-0.5">{resource.flag.hint}</p>
          <button type="button" onClick={() => change(setFlagged)(!flagged)} className="mt-2 font-semibold underline">
            {flagged ? 'Show all' : 'Show only these'}
          </button>
        </Alert>
      )}
      <Card className="p-0">
        <FilterBar search={typed} onSearch={setTyped} placeholder={`Search ${resource.label.toLowerCase()}…`} filters={filters} />
        {error && <p className="px-4 py-3 text-sm text-red-600">{error}</p>}
        {data && <p className="px-4 pt-3 text-xs text-subtle">{num(data.total)} {data.total === 1 ? 'row' : 'rows'}</p>}
        {(!error || data) && <DataTable columns={columns} rows={data?.items || []} rowKey="id" loading={loading} onRowClick={setEditing} emptyTitle="Nothing here" emptyDescription={search || filter || flagged ? 'Try another search or filter.' : undefined} />}
        <Pagination page={page} pageCount={data?.pageCount || 1} onChange={setPage} />
      </Card>
      {editing !== undefined && (
        <Editor
          key={editing?.id ?? 'new'}
          slug={slug}
          resource={resource}
          row={editing}
          onClose={close}
          onDelete={remove}
          onSaved={(message) => {
            close();
            setStatus({ type: 'success', message });
            reload();
          }}
        />
      )}
    </>
  );
}
