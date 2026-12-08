import React from 'react';

interface MarkdownContentProps {
  content: string;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-slate-50">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-violet-50 px-1.5 py-0.5 font-mono text-[0.88em] text-violet-800 dark:bg-violet-950/60 dark:text-violet-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listBuffer.length === 0) return;
    elements.push(
      <ul key={`${keyPrefix}-ul`} className="my-2.5 space-y-1.5 pl-5 list-disc text-slate-700 dark:text-slate-300">
        {listBuffer.map((item, i) => (
          <li key={i} className="leading-relaxed">
            {renderInlineFormatting(item)}
          </li>
        ))}
      </ul>
    );
    listBuffer = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${index}`);
      return;
    }

    if (line.startsWith('### ')) {
      flushList(`h3-${index}`);
      elements.push(
        <h4 key={index} className="mt-4 mb-1.5 text-base font-semibold text-slate-900 dark:text-slate-100">
          {renderInlineFormatting(line.slice(4))}
        </h4>
      );
      return;
    }

    if (line.startsWith('## ') || line.startsWith('# ')) {
      flushList(`h2-${index}`);
      const text = line.replace(/^#+\s+/, '');
      elements.push(
        <h3
          key={index}
          className="mt-5 mb-2 border-b border-slate-200/80 pb-1.5 text-lg font-semibold text-slate-900 dark:border-slate-800 dark:text-slate-50"
        >
          {renderInlineFormatting(text)}
        </h3>
      );
      return;
    }

    if (/^[-*]\s+/.test(line) || /^\d+\.\s+/.test(line)) {
      const cleaned = line.replace(/^([-*]|\d+\.)\s+/, '');
      listBuffer.push(cleaned);
      return;
    }

    flushList(`p-${index}`);
    elements.push(
      <p key={index} className="my-2 leading-relaxed text-slate-700 dark:text-slate-300">
        {renderInlineFormatting(line)}
      </p>
    );
  });

  flushList('end');

  return <div className="text-[15px]">{elements}</div>;
}
