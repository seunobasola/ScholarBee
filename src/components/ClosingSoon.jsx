'use client';

import { CLOSING_SOON_DAYS } from '../lib/opportunities.js';
import Badges from './Badges.jsx';
import Deadline from './Deadline.jsx';

/** The next few dated deadlines, soonest first. */
export default function ClosingSoon({ items, today, onOpen }) {
  return (
    <section className="closing" aria-labelledby="closing-heading">
      <div className="container">
        <div className="section-head">
          <h2 id="closing-heading">Closing soon</h2>
          <p className="section-head__note">
            The next deadlines. Amber means fewer than {CLOSING_SOON_DAYS} days left.
          </p>
        </div>

        {!today ? (
          <p className="closing__empty" aria-busy="true">
            Checking today’s date…
          </p>
        ) : items.length === 0 ? (
          <p className="closing__empty">No dated deadlines coming up. Rolling opportunities are listed below.</p>
        ) : (
          <ol className="closing__list">
            {items.map((opp) => (
              <li key={opp.id} className="closing__item">
                <button type="button" className="closing__card" onClick={() => onOpen(opp.id)}>
                  <span className="closing__title">{opp.title}</span>
                  <span className="closing__org">{opp.organization}</span>
                </button>
                <Badges opp={opp} showSector={false} />
                <Deadline opp={opp} today={today} />
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
