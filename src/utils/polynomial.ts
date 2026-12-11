import {
  c,
  cAdd,
  cDiv,
  cMul,
  cSub,
  cleanComplex,
  cleanFloat,
  type Complex,
  formatComplexLatex,
  formatRealLatex,
  isRealComplex,
} from './calculator';

export interface PolynomialAnalysis {
  coefficients: number[]; // descending: [a_n, ..., a_0]
  degree: number;
  latex: string;
  derivativeLatex: string;
  secondDerivativeLatex: string;
  integralLatex: string;
  discriminantLatex: string | null;
  roots: Complex[];
  rootsLatex: string[];
}

const POLY_EPS = 1e-9;

export function normalizePoly(coeffs: number[]): number[] {
  const arr = coeffs.map((v) => (Math.abs(v) < 1e-13 ? 0 : v));
  let firstNonZero = 0;
  while (firstNonZero < arr.length - 1 && Math.abs(arr[firstNonZero]) < 1e-12) {
    firstNonZero++;
  }
  return arr.slice(firstNonZero);
}

/**
 * Parses either:
 * - algebraic expression: "2x^3 - 3x^2 - 8x + 12", "-x^2 + 1", "5x - 10"
 * - comma-separated coefficients (descending): "2, -3, -8, 12"
 */
export function parsePolynomial(rawInput: string): number[] {
  const raw = rawInput
    .trim()
    .replace(/−/g, '-')
    .replace(/×/g, '*')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3');

  if (!raw) throw new Error('enter a polynomial');

  if (raw.includes(',') && !/[a-zA-Z]/.test(raw)) {
    const parts = raw.split(',').map((s) => Number(s.trim()));
    if (parts.some((n) => !Number.isFinite(n))) {
      throw new Error('invalid coefficient list');
    }
    return normalizePoly(parts);
  }

  const compact = raw.replace(/\s+/g, '');
  // Match signed terms like +2x^3, -x^2, +5*x, -7
  const termRe = /([+-]?(?:(?:\d+(?:\.\d*)?|\.\d+)\*?x(?:\^\d+)?|x(?:\^\d+)?|(?:\d+(?:\.\d*)?|\.\d+)))/gi;
  let consumed = 0;
  const termMap = new Map<number, number>();
  let maxDeg = 0;

  let m: RegExpExecArray | null;
  while ((m = termRe.exec(compact)) !== null) {
    if (m.index !== consumed) {
      throw new Error(`invalid syntax near "${compact.slice(consumed, m.index + 3)}"`);
    }
    consumed = m.index + m[0].length;
    const token = m[0].toLowerCase();

    if (!token.includes('x')) {
      const val = Number(token);
      if (!Number.isFinite(val)) throw new Error('invalid constant term');
      termMap.set(0, (termMap.get(0) ?? 0) + val);
    } else {
      const [coefPart, powPart] = token.split('x');
      let coef: number;
      if (coefPart === '' || coefPart === '+' || coefPart === '+*') coef = 1;
      else if (coefPart === '-' || coefPart === '-*') coef = -1;
      else {
        const cleanedCoef = coefPart.replace(/\*$/, '');
        coef = Number(cleanedCoef);
      }
      if (!Number.isFinite(coef)) throw new Error('invalid coefficient');

      let deg = 1;
      if (powPart) {
        if (!powPart.startsWith('^')) throw new Error('invalid exponent');
        deg = Number(powPart.slice(1));
        if (!Number.isInteger(deg) || deg < 0 || deg > 30) {
          throw new Error('exponent must be an integer between 0 and 30');
        }
      }
      maxDeg = Math.max(maxDeg, deg);
      termMap.set(deg, (termMap.get(deg) ?? 0) + coef);
    }
  }

  if (consumed !== compact.length) {
    throw new Error(`could not parse "${compact.slice(consumed)}"`);
  }

  const coeffs: number[] = [];
  for (let d = maxDeg; d >= 0; d--) {
    coeffs.push(termMap.get(d) ?? 0);
  }
  return normalizePoly(coeffs);
}

