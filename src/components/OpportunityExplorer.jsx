'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { QUICK_FILTERS } from '../data/taxonomy.js';
import { useSavedIds } from '../hooks/useSavedIds.js';
import { useToday } from '../hooks/useToday.js';
import {
  EMPTY_FILTERS,
  deadlineStatus,
  matchesFilters,
  searchOpportunities,
  sortOpportunities,
  upcomingDeadlines,
} from '../lib/opportunities.js';
import { toOpportunity } from '../lib/submission.js';
import ClosingSoon from './ClosingSoon.jsx';
import Icon from './Icon.jsx';
import Illustration from './Illustration.jsx';
import OpportunityDetail from './OpportunityDetail.jsx';
import Results from './Results.jsx';
import SearchHero from './SearchHero.jsx';
import { SUBMIT_EVENT } from './SiteHeader.jsx';
import SubmitOpportunity from './SubmitOpportunity.jsx';

const sameFilters = (a, b) => Object.keys(EMPTY_FILTERS).every((k) => a[k] === b[k]);

/** Which filter pill matches the current filters, if any. */
function activeQuickId(filters) {
  const pill = QUICK_FILTERS.find((p) => sameFilters(filters, { ...EMPTY_FILTERS, ...p.filter }));
  return pill?.id ?? null;
}

/**
 * The whole browsing experience: hero search and closing-soon card, the filter pills,
 * the grid (all or saved), the detail dialog and the submit form.
 */
export default function OpportunityExplorer({ seed }) {
  const today = useToday();
  const { savedIds, toggleSaved } = useSavedIds();

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [tab, setTab] = useState('all');
  const [submitted, setSubmitted] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [notice, setNotice] = useState('');

  // The header's "Submit opportunity" button: an event on this page, or /#submit from other pages
  useEffect(() => {
    const open = () => setSubmitOpen(true);
    window.addEventListener(SUBMIT_EVENT, open);
    if (window.location.hash === '#submit') {
      history.replaceState(null, '', window.location.pathname);
      open();
    }
    return () => window.removeEventListener(SUBMIT_EVENT, open);
  }, []);

  const all = useMemo(() => [...submitted, ...seed], [submitted, seed]);
  const saved = useMemo(() => all.filter((o) => savedIds.includes(o.id)), [all, savedIds]);

  const results = useMemo(() => {
    const pool = tab === 'saved' ? saved : all;
    // Deadline order first; a search then puts the best matches on top (ties keep deadline order)
    const sorted = sortOpportunities(
      pool.filter((o) => matchesFilters(o, filters)),
      today,
    );
    return searchOpportunities(sorted, query);
  }, [tab, saved, all, query, filters, today]);

  const closing = useMemo(() => upcomingDeadlines(all, today, 3), [all, today]);
  const urgentCount = useMemo(
    () => (today ? all.filter((o) => deadlineStatus(o, today).kind === 'soon').length : 0),
    [all, today],
  );
  const narrowed = activeQuickId(filters) !== 'all' || query.trim() !== '';
  const openOpp = all.find((o) => o.id === openId) ?? null;
  const activeQuick = activeQuickId(filters);

  const countFor = (pill) => all.filter((o) => matchesFilters(o, { ...EMPTY_FILTERS, ...pill.filter })).length;

  const clearAll = () => {
    setFilters(EMPTY_FILTERS);
    setQuery('');
  };

  const addSubmission = (values) => {
    const opp = toOpportunity(values, `submitted-${Date.now()}`);
    setSubmitted((list) => [opp, ...list]);
    setSubmitOpen(false);
    setTab('all');
    setNotice(`“${opp.title}” was added to the directory for this session.`);
  };

  return (
    <>
      <SearchHero query={query} onQueryChange={setQuery}>
        <ClosingSoon items={closing} today={today} urgentCount={urgentCount} onOpen={setOpenId} />
      </SearchHero>

      <section id="directory" className="directory" aria-labelledby="directory-heading">
        <div className="container">
          <h2 id="directory-heading" className="visually-hidden">
            All opportunities
          </h2>

          <div className="filterbar">
            <div className="filterbar__pills" role="group" aria-label="Filter opportunities">
              {QUICK_FILTERS.map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  className="pill"
                  aria-pressed={activeQuick === pill.id}
                  onClick={() => setFilters({ ...EMPTY_FILTERS, ...pill.filter })}
                >
                  {pill.label}
                  {pill.id === 'all' && ` (${countFor(pill)})`}
                </button>
              ))}
            </div>
            <div className="filterbar__end">
              <p className="filterbar__count" role="status" aria-live="polite">
                {results.length} {results.length === 1 ? 'opportunity' : 'opportunities'}
                {query.trim() && <span className="visually-hidden"> for “{query.trim()}”</span>}
              </p>
              <button
                type="button"
                className="pill"
                aria-pressed={tab === 'saved'}
                onClick={() => setTab(tab === 'saved' ? 'all' : 'saved')}
              >
                <Icon name="bookmark" size={13} filled={tab === 'saved'} />
                Saved ({saved.length})
              </button>
            </div>
          </div>

          {notice && (
            <p className="notice" role="status">
              {notice}
              <button type="button" className="btn btn--link" onClick={() => setNotice('')}>
                Dismiss
              </button>
            </p>
          )}

          {results.length > 0 ? (
            <Results
              items={results}
              view="grid"
              today={today}
              savedIds={savedIds}
              onToggleSave={toggleSaved}
              onOpen={setOpenId}
            />
          ) : (
            <div className="empty">
              {tab === 'saved' && saved.length === 0 ? (
                <>
                  <p className="empty__title">No saved opportunities yet</p>
                  <p>
                    Tap the bookmark on any opportunity to keep it here. Saved items stay on this device, with no
                    account needed.
                  </p>
                  <button type="button" className="btn btn--outline" onClick={() => setTab('all')}>
                    Browse all opportunities
                  </button>
                </>
              ) : (
                <>
                  <p className="empty__title">Nothing matches those filters</p>
                  <p>Try a different keyword or another filter.</p>
                  {narrowed && (
                    <button type="button" className="btn btn--outline" onClick={clearAll}>
                      Clear search and filters
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          <div className="cta-row">
            <button type="button" className="cta cta--peach" onClick={() => setSubmitOpen(true)}>
              <Illustration name="submit" size={72} className="cta__art" />
              <span className="cta__body">
                <span className="cta__title">Know an opportunity we missed?</span>
                <span className="cta__text">Share a scholarship or internship for students in Nigeria &amp; beyond.</span>
              </span>
              <Icon name="plusCircle" size={22} />
            </button>
            <Link href="/closed" className="cta cta--mint">
              <Illustration name="calendar" size={72} className="cta__art" />
              <span className="cta__body">
                <span className="cta__title">Missed a deadline?</span>
                <span className="cta__text">View closed scholarships and expected next call dates.</span>
              </span>
              <Icon name="history" size={22} />
            </Link>
          </div>
        </div>
      </section>

      <OpportunityDetail
        opp={openOpp}
        today={today}
        saved={openOpp ? savedIds.includes(openOpp.id) : false}
        onToggleSave={toggleSaved}
        onClose={() => setOpenId(null)}
      />
      <SubmitOpportunity open={submitOpen} onClose={() => setSubmitOpen(false)} onSubmit={addSubmission} />
    </>
  );
}
