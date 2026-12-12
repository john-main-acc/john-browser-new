import type { PageRecord } from '../../shared/types';
import {
  type BaseConversionResult,
  convertBase,
  evaluateScientific,
} from './calculator';
import { translateLogic } from './logicTranslator';
import { analyzePolynomial, type PolynomialAnalysis } from './polynomial';

export interface InstantAppShortcut {
  page: string;
  title: string;
  label: string;
  description: string;
  query?: string;
}

export type InstantComputeResult =
  | {
      kind: 'math';
      title: string;
      input: string;
      resultText: string;
      latex: string;
      note?: string;
    }
  | {
      kind: 'polynomial';
      title: string;
      input: string;
      analysis: PolynomialAnalysis;
    }
  | {
      kind: 'base';
      title: string;
      fromBase: number;
      toBase: number;
      conversion: BaseConversionResult;
    }
  | {
      kind: 'logic';
      title: string;
      input: string;
      output: string;
    };

export type MatchConfidence = 'exact' | 'strong' | 'weak' | 'none';

export interface QueryRecognition {
  cleanedQuery: string;
  appShortcut: InstantAppShortcut | null;
  compute: InstantComputeResult | null;
  matches: PageRecord[];
  confidence: MatchConfidence;
  shouldAutoAskAi: boolean;
}

const STOP_WORDS = new Set([
  'what', 'whats', "what's", 'is', 'are', 'was', 'were', 'who', 'whos', "who's",
  'why', 'how', 'when', 'where', 'which', 'explain', 'define', 'describe',
  'tell', 'me', 'about', 'the', 'a', 'an', 'does', 'do', 'did', 'can', 'could',
  'you', 'for', 'of', 'in', 'on', 'to', 'and', 'or', 'please', 'with', 'meaning',
  'summary', 'note', 'notes', 'article',
]);

const BASE_ALIASES: Record<string, number> = {
  bin: 2,
  binary: 2,
  ternary: 3,
  quaternary: 4,
  quinary: 5,
  sjenaru: 6,
  senary: 6,
  heximal: 6,
  oct: 8,
  octal: 8,
  dec: 10,
  decimal: 10,
  denary: 10,
  duodec: 12,
  duodecimal: 12,
  dozenal: 12,
  hex: 16,
  hexadecimal: 16,
};

function parseBaseToken(token: string): number | null {
  const t = token.toLowerCase().trim();
  if (BASE_ALIASES[t]) return BASE_ALIASES[t];
  const m = t.match(/^base\s*(\d+)$/);
  if (m) {
    const n = Number(m[1]);
    if (n >= 2 && n <= 36) return n;
  }
  return null;
}

