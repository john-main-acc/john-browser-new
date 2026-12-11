export interface Complex {
  re: number;
  im: number;
}

export type AngleMode = 'deg' | 'rad';

export interface EvalResult {
  value: Complex;
  formatted: string;
  latex: string;
  isReal: boolean;
}

const EPS = 1e-11;

export function cleanFloat(n: number): number {
  if (!Number.isFinite(n)) return n;
  if (Math.abs(n) < EPS) return 0;
  const rounded = Number(n.toPrecision(12));
  return Math.abs(rounded) < EPS ? 0 : rounded;
}

export function cleanComplex(z: Complex): Complex {
  return { re: cleanFloat(z.re), im: cleanFloat(z.im) };
}

export function isRealComplex(z: Complex): boolean {
  return Math.abs(z.im) < EPS;
}

export function c(re: number, im = 0): Complex {
  return { re, im };
}

export function cAdd(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im };
}

export function cSub(a: Complex, b: Complex): Complex {
  return { re: a.re - b.re, im: a.im - b.im };
}

export function cMul(a: Complex, b: Complex): Complex {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  };
}

export function cDiv(a: Complex, b: Complex): Complex {
  const denom = b.re * b.re + b.im * b.im;
  if (denom === 0) throw new Error('division by zero');
  return {
    re: (a.re * b.re + a.im * b.im) / denom,
    im: (a.im * b.re - a.re * b.im) / denom,
  };
}

export function cAbs(a: Complex): number {
  return Math.hypot(a.re, a.im);
}

export function cArg(a: Complex): number {
  if (a.re === 0 && a.im === 0) return 0;
  return Math.atan2(a.im, a.re);
}

export function cConj(a: Complex): Complex {
  return { re: a.re, im: -a.im };
}

export function cExp(a: Complex): Complex {
  const r = Math.exp(a.re);
  return { re: r * Math.cos(a.im), im: r * Math.sin(a.im) };
}

export function cLn(a: Complex): Complex {
  const r = cAbs(a);
  if (r === 0) throw new Error('logarithm of zero');
  return { re: Math.log(r), im: cArg(a) };
}

export function cSqrt(a: Complex): Complex {
  if (a.im === 0 && a.re >= 0) {
    return { re: Math.sqrt(a.re), im: 0 };
  }
  const r = cAbs(a);
  const re = Math.sqrt((r + a.re) / 2);
  const imSign = a.im < 0 ? -1 : 1;
  const im = imSign * Math.sqrt(Math.max(0, (r - a.re) / 2));
  return { re, im };
}

export function cPow(a: Complex, b: Complex): Complex {
  if (Math.abs(a.re) < EPS && Math.abs(a.im) < EPS) {
    if (Math.abs(b.im) < EPS && Math.abs(b.re) < EPS) return c(1, 0);
    if (b.re > 0) return c(0, 0);
    throw new Error('zero to negative power');
  }
  if (Math.abs(b.im) < EPS && Number.isInteger(b.re) && Math.abs(b.re) <= 1000) {
    const expInt = Math.trunc(b.re);
    if (expInt === 0) return c(1, 0);
    let base = expInt < 0 ? cDiv(c(1, 0), a) : a;
    let n = Math.abs(expInt);
    let res = c(1, 0);
    while (n > 0) {
      if (n & 1) res = cMul(res, base);
      base = cMul(base, base);
      n >>= 1;
    }
    return res;
  }
  return cExp(cMul(b, cLn(a)));
}

export function cSin(a: Complex): Complex {
  return {
    re: Math.sin(a.re) * Math.cosh(a.im),
    im: Math.cos(a.re) * Math.sinh(a.im),
  };
}

export function cCos(a: Complex): Complex {
  return {
    re: Math.cos(a.re) * Math.cosh(a.im),
    im: -Math.sin(a.re) * Math.sinh(a.im),
  };
}

export function cTan(a: Complex): Complex {
  return cDiv(cSin(a), cCos(a));
}

export function cSinh(a: Complex): Complex {
  return {
    re: Math.sinh(a.re) * Math.cos(a.im),
    im: Math.cosh(a.re) * Math.sin(a.im),
  };
}

