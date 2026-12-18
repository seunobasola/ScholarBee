import { describe, expect, it } from 'vitest';
import { toSubmission, validateContact } from './contact.js';

const valid = {
  name: 'Ada',
  email: 'ada@example.com',
  level: 'final-year',
  topic: 'eligibility',
  message: 'Can I apply for Chevening during my NYSC year?',
};

describe('contact form', () => {
  it('accepts a complete message', () => {
    expect(validateContact(valid)).toEqual({});
  });

  it('lets academic level be left empty', () => {
    expect(validateContact({ ...valid, level: '' })).toEqual({});
  });

  it('reports each missing field', () => {
    expect(Object.keys(validateContact({})).sort()).toEqual(['email', 'message', 'name', 'topic']);
  });

  it('checks the email address and message length', () => {
    expect(validateContact({ ...valid, email: 'ada@example' }).email).toBeTruthy();
    expect(validateContact({ ...valid, email: 'ada example@x.com' }).email).toBeTruthy();
    expect(validateContact({ ...valid, message: 'Help please' }).message).toMatch(/more detail/);
    expect(validateContact({ ...valid, message: 'x'.repeat(1501) }).message).toMatch(/under/);
  });

  it('builds the Formspree fields with readable labels and a subject', () => {
    expect(toSubmission({ ...valid, name: '  Ada  ' })).toEqual({
      name: 'Ada',
      email: 'ada@example.com',
      level: 'Final Year / NYSC',
      topic: 'Checking if I am eligible',
      message: valid.message,
      _subject: 'ScholarBee guidance request: Checking if I am eligible',
    });
  });
});
