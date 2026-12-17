'use client';
import Link from 'next/link';
import { FaUserFriends, FaBell, FaShoppingCart, FaCoins } from 'react-icons/fa';
import useApi from '@/hooks/useApi';
import { appContent, appResourceHref } from '@/config/app-admin';
import PageTitle from '@/components/dashboard/PageTitle';
import StatCard, { StatGrid } from '@/components/dashboard/StatCard';
import { ColumnChart, DonutChart, ChartTable } from '@/components/dashboard/Charts';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Alert from '@/components/ui/Alert';
import Skeleton from '@/components/ui/Skeleton';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthName = (m) => MONTHS[+m.slice(5, 7) - 1];

const ViewAll = ({ href }) => (
  <Link href={href} className="text-sm font-medium text-primary-600 hover:underline">View all</Link>
);

// Dashboard → Mobile App: numbers from the app's own database
export default function AppOverview() {
  const { data, loading, error } = useApi('/app', { select: (res) => res.data });
  const wait = loading && !data;

  return (
    <>
      <PageTitle title="Mobile App" description="Live numbers from the Android app’s database." />
      <Alert type="error" className="mb-4">{error}</Alert>
      {data?.quizIssues > 0 && (
        <Alert type="warning" className="mb-4">
          {data.quizIssues} quiz questions have a right answer that doesn’t match any option.{' '}
          <Link href={appResourceHref('quiz')} className="font-semibold underline">Review them</Link>
        </Alert>
      )}
      {(wait || data) && (
        <>
          <StatGrid cols={4}>
            <StatCard label="App users" value={data?.users} icon={FaUserFriends} loading={wait} />
            <StatCard label="Can get notifications" value={data?.push} icon={FaBell} tone="amber" loading={wait} hint={data?.users ? `${Math.round((data.push / data.users) * 100)}% of users` : undefined} />
            <StatCard label="Successful purchases" value={data?.purchases.paid} icon={FaShoppingCart} tone="green" loading={wait} hint={data ? `${data.purchases.refunded} refunded` : undefined} />
            <StatCard label="Credits sold" value={data?.purchases.credits} icon={FaCoins} tone="green" loading={wait} />
          </StatGrid>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card title="Purchases by month" action={<ViewAll href="/dashboard/app/purchases" />}>
              {wait ? (
                <Skeleton className="h-56" />
              ) : (
                <>
                  <ColumnChart
                    label="Successful purchases in the last 6 months"
                    data={data.monthlyPurchases.map((m) => ({ key: m.month, tick: monthName(m.month), title: `${monthName(m.month)} ${m.month.slice(0, 4)}`, value: m.count }))}
                  />
                  <ChartTable columns={['Month', 'Purchases']} rows={data.monthlyPurchases.map((m) => [m.month, m.count])} />
                </>
              )}
            </Card>
            <Card title="Feedback by type" action={<ViewAll href="/dashboard/app/feedback" />}>
              {wait ? (
                <Skeleton className="h-56" />
              ) : (
                <DonutChart label="Feedback by type" data={data.feedbackTypes.slice(0, 3).map((f, i) => ({ key: f.type, label: f.type || 'No type', value: f.count, color: `var(--chart-${i + 1})` }))} />
              )}
            </Card>
            <Card title="Latest feedback">
              {wait ? (
                <Skeleton className="h-56" />
              ) : (
                <ul className="divide-y divide-line/5">
                  {data.recentFeedback.map((f) => (
                    <li key={f.id} className="py-2.5 first:pt-0">
                      <p className="line-clamp-2 break-words text-sm text-body">{f.Text}</p>
                      <p className="mt-0.5 text-xs text-subtle">{f.userName || 'Deleted user'} · {f.Type}</p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card title="Latest purchases">
              {wait ? (
                <Skeleton className="h-56" />
              ) : (
                <ul className="divide-y divide-line/5">
                  {data.recentPurchases.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-0">
                      <div className="min-w-0">
                        <p className="truncate text-ink">{p.userName || 'Deleted user'}</p>
                        <p className="text-xs text-subtle">{p.purchaseDate}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-semibold text-ink tabular-nums">{p.How_Much_Point} credits</span>
                        <Badge color={p.Status === 'SUCCESS' ? 'green' : 'red'}>{p.Status.toLowerCase()}</Badge>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <Card title="App content" className="mt-4">
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {appContent.map((c) => (
                <li key={c.slug}>
                  <Link href={appResourceHref(c.slug)} className="flex items-center justify-between gap-2 rounded-lg border border-line/10 px-3 py-2.5 text-sm text-body transition-colors hover:bg-line/5">
                    <span className="min-w-0">{c.label}</span>
                    <span className="font-semibold text-ink tabular-nums">{data ? data.counts[c.slug] : '…'}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </>
  );
}