export function cCosh(a: Complex): Complex {
  return {
    re: Math.cosh(a.re) * Math.cos(a.im),
    im: Math.sinh(a.re) * Math.sin(a.im),
  };
}

export function cTanh(a: Complex): Complex {
  return cDiv(cSinh(a), cCosh(a));
}

export function cAsin(a: Complex): Complex {
  // -i * ln(i*z + sqrt(1 - z^2))
  const iz = c(-a.im, a.re);
  const oneMinusZ2 = cSub(c(1, 0), cMul(a, a));
  const lnTerm = cLn(cAdd(iz, cSqrt(oneMinusZ2)));
  return cMul(c(0, -1), lnTerm);
}

export function cAcos(a: Complex): Complex {
  // pi/2 - asin(z)
  return cSub(c(Math.PI / 2, 0), cAsin(a));
}

export function cAtan(a: Complex): Complex {
  // (i/2) * ln((i + z) / (i - z))
  const num = cAdd(c(0, 1), a);
  const den = cSub(c(0, 1), a);
  return cMul(c(0, 0.5), cLn(cDiv(num, den)));
}

export function cAsinh(a: Complex): Complex {
  return cLn(cAdd(a, cSqrt(cAdd(cMul(a, a), c(1, 0)))));
}

export function cAcosh(a: Complex): Complex {
  return cLn(cAdd(a, cMul(cSqrt(cAdd(a, c(1, 0))), cSqrt(cSub(a, c(1, 0))))));
}

export function cAtanh(a: Complex): Complex {
  return cMul(c(0.5, 0), cLn(cDiv(cAdd(c(1, 0), a), cSub(c(1, 0), a))));
}

function factorialReal(n: number): number {
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) {
    throw new Error('factorial requires non-negative integer');
  }
  if (n > 170) throw new Error('factorial overflow');
  let res = 1;
  for (let k = 2; k <= n; k++) res *= k;
  return res;
}

function gcdInt(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function lcmInt(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(Math.round(a) * Math.round(b)) / gcdInt(a, b);
}

function nCrReal(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error('invalid nCr arguments');
  }
  const k = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - k + i)) / i;
  }
  return Math.round(res);
}

function nPrReal(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new Error('invalid nPr arguments');
  }
  let res = 1;
  for (let i = 0; i < r; i++) {
    res *= n - i;
  }
  return res;
}

export function formatRealNumber(n: number): string {
  const v = cleanFloat(n);
  if (!Number.isFinite(v)) return String(v);
  if (v === 0) return '0';
  const abs = Math.abs(v);
  if (abs >= 1e12 || (abs > 0 && abs < 1e-7)) {
    return v.toExponential(6).replace(/\.?0+e/, 'E');
  }
  return String(v);
}

export function formatRealLatex(n: number): string {
  const v = cleanFloat(n);
  if (!Number.isFinite(v)) return '\\text{undefined}';
  if (v === 0) return '0';
  const abs = Math.abs(v);
  if (abs >= 1e12 || (abs > 0 && abs < 1e-7)) {
    const [mant, exp] = v.toExponential(6).split('e');
    const cleanMant = mant.replace(/\.?0+$/, '');
    const cleanExp = Number(exp);
    return `${cleanMant} \\times 10^{${cleanExp}}`;
  }
  return String(v);
}

export function formatComplex(zInput: Complex): string {
  const z = cleanComplex(zInput);
  if (!Number.isFinite(z.re) || !Number.isFinite(z.im)) return 'error';
  if (z.im === 0) return formatRealNumber(z.re);
  const imAbs = Math.abs(z.im);
  const imText = imAbs === 1 ? 'i' : `${formatRealNumber(imAbs)}i`;
  if (z.re === 0) return z.im < 0 ? `-${imText}` : imText;
  return z.im < 0 ? `${formatRealNumber(z.re)} - ${imText}` : `${formatRealNumber(z.re)} + ${imText}`;
}

