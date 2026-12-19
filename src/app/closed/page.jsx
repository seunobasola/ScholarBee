import Link from 'next/link';
import ClosedScholarships from '../../components/ClosedScholarships.jsx';
import { OPPORTUNITIES } from '../../data/opportunities.js';

export const metadata = {
  title: 'Closed scholarships: watch for the next call',
  description:
    'Scholarships whose application round has ended, with when the next call is expected, so Nigerian students can get ready in time.',
};

export default function ClosedPage() {
  return (
    <>
      <section className="page-hero" aria-labelledby="closed-heading">
        <div className="container">
          <p className="hero__eyebrow">Closed for now</p>
          <h1 id="closed-heading" className="page-hero__title">
            Missed these? Watch out for the next call
          </h1>
          <p className="page-hero__lede">
            These scholarships have closed for this round, but most open again every year. Watch out for the call next
            season and use the time to get your documents ready.
          </p>
        </div>
      </section>

      <div className="container closed-page">
        <aside className="watch-tips" aria-labelledby="tips-heading">
          <h2 id="tips-heading" className="guidance__heading">
            Be ready when the call opens
          </h2>
          <ul className="guidance__list">
            <li>Save the ones you like, so they are in your Saved tab when you come back.</li>
            <li>Check the official site around the expected month, and follow the organisation&rsquo;s social pages.</li>
            <li>Prepare now: CV, transcripts, references and a draft personal statement.</li>
            <li>
              Ignore anyone offering &ldquo;late applications&rdquo; or asking for a fee. Real calls open only on the
              official site.
            </li>
          </ul>
          <p>
            Want help preparing? <Link href="/guidance">Ask for guidance</Link>.
          </p>
        </aside>

        <div className="closed-page__list">
          <ClosedScholarships seed={OPPORTUNITIES} />
          <p className="closed-page__back">
            <Link href="/#directory" className="btn btn--primary">
              See open opportunities
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
