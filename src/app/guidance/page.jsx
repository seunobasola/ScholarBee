import Link from 'next/link';
import ContactForm from '../../components/ContactForm.jsx';

export const metadata = {
  title: 'Ask for guidance',
  description:
    'Not sure which scholarship or internship fits you, or how to apply? Send ScholarBee your question and get a reply by email.',
};

const HELP = [
  'Which scholarships or internships suit your course and level',
  'Whether you meet the eligibility rules',
  'Your CV, personal statement or reference letters',
  'Deadlines, documents and what happens after you apply',
];

export default function GuidancePage() {
  return (
    <>
      <section className="page-hero" aria-labelledby="guidance-heading">
        <div className="container">
          <p className="hero__eyebrow">Free, one-to-one</p>
          <h1 id="guidance-heading" className="page-hero__title">
            Ask for guidance
          </h1>
          <p className="page-hero__lede">
            Not sure where to start, or stuck on an application? Send us your question and we will reply by email.
          </p>
        </div>
      </section>

      <div className="container guidance">
        <aside className="guidance__info" aria-label="About guidance">
          <h2 className="guidance__heading">We can help with</h2>
          <ul className="guidance__list">
            {HELP.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <h2 className="guidance__heading">Good to know</h2>
          <p>
            Guidance is free. We usually reply within a few days, so write early if a deadline is close, and always
            confirm the rules on the official site.
          </p>
          <p>
            Looking for opportunities first? <Link href="/#directory">Browse the directory</Link>.
          </p>
        </aside>

        <div className="guidance__form">
          <ContactForm />
        </div>
      </div>
    </>
  );
}