export function formatComplexLatex(zInput: Complex): string {
  const z = cleanComplex(zInput);
  if (!Number.isFinite(z.re) || !Number.isFinite(z.im)) return '\\text{error}';
  if (z.im === 0) return formatRealLatex(z.re);
  const imAbs = Math.abs(z.im);
  const imText = imAbs === 1 ? 'i' : `${formatRealLatex(imAbs)}i`;
  if (z.re === 0) return z.im < 0 ? `-${imText}` : imText;
  return z.im < 0 ? `${formatRealLatex(z.re)} - ${imText}` : `${formatRealLatex(z.re)} + ${imText}`;
}

type Token =
  | { type: 'num'; value: number }
  | { type: 'id'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'comma' };

const CONSTANTS: Record<string, Complex> = {
  pi: c(Math.PI, 0),
  tau: c(Math.PI * 2, 0),
  e: c(Math.E, 0),
  phi: c((1 + Math.sqrt(5)) / 2, 0),
  i: c(0, 1),
};

function tokenize(raw: string): Token[] {
  const s = raw
    .replace(/×/g, '*')
    .replace(/·/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, ' pi ')
    .replace(/τ/g, ' tau ')
    .replace(/φ/g, ' phi ')
    .replace(/√/g, ' sqrt');

  const tokens: Token[] = [];
  let idx = 0;

  while (idx < s.length) {
    const ch = s[idx];
    if (/\s/.test(ch)) {
      idx++;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let end = idx;
      let dotSeen = false;
      while (end < s.length && (/[0-9]/.test(s[end]) || (s[end] === '.' && !dotSeen))) {
        if (s[end] === '.') dotSeen = true;
        end++;
      }
      // Uppercase E scientific notation like 1.5E-4 or 2E8
      if (end < s.length && s[end] === 'E') {
        let expEnd = end + 1;
        if (expEnd < s.length && (s[expEnd] === '+' || s[expEnd] === '-')) expEnd++;
        const digitStart = expEnd;
        while (expEnd < s.length && /[0-9]/.test(s[expEnd])) expEnd++;
        if (expEnd > digitStart) end = expEnd;
      }
      const numStr = s.slice(idx, end);
      const val = Number(numStr);
      if (!Number.isFinite(val)) throw new Error('invalid number');
      tokens.push({ type: 'num', value: val });
      idx = end;
      continue;
    }

    if (/[a-zA-Z_]/.test(ch)) {
      let end = idx + 1;
      while (end < s.length && /[a-zA-Z0-9_]/.test(s[end])) end++;
      const word = s.slice(idx, end).toLowerCase();
      if (word === 'mod') {
        tokens.push({ type: 'op', value: 'mod' });
      } else {
        tokens.push({ type: 'id', value: word });
      }
      idx = end;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      idx++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      idx++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'comma' });
      idx++;
      continue;
    }
    if (ch === '*' && s[idx + 1] === '*') {
      tokens.push({ type: 'op', value: '^' });
      idx += 2;
      continue;
    }
    if ('+-*/^!%∠'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      idx++;
      continue;
    }

    throw new Error(`unexpected character: ${ch}`);
  }

  return tokens;
}

