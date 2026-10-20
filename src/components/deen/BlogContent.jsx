// Renders blog post text with light formatting — no raw HTML, so posts can't inject scripts.
//   blank line → new paragraph · "## " / "### " headings · "- " list items · "> " quote
//   **bold** · [text](https://link) · a line with only ![caption](image-url) → image
//   consecutive image lines → image row (like a gallery)
import { Fragment } from 'react';

const IMAGE_LINE = /^!\[([^\]]*)]\(([^)\s]+)\)$/;
const SAFE_URL = /^(https?:\/\/|\/)/i;

function inline(text, keyPrefix) {
  const parts = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)]\(([^)\s]+)\)/g;
  let last = 0;
  let match;
  while ((match = re.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    if (match[1]) parts.push(<strong key={`${keyPrefix}-${match.index}`} className="font-bold text-ink">{match[1]}</strong>);
    else if (SAFE_URL.test(match[3]))
      parts.push(
        <a key={`${keyPrefix}-${match.index}`} href={match[3]} target="_blank" rel="noopener noreferrer" className="text-brand-700 underline dark:text-brand-300">
          {match[2]}
        </a>
      );
    else parts.push(match[2]);
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

function withBreaks(lines, key) {
  return lines.map((line, i) => (
    <Fragment key={`${key}-${i}`}>
      {i > 0 && <br />}
      {inline(line, `${key}-${i}`)}
    </Fragment>
  ));
}

export default function BlogContent({ content = '' }) {
  const blocks = content.replace(/\r\n/g, '\n').split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);

  return (
    <div className="space-y-4 text-[1.05rem] leading-8 text-body">
      {blocks.map((block, index) => {
        const lines = block.split('\n').map((l) => l.trim());
        const key = `b${index}`;

        const images = lines.map((l) => l.match(IMAGE_LINE));
        if (images.every((m) => m && SAFE_URL.test(m[2]))) {
          return (
            <div key={key} className={images.length > 1 ? 'grid grid-cols-2 gap-3 sm:grid-cols-3' : ''}>
              {images.map((m, i) => (
                <figure key={i}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- post images can be any URL */}
                  <img src={m[2]} alt={m[1]} loading="lazy" className="w-full rounded-2xl object-cover" />
                  {m[1] && images.length === 1 && <figcaption className="mt-2 text-center text-sm text-subtle">{m[1]}</figcaption>}
                </figure>
              ))}
            </div>
          );
        }
        if (lines[0].startsWith('### ')) {
          return (
            <Fragment key={key}>
              <h3 className="pt-2 text-lg">{lines[0].slice(4)}</h3>
              {lines.length > 1 && <p>{withBreaks(lines.slice(1), key)}</p>}
            </Fragment>
          );
        }
        if (lines[0].startsWith('## ')) {
          return (
            <Fragment key={key}>
              <h2 className="pt-3 text-xl">{lines[0].slice(3)}</h2>
              {lines.length > 1 && <p>{withBreaks(lines.slice(1), key)}</p>}
            </Fragment>
          );
        }
        if (lines.every((l) => l.startsWith('- '))) {
          return (
            <ul key={key} className="list-disc space-y-1 pl-6">
              {lines.map((l, i) => <li key={i}>{inline(l.slice(2), `${key}-${i}`)}</li>)}
            </ul>
          );
        }
        if (lines.every((l) => l.startsWith('>'))) {
          return (
            <blockquote key={key} className="rounded-r-xl border-l-4 border-brand-500 bg-brand-50 px-4 py-3 italic dark:bg-brand-900/30">
              {withBreaks(lines.map((l) => l.replace(/^>\s?/, '')), key)}
            </blockquote>
          );
        }
        return <p key={key}>{withBreaks(lines, key)}</p>;
      })}
    </div>
  );
}
