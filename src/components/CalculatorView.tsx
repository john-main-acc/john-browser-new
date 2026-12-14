import { useMemo, useRef, useState } from 'react';
import type { PageRecord } from '../../shared/types';
import {
  type AngleMode,
  c,
  cArg,
  cAbs,
  cConj,
  cDiv,
  cPow,
  type Complex,
  convertBase,
  evaluateScientific,
  formatComplex,
  formatComplexLatex,
  formatRealLatex,
} from '../utils/calculator';
import {
  analyzePolynomial,
  parsePolynomial,
  polyAdd,
  polyDivide,
  polyEval,
  polyMul,
  polynomialToLatex,
  polySub,
} from '../utils/polynomial';
import { useLanguage } from '../utils/i18n';
import { JohnIcon } from './Icons';
import { LatexMath, LatexText } from './Latex';

type CalcTab = 'scientific' | 'polynomials' | 'arguments' | 'bases' | 'units' | 'guides';

interface HistoryItem {
  id: number;
  expr: string;
  result: string;
  latex: string;
  mode: AngleMode;
}

const COMMON_BASES = [
  { base: 2, label: '2 · bin' },
  { base: 6, label: '6 · sjenaru' },
  { base: 8, label: '8 · oct' },
  { base: 10, label: '10 · dec' },
  { base: 12, label: '12 · duodec' },
  { base: 16, label: '16 · hex' },
  { base: 36, label: '36 · max' },
];

