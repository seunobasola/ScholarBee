'use client';

import Icon from './Icon.jsx';

/** Bookmark toggle. aria-pressed tells screen readers whether it is saved. */
export default function SaveButton({ opp, saved, onToggle, compact = false }) {
  return (
    <button
      type="button"
      className={`btn btn--save${saved ? ' is-saved' : ''}${compact ? ' btn--icon' : ''}`}
      aria-pressed={saved}
      onClick={() => onToggle(opp.id)}
    >
      <Icon name="bookmark" size={18} filled={saved} />
      <span className={compact ? 'visually-hidden' : undefined}>
        {saved ? 'Saved' : 'Save'}
        <span className="visually-hidden"> {opp.title}</span>
      </span>
    </button>
  );
}
