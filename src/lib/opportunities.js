import { LEVEL_BY_ID, SECTORS } from '../data/taxonomy.js';
import { scoreOpportunity } from './search.js';

export { searchOpportunities, hasSearchTerms } from './search.js';

/** Days within which an upcoming deadline counts as "closing soon". */
export const CLOSING_SOON_DAYS = 30;

export const EMPTY_FILTERS = { type: '', scope: '', sector: '', level: '', remote: false };

/** True when any meaningful word of the query matches the opportunity (see search.js). */
export function matchesQuery(opp, query) {
  return scoreOpportunity(opp, query).isMatch;
}

export function matchesFilters(opp, filters = EMPTY_FILTERS) {
  if (filters.type && opp.type !== filters.type) return false;
  if (filters.scope && opp.scope !== filters.scope) return false;
  if (filters.sector && opp.sector !== filters.sector) return false;
  if (filters.level && !opp.levels?.includes(filters.level)) return false;
  if (filters.remote && !opp.remote) return false;
  return true;
}

/** Whole days from `today` to the deadline (negative once passed), or null with no deadline. */
export function daysUntil(deadline, today) {
  if (!deadline || !today) return null;
  const ms = Date.parse(`${deadline}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

/**
 * Where an opportunity's deadline stands:
 * 'soon' (open, closes within CLOSING_SOON_DAYS), 'open', 'closed', or 'none' (rolling / not announced).
 */
export function deadlineStatus(opp, today) {
  const days = daysUntil(opp.deadline, today);
  if (days === null) return { kind: opp.roundClosed ? 'closed' : 'none', days: null };
  if (days < 0) return { kind: 'closed', days };
  if (days <= CLOSING_SOON_DAYS) return { kind: 'soon', days };
  return { kind: 'open', days };
}

/** True when the current round is over: marked as closed, or its deadline has passed. */
export function isClosed(opp, today) {
  return deadlineStatus(opp, today).kind === 'closed';
}

/**
 * Scholarships whose current round is over, most recently closed first
 * (dated ones by deadline, then those only marked closed, by title).
 */
export function closedScholarships(list, today) {
  return list
    .filter((opp) => opp.type === 'scholarship' && isClosed(opp, today))
    .sort((a, b) => (b.deadline ?? '').localeCompare(a.deadline ?? '') || a.title.localeCompare(b.title));
}

/** Upcoming deadlines, soonest first. */
export function upcomingDeadlines(list, today, limit = 4) {
  return list
    .map((opp) => ({ opp, days: daysUntil(opp.deadline, today) }))
    .filter(({ days }) => days !== null && days >= 0)
    .sort((a, b) => a.days - b.days)
    .slice(0, limit)
    .map(({ opp }) => opp);
}

/** Open dated deadlines first (soonest first), then rolling ones, then closed; ties by title. */
export function sortOpportunities(list, today) {
  const rank = (opp) => {
    const days = daysUntil(opp.deadline, today);
    if (days === null) return opp.roundClosed ? [2, 0] : [1, 0];
    if (days < 0) return [2, -days];
    return [0, days];
  };
  return [...list].sort((a, b) => {
    const [ra, da] = rank(a);
    const [rb, db] = rank(b);
    return ra - rb || da - db || a.title.localeCompare(b.title);
  });
}

/** Opportunities grouped under each sector heading, in the standard sector order. Empty sectors are left out. */
export function groupBySector(list) {
  return SECTORS.map((sector) => ({ sector, items: list.filter((o) => o.sector === sector.id) })).filter(
    (g) => g.items.length,
  );
}

export function formatDeadline(deadline) {
  if (!deadline) return null;
  return new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${deadline}T00:00:00Z`),
  );
}

export function levelLabels(opp) {
  return (opp.levels || []).map((id) => LEVEL_BY_ID[id]?.label).filter(Boolean);
}
