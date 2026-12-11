function logicDomainSymbol(domain?: string): string | null {
  const d = String(domain || '')
    .toLowerCase()
    .trim()
    .replace(/^the\s+/, '')
    .replace(/s$/, '');
  const map: Record<string, string> = {
    'real number': 'ℝ',
    real: 'ℝ',
    integer: 'ℤ',
    'whole number': 'ℕ',
    'natural number': 'ℕ',
    natural: 'ℕ',
    'rational number': 'ℚ',
    rational: 'ℚ',
    'complex number': 'ℂ',
    complex: 'ℂ',
  };
  return map[d] || null;
}

function logicDomainName(symbol: string): string | null {
  const map: Record<string, string> = {
    'ℝ': 'real numbers',
    'ℤ': 'integers',
    'ℕ': 'natural numbers',
    'ℚ': 'rational numbers',
    'ℂ': 'complex numbers',
    D: 'domain',
  };
  return map[symbol] || null;
}

function logicNormalizeArrows(text: string): string {
  return String(text)
    .replace(/\\=/g, '=')
    .replace(/\\\|/g, '|')
    .replace(/\\</g, '<')
    .replace(/\\>/g, '>')
    .replace(/<->|<=>/g, '↔')
    .replace(/->|=>/g, '→')
    .replace(/<-/g, '←')
    .replace(/!=/g, '≠')
    .replace(/<=/g, '≤')
    .replace(/>=/g, '≥')
    .replace(/&&/g, ' ∧ ')
    .replace(/\|\|/g, ' ∨ ');
}

const LOGIC_DOMAIN_WORDS =
  'real numbers?|real|integers?|whole numbers?|natural numbers?|rationals?|rational numbers?|complex numbers?|complex';

function logicEnglishQuantifiers(input: string): string | null {
  const v = input.trim().replace(/[“”]/g, '"').replace(/[.]+$/, '');
  let m: RegExpMatchArray | null;

  const universal = new RegExp(
    `^(?:for all|for every|for each)\\s+(?:(${LOGIC_DOMAIN_WORDS})\\s+)?([a-z])\\s*,?\\s*(.+)$`,
    'i'
  );
  m = v.match(universal);
  if (m) {
    const dom = logicDomainSymbol(m[1]);
    return `∀${m[2]}${dom ? '∈' + dom : ''}, ${logicWordsToSymbols(m[3])}`;
  }

  const existence = new RegExp(
    `^(there exists exactly one|there exists at least|there exists at most|there does not exist|there exists|there is exactly one|there is at least|there is at most|there is)\\s+(?:(\\d+)\\s+)?(?:(?:a|an)\\s+)?(${LOGIC_DOMAIN_WORDS})?\\s*([a-z])\\s+(?:such that|:|where)\\s*(.+)$`,
    'i'
  );
  m = v.match(existence);
  if (m) {
    const kind = m[1].toLowerCase();
    const count = m[2] || '';
    const dom = logicDomainSymbol(m[3]);
    const variable = m[4];
    const body = logicWordsToSymbols(m[5]);
    let q = '∃';
    if (kind.includes('exactly one')) q = '∃!';
    else if (kind.includes('at least')) q = '∃≥';
    else if (kind.includes('at most')) q = '∃≤';
    else if (kind.includes('does not')) q = '∄';
    return `${q}${count}${variable}${dom ? '∈' + dom : ''} : ${body}`;
  }

  const shortExists =
    /^(there exists exactly one|there does not exist|there exists|there is exactly one|there is)\s+([a-z])\s+(?:such that|:|where)\s*(.+)$/i;
  m = v.match(shortExists);
  if (m) {
    const q = /exactly one/i.test(m[1]) ? '∃!' : /does not/i.test(m[1]) ? '∄' : '∃';
    return `${q}${m[2]} : ${logicWordsToSymbols(m[3])}`;
  }

  return null;
}

