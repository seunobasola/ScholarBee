'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** Header links. "Opportunities" hides on narrow phones, where the logo already links home. */
export default function SiteNav() {
  const pathname = usePathname();
  const onGuidance = pathname?.replace(/\/$/, '') === '/guidance';

  return (
    <nav className="site-nav" aria-label="Main">
      <Link href="/#directory" className="site-header__link site-header__link--secondary">
        Opportunities
      </Link>
      <Link href="/guidance" className="site-header__link" aria-current={onGuidance ? 'page' : undefined}>
        Ask for guidance
      </Link>
    </nav>
  );
}
