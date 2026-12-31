'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Icon from './Icon.jsx';
import ThemeToggle from './ThemeToggle.jsx';

/** Event the home page listens for to open the "Submit an opportunity" form. */
export const SUBMIT_EVENT = 'scholarbee:submit';

const NAV = [
  { href: '/#directory', label: 'Opportunities', home: true },
  { href: '/#closing', label: 'Closing soon' },
  { href: '/guidance', label: 'Ask for guidance', path: '/guidance' },
];

/** Logo, main links, the "Submit opportunity" button and the light/dark mode toggle. */
export default function SiteHeader() {
  const pathname = usePathname()?.replace(/\/$/, '') || '/';
  const router = useRouter();
  const onHome = pathname === '/';

  const openSubmit = () => {
    if (onHome) window.dispatchEvent(new Event(SUBMIT_EVENT));
    else router.push('/#submit');
  };

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link href="/" className="brand" aria-label="ScholarBee home">
          <span className="brand__mark" aria-hidden="true">
            <Icon name="cap" size={20} />
          </span>
          <span className="brand__name">
            Scholar<span>Bee</span>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Main">
          {NAV.map((item) => {
            const current = item.home ? onHome : pathname === item.path;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="site-nav__link"
                aria-current={current ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button type="button" className="btn btn--peach site-header__submit" onClick={openSubmit}>
          <Icon name="plus" size={16} />
          <span>
            Submit<span className="site-header__submit-long"> opportunity</span>
          </span>
        </button>

        <ThemeToggle />
      </div>
    </header>
  );
}
