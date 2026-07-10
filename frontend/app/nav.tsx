'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Billing' },
  { href: '/products', label: 'Products' },
  { href: '/bills', label: 'Sales History' },
];

export function Nav() {
  const path = usePathname();
  return (
    <nav className="nav">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={path === l.href ? 'active' : ''}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