export function CalculatorView({
  pages,
  onNavigate,
}: {
  pages: PageRecord[];
  onNavigate: (page: string, title: string, query?: string) => void;
}) {
  const { t } = useLanguage();
  const [tab, setTab] = useState<CalcTab>('scientific');
  const calcArticles = useMemo(
    () => pages.filter((a) => a.category.includes('calculator') && !a.id.startsWith('element-')),
    [pages]
  );

  // --- Scientific Calculator State ---
  const [expr, setExpr] = useState('sin(30) + sqrt(16)');
  const [angleMode, setAngleMode] = useState<AngleMode>('deg');
  const [secondMode, setSecondMode] = useState(false);
  const [ansVal, setAnsVal] = useState<Complex>(c(0, 0));
  const [varX, setVarX] = useState('2');
  const [varY, setVarY] = useState('3');
  const [varZ, setVarZ] = useState('1 + i');
  const [calcError, setCalcError] = useState('');
  const [lastResult, setLastResult] = useState<{ text: string; latex: string }>(() => {
    const init = evaluateScientific('sin(30) + sqrt(16)', { angleMode: 'deg' });
    return { text: init.formatted, latex: init.latex };
  });
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const displayInputRef = useRef<HTMLInputElement | null>(null);
  const cursorRef = useRef<{ start: number; end: number } | null>(null);

  const parsedVars = useMemo(() => {
    const out: Record<string, Complex> = {};
    const pairs: [string, string][] = [
      ['x', varX],
      ['y', varY],
      ['z', varZ],
    ];
    for (const [name, raw] of pairs) {
      if (!raw.trim()) continue;
      try {
        out[name] = evaluateScientific(raw, { angleMode }).value;
      } catch {
        // ignore unparseable optional variable until fixed
      }
    }
    return out;
  }, [varX, varY, varZ, angleMode]);

  const liveEval = useMemo(() => {
    if (!expr.trim()) return null;
    try {
      return evaluateScientific(expr, { angleMode, ans: ansVal, vars: parsedVars });
    } catch {
      return null;
    }
  }, [expr, angleMode, ansVal, parsedVars]);

  const insertToken = (token: string) => {
    setCalcError('');
    const el = displayInputRef.current;
    const isReplacingZero = expr === '0' && !/^[+\-*/^)!%,]$/.test(token);
    if (isReplacingZero) {
      setExpr(token);
      cursorRef.current = { start: token.length, end: token.length };
      if (el && document.activeElement === el) {
        requestAnimationFrame(() => el.setSelectionRange(token.length, token.length));
      }
      return;
    }

    const start =
      el && document.activeElement === el
        ? (el.selectionStart ?? expr.length)
        : (cursorRef.current?.start ?? expr.length);
    const end =
      el && document.activeElement === el
        ? (el.selectionEnd ?? expr.length)
        : (cursorRef.current?.end ?? expr.length);

    const safeStart = Math.max(0, Math.min(start, expr.length));
    const safeEnd = Math.max(safeStart, Math.min(end, expr.length));
    const nextVal = expr.slice(0, safeStart) + token + expr.slice(safeEnd);
    const nextPos = safeStart + token.length;

    setExpr(nextVal);
    cursorRef.current = { start: nextPos, end: nextPos };
    if (el && document.activeElement === el) {
      requestAnimationFrame(() => {
        el.setSelectionRange(nextPos, nextPos);
      });
    }
  };

  const evaluateNow = () => {
    try {
      const res = evaluateScientific(expr, { angleMode, ans: ansVal, vars: parsedVars });
      setCalcError('');
      setAnsVal(res.value);
      setLastResult({ text: res.formatted, latex: res.latex });
      setHistory((prev) => [
        { id: Date.now() + Math.random(), expr, result: res.formatted, latex: res.latex, mode: angleMode },
        ...prev.slice(0, 19),
      ]);
      setExpr(res.formatted);
    } catch (err) {
      setCalcError(err instanceof Error ? err.message : 'invalid expression');
    }
  };

  const fnRows: { label: string; insert: string; group?: 'trig' | 'pow' | 'cpx' }[][] = [
    [
      { label: secondMode ? 'asin' : 'sin', insert: secondMode ? 'asin(' : 'sin(', group: 'trig' },
      { label: secondMode ? 'acos' : 'cos', insert: secondMode ? 'acos(' : 'cos(', group: 'trig' },
      { label: secondMode ? 'atan' : 'tan', insert: secondMode ? 'atan(' : 'tan(', group: 'trig' },
      { label: secondMode ? 'sinh' : 'csc', insert: secondMode ? 'sinh(' : 'csc(', group: 'trig' },
      { label: secondMode ? 'cosh' : 'sec', insert: secondMode ? 'cosh(' : 'sec(', group: 'trig' },
      { label: secondMode ? 'tanh' : 'cot', insert: secondMode ? 'tanh(' : 'cot(', group: 'trig' },
    ],
    [
      { label: secondMode ? 'x³' : 'x²', insert: secondMode ? '^3' : '^2', group: 'pow' },
      { label: secondMode ? 'root' : 'xʸ', insert: secondMode ? 'root(' : '^', group: 'pow' },
      { label: secondMode ? 'cbrt' : '√', insert: secondMode ? 'cbrt(' : 'sqrt(', group: 'pow' },
      { label: secondMode ? 'eˣ' : 'ln', insert: secondMode ? 'exp(' : 'ln(', group: 'pow' },
      { label: secondMode ? '10ˣ' : 'log', insert: secondMode ? '10^(' : 'log(', group: 'pow' },
      { label: secondMode ? 'exp' : 'log(b,x)', insert: secondMode ? 'exp(' : 'log(', group: 'pow' },
    ],
    [
      { label: secondMode ? 'τ' : 'π', insert: secondMode ? 'tau' : 'pi', group: 'cpx' },
      { label: secondMode ? 'φ' : 'e', insert: secondMode ? 'phi' : 'e', group: 'cpx' },
      { label: secondMode ? 'conj' : 'i', insert: secondMode ? 'conj(' : 'i', group: 'cpx' },
      { label: secondMode ? 're' : 'arg', insert: secondMode ? 're(' : 'arg(', group: 'cpx' },
      { label: secondMode ? 'im' : '|z|', insert: secondMode ? 'im(' : 'abs(', group: 'cpx' },
      { label: secondMode ? 'atan2' : '∠', insert: secondMode ? 'atan2(' : ' ∠ ', group: 'cpx' },
    ],
    [
      { label: '(', insert: '(', group: 'pow' },
      { label: ')', insert: ')', group: 'pow' },
      { label: ',', insert: ', ', group: 'pow' },
      { label: secondMode ? 'lcm' : 'n!', insert: secondMode ? 'lcm(' : '!', group: 'cpx' },
      { label: secondMode ? 'npr' : 'ncr', insert: secondMode ? 'nPr(' : 'nCr(', group: 'cpx' },
      { label: secondMode ? '%' : 'gcd', insert: secondMode ? '%' : 'gcd(', group: 'cpx' },
    ],
  ];

  const numRows: { label: string; insert: string; kind: 'num' | 'op' | 'ctrl' | 'clear' | 'eq' }[][] = [
    [
      { label: '7', insert: '7', kind: 'num' },
      { label: '8', insert: '8', kind: 'num' },
      { label: '9', insert: '9', kind: 'num' },
      { label: '⌫', insert: '__BACK__', kind: 'ctrl' },
      { label: 'ac', insert: '__CLEAR__', kind: 'clear' },
    ],
    [
      { label: '4', insert: '4', kind: 'num' },
      { label: '5', insert: '5', kind: 'num' },
      { label: '6', insert: '6', kind: 'num' },
      { label: '×', insert: ' × ', kind: 'op' },
      { label: '÷', insert: ' ÷ ', kind: 'op' },
    ],
    [
      { label: '1', insert: '1', kind: 'num' },
      { label: '2', insert: '2', kind: 'num' },
      { label: '3', insert: '3', kind: 'num' },
      { label: '+', insert: ' + ', kind: 'op' },
      { label: '−', insert: ' - ', kind: 'op' },
    ],
    [
      { label: '0', insert: '0', kind: 'num' },
      { label: '.', insert: '.', kind: 'num' },
      { label: 'ans', insert: 'ans', kind: 'ctrl' },
      { label: 'mod', insert: ' mod ', kind: 'op' },
      { label: '=', insert: '__EQ__', kind: 'eq' },
    ],
  ];

  // --- Polynomial Studio State ---
  const [polyInput, setPolyInput] = useState('x^3 - 6x^2 + 11x - 6');
  const [polyEvalAt, setPolyEvalAt] = useState('2');
  const [polyQInput, setPolyQInput] = useState('x - 2');
  const [polyOp, setPolyOp] = useState<'div' | 'mul' | 'add' | 'sub'>('div');

  const polyResult = useMemo(() => {
    try {
      const analysis = analyzePolynomial(polyInput);
      let evalLatex: string | null = null;
      if (polyEvalAt.trim()) {
        try {
          const argVal = evaluateScientific(polyEvalAt, { angleMode }).value;
          const outVal = polyEval(analysis.coefficients, argVal);
          evalLatex = `P(${formatComplexLatex(argVal)}) = ${formatComplexLatex(outVal)}`;
        } catch {
          evalLatex = null;
        }
      }
      return { ok: true as const, analysis, evalLatex };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : 'invalid polynomial' };
    }
  }, [polyInput, polyEvalAt, angleMode]);

  const polyPairResult = useMemo(() => {
    if (!polyResult.ok) return null;
    try {
      const qCoeffs = parsePolynomial(polyQInput);
      const pCoeffs = polyResult.analysis.coefficients;
      const pTex = polynomialToLatex(pCoeffs);
      const qTex = polynomialToLatex(qCoeffs);
      if (polyOp === 'add') {
        return `(${pTex}) + (${qTex}) = ${polynomialToLatex(polyAdd(pCoeffs, qCoeffs))}`;
      }
      if (polyOp === 'sub') {
        return `(${pTex}) - (${qTex}) = ${polynomialToLatex(polySub(pCoeffs, qCoeffs))}`;
      }
      if (polyOp === 'mul') {
        return `(${pTex})(${qTex}) = ${polynomialToLatex(polyMul(pCoeffs, qCoeffs))}`;
      }
      const { quotient, remainder } = polyDivide(pCoeffs, qCoeffs);
      const remTex = polynomialToLatex(remainder);
      return `\\frac{${pTex}}{${qTex}} = ${polynomialToLatex(quotient)}${remTex !== '0' ? ` + \\frac{${remTex}}{${qTex}}` : ''}`;
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'invalid second polynomial' };
    }
  }, [polyResult, polyQInput, polyOp]);

  // --- Complex & Arguments State ---
  const [argInputMode, setArgInputMode] = useState<'rect' | 'polar'>('rect');
  const [argReal, setArgReal] = useState('1');
  const [argImag, setArgImag] = useState('1');
  const [argRadius, setArgRadius] = useState('2');
  const [argAngle, setArgAngle] = useState('45');
  const [argAngleUnit, setArgAngleUnit] = useState<AngleMode>('deg');
  const [argPower, setArgPower] = useState('4');
  const [fnExpr, setFnExpr] = useState('arg(x + y*i) + log(2, z)');
  const [fnX, setFnX] = useState('1');
  const [fnY, setFnY] = useState('sqrt(3)');
  const [fnZ, setFnZ] = useState('8');

  const complexAnalysis = useMemo(() => {
    try {
      let z: Complex;
      if (argInputMode === 'rect') {
        const re = evaluateScientific(argReal || '0', { angleMode: 'rad' }).value;
        const im = evaluateScientific(argImag || '0', { angleMode: 'rad' }).value;
        if (re.im !== 0 || im.im !== 0) throw new Error('enter real components a and b');
        z = c(re.re, im.re);
      } else {
        const rRes = evaluateScientific(argRadius || '0', { angleMode: argAngleUnit }).value;
        const tRes = evaluateScientific(argAngle || '0', { angleMode: argAngleUnit }).value;
        if (rRes.im !== 0 || tRes.im !== 0) throw new Error('enter real modulus and angle');
        const thetaRad = argAngleUnit === 'deg' ? (tRes.re * Math.PI) / 180 : tRes.re;
        z = c(rRes.re * Math.cos(thetaRad), rRes.re * Math.sin(thetaRad));
      }

      const r = cAbs(z);
      const argRad = cArg(z);
      const argDeg = (argRad * 180) / Math.PI;
      const posRad = argRad < 0 ? argRad + Math.PI * 2 : argRad;
      const posDeg = argDeg < 0 ? argDeg + 360 : argDeg;
      const conj = cConj(z);
      const recip = r === 0 ? null : cDiv(c(1, 0), z);
      const nPow = Number(argPower);
      const zPow = Number.isFinite(nPow) && Number.isInteger(nPow) && Math.abs(nPow) <= 100
        ? cPow(z, c(nPow, 0))
        : null;

      return {
        ok: true as const,
        z,
        r,
        argRad,
        argDeg,
        posRad,
        posDeg,
        conj,
        recip,
        zPow,
        nPow,
      };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : 'invalid complex input' };
    }
  }, [argInputMode, argReal, argImag, argRadius, argAngle, argAngleUnit, argPower]);

  const fnEvalResult = useMemo(() => {
    try {
      const x = evaluateScientific(fnX || '0', { angleMode: argAngleUnit }).value;
      const y = evaluateScientific(fnY || '0', { angleMode: argAngleUnit }).value;
      const z = evaluateScientific(fnZ || '0', { angleMode: argAngleUnit }).value;
      const res = evaluateScientific(fnExpr, {
        angleMode: argAngleUnit,
        vars: { x, y, z },
      });
      return { ok: true as const, res };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : 'invalid function' };
    }
  }, [fnExpr, fnX, fnY, fnZ, argAngleUnit]);

  // --- Base Converter State ---
  const [baseInput, setBaseInput] = useState('100');
  const [fromBase, setFromBase] = useState(6);
  const [toBase, setToBase] = useState(10);

  const baseResult = useMemo(() => {
    try {
      return { ok: true as const, data: convertBase(baseInput, fromBase, toBase) };
    } catch (err) {
      return { ok: false as const, error: err instanceof Error ? err.message : 'invalid base conversion' };
    }
  }, [baseInput, fromBase, toBase]);

  // --- Johnny Units State ---
  const [unitValue, setUnitValue] = useState('1');
  const [unitType, setUnitType] = useState<'john' | 'meter' | 'johnule' | 'joule' | 'jewton' | 'newton'>('john');

  const n = Number(unitValue);
  const unitMap: Record<typeof unitType, [string, number]> = {
    john: ['meters', n * 1.4],
    meter: ['johns', n / 1.4],
    johnule: ['joules', n * 37],
    joule: ['johnules', n / 37],
    jewton: ['newtons', n * 1.4],
    newton: ['jewtons', n / 1.4],
  };
  const [targetName, targetVal] = unitMap[unitType];
  const unitFormulaMap: Record<typeof unitType, string> = {
    john: '$1\\text{ john} \\approx 1.4\\text{ m}$',
    meter: '$1\\text{ m} \\approx \\frac{1}{1.4}\\text{ john}$',
    johnule: '$1\\text{ jn} = 37\\text{ J}$',
    joule: '$1\\text{ J} = \\frac{1}{37}\\text{ jn}$',
    jewton: '$1\\text{ jewton} = 1\\ \\frac{\\text{kg}\\cdot\\text{john}}{\\text{s}^2} \\approx 1.4\\text{ N}$',
    newton: '$1\\text{ N} \\approx \\frac{1}{1.4}\\text{ jewton}$',
  };
  const unitText =
    Number.isFinite(targetVal) && unitValue.trim() !== ''
      ? `${n} ${unitType}${n === 1 ? '' : 's'} = ${Number(targetVal.toFixed(8))} ${targetName}`
      : 'enter a valid number';

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name="calculator" size={22} />
          </div>
          <div>
            <p className="eyebrow">scientific workbench</p>
            <h1 className="page-title">{t('app.calculator')}</h1>
            <p className="page-subtitle">
              scientific & complex arithmetic, polynomial solver, arguments, multi-base conversion, and johnny units.
            </p>
          </div>
        </div>
      </div>

      <div className="calc-tabs" role="tablist" aria-label="calculator tools">
        {(
          [
            ['scientific', 'scientific'],
            ['polynomials', 'polynomials'],
            ['arguments', 'arguments & complex'],
            ['bases', 'base converter'],
            ['units', 'johnny units'],
            ['guides', `reference guides (${calcArticles.length})`],
          ] as [CalcTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`secondary-button ${tab === id ? 'active-lime' : ''}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'scientific' && (
        <div className="calc-split">
          <div className="calc-device">
            <div className="calc-device-top">
              <span className="calc-model-tag">john fx-sci</span>
              <div className="calc-mode-pills">
                <button
                  type="button"
                  className={`calc-pill ${angleMode === 'deg' ? 'is-on' : ''}`}
                  onClick={() => setAngleMode('deg')}
                >
                  deg
                </button>
                <button
                  type="button"
                  className={`calc-pill ${angleMode === 'rad' ? 'is-on' : ''}`}
                  onClick={() => setAngleMode('rad')}
                >
                  rad
                </button>
                <button
                  type="button"
                  className={`calc-pill ${secondMode ? 'is-on' : ''}`}
                  onClick={() => setSecondMode((s) => !s)}
                >
                  2nd
                </button>
              </div>
            </div>

            <div className="calc-lcd">
              <div className="calc-lcd-status">
                <span>{angleMode}</span>
                {secondMode && <span>2nd</span>}
                <span>
                  ans = <LatexMath tex={formatComplexLatex(ansVal)} />
                </span>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  evaluateNow();
                }}
              >
                <input
                  ref={displayInputRef}
                  className="calc-lcd-input"
                  value={expr}
                  onChange={(e) => {
                    setCalcError('');
                    setExpr(e.target.value);
                    cursorRef.current = {
                      start: e.target.selectionStart ?? e.target.value.length,
                      end: e.target.selectionEnd ?? e.target.value.length,
                    };
                  }}
                  onSelect={(e) => {
                    const target = e.currentTarget;
                    cursorRef.current = {
                      start: target.selectionStart ?? target.value.length,
                      end: target.selectionEnd ?? target.value.length,
                    };
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setExpr('0');
                      setCalcError('');
                      cursorRef.current = { start: 1, end: 1 };
                    }
                  }}
                  placeholder="0"
                  aria-label="calculator expression"
                />
              </form>
              <div className="calc-lcd-answer">
                {calcError ? (
                  <span className="calc-error">{calcError}</span>
                ) : liveEval ? (
                  <LatexMath tex={liveEval.latex} />
                ) : (
                  <LatexMath tex={lastResult.latex} />
                )}
              </div>
            </div>

            <div className="calc-vars-row">
              <label className="calc-var-chip">
                <span>x =</span>
                <input value={varX} onChange={(e) => setVarX(e.target.value)} aria-label="variable x" />
              </label>
              <label className="calc-var-chip">
                <span>y =</span>
                <input value={varY} onChange={(e) => setVarY(e.target.value)} aria-label="variable y" />
              </label>
              <label className="calc-var-chip">
                <span>z =</span>
                <input value={varZ} onChange={(e) => setVarZ(e.target.value)} aria-label="variable z" />
              </label>
            </div>

            <div className="calc-fn-deck" aria-label="scientific functions">
              {fnRows.flat().map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  className="calc-fn-key"
                  onClick={() => insertToken(btn.insert)}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="calc-num-deck" aria-label="number and operator keypad">
              {numRows.flat().map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  className={`calc-num-key kind-${btn.kind}`}
                  onClick={() => {
                    if (btn.insert === '__CLEAR__') {
                      setExpr('0');
                      setCalcError('');
                      cursorRef.current = { start: 1, end: 1 };
                    } else if (btn.insert === '__BACK__') {
                      const nextExpr = expr.length > 1 ? expr.slice(0, -1) : '0';
                      setExpr(nextExpr);
                      setCalcError('');
                      cursorRef.current = { start: nextExpr.length, end: nextExpr.length };
                    } else if (btn.insert === '__EQ__') {
                      evaluateNow();
                      cursorRef.current = null;
                    } else {
                      insertToken(btn.insert);
                    }
                  }}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          <div className="panel calc-side">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ margin: 0 }}>history & quick functions</h3>
              {history.length > 0 && (
                <button type="button" className="secondary-button" onClick={() => setHistory([])}>
                  clear
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p style={{ fontSize: 13, marginBottom: 16 }}>
                evaluated calculations appear here. click any entry to load its expression or result.
              </p>
            ) : (
              <div className="calc-history-list">
                {history.map((item) => (
                  <div key={item.id} className="calc-history-item">
                    <button
                      type="button"
                      className="calc-history-expr"
                      onClick={() => setExpr(item.expr)}
                      title="reuse expression"
                    >
                      {item.expr} <span className="calc-history-mode">({item.mode})</span>
                    </button>
                    <button
                      type="button"
                      className="calc-history-res"
                      onClick={() => insertToken(item.result)}
                      title="insert result"
                    >
                      = <LatexMath tex={item.latex} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="calc-ref-box">
              <strong>try multi-argument & complex examples</strong>
              <div className="learn-links" style={{ marginTop: 8 }}>
                {[
                  ['e^(i*pi) + 1', 'euler'],
                  ['arg(1 + i)', 'arg(1+i)'],
                  ['log(2, 64)', 'log₂(64)'],
                  ['nCr(10, 3)', '10 choose 3'],
                  ['gcd(84, 36)', 'gcd(84,36)'],
                  ['atan2(1, -1)', 'atan2'],
                  ['5 ∠ 36.87', 'polar'],
                ].map(([sample, label]) => (
                  <button
                    key={sample}
                    type="button"
                    className="tag-link"
                    onClick={() => {
                      setExpr(sample);
                      setCalcError('');
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'polynomials' && (
        <div className="content-grid">
          <div className="panel">
            <h3>polynomial analyzer & root solver</h3>
            <label className="field-label" htmlFor="polyInput">
              polynomial <LatexMath tex="P(x)" /> (algebraic or comma-separated coefficients)
            </label>
            <input
              id="polyInput"
              className="tool-input"
              value={polyInput}
              onChange={(e) => setPolyInput(e.target.value)}
              placeholder="e.g. x^3 - 6x^2 + 11x - 6 or 1, -6, 11, -6"
            />
            <div className="learn-links" style={{ marginTop: 10 }}>
              {[
                ['x^2 - 5x + 6', 'quadratic'],
                ['x^2 + 2x + 5', 'complex roots'],
                ['x^3 - 6x^2 + 11x - 6', 'cubic'],
                ['x^4 - 5x^2 + 4', 'quartic'],
              ].map(([p, label]) => (
                <button key={p} type="button" className="tag-link" onClick={() => setPolyInput(p)}>
                  {label}
                </button>
              ))}
            </div>

            <label className="field-label" htmlFor="polyEvalAt" style={{ marginTop: 14 }}>
              evaluate at argument <LatexMath tex="x_0" /> (supports complex e.g. 1 + i)
            </label>
            <input
              id="polyEvalAt"
              className="tool-input"
              value={polyEvalAt}
              onChange={(e) => setPolyEvalAt(e.target.value)}
              placeholder="e.g. 2 or 1 + i"
            />

            {!polyResult.ok ? (
              <div className="tool-result" style={{ color: '#822b23' }}>{polyResult.error}</div>
            ) : (
              <div className="calc-poly-output">
                <div className="calc-latex-card">
                  <span className="field-label">standard form (degree {polyResult.analysis.degree})</span>
                  <LatexMath tex={`P(x) = ${polyResult.analysis.latex}`} displayMode />
                </div>

                {polyResult.evalLatex && (
                  <div className="calc-latex-card">
                    <span className="field-label">evaluation</span>
                    <LatexMath tex={polyResult.evalLatex} displayMode />
                  </div>
                )}

                {polyResult.analysis.discriminantLatex && (
                  <div className="calc-latex-card">
                    <span className="field-label">discriminant</span>
                    <LatexMath tex={polyResult.analysis.discriminantLatex} displayMode />
                  </div>
                )}

                <div className="calc-latex-card">
                  <span className="field-label">
                    roots ({polyResult.analysis.roots.length})
                  </span>
                  {polyResult.analysis.roots.length === 0 ? (
                    <span style={{ fontSize: 13, color: '#6b775f' }}>constant polynomial has no variable roots.</span>
                  ) : (
                    <div className="calc-roots-list">
                      {polyResult.analysis.rootsLatex.map((rTex, i) => (
                        <div key={i} className="calc-root-pill">
                          <LatexMath tex={rTex} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="calc-latex-card">
                  <span className="field-label">calculus</span>
                  <div style={{ display: 'grid', gap: 6 }}>
                    <LatexMath tex={`P'(x) = ${polyResult.analysis.derivativeLatex}`} />
                    <LatexMath tex={`P''(x) = ${polyResult.analysis.secondDerivativeLatex}`} />
                    <LatexMath tex={`\\int P(x)\\,dx = ${polyResult.analysis.integralLatex}`} />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="panel">
            <h3>polynomial algebra & long division</h3>
            <label className="field-label" htmlFor="polyQInput">
              second polynomial <LatexMath tex="Q(x)" />
            </label>
            <input
              id="polyQInput"
              className="tool-input"
              value={polyQInput}
              onChange={(e) => setPolyQInput(e.target.value)}
              placeholder="e.g. x - 2"
            />
            <div className="tools-row">
              {(
                [
                  ['div', 'divide p ÷ q'],
                  ['mul', 'multiply p · q'],
                  ['add', 'add p + q'],
                  ['sub', 'subtract p − q'],
                ] as const
              ).map(([opId, label]) => (
                <button
                  key={opId}
                  type="button"
                  className={`secondary-button ${polyOp === opId ? 'active-lime' : ''}`}
                  onClick={() => setPolyOp(opId)}
                >
                  {label}
                </button>
              ))}
            </div>

            {polyPairResult && (
              <div className="tool-result" style={{ overflowX: 'auto' }}>
                {typeof polyPairResult === 'string' ? (
                  <LatexMath tex={polyPairResult} displayMode />
                ) : (
                  <span style={{ color: '#822b23' }}>{polyPairResult.error}</span>
                )}
              </div>
            )}

            <div className="note" style={{ marginTop: 16 }}>
              polynomial division uses exact synthetic/long division over real coefficients and shows both quotient and remainder when non-zero.
            </div>
          </div>
        </div>
      )}

      {tab === 'arguments' && (
        <div className="content-grid">
          <div className="panel">
            <h3>complex number & principal argument</h3>
            <div className="tools-row" style={{ marginTop: 0, marginBottom: 14 }}>
              <button
                type="button"
                className={`secondary-button ${argInputMode === 'rect' ? 'active-lime' : ''}`}
                onClick={() => setArgInputMode('rect')}
              >
                rectangular (a + bi)
              </button>
              <button
                type="button"
                className={`secondary-button ${argInputMode === 'polar' ? 'active-lime' : ''}`}
                onClick={() => setArgInputMode('polar')}
              >
                polar (r ∠ θ)
              </button>
              <button
                type="button"
                className={`secondary-button ${argAngleUnit === 'deg' ? 'active-lime' : ''}`}
                onClick={() => setArgAngleUnit((u) => (u === 'deg' ? 'rad' : 'deg'))}
              >
                angle: {argAngleUnit}
              </button>
            </div>

            {argInputMode === 'rect' ? (
              <div className="calc-two-inputs">
                <div>
                  <label className="field-label" htmlFor="argReal">real part <LatexMath tex="a" /></label>
                  <input id="argReal" className="tool-input" value={argReal} onChange={(e) => setArgReal(e.target.value)} />
                </div>
                <div>
                  <label className="field-label" htmlFor="argImag">imaginary part <LatexMath tex="b" /></label>
                  <input id="argImag" className="tool-input" value={argImag} onChange={(e) => setArgImag(e.target.value)} />
                </div>
              </div>
            ) : (
              <div className="calc-two-inputs">
                <div>
                  <label className="field-label" htmlFor="argRadius">modulus <LatexMath tex="r" /></label>
                  <input id="argRadius" className="tool-input" value={argRadius} onChange={(e) => setArgRadius(e.target.value)} />
                </div>
                <div>
                  <label className="field-label" htmlFor="argAngle">argument <LatexMath tex="\theta" /> ({argAngleUnit})</label>
                  <input id="argAngle" className="tool-input" value={argAngle} onChange={(e) => setArgAngle(e.target.value)} />
                </div>
              </div>
            )}

            <label className="field-label" htmlFor="argPower" style={{ marginTop: 12 }}>
              power <LatexMath tex="n" /> (for <LatexMath tex="z^n" />)
            </label>
            <input
              id="argPower"
              className="tool-input"
              type="number"
              value={argPower}
              onChange={(e) => setArgPower(e.target.value)}
            />

            {!complexAnalysis.ok ? (
              <div className="tool-result" style={{ color: '#822b23' }}>{complexAnalysis.error}</div>
            ) : (
              <div className="calc-poly-output">
                <div className="calc-latex-card">
                  <span className="field-label">rectangular & modulus</span>
                  <div style={{ display: 'grid', gap: 6 }}>
                    <LatexMath tex={`z = ${formatComplexLatex(complexAnalysis.z)}`} />
                    <LatexMath tex={`|z| = \\sqrt{a^2+b^2} = ${formatRealLatex(complexAnalysis.r)}`} />
                  </div>
                </div>
                <div className="calc-latex-card">
                  <span className="field-label">argument <LatexMath tex="\arg(z)" /></span>
                  <div style={{ display: 'grid', gap: 6 }}>
                    <LatexMath tex={`\\operatorname{Arg}(z) = ${formatRealLatex(complexAnalysis.argRad)}\\text{ rad} = ${formatRealLatex(complexAnalysis.argDeg)}^\\circ \\in (-\\pi, \\pi]`} />
                    <LatexMath tex={`\\theta_{[0,2\\pi)} = ${formatRealLatex(complexAnalysis.posRad)}\\text{ rad} = ${formatRealLatex(complexAnalysis.posDeg)}^\\circ`} />
                  </div>
                </div>
                <div className="calc-latex-card">
                  <span className="field-label">polar, euler & conjugate forms</span>
                  <div style={{ display: 'grid', gap: 6 }}>
                    <LatexMath tex={`z = ${formatRealLatex(complexAnalysis.r)}\\left(\\cos(${formatRealLatex(complexAnalysis.argRad)}) + i\\sin(${formatRealLatex(complexAnalysis.argRad)})\\right)`} />
                    <LatexMath tex={`z = ${formatRealLatex(complexAnalysis.r)}\\,e^{${formatRealLatex(complexAnalysis.argRad)}i}`} />
                    <LatexMath tex={`\\bar{z} = ${formatComplexLatex(complexAnalysis.conj)}${complexAnalysis.recip ? `,\\quad z^{-1} = ${formatComplexLatex(complexAnalysis.recip)}` : ''}`} />
                    {complexAnalysis.zPow && (
                      <LatexMath tex={`z^{${complexAnalysis.nPow}} = ${formatComplexLatex(complexAnalysis.zPow)}`} />
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="panel">
            <h3>multi-argument function evaluator</h3>
            <label className="field-label" htmlFor="fnExpr">
              expression <LatexMath tex="f(x, y, z)" />
            </label>
            <input
              id="fnExpr"
              className="tool-input"
              value={fnExpr}
              onChange={(e) => setFnExpr(e.target.value)}
              placeholder="e.g. atan2(y, x) + log(2, z)"
            />

            <div className="calc-three-inputs" style={{ marginTop: 12 }}>
              <div>
                <label className="field-label" htmlFor="fnX">arg <LatexMath tex="x" /></label>
                <input id="fnX" className="tool-input" value={fnX} onChange={(e) => setFnX(e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="fnY">arg <LatexMath tex="y" /></label>
                <input id="fnY" className="tool-input" value={fnY} onChange={(e) => setFnY(e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="fnZ">arg <LatexMath tex="z" /></label>
                <input id="fnZ" className="tool-input" value={fnZ} onChange={(e) => setFnZ(e.target.value)} />
              </div>
            </div>

            <div className="learn-links" style={{ marginTop: 10 }}>
              {[
                ['arg(x + y*i)', '1', 'sqrt(3)', '0', 'arg(1 + √3 i)'],
                ['log(x, z)', '2', '0', '64', 'log_x(z)'],
                ['root(x, z)', '3', '0', '27', 'x-th root'],
                ['nCr(z, x)', '3', '0', '10', 'combinations'],
                ['gcd(x, y, z)', '24', '36', '60', '3-arg gcd'],
              ].map(([eStr, xStr, yStr, zStr, label]) => (
                <button
                  key={label}
                  type="button"
                  className="tag-link"
                  onClick={() => {
                    setFnExpr(eStr);
                    setFnX(xStr);
                    setFnY(yStr);
                    setFnZ(zStr);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="tool-result">
              {fnEvalResult.ok ? (
                <LatexMath tex={`f(x, y, z) = ${fnEvalResult.res.latex}`} displayMode />
              ) : (
                <span style={{ color: '#822b23' }}>{fnEvalResult.error}</span>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'bases' && (
        <div className="content-grid">
          <div className="panel">
            <h3>base converter (base 2 to 36)</h3>
            <label className="field-label" htmlFor="baseInput">
              value in base {fromBase} (supports negatives & fractions)
            </label>
            <input
              id="baseInput"
              className="tool-input"
              value={baseInput}
              onChange={(e) => setBaseInput(e.target.value)}
              placeholder="e.g. 100, -ff.8, 101101"
            />

            <div className="calc-two-inputs" style={{ marginTop: 12 }}>
              <div>
                <label className="field-label" htmlFor="fromBaseSel">from base (2–36)</label>
                <input
                  id="fromBaseSel"
                  className="tool-input"
                  type="number"
                  min={2}
                  max={36}
                  value={fromBase}
                  onChange={(e) => setFromBase(Math.min(36, Math.max(2, Number(e.target.value) || 2)))}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="toBaseSel">to base (2–36)</label>
                <input
                  id="toBaseSel"
                  className="tool-input"
                  type="number"
                  min={2}
                  max={36}
                  value={toBase}
                  onChange={(e) => setToBase(Math.min(36, Math.max(2, Number(e.target.value) || 2)))}
                />
              </div>
            </div>

            <div className="tools-row">
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  const prevFrom = fromBase;
                  setFromBase(toBase);
                  setToBase(prevFrom);
                  if (baseResult.ok) setBaseInput(baseResult.data.targetValue);
                }}
              >
                swap bases ⇄
              </button>
              {COMMON_BASES.map((b) => (
                <button
                  key={`from-${b.base}`}
                  type="button"
                  className={`tag-link ${fromBase === b.base ? 'active-lime' : ''}`}
                  onClick={() => setFromBase(b.base)}
                >
                  from {b.label}
                </button>
              ))}
            </div>

            <div className="tool-result" style={{ overflowX: 'auto' }}>
              {baseResult.ok ? (
                <LatexMath tex={baseResult.data.latexSteps} displayMode />
              ) : (
                <span style={{ color: '#822b23' }}>{baseResult.error}</span>
              )}
            </div>
            <p style={{ marginTop: 10, fontSize: 13 }}>
              <LatexText text="sjenaru uses base $6$ (digits $0\text{–}5$), where $100_6 = 36_{10}$. large integers convert with exact big-integer arithmetic." />
            </p>
          </div>

          <div className="panel">
            <h3>all common bases at once</h3>
            <p style={{ fontSize: 13, marginBottom: 12 }}>
              click any row to set that target base or inspect standard computer & sjenaru representations.
            </p>
            {baseResult.ok ? (
              <div className="calc-base-table">
                {baseResult.data.equivalents.map((eq) => (
                  <button
                    key={eq.base}
                    type="button"
                    className={`calc-base-row ${toBase === eq.base ? 'is-target' : ''}`}
                    onClick={() => setToBase(eq.base)}
                  >
                    <span className="calc-base-label">{eq.label}</span>
                    <code className="calc-base-val">{eq.value}</code>
                  </button>
                ))}
              </div>
            ) : (
              <div className="no-result">fix the input digits to preview base equivalents.</div>
            )}
          </div>
        </div>
      )}

      {tab === 'units' && (
        <div className="content-grid">
          <div className="panel">
            <h3>johnny unit converter</h3>
            <label className="field-label" htmlFor="unitValue">
              value
            </label>
            <input
              id="unitValue"
              className="tool-input"
              type="number"
              step="any"
              value={unitValue}
              onChange={(e) => setUnitValue(e.target.value)}
            />
            <label className="field-label" htmlFor="unitType" style={{ marginTop: 13 }}>
              convert from
            </label>
            <select
              className="tool-select"
              id="unitType"
              value={unitType}
              onChange={(e) => setUnitType(e.target.value as typeof unitType)}
            >
              <option value="john">john → meters</option>
              <option value="meter">meters → john</option>
              <option value="johnule">johnules → joules</option>
              <option value="joule">joules → johnules</option>
              <option value="jewton">jewtons → newtons</option>
              <option value="newton">newtons → jewtons</option>
            </select>
            <div className="tool-result">{unitText}</div>
            <p style={{ marginTop: 10, fontSize: 13, color: '#647059' }}>
              <LatexText text={`relation: ${unitFormulaMap[unitType]}`} />
            </p>
          </div>

          <div className="panel">
            <h3>johnny unit definitions</h3>
            <div className="calc-poly-output">
              <div className="calc-latex-card">
                <span className="field-label">length</span>
                <LatexMath tex="1\text{ john} \approx 1.4\text{ m}" />
              </div>
              <div className="calc-latex-card">
                <span className="field-label">force</span>
                <LatexMath tex="1\text{ jewton} = 1\ \frac{\text{kg}\cdot\text{john}}{\text{s}^2} \approx 1.4\text{ N}" />
              </div>
              <div className="calc-latex-card">
                <span className="field-label">energy</span>
                <LatexMath tex="1\text{ johnule} = 37\text{ J}" />
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'guides' && (
        <div>
          <p style={{ margin: '0 0 16px', color: '#566249', fontSize: 15 }}>
            how modern calculators and numerical engines compute roots, IEEE 754 floating-point precision, CORDIC trigonometry, quadrature, and fast large-integer arithmetic.
          </p>
          <div className="article-list">
            {calcArticles.map((a) => (
              <button
                key={a.id}
                type="button"
                className="article-card"
                onClick={() => onNavigate('article', a.title, a.id)}
              >
                <div className="card-meta">
                  {(a.categoryLabels?.length ? a.categoryLabels : a.category).join(' · ')}
                </div>
                <h3>{a.title}</h3>
                <p><LatexText text={a.short} /></p>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
