// Renders a Deen AI answer. Models reply in Markdown, so this turns the common parts into real
// elements — no raw HTML, so an answer can never inject markup or scripts:
//   # / ## / ### headings · "- " "* " "• " and "1. " lists · | tables | · **bold** / __bold__ · `code` · paragraphs
import { Fragment } from 'react';

const TABLE_ROW = /^\s*\|.*\|\s*$/;
const TABLE_DIVIDER = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
const BULLET = /^\s*[-*•]\s+/;
const NUMBERED = /^\s*(\d+)[.)]\s+/;
const HEADING = /^\s*#{1,6}\s+/;

function inline(text, key) {
  const parts = [];
  const re = /\*\*([^*]+)\*\*|__([^_]+)__|`([^`]+)`/g;
  let last = 0;
  let match;
  while ((match = re.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    if (match[3]) parts.push(<code key={`${key}-${match.index}`} className="rounded bg-line/10 px-1 text-[0.9em]">{match[3]}</code>);
    else parts.push(<strong key={`${key}-${match.index}`} className="font-bold text-ink">{match[1] || match[2]}</strong>);
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  // Lone markers the model left behind ("**", "##")
  return parts.map((p) => (typeof p === 'string' ? p.replace(/\*\*|__/g, '') : p));
}

const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

export default function AiAnswer({ text = '' }) {
  const lines = String(text).replace(/\r/g, '').split('\n');
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      i += 1;
      continue;
    }
    // Table: header row, divider, body rows. Models also send rows with no (or a misplaced) divider:
    // those become a table without a header. Every pass must move `i` on, or the page freezes.
    if (TABLE_ROW.test(line)) {
      const hasHead = !TABLE_DIVIDER.test(line) && TABLE_DIVIDER.test(lines[i + 1] || '');
      const head = hasHead ? cells(line) : [];
      const body = [];
      i += hasHead ? 2 : 0;
      while (i < lines.length && TABLE_ROW.test(lines[i])) {
        if (!TABLE_DIVIDER.test(lines[i])) body.push(cells(lines[i]));
        i += 1;
      }
      if (head.length || body.length) blocks.push({ type: 'table', head, body });
      continue;
    }
    if (HEADING.test(line)) {
      blocks.push({ type: 'heading', text: line.replace(HEADING, '').replace(/#+\s*$/, '') });
      i += 1;
      continue;
    }
    if (BULLET.test(line) || NUMBERED.test(line)) {
      const ordered = NUMBERED.test(line);
      const items = [];
      while (i < lines.length && (ordered ? NUMBERED.test(lines[i]) : BULLET.test(lines[i]))) {
        items.push(lines[i].replace(ordered ? NUMBERED : BULLET, ''));
        i += 1;
      }
      blocks.push({ type: ordered ? 'ol' : 'ul', items });
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !TABLE_ROW.test(lines[i]) && !HEADING.test(lines[i]) && !BULLET.test(lines[i]) && !NUMBERED.test(lines[i])) para.push(lines[i++]);
    blocks.push({ type: 'p', lines: para });
  }

  return (
    <div className="space-y-3 leading-relaxed">
      {blocks.map((b, n) => {
        const key = `b${n}`;
        if (b.type === 'heading') return <p key={key} className="pt-1 font-bold text-ink">{inline(b.text, key)}</p>;
        if (b.type === 'ul')
          return (
            <ul key={key} className="list-disc space-y-1 pl-5">
              {b.items.map((item, j) => <li key={j}>{inline(item, `${key}-${j}`)}</li>)}
            </ul>
          );
        if (b.type === 'ol')
          return (
            <ol key={key} className="list-decimal space-y-1 pl-5">
              {b.items.map((item, j) => <li key={j}>{inline(item, `${key}-${j}`)}</li>)}
            </ol>
          );
        if (b.type === 'table')
          return (
            <div key={key} className="overflow-x-auto rounded-xl border border-line/10">
              <table className="w-full text-left text-sm">
                {b.head.length > 0 && (
                  <thead className="bg-brand-50 dark:bg-brand-900/30">
                    <tr>{b.head.map((c, j) => <th key={j} className="px-3 py-2 font-bold text-ink">{inline(c, `${key}-h${j}`)}</th>)}</tr>
                  </thead>
                )}
                <tbody>
                  {b.body.map((row, r) => (
                    <tr key={r} className="border-t border-line/10">
                      {row.map((c, j) => <td key={j} className="px-3 py-2 align-top">{inline(c, `${key}-${r}-${j}`)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        return (
          <p key={key}>
            {b.lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {inline(l, `${key}-${j}`)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
