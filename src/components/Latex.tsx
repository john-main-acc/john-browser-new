import katex from 'katex';
import 'katex/contrib/mhchem';
import React, { useEffect, useRef } from 'react';

export function LatexMath({
  tex,
  displayMode = false,
  className = '',
}: {
  tex: string;
  displayMode?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const cleaned = tex.trim();
    try {
      katex.render(cleaned, el, {
        displayMode,
        throwOnError: false,
        strict: 'ignore',
      });
    } catch {
      el.textContent = cleaned;
    }
  }, [tex, displayMode]);

  return <span ref={ref} className={className} />;
}

const LATEX_TOKEN_RE = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+?\$)/g;

export function LatexText({ text }: { text: string }) {
  if (!text || (!text.includes('$') && !text.includes('\\[') && !text.includes('\\('))) {
    return <>{text}</>;
  }

  const parts = text.split(LATEX_TOKEN_RE);
  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (
          (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) ||
          (part.startsWith('\\[') && part.endsWith('\\]') && part.length > 4)
        ) {
          return (
            <span key={idx} className="latex-block">
              <LatexMath tex={part.slice(2, -2)} displayMode />
            </span>
          );
        }
        if (part.startsWith('\\(') && part.endsWith('\\)') && part.length > 4) {
          return (
            <LatexMath
              key={idx}
              tex={part.slice(2, -2)}
              displayMode={false}
              className="latex-inline"
            />
          );
        }
        if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          return (
            <LatexMath
              key={idx}
              tex={part.slice(1, -1)}
              displayMode={false}
              className="latex-inline"
            />
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
