'use client';

import { groupBySector } from '../lib/opportunities.js';
import OpportunityCard from './OpportunityCard.jsx';

/** The filtered opportunities, as a grid or grouped under sector headings. */
export default function Results({ items, view, today, savedIds, onToggleSave, onOpen }) {
  const card = (opp, extra = {}) => (
    <li key={opp.id}>
      <OpportunityCard
        opp={opp}
        today={today}
        saved={savedIds.includes(opp.id)}
        onToggleSave={onToggleSave}
        onOpen={onOpen}
        {...extra}
      />
    </li>
  );

  if (view === 'grouped') {
    return (
      <div className="groups">
        {groupBySector(items).map(({ sector, items: group }) => (
          <section key={sector.id} className="group" aria-labelledby={`group-${sector.id}`}>
            <h3 id={`group-${sector.id}`} className="group__title">
              {sector.label}
              <span className="group__count">{group.length}</span>
            </h3>
            <ul className="grid">{group.map((opp) => card(opp, { headingLevel: 4, showSector: false }))}</ul>
          </section>
        ))}
      </div>
    );
  }

  return <ul className="grid">{items.map((opp) => card(opp))}</ul>;
}
