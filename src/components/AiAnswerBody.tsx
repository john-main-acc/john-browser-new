import React from 'react';
import { LatexText } from './Latex';

function renderInlineSegments(text: string): React.ReactNode[] {
  // Split out fenced-inline `code` and **bold** / *italic* segments safely, while delegating $...$ to LatexText
  const parts = text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code key={idx} className="ai-inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx}>
          <LatexText text={part.slice(2, -2)} />
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx}>
          <LatexText text={part.slice(1, -1)} />
        </em>
      );
    }
    return (
      <React.Fragment key={idx}>
        <LatexText text={part} />
      </React.Fragment>
    );
  });
}

export function AiAnswerBody({ text }: { text: string }) {
  const normalized = String(text || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) return null;

  // Split fenced code blocks ```...``` first
  const blocks = normalized.split(/(```[\s\S]*?```)/g);

  return (
    <div className="ai-answer-body">
      {blocks.map((block, bIdx) => {
        if (!block) return null;
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3);
          const firstNewline = inner.indexOf('\n');
          const lang = firstNewline >= 0 ? inner.slice(0, firstNewline).trim() : '';
          const code = firstNewline >= 0 ? inner.slice(firstNewline + 1) : inner;
          return (
            <pre key={bIdx} className="ai-code-block">
              {lang && <div className="ai-code-lang">{lang}</div>}
              <code>{code.trimEnd()}</code>
            </pre>
          );
        }

        // Split into paragraphs separated by blank lines, keeping list runs grouped
        const lines = block.split('\n');
        const elements: React.ReactNode[] = [];
        let listItems: string[] = [];
        let listOrdered = false;
        let paraLines: string[] = [];

        const flushPara = (key: string) => {
          if (paraLines.length === 0) return;
          const joined = paraLines.join(' ').trim();
          if (joined) {
            elements.push(<p key={key}>{renderInlineSegments(joined)}</p>);
          }
          paraLines = [];
        };

        const flushList = (key: string) => {
          if (listItems.length === 0) return;
          const Tag = listOrdered ? 'ol' : 'ul';
          elements.push(
            <Tag key={key}>
              {listItems.map((item, i) => (
                <li key={i}>{renderInlineSegments(item)}</li>
              ))}
            </Tag>
          );
          listItems = [];
        };

        lines.forEach((rawLine, lIdx) => {
          const line = rawLine.trim();
          if (!line) {
            flushPara(`p-${bIdx}-${lIdx}`);
            flushList(`l-${bIdx}-${lIdx}`);
            return;
          }

          const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
          if (headingMatch) {
            flushPara(`p-${bIdx}-${lIdx}`);
            flushList(`l-${bIdx}-${lIdx}`);
            const level = headingMatch[1].length;
            const headingContent = renderInlineSegments(headingMatch[2]);
            if (level === 1) elements.push(<h3 key={`h-${bIdx}-${lIdx}`}>{headingContent}</h3>);
            else elements.push(<h4 key={`h-${bIdx}-${lIdx}`}>{headingContent}</h4>);
            return;
          }

          const ulMatch = line.match(/^[-*•]\s+(.+)$/);
          if (ulMatch) {
            flushPara(`p-${bIdx}-${lIdx}`);
            if (listItems.length > 0 && listOrdered) {
              flushList(`l-${bIdx}-${lIdx}`);
            }
            listOrdered = false;
            listItems.push(ulMatch[1]);
            return;
          }

          const olMatch = line.match(/^\d+[.)]\s+(.+)$/);
          if (olMatch) {
            flushPara(`p-${bIdx}-${lIdx}`);
            if (listItems.length > 0 && !listOrdered) {
              flushList(`l-${bIdx}-${lIdx}`);
            }
            listOrdered = true;
            listItems.push(olMatch[1]);
            return;
          }

          flushList(`l-${bIdx}-${lIdx}`);
          paraLines.push(line);
        });

        flushPara(`p-end-${bIdx}`);
        flushList(`l-end-${bIdx}`);

        return <React.Fragment key={bIdx}>{elements}</React.Fragment>;
      })}
    </div>
  );
}
