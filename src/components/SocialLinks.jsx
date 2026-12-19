import { SOCIAL_LINKS } from '../config/social.js';

/** Simplified brand marks, drawn in the current text colour. */
function SocialIcon({ id }) {
  const common = { width: 22, height: 22, viewBox: '0 0 24 24', 'aria-hidden': true, focusable: false };
  if (id === 'facebook') {
    return (
      <svg {...common} fill="currentColor">
        <path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12Z" />
      </svg>
    );
  }
  if (id === 'instagram') {
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.3" />
        <circle cx="17.6" cy="6.4" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return null;
}

/**
 * "Follow ScholarBee" icons. Profiles with a link open in a new tab; those without a link yet
 * show as "coming soon" and are not clickable.
 */
export default function SocialLinks() {
  const anyLive = SOCIAL_LINKS.some((s) => s.url);

  return (
    <div className="social">
      <p className="social__title" id="social-heading">
        Follow ScholarBee{!anyLive && <span className="social__soon"> (coming soon)</span>}
      </p>
      <ul className="social__list" aria-labelledby="social-heading">
        {SOCIAL_LINKS.map((s) => (
          <li key={s.id}>
            {s.url ? (
              <a
                className={`social__link social__link--${s.id}`}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`ScholarBee on ${s.label} (opens in a new tab)`}
              >
                <SocialIcon id={s.id} />
              </a>
            ) : (
              <span className="social__link social__link--pending" title={`${s.label}: coming soon`}>
                <SocialIcon id={s.id} />
                <span className="visually-hidden">{s.label}: coming soon</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
