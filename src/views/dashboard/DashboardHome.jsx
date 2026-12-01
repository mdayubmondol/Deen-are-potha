'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  FaUsers,
  FaChartLine,
  FaUserPlus,
  FaHandHoldingHeart,
  FaMosque,
  FaCertificate,
  FaPaperPlane,
  FaEnvelope,
  FaEnvelopeOpen,
  FaGlobe,
  FaSignInAlt,
  FaHistory,
  FaCog,
  FaExternalLinkAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaArrowUp,
  FaArrowDown,
} from 'react-icons/fa';
import useApi from '@/hooks/useApi';
import useAuth from '@/hooks/useAuth';
import { formatDate, cn } from '@/lib/utils';
import StatCard, { StatGrid } from '@/components/dashboard/StatCard';
import { ColumnChart, DonutChart, HBarChart, ChartTable } from '@/components/dashboard/Charts';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import Skeleton from '@/components/ui/Skeleton';

const QUICK_LINKS = [
  { href: '/dashboard/fajr', label: 'Fajr Challenge participants', icon: FaMosque },
  { href: '/dashboard/emails', label: 'Send an email / email log', icon: FaPaperPlane },
  { href: '/dashboard/traffic', label: 'Traffic analytics', icon: FaGlobe },
  { href: '/dashboard/login-history', label: 'Recent sign-ins', icon: FaSignInAlt },
  { href: '/dashboard/activity', label: 'User activity', icon: FaHistory },
  { href: '/dashboard/settings', label: 'Site settings', icon: FaCog },
];

const METRICS = [
  { key: 'visitors', label: 'Visitors' },
  { key: 'signups', label: 'Sign-ups' },
  { key: 'aiQuestions', label: 'AI questions' },
  { key: 'fajr', label: 'Fajr trackers' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const ymdDate = (s) => new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10) || 1));
const dayTick = (s) => `${+s.slice(8, 10)} ${MONTHS[+s.slice(5, 7) - 1]}`;
const dayTitle = (s) => `${WEEKDAYS[ymdDate(s).getUTCDay()]}, ${dayTick(s)}`;
const taka = (n) => `৳${Number(n || 0).toLocaleString('en-IN')}`;
const num = (n) => Number(n || 0).toLocaleString('en-US');

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

