import type { ReactNode } from 'react';

interface MarkdownProps {
  content: string;
}

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern =
    /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('`')) {
      nodes.push(
        <code
          key={key++}
          className="rounded-md bg-surface-muted px-1.5 py-0.5 font-mono text-[0.85em] text-accent"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('**')) {
      nodes.push(
        <strong key={key++} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*')) {
      nodes.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (token.startsWith('~~')) {
      nodes.push(
        <del key={key++} className="text-ink-muted line-through">
          {token.slice(2, -2)}
        </del>,
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
      if (linkMatch) {
        nodes.push(
          <a
            key={key++}
            href={linkMatch[2]}
            target="_blank"
            rel="noreferrer"
            className="text-accent underline decoration-accent/40 underline-offset-4 transition hover:decoration-accent"
          >
            {linkMatch[1]}
          </a>,
        );
      }
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export default function Markdown({ content }: MarkdownProps) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];

  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === '') {
      i++;
      continue;
    }

    if (line.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <pre
          key={key++}
          className="overflow-x-auto rounded-xl border border-line bg-surface-muted/70 p-4 font-mono text-xs leading-relaxed text-ink"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>,
      );
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      blocks.push(<hr key={key++} className="my-2 border-line" />);
      i++;
      continue;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      if (level === 1) {
        blocks.push(
          <h1
            key={key++}
            className="font-serif text-3xl leading-tight tracking-tight text-ink"
          >
            {renderInline(text)}
          </h1>,
        );
      } else if (level === 2) {
        blocks.push(
          <h2
            key={key++}
            className="font-serif text-2xl leading-snug tracking-tight text-ink"
          >
            {renderInline(text)}
          </h2>,
        );
      } else {
        blocks.push(
          <h3 key={key++} className="text-base font-semibold text-ink">
            {renderInline(text)}
          </h3>,
        );
      }
      i++;
      continue;
    }

    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        quoteLines.push(lines[i].slice(2));
        i++;
      }
      blocks.push(
        <blockquote
          key={key++}
          className="border-l-2 border-accent pl-4 text-sm italic text-ink-muted"
        >
          {renderInline(quoteLines.join(' '))}
        </blockquote>,
      );
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: ReactNode[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        const raw = lines[i].replace(/^[-*]\s+/, '');
        const taskMatch = raw.match(/^\[( |x|X)\]\s+(.+)$/);
        if (taskMatch) {
          const checked = taskMatch[1].toLowerCase() === 'x';
          items.push(
            <li key={i} className="flex items-start gap-2.5">
              <span
                className={`mt-1 flex size-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                  checked
                    ? 'border-success bg-success text-white'
                    : 'border-line bg-surface'
                }`}
              >
                {checked ? '✓' : ''}
              </span>
              <span className={checked ? 'text-ink-muted line-through' : ''}>
                {renderInline(taskMatch[2])}
              </span>
            </li>,
          );
        } else {
          items.push(
            <li key={i} className="flex items-start gap-2.5">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent/70" />
              <span>{renderInline(raw)}</span>
            </li>,
          );
        }
        i++;
      }
      blocks.push(
        <ul key={key++} className="flex flex-col gap-1.5 text-sm leading-relaxed">
          {items}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: ReactNode[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        const raw = lines[i].replace(/^\d+\.\s+/, '');
        items.push(<li key={i}>{renderInline(raw)}</li>);
        i++;
      }
      blocks.push(
        <ol
          key={key++}
          className="flex list-decimal flex-col gap-1.5 pl-5 text-sm leading-relaxed marker:text-ink-muted"
        >
          {items}
        </ol>,
      );
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].startsWith('```') &&
      !/^#{1,3}\s+/.test(lines[i]) &&
      !lines[i].startsWith('> ') &&
      !/^[-*]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i]) &&
      !/^---+$/.test(lines[i].trim())
    ) {
      paragraphLines.push(lines[i]);
      i++;
    }

    blocks.push(
      <p key={key++} className="text-sm leading-7 text-ink/90 sm:text-[15px]">
        {renderInline(paragraphLines.join(' '))}
      </p>,
    );
  }

  return <div className="flex flex-col gap-4">{blocks}</div>;
}
