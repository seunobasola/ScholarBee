import { LEVEL_BY_ID, SCOPE_BY_ID, SECTOR_BY_ID, TYPE_BY_ID } from '../data/taxonomy.js';

/*
 * Forgiving keyword search.
 *
 * - An opportunity matches if ANY meaningful word of the query is found; ones matching more of the
 *   words, or matching in the title or organisation, rank higher.
 * - Filler words ("in", "for", "the", "I want"…) are ignored.
 * - Plurals and simple word endings are treated alike: "scholarships" finds "scholarship".
 * - Common abbreviations and alternatives are understood: UK, USA, MSc, NYSC, tech, medicine…
 * - Partial words ("eng" → engineering) and small typos ("scholarshp", "germny") still match.
 */

const STOP_WORDS = new Set(
  `a an and any are as at be by can do for from get give have help how i im in into is it its looking me
  my need of on or please show some that the their them there these this to want what where which who
  with you your opportunity opportunities programme programmes program programs available`
    .split(/\s+/)
    .filter(Boolean),
);

/**
 * Alternatives for words students often use. Keys and values are normalised words; a value can be a
 * phrase, which must then appear as written.
 */
const SYNONYMS = {
  uk: ['united kingdom', 'britain', 'british', 'england', 'chevening', 'commonwealth'],
  britain: ['united kingdom', 'uk'],
  england: ['united kingdom', 'uk'],
  usa: ['united states', 'america', 'american', 'fulbright'],
  us: ['united states', 'america', 'fulbright'],
  america: ['united states', 'usa'],
  turkey: ['turkiye', 'burslari'],
  turkish: ['turkiye'],
  hungarian: ['hungary'],
  swedish: ['sweden'],
  sweden: ['swedish'],
  german: ['germany', 'daad'],
  europe: ['european', 'erasmus'],
  eu: ['european', 'erasmus'],
  oxford: ['rhodes'],
  cambridge: ['gates'],
  un: ['united nations', 'unv', 'unicef'],
  volunteering: ['volunteer', 'volunteers'],
  abroad: ['international', 'global', 'overseas'],
  overseas: ['international', 'abroad'],
  foreign: ['international', 'abroad'],
  nigerian: ['nigeria', 'local'],
  naija: ['nigeria', 'local'],
  african: ['africa', 'regional'],
  ecowas: ['africa', 'regional'],
  tech: ['technology', 'software', 'digital'],
  ict: ['technology', 'software', 'digital'],
  coding: ['software', 'technology', 'engineering'],
  programming: ['software', 'technology'],
  developer: ['software', 'engineering', 'technology'],
  computer: ['technology', 'software', 'computing'],
  stem: ['science', 'engineering', 'technology', 'mathematics'],
  science: ['stem'],
  maths: ['mathematics', 'stem'],
  math: ['mathematics', 'stem'],
  engineer: ['engineering', 'stem'],
  medicine: ['health', 'healthcare', 'medical'],
  medical: ['health', 'healthcare', 'medicine'],
  nursing: ['health', 'healthcare'],
  pharmacy: ['health', 'healthcare'],
  doctor: ['health', 'medicine'],
  law: ['legal', 'justice', 'humanities'],
  legal: ['law', 'justice'],
  lawyer: ['law', 'legal'],
  arts: ['humanities'],
  finance: ['business', 'economics', 'accounting', 'banking'],
  banking: ['finance', 'business'],
  accounting: ['finance', 'audit', 'business'],
  accountant: ['accounting', 'finance'],
  economics: ['finance', 'business'],
  business: ['finance', 'entrepreneurship'],
  entrepreneur: ['entrepreneurship', 'business', 'startup'],
  startup: ['entrepreneurship', 'business'],
  agric: ['agriculture', 'agricultural', 'farming'],
  farming: ['agriculture'],
  environment: ['environmental', 'climate', 'agriculture'],
  masters: ['postgraduate', 'master'],
  master: ['postgraduate'],
  msc: ['postgraduate', 'master'],
  mba: ['postgraduate', 'business'],
  phd: ['postgraduate', 'doctoral'],
  postgrad: ['postgraduate'],
  pg: ['postgraduate'],
  undergrad: ['undergraduate'],
  bsc: ['undergraduate'],
  student: ['undergraduate', 'students'],
  nysc: ['final year', 'corps member'],
  corper: ['nysc', 'final year'],
  graduate: ['graduates', 'recent graduate'],
  grad: ['graduate'],
  // Not "online" for remote: many listings say "apply online", which is not remote work
  remote: ['virtual', 'work from home'],
  online: ['remote', 'virtual'],
  virtual: ['remote'],
  oil: ['petroleum', 'energy', 'nnpc', 'chevron', 'lng'],
  gas: ['petroleum', 'energy', 'lng', 'nlng', 'nnpc'],
  petroleum: ['oil', 'energy', 'nnpc', 'chevron'],
  energy: ['oil', 'gas', 'petroleum', 'lng'],
  telecom: ['telecommunications', 'mtn'],
  fintech: ['payments', 'flutterwave', 'technology', 'finance'],
  job: ['internship', 'graduate', 'careers'],
  jobs: ['internship', 'graduate', 'careers'],
  placement: ['internship'],
  siwes: ['internship', 'industrial'],
  grant: ['funding', 'funded', 'scholarship'],
  funding: ['funded', 'scholarship', 'grant'],
  bursary: ['scholarship'],
  free: ['funded', 'fully'],
  money: ['funding', 'stipend', 'allowance'],
  volunteer: ['volunteering', 'volunteers'],
};