export function polynomialToLatex(rawCoeffs: number[], variable = 'x'): string {
  const coeffs = normalizePoly(rawCoeffs);
  const deg = coeffs.length - 1;
  if (deg === 0 && Math.abs(coeffs[0]) < 1e-12) return '0';

  const parts: string[] = [];
  coeffs.forEach((coef, idx) => {
    const cClean = cleanFloat(coef);
    if (cClean === 0) return;
    const p = deg - idx;
    const absC = Math.abs(cClean);
    const sign = cClean < 0 ? '-' : '+';

    let term = '';
    if (p === 0) {
      term = formatRealLatex(absC);
    } else {
      const coefText = absC === 1 ? '' : formatRealLatex(absC);
      const varText = p === 1 ? variable : `${variable}^{${p}}`;
      term = `${coefText}${varText}`;
    }

    if (parts.length === 0) {
      parts.push(sign === '-' ? `-${term}` : term);
    } else {
      parts.push(` ${sign} ${term}`);
    }
  });

  return parts.length ? parts.join('') : '0';
}

export function polyEval(coeffs: number[], x: Complex): Complex {
  let acc = c(0, 0);
  for (const coef of coeffs) {
    acc = cAdd(cMul(acc, x), c(coef, 0));
  }
  return cleanComplex(acc);
}

export function polyDerivative(coeffs: number[]): number[] {
  const norm = normalizePoly(coeffs);
  const deg = norm.length - 1;
  if (deg <= 0) return [0];
  const out: number[] = [];
  for (let i = 0; i < deg; i++) {
    out.push(norm[i] * (deg - i));
  }
  return normalizePoly(out);
}

export function polyIntegral(coeffs: number[]): number[] {
  const norm = normalizePoly(coeffs);
  const deg = norm.length - 1;
  if (deg === 0 && norm[0] === 0) return [0];
  const out: number[] = [];
  for (let i = 0; i <= deg; i++) {
    out.push(norm[i] / (deg - i + 1));
  }
  out.push(0);
  return out;
}

export function polyAdd(a: number[], b: number[]): number[] {
  const len = Math.max(a.length, b.length);
  const out: number[] = [];
  for (let i = 0; i < len; i++) {
    const av = a[a.length - len + i] ?? 0;
    const bv = b[b.length - len + i] ?? 0;
    out.push(av + bv);
  }
  return normalizePoly(out);
}

export function polySub(a: number[], b: number[]): number[] {
  return polyAdd(a, b.map((v) => -v));
}

export function polyMul(a: number[], b: number[]): number[] {
  const out = new Array(a.length + b.length - 1).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      out[i + j] += a[i] * b[j];
    }
  }
  return normalizePoly(out);
}

export function polyDivide(
  dividendRaw: number[],
  divisorRaw: number[]
): { quotient: number[]; remainder: number[] } {
  const dividend = normalizePoly(dividendRaw);
  const divisor = normalizePoly(divisorRaw);
  if (divisor.length === 1 && Math.abs(divisor[0]) < 1e-12) {
    throw new Error('cannot divide by zero polynomial');
  }
  if (dividend.length < divisor.length) {
    return { quotient: [0], remainder: dividend };
  }

  const work = [...dividend];
  const qLen = dividend.length - divisor.length + 1;
  const quotient = new Array(qLen).fill(0);

  for (let i = 0; i < qLen; i++) {
    const factor = work[i] / divisor[0];
    quotient[i] = factor;
    for (let j = 0; j < divisor.length; j++) {
      work[i + j] -= factor * divisor[j];
    }
  }

  return {
    quotient: normalizePoly(quotient),
    remainder: normalizePoly(work.slice(qLen)),
  };
}

function solveQuadratic(a: number, b: number, cVal: number): Complex[] {
  const disc = b * b - 4 * a * cVal;
  if (Math.abs(disc) < 1e-12) {
    const r = cleanFloat(-b / (2 * a));
    return [c(r, 0), c(r, 0)];
  }
  if (disc > 0) {
    const s = Math.sqrt(disc);
    return [c(cleanFloat((-b + s) / (2 * a)), 0), c(cleanFloat((-b - s) / (2 * a)), 0)];
  }
  const realPart = cleanFloat(-b / (2 * a));
  const imagPart = cleanFloat(Math.sqrt(-disc) / (2 * a));
  return [c(realPart, imagPart), c(realPart, -imagPart)];
}

