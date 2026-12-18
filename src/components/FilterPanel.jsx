'use client';

import { useEffect, useRef } from 'react';
import { LEVELS, SCOPES, SECTORS, TYPES } from '../data/taxonomy.js';
import Icon from './Icon.jsx';

function Select({ id, label, value, options, onChange, allLabel }) {
  return (
    <div className="filter">
      <label htmlFor={id} className="filter__label">
        {label}
      </label>
      <select id={id} className="filter__select" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{allLabel}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.description ? `${o.label} (${o.description})` : o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/**
 * The detailed filters. On phones they sit in a collapsible panel so the results stay near the top;
 * from tablet width up the panel is always open.
 */
export default function FilterPanel({ filters, onChange, onClear, activeCount }) {
  const set = (key) => (value) => onChange({ ...filters, [key]: value });
  const ref = useRef(null);

  // Collapsed on phones; opened once on wider screens, where there is room for it
  useEffect(() => {
    if (ref.current && window.matchMedia('(min-width: 768px)').matches) ref.current.open = true;
  }, []);

  return (
    <details ref={ref} className="filters">
      <summary className="filters__summary">
        <Icon name="filter" size={18} />
        Filters
        {activeCount > 0 && <span className="filters__count">{activeCount} on</span>}
      </summary>

      <div className="filters__body">
        <Select id="f-type" label="Opportunity type" allLabel="All types" value={filters.type} options={TYPES} onChange={set('type')} />
        <Select id="f-scope" label="Scope" allLabel="Anywhere" value={filters.scope} options={SCOPES} onChange={set('scope')} />
        <Select id="f-sector" label="Sector" allLabel="All sectors" value={filters.sector} options={SECTORS} onChange={set('sector')} />
        <Select id="f-level" label="Academic level" allLabel="All levels" value={filters.level} options={LEVELS} onChange={set('level')} />

        <div className="filter filter--check">
          <input
            id="f-remote"
            type="checkbox"
            checked={filters.remote}
            onChange={(e) => onChange({ ...filters, remote: e.target.checked })}
          />
          <label htmlFor="f-remote">Remote or online only</label>
        </div>

        <button type="button" className="btn btn--link filters__clear" onClick={onClear} disabled={activeCount === 0}>
          Clear filters
        </button>
      </div>
    </details>
  );
}