export function evaluateScientific(
  expr: string,
  opts: {
    angleMode?: AngleMode;
    ans?: Complex;
    vars?: Record<string, Complex>;
  } = {}
): EvalResult {
  const angleMode = opts.angleMode ?? 'deg';
  const ans = opts.ans ?? c(0, 0);
  const vars = opts.vars ?? {};

  const tokens = tokenize(expr);
  if (tokens.length === 0) {
    throw new Error('empty expression');
  }

  let pos = 0;

  const peek = () => tokens[pos];
  const next = () => tokens[pos++];

  function canStartFactor(tok?: Token): boolean {
    if (!tok) return false;
    return tok.type === 'num' || tok.type === 'id' || tok.type === 'lparen';
  }

  function toRad(z: Complex): Complex {
    if (angleMode === 'rad') return z;
    return { re: (z.re * Math.PI) / 180, im: (z.im * Math.PI) / 180 };
  }

  function fromRad(z: Complex): Complex {
    if (angleMode === 'rad') return z;
    return { re: (z.re * 180) / Math.PI, im: (z.im * 180) / Math.PI };
  }

  function expectReal(z: Complex, fnName: string): number {
    if (!isRealComplex(z)) throw new Error(`${fnName} expects real input`);
    return z.re;
  }

  function callFunction(name: string, args: Complex[]): Complex {
    const checkCount = (min: number, max = min) => {
      if (args.length < min || args.length > max) {
        throw new Error(`${name} expects ${min === max ? min : `${min}..${max}`} argument(s)`);
      }
    };

    switch (name) {
      case 'sin':
        checkCount(1);
        return cSin(toRad(args[0]));
      case 'cos':
        checkCount(1);
        return cCos(toRad(args[0]));
      case 'tan':
        checkCount(1);
        return cTan(toRad(args[0]));
      case 'csc':
        checkCount(1);
        return cDiv(c(1, 0), cSin(toRad(args[0])));
      case 'sec':
        checkCount(1);
        return cDiv(c(1, 0), cCos(toRad(args[0])));
      case 'cot':
        checkCount(1);
        return cDiv(cCos(toRad(args[0])), cSin(toRad(args[0])));
      case 'asin':
      case 'arcsin':
        checkCount(1);
        return fromRad(cAsin(args[0]));
      case 'acos':
      case 'arccos':
        checkCount(1);
        return fromRad(cAcos(args[0]));
      case 'atan':
      case 'arctan':
        checkCount(1);
        return fromRad(cAtan(args[0]));
      case 'atan2': {
        checkCount(2);
        const y = expectReal(args[0], 'atan2');
        const x = expectReal(args[1], 'atan2');
        return fromRad(c(Math.atan2(y, x), 0));
      }
      case 'sinh':
        checkCount(1);
        return cSinh(args[0]);
      case 'cosh':
        checkCount(1);
        return cCosh(args[0]);
      case 'tanh':
        checkCount(1);
        return cTanh(args[0]);
      case 'asinh':
        checkCount(1);
        return cAsinh(args[0]);
      case 'acosh':
        checkCount(1);
        return cAcosh(args[0]);
      case 'atanh':
        checkCount(1);
        return cAtanh(args[0]);
      case 'ln':
        checkCount(1);
        return cLn(args[0]);
      case 'log': {
        checkCount(1, 2);
        if (args.length === 1) {
          return cDiv(cLn(args[0]), c(Math.LN10, 0));
        }
        return cDiv(cLn(args[1]), cLn(args[0]));
      }
      case 'log10':
        checkCount(1);
        return cDiv(cLn(args[0]), c(Math.LN10, 0));
      case 'log2':
        checkCount(1);
        return cDiv(cLn(args[0]), c(Math.LN2, 0));
      case 'exp':
        checkCount(1);
        return cExp(args[0]);
      case 'sqrt':
        checkCount(1);
        return cSqrt(args[0]);
      case 'cbrt': {
        checkCount(1);
        if (isRealComplex(args[0])) return c(Math.cbrt(args[0].re), 0);
        return cPow(args[0], c(1 / 3, 0));
      }
      case 'root': {
        checkCount(2);
        const n = expectReal(args[0], 'root');
        if (n === 0) throw new Error('zeroth root undefined');
        if (isRealComplex(args[1]) && args[1].re < 0 && Number.isInteger(n) && Math.abs(n % 2) === 1) {
          return c(-Math.pow(-args[1].re, 1 / n), 0);
        }
        return cPow(args[1], c(1 / n, 0));
      }
      case 'pow':
        checkCount(2);
        return cPow(args[0], args[1]);
      case 'abs':
        checkCount(1);
        return c(cAbs(args[0]), 0);
      case 'arg':
        checkCount(1, 2);
        if (args.length === 2) {
          const x = expectReal(args[0], 'arg');
          const y = expectReal(args[1], 'arg');
          return fromRad(c(Math.atan2(y, x), 0));
        }
        return fromRad(c(cArg(args[0]), 0));
      case 're':
        checkCount(1);
        return c(args[0].re, 0);
      case 'im':
        checkCount(1);
        return c(args[0].im, 0);
      case 'conj':
        checkCount(1);
        return cConj(args[0]);
      case 'rect': {
        checkCount(2);
        const r = expectReal(args[0], 'rect');
        const ang = expectReal(toRad(args[1]), 'rect');
        return c(r * Math.cos(ang), r * Math.sin(ang));
      }
      case 'polar': {
        checkCount(2);
        const x = expectReal(args[0], 'polar');
        const y = expectReal(args[1], 'polar');
        return c(Math.hypot(x, y), 0);
      }
      case 'floor':
        checkCount(1);
        return c(Math.floor(expectReal(args[0], 'floor')), 0);
      case 'ceil':
        checkCount(1);
        return c(Math.ceil(expectReal(args[0], 'ceil')), 0);
      case 'round':
        checkCount(1);
        return c(Math.round(expectReal(args[0], 'round')), 0);
      case 'sign':
        checkCount(1);
        return c(Math.sign(expectReal(args[0], 'sign')), 0);
      case 'fact':
        checkCount(1);
        return c(factorialReal(expectReal(args[0], 'fact')), 0);
      case 'ncr':
      case 'comb':
        checkCount(2);
        return c(nCrReal(expectReal(args[0], name), expectReal(args[1], name)), 0);
      case 'npr':
      case 'perm':
        checkCount(2);
        return c(nPrReal(expectReal(args[0], name), expectReal(args[1], name)), 0);
      case 'gcd':
        checkCount(2, 16);
        return c(args.map((a) => expectReal(a, 'gcd')).reduce((acc, v) => gcdInt(acc, v)), 0);
      case 'lcm':
        checkCount(2, 16);
        return c(args.map((a) => expectReal(a, 'lcm')).reduce((acc, v) => lcmInt(acc, v)), 0);
      case 'mod': {
        checkCount(2);
        const a = expectReal(args[0], 'mod');
        const b = expectReal(args[1], 'mod');
        if (b === 0) throw new Error('modulo by zero');
        return c(((a % b) + b) % b, 0);
      }
      case 'min':
        checkCount(1, 32);
        return c(Math.min(...args.map((a) => expectReal(a, 'min'))), 0);
      case 'max':
        checkCount(1, 32);
        return c(Math.max(...args.map((a) => expectReal(a, 'max'))), 0);
      case 'sum':
        checkCount(1, 32);
        return args.reduce((acc, v) => cAdd(acc, v), c(0, 0));
      case 'avg':
        checkCount(1, 32);
        return cDiv(
          args.reduce((acc, v) => cAdd(acc, v), c(0, 0)),
          c(args.length, 0)
        );
      default:
        throw new Error(`unknown function: ${name}`);
    }
  }

  function parseAdd(): Complex {
    let left = parseMul();
    while (true) {
      const t = peek();
      if (t?.type === 'op' && (t.value === '+' || t.value === '-')) {
        next();
        const right = parseMul();
        left = t.value === '+' ? cAdd(left, right) : cSub(left, right);
      } else {
        break;
      }
    }
    return left;
  }

  function parseMul(): Complex {
    let left = parsePolar();
    while (true) {
      const t = peek();
      if (t?.type === 'op' && (t.value === '*' || t.value === '/' || t.value === 'mod')) {
        next();
        const right = parsePolar();
        if (t.value === '*') left = cMul(left, right);
        else if (t.value === '/') left = cDiv(left, right);
        else {
          const a = expectReal(left, 'mod');
          const b = expectReal(right, 'mod');
          if (b === 0) throw new Error('modulo by zero');
          left = c(((a % b) + b) % b, 0);
        }
      } else if (canStartFactor(t)) {
        // Implicit multiplication (e.g., 2pi, 3(x+1), 4i, (a)(b))
        const right = parsePolar();
        left = cMul(left, right);
      } else {
        break;
      }
    }
    return left;
  }

  function parsePolar(): Complex {
    let left = parseUnary();
    while (true) {
      const t = peek();
      if (t?.type === 'op' && t.value === '∠') {
        next();
        const angle = parseUnary();
        const r = expectReal(left, 'polar');
        const theta = expectReal(toRad(angle), 'polar');
        left = c(r * Math.cos(theta), r * Math.sin(theta));
      } else {
        break;
      }
    }
    return left;
  }

  function parseUnary(): Complex {
    const t = peek();
    if (t?.type === 'op' && (t.value === '+' || t.value === '-')) {
      next();
      const val = parseUnary();
      return t.value === '-' ? c(-val.re, -val.im) : val;
    }
    return parsePow();
  }

  function parsePow(): Complex {
    const base = parsePostfix();
    const t = peek();
    if (t?.type === 'op' && t.value === '^') {
      next();
      const exp = parseUnary();
      return cPow(base, exp);
    }
    return base;
  }

  function parsePostfix(): Complex {
    let val = parsePrimary();
    while (true) {
      const t = peek();
      if (t?.type === 'op' && t.value === '!') {
        next();
        val = c(factorialReal(expectReal(val, '!')), 0);
      } else if (t?.type === 'op' && t.value === '%') {
        next();
        val = cDiv(val, c(100, 0));
      } else {
        break;
      }
    }
    return val;
  }

  function parsePrimary(): Complex {
    const t = peek();
    if (!t) throw new Error('unexpected end of expression');

    if (t.type === 'num') {
      next();
      return c(t.value, 0);
    }

    if (t.type === 'lparen') {
      next();
      const val = parseAdd();
      const close = next();
      if (close?.type !== 'rparen') throw new Error('missing )');
      return val;
    }

    if (t.type === 'id') {
      next();
      const name = t.value;
      if (peek()?.type === 'lparen') {
        next();
        const args: Complex[] = [];
        if (peek()?.type !== 'rparen') {
          args.push(parseAdd());
          while (peek()?.type === 'comma') {
            next();
            args.push(parseAdd());
          }
        }
        const close = next();
        if (close?.type !== 'rparen') throw new Error('missing )');
        return callFunction(name, args);
      }

      if (name === 'ans') return ans;
      if (Object.prototype.hasOwnProperty.call(vars, name)) return vars[name];
      if (Object.prototype.hasOwnProperty.call(CONSTANTS, name)) return CONSTANTS[name];

      // Support compact syntax like sin30 or sqrt2 without parentheses if not a variable
      if (
        ['sin', 'cos', 'tan', 'ln', 'log', 'sqrt', 'cbrt', 'abs', 'arg', 'exp'].includes(name) &&
        canStartFactor(peek())
      ) {
        return callFunction(name, [parsePow()]);
      }

      throw new Error(`unknown symbol: ${name}`);
    }

    throw new Error('unexpected token');
  }

  const rawResult = parseAdd();
  if (pos < tokens.length) {
    throw new Error('unexpected trailing input');
  }
  const value = cleanComplex(rawResult);
  if (!Number.isFinite(value.re) || !Number.isFinite(value.im)) {
    throw new Error('result is undefined');
  }

  return {
    value,
    formatted: formatComplex(value),
    latex: formatComplexLatex(value),
    isReal: isRealComplex(value),
  };
}

