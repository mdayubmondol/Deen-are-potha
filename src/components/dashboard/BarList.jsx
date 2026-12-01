'use client';
import { HBarChart } from '@/components/dashboard/Charts';

// Horizontal bar list — e.g. traffic sources or top countries. items = [{ label, value }]
export default function BarList({ items = [], emptyText = 'No data yet' }) {
  return <HBarChart items={items} emptyText={emptyText} />;
}
