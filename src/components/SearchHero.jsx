'use client';

import Icon from './Icon.jsx';

/** Hero: headline and keyword search on the left, the "Closing soonest" card (children) on the right. */
export default function SearchHero({ query, onQueryChange, children }) {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="container hero__inner">
        <div className="hero__main">
          <ul className="hero__tags" aria-label="About ScholarBee">
            <li className="tag tag--mint">Verified official links</li>
            <li className="tag tag--peach">Nigeria · Africa · Worldwide</li>
          </ul>
          <h1 id="hero-heading" className="hero__title">
            Find scholarships and internships that fit you
          </h1>
          <p className="hero__lede">
            Built for undergraduate and postgraduate students across Nigeria and worldwide. Filter by scope, level and
            deadline in seconds.
          </p>

          <form
            className="search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              document.getElementById('directory')?.scrollIntoView({ block: 'start' });
            }}
          >
            <label htmlFor="search-input" className="visually-hidden">
              Search by keyword, organisation or country
            </label>
            <div className="search__box">
              <Icon name="search" size={18} className="search__icon" />
              <input
                id="search-input"
                className="search__input"
                type="search"
                placeholder="Search keyword, organisation, Nigeria, STEM, Chevening…"
                autoComplete="off"
                enterKeyHint="search"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
              />
              <button type="submit" className="btn btn--primary btn--pill search__submit">
                Search
              </button>
            </div>
          </form>
        </div>

        <div className="hero__side">{children}</div>
      </div>
    </section>
  );
}
