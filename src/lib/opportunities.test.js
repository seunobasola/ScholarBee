import { describe, expect, it } from 'vitest';
import { OPPORTUNITIES } from '../data/opportunities.js';
import { LEVEL_BY_ID, SCOPE_BY_ID, SECTORS, SECTOR_BY_ID, TYPE_BY_ID } from '../data/taxonomy.js';
import {
  EMPTY_FILTERS,
  closedScholarships,
  daysUntil,
  deadlineStatus,
  groupBySector,
  matchesFilters,
  matchesQuery,
  sortOpportunities,
  upcomingDeadlines,
} from './opportunities.js';
import { toOpportunity, validateSubmission } from './submission.js';

const TODAY = '2026-12-18';
const byId = (id) => OPPORTUNITIES.find((o) => o.id === id);

describe('seed data', () => {
  it('has unique ids and only known tags', () => {
    const ids = OPPORTUNITIES.map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const o of OPPORTUNITIES) {
      expect(TYPE_BY_ID[o.type], o.id).toBeTruthy();
      expect(SCOPE_BY_ID[o.scope], o.id).toBeTruthy();
      expect(SECTOR_BY_ID[o.sector], o.id).toBeTruthy();
      for (const level of o.levels) expect(LEVEL_BY_ID[level], `${o.id} ${level}`).toBeTruthy();
    }
  });

  it('links every opportunity to an https page', () => {
    for (const o of OPPORTUNITIES) expect(new URL(o.url).protocol, o.id).toBe('https:');
  });

  it('covers every sector and scope', () => {
    for (const s of SECTORS) expect(OPPORTUNITIES.some((o) => o.sector === s.id), s.id).toBe(true);
    for (const scope of Object.keys(SCOPE_BY_ID)) expect(OPPORTUNITIES.some((o) => o.scope === scope)).toBe(true);
  });
});

describe('closed scholarships', () => {
  it('lists scholarships whose round has ended, each with a next-call note', () => {
    const closed = closedScholarships(OPPORTUNITIES, TODAY);
    expect(closed.map((o) => o.id).sort()).toEqual([
      'chevening-scholarships',
      'commonwealth-shared-scholarships',
      'fulbright-foreign-student-program',
      'mtn-science-technology-scholarship',
      'rhodes-west-africa',
    ]);
    expect(closed.every((o) => o.nextCall)).toBe(true);
  });

  it('adds scholarships once their deadline passes, but never internships', () => {
    const ids = closedScholarships(OPPORTUNITIES, '2027-01-01').map((o) => o.id);
    expect(ids[0]).toBe('nlng-undergraduate-scholarship'); // dated, most recently closed, first
    expect(ids).not.toContain('au-youth-volunteer-corps');
  });

  it('sorts marked-closed rounds after open and rolling ones in the directory', () => {
    const sorted = sortOpportunities(OPPORTUNITIES, TODAY).map((o) => o.id);
    expect(sorted.indexOf('chevening-scholarships')).toBeGreaterThan(sorted.indexOf('kpmg-nigeria-internships'));
  });
});

describe('search and filters', () => {
  it('matches keywords in any order, ignoring case', () => {
    expect(matchesQuery(byId('chevening-scholarships'), 'UNITED kingdom')).toBe(true);
    expect(matchesQuery(byId('chevening-scholarships'), 'kingdom chevening')).toBe(true);
    expect(matchesQuery(byId('chevening-scholarships'), 'germany')).toBe(false);
  });

  it('finds opportunities by organisation and country', () => {
    const hits = (q) => OPPORTUNITIES.filter((o) => matchesQuery(o, q)).map((o) => o.id);
    expect(hits('Germany')).toContain('daad-scholarships');
    expect(hits('mtn')).toContain('mtn-science-technology-scholarship');
  });

  it('combines filters', () => {
    const f = { ...EMPTY_FILTERS, type: 'internship', scope: 'international', sector: 'tech' };
    expect(OPPORTUNITIES.filter((o) => matchesFilters(o, f)).map((o) => o.id)).toEqual(['google-student-internships']);
  });

  it('filters by academic level and remote', () => {
    expect(matchesFilters(byId('chevening-scholarships'), { ...EMPTY_FILTERS, level: 'undergraduate' })).toBe(false);
    expect(matchesFilters(byId('tony-elumelu-entrepreneurship-programme'), { ...EMPTY_FILTERS, remote: true })).toBe(true);
    expect(matchesFilters(byId('kpmg-nigeria-internships'), { ...EMPTY_FILTERS, remote: true })).toBe(false);
  });
});

