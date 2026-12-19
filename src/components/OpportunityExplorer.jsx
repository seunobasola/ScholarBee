'use client';

import { useMemo, useState } from 'react';
import { QUICK_FILTERS } from '../data/taxonomy.js';
import { useSavedIds } from '../hooks/useSavedIds.js';
import { useToday } from '../hooks/useToday.js';
import {
  EMPTY_FILTERS,
  hasSearchTerms,
  matchesFilters,
  searchOpportunities,
  sortOpportunities,
  upcomingDeadlines,
} from '../lib/opportunities.js';
import { toOpportunity } from '../lib/submission.js';
import ClosingSoon from './ClosingSoon.jsx';
import FilterPanel from './FilterPanel.jsx';
import Icon from './Icon.jsx';
import OpportunityDetail from './OpportunityDetail.jsx';
import Results from './Results.jsx';
import SearchHero from './SearchHero.jsx';
import SegmentedControl from './SegmentedControl.jsx';
import SubmitOpportunity from './SubmitOpportunity.jsx';

const sameFilters = (a, b) => Object.keys(EMPTY_FILTERS).every((k) => a[k] === b[k]);

/** Which quick-filter pill matches the current filters, if any. */
function activeQuickId(filters) {
  const pill = QUICK_FILTERS.find((p) => sameFilters(filters, { ...EMPTY_FILTERS, ...p.filter }));
  return pill?.id ?? null;
}

/**
 * The whole browsing experience: search, quick filters, closing soon, the directory
 * (filters, All/Saved tabs, grid or grouped view), the detail dialog and the submit form.
 */
export default function OpportunityExplorer({ seed }) {
  const today = useToday();
  const { savedIds, toggleSaved } = useSavedIds();

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [tab, setTab] = useState('all');
  const [view, setView] = useState('grid');
  const [submitted, setSubmitted] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [notice, setNotice] = useState('');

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

  const closing = useMemo(() => upcomingDeadlines(all, today), [all, today]);
  const activeCount = Object.keys(EMPTY_FILTERS).filter((k) => filters[k] !== EMPTY_FILTERS[k]).length;
  const narrowed = activeCount > 0 || query.trim() !== '';
  const openOpp = all.find((o) => o.id === openId) ?? null;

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

  const summary =
    tab === 'saved' && saved.length === 0
      ? 'You have not saved anything yet.'
      : `Showing ${results.length} of ${tab === 'saved' ? saved.length : all.length} ${
          tab === 'saved' ? 'saved ' : ''
        }opportunities`;

  return (
    <>
      <SearchHero
        query={query}
        onQueryChange={setQuery}
        activeQuick={activeQuickId(filters)}
        onQuick={(pill) => setFilters({ ...EMPTY_FILTERS, ...pill.filter })}
        total={seed.length}
      />

      <ClosingSoon items={closing} today={today} onOpen={setOpenId} />

      <section id="directory" className="directory" aria-labelledby="directory-heading">
        <div className="container">
          <div className="section-head">
            <h2 id="directory-heading">All opportunities</h2>
            <p className="section-head__note">Filter by type, scope, sector and level, or save the ones you like.</p>
          </div>

          {notice && (
            <p className="notice" role="status">
              {notice}
              <button type="button" className="btn btn--link" onClick={() => setNotice('')}>
                Dismiss
              </button>
            </p>
          )}

          <div className="directory__layout">
            <aside className="directory__side" aria-label="Filters">
              <FilterPanel filters={filters} onChange={setFilters} onClear={() => setFilters(EMPTY_FILTERS)} activeCount={activeCount} />
            </aside>

            <div className="directory__main">
              <div className="toolbar">
                <SegmentedControl
                  label="Show"
                  value={tab}
                  onChange={setTab}
                  options={[
                    { id: 'all', label: 'All', count: all.length },
                    { id: 'saved', label: 'Saved', count: saved.length, icon: <Icon name="bookmark" size={16} /> },
                  ]}
                />
                <SegmentedControl
                  label="Layout"
                  value={view}
                  onChange={setView}
                  options={[
                    { id: 'grid', label: 'Grid', icon: <Icon name="grid" size={16} /> },
                    { id: 'grouped', label: 'By sector', icon: <Icon name="list" size={16} /> },
                  ]}
                />
              </div>

              <p className="results-count" role="status" aria-live="polite">
                {summary}
                {query.trim() && <> for “{query.trim()}”</>}
                {hasSearchTerms(query) && results.length > 1 && view === 'grid' && <>, best matches first</>}
              </p>

              {results.length > 0 ? (
                <Results
                  items={results}
                  view={view}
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
                      <p>Try a different keyword or remove a filter.</p>
                      {narrowed && (
                        <button type="button" className="btn btn--outline" onClick={clearAll}>
                          Clear search and filters
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}

              <aside className="suggest" aria-labelledby="suggest-heading">
                <div>
                  <h3 id="suggest-heading" className="suggest__title">
                    Know an opportunity we have missed?
                  </h3>
                  <p className="suggest__text">Share a scholarship or internship so other students can find it.</p>
                </div>
                <button type="button" className="btn btn--primary" onClick={() => setSubmitOpen(true)}>
                  <Icon name="plus" size={18} />
                  Submit an opportunity
                </button>
              </aside>
            </div>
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
