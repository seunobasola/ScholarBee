'use client';

import { levelLabels } from '../lib/opportunities.js';
import ApplyLink from './ApplyLink.jsx';
import Badges from './Badges.jsx';
import Deadline from './Deadline.jsx';
import Dialog from './Dialog.jsx';
import Icon from './Icon.jsx';
import Illustration, { sceneFor } from './Illustration.jsx';
import SaveButton from './SaveButton.jsx';

/** The full detail view for one opportunity, shown in a dialog. */
export default function OpportunityDetail({ opp, today, saved, onToggleSave, onClose }) {
  const levels = opp ? levelLabels(opp) : [];
  let host = '';
  try {
    host = opp ? new URL(opp.url).hostname.replace(/^www\./, '') : '';
  } catch {
    host = '';
  }

  return (
    <Dialog
      open={Boolean(opp)}
      onClose={onClose}
      title={opp?.title ?? ''}
      wide
      banner={
        opp && (
          <div className={`detail__banner art-tile--${sceneFor(opp)}`}>
            <Illustration name={sceneFor(opp)} size={96} />
          </div>
        )
      }
    >
      {opp && (
        <div className="detail">
          <p className="detail__org">{opp.organization}</p>
          <Badges opp={opp} />

          <Deadline opp={opp} today={today} showNote />

          <dl className="detail__facts">
            {opp.location && (
              <div>
                <dt>Location</dt>
                <dd>
                  <Icon name="location" size={16} /> {opp.location}
                </dd>
              </div>
            )}
            {levels.length > 0 && (
              <div>
                <dt>Academic level</dt>
                <dd>{levels.join(', ')}</dd>
              </div>
            )}
            {opp.benefits && (
              <div>
                <dt>What it offers</dt>
                <dd>{opp.benefits}</dd>
              </div>
            )}
          </dl>

          <section aria-label="About this opportunity">
            <h3 className="detail__heading">Who can apply</h3>
            <p>{opp.eligibility}</p>
            {opp.description !== opp.eligibility && (
              <>
                <h3 className="detail__heading">About</h3>
                <p>{opp.description}</p>
              </>
            )}
          </section>

          <p className="detail__safety">
            <Icon name="shield" size={16} />
            <span>
              You will apply on <strong>{host}</strong>, the official site. Genuine scholarships never ask you to pay an
              application fee or go through an agent.
            </span>
          </p>

          <div className="detail__actions">
            <ApplyLink opp={opp} />
            <SaveButton opp={opp} saved={saved} onToggle={onToggleSave} />
          </div>
        </div>
      )}
    </Dialog>
  );
}
