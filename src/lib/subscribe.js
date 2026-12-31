/** Rules and helpers for the "new scholarship alerts" subscription form. */

export const EMPTY_SUBSCRIBER = { name: '', email: '' };

export const NAME_MIN = 2;
export const NAME_MAX = 60;
export const EMAIL_MAX = 254;

// Letters from any language, plus spaces, hyphens, apostrophes and full stops (Adé-Olúwa, O'Neil, Chinedu Jr.)
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}' .-]*$/u;

// Deliberately simple: something@something.something, no spaces, a 2+ letter ending
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/;

/** Collapses runs of spaces and trims, so "  Ada   Obi " becomes "Ada Obi". */
const tidy = (value) => String(value ?? '').trim().replace(/\s+/g, ' ');

/** Returns { field: message } for every problem; an empty object means the details are valid. */
export function validateSubscriber(values) {
  const errors = {};
  const name = tidy(values.name);
  const email = tidy(values.email);

  if (!name) errors.name = 'Enter your name.';
  else if (name.length < NAME_MIN) errors.name = `Your name must be at least ${NAME_MIN} letters long.`;
  else if (name.length > NAME_MAX) errors.name = `Keep your name under ${NAME_MAX} characters.`;
  else if (!NAME_PATTERN.test(name))
    errors.name = 'Use letters only. Spaces, hyphens (-) and apostrophes (\u2019) are fine.';

  if (!email) errors.email = 'Enter your email address.';
  else if (email.length > EMAIL_MAX) errors.email = 'That email address is too long.';
  else if (!EMAIL_PATTERN.test(email) || email.includes('..'))
    errors.email = 'Enter a valid email address, like name@example.com.';

  return errors;
}

/** The tidied details sent to Formspree; `_subject` becomes the notification email's subject. */
export function toSubscription(values) {
  const name = tidy(values.name);
  return {
    name,
    email: tidy(values.email).toLowerCase(),
    list: 'New scholarship alerts',
    _subject: `New ScholarBee alert subscriber: ${name}`,
  };
}

/** The first name, for a friendly confirmation ("You're subscribed, Ada!"). */
export const firstName = (name) => tidy(name).split(' ')[0] ?? '';
