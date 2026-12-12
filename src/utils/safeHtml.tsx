import React from 'react';
import { LatexMath, LatexText } from '../components/Latex';

function stripMathDelimiters(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4) ||
    (trimmed.startsWith('\\[') && trimmed.endsWith('\\]') && trimmed.length > 4) ||
    (trimmed.startsWith('\\(') && trimmed.endsWith('\\)') && trimmed.length > 4)
  ) {
    return trimmed.slice(2, -2).trim();
  }
  if (trimmed.startsWith('$') && trimmed.endsWith('$') && trimmed.length > 2) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function renderNode(node: ChildNode, key: number): React.ReactNode {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent || '';
    return <LatexText key={key} text={text} />;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }
  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();
  const children = Array.from(el.childNodes).map((c, idx) => renderNode(c, idx));

  switch (tag) {
    case 'h2':
      return <h2 key={key}>{children}</h2>;
    case 'h3':
      return <h3 key={key}>{children}</h3>;
    case 'p':
      return <p key={key}>{children}</p>;
    case 'br':
      return <br key={key} />;
    case 'ul':
      return <ul key={key}>{children}</ul>;
    case 'ol':
      return <ol key={key}>{children}</ol>;
    case 'li':
      return <li key={key}>{children}</li>;
    case 'b':
    case 'strong':
      return <strong key={key}>{children}</strong>;
    case 'i':
    case 'em':
      return <em key={key}>{children}</em>;
    case 'code': {
      const raw = (el.textContent || '').trim();
      const looksLatex =
        (raw.startsWith('$') && raw.endsWith('$')) ||
        (raw.startsWith('\\[') && raw.endsWith('\\]')) ||
        (raw.startsWith('\\(') && raw.endsWith('\\)')) ||
        raw.startsWith('\\');
      if (looksLatex) {
        return (
          <LatexMath
            key={key}
            tex={stripMathDelimiters(raw)}
            displayMode={false}
            className="latex-inline"
          />
        );
      }
      return <code key={key}>{children}</code>;
    }
    case 'div': {
      const cls = el.getAttribute('class') || '';
      if (cls === 'formula') {
        const tex = stripMathDelimiters(el.textContent || '');
        return (
          <div key={key} className="formula">
            <LatexMath tex={tex} displayMode />
          </div>
        );
      }
      const safeClass = cls === 'note' ? cls : undefined;
      return (
        <div key={key} className={safeClass}>
          {children}
        </div>
      );
    }
    case 'a': {
      const href = el.getAttribute('href') || '';
      if (href.startsWith('https://') || href.startsWith('http://')) {
        return (
          <a key={key} href={href} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        );
      }
      return <span key={key}>{children}</span>;
    }
    default:
      return <span key={key}>{children}</span>;
  }
}

export function SafeArticleBody({ html }: { html: string }) {
  const parser = typeof DOMParser !== 'undefined' ? new DOMParser() : null;
  if (!parser) {
    return <div className="article-body"><LatexText text={html} /></div>;
  }
  const doc = parser.parseFromString(html || '', 'text/html');
  const nodes = Array.from(doc.body.childNodes).map((node, idx) => renderNode(node, idx));
  return <div className="article-body">{nodes}</div>;
}
