import { useState } from 'react';
import { periodicElements, type PeriodicElement } from '../../shared/knowledge';
import { useLanguage } from '../utils/i18n';
import { JohnIcon } from './Icons';
import { LatexMath } from './Latex';

export function PeriodicTableView({
  onNavigate,
}: {
  onNavigate: (page: string, title: string, query?: string) => void;
}) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState<PeriodicElement>(periodicElements[0]);

  const q = filter.trim().toLowerCase();
  const matches = (el: PeriodicElement) =>
    !q ||
    String(el.z) === q ||
    el.name.toLowerCase().includes(q) ||
    el.symbol.toLowerCase().includes(q);

  const main = periodicElements.filter((e) => !((e.z >= 57 && e.z <= 71) || (e.z >= 89 && e.z <= 103)));
  const lanth = periodicElements.filter((e) => e.z >= 57 && e.z <= 71);
  const act = periodicElements.filter((e) => e.z >= 89 && e.z <= 103);

  const legend = [
    'alkali metal',
    'alkaline earth metal',
    'transition metal',
    'post-transition metal',
    'metalloid',
    'nonmetal',
    'halogen',
    'noble gas',
    'lanthanide',
    'actinide',
  ];

  return (
    <section className="page-wrap">
      <div className="page-heading">
        <div className="page-heading-main">
          <div className="page-icon">
            <JohnIcon name="flask" size={22} />
          </div>
          <div>
            <p className="eyebrow">{t('shortcut.chemistry')}</p>
            <h1 className="page-title">{t('app.periodicTable')}</h1>
            <p className="page-subtitle">
              all 118 elements, arranged by atomic number and group. select an element to inspect its properties.
            </p>
          </div>
        </div>
      </div>

      <div className="ptable-tools">
        <input
          className="tool-input"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="find an element by name, symbol, or atomic number"
          aria-label="find element"
        />
        <span>118 elements · periods 1 to 7 · lanthanides & actinides below</span>
      </div>

      <div className="ptable-legend">
        {legend.map((x) => (
          <span key={x} className="legend-item">
            <i className={`legend-swatch cat-${x.replaceAll(' ', '-')}`} />
            {x}
          </span>
        ))}
      </div>

      <div className="ptable-scroll">
        <div className="ptable-grid">
          {main.map((el) => (
            <button
              key={el.z}
              type="button"
              className={`element-cell cat-${el.category.replaceAll(' ', '-')} ${selected.z === el.z ? 'selected' : ''} ${matches(el) ? '' : 'filtered-out'}`}
              style={{ gridColumn: el.group, gridRow: el.period }}
              title={`${el.z} ${el.name}`}
              onClick={() => setSelected(el)}
            >
              <span className="element-number">{el.z}</span>
              <strong>{el.symbol}</strong>
              <span className="element-name">{el.name}</span>
            </button>
          ))}
          <div className="series-placeholder" style={{ gridColumn: 3, gridRow: 6 }}>
            57-71
            <br />
            lanthanides
          </div>
          <div className="series-placeholder" style={{ gridColumn: 3, gridRow: 7 }}>
            89-103
            <br />
            actinides
          </div>
        </div>
      </div>

      <div className="series-block">
        <h3>lanthanides (57-71)</h3>
        <div className="series-grid">
          {lanth.map((el, i) => (
            <button
              key={el.z}
              type="button"
              className={`element-cell cat-${el.category.replaceAll(' ', '-')} ${selected.z === el.z ? 'selected' : ''} ${matches(el) ? '' : 'filtered-out'}`}
              style={{ gridColumn: i + 1, gridRow: 1 }}
              title={`${el.z} ${el.name}`}
              onClick={() => setSelected(el)}
            >
              <span className="element-number">{el.z}</span>
              <strong>{el.symbol}</strong>
              <span className="element-name">{el.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="series-block">
        <h3>actinides (89-103)</h3>
        <div className="series-grid">
          {act.map((el, i) => (
            <button
              key={el.z}
              type="button"
              className={`element-cell cat-${el.category.replaceAll(' ', '-')} ${selected.z === el.z ? 'selected' : ''} ${matches(el) ? '' : 'filtered-out'}`}
              style={{ gridColumn: i + 1, gridRow: 1 }}
              title={`${el.z} ${el.name}`}
              onClick={() => setSelected(el)}
            >
              <span className="element-number">{el.z}</span>
              <strong>{el.symbol}</strong>
              <span className="element-name">{el.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="element-detail">
        <div className={`element-big cat-${selected.category.replaceAll(' ', '-')}`}>
          <span>{selected.z}</span>
          <strong>{selected.symbol}</strong>
          <span>{selected.name}</span>
        </div>
        <div className="element-facts">
          <h2>
            {selected.name}{' '}
            <span className="detail-symbol">
              (<LatexMath tex={`_{${selected.z}}\\ce{${selected.symbol}}`} />)
            </span>
          </h2>
          <p>{selected.fact}</p>
          <div className="element-stat-grid">
            <div>
              <small>atomic number</small>
              <b><LatexMath tex={`Z = ${selected.z}`} /></b>
            </div>
            <div>
              <small>atomic weight</small>
              <b><LatexMath tex={`${selected.mass}\\text{ u}`} /></b>
            </div>
            <div>
              <small>category</small>
              <b>{selected.category}</b>
            </div>
            <div>
              <small>group</small>
              <b>{selected.group}</b>
            </div>
            <div>
              <small>period</small>
              <b>{selected.period}</b>
            </div>
            <div>
              <small>room state</small>
              <b>{selected.phase}</b>
            </div>
          </div>
          <p className="element-note">
            atomic weights in brackets indicate the mass number of the longest-lived or best-known isotope for radioactive elements.
          </p>
          <button
            type="button"
            className="secondary-button"
            onClick={() => onNavigate('article', selected.name, `element-${selected.z}`)}
          >
            open full element notes
          </button>
        </div>
      </div>

      <p className="source-note">
        all 118 confirmed chemical elements (1 hydrogen through 118 oganesson). atomic data for radioactive superheavy elements remain uncertain because only tiny numbers of atoms have been produced.
      </p>
    </section>
  );
}
