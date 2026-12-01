'use client';
import { useEffect, useId, useState } from 'react';
import { cn } from '@/lib/utils';

// Lightweight SVG/HTML charts for the dashboard (no chart library).
// Colours come from CSS variables in globals.css (--chart-bar, --chart-1…3, --status-*), validated for
// colour-blind separation in light and dark mode. Every chart has hover tooltips and a table view.

const fmt = (n) => Number(n || 0).toLocaleString('en-US');

// True one frame after mount, so marks can animate from zero
function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return mounted;
}

// Round the axis top up to a clean number with 4 even steps
function niceScale(max) {
  if (max <= 0) return { top: 4, step: 1 };
  const rough = max / 4;
  const pow = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= rough);
  return { top: step * 4, step };
}

const compact = (n) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${+(n / 1e3).toFixed(1)}K` : fmt(n));

/** Table view of any chart: rows = [[label, value], …] */
export function ChartTable({ columns, rows }) {
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer select-none text-xs font-medium text-subtle hover:text-body">Show as table</summary>
      <div className="mt-2 max-h-56 overflow-auto rounded-lg border border-line/10">
        <table className="min-w-full text-left">
          <thead className="bg-canvas text-xs text-muted">
            <tr>
              {columns.map((c, i) => (
                <th key={c} className={cn('px-3 py-2 font-semibold', i > 0 && 'text-right')}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line/5">
            {rows.map((r) => (
              <tr key={r[0]}>
                {r.map((cell, i) => (
                  <td key={i} className={cn('px-3 py-1.5 text-body', i > 0 && 'text-right tabular-nums')}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/**
 * Vertical columns from one baseline (single series).
 *   data = [{ key, tick, title, value }]  · format(value) → text
 */
export function ColumnChart({ data, format = fmt, height = 200, label = 'Chart', emptyText = 'No data in this period yet' }) {
  const mounted = useMounted();
  const [active, setActive] = useState(null);
  const max = Math.max(0, ...data.map((d) => d.value));
  const { top, step } = niceScale(max);
  const ticks = [0, 1, 2, 3, 4].map((i) => i * step);
  const peak = data.reduce((best, d, i) => (d.value > (data[best]?.value ?? -1) ? i : best), 0);
  const every = data.length > 10 ? 2 : 1;

  return (
    <div role="img" aria-label={label}>
      {/* pt-6: room for the top tick and the peak label */}
      <div className="flex gap-2 pt-6">
        {/* y axis */}
        <div className="relative w-9 shrink-0 text-right text-[11px] text-subtle" style={{ height }}>
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2 tabular-nums" style={{ bottom: `${(t / top) * 100}%` }}>
              {compact(t)}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="relative" style={{ height }}>
            {ticks.map((t) => (
              <div key={t} className={cn('absolute inset-x-0 h-px', t === 0 ? 'bg-line/20' : 'bg-line/[0.07]')} style={{ bottom: `${(t / top) * 100}%` }} />
            ))}
            <div className="absolute inset-0 flex items-end">
              {data.map((d, i) => {
                const h = top ? (d.value / top) * 100 : 0;
                const on = active === i;
                return (
                  <div
                    key={d.key}
                    tabIndex={0}
                    aria-label={`${d.title}: ${format(d.value)}`}
                    onMouseEnter={() => setActive(i)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    className="group relative flex h-full flex-1 items-end justify-center outline-none"
                  >
                    {on && <div className="absolute inset-y-0 left-[10%] right-[10%] rounded-md bg-line/[0.05]" />}
                    <div
                      className="relative w-[60%] max-w-[24px] rounded-t-[4px] transition-transform duration-700 ease-out"
                      style={{
                        height: `${h}%`,
                        minHeight: d.value > 0 ? 2 : 0,
                        background: 'var(--chart-bar)',
                        opacity: active === null || on ? 1 : 0.55,
                        transform: mounted ? 'scaleY(1)' : 'scaleY(0)',
                        transformOrigin: 'bottom',
                        transitionDelay: `${i * 35}ms`,
                      }}
                    />
                    {/* Label only the peak; the tooltip and table carry the rest */}
                    {i === peak && max > 0 && !on && (
                      <span className="absolute text-[11px] font-semibold text-ink tabular-nums" style={{ bottom: `calc(${h}% + 4px)` }}>
                        {format(d.value)}
                      </span>
                    )}
                    {on && (
                      <div
                        className="pointer-events-none absolute z-10 -translate-x-1/2 animate-scale-in whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-xs text-canvas shadow-lg"
                        style={{ bottom: `calc(${h}% + 8px)`, left: '50%' }}
                      >
                        <p className="opacity-75">{d.title}</p>
                        <p className="font-semibold tabular-nums">{format(d.value)}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {max === 0 && <p className="absolute inset-0 flex items-center justify-center text-sm text-faint">{emptyText}</p>}
          </div>
          {/* x axis */}
          <div className="mt-1.5 flex">
            {data.map((d, i) => (
              <span key={d.key} className="flex flex-1 justify-center whitespace-nowrap text-[11px] text-subtle">
                {(data.length - 1 - i) % every === 0 ? d.tick : ''}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Donut (pie) chart with a legend that carries labels, values and shares.
 *   data = [{ key, label, value, color }]  (color = a CSS colour, e.g. 'var(--chart-1)')
 */
export function DonutChart({ data, format = fmt, centerLabel = 'Total', size = 168, label = 'Chart', legendIcon }) {
  const mounted = useMounted();
  const [active, setActive] = useState(null);
  const id = useId();
  const total = data.reduce((t, d) => t + d.value, 0);
  const r = 64;
  const stroke = 20;
  const C = 2 * Math.PI * r;
  const visible = data.filter((d) => d.value > 0);
  const gap = visible.length > 1 ? 2 : 0; // 2px surface gap between slices
  let offset = 0;
  const shown = active !== null ? data[active] : null;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 160 160" width={size} height={size} role="img" aria-labelledby={`${id}-t`} className="-rotate-90">
          <title id={`${id}-t`}>{label}</title>
          <circle cx="80" cy="80" r={r} fill="none" stroke="rgb(var(--line) / 0.08)" strokeWidth={stroke} />
          {total > 0 &&
            data.map((d, i) => {
              if (!d.value) return null;
              const len = (d.value / total) * C;
              const seg = Math.max(0, len - gap);
              const el = (
                <circle
                  key={d.key}
                  cx="80"
                  cy="80"
                  r={r}
                  fill="none"
                  stroke={d.color}
                  strokeWidth={active === i ? stroke + 4 : stroke}
                  strokeDasharray={`${mounted ? seg : 0} ${C}`}
                  strokeDashoffset={-offset}
                  className="cursor-pointer outline-none"
                  style={{ transition: 'stroke-dasharray 0.9s cubic-bezier(0.22,1,0.36,1), stroke-width 0.15s, opacity 0.15s', transitionDelay: `${i * 120}ms, 0s, 0s`, opacity: active === null || active === i ? 1 : 0.4 }}
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                />
              );
              offset += len;
              return el;
            })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-bold text-ink tabular-nums">{format(shown ? shown.value : total)}</span>
          <span className="max-w-[6.5rem] text-xs leading-tight text-subtle">{shown ? shown.label : centerLabel}</span>
          {shown && total > 0 && <span className="text-[11px] font-medium text-muted">{Math.round((shown.value / total) * 100)}%</span>}
        </div>
      </div>
      <ul className="w-full min-w-0 flex-1 space-y-1.5">
        {data.map((d, i) => (
          <li
            key={d.key}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            className={cn('flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors', active === i && 'bg-line/5')}
          >
            {legendIcon ? legendIcon(d) : <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: d.color }} />}
            <span className="min-w-0 flex-1 leading-tight text-body">{d.label}</span>
            <span className="font-semibold text-ink tabular-nums">{format(d.value)}</span>
            <span className="w-10 text-right text-xs text-subtle tabular-nums">{total ? `${Math.round((d.value / total) * 100)}%` : '—'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Horizontal bars for ordered or ranked categories. items = [{ label, value }] */
export function HBarChart({ items, format = fmt, emptyText = 'No data yet' }) {
  const mounted = useMounted();
  const max = Math.max(0, ...items.map((i) => i.value));
  const total = items.reduce((t, i) => t + i.value, 0);
  if (!items.length || total === 0) return <p className="py-8 text-center text-sm text-faint">{emptyText}</p>;
  return (
    <ul className="space-y-3">
      {items.map((item, i) => (
        <li key={item.label} title={`${item.label}: ${format(item.value)}`}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="truncate text-body">{item.label}</span>
            <span className="shrink-0 font-semibold text-ink tabular-nums">
              {format(item.value)} <span className="text-xs font-normal text-subtle">{Math.round((item.value / total) * 100)}%</span>
            </span>
          </div>
          <div className="h-2 rounded-full bg-line/[0.07]">
            <div
              className="h-2 rounded-full transition-[width] duration-700 ease-out"
              style={{ width: mounted ? `${max ? (item.value / max) * 100 : 0}%` : 0, background: 'var(--chart-bar)', transitionDelay: `${i * 60}ms` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
