import Link from 'next/link';
import { Instrument_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { LAST_CHECKED } from '../data/opportunities.js';
import { THEME_SCRIPT } from '../lib/theme.js';
import SiteHeader from '../components/SiteHeader.jsx';
import SocialLinks from '../components/SocialLinks.jsx';

const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });

export const metadata = {
  title: {
    default: 'ScholarBee: scholarships and internships for Nigerian students',
    template: '%s · ScholarBee',
  },
  description:
    'Find local, regional and international scholarships and internships for Nigerian university students and recent graduates, with links to every official application page.',
};

export const viewport = {
  // Browser bar colour on phones: follows the device's light/dark setting
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#1b202e' },
  ],
  width: 'device-width',
  initialScale: 1,
};

const checked = new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
  new Date(`${LAST_CHECKED}T00:00:00Z`),
);

export default function RootLayout({ children }) {
  return (
    // data-scroll-behavior: Next.js pauses CSS smooth scrolling during page changes
    // data-theme: light by default; the head script swaps in the saved or device theme before first paint,
    // so suppressHydrationWarning lets React accept the attribute it changed
    <html
      lang="en-NG"
      data-scroll-behavior="smooth"
      data-theme="light"
      className={`${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>

        <SiteHeader />

        <main id="main">{children}</main>

        <footer className="site-footer" id="apply-safely">
          <div className="container site-footer__inner">
            <div className="site-footer__text">
              <p>
                <strong>Apply safely:</strong> ScholarBee only links to official pages. Genuine scholarships never
                charge an application fee, and you never need an agent.
              </p>
              <p className="site-footer__meta">
                Links last checked {checked}. Always confirm details on the official site.{' '}
                <Link href="/guidance">Ask for guidance</Link>
              </p>
            </div>
            <div className="site-footer__side">
              <SocialLinks />
              <p className="site-footer__copy">
                © {new Date().getFullYear()} ScholarBee <span aria-hidden="true">·</span> Designed by{' '}
                <span className="site-footer__credit">SeunObash</span>
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