export function calcExpression(expr: string): number {
  const res = evaluateScientific(expr, { angleMode: 'deg' });
  if (!res.isReal) {
    throw new Error('complex result');
  }
  return res.value.re;
}

export interface BaseConversionResult {
  normalizedInput: string;
  targetValue: string;
  decimalApprox: string;
  latexSteps: string;
  equivalents: { base: number; label: string; value: string }[];
}

const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';

function bigIntPow(base: bigint, exp: number): bigint {
  let res = 1n;
  let b = base;
  let e = exp;
  while (e > 0) {
    if (e & 1) res *= b;
    b *= b;
    e >>= 1;
  }
  return res;
}

function formatBigIntBase(n: bigint, base: number): string {
  if (n === 0n) return '0';
  const b = BigInt(base);
  let cur = n < 0n ? -n : n;
  const out: string[] = [];
  while (cur > 0n) {
    out.push(DIGITS[Number(cur % b)]);
    cur /= b;
  }
  return out.reverse().join('');
}

function convertNormalizedToBase(
  sign: string,
  intPartBig: bigint,
  fracDigits: number[],
  fromBase: number,
  toBase: number,
  precision = 14
): string {
  const intOut = formatBigIntBase(intPartBig, toBase);
  if (fracDigits.length === 0) {
    return (intPartBig === 0n ? '' : sign) + intOut;
  }

  const bFrom = BigInt(fromBase);
  const bTo = BigInt(toBase);
  const denom = bigIntPow(bFrom, fracDigits.length);
  let numer = 0n;
  for (const d of fracDigits) {
    numer = numer * bFrom + BigInt(d);
  }

  let fracOut = '';
  let rem = numer;
  for (let step = 0; step < precision && rem > 0n; step++) {
    rem *= bTo;
    const digit = Number(rem / denom);
    rem %= denom;
    fracOut += DIGITS[digit];
  }

  const prefix = intPartBig === 0n && numer === 0n ? '' : sign;
  return fracOut ? `${prefix}${intOut}.${fracOut}` : `${prefix}${intOut}`;
}

