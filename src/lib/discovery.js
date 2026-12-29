/**
 * Rules for opportunities found by the discovery agent (scripts/discover.mjs).
 *
 * Finds are saved to src/data/discovered.json with a status:
 * - 'pending'  waiting for a person to check the official link
 * - 'approved' shown on the site
 * - 'rejected' hidden, but kept so the agent never suggests it again
 */
import { LEVEL_BY_ID, SCOPE_BY_ID, SECTOR_BY_ID, TYPE_BY_ID } from '../data/taxonomy.js';

export const STATUSES = ['pending', 'approved', 'rejected'];

/** Only approved finds appear on the site, without the review-only fields. */
export function approvedOpportunities(discovered = []) {
  return discovered
    .filter((d) => d.status === 'approved')
    .map(({ status, foundOn, linkCheck, source, ...opp }) => opp);
}

/** Host and path, lower-cased, without www., query, hash or trailing slash. */
export function normalizeUrl(value) {
  try {
    const url = new URL(String(value).trim());
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    const path = url.pathname.replace(/\/+$/, '').toLowerCase();
    return `${host}${path}`;
  } catch {
    return '';
  }
}

/** Lower-case letters and digits only, so "MTN Foundation Scholarship" matches "MTN foundation scholarship!". */
export function normalizeTitle(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

/** The listing that already covers this candidate (same official page or same title), if any. */
export function findDuplicate(candidate, existing) {
  const url = normalizeUrl(candidate.url);
  const title = normalizeTitle(candidate.title);
  return existing.find((o) => (url && normalizeUrl(o.url) === url) || (title && normalizeTitle(o.title) === title));
}

export function slugify(title) {
  return (
    String(title ?? '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60)
      .replace(/-+$/, '') || 'opportunity'
  );
}

/** A slug from the title that no existing listing uses yet. */
export function uniqueId(title, existing) {
  const taken = new Set(existing.map((o) => o.id));
  const base = slugify(title);
  let id = base;
  for (let n = 2; taken.has(id); n += 1) id = `${base}-${n}`;
  return id;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const text = (v) => String(v ?? '').trim();

/**
 * Checks a candidate from the agent against the site's data rules.
 * Returns a list of problems in plain words; an empty list means it can be saved.
 */
export function validateCandidate(c, today) {
  const problems = [];
  if (text(c.title).length < 5) problems.push('title is missing or too short');
  if (!text(c.organization)) problems.push('organization is missing');
  if (!TYPE_BY_ID[c.type]) problems.push(`type must be one of: ${Object.keys(TYPE_BY_ID).join(', ')}`);
  if (!SCOPE_BY_ID[c.scope]) problems.push(`scope must be one of: ${Object.keys(SCOPE_BY_ID).join(', ')}`);
  if (!SECTOR_BY_ID[c.sector]) problems.push(`sector must be one of: ${Object.keys(SECTOR_BY_ID).join(', ')}`);
  if (!Array.isArray(c.levels) || c.levels.length === 0 || c.levels.some((l) => !LEVEL_BY_ID[l]))
    problems.push(`levels must list one or more of: ${Object.keys(LEVEL_BY_ID).join(', ')}`);
  if (text(c.eligibility).length < 20) problems.push('eligibility should say who can apply');
  if (text(c.description).length < 20) problems.push('description is missing or too short');
  if (text(c.description).length > 500) problems.push('description must be under 500 characters');

  let url;
  try {
    url = new URL(text(c.url));
  } catch {
    /* handled below */
  }
  if (!url || url.protocol !== 'https:') problems.push('url must be a full https:// link to the official page');

  if (c.deadline !== null && c.deadline !== undefined && c.deadline !== '') {
    if (!ISO_DATE.test(c.deadline) || Number.isNaN(Date.parse(`${c.deadline}T00:00:00Z`)))
      problems.push('deadline must be YYYY-MM-DD, or null when rolling or not announced');
    else if (today && c.deadline < today) problems.push('the deadline has already passed');
  }
  return problems;
}

/** Shapes a validated candidate like the curated listings in opportunities.js. */
export function toDiscovered(c, { id, foundOn, linkCheck }) {
  const deadline = text(c.deadline) || null;
  return {
    id,
    title: text(c.title),
    organization: text(c.organization),
    type: c.type,
    scope: c.scope,
    sector: c.sector,
    levels: [...new Set(c.levels)],
    location: text(c.location),
    remote: Boolean(c.remote),
    eligibility: text(c.eligibility),
    description: text(c.description),
    benefits: text(c.benefits),
    deadline,
    deadlineIsEstimate: deadline ? Boolean(c.deadlineIsEstimate) : false,
    deadlineNote: text(c.deadlineNote),
    url: text(c.url),
    status: 'pending',
    foundOn,
    linkCheck,
    source: text(c.source),
  };
}

/**
 * Opens the official link to make sure it exists. Sites that refuse automated visits
 * (401, 403, 429) still pass, marked for the reviewer to open by hand.
 * Returns { ok, note }.
 */
export async function checkLink(url, { fetchImpl = fetch, timeoutMs = 15000 } = {}) {
  try {
    const res = await fetchImpl(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; ScholarBee link check)' },
    });
    if (res.ok) return { ok: true, note: `opened (HTTP ${res.status})` };
    if ([401, 403, 429].includes(res.status))
      return { ok: true, note: `site blocked the automated check (HTTP ${res.status}): open it by hand` };
    return { ok: false, note: `page not found or broken (HTTP ${res.status})` };
  } catch (error) {
    return { ok: false, note: `could not open the page (${error?.name === 'TimeoutError' ? 'timed out' : 'no response'})` };
  }
}
