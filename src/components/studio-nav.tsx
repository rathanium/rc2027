"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, type NavItem } from "./bottom-nav";
import { Icon } from "./icons";

const ITEMS: NavItem[] = [
  { href: "/studio", label: "Home", icon: "home" },
  { href: "/discover", label: "Explore", icon: "compass" },
  { href: "/studio/talent", label: "Find talent", icon: "search" },
  { href: "/studio/projects", label: "Projects", icon: "film" },
  { href: "/studio/applications", label: "Applications", icon: "inbox" },
  { href: "/studio/activity", label: "Activity", icon: "bell" },
  { href: "/studio/profile", label: "Profile", icon: "user" },
];

/** Side navigation for wide screens. */
export function StudioNav({ unread }: { unread: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {ITEMS.map((it) => {
        const active = isActive(path, it.href);
        return (
          <Link key={it.href} href={it.href} aria-current={active ? "page" : undefined} className={`flex h-12 items-center gap-3 rounded-2xl px-4 text-[15px] font-semibold ${active ? "bg-brand text-white" : "text-[#33365f] hover:bg-tint"}`}>
            <Icon name={it.icon} size={21} />
            <span className="flex-1">{it.label}</span>
            {it.href === "/studio/activity" && unread > 0 && <span className="rounded-full bg-heart px-2 text-xs font-bold leading-5 text-white">{unread}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