// Today vs yesterday, with an arrow so direction never relies on colour alone
function Delta({ today, yesterday }) {
  if (!yesterday && !today) return <span className="text-subtle">No visits yet today</span>;
  if (!yesterday) return <span className="text-subtle">First visits today</span>;
  const pct = Math.round(((today - yesterday) / yesterday) * 100);
  const up = pct >= 0;
  const Icon = up ? FaArrowUp : FaArrowDown;
  return (
    <span className={cn('inline-flex items-center gap-1 font-medium', up ? 'text-green-700 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
      <Icon aria-hidden className="text-[10px]" /> {Math.abs(pct)}% {up ? 'more' : 'fewer'} than yesterday
    </span>
  );
}

// Page header: greeting + date on the left, today's visitors and a link to the site on the right
function Header({ name, kpis, loading }) {
  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-line/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-subtle">{formatDate(new Date())}</p>
        <h1 className="mt-1 text-xl sm:text-2xl">
          {greeting()}, {name}
        </h1>
        <p className="mt-1 text-sm text-subtle">Here’s how দীন এর পথে is doing.</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="rounded-lg border border-line/10 bg-surface px-3.5 py-2 shadow-sm">
          <p className="text-xs text-subtle">Visitors today</p>
          {loading ? (
            <Skeleton className="mt-1 h-5 w-28" />
          ) : (
            <p className="flex flex-wrap items-baseline gap-x-2 text-lg font-bold text-ink tabular-nums">
              {num(kpis?.visitors.today)}
              <span className="text-xs font-normal">
                <Delta today={kpis?.visitors.today} yesterday={kpis?.visitors.yesterday} />
              </span>
            </p>
          )}
        </div>
        <Button href="/" target="_blank" rel="noopener noreferrer">
          <FaExternalLinkAlt aria-hidden /> View site
        </Button>
      </div>
    </header>
  );
}

function ChartCard({ title, subtitle, action, children, className }) {
  return (
    <div className={cn('rounded-xl border border-line/10 bg-surface p-4 shadow-sm transition-shadow duration-200 hover:shadow-md sm:p-5', className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-subtle">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function Tabs({ options, value, onChange }) {
  return (
    <div role="tablist" className="flex flex-wrap gap-1 rounded-lg bg-line/5 p-1">
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          role="tab"
          aria-selected={value === o.key}
          onClick={() => onChange(o.key)}
          className={cn('rounded-md px-2.5 py-1 text-xs font-medium', value === o.key ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink')}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const ChartSkeleton = ({ className = 'h-[200px]' }) => <Skeleton className={cn('w-full', className)} rounded="rounded-lg" />;

export default function DashboardHome() {
  const { user } = useAuth();
  const { data, loading, error } = useApi('/stats', { select: (res) => res.data });
  const [metric, setMetric] = useState('visitors');
  const k = data?.kpis;
  const metricLabel = METRICS.find((m) => m.key === metric).label;

  // Axis ticks stay short (day number); the month is added on the first tick and where it changes
  const daily = (data?.daily || []).map((d, i, all) => ({
    key: d.date,
    tick: i === 0 || d.date.slice(5, 7) !== all[i - 1].date.slice(5, 7) ? dayTick(d.date) : String(+d.date.slice(8, 10)),
    title: dayTitle(d.date),
    value: d[metric],
  }));
  const monthly = (data?.monthlyDonations || []).map((m) => ({
    key: m.month,
    tick: MONTHS[+m.month.slice(5, 7) - 1],
    title: `${MONTHS[+m.month.slice(5, 7) - 1]} ${m.month.slice(0, 4)} · ${m.count} donation${m.count === 1 ? '' : 's'}`,
    value: m.amount,
  }));
  const sources = (data?.sources || []).map((s, i) => ({ ...s, color: `var(--chart-${i + 1})` }));
  const emails = k
    ? [
        { key: 'sent', label: 'Delivered', value: k.emails.sent, color: 'var(--status-good)', icon: FaCheckCircle },
        { key: 'failed', label: 'Failed', value: k.emails.failed, color: 'var(--status-critical)', icon: FaTimesCircle },
      ]
    : [];

  return (
    <>
      <Header name={user?.name?.split(' ')[0] || 'admin'} kpis={k} loading={loading} />
      {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}

      <StatGrid>
        <StatCard label="Total visitors" value={k?.visitors.total} icon={FaUsers} loading={loading} hint={k && `${num(k.visitors.last7)} in the last 7 days`} />
        <StatCard label="Registered users" value={k?.users.total} icon={FaUserPlus} tone="green" loading={loading} hint={k && `${k.users.last7} new this week · ${k.users.admins} admins`} />
        <StatCard label="Donations received" value={k?.donations.amount} format={taka} icon={FaHandHoldingHeart} tone="amber" loading={loading} hint={k && `${taka(k.donations.thisMonth)} this month · ${k.donations.count} online`} />
        <StatCard label="Fajr participants" value={k?.fajr.participants} icon={FaMosque} tone="green" loading={loading} hint={k && `${k.fajr.completed} completed 40 days`} />
        <StatCard label="Certificates issued" value={k?.fajr.issued} icon={FaCertificate} tone="amber" loading={loading} hint={k && `${k.fajr.requested} waiting for review`} />
        <StatCard label="Emails sent" value={k?.emails.sent} icon={FaPaperPlane} loading={loading} hint={k && `${k.emails.failed} failed`} />
        <StatCard label="Contact messages" value={k?.messages.total} icon={FaEnvelope} tone="red" loading={loading} hint={k && `${k.messages.unread} unread`} />
        <StatCard label="Deen AI questions" value={k?.aiQuestions.total} icon={FaChartLine} tone="gray" loading={loading} hint={k && `${k.aiQuestions.last7} in the last 7 days`} />
      </StatGrid>

      <div className="stagger mb-6 grid gap-6 lg:grid-cols-3">
        <ChartCard
          className="lg:col-span-2"
          title={`${metricLabel} per day`}
          subtitle={`Last 14 days${data?.timeZone ? ` · ${data.timeZone}` : ''}`}
          action={<Tabs options={METRICS} value={metric} onChange={setMetric} />}
        >
          {loading ? (
            <ChartSkeleton className="h-[220px]" />
          ) : (
            <>
              <ColumnChart key={metric} data={daily} height={220} label={`${metricLabel} per day, last 14 days`} />
              <ChartTable columns={['Day', metricLabel]} rows={daily.map((d) => [d.title, num(d.value)])} />
            </>
          )}
        </ChartCard>
        <ChartCard title="Where visitors come from" subtitle="All time">
          {loading ? (
            <ChartSkeleton className="h-[170px]" />
          ) : (
            <>
              <DonutChart data={sources} centerLabel="visits" label="Traffic sources" />
              <ChartTable columns={['Source', 'Visits']} rows={sources.map((s) => [s.label, num(s.value)])} />
            </>
          )}
        </ChartCard>
      </div>

      <div className="stagger mb-6 grid gap-6 lg:grid-cols-3">
        <ChartCard title="Online donations" subtitle="Paid, last 6 months">
          {loading ? (
            <ChartSkeleton />
          ) : (
            <>
              <ColumnChart data={monthly} format={taka} height={180} label="Online donations per month" emptyText="No online donations yet" />
              <ChartTable columns={['Month', 'Amount']} rows={monthly.map((m) => [m.title, taka(m.value)])} />
            </>
          )}
        </ChartCard>
        <ChartCard title="Fajr Challenge progress" subtitle="Participants by days prayed" action={<Button href="/dashboard/fajr" variant="ghost" size="sm">Open</Button>}>
          {loading ? <ChartSkeleton /> : <HBarChart items={data?.fajrProgress || []} emptyText="No participants yet" />}
        </ChartCard>
        <ChartCard title="Email delivery" subtitle="Every email the site sent" action={<Button href="/dashboard/emails" variant="ghost" size="sm">Log</Button>}>
          {loading ? (
            <ChartSkeleton className="h-[170px]" />
          ) : (
            <DonutChart
              data={emails}
              centerLabel="emails"
              label="Email delivery"
              legendIcon={(d) => <d.icon aria-hidden className="shrink-0" style={{ color: d.color }} />}
            />
          )}
        </ChartCard>
      </div>

      <div className="stagger grid gap-6 lg:grid-cols-3">
        <ChartCard title="Top countries" subtitle="All-time visits">
          {loading ? <ChartSkeleton /> : <HBarChart items={data?.countries || []} emptyText="No visits yet" />}
        </ChartCard>
        <Card title="Latest messages" action={<Button href="/contact" variant="ghost" size="sm">Contact page</Button>}>
          {data?.recentMessages?.length ? (
            <ul className="divide-y divide-line/5">
              {data.recentMessages.map((m) => (
                <li key={m._id} className="py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-semibold text-ink">{m.fullName}</p>
                    <span className="shrink-0 text-xs text-subtle">{formatDate(m.createdAt, true)}</span>
                  </div>
                  <a href={`mailto:${m.email}`} className="text-xs text-primary-600 hover:underline dark:text-primary-400">{m.email}</a>
                  {m.subject && <p className="mt-1 text-sm text-body">{m.subject}</p>}
                  <p className="mt-0.5 line-clamp-2 text-sm text-muted">{m.message}</p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={FaEnvelopeOpen} title={loading ? 'Loading…' : 'No messages yet'} description="Messages sent from the Contact page appear here." />
          )}
        </Card>
        <Card title="Quick actions">
          <ul className="grid gap-2">
            {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="group flex items-center gap-3 rounded-lg border border-line/10 px-3 py-2.5 text-sm font-medium text-body transition hover:-translate-y-0.5 hover:border-primary-300 hover:text-primary-700 hover:shadow-sm dark:hover:text-primary-300"
                >
                  <span className="rounded-md bg-primary-50 p-2 text-primary-600 transition group-hover:scale-110 dark:bg-primary-500/15 dark:text-primary-300">
                    <Icon aria-hidden />
                  </span>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
