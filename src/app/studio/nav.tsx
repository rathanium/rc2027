"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/discover", label: "Discover" },
  { href: "/studio", label: "Dashboard" },
  { href: "/studio/talent", label: "Discover Talent" },
  { href: "/studio/projects", label: "Projects" },
  { href: "/studio/applications", label: "Applications" },
  { href: "/studio/profile", label: "Profile" },
];

export function StudioNav({ unread }: { unread: number }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto md:flex-col">
      {ITEMS.map((it) => {
        const active = it.href === "/studio" ? path === "/studio" : path.startsWith(it.href);
        return (
          <Link key={it.href} href={it.href} aria-current={active ? "page" : undefined} className={`flex shrink-0 items-center justify-between rounded px-3 py-2.5 text-sm ${active ? "bg-charcoal text-gold" : "text-white/75 hover:text-white"}`}>
            {it.label}
            {it.href === "/studio" && unread > 0 && <span className="ml-2 rounded-full bg-coral px-1.5 text-[11px] font-bold text-white">{unread}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
