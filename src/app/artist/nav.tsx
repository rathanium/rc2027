"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/artist", label: "Home", d: "M3 11l9-7 9 7v9h-6v-6H9v6H3z" },
  { href: "/artist/discover", label: "Discover", d: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z" },
  { href: "/artist/auditions", label: "Auditions", d: "M3 9h18v11H3zM3 9l2-5 4 1-2 4M9 5l4 1-2 3M13 6l4 1-2 2" },
  { href: "/artist/activity", label: "Activity", d: "M6 9a6 6 0 1 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9zM10 20.5a2 2 0 0 0 4 0" },
  { href: "/artist/profile", label: "Profile", d: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-4 4-6 8-6s7 2 8 6" },
];

export function ArtistNav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto grid h-16 max-w-xl grid-cols-5 bg-black">
      {ITEMS.map((it) => {
        const active = it.href === "/artist" ? path === "/artist" : path.startsWith(it.href);
        return (
          <Link key={it.href} href={it.href} aria-current={active ? "page" : undefined} className={`flex flex-col items-center justify-center gap-0.5 font-display text-xs font-semibold uppercase tracking-wider ${active ? "text-gold" : "text-[#8f8a84]"}`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={it.d} />
            </svg>
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
