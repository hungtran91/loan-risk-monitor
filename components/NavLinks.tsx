"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// One tab per built page (N35). States, Risk drivers and Lenders join as their milestones land (M6 and M7).
const LINKS = [
  { href: "/", label: "Overview" },
  { href: "/vintage", label: "Vintage curves" },
  { href: "/methodology", label: "Methodology" },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <>
      <Link href="/" className="brand">
        <span className="brand-mark" aria-hidden="true" />
        Loan Risk Monitor
      </Link>
      <nav className="tabs" aria-label="Main">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="tab" aria-current={pathname === l.href ? "page" : undefined}>
            {l.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