function logicEnglishToSymbolsSimple(input: string): string {
  let v = input.trim().replace(/[.]+$/, '');
  let m = v.match(/^if\s+(.+?)\s*,?\s+then\s+(.+)$/i);
  if (m) return `(${logicEnglishToSymbolsSimple(m[1])}) → (${logicEnglishToSymbolsSimple(m[2])})`;
  m = v.match(/^(.+?)\s+if and only if\s+(.+)$/i);
  if (m) return `(${logicEnglishToSymbolsSimple(m[1])}) ↔ (${logicEnglishToSymbolsSimple(m[2])})`;
  m = v.match(/^(.+?)\s+iff\s+(.+)$/i);
  if (m) return `(${logicEnglishToSymbolsSimple(m[1])}) ↔ (${logicEnglishToSymbolsSimple(m[2])})`;
  m = v.match(/^(.+?)\s+only if\s+(.+)$/i);
  if (m) return `(${logicEnglishToSymbolsSimple(m[1])}) → (${logicEnglishToSymbolsSimple(m[2])})`;
  m = v.match(/^(.+?)\s+if\s+(.+)$/i);
  if (m && !/^if\b/i.test(v)) {
    return `(${logicEnglishToSymbolsSimple(m[2])}) → (${logicEnglishToSymbolsSimple(m[1])})`;
  }
  m = v.match(/^neither\s+(.+?)\s+nor\s+(.+)$/i);
  if (m) return `¬(${logicEnglishToSymbolsSimple(m[1])}) ∧ ¬(${logicEnglishToSymbolsSimple(m[2])})`;
  m = v.match(/^not both\s+(.+?)\s+and\s+(.+)$/i);
  if (m) return `¬((${logicEnglishToSymbolsSimple(m[1])}) ∧ (${logicEnglishToSymbolsSimple(m[2])}))`;

  const rules: [RegExp, string][] = [
    [/\bdoes not logically entail\b/gi, ' ⊭ '],
    [/\blogically entails\b/gi, ' ⊨ '],
    [/\bdoes not syntactically prove\b/gi, ' ⊬ '],
    [/\bsyntactically proves\b/gi, ' ⊢ '],
    [/\bdoes not logically equivalent to\b/gi, ' ≢ '],
    [/\bnot logically equivalent to\b/gi, ' ≢ '],
    [/\blogically equivalent to\b/gi, ' ≡ '],
    [/\bif and only if\b/gi, ' ↔ '],
    [/\biff\b/gi, ' ↔ '],
    [/\bdoes not follow\b/gi, ' ↛ '],
    [/\bdoes not imply\b/gi, ' ↚ '],
    [/\bis not implied by\b/gi, ' ↚ '],
    [/\bnot and\b/gi, ' ⊼ '],
    [/\bnot or\b/gi, ' ⊽ '],
    [/\bexclusive or\b/gi, ' ⊕ '],
    [/\bxor\b/gi, ' ⊕ '],
    [/\bis less than or equal to\b/gi, ' ≤ '],
    [/\bis greater than or equal to\b/gi, ' ≥ '],
    [/\bis approximately equal to\b/gi, ' ≈ '],
    [/\bis congruent to\b/gi, ' ≅ '],
    [/\bis proportional to\b/gi, ' ∝ '],
    [/\bmuch less than\b/gi, ' ≪ '],
    [/\bmuch greater than\b/gi, ' ≫ '],
    [/\bsimilar to\b/gi, ' ∼ '],
    [/\btherefore\b/gi, ' ∴ '],
    [/\bbecause\b/gi, ' ∵ '],
    [/\bdefined as\b/gi, ' := '],
    [/\bequal by definition\b/gi, ' ≜ '],
    [/\bthere does not exist\b/gi, ' ∄ '],
    [/\bthere exists exactly one\b/gi, ' ∃! '],
    [/\bthere exists at least\b/gi, ' ∃≥ '],
    [/\bthere exists at most\b/gi, ' ∃≤ '],
    [/\bfor all\b/gi, ' ∀ '],
    [/\bfor every\b/gi, ' ∀ '],
    [/\bthere exists\b/gi, ' ∃ '],
    [/\bis not an element of\b/gi, ' ∉ '],
    [/\bis an element of\b/gi, ' ∈ '],
    [/\bbelongs to\b/gi, ' ∈ '],
    [/\bcontains as an element\b/gi, ' ∋ '],
    [/\bdoes not contain as an element\b/gi, ' ∌ '],
    [/\bsubset of or equal to\b/gi, ' ⊆ '],
    [/\bproper subset of\b/gi, ' ⊂ '],
    [/\bsuperset of or equal to\b/gi, ' ⊇ '],
    [/\bproper superset of\b/gi, ' ⊃ '],
    [/\bis less than\b/gi, ' < '],
    [/\bis greater than\b/gi, ' > '],
    [/\bis equal to\b/gi, ' = '],
    [/\bless than\b/gi, ' < '],
    [/\bgreater than\b/gi, ' > '],
    [/\bequal to\b/gi, ' = '],
    [/\bnot\b/gi, ' ¬ '],
    [/\band\b/gi, ' ∧ '],
    [/\bor\b/gi, ' ∨ '],
    [/\bimplies\b/gi, ' → '],
    [/\bis implied by\b/gi, ' ← '],
    [/\bsuch that\b/gi, ' : '],
    [/\bplus\b/gi, ' + '],
    [/\bminus\b/gi, ' − '],
    [/\btimes\b/gi, ' × '],
    [/\bdivided by\b/gi, ' ÷ '],
  ];

  for (const [pattern, replacement] of rules) {
    v = v.replace(pattern, replacement);
  }
  v = v
    .replace(/\breal numbers?\b/gi, 'ℝ')
    .replace(/\breal\b/gi, 'ℝ')
    .replace(/\bintegers?\b/gi, 'ℤ')
    .replace(/\bwhole numbers?\b/gi, 'ℕ')
    .replace(/\bnatural numbers?\b/gi, 'ℕ')
    .replace(/\brational numbers?\b/gi, 'ℚ')
    .replace(/\bcomplex numbers?\b/gi, 'ℂ');

  return v
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:)])/g, '$1')
    .replace(/([(])\s+/g, '$1')
    .replace(/¬\s+/g, '¬')
    .trim();
}

