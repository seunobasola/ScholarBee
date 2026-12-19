import Link from 'next/link';
import './globals.css';
import { LAST_CHECKED } from '../data/opportunities.js';
import SiteNav from '../components/SiteNav.jsx';
import SocialLinks from '../components/SocialLinks.jsx';

export const metadata = {
  title: {
    default: 'ScholarBee: scholarships and internships for Nigerian students',
    template: '%s · ScholarBee',
  },
  description:
    'Find local, regional and international scholarships and internships for Nigerian university students and recent graduates, with links to every official application page.',
};

export const viewport = {
  themeColor: '#065F46',
  width: 'device-width',
  initialScale: 1,
};

const checked = new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
  new Date(`${LAST_CHECKED}T00:00:00Z`),
);

export default function RootLayout({ children }) {
  return (
    // data-scroll-behavior: Next.js pauses CSS smooth scrolling during page changes
    <html lang="en-NG" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>

        <header className="site-header">
          <div className="container site-header__inner">
            <Link href="/" className="brand" aria-label="ScholarBee home">
              <span className="brand__mark" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 32 32">
                  <rect width="32" height="32" rx="8" fill="currentColor" />
                  <path d="M8 13 16 9l8 4-8 4z" fill="#fff" />
                  <path d="M11 15v4c0 1.4 2.2 3 5 3s5-1.6 5-3v-4" fill="none" stroke="#fff" strokeWidth="2" />
                  <path d="M24 13v6" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
              <span className="brand__name">
                Scholar<span>Bee</span>
              </span>
            </Link>
            <SiteNav />
          </div>
        </header>

        <main id="main">{children}</main>

        <footer className="site-footer">
          <div className="container site-footer__inner">
            <div>
              <p className="site-footer__title">Apply safely</p>
              <p>
                ScholarBee only links to official pages. Genuine scholarships and internships never ask for an
                application fee, and you never need an agent. If someone asks you to pay, it is a scam.
              </p>
            </div>
            <div>
              <p className="site-footer__title">About these listings</p>
              <p>
                Links and deadlines were last checked on {checked}. Programmes change every year, so always confirm the
                details on the official site before you apply.
              </p>
              <p className="site-footer__more">
                Need help choosing or applying? <Link href="/guidance">Ask for guidance</Link>.
              </p>
            </div>
          </div>
          <div className="container site-footer__bottom">
            <SocialLinks />
            <p className="site-footer__copy">
              © {new Date().getFullYear()} ScholarBee <span aria-hidden="true">·</span> Designed by{' '}
              <span className="site-footer__credit">SeunObash</span>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
