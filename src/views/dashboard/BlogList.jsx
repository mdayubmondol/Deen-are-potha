'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaPlus, FaExternalLinkAlt, FaStar } from 'react-icons/fa';
import useApi from '@/hooks/useApi';
import { formatDate } from '@/lib/utils';
import PageTitle from '@/components/dashboard/PageTitle';
import DataTable from '@/components/dashboard/DataTable';
import Pagination from '@/components/dashboard/Pagination';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Drafts' },
];

export default function BlogList() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const query = new URLSearchParams({ page: String(page), status, search }).toString();
  const { data, loading, error } = useApi(`/blogs?${query}`, { select: (res) => res.data });

  const columns = [
    {
      key: 'title',
      header: 'Title',
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin thumbnails can be any external URL
            <img src={row.coverImage} alt="" className="h-10 w-14 shrink-0 rounded object-cover" />
          ) : (
            <span className="h-10 w-14 shrink-0 rounded bg-surface-2" />
          )}
          <div className="min-w-0">
            <p className="line-clamp-2 font-medium text-ink">
              {row.featured && <FaStar className="mr-1 inline text-amber-500" aria-label="Featured" />}
              {row.title}
            </p>
            {row.category && <p className="text-xs text-subtle">{row.category}</p>}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <Badge color={row.status === 'published' ? 'green' : 'amber'}>{row.status}</Badge>,
    },
    { key: 'views', header: 'Views' },
    { key: 'publishedAt', header: 'Published', render: (row) => formatDate(row.publishedAt) },
    { key: 'updatedAt', header: 'Updated', render: (row) => formatDate(row.updatedAt, true), hideOnMobile: true },
    {
      key: 'link',
      header: '',
      render: (row) =>
        row.status === 'published' && (
          <Link href={`/blog/${row.slug}`} target="_blank" onClick={(e) => e.stopPropagation()} className="text-primary-600 hover:underline" aria-label="View on site">
            <FaExternalLinkAlt />
          </Link>
        ),
    },
  ];

  return (
    <>
      <PageTitle
        title="Blog Posts"
        description="Write and publish posts for the public blog (/blog)."
        actions={
          <Button href="/dashboard/blogs/new">
            <FaPlus aria-hidden /> New post
          </Button>
        }
      />
      <Card className="p-0">
        <div className="flex flex-col gap-3 border-b border-line/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-1">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setStatus(tab.value);
                  setPage(1);
                }}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${status === tab.value ? 'bg-primary-600 text-white' : 'text-muted hover:bg-line/5'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search titles…"
            className="w-full rounded-lg border border-line/20 bg-surface px-3 py-2 text-sm text-ink sm:w-64"
          />
        </div>
        {error && <p className="px-4 py-3 text-sm text-red-600">{error}</p>}
        <DataTable
          columns={columns}
          rows={data?.items || []}
          loading={loading}
          onRowClick={(row) => router.push(`/dashboard/blogs/${row._id}`)}
          emptyTitle="No posts yet"
          emptyDescription="Click “New post” to write the first one."
        />
        <Pagination page={page} pageCount={data?.pageCount || 1} onChange={setPage} />
      </Card>
    </>
  );
}