function logicWordsToSymbols(text: string): string {
  const v = String(text || '').trim();
  if (!v) return 'type a statement first.';
  const quantified = logicEnglishQuantifiers(v);
  if (quantified) return quantified;
  return logicEnglishToSymbolsSimple(v);
}

const LOGIC_TOKENS = [
  '∃≥', '∃≤', '∃!', '≔', '≜', '≝', ':=', '↔', '↚', '↛', '⊼', '⊽', '⊬', '⊨', '⊭',
  '⊢', '⊫', '⊣', '∀', '∄', '∃', '¬', '∧', '∨', '⊕', '→', '←', '⊤', '⊥', '≡', '≢',
  '∴', '∵', '∈', '∉', '∋', '∌', '⊆', '⊂', '⊇', '⊃', '∩', '∪', '∅', '≤', '≥', '≈',
  '≃', '≅', '∝', '∼', '≪', '≫', '□', '◇', '◻', '◊', '⊡', '⊠', '△',
];

function logicTokenize(text: string): string[] {
  let s = logicNormalizeArrows(text);
  s = s
    .replace(/((?:∃≥|∃≤)\d+)([a-z])(?=[a-zA-Z(])/g, '$1 $2 ')
    .replace(/(∀|∃!|∄|∃)([a-z])(?=[a-zA-Z(])/g, '$1$2 ');
  const out: string[] = [];
  let i = 0;
  while (i < s.length) {
    if (/\s/.test(s[i])) {
      i++;
      continue;
    }
    const op = LOGIC_TOKENS.find((x) => s.startsWith(x, i));
    if (op) {
      out.push(op);
      i += op.length;
      continue;
    }
    const word = s.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/);
    if (word) {
      out.push(word[0]);
      i += word[0].length;
      continue;
    }
    const num = s.slice(i).match(/^\d+(?:\.\d+)?/);
    if (num) {
      out.push(num[0]);
      i += num[0].length;
      continue;
    }
    const special = s.slice(i).match(/^[ℝℤℕℚℂ∞]/u);
    if (special) {
      out.push(special[0]);
      i++;
      continue;
    }
    if ('(){}[],:|=<>+-−×÷*/^'.includes(s[i])) {
      out.push(s[i]);
      i++;
      continue;
    }
    out.push(s[i]);
    i++;
  }
  return out;
}

function logicStripOuter(tokens: string[]): string[] {
  let a = tokens.slice();
  let changed = true;
  while (changed && a[0] === '(' && a[a.length - 1] === ')') {
    let depth = 0;
    let wraps = true;
    for (let i = 0; i < a.length; i++) {
      if (a[i] === '(') depth++;
      else if (a[i] === ')') depth--;
      if (depth === 0 && i < a.length - 1) {
        wraps = false;
        break;
      }
    }
    if (wraps) a = a.slice(1, -1);
    else changed = false;
  }
  return a;
}

function logicTopLevelSplit(
  tokens: string[],
  ops: string[],
  preferLast = true
): [string[], string, string[]] | null {
  let depth = 0;
  let found = -1;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === '(' || t === '{' || t === '[') {
      depth++;
      continue;
    }
    if (t === ')' || t === '}' || t === ']') {
      depth--;
      continue;
    }
    if (depth === 0 && ops.includes(t)) {
      found = i;
      if (!preferLast) break;
    }
  }
  if (found < 0) return null;
  return [tokens.slice(0, found), tokens[found], tokens.slice(found + 1)];
}

