import { SCOPE_BY_ID, SECTOR_BY_ID, TYPE_BY_ID } from '../data/taxonomy.js';

/** Type, scope and sector labels for one opportunity. */
export default function Badges({ opp, showSector = true }) {
  const scope = SCOPE_BY_ID[opp.scope];
  return (
    <ul className="badges" aria-label="Tags">
      <li className={`badge badge--${opp.type}`}>{TYPE_BY_ID[opp.type]?.label}</li>
      <li className={`badge badge--scope badge--${opp.scope}`}>
        {scope?.label}
        <span className="visually-hidden"> ({scope?.description})</span>
      </li>
      {showSector && <li className="badge badge--sector">{SECTOR_BY_ID[opp.sector]?.label}</li>}
      {opp.remote && <li className="badge badge--remote">Remote</li>}
      {opp.submitted && <li className="badge badge--submitted">Submitted</li>}
    </ul>
  );
}
