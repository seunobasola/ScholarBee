/**
 * The fixed vocabularies every opportunity is tagged with.
 * Ids are stored on the opportunity; labels are what people see.
 */

export const TYPES = [
  { id: 'scholarship', label: 'Scholarship' },
  { id: 'internship', label: 'Internship' },
];

export const SCOPES = [
  { id: 'local', label: 'National', description: 'Nigeria' },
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

/** The filter pills above the directory. Each one sets a single filter. */
export const QUICK_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'undergraduate', label: 'Undergraduate', filter: { level: 'undergraduate' } },
  { id: 'postgraduate', label: 'Postgraduate', filter: { level: 'postgraduate' } },
  { id: 'local', label: 'National', filter: { scope: 'local' } },
  { id: 'regional', label: 'Regional', filter: { scope: 'regional' } },
  { id: 'international', label: 'International', filter: { scope: 'international' } },
  { id: 'internship', label: 'Internships', filter: { type: 'internship' } },
];

const byId = (list) => Object.fromEntries(list.map((item) => [item.id, item]));
export const TYPE_BY_ID = byId(TYPES);
export const SCOPE_BY_ID = byId(SCOPES);
export const SECTOR_BY_ID = byId(SECTORS);
export const LEVEL_BY_ID = byId(LEVELS);
