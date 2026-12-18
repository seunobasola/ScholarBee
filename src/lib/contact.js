import { LEVEL_BY_ID } from '../data/taxonomy.js';

export const TOPICS = [
  { id: 'choosing', label: 'Choosing opportunities that fit me' },
  { id: 'eligibility', label: 'Checking if I am eligible' },
  { id: 'documents', label: 'CV, personal statement or references' },
  { id: 'process', label: 'Deadlines and the application process' },
  { id: 'other', label: 'Something else' },
];

export const TOPIC_BY_ID = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

export const EMPTY_CONTACT = { name: '', email: '', level: '', topic: '', message: '' };

export const MESSAGE_MIN = 20;
export const MESSAGE_MAX = 1500;

// Deliberately simple: something@something.something, no spaces
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns { field: message } for every problem; an empty object means the form is valid. */
export function validateContact(values) {
  const errors = {};
  const v = (key) => String(values[key] ?? '').trim();

  if (!v('name')) errors.name = 'Enter your name, so we know what to call you.';

  if (!v('email')) errors.email = 'Enter your email address, so we can reply.';
  else if (!EMAIL_PATTERN.test(v('email'))) errors.email = 'Enter an email address like name@example.com.';

  if (v('level') && !LEVEL_BY_ID[v('level')]) errors.level = 'Choose your level from the list.';

  if (!TOPIC_BY_ID[v('topic')]) errors.topic = 'Choose what you need help with.';

  if (!v('message')) errors.message = 'Tell us what you would like help with.';
  else if (v('message').length < MESSAGE_MIN)
    errors.message = `Add a little more detail (at least ${MESSAGE_MIN} characters), so we can give useful advice.`;
  else if (v('message').length > MESSAGE_MAX) errors.message = `Keep your message under ${MESSAGE_MAX} characters.`;

  return errors;
}

/** The fields sent to Formspree. `email` becomes the reply-to address; `_subject` the email subject. */
export function toSubmission(values) {
  const text = (key) => String(values[key] ?? '').trim();
  const topic = TOPIC_BY_ID[text('topic')]?.label ?? 'General question';
  return {
    name: text('name'),
    email: text('email'),
    level: LEVEL_BY_ID[text('level')]?.label ?? 'Not given',
    topic,
    message: text('message'),
    _subject: `ScholarBee guidance request: ${topic}`,
  };
}
