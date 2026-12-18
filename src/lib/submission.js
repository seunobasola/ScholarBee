import { SCOPE_BY_ID, SECTOR_BY_ID, TYPE_BY_ID } from '../data/taxonomy.js';

export const EMPTY_SUBMISSION = {
  title: '',
  organization: '',
  url: '',
  type: '',
  scope: '',
  sector: '',
  deadline: '',
  description: '',
};

export const DESCRIPTION_MAX = 500;

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Returns { field: message } for every problem; an empty object means the form is valid. */
export function validateSubmission(values) {
  const errors = {};
  const v = (key) => String(values[key] ?? '').trim();

  if (!v('title')) errors.title = 'Enter the opportunity’s title.';
  else if (v('title').length < 5) errors.title = 'The title should be at least 5 characters.';

  if (!v('url')) errors.url = 'Enter the link to the official application page.';
  else if (!isHttpUrl(v('url'))) errors.url = 'Enter a full web address that starts with https://';

  if (!TYPE_BY_ID[v('type')]) errors.type = 'Choose scholarship or internship.';
  if (!SCOPE_BY_ID[v('scope')]) errors.scope = 'Choose where the opportunity is open to.';
  if (!SECTOR_BY_ID[v('sector')]) errors.sector = 'Choose a sector.';

  if (v('deadline') && Number.isNaN(Date.parse(`${v('deadline')}T00:00:00Z`)))
    errors.deadline = 'Enter a valid date, or leave it empty if there is no fixed deadline.';

  if (!v('description')) errors.description = 'Add a short description of who can apply and what it offers.';
  else if (v('description').length > DESCRIPTION_MAX)
    errors.description = `Keep the description under ${DESCRIPTION_MAX} characters.`;

  return errors;
}

/** Turns valid form values into an opportunity shaped like the seed data. */
export function toOpportunity(values, id) {
  const text = (key) => String(values[key] ?? '').trim();
  const description = text('description');
  return {
    id,
    title: text('title'),
    organization: text('organization') || 'Community submission',
    type: text('type'),
    scope: text('scope'),
    sector: text('sector'),
    levels: [],
    location: '',
    remote: false,
    eligibility: description,
    description,
    benefits: '',
    deadline: text('deadline') || null,
    deadlineIsEstimate: false,
    deadlineNote: text('deadline') ? '' : 'No fixed deadline given.',
    url: text('url'),
    submitted: true,
  };
}
