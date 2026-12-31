import { describe, expect, it } from 'vitest';
import { firstName, toSubscription, validateSubscriber } from './subscribe.js';

const valid = { name: 'Ada Obi', email: 'ada@example.com' };

describe('validateSubscriber', () => {
  it('accepts a normal name and email', () => {
    expect(validateSubscriber(valid)).toEqual({});
  });

  it('requires both fields', () => {
    const errors = validateSubscriber({ name: '   ', email: '' });
    expect(errors.name).toMatch(/enter your name/i);
    expect(errors.email).toMatch(/enter your email/i);
  });

  it.each(["Adé-Olúwa", "O'Neil", 'Chinedu Jr.', 'Ngozi  Okonjo-Iweala', 'Zoë'])('accepts the name %s', (name) => {
    expect(validateSubscriber({ ...valid, name }).name).toBeUndefined();
  });

  it.each([
    ['A', /at least 2/],
    ['x'.repeat(61), /under 60/],
    ['Ada123', /letters only/],
    ['<script>', /letters only/],
    ['-Ada', /letters only/],
    ['ada@example.com', /letters only/],
  ])('rejects the name %s', (name, message) => {
    expect(validateSubscriber({ ...valid, name }).name).toMatch(message);
  });

  it.each(['ADA@Example.COM', 'first.last+alerts@uni.edu.ng', '  ada@example.com  '])('accepts the email %s', (email) => {
    expect(validateSubscriber({ ...valid, email }).email).toBeUndefined();
  });

  it.each(['ada', 'ada@', 'ada@example', 'ada@example.c', 'ada @example.com', 'ada@@example.com', 'ada..obi@example.com'])(
    'rejects the email %s',
    (email) => {
      expect(validateSubscriber({ ...valid, email }).email).toMatch(/valid email/);
    },
  );

  it('rejects an overlong email', () => {
    expect(validateSubscriber({ ...valid, email: `${'a'.repeat(250)}@x.com` }).email).toMatch(/too long/);
  });
});

describe('toSubscription', () => {
  it('tidies the name, lowercases the email and labels the list', () => {
    expect(toSubscription({ name: '  Ada   Obi ', email: ' ADA@Example.com ' })).toEqual({
      name: 'Ada Obi',
      email: 'ada@example.com',
      list: 'New scholarship alerts',
      _subject: 'New ScholarBee alert subscriber: Ada Obi',
    });
  });
});

describe('firstName', () => {
  it('returns the first word of the name', () => {
    expect(firstName('  Ada   Obi ')).toBe('Ada');
  });
});