describe('deadlines', () => {
  it('counts days and classifies status', () => {
    expect(daysUntil('2026-12-31', TODAY)).toBe(13);
    expect(deadlineStatus({ deadline: '2026-12-31' }, TODAY)).toEqual({ kind: 'soon', days: 13 });
    expect(deadlineStatus({ deadline: '2027-03-01' }, TODAY).kind).toBe('open');
    expect(deadlineStatus({ deadline: '2026-12-01' }, TODAY).kind).toBe('closed');
    expect(deadlineStatus({ deadline: null }, TODAY).kind).toBe('none');
    expect(deadlineStatus({ deadline: null, roundClosed: true }, TODAY).kind).toBe('closed');
    expect(deadlineStatus({ deadline: null, roundClosed: true }, null).kind).toBe('closed');
    expect(deadlineStatus({ deadline: '2026-12-31' }, null).kind).toBe('none');
  });

  it('lists upcoming deadlines soonest first and skips closed ones', () => {
    const list = [{ id: 'a', deadline: '2027-02-01' }, { id: 'b', deadline: '2026-12-20' }, { id: 'c', deadline: '2026-11-01' }, { id: 'd', deadline: null }];
    expect(upcomingDeadlines(list, TODAY).map((o) => o.id)).toEqual(['b', 'a']);
  });

  it('sorts open deadlines first, then rolling, then closed', () => {
    const list = [
      { id: 'rolling', title: 'B', deadline: null },
      { id: 'closed', title: 'A', deadline: '2026-01-01' },
      { id: 'later', title: 'C', deadline: '2027-05-01' },
      { id: 'soon', title: 'D', deadline: '2026-12-25' },
    ];
    expect(sortOpportunities(list, TODAY).map((o) => o.id)).toEqual(['soon', 'later', 'rolling', 'closed']);
  });
});

describe('grouping', () => {
  it('groups by sector in the standard order and leaves out empty sectors', () => {
    const groups = groupBySector([byId('who-internship-programme'), byId('kpmg-nigeria-internships'), byId('pwc-nigeria-graduate-programme')]);
    expect(groups.map((g) => g.sector.id)).toEqual(['business', 'health']);
    expect(groups[0].items).toHaveLength(2);
  });
});

describe('submissions', () => {
  const valid = {
    title: 'Example Bank Graduate Internship',
    organization: 'Example Bank',
    url: 'https://example.com/careers',
    type: 'internship',
    scope: 'local',
    sector: 'business',
    deadline: '2027-01-31',
    description: 'For final-year students in finance and economics.',
  };

  it('accepts a complete submission', () => {
    expect(validateSubmission(valid)).toEqual({});
  });

  it('reports each missing or invalid field', () => {
    const errors = validateSubmission({ ...valid, title: '', url: 'javascript:alert(1)', type: 'job', sector: '', description: '' });
    expect(Object.keys(errors).sort()).toEqual(['description', 'sector', 'title', 'type', 'url']);
  });

  it('allows an empty deadline but rejects a bad one', () => {
    expect(validateSubmission({ ...valid, deadline: '' })).toEqual({});
    expect(validateSubmission({ ...valid, deadline: 'next week' }).deadline).toBeTruthy();
  });

  it('turns a submission into a directory entry', () => {
    const opp = toOpportunity(valid, 'submitted-1');
    expect(opp).toMatchObject({ id: 'submitted-1', submitted: true, deadline: '2027-01-31', organization: 'Example Bank' });
    expect(matchesQuery(opp, 'example bank')).toBe(true);
  });
});
