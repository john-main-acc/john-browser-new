import { useState } from 'react';
import { subjectInfo } from '../../shared/knowledge';
import type { PageRecord, UserPublic } from '../../shared/types';
import { useLanguage } from '../utils/i18n';
import { formatJohnDate } from '../utils/johnCalendar';
import { SafeArticleBody } from '../utils/safeHtml';
import { JohnIcon, type JohnIconName } from './Icons';
import { LatexMath, LatexText } from './Latex';

export function searchArticlesList(pages: PageRecord[], query: string): PageRecord[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  const terms = q.split(/[^a-z0-9π]+/).filter((w) => w.length > 1);
  return pages
    .map((a) => {
      const title = a.title.toLowerCase();
      const kws = a.keywords.map((k) => k.toLowerCase());
      const body = `${a.short} ${a.answer} ${a.body}`.toLowerCase();
      let score = 0;
      if (title === q) score += 100;
      else if (title.includes(q)) score += 60;
      if (kws.some((k) => k === q)) score += 90;
      else if (kws.some((k) => k.includes(q) || q.includes(k))) score += 45;
      for (const w of terms) {
        if (title.includes(w)) score += 16;
        if (kws.some((k) => k.includes(w))) score += 12;
        if (body.includes(w)) score += 1;
      }
      return { a, score };
    })
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score)
    .map((x) => x.a);
}