function logicParseRelation(left: string[], op: string, right: string[]): string {
  const l = logicParseExpression(left);
  const r = logicParseExpression(right);
  const words: Record<string, string> = {
    '=': 'equals',
    '≠': 'is not equal to',
    '<': 'is less than',
    '>': 'is greater than',
    '≤': 'is less than or equal to',
    '≥': 'is greater than or equal to',
    '≈': 'is approximately equal to',
    '≃': 'is asymptotically equal to or isomorphic to',
    '≅': 'is congruent to',
    '∝': 'is proportional to',
    '∼': 'is similar to',
    '≪': 'is much less than',
    '≫': 'is much greater than',
    '∈': 'is an element of',
    '∉': 'is not an element of',
    '∋': 'contains as an element',
    '∌': 'does not contain as an element',
    '⊆': 'is a subset of or equal to',
    '⊂': 'is a proper subset of',
    '⊇': 'is a superset of or equal to',
    '⊃': 'is a proper superset of',
    '≔': 'is defined as',
    ':=': 'is defined as',
    '≜': 'is equal by definition to',
    '≝': 'is equal by definition to',
    '⊢': 'syntactically proves',
    '⊬': 'does not syntactically prove',
    '⊨': 'logically entails',
    '⊭': 'does not logically entail',
    '↔': 'if and only if',
    '≡': 'is logically equivalent to',
    '≢': 'is not logically equivalent to',
    '⊩': 'forces or satisfies',
    '⊫': 'entails (system-dependent)',
    '⊣': 'stands in reverse derivability relation to',
    '↚': 'does not imply',
    '↛': 'does not follow from',
  };
  return `${l} ${words[op] || op} ${r}`;
}

