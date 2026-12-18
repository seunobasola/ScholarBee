import Icon from './Icon.jsx';

/** The external link to the official application page. Opens in a new tab. */
export default function ApplyLink({ opp, className = '' }) {
  return (
    <a className={`btn btn--primary ${className}`} href={opp.url} target="_blank" rel="noopener noreferrer">
      Apply on Official Site
      <Icon name="external" size={16} />
      <span className="visually-hidden"> for {opp.title} (opens in a new tab)</span>
    </a>
  );
}
