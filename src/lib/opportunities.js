import { LEVEL_BY_ID, SCOPE_BY_ID, SECTORS, SECTOR_BY_ID, TYPE_BY_ID } from '../data/taxonomy.js';

/** Days within which an upcoming deadline counts as "closing soon". */
export const CLOSING_SOON_DAYS = 30;

export const EMPTY_FILTERS = { type: '', scope: '', sector: '', level: '', remote: false };

const normalise = (text) =>
  String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/** Text a keyword search looks through: title, organisation, location and tags. */
function searchText(opp) {
  return normalise(
    [
      opp.title,
      opp.organization,
      opp.location,
      opp.description,
      opp.eligibility,
      TYPE_BY_ID[opp.type]?.label,
      SCOPE_BY_ID[opp.scope]?.label,
      SCOPE_BY_ID[opp.scope]?.description,
      SECTOR_BY_ID[opp.sector]?.label,
    ].join(' '),
  );
}

/** True when every word of the query appears somewhere in the opportunity. */
export function matchesQuery(opp, query) {
  const words = normalise(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const haystack = searchText(opp);
  return words.every((w) => haystack.includes(w));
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
  if (days === null) return { kind: 'none', days: null };
  if (days < 0) return { kind: 'closed', days };
  if (days <= CLOSING_SOON_DAYS) return { kind: 'soon', days };
  return { kind: 'open', days };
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
    if (days === null) return [1, 0];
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
