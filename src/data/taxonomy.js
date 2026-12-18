/**
 * The fixed vocabularies every opportunity is tagged with.
 * Ids are stored on the opportunity; labels are what people see.
 */

export const TYPES = [
  { id: 'scholarship', label: 'Scholarship' },
  { id: 'internship', label: 'Internship' },
];

export const SCOPES = [
  { id: 'local', label: 'Local', description: 'Nigeria' },
  { id: 'regional', label: 'Regional', description: 'Africa / ECOWAS' },
  { id: 'international', label: 'International', description: 'Global' },
];

export const SECTORS = [
  { id: 'stem', label: 'STEM & Engineering' },
  { id: 'tech', label: 'Technology & Software' },
  { id: 'business', label: 'Finance, Economics & Business' },
  { id: 'health', label: 'Healthcare & Medicine' },
  { id: 'humanities', label: 'Arts, Humanities & Law' },
  { id: 'agriculture', label: 'Agriculture & Environmental Science' },
  { id: 'general', label: 'General / All Disciplines' },
];

export const LEVELS = [
  { id: 'undergraduate', label: 'Undergraduate' },
  { id: 'final-year', label: 'Final Year / NYSC' },
  { id: 'graduate', label: 'Recent Graduate' },
  { id: 'postgraduate', label: 'Postgraduate' },
];

/** Shortcuts shown as pills under the search bar. Each one sets a single filter. */
export const QUICK_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'scholarship', label: 'Scholarships', filter: { type: 'scholarship' } },
  { id: 'internship', label: 'Internships', filter: { type: 'internship' } },
  { id: 'stem', label: 'STEM', filter: { sector: 'stem' } },
  { id: 'tech', label: 'Tech', filter: { sector: 'tech' } },
  { id: 'local', label: 'In Nigeria', filter: { scope: 'local' } },
  { id: 'remote', label: 'Remote', filter: { remote: true } },
];

const byId = (list) => Object.fromEntries(list.map((item) => [item.id, item]));
export const TYPE_BY_ID = byId(TYPES);
export const SCOPE_BY_ID = byId(SCOPES);
export const SECTOR_BY_ID = byId(SECTORS);
export const LEVEL_BY_ID = byId(LEVELS);
