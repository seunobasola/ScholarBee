'use client';

import { SCOPE_BY_ID } from '../data/taxonomy.js';
import { deadlineStatus, formatDeadline, levelLabels } from '../lib/opportunities.js';
import ApplyLink from './ApplyLink.jsx';
import Illustration, { sceneFor } from './Illustration.jsx';
import SaveButton from './SaveButton.jsx';

/** Short deadline text for the card footer: a countdown when close, otherwise the date. */
function deadlineText(opp, today) {
  const status = deadlineStatus(opp, today);
  if (status.kind === 'closed') return { text: 'Closed', kind: 'closed' };
  if (!opp.deadline) return { text: 'Rolling', kind: 'none' };
  if (status.kind === 'soon') {
    const text = status.days === 0 ? 'Closes today' : status.days === 1 ? '1 day left' : `${status.days} days left`;
    return { text, kind: 'soon' };
  }
  return { text: formatDeadline(opp.deadline), kind: 'open', estimate: opp.deadlineIsEstimate };
}

/** One opportunity in the directory: sector illustration, tags, title, summary, level, deadline and the apply link. */
export default function OpportunityCard({ opp, today, saved, onToggleSave, onOpen, headingLevel = 3 }) {
  const Heading = `h${headingLevel}`;
  const scope = SCOPE_BY_ID[opp.scope];
  const level = levelLabels(opp)[0];
  const deadline = deadlineText(opp, today);

  return (
    <article className="opp-card">
      <header className="opp-card__head">
        <span className={`art-tile art-tile--${sceneFor(opp)}`}>
          <Illustration name={sceneFor(opp)} size={44} />
        </span>
        <SaveButton opp={opp} saved={saved} onToggle={onToggleSave} compact />
      </header>

      <div className="opp-card__body">
        <ul className="opp-card__tags" aria-label="Tags">
          <li className="tag tag--mint">
            {scope?.label}
            <span className="visually-hidden"> ({scope?.description})</span>
          </li>
          {opp.type === 'internship' && <li className="tag tag--blue">Internship</li>}
          {opp.remote && <li className="tag tag--blue">Remote</li>}
          {opp.submitted && <li className="tag tag--peach">Submitted</li>}
        </ul>
        <Heading className="opp-card__title">
          <button type="button" className="opp-card__open" onClick={() => onOpen(opp.id)}>
            {opp.title}
          </button>
        </Heading>
        <p className="opp-card__org">{opp.organization}</p>
        <p className="opp-card__summary">{opp.description || opp.eligibility}</p>
      </div>

      <div className="opp-card__foot">
        {level ? <span className="tag tag--peach">{level}</span> : <span />}
        <span className={`opp-card__deadline opp-card__deadline--${deadline.kind}`}>
          <span className="visually-hidden">Deadline: </span>
          {deadline.kind === 'open' ? <time dateTime={opp.deadline}>{deadline.text}</time> : deadline.text}
          {deadline.estimate && <span title="Expected date, based on past rounds"> (exp.)</span>}
        </span>
      </div>

      <ApplyLink opp={opp} className="btn--block" />
    </article>
  );
}
