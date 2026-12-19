import { deadlineStatus, formatDeadline } from '../lib/opportunities.js';
import Icon from './Icon.jsx';

function countdown(days) {
  if (days === 0) return 'Closes today';
  if (days === 1) return '1 day left';
  return `${days} days left`;
}

/** The deadline line on a card: date, an "estimate" note, and a countdown once the date is known on the device. */
export default function Deadline({ opp, today, showNote = false }) {
  const date = formatDeadline(opp.deadline);
  const status = deadlineStatus(opp, today);

  return (
    <div className={`deadline deadline--${status.kind}`}>
      <Icon name="calendar" size={16} />
      <p className="deadline__text">
        <span className="deadline__label">Deadline: </span>
        {date ? (
          <>
            <time dateTime={opp.deadline}>{date}</time>
            {opp.deadlineIsEstimate && <span className="deadline__estimate"> (expected)</span>}
          </>
        ) : status.kind === 'closed' ? (
          <span>This round has ended</span>
        ) : (
          <span>Rolling or not yet announced</span>
        )}
        {status.kind === 'soon' && <span className="deadline__chip">{countdown(status.days)}</span>}
        {status.kind === 'open' && <span className="deadline__chip deadline__chip--calm">{countdown(status.days)}</span>}
        {status.kind === 'closed' && <span className="deadline__chip deadline__chip--closed">Closed</span>}
      </p>
      {showNote && opp.deadlineNote && <p className="deadline__note">{opp.deadlineNote}</p>}
    </div>
  );
}