export function HomeView({
  user,
  onSearch,
  onNavigate,
  onOpenProposePage,
}: {
  user: UserPublic | null;
  onSearch: (q: string) => void;
  onNavigate: (page: string, title: string, query?: string) => void;
  onOpenProposePage: () => void;
}) {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');

  // Exact app navigation order preserved:
  // core subjects + tools, followed by other apps in strict order:
  // johnnowatch -> johnno mail -> sjenaru notebook
  const shortcuts: { label: string; icon: JohnIconName; page: string; title: string }[] = [
    { label: t('shortcut.physics'), icon: 'atom', page: 'physics', title: 'physics' },
    { label: t('shortcut.chemistry'), icon: 'flask', page: 'chemistry', title: 'chemistry' },
    { label: t('shortcut.mathematics'), icon: 'math', page: 'math', title: 'math' },
    { label: t('shortcut.logic'), icon: 'logic', page: 'logic', title: 'logic' },
    { label: t('shortcut.calculator'), icon: 'calculator', page: 'calculator', title: 'calculator' },
    { label: t('shortcut.encyclopedia'), icon: 'book', page: 'encyclopedia', title: 'encyclopedia' },
    { label: t('shortcut.johnnowatch'), icon: 'tv', page: 'johnnowatch', title: 'johnnowatch' },
    { label: t('shortcut.johnnoMail'), icon: 'mail', page: 'johnno-mail', title: 'johnno mail' },
    { label: t('shortcut.sjenaruNotebook'), icon: 'notebook', page: 'sjenaru-notebook', title: 'sjenaru notebook' },
  ];

  return (
    <section className="home-page">
      <div className="home-inner">
        <h1 className="home-brand">
          john<span className="dot">.</span>
        </h1>
        <p className="tagline">{t('home.tagline')}</p>

        <form
          className="home-search"
          onSubmit={(e) => {
            e.preventDefault();
            const q = query.trim();
            if (q) onSearch(q);
          }}
        >
          <JohnIcon name="search" size={30} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            placeholder={t('home.searchPlaceholder')}
            aria-label={t('home.searchPlaceholder')}
          />
        </form>

        <div className="shortcut-grid">
          {shortcuts.map((s) => (
            <button
              key={s.page}
              type="button"
              className="shortcut"
              data-category={s.page}
              onClick={() => onNavigate(s.page, s.title)}
            >
              <JohnIcon name={s.icon} size={34} />
              <span className="shortcut-label">{s.label}</span>
            </button>
          ))}
          <div className="shortcut-pair">
            <button
              type="button"
              className="shortcut shortcut-strip"
              data-category="electrics"
              onClick={() => onNavigate('electrics', 'electrics')}
            >
              <span className="shortcut-strip-main">
                <JohnIcon name="zap" size={30} />
                <span className="shortcut-label">{t('shortcut.electrics')}</span>
              </span>
              <span className="shortcut-strip-meta">{t('shortcut.electricsMeta')}</span>
            </button>
            <button
              type="button"
              className="shortcut shortcut-strip"
              data-category="games"
              onClick={() => onNavigate('games', 'games')}
            >
              <span className="shortcut-strip-main">
                <JohnIcon name="games" size={30} />
                <span className="shortcut-label">{t('shortcut.games')}</span>
              </span>
              <span className="shortcut-strip-meta">{t('shortcut.gamesMeta')}</span>
            </button>
          </div>
        </div>

        <div className="home-apps-bar">
          <span style={{ fontSize: 13, color: '#6b775f' }}>
            {t('home.footerNote')}
          </span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="secondary-button" onClick={onOpenProposePage}>
              {t('home.proposeBtn')}
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={() =>
                onNavigate(
                  'suggest-website',
                  'suggest change',
                  'whole-website'
                )
              }
            >
              {t('home.suggestSiteBtn')}
            </button>
            {user?.role === 'admin' && (
              <button
                type="button"
                className="primary-button"
                onClick={() => onNavigate('admin', 'admin dashboard')}
              >
                {t('home.adminBtn')}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function SearchResultsView({
  query,
  pages,
  onNavigate,
  onSuggestNewPage,
}: {
  query: string;
  pages: PageRecord[];
  onNavigate: (page: string, title: string, query?: string) => void;
  onSuggestNewPage: (prefillTitle?: string) => void;
}) {
  const { t, translateTabTitle } = useLanguage();
  const matches = searchArticlesList(pages, query);
  const top = matches[0];

  if (!top) {
    return (
      <section className="page-wrap">
        <div className="search-result">
          <p className="query-label">{t('search.label')}</p>
          <div className="no-result">
            {t('search.none', { query })}
          </div>
          <div className="tools-row">
            {['physics', 'chemistry', 'math', 'logic', 'electrics', 'calculator', 'encyclopedia'].map((cat) => (
              <button
                key={cat}
                type="button"
                className="secondary-button"
                onClick={() => onNavigate(cat, cat)}
              >
                {translateTabTitle(cat)}
              </button>
            ))}
            <button
              type="button"
              className="primary-button"
              onClick={() => onSuggestNewPage(query)}
            >
              {t('search.proposeFor', { query })}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-wrap">
      <div className="search-result">
        <p className="query-label">{t('search.answer')}</p>
        <h1 className="page-title" style={{ marginBottom: 18 }}>
          {top.title}
        </h1>
        <div className="answer-card">
          <h2>{t('search.summary')}</h2>
          <p className="answer-text"><LatexText text={top.answer} /></p>
          {top.formula && (
            <div className="formula" style={{ marginTop: 14 }}>
              <LatexMath tex={top.formula} displayMode />
            </div>
          )}
          <div className="tools-row">
            <button
              type="button"
              className="primary-button"
              style={{ height: 42 }}
              onClick={() => onNavigate('article', top.title, top.id)}
            >
              {t('search.openFull')}
            </button>
          </div>
          <div className="learn-more">
            <strong>{t('search.learnMore')}</strong>
            <div className="learn-links">
              {top.learn.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="tag-link"
                  onClick={() => {
                    const hit = searchArticlesList(pages, item)[0];
                    if (hit) onNavigate('article', hit.title, hit.id);
                    else onNavigate('search', `search: ${item}`, item);
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        {matches.length > 1 && (
          <div className="related">
            <strong>{t('search.related')}</strong>
            <div className="article-list">
              {matches.slice(1, 5).map((x) => (
                <button
                  key={x.id}
                  type="button"
                  className="article-card"
                  onClick={() => onNavigate('article', x.title, x.id)}
                >
                  <div className="card-meta">{x.category.join(' · ')}</div>
                  <h3>{x.title}</h3>
                  <p><LatexText text={x.short} /></p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function SubjectView({
  subjectKey,
  pages,
  onNavigate,
}: {
  subjectKey: string;
  pages: PageRecord[];
  onNavigate: (page: string, title: string, query?: string) => void;
}) {
  const { t, translateTabTitle } = useLanguage();
  const [articleFilter, setArticleFilter] = useState('');
  const s = subjectInfo[subjectKey];
  if (!s) return null;

  const subjectTitle = translateTabTitle(s.title);
  const subjectArticles = pages.filter(
    (a) => a.category.includes(subjectKey) && !a.id.startsWith('element-')
  );

  const normalizedFilter = articleFilter.trim().toLowerCase();
  const visibleArticles = normalizedFilter
    ? subjectArticles.filter((a) =>
        `${a.title} ${a.short} ${a.keywords.join(' ')} ${(a.categoryLabels || []).join(' ')}`
          .toLowerCase()
          .includes(normalizedFilter)
      )
    : subjectArticles;

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name={s.icon as JohnIconName} size={22} />
          </div>
          <div>
            <p className="eyebrow">{t('subject.eyebrow')}</p>
            <h1 className="page-title">{subjectTitle}</h1>
            <p className="page-subtitle">{s.subtitle}</p>
          </div>
        </div>
      </div>

      <div className="content-grid">
        {s.sections.map(([topic, desc]) => {
          const topicLower = topic.toLowerCase();
          const exactCount = pages.filter(
            (a) =>
              a.category.includes(subjectKey) &&
              !a.id.startsWith('element-') &&
              (a.categoryLabels ?? []).some((lbl) => lbl.toLowerCase() === topicLower)
          ).length;

          return (
            <div key={topic} className="topic-card">
              <h3>{topic}</h3>
              <p>{desc}</p>
              <button
                type="button"
                className="topic-link"
                onClick={() => {
                  if (subjectKey === 'chemistry' && topic === 'periodic table') {
                    onNavigate('periodic-table', 'periodic table');
                  } else {
                    onNavigate('section', topic, `${subjectKey}::${topic}`);
                  }
                }}
              >
                {exactCount > 0 ? t('subject.exploreSubset', { count: exactCount }) : t('subject.exploreSection')}
              </button>
            </div>
          );
        })}
      </div>

      {subjectArticles.length > 0 && (
        <div style={{ marginTop: 28 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 18 }}>
            {t('subject.articlesIn', { title: subjectTitle, count: visibleArticles.length })}
          </h3>
          {subjectArticles.length > 15 && (
            <div className="inline-search" style={{ marginBottom: 14 }}>
              <input
                value={articleFilter}
                onChange={(e) => setArticleFilter(e.target.value)}
                placeholder={t('subject.filterPlaceholder', { title: subjectTitle })}
                aria-label={t('subject.filterPlaceholder', { title: subjectTitle })}
              />
            </div>
          )}
          <div className="article-list">
            {visibleArticles.map((a) => (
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

export function SectionView({
  encoded,
  pages,
  onNavigate,
}: {
  encoded: string;
  pages: PageRecord[];
  onNavigate: (page: string, title: string, query?: string) => void;
}) {
  const [category, topic] = encoded.split('::');
  const topicLower = (topic || '').trim().toLowerCase();

  const exactSubset = pages.filter(
    (a) =>
      a.category.includes(category) &&
      !a.id.startsWith('element-') &&
      (a.categoryLabels ?? []).some((lbl) => lbl.toLowerCase() === topicLower)
  );

  let picked = exactSubset;
  if (!picked.length) {
    const words = topicLower
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 2);

    picked = pages.filter(
      (a) =>
        a.category.includes(category) &&
        !a.id.startsWith('element-') &&
        words.some((w) => `${a.title} ${a.short} ${a.keywords.join(' ')}`.toLowerCase().includes(w))
    );
  }
  if (!picked.length) {
    picked = pages.filter((a) => a.category.includes(category) && !a.id.startsWith('element-'));
  }

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name={(subjectInfo[category]?.icon as JohnIconName) || 'book'} size={22} />
          </div>
          <div>
            <p className="eyebrow">{category}</p>
            <h1 className="page-title">{topic}</h1>
            <p className="page-subtitle">
              {picked.length} {picked.length === 1 ? 'article' : 'articles'} · selected topics and reference notes.
            </p>
          </div>
        </div>
      </div>

      <div className="article-list">
        {picked.map((a) => (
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
    </section>
  );
}

export function MathView({
  pages,
  onNavigate,
}: {
  pages: PageRecord[];
  onNavigate: (page: string, title: string, query?: string) => void;
}) {
  const { t } = useLanguage();
  const [articleFilter, setArticleFilter] = useState('');
  const mathArticles = pages.filter((a) => a.category.includes('math') && !a.id.startsWith('element-'));
  const calculusCount = mathArticles.filter((a) =>
    (a.categoryLabels ?? []).some((lbl) => lbl.toLowerCase() === 'integrals and derivatives')
  ).length;
  const zetaCount = mathArticles.filter((a) =>
    (a.categoryLabels ?? []).some((lbl) => lbl.toLowerCase() === 'riemann zeta & analytic number theory')
  ).length;
  const modernCount = mathArticles.filter((a) =>
    (a.categoryLabels ?? []).some((lbl) => lbl.toLowerCase() === 'topology, chaos & modern math')
  ).length;
  const normalizedFilter = articleFilter.trim().toLowerCase();
  const visibleArticles = normalizedFilter
    ? mathArticles.filter((a) =>
        `${a.title} ${a.short} ${a.keywords.join(' ')} ${(a.categoryLabels || []).join(' ')}`
          .toLowerCase()
          .includes(normalizedFilter)
      )
    : mathArticles;

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name="math" size={22} />
          </div>
          <div>
            <p className="eyebrow">{t('subject.eyebrow')}</p>
            <h1 className="page-title">{t('app.math')}</h1>
            <p className="page-subtitle">
              a collection of number systems, geometry, calculus, infinite series, and calculation notes.
            </p>
          </div>
        </div>
      </div>

      <div className="content-grid">
        <div className="topic-card">
          <h3>integrals and derivatives</h3>
          <p>
            <LatexText text="limits, tangent slopes, chain & product rules, Riemann sums, the Fundamental Theorem, u-substitution, integration by parts, and improper integrals." />
          </p>
          <button
            type="button"
            className="topic-link"
            onClick={() => onNavigate('section', 'integrals and derivatives', 'math::integrals and derivatives')}
          >
            explore subset ({calculusCount} articles) →
          </button>
          <button
            type="button"
            className="topic-link"
            onClick={() => onNavigate('article', 'How derivatives function: limits and tangent slope', 'derivatives-difference-quotient')}
          >
            how derivatives function →
          </button>
          <button
            type="button"
            className="topic-link"
            onClick={() => onNavigate('article', 'How integrals function: Riemann sums and signed area', 'riemann-sums-definite-integrals')}
          >
            how integrals function →
          </button>
        </div>

        <div className="topic-card">
          <h3>number systems</h3>
          <p>
            <LatexText text="base six, complex bases such as $-1 + \\sqrt{2}\\,i$, exi numbers ($x_i$), and the aperial/argam infinite-base idea." />
          </p>
          <button type="button" className="topic-link" onClick={() => onNavigate('article', 'base six', 'base-six')}>
            base six →
          </button>
          <button type="button" className="topic-link" onClick={() => onNavigate('article', 'complex bases', 'complex-base')}>
            complex bases →
          </button>
        </div>

        <div className="topic-card">
          <h3>custom number systems</h3>
          <p>
            <LatexText text="exi numbers ($x_i$ notation), plus the aperial and argam infinite-symbol experiments." />
          </p>
          <button type="button" className="topic-link" onClick={() => onNavigate('article', 'exi numbers', 'exi-numbers')}>
            exi numbers →
          </button>
          <button type="button" className="topic-link" onClick={() => onNavigate('article', 'aperial / argam', 'aperial-argam')}>
            aperial / argam →
          </button>
        </div>

        <div className="topic-card">
          <h3>algebra, calculus & arguments</h3>
          <p>
            <LatexText text="polynomials, complex numbers and $\\arg(z)$, logarithms, derivatives, integrals, and vectors." />
          </p>
          <button type="button" className="topic-link" onClick={() => onNavigate('article', 'polynomials and roots', 'polynomials')}>
            polynomials →
          </button>
          <button type="button" className="topic-link" onClick={() => onNavigate('article', 'complex numbers and arguments', 'complex-numbers')}>
            complex arguments →
          </button>
          <button type="button" className="topic-link" onClick={() => onNavigate('article', 'logarithms and exponential rules', 'logarithms-exponents')}>
            logarithms →
          </button>
          <button type="button" className="topic-link" onClick={() => onNavigate('article', 'derivatives and integrals', 'calculus-derivatives-integrals')}>
            calculus overview →
          </button>
          <button type="button" className="topic-link" onClick={() => onNavigate('article', 'vectors and dot products', 'vectors-matrices')}>
            vectors →
          </button>
        </div>

        <div className="topic-card">
          <h3>number theory</h3>
          <p>prime numbers, unique prime factorization, divisors in ascending or descending order, and unusual number searches.</p>
          <button type="button" className="topic-link" onClick={() => onNavigate('article', 'factorization', 'factorization')}>
            factorization →
          </button>
          <button type="button" className="topic-link" onClick={() => onNavigate('article', 'prime numbers', 'prime-numbers')}>
            prime numbers →
          </button>
        </div>

        <div className="topic-card">
          <h3>geometry and trigonometry</h3>
          <p>surface area, right triangles, sine, cosine, tangent, and degree-based reference tables.</p>
          <button type="button" className="topic-link" onClick={() => onNavigate('article', 'trigonometry', 'trigonometry')}>
            trigonometry →
          </button>
        </div>

        <div className="topic-card">
          <h3>infinite mathematics</h3>
          <p>
            <LatexText text="leibniz's series for $\\pi$, faster expansions, and euler's relationship between complex numbers and trigonometry." />
          </p>
          <button type="button" className="topic-link" onClick={() => onNavigate('article', 'leibniz series', 'pi-leibniz')}>
            leibniz series →
          </button>
          <button type="button" className="topic-link" onClick={() => onNavigate('article', "euler's identity", 'euler-identity')}>
            euler's identity →
          </button>
        </div>

        <div className="topic-card">
          <h3>johnny measurements</h3>
          <p>length in johns, force in jewtons, and energy in johnules.</p>
          <button type="button" className="topic-link" onClick={() => onNavigate('article', 'johnny measurement units', 'john-units')}>
            open unit notes →
          </button>
        </div>

        <div className="topic-card">
          <h3>riemann zeta &amp; analytic number theory</h3>
          <p>
            <LatexText text="Euler products, analytic continuation, the Riemann Hypothesis, prime music, zeta regularization ($\\det_{\\text{reg}} A = e^{-\\zeta'(0)}$), and Voronin universality." />
          </p>
          <button
            type="button"
            className="topic-link"
            onClick={() =>
              onNavigate('section', 'riemann zeta & analytic number theory', 'math::riemann zeta & analytic number theory')
            }
          >
            explore subset ({zetaCount} articles) →
          </button>
          <button
            type="button"
            className="topic-link"
            onClick={() =>
              onNavigate('article', 'The Riemann zeta function ζ(s) and how it works', 'math-riemann-zeta-function')
            }
          >
            how the zeta function works →
          </button>
          <button
            type="button"
            className="topic-link"
            onClick={() =>
              onNavigate(
                'article',
                'Zeta function regularization, operator determinants, and Hawking’s path integrals',
                'math-zeta-function-regularization'
              )
            }
          >
            zeta function regularization →
          </button>
          <button
            type="button"
            className="topic-link"
            onClick={() =>
              onNavigate(
                'article',
                'Zeta-function universality: Voronin’s theorem inside the critical strip',
                'math-zeta-function-universality'
              )
            }
          >
            zeta-function universality →
          </button>
        </div>

        <div className="topic-card">
          <h3>topology, chaos &amp; modern math</h3>
          <p>
            <LatexText text="Euler characteristic $V - E + F$, Poincaré conjecture, Lorenz strange attractors, Mandelbrot fractals, Riemannian curvature, Nash equilibria, and Shannon entropy." />
          </p>
          <button
            type="button"
            className="topic-link"
            onClick={() =>
              onNavigate('section', 'topology, chaos & modern math', 'math::topology, chaos & modern math')
            }
          >
            explore subset ({modernCount} articles) →
          </button>
          <button
            type="button"
            className="topic-link"
            onClick={() =>
              onNavigate('article', 'Chaos theory, Lorenz attractors, and the butterfly effect', 'math-chaos-lorenz-butterflies')
            }
          >
            chaos theory →
          </button>
          <button
            type="button"
            className="topic-link"
            onClick={() =>
              onNavigate('article', 'Information theory, Shannon entropy, and compression limits', 'math-information-theory-entropy')
            }
          >
            shannon entropy →
          </button>
        </div>

        <div className="topic-card">
          <h3>calculator and conversions</h3>
          <p>use the scientific calculator for complex math, polynomials, arguments, and multi-base conversions.</p>
          <button type="button" className="topic-link" onClick={() => onNavigate('calculator', 'calculator')}>
            open calculator →
          </button>
        </div>
      </div>

      {mathArticles.length > 0 && (
        <div style={{ marginTop: 28 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 18 }}>
            {t('subject.articlesIn', { title: t('app.math'), count: visibleArticles.length })}
          </h3>
          {mathArticles.length > 10 && (
            <div className="inline-search" style={{ marginBottom: 14 }}>
              <input
                value={articleFilter}
                onChange={(e) => setArticleFilter(e.target.value)}
                placeholder={t('subject.filterPlaceholder', { title: t('app.math') })}
                aria-label={t('subject.filterPlaceholder', { title: t('app.math') })}
              />
            </div>
          )}
          <div className="article-list">
            {visibleArticles.map((a) => (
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

export function EncyclopediaView({
  pages,
  onNavigate,
  onSuggestNewPage,
}: {
  pages: PageRecord[];
  onNavigate: (page: string, title: string, query?: string) => void;
  onSuggestNewPage: () => void;
}) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState('');
  const q = filter.trim().toLowerCase();
  const visible = pages
    .filter((a) => !a.id.startsWith('element-'))
    .filter((a) => !q || `${a.title} ${a.short} ${a.keywords.join(' ')}`.toLowerCase().includes(q));

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name="book" size={22} />
          </div>
          <div>
            <p className="eyebrow">{t('encyc.eyebrow')}</p>
            <h1 className="page-title">{t('encyc.title')}</h1>
            <p className="page-subtitle">
              {t('encyc.subtitle')}
            </p>
          </div>
        </div>
        <div className="page-heading-actions">
          <button type="button" className="primary-button" onClick={onSuggestNewPage}>
            {t('menu.proposePage')}
          </button>
        </div>
      </div>

      <div className="inline-search">
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={t('encyc.findPlaceholder')}
          aria-label={t('encyc.findPlaceholder')}
        />
      </div>

      {visible.length === 0 ? (
        <div className="no-result">{t('encyc.none')}</div>
      ) : (
        <div className="article-list">
          {visible.map((a) => (
            <button
              key={a.id}
              type="button"
              className="article-card"
              onClick={() => onNavigate('article', a.title, a.id)}
            >
              <div className="card-meta">{a.category.join(' · ')}</div>
              <h3>{a.title}</h3>
              <p><LatexText text={a.short} /></p>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export function ArticleView({
  articleId,
  pages,
  onNavigate,
  onSuggestEdit,
  onSuggestNewPage,
}: {
  articleId: string;
  pages: PageRecord[];
  onNavigate: (page: string, title: string, query?: string) => void;
  onSuggestEdit: (page: PageRecord) => void;
  onSuggestNewPage: () => void;
}) {
  const { t } = useLanguage();
  const article = pages.find((a) => a.id === articleId);
  if (!article) {
    return (
      <section className="page-wrap">
        <div className="no-result">
          {t('article.notFound')}
        </div>
      </section>
    );
  }

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name="book" size={22} />
          </div>
          <div>
            <p className="eyebrow">
              {article.category.join(' · ')}
              {article.updatedAt
                ? ` · updated ${formatJohnDate(article.updatedAt)}`
                : ''}
            </p>
            <h1 className="page-title">{article.title}</h1>
            <p className="page-subtitle"><LatexText text={article.short} /></p>
          </div>
        </div>
        <div className="page-heading-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => onSuggestEdit(article)}
          >
            {t('article.suggestChange')}
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={onSuggestNewPage}
          >
            {t('menu.proposePage')}
          </button>
        </div>
      </div>

      <SafeArticleBody html={article.body} />

      <div className="learn-more">
        <strong>{t('search.learnMore')}</strong>
        <div className="learn-links">
          {article.learn.map((item) => (
            <button
              key={item}
              type="button"
              className="tag-link"
              onClick={() => {
                const hit = searchArticlesList(pages, item)[0];
                if (hit) onNavigate('article', hit.title, hit.id);
                else onNavigate('search', `search: ${item}`, item);
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
