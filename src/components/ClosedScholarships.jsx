'use client';

import { useMemo } from 'react';
import { useSavedIds } from '../hooks/useSavedIds.js';
import { useToday } from '../hooks/useToday.js';
import { closedScholarships, formatDeadline } from '../lib/opportunities.js';
import Badges from './Badges.jsx';
import Icon from './Icon.jsx';
import SaveButton from './SaveButton.jsx';

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'the official site';
  }
};

/** Scholarships whose round has ended, each with when the next call is expected. */
export default function ClosedScholarships({ seed }) {
  const today = useToday();
  const { savedIds, toggleSaved } = useSavedIds();
  const items = useMemo(() => closedScholarships(seed, today), [seed, today]);

  if (!items.length) {
    return (
      <div className="empty">
        <p className="empty__title">No closed scholarships right now</p>
        <p>Every scholarship we list is currently open or rolling.</p>
      </div>
    );
  }

  return (
    <>
      <p className="results-count" role="status">
        {items.length === 1 ? '1 scholarship is' : `${items.length} scholarships are`} closed for now
      </p>
      <ul className="closed-list">
        {items.map((opp) => (
          <li key={opp.id}>
            <article className="card closed-card">
              <header className="opp-card__head">
                <div>
                  <h2 className="opp-card__title">{opp.title}</h2>
                  <p className="opp-card__org">{opp.organization}</p>
                </div>
                <span className="deadline__chip deadline__chip--closed">Closed</span>
              </header>

              <Badges opp={opp} />

              <dl className="closed-card__facts">
                <div>
                  <dt>Last round</dt>
                  <dd>
                    {opp.deadline && <>Closed on {formatDeadline(opp.deadline)}. </>}
                    {opp.deadlineNote}
                  </dd>
                </div>
                <div className="closed-card__next">
                  <dt>
                    <Icon name="calendar" size={16} /> Next call expected
                  </dt>
                  <dd>{opp.nextCall || 'Not yet announced. Watch the official site for the next call.'}</dd>
                </div>
              </dl>

              <div className="opp-card__actions">
                <a className="btn btn--outline" href={opp.url} target="_blank" rel="noopener noreferrer">
                  Visit {hostOf(opp.url)}
                  <Icon name="external" size={16} />
                  <span className="visually-hidden"> for {opp.title} (opens in a new tab)</span>
                </a>
                <SaveButton opp={opp} saved={savedIds.includes(opp.id)} onToggle={toggleSaved} />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </>
  );
}
