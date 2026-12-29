import { describe, expect, it } from 'vitest';
import {
  approvedOpportunities,
  checkLink,
  findDuplicate,
  normalizeUrl,
  toDiscovered,
  uniqueId,
  validateCandidate,
} from './discovery.js';

const candidate = {
  title: 'Example Foundation STEM Scholarship',
  organization: 'Example Foundation',
  type: 'scholarship',
  scope: 'local',
  sector: 'stem',
  levels: ['undergraduate'],
  location: 'Nigeria',
  remote: false,
  eligibility: 'Full-time 200-level students in Nigerian public universities.',
  description: 'An annual award for Nigerian undergraduates studying science and engineering.',
  benefits: 'Tuition support.',
  deadline: '2027-03-01',
  deadlineIsEstimate: false,
  deadlineNote: '',
  url: 'https://example.org/scholarship',
  source: 'https://example.org/scholarship',
};

const response = (status) => ({ ok: status >= 200 && status < 300, status });

describe('validateCandidate', () => {
  it('accepts a complete, upcoming opportunity', () => {
    expect(validateCandidate(candidate, '2026-12-29')).toEqual([]);
  });

  it('accepts a rolling opportunity with no deadline', () => {
    expect(validateCandidate({ ...candidate, deadline: null }, '2026-12-29')).toEqual([]);
  });

  it('turns down past deadlines, bad links and unknown tags', () => {
    const problems = validateCandidate(
      { ...candidate, deadline: '2026-01-01', url: 'http://example.org', sector: 'cooking', levels: [] },
      '2026-12-29',
    );
    expect(problems).toHaveLength(4);
    expect(problems.join(' ')).toMatch(/passed/);
    expect(problems.join(' ')).toMatch(/https/);
  });
});

describe('findDuplicate', () => {
  const existing = [{ id: 'a', title: 'MTN Foundation Science & Technology Scholarship', url: 'https://www.mtn.ng/scholarship/' }];

  it('matches the same page despite www, case and a trailing slash', () => {
    expect(normalizeUrl('https://WWW.mtn.ng/Scholarship')).toBe(normalizeUrl('https://mtn.ng/scholarship/'));
    expect(findDuplicate({ title: 'Something else', url: 'https://mtn.ng/scholarship' }, existing)?.id).toBe('a');
  });

  it('matches the same title with different punctuation', () => {
    expect(findDuplicate({ title: 'mtn foundation science and technology scholarship', url: 'https://x.org' }, existing)).toBeUndefined();
    expect(findDuplicate({ title: 'MTN Foundation Science & Technology Scholarship!', url: 'https://x.org' }, existing)?.id).toBe('a');
  });
});

describe('saving and publishing finds', () => {
  it('gives each find a new id and saves it as pending', () => {
    const id = uniqueId(candidate.title, [{ id: 'example-foundation-stem-scholarship' }]);
    expect(id).toBe('example-foundation-stem-scholarship-2');
    const entry = toDiscovered(candidate, { id, foundOn: '2026-12-29', linkCheck: 'opened (HTTP 200)' });
    expect(entry.status).toBe('pending');
    expect(entry.scope).toBe('local');
  });

  it('shows only approved finds, without the review fields', () => {
    const base = toDiscovered(candidate, { id: 'x', foundOn: '2026-12-29', linkCheck: 'ok' });
    const shown = approvedOpportunities([
      { ...base, id: 'p' },
      { ...base, id: 'a', status: 'approved' },
      { ...base, id: 'r', status: 'rejected' },
    ]);
    expect(shown.map((o) => o.id)).toEqual(['a']);
    expect(shown[0]).not.toHaveProperty('status');
    expect(shown[0]).not.toHaveProperty('linkCheck');
  });
});

describe('checkLink', () => {
  it('passes pages that open, and flags sites that block bots', async () => {
    expect((await checkLink('https://x.org', { fetchImpl: async () => response(200) })).ok).toBe(true);
    const blocked = await checkLink('https://x.org', { fetchImpl: async () => response(403) });
    expect(blocked.ok).toBe(true);
    expect(blocked.note).toMatch(/by hand/);
  });

  it('turns down missing pages and unreachable sites', async () => {
    expect((await checkLink('https://x.org', { fetchImpl: async () => response(404) })).ok).toBe(false);
    const down = await checkLink('https://x.org', {
      fetchImpl: async () => {
        throw new TypeError('fetch failed');
      },
    });
    expect(down.ok).toBe(false);
  });
});
