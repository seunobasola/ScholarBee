'use client';

import ApplyLink from './ApplyLink.jsx';
import Badges from './Badges.jsx';
import Deadline from './Deadline.jsx';
import SaveButton from './SaveButton.jsx';

/** One opportunity in the directory: tags, eligibility summary, deadline, and the apply / save / details actions. */
export default function OpportunityCard({ opp, today, saved, onToggleSave, onOpen, headingLevel = 3, showSector = true }) {
  const Heading = `h${headingLevel}`;
  return (
    <article className="card opp-card">
      <header className="opp-card__head">
        <div>
          <Heading className="opp-card__title">
            <button type="button" className="opp-card__open" onClick={() => onOpen(opp.id)}>
              {opp.title}
            </button>
          </Heading>
          <p className="opp-card__org">{opp.organization}</p>
        </div>
        <SaveButton opp={opp} saved={saved} onToggle={onToggleSave} compact />
      </header>

      <Badges opp={opp} showSector={showSector} />

      <p className="opp-card__eligibility">
        <span className="opp-card__label">Who can apply: </span>
        {opp.eligibility}
      </p>

      <Deadline opp={opp} today={today} />

      <div className="opp-card__actions">
        <ApplyLink opp={opp} />
        <button type="button" className="btn btn--ghost" onClick={() => onOpen(opp.id)}>
          Details<span className="visually-hidden"> about {opp.title}</span>
        </button>
      </div>
    </article>
  );
}