function durandKerner(monic: number[]): Complex[] {
  const n = monic.length - 1;
  if (n === 0) return [];
  if (n === 1) return [c(cleanFloat(-monic[1]), 0)];
  if (n === 2) return solveQuadratic(1, monic[1], monic[2]);

  // Initial radius bound (Cauchy)
  const maxCoef = Math.max(1, ...monic.slice(1).map((v) => Math.abs(v)));
  const r0 = 1 + Math.min(maxCoef, 10);

  const roots: Complex[] = [];
  for (let k = 0; k < n; k++) {
    const angle = (2 * Math.PI * k) / n + 0.17;
    roots.push(c(r0 * Math.cos(angle), r0 * Math.sin(angle)));
  }

  for (let iter = 0; iter < 400; iter++) {
    let maxStep = 0;
    for (let i = 0; i < n; i++) {
      const px = polyEval(monic, roots[i]);
      let prod = c(1, 0);
      for (let j = 0; j < n; j++) {
        if (i !== j) prod = cMul(prod, cSub(roots[i], roots[j]));
      }
      const denomMag = prod.re * prod.re + prod.im * prod.im;
      if (denomMag < 1e-24) continue;
      const delta = cDiv(px, prod);
      roots[i] = cSub(roots[i], delta);
      maxStep = Math.max(maxStep, Math.hypot(delta.re, delta.im));
    }
    if (maxStep < 1e-13) break;
  }

  return roots.map((z) => ({
    re: cleanFloat(z.re),
    im: Math.abs(z.im) < POLY_EPS ? 0 : cleanFloat(z.im),
  }));
}

export function solvePolynomialRoots(rawCoeffs: number[]): Complex[] {
  const coeffs = normalizePoly(rawCoeffs);
  const deg = coeffs.length - 1;
  if (deg <= 0) return [];

  // Factor out zero roots x^k first for exactness
  let trailingZeros = 0;
  while (trailingZeros < deg && Math.abs(coeffs[coeffs.length - 1 - trailingZeros]) < 1e-12) {
    trailingZeros++;
  }

  const trimmed = coeffs.slice(0, coeffs.length - trailingZeros);
  const lead = trimmed[0];
  const monic = trimmed.map((v) => v / lead);

  const nonZeroRoots = durandKerner(monic);
  const allRoots = [
    ...Array.from({ length: trailingZeros }, () => c(0, 0)),
    ...nonZeroRoots,
  ];

  // Sort real roots first (descending/ascending), then complex conjugate pairs
  return allRoots.sort((a, b) => {
    const aReal = isRealComplex(a) ? 0 : 1;
    const bReal = isRealComplex(b) ? 0 : 1;
    if (aReal !== bReal) return aReal - bReal;
    if (Math.abs(a.re - b.re) > 1e-7) return a.re - b.re;
    return b.im - a.im;
  });
}

export function analyzePolynomial(rawInput: string): PolynomialAnalysis {
  const coefficients = parsePolynomial(rawInput);
  const degree = coefficients.length - 1;
  const deriv = polyDerivative(coefficients);
  const deriv2 = polyDerivative(deriv);
  const integ = polyIntegral(coefficients);

  let discriminantLatex: string | null = null;
  if (degree === 2) {
    const [a, b, cVal] = coefficients;
    const delta = cleanFloat(b * b - 4 * a * cVal);
    discriminantLatex = `\\Delta = b^2 - 4ac = ${formatRealLatex(delta)}`;
  } else if (degree === 3) {
    const [a, b, cVal, d] = coefficients;
    const delta = cleanFloat(
      b * b * cVal * cVal -
        4 * a * cVal * cVal * cVal -
        4 * b * b * b * d -
        27 * a * a * d * d +
        18 * a * b * cVal * d
    );
    discriminantLatex = `\\Delta = ${formatRealLatex(delta)}`;
  }

  const roots = solvePolynomialRoots(coefficients);
  const integralBody = polynomialToLatex(integ);
  const integralLatex = integralBody === '0' ? 'C' : `${integralBody} + C`;

  return {
    coefficients,
    degree,
    latex: polynomialToLatex(coefficients),
    derivativeLatex: polynomialToLatex(deriv),
    secondDerivativeLatex: polynomialToLatex(deriv2),
    integralLatex,
    discriminantLatex,
    roots,
    rootsLatex: roots.map((r, idx) => `x_{${idx + 1}} = ${formatComplexLatex(r)}`),
  };
}
