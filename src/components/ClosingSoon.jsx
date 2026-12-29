'use client';

import { SCOPE_BY_ID } from '../data/taxonomy.js';
import { daysUntil, formatDeadline } from '../lib/opportunities.js';

/** The hero's "Closing soonest" card: the next few dated deadlines, soonest first. */
export default function ClosingSoon({ items, today, urgentCount, onOpen }) {
  return (
    <section id="closing" className="closing" aria-labelledby="closing-heading">
      <div className="closing__head">
        <h2 id="closing-heading" className="closing__heading">
          Closing soonest
        </h2>
        {today && urgentCount > 0 && <span className="chip chip--warm">{urgentCount} urgent</span>}
      </div>

      {!today ? (
        <p className="closing__empty" aria-busy="true">
          Checking today’s date…
        </p>
      ) : items.length === 0 ? (
        <p className="closing__empty">No dated deadlines coming up. Rolling opportunities are listed below.</p>
      ) : (
        <ol className="closing__list">
          {items.map((opp) => {
            const days = daysUntil(opp.deadline, today);
            return (
              <li key={opp.id}>
                <button type="button" className="closing__item" onClick={() => onOpen(opp.id)}>
                  <span className="closing__text">
                    <span className="closing__title">{opp.title}</span>
                    <span className="closing__meta">
                      {SCOPE_BY_ID[opp.scope]?.label} · {formatDeadline(opp.deadline)}
                    </span>
                  </span>
                  <span className="chip chip--warm">{days === 0 ? 'today' : `${days}d left`}</span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