function logicParseExpression(inputTokens: string[]): string {
  const t = logicStripOuter(inputTokens);
  if (!t.length) return 'an empty statement';

  if (t[0] === '{' && t[t.length - 1] === '}') {
    const inner = t.slice(1, -1);
    const split = logicTopLevelSplit(inner, ['|', ':'], false);
    if (split) {
      const lhs = split[0];
      if (lhs.length === 3 && lhs[1] === '∈' && logicDomainName(lhs[2])) {
        return `the set of all ${logicDomainName(lhs[2])} ${lhs[0]} such that ${logicParseExpression(split[2])}`;
      }
      return `the set of ${logicParseExpression(lhs)} such that ${logicParseExpression(split[2])}`;
    }
    return `the set containing ${logicParseExpression(inner)}`;
  }

  if (['∀', '∃', '∄', '∃!', '∃≥', '∃≤'].includes(t[0])) {
    const q = t[0];
    let k = 1;
    let count = '';
    if (q === '∃≥' || q === '∃≤') {
      if (/^\d+$/.test(t[k] || '')) count = t[k++];
    }
    const variable = t[k++] || 'x';
    let domain: string | null = null;
    if (t[k] === '∈' && t[k + 1]) {
      domain = t[k + 1];
      k += 2;
    }
    while ([',', ':'].includes(t[k])) k++;
    const body = t.slice(k);
    const dname = domain ? logicDomainName(domain) : null;
    const who = `${variable}${dname ? ' in the ' + dname : ''}`;
    const lead =
      q === '∀'
        ? `for every ${who}`
        : q === '∄'
        ? `there does not exist ${who}`
        : q === '∃!'
        ? `there exists exactly one ${who}`
        : q === '∃≥'
        ? `there are at least ${count || 'n'} values of ${who}`
        : q === '∃≤'
        ? `there are at most ${count || 'n'} values of ${who}`
        : `there exists ${who}`;
    if (!body.length) return lead;
    const condition = logicParseExpression(body);
    return q === '∀' ? `${lead}, ${condition}` : `${lead} such that ${condition}`;
  }

  if (t.length === 1) {
    const atom = t[0];
    if (atom === '⊤') return 'true (a tautology)';
    if (atom === '⊥') return 'false (a contradiction)';
    if (atom === '∅') return 'the empty set';
    if (atom === '△') return 'a specialized contradiction marker';
    return atom;
  }

  let split = logicTopLevelSplit(t, ['∴', '∵'], true);
  if (split) {
    return split[1] === '∴'
      ? `${logicParseExpression(split[0])}; therefore, ${logicParseExpression(split[2])}`
      : `${logicParseExpression(split[0])} because ${logicParseExpression(split[2])}`;
  }

  split = logicTopLevelSplit(t, ['↔', '≡', '≢'], true);
  if (split) return logicParseRelation(split[0], split[1], split[2]);

  split = logicTopLevelSplit(t, ['→', '←', '↚', '↛'], false);
  if (split) {
    const l = logicParseExpression(split[0]);
    const r = logicParseExpression(split[2]);
    if (split[1] === '→') return `if ${l}, then ${r}`;
    if (split[1] === '←') return `${l} is implied by ${r}`;
    return logicParseRelation(split[0], split[1], split[2]);
  }

  split = logicTopLevelSplit(t, ['∨', '⊕', '⊽'], true);
  if (split) {
    const l = logicParseExpression(split[0]);
    const r = logicParseExpression(split[2]);
    return split[1] === '∨'
      ? `${l} or ${r}`
      : split[1] === '⊕'
      ? `${l} or ${r}, but not both`
      : `it is not the case that either ${l} or ${r} is true`;
  }

  split = logicTopLevelSplit(t, ['∧', '⊼'], true);
  if (split) {
    const l = logicParseExpression(split[0]);
    const r = logicParseExpression(split[2]);
    return split[1] === '∧'
      ? `${l} and ${r}`
      : `it is not the case that both ${l} and ${r} are true`;
  }

  const relationOps = [
    '=', '≠', '<', '>', '≤', '≥', '≈', '≃', '≅', '∝', '∼', '≪', '≫',
    '∈', '∉', '∋', '∌', '⊆', '⊂', '⊇', '⊃', '≔', ':=', '≜', '≝',
    '⊢', '⊬', '⊨', '⊭', '⊩', '⊫', '⊣',
  ];
  split = logicTopLevelSplit(t, relationOps, true);
  if (split) return logicParseRelation(split[0], split[1], split[2]);

  split = logicTopLevelSplit(t, ['∩', '∪'], true);
  if (split) {
    const l = logicParseExpression(split[0]);
    const r = logicParseExpression(split[2]);
    return split[1] === '∩' ? `the intersection of ${l} and ${r}` : `the union of ${l} and ${r}`;
  }

  if (t[0] === '¬') return `it is not the case that (${logicParseExpression(t.slice(1))})`;
  if (t[0] === '□' || t[0] === '◻') return `necessarily, ${logicParseExpression(t.slice(1))}`;
  if (t[0] === '◇' || t[0] === '◊') return `possibly, ${logicParseExpression(t.slice(1))}`;
  if (t[0] === '⊡') return `always, ${logicParseExpression(t.slice(1))}`;
  if (t[0] === '⊠') return `never, ${logicParseExpression(t.slice(1))}`;

  return t
    .join(' ')
    .replace(/\s+([,.;:)\]}])/g, '$1')
    .replace(/\s+\(/g, '(')
    .replace(/([(\[{])\s+/g, '$1')
    .trim();
}

function logicSymbolsToWords(text: string): string {
  const normalized = logicNormalizeArrows(String(text || '').trim());
  if (!normalized) return 'type a symbolic expression first.';
  const tokens = logicTokenize(normalized);
  return logicParseExpression(tokens);
}

export function translateLogic(text: string, mode: 'auto' | 'english' | 'symbols' = 'auto'): string {
  const raw = String(text || '').trim();
  if (!raw) return 'type a statement or symbolic expression first.';
  const hasLogicGlyph = /[¬∧∨⊕→←↔↚↛⊼⊽⊤⊥≡≢⊢⊬⊨⊭∴∵∀∃∄∈∉∋∌⊆⊂⊇⊃∩∪∅≤≥≈≃≅∝∼≪≫□◇◻◊⊡⊠⊣⊩⊫△ℝℤℕℚℂ]/u.test(raw);
  const normalized = logicNormalizeArrows(raw);
  const hasMathRelation =
    /(?:<=|>=|!=|<->|->|=>|[<>≤≥=≠])/u.test(raw) &&
    !/\b(?:and|or|not|if|then|there|for|exists|implies|equal|less|greater)\b/i.test(raw);
  const direction = mode === 'auto' ? (hasLogicGlyph || hasMathRelation ? 'symbols' : 'english') : mode;
  return direction === 'symbols' ? logicSymbolsToWords(normalized) : logicWordsToSymbols(raw.toLowerCase());
}
