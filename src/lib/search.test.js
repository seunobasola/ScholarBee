import { describe, expect, it } from 'vitest';
import { OPPORTUNITIES } from '../data/opportunities.js';
import { queryTerms, searchOpportunities, stem } from './search.js';

const ids = (query) => searchOpportunities(OPPORTUNITIES, query).map((o) => o.id);
const first = (query) => ids(query)[0];

describe('keyword search', () => {
  it('returns everything for an empty or filler-only query', () => {
    expect(ids('')).toHaveLength(OPPORTUNITIES.length);
    expect(ids('   ')).toHaveLength(OPPORTUNITIES.length);
    expect(ids('I want the')).toHaveLength(OPPORTUNITIES.length);
  });

  it('ignores filler words and punctuation', () => {
    expect(queryTerms('Scholarships, in Germany!')).toEqual(['scholarships', 'germany']);
  });

  it('matches any keyword, ranking results with more matching words first', () => {
    const results = ids('scholarship germany');
    expect(results[0]).toBe('daad-scholarships');
    expect(results.length).toBeGreaterThan(5); // other scholarships still show, lower down
  });

  it('treats plurals like the base word', () => {
    expect(stem('scholarships')).toBe('scholarship');
    expect(stem('studies')).toBe('study');
    expect(ids('internships')).toContain('kpmg-nigeria-internships');
  });

  it('finds partial words and small typos', () => {
    expect(ids('enginee')).toContain('nnpc-chevron-jv-scholarship');
    expect(first('chevning')).toBe('chevening-scholarships');
    expect(first('germny')).toBe('daad-scholarships');
    expect(first('fullbright')).toBe('fulbright-foreign-student-program');
  });

  it('understands common abbreviations and alternatives', () => {
    expect(ids('UK').slice(0, 2)).toEqual(expect.arrayContaining(['chevening-scholarships']));
    expect(ids('USA')).toContain('fulbright-foreign-student-program');
    expect(ids('masters')).toContain('chevening-scholarships');
    expect(ids('medicine')).toContain('who-internship-programme');
    expect(ids('law')).toContain('icc-internships-visiting-professionals');
    expect(ids('oil and gas')).toEqual(expect.arrayContaining(['nnpc-chevron-jv-scholarship', 'nlng-undergraduate-scholarship']));
    // Remote listings first; UNICEF follows because some of its placements can be done remotely
    expect(ids('remote').slice(0, 2).sort()).toEqual(['tony-elumelu-entrepreneurship-programme', 'unv-online-volunteering']);
    expect(ids('remote')).not.toContain('nlng-undergraduate-scholarship');
  });

  it('finds the UN opportunities', () => {
    expect(ids('UN volunteer').slice(0, 2).sort()).toEqual(['un-volunteers', 'unv-online-volunteering']);
    expect(ids('united nations internship')[0]).toBe('un-secretariat-internships');
    expect(ids('hungary')[0]).toBe('stipendium-hungaricum');
    expect(ids('turkey')).toContain('turkiye-scholarships');
  });

  it('ranks title and organisation matches above passing mentions', () => {
    expect(first('mtn')).toBe('mtn-science-technology-scholarship');
    expect(first('google')).toBe('google-student-internships');
  });

  it('returns nothing for words that match no opportunity', () => {
    expect(ids('zzzqx')).toEqual([]);
  });
});
