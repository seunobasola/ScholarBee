import Link from 'next/link';
import OpportunityExplorer from '../components/OpportunityExplorer.jsx';
import { OPPORTUNITIES } from '../data/opportunities.js';

export default function HomePage() {
  return (
    <>
      <OpportunityExplorer seed={OPPORTUNITIES} />

      <section className="container closed-cta" aria-labelledby="closed-cta-heading">
        <div className="closed-cta__inner">
          <div>
            <h2 id="closed-cta-heading" className="closed-cta__title">
              Missed a deadline?
            </h2>
            <p className="closed-cta__text">
              See scholarships that have closed for now, and when the next call is expected.
            </p>
          </div>
          <Link href="/closed" className="btn btn--outline">
            View closed scholarships
          </Link>
        </div>
      </section>
    </>
  );
}