/** Weights for where a word is found: the title counts most. */
const FIELD_WEIGHTS = { title: 5, organization: 4, tags: 3, body: 1 };

export const normaliseText = (text) =>
  String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, '');

const splitWords = (text) => normaliseText(text).split(/[^a-z0-9₦]+/).filter(Boolean);

/** Reduces simple English endings so "scholarships", "engineers" and "studies" meet their base word. */
export function stem(word) {
  if (word.length <= 3) return word;
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith('sses')) return word.slice(0, -2);
  if (/(ches|shes|xes)$/.test(word)) return word.slice(0, -2);
  if (word.endsWith('s') && !/(ss|us|is)$/.test(word)) return word.slice(0, -1);
  return word;
}

/** Meaningful words of a query (filler words removed), without duplicates. */
export function queryTerms(query) {
  const words = splitWords(query).filter((w) => !STOP_WORDS.has(w));
  return [...new Set(words)];
}

/** Edit distance, giving up (returning max + 1) once it is clearly larger than `max`. */
function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
      rowMin = Math.min(rowMin, current[j]);
    }
    if (rowMin > max) return max + 1;
    previous = current;
  }
  return previous[b.length];
}

// The searchable index of each opportunity is built once and reused
const indexCache = new WeakMap();

function indexFor(opp) {
  let index = indexCache.get(opp);
  if (index) return index;

  const fields = {
    title: [opp.title],
    organization: [opp.organization],
    tags: [
      TYPE_BY_ID[opp.type]?.label,
      SCOPE_BY_ID[opp.scope]?.label,
      SCOPE_BY_ID[opp.scope]?.description,
      opp.scope,
      SECTOR_BY_ID[opp.sector]?.label,
      ...(opp.levels || []).map((id) => LEVEL_BY_ID[id]?.label),
      opp.location,
      opp.remote ? 'remote online virtual' : '',
    ],
    body: [opp.eligibility, opp.description, opp.benefits, opp.deadlineNote],
  };

  index = Object.entries(fields).map(([name, parts]) => {
    const text = normaliseText(parts.filter(Boolean).join(' '));
    return { weight: FIELD_WEIGHTS[name], text: ` ${text.replace(/\s+/g, ' ')} `, stems: new Set(splitWords(text).map(stem)) };
  });
  indexCache.set(opp, index);
  return index;
}

/** How well one word matches a field: 1 exact, 0.8 start of a word, 0.6 close spelling, 0 none. */
function wordQuality(word, field) {
  const target = stem(word);
  if (field.stems.has(target)) return 1;

  let best = 0;
  const maxTypos = target.length >= 8 ? 2 : target.length >= 5 ? 1 : 0;
  for (const candidate of field.stems) {
    if (target.length >= 3 && candidate.startsWith(target)) best = Math.max(best, 0.8);
    else if (maxTypos && editDistance(target, candidate, maxTypos) <= maxTypos) best = Math.max(best, 0.6);
    if (best === 0.8) break;
  }
  return best;
}

/** How well an alternative (a word or a phrase) matches a field. */
function alternativeQuality(alternative, field) {
  if (alternative.includes(' ')) return field.text.includes(` ${alternative} `) ? 1 : 0;
  return wordQuality(alternative, field);
}

/** Best score for one query word across all fields, trying its alternatives at a slight discount. */
function termScore(term, index) {
  const alternatives = SYNONYMS[term] ?? [];
  let best = 0;
  for (const field of index) {
    best = Math.max(best, field.weight * wordQuality(term, field));
    for (const alt of alternatives) best = Math.max(best, field.weight * 0.85 * alternativeQuality(alt, field));
  }
  return best;
}

/**
 * Scores an opportunity against a query.
 * `matched` is how many of the query's words were found; `score` adds up their weights.
 * With no meaningful words in the query, everything matches equally.
 */
export function scoreOpportunity(opp, query) {
  const terms = queryTerms(query);
  if (!terms.length) return { matched: 0, terms: 0, score: 0, isMatch: true };
  const index = indexFor(opp);
  let matched = 0;
  let score = 0;
  for (const term of terms) {
    const s = termScore(term, index);
    if (s > 0) {
      matched++;
      score += s;
    }
  }
  return { matched, terms: terms.length, score, isMatch: matched > 0 };
}

/**
 * Opportunities matching any word of the query, best matches first: those matching the most words,
 * then the highest score. Ties keep the order of `list`. An empty query returns `list` unchanged.
 */
export function searchOpportunities(list, query) {
  if (!queryTerms(query).length) return list;
  return list
    .map((opp, position) => ({ opp, position, ...scoreOpportunity(opp, query) }))
    .filter((r) => r.isMatch)
    .sort((a, b) => b.matched - a.matched || b.score - a.score || a.position - b.position)
    .map((r) => r.opp);
}

/** True when the query has words to search for (not just filler words). */
export const hasSearchTerms = (query) => queryTerms(query).length > 0;
