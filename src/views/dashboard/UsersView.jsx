'use client';
import { useState } from 'react';
import { FaPlus, FaTrash, FaUpload } from 'react-icons/fa';
import useApi from '@/hooks/useApi';
import { apiSecure, apiError } from '@/lib/api-client';
import { formatDate } from '@/lib/utils';
import PageTitle from '@/components/dashboard/PageTitle';
import DataTable from '@/components/dashboard/DataTable';
import Pagination from '@/components/dashboard/Pagination';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import { Input, Select } from '@/components/forms/FormField';
import Modal from '@/components/deen/Modal';
import { Avatar } from '@/components/layout/AccountMenu';
import useAuth from '@/hooks/useAuth';

const EMPTY = { name: '', mobile: '', email: '', password: '', photo: '', role: 'user', status: 'active' };

// Create (user = null) or edit a user
function UserForm({ user, onClose, onSaved }) {
  const editing = Boolean(user?._id);
  const [form, setForm] = useState(editing ? { ...EMPTY, ...user, password: '' } : EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function upload(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const res = await apiSecure.post('/media', body);
      setForm((f) => ({ ...f, photo: res.data.data.url }));
    } catch (err) {
      setError(apiError(err, 'Upload failed.'));
    } finally {
      setBusy(false);
    }
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = { name: form.name, mobile: form.mobile, email: form.email, photo: form.photo, role: form.role, status: form.status };
      if (form.password) body.password = form.password;
      if (editing) await apiSecure.put(`/users/${user._id}`, body);
      else await apiSecure.post('/users', body);
      onSaved();
    } catch (err) {
      setError(apiError(err, 'Could not save the user.'));
      setBusy(false);
    }
  }

  return (
    <Modal title={editing ? 'Edit user' : 'Add user'} onClose={onClose} className="max-w-lg">
      <h2 className="pr-8 text-xl font-bold text-ink">{editing ? 'Edit user' : 'Add user'}</h2>
      <form onSubmit={save} className="mt-5 space-y-4">
        <Alert type="error">{error}</Alert>
        <div className="flex items-center gap-4">
          <Avatar user={form} size={64} />
          <div className="space-y-1">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line/20 px-3 py-1.5 text-sm text-body hover:bg-line/5">
              <FaUpload aria-hidden /> {busy ? 'Please wait…' : 'Upload photo'}
              <input type="file" accept="image/*" className="hidden" onChange={upload} disabled={busy} />
            </label>
            {form.photo && (
              <button type="button" onClick={() => setForm((f) => ({ ...f, photo: '' }))} className="block text-xs text-red-600 hover:underline">
                Remove photo
              </button>
            )}
          </div>
        </div>
        <Input label="Full name" name="name" value={form.name} onChange={set('name')} required maxLength={120} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Mobile number" name="mobile" value={form.mobile} onChange={set('mobile')} placeholder="01XXXXXXXXX" inputMode="tel" />
          <Input label="Email" name="email" type="email" value={form.email} onChange={set('email')} required />
        </div>
        <Input
          label={editing ? 'New password (leave empty to keep)' : 'Password'}
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={set('password')}
          minLength={8}
          required={!editing}
          placeholder="At least 8 characters"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Role" name="role" value={form.role} onChange={set('role')} options={[{ value: 'user', label: 'User' }, { value: 'admin', label: 'Admin' }]} />
          <Select label="Status" name="status" value={form.status} onChange={set('status')} options={[{ value: 'active', label: 'Active' }, { value: 'suspended', label: 'Suspended' }]} />
        </div>
        <p className="text-xs text-subtle">Admins can open this dashboard. Users can sign in with their email or mobile number and manage their own profile.</p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create user'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function UsersView() {
  const { user: me } = useAuth();
  const [page, setPage] = useState(1);
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, user = edit
  const [status, setStatus] = useState({ type: '', message: '' });
  const query = new URLSearchParams({ page: String(page), role, search }).toString();
  const { data, loading, error, reload } = useApi(`/users?${query}`, { select: (res) => res.data });

  async function remove(user) {
    if (!window.confirm(`Delete ${user.name}? This cannot be undone.`)) return;
    try {
      await apiSecure.delete(`/users/${user._id}`);
      setStatus({ type: 'success', message: `${user.name} was deleted.` });
      reload();
    } catch (err) {
      setStatus({ type: 'error', message: apiError(err, 'Could not delete the user.') });
    }
  }

  const columns = [
    {
      key: 'name',
      header: 'User',
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar user={row} size={36} />
          <div className="min-w-0">
            <p className="truncate font-medium text-ink">{row.name}</p>
            <p className="truncate text-xs text-subtle">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'mobile', header: 'Mobile', render: (row) => row.mobile || '—' },
    { key: 'role', header: 'Role', render: (row) => <Badge color={row.role === 'admin' ? 'blue' : 'gray'}>{row.role}</Badge> },
    { key: 'status', header: 'Status', render: (row) => <Badge color={row.status === 'active' ? 'green' : 'red'}>{row.status}</Badge> },
    { key: 'lastLoginAt', header: 'Last sign-in', render: (row) => formatDate(row.lastLoginAt, true), hideOnMobile: true },
    {
      key: 'actions',
      header: '',
      render: (row) =>
        row._id !== me?._id && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              remove(row);
            }}
            aria-label={`Delete ${row.name}`}
            className="rounded-md p-2 text-muted hover:bg-red-500/10 hover:text-red-600"
          >
            <FaTrash />
          </button>
        ),
    },
  ];

  return (
    <>
      <PageTitle
        title="Users"
        description="Create admins and users, change roles, reset passwords or suspend accounts."
        actions={
          <Button onClick={() => setEditing({})}>
            <FaPlus aria-hidden /> Add user
          </Button>
        }
      />
      <Alert type={status.type || 'info'} className="mb-4">{status.message}</Alert>
      <Card className="p-0">
        <div className="flex flex-col gap-3 border-b border-line/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-1">
            {[
              ['', 'All'],
              ['admin', 'Admins'],
              ['user', 'Users'],
            ].map(([value, label]) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setRole(value);
                  setPage(1);
                }}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${role === value ? 'bg-primary-600 text-white' : 'text-muted hover:bg-line/5'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, mobile…"
            className="w-full rounded-lg border border-line/20 bg-surface px-3 py-2 text-sm text-ink sm:w-64"
          />
        </div>
        {error && <p className="px-4 py-3 text-sm text-red-600">{error}</p>}
        <DataTable columns={columns} rows={data?.items || []} loading={loading} onRowClick={(row) => setEditing(row)} emptyTitle="No users found" />
        <Pagination page={page} pageCount={data?.pageCount || 1} onChange={setPage} />
      </Card>
      {editing && (
        <UserForm
          user={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            setStatus({ type: 'success', message: 'User saved.' });
            reload();
          }}
        />
      )}
    </>
  );
}
