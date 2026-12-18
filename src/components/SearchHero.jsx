'use client';

import { QUICK_FILTERS } from '../data/taxonomy.js';
import Icon from './Icon.jsx';

/** Hero with the main keyword search and the quick-filter pills. */
export default function SearchHero({ query, onQueryChange, activeQuick, onQuick, total }) {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="container hero__inner">
        <p className="hero__eyebrow">For Nigerian students &amp; recent graduates</p>
        <h1 id="hero-heading" className="hero__title">
          Find scholarships and internships that fit you
        </h1>
        <p className="hero__lede">
          {total} hand-picked opportunities in Nigeria, across Africa and worldwide. Every link goes straight to the
          official application page.
        </p>

        <form
          className="search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            document.getElementById('directory')?.scrollIntoView({ block: 'start' });
          }}
        >
          <label htmlFor="search-input" className="search__label">
            Search by keyword, organisation or country
          </label>
          <div className="search__box">
            <Icon name="search" size={20} className="search__icon" />
            <input
              id="search-input"
              className="search__input"
              type="search"
              placeholder="e.g. engineering, Chevening, Germany"
              autoComplete="off"
              enterKeyHint="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
            />
            <button type="submit" className="btn btn--primary search__submit">
              Search
            </button>
          </div>
        </form>

        <div className="pills" role="group" aria-label="Quick filters">
          {QUICK_FILTERS.map((pill) => (
            <button
              key={pill.id}
              type="button"
              className="pill"
              aria-pressed={activeQuick === pill.id}
              onClick={() => onQuick(pill)}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
