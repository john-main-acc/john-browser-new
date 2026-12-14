import { useState } from 'react';
import { logicLectureGroups } from '../../shared/knowledge';
import type { PageRecord } from '../../shared/types';
import { translateLogic } from '../utils/logicTranslator';
import { useLanguage } from '../utils/i18n';
import { JohnIcon } from './Icons';
import { LatexText } from './Latex';

export function LogicView({
  pages,
  onNavigate,
}: {
  pages: PageRecord[];
  onNavigate: (page: string, title: string, query?: string) => void;
}) {
  const { t } = useLanguage();
  const [input, setInput] = useState('∀x∈ℝ, ∃y∈ℝ : x < y');
  const [mode, setMode] = useState<'auto' | 'english' | 'symbols'>('auto');
  const [output, setOutput] = useState(
    () => translateLogic('∀x∈ℝ, ∃y∈ℝ : x < y', 'auto')
  );
  const [symbolFilter, setSymbolFilter] = useState('');
  const [articleFilter, setArticleFilter] = useState('');

  const logicArticles = pages.filter((a) => a.category.includes('logic') && !a.id.startsWith('element-'));
  const aq = articleFilter.trim().toLowerCase();
  const visibleLogicArticles = aq
    ? logicArticles.filter((a) =>
        `${a.title} ${a.short} ${a.keywords.join(' ')} ${(a.categoryLabels || []).join(' ')}`.toLowerCase().includes(aq)
      )
    : logicArticles;

  const runTranslate = (nextInput = input, nextMode = mode) => {
    setOutput(translateLogic(nextInput, nextMode));
  };

  const q = symbolFilter.trim().toLowerCase();
  const filteredGroups = logicLectureGroups
    .map((g) => ({
      ...g,
      items: g.items.filter((x) => {
        if (!q) return true;
        return `${x.s} ${x.n} ${x.formal} ${x.read} ${x.lesson} ${x.ex}`.toLowerCase().includes(q);
      }),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name="logic" size={22} />
          </div>
          <div>
            <p className="eyebrow">{t('subject.eyebrow')}</p>
            <h1 className="page-title">{t('app.logic')}</h1>
            <p className="page-subtitle">
              symbol-by-symbol lectures, first-order statements, set theory, and a two-way translator.
            </p>
          </div>
        </div>
      </div>

      <div className="logic-intro">
        <div className="logic-callout">
          <h3>how to read logic</h3>
          <p>
            logic symbols describe how statements connect, when an expression is true, and what follows from given assumptions. read from the outside in: quantifiers first, then implications, conjunctions, and negations.
          </p>
        </div>
        <div className="logic-callout">
          <h3>propositional vs first-order vs set logic</h3>
          <p>
            propositional logic connects complete statements with ∧, ∨, ¬, and →. first-order logic adds variables and quantifiers (∀, ∃) over a domain. set theory adds membership, subsets, unions, intersections, and the empty set.
          </p>
        </div>
      </div>

      <section className="logic-translator">
        <div className="logic-translator-head">
          <div>
            <h3>logic translator</h3>
            <p>translate a statement into symbols, or turn symbolic logic back into plain english.</p>
          </div>
          <div className="logic-translator-controls">
            <select
              className="tool-select"
              value={mode}
              onChange={(e) => {
                const m = e.target.value as 'auto' | 'english' | 'symbols';
                setMode(m);
                runTranslate(input, m);
              }}
              aria-label="translation mode"
            >
              <option value="auto">auto detect</option>
              <option value="english">english to symbols</option>
              <option value="symbols">symbols to english</option>
            </select>
            <button type="button" className="primary-button" onClick={() => runTranslate()}>
              translate
            </button>
          </div>
        </div>

        <textarea
          className="tool-textarea"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              runTranslate();
            }
          }}
          placeholder="type english (e.g. if p then not q) or logic symbols (e.g. ∀x∈ℝ, ∃y∈ℝ : x < y)"
          aria-label="logic input"
        />

        <div className="logic-translator-output">{output}</div>

        <div className="logic-examples">
          {[
            { label: 'if it rains, then the ground is wet', mode: 'english' as const, text: 'if it rains, then the ground is wet' },
            { label: 'for all real numbers x...', mode: 'english' as const, text: 'for every real number x, there exists a real number y such that x < y' },
            { label: 'read ∀x∈ℝ, ∃y∈ℝ : x < y', mode: 'symbols' as const, text: '∀x∈ℝ, ∃y∈ℝ : x < y' },
            { label: 'read ∃!x∈ℝ : x + 2 = 5', mode: 'symbols' as const, text: '∃!x∈ℝ : x + 2 = 5' },
          ].map((ex) => (
            <button
              key={ex.label}
              type="button"
              className="logic-example"
              onClick={() => {
                setInput(ex.text);
                setMode(ex.mode);
                runTranslate(ex.text, ex.mode);
              }}
            >
              {ex.label}
            </button>
          ))}
        </div>
      </section>

      <section className="logic-first-order">
        <h3>first-order statement: real numbers</h3>
        <p>
          "for all real numbers x, there exists a real number y such that x is less than y." this expresses that the real numbers have no greatest element.
        </p>
        <div className="logic-formula-large">∀x∈ℝ, ∃y∈ℝ : x &lt; y</div>
        <div className="logic-symbol-legend">
          <span>∀ = for all</span>
          <span>∃ = there exists</span>
          <span>∈ = element of</span>
          <span>ℝ = real numbers</span>
          <span>: = such that</span>
          <span>&lt; = less than</span>
        </div>
      </section>

      <div className="logic-filter">
        <label className="field-label" htmlFor="logicSymbolFilter">
          find a symbol or lesson
        </label>
        <input
          className="tool-input"
          id="logicSymbolFilter"
          value={symbolFilter}
          onChange={(e) => setSymbolFilter(e.target.value)}
          placeholder="search by symbol, name, or meaning (e.g. nand, ∀, subset)"
        />
      </div>

      {filteredGroups.length === 0 ? (
        <div className="no-result">no matching logic lessons. try another symbol or term.</div>
      ) : (
        filteredGroups.map((g) => (
          <section key={g.name} className="logic-group">
            <div className="logic-group-heading">
              <h2>{g.name}</h2>
              <span>{g.items.length} symbol lessons</span>
            </div>
            <p className="logic-group-note">{g.note}</p>
            <div className="logic-lesson-grid">
              {g.items.map((x) => (
                <details key={`${x.s}-${x.n}`} className="logic-symbol-lesson">
                  <summary>
                    <span className="logic-glyph">{x.s}</span>
                    <span className="logic-symbol-title">
                      <strong>{x.n}</strong>
                      <small>
                        {x.formal} · read as "{x.read}"
                      </small>
                    </span>
                  </summary>
                  <div className="logic-lesson-content">
                    <p>{x.lesson}</p>
                    <p>
                      <b>example:</b>
                    </p>
                    <div className="logic-example-line">{x.ex}</div>
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))
      )}

      {logicArticles.length > 0 && (
        <div style={{ marginTop: 34 }}>
          <h2 style={{ margin: '0 0 10px', fontSize: 22 }}>
            {t('subject.articlesIn', { title: t('app.logic'), count: visibleLogicArticles.length })}
          </h2>
          <div className="inline-search" style={{ marginBottom: 14 }}>
            <input
              value={articleFilter}
              onChange={(e) => setArticleFilter(e.target.value)}
              placeholder={t('subject.filterPlaceholder', { title: t('app.logic') })}
              aria-label={t('subject.filterPlaceholder', { title: t('app.logic') })}
            />
          </div>
          <div className="article-list">
            {visibleLogicArticles.map((a) => (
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