export function convertBase(rawInput: string, fromBase: number, toBase: number): BaseConversionResult {
  if (fromBase < 2 || fromBase > 36 || toBase < 2 || toBase > 36) {
    throw new Error('base must be between 2 and 36');
  }
  const cleaned = rawInput.trim().toLowerCase();
  if (!cleaned) throw new Error('enter a number to convert');

  let sign = '';
  let body = cleaned;
  if (body.startsWith('-')) {
    sign = '-';
    body = body.slice(1);
  } else if (body.startsWith('+')) {
    body = body.slice(1);
  }

  if (!body || body === '.') throw new Error('enter valid digits');
  const dotParts = body.split('.');
  if (dotParts.length > 2) throw new Error('only one decimal point allowed');

  const intStr = dotParts[0] || '0';
  const fracStr = dotParts[1] || '';

  const parseDigits = (str: string): number[] => {
    const arr: number[] = [];
    for (const ch of str) {
      const idx = DIGITS.indexOf(ch);
      if (idx < 0 || idx >= fromBase) {
        throw new Error(`digit "${ch}" is not valid in base ${fromBase}`);
      }
      arr.push(idx);
    }
    return arr;
  };

  const intDigits = parseDigits(intStr);
  const fracDigits = parseDigits(fracStr);

  const bFrom = BigInt(fromBase);
  let intBig = 0n;
  for (const d of intDigits) {
    intBig = intBig * bFrom + BigInt(d);
  }

  const normalizedInput = `${sign}${intStr}${fracStr ? `.${fracStr}` : ''}`;
  const targetValue = convertNormalizedToBase(sign, intBig, fracDigits, fromBase, toBase);
  const decimalApprox = convertNormalizedToBase(sign, intBig, fracDigits, fromBase, 10);

  let latexSteps = '';
  if (intDigits.length + fracDigits.length <= 10) {
    const terms: string[] = [];
    intDigits.forEach((d, idx) => {
      const pow = intDigits.length - 1 - idx;
      terms.push(`${d} \\cdot ${fromBase}^{${pow}}`);
    });
    fracDigits.forEach((d, idx) => {
      terms.push(`${d} \\cdot ${fromBase}^{-${idx + 1}}`);
    });
    const signPrefix = sign ? '-' : '';
    const wrappedTerms = sign ? `\\left(${terms.join(' + ')}\\right)` : terms.join(' + ');
    latexSteps = `(${normalizedInput})_{${fromBase}} = ${signPrefix}${wrappedTerms} = (${decimalApprox})_{10} = (${targetValue})_{${toBase}}`;
  } else {
    latexSteps = `(${normalizedInput})_{${fromBase}} = (${targetValue})_{${toBase}}`;
  }

  const commonBases: [number, string][] = [
    [2, 'binary (base 2)'],
    [6, 'sjenaru (base 6)'],
    [8, 'octal (base 8)'],
    [10, 'decimal (base 10)'],
    [12, 'duodecimal (base 12)'],
    [16, 'hexadecimal (base 16)'],
  ];

  const equivalents = commonBases.map(([base, label]) => ({
    base,
    label,
    value: convertNormalizedToBase(sign, intBig, fracDigits, fromBase, base),
  }));

  return {
    normalizedInput,
    targetValue,
    decimalApprox,
    latexSteps,
    equivalents,
  };
}