export function extractCoreTerms(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/['’]/g, '')
    .split(/[^a-z0-9π]+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

export function scoreLibraryMatches(
  pages: PageRecord[],
  query: string
): { matches: PageRecord[]; confidence: MatchConfidence } {
  const q = query.toLowerCase().trim();
  if (!q) return { matches: [], confidence: 'none' };

  const strippedPhrase = q
    .replace(/^(what is|what are|who is|define|explain|tell me about)\s+/i, '')
    .replace(/[?!.]+$/g, '')
    .replace(/^(the|a|an)\s+/i, '')
    .trim();

  const terms = extractCoreTerms(q);
  const elementNumMatch = q.match(/^(?:element|atomic number)\s+(\d{1,3})$/i);

  const scored = pages
    .map((a) => {
      const title = a.title.toLowerCase();
      const kws = a.keywords.map((k) => k.toLowerCase());
      const body = `${a.short} ${a.answer}`.toLowerCase();
      let score = 0;

      if (elementNumMatch && a.id === `element-${elementNumMatch[1]}`) {
        score += 120;
      }

      if (title === q || (strippedPhrase && title === strippedPhrase)) {
        score += 110;
      } else if (title.includes(q) || (strippedPhrase.length > 2 && title.includes(strippedPhrase))) {
        score += 65;
      }

      if (kws.some((k) => k === q || (strippedPhrase && k === strippedPhrase))) {
        score += 95;
      } else if (
        kws.some(
          (k) =>
            (k.length > 2 && (q.includes(k) || k.includes(q))) ||
            (strippedPhrase.length > 2 && (k.includes(strippedPhrase) || strippedPhrase.includes(k)))
        )
      ) {
        score += 45;
      }

      let matchedTerms = 0;
      for (const w of terms) {
        let hit = false;
        if (title.includes(w)) {
          score += 20;
          hit = true;
        }
        if (kws.some((k) => k.includes(w))) {
          score += 14;
          hit = true;
        }
        if (body.includes(w)) {
          score += 3;
          hit = true;
        }
        if (hit) matchedTerms++;
      }

      if (terms.length >= 2 && matchedTerms === terms.length) {
        score += 20;
      }

      return { a, score };
    })
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score);

  const topScore = scored[0]?.score ?? 0;
  let confidence: MatchConfidence = 'none';
  if (topScore >= 85) confidence = 'exact';
  else if (topScore >= 40) confidence = 'strong';
  else if (topScore > 0) confidence = 'weak';

  return {
    matches: scored.map((x) => x.a),
    confidence,
  };
}

function detectAppShortcut(query: string): InstantAppShortcut | null {
  const q = query
    .toLowerCase()
    .trim()
    .replace(/^(open|go to|launch|show|visit)\s+/i, '')
    .replace(/[?!.]+$/g, '')
    .trim();

  const shortcuts: Record<string, InstantAppShortcut> = {
    calculator: {
      page: 'calculator',
      title: 'calculator',
      label: 'open scientific calculator',
      description: 'full scientific calculator with polynomials, complex arguments, and base conversion.',
    },
    'scientific calculator': {
      page: 'calculator',
      title: 'calculator',
      label: 'open scientific calculator',
      description: 'full scientific calculator with polynomials, complex arguments, and base conversion.',
    },
    'periodic table': {
      page: 'periodic-table',
      title: 'periodic table',
      label: 'open periodic table',
      description: 'interactive periodic table of all 118 chemical elements.',
    },
    encyclopedia: {
      page: 'encyclopedia',
      title: 'encyclopedia',
      label: 'open encyclopedia',
      description: 'browse every official and community-approved article in john browser.',
    },
    johnnowatch: {
      page: 'johnnowatch',
      title: 'johnnowatch',
      label: 'open johnnowatch',
      description: 'watch, comment, subscribe, and upload community videos.',
    },
    'johnno mail': {
      page: 'johnno-mail',
      title: 'johnno mail',
      label: 'open johnno mail',
      description: 'private user-to-user messaging inside john browser.',
    },
    'sjenaru notebook': {
      page: 'sjenaru-notebook',
      title: 'sjenaru notebook',
      label: 'open sjenaru notebook',
      description: 'notebook workspace for base-6 sjenaru digits and notes.',
    },
    'logic translator': {
      page: 'logic',
      title: 'logic',
      label: 'open logic translator',
      description: 'translate between plain english statements and formal symbolic logic.',
    },
    games: {
      page: 'games',
      title: 'games',
      label: 'open games',
      description: 'play tetris, arcade breaker, and infinite 3d golf inside john browser.',
    },
    tetris: {
      page: 'games',
      title: 'games',
      label: 'play tetris',
      description: 'classic falling-block puzzle with hold queue, ghost piece, and levels.',
      query: 'tetris',
    },
    'arcade breaker': {
      page: 'games',
      title: 'games',
      label: 'play arcade breaker',
      description: 'brick-breaking paddle arcade with multi-ball and multi-stage walls.',
      query: 'arcade-breaker',
    },
    '3d golf': {
      page: 'games',
      title: 'games',
      label: 'play 3d golf',
      description: 'infinite 3d putt-party mini golf with 10-hole tracks, ramps, sand, water, and trees.',
      query: 'golf',
    },
    golf: {
      page: 'games',
      title: 'games',
      label: 'play 3d golf',
      description: 'infinite 3d putt-party mini golf with 10-hole tracks, ramps, sand, water, and trees.',
      query: 'golf',
    },
    'putt party': {
      page: 'games',
      title: 'games',
      label: 'play 3d golf',
      description: 'infinite 3d putt-party mini golf with 10-hole tracks, ramps, sand, water, and trees.',
      query: 'golf',
    },
  };

  return shortcuts[q] || null;
}

function tryBaseConversion(query: string): InstantComputeResult | null {
  const q = query.trim().replace(/[?!.]+$/g, '');

  // Prefixed literals: 0xFF or 0b10110
  const hexLit = q.match(/^0x([0-9a-f]+)$/i);
  if (hexLit) {
    try {
      const conv = convertBase(hexLit[1], 16, 10);
      return {
        kind: 'base',
        title: 'hexadecimal conversion',
        fromBase: 16,
        toBase: 10,
        conversion: conv,
      };
    } catch {
      return null;
    }
  }
  const binLit = q.match(/^0b([01]+)$/i);
  if (binLit) {
    try {
      const conv = convertBase(binLit[1], 2, 10);
      return {
        kind: 'base',
        title: 'binary conversion',
        fromBase: 2,
        toBase: 10,
        conversion: conv,
      };
    } catch {
      return null;
    }
  }

  const baseNamePattern = '(?:binary|bin|sjenaru|senary|heximal|octal|oct|decimal|dec|denary|duodecimal|duodec|dozenal|hexadecimal|hex|base\\s*\\d+)';

  // "convert <val> from <b1> to <b2>" or "<val> <b1> to <b2>"
  const twoBaseRe = new RegExp(
    `^(?:convert\\s+)?([+-]?[0-9a-z]+(?:\\.[0-9a-z]+)?)\\s+(?:from\\s+|in\\s+)?(${baseNamePattern})\\s+(?:to|into|in)\\s+(${baseNamePattern})$`,
    'i'
  );
  const m2 = q.match(twoBaseRe);
  if (m2) {
    const b1 = parseBaseToken(m2[2]);
    const b2 = parseBaseToken(m2[3]);
    if (b1 && b2) {
      try {
        const conv = convertBase(m2[1], b1, b2);
        return {
          kind: 'base',
          title: `base ${b1} to base ${b2}`,
          fromBase: b1,
          toBase: b2,
          conversion: conv,
        };
      } catch {
        return null;
      }
    }
  }

  // "convert <val> to <b2>" or "what is <val> in <b2>" (assumes decimal input)
  const oneBaseRe = new RegExp(
    `^(?:what is\\s+|convert\\s+)?([+-]?\\d+(?:\\.\\d+)?)\\s+(?:to|into|in)\\s+(${baseNamePattern})$`,
    'i'
  );
  const m1 = q.match(oneBaseRe);
  if (m1) {
    const b2 = parseBaseToken(m1[2]);
    if (b2) {
      try {
        const conv = convertBase(m1[1], 10, b2);
        return {
          kind: 'base',
          title: `decimal to base ${b2}`,
          fromBase: 10,
          toBase: b2,
          conversion: conv,
        };
      } catch {
        return null;
      }
    }
  }

  return null;
}

function tryPolynomial(query: string): InstantComputeResult | null {
  const q = query.trim().replace(/[?!.]+$/g, '');
  const cleaned = q
    .replace(/^(?:solve|find roots of|roots of|factor|analyze|polynomial)\s+/i, '')
    .replace(/\s*=\s*0$/i, '')
    .trim();

  if (!cleaned) return null;
  const looksLikePoly =
    /(?:\bx\s*\^\s*\d+|x²|x³|\d+x\s*[+-])/i.test(cleaned) ||
    /^(?:solve|roots of|factor|polynomial)\b/i.test(q);

  if (!looksLikePoly || !/x/i.test(cleaned)) return null;

  try {
    const analysis = analyzePolynomial(cleaned);
    if (analysis.degree < 1) return null;
    return {
      kind: 'polynomial',
      title: `polynomial analysis (degree ${analysis.degree})`,
      input: cleaned,
      analysis,
    };
  } catch {
    return null;
  }
}

function tryLogicTranslation(query: string): InstantComputeResult | null {
  const q = query.trim();
  const hasLogicGlyph = /[¬∧∨⊕→←↔↚↛⊼⊽⊤⊥≡≢⊢⊬⊨⊭∴∵∀∃∄∈∉∋∌⊆⊂⊇⊃∩∪∅□◇◻◊⊡⊠]/u.test(q);
  const explicitPrefix = q.match(/^(?:logic|translate logic|translate to logic|in logic)\s*:\s*(.+)$/i);

  if (!hasLogicGlyph && !explicitPrefix) return null;
  const expr = explicitPrefix ? explicitPrefix[1].trim() : q;
  if (!expr) return null;

  const output = translateLogic(expr, explicitPrefix ? 'english' : 'auto');
  return {
    kind: 'logic',
    title: hasLogicGlyph ? 'symbolic logic to english' : 'english to symbolic logic',
    input: expr,
    output,
  };
}

function tryScientificMath(query: string): InstantComputeResult | null {
  const q = query
    .trim()
    .replace(/^(?:what is|what's|whats|calculate|compute|evaluate|simplify|solve)\s+/i, '')
    .replace(/[=?]+$/g, '')
    .trim();

  if (!q || q.length > 140) return null;

  // Reject single alphabetic words like "e", "i", "pi", "hi", "news" unless explicitly called as math or combined with digits/operators
  const hasOperatorOrFn =
    /[+\-*/^!()×÷√]|(?:sin|cos|tan|asin|acos|atan|sinh|cosh|tanh|csc|sec|cot|sqrt|cbrt|root|log|ln|exp|abs|arg|conj|ncr|npr)\s*\(/i.test(
      q
    );
  const hasDigit = /\d/.test(q);
  if (!hasOperatorOrFn && !hasDigit) return null;
  // Pure single number (e.g. "1984" or "42") shouldn't hijack search as a calculation
  if (/^[+-]?\d+(?:\.\d+)?$/.test(q)) return null;

  // Reject normal English questions that happen to contain numbers, e.g. "2024 olympics" or "why 3 + 4 apples"
  const words = q.match(/[a-zA-Z_]+/g) || [];
  const ALLOWED_MATH_WORDS = new Set([
    'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh',
    'csc', 'sec', 'cot', 'sqrt', 'cbrt', 'root', 'log', 'ln', 'exp', 'abs',
    'arg', 'conj', 're', 'im', 'ncr', 'npr', 'fact', 'pi', 'tau', 'phi',
    'e', 'i', 'mod',
  ]);
  if (words.some((w) => !ALLOWED_MATH_WORDS.has(w.toLowerCase()))) {
    return null;
  }

  try {
    const res = evaluateScientific(q, { angleMode: 'deg' });
    return {
      kind: 'math',
      title: 'instant calculation',
      input: q,
      resultText: res.formatted,
      latex: `${q.replace(/\*/g, ' \\cdot ')} = ${res.latex}`,
      note: /sin|cos|tan|csc|sec|cot|asin|acos|atan/i.test(q) ? 'evaluated in degrees (deg)' : undefined,
    };
  } catch {
    return null;
  }
}

export function isOpenEndedQuestion(query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return false;
  if (q.endsWith('?')) return true;
  if (
    /^(why|how|who|when|where|which|explain|compare|difference between|write|create|summarize|list|can you|could you|should|would|is it true|what happens)\b/i.test(
      q
    )
  ) {
    return true;
  }
  const terms = extractCoreTerms(q);
  // Multi-word natural language sentences (4+ non-stop words) are usually questions
  if (q.split(/\s+/).length >= 5 && terms.length >= 3) return true;
  return false;
}

export function recognizeQuery(query: string, pages: PageRecord[]): QueryRecognition {
  const cleanedQuery = query.trim();
  if (!cleanedQuery) {
    return {
      cleanedQuery: '',
      appShortcut: null,
      compute: null,
      matches: [],
      confidence: 'none',
      shouldAutoAskAi: false,
    };
  }

  const appShortcut = detectAppShortcut(cleanedQuery);
  const compute =
    tryLogicTranslation(cleanedQuery) ||
    tryBaseConversion(cleanedQuery) ||
    tryPolynomial(cleanedQuery) ||
    tryScientificMath(cleanedQuery);

  const { matches, confidence } = scoreLibraryMatches(pages, cleanedQuery);

  const openQuestion = isOpenEndedQuestion(cleanedQuery);
  const shouldAutoAskAi =
    !compute &&
    !appShortcut &&
    (confidence === 'none' || confidence === 'weak' || openQuestion);

  return {
    cleanedQuery,
    appShortcut,
    compute,
    matches,
    confidence,
    shouldAutoAskAi,
  };
}
