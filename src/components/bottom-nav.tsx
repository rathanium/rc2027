"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Icon, type IconName } from "./icons";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
}

const ITEMS: Record<"artist" | "filmmaker", { nav: NavItem[]; create: (NavItem & { note: string })[] }> = {
  artist: {
    nav: [
      { href: "/artist", label: "Home", icon: "home" },
      { href: "/discover", label: "Explore", icon: "compass" },
      { href: "/artist/auditions", label: "Auditions", icon: "slate" },
      { href: "/artist/profile", label: "Profile", icon: "user" },
    ],
    create: [
      { href: "/artist/discover", label: "Find a role", note: "Search open casting calls", icon: "search" },
      { href: "/artist/profile#discover", label: "Show something on Explore", note: "A photo, or your profile spotlight", icon: "compass" },
    ],
  },
  filmmaker: {
    nav: [
      { href: "/studio", label: "Home", icon: "home" },
      { href: "/discover", label: "Explore", icon: "compass" },
      { href: "/studio/applications", label: "Applications", icon: "inbox" },
      { href: "/studio/profile", label: "Profile", icon: "user" },
    ],
    create: [
      { href: "/studio/projects/new", label: "Announce a project", note: "A film, serial, series or ad", icon: "film" },
      { href: "/studio/projects", label: "Add a role", note: "Pick a project, then describe the character", icon: "slate" },
      { href: "/studio/talent", label: "Find talent", note: "Search and filter every artist", icon: "search" },
    ],
  },
};

export const isActive = (path: string, href: string) => (href === "/artist" || href === "/studio" ? path === href : path.startsWith(href));

/** Phone navigation: four tabs around a create button that opens a short menu. */
export function BottomNav({ role, className = "" }: { role: "artist" | "filmmaker"; className?: string }) {
  const path = usePathname();
  const sheet = useRef<HTMLDialogElement>(null);
  const { nav, create } = ITEMS[role];

  // close the menu once a link has taken the person somewhere
  useEffect(() => sheet.current?.close(), [path]);

  const tab = (it: NavItem) => {
    const active = isActive(path, it.href);
    return (
      <Link key={it.href} href={it.href} aria-current={active ? "page" : undefined} className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${active ? "text-brand" : "text-[#44476e]"}`}>
        <Icon name={it.icon} size={23} fill={active && it.icon !== "compass" && it.icon !== "slate"} />
        {it.label}
      </Link>
    );
  };

  return (
    <>
      <nav aria-label="Main" className={`fixed inset-x-0 bottom-0 z-20 mx-auto grid max-w-xl grid-cols-5 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur ${className}`}>
        {nav.slice(0, 2).map(tab)}
        <button onClick={() => sheet.current?.showModal()} aria-label="Create" className="flex h-16 items-center justify-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white shadow-[0_6px_16px_rgb(11_77_255/0.35)] transition active:scale-95"><Icon name="plus" size={26} /></span>
        </button>
        {nav.slice(2).map(tab)}
      </nav>
      <dialog ref={sheet} aria-label="Create" onClick={(e) => e.target === e.currentTarget && sheet.current?.close()} className="fixed inset-x-0 bottom-0 top-auto m-0 mx-auto w-full max-w-xl rounded-t-3xl bg-card p-0 text-ink shadow-float backdrop:bg-[#0d0d3a]/45 open:animate-[rc-rise_.25s_ease-out]">
        <div className="space-y-2 p-5 pb-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold">What would you like to do?</h2>
            <button onClick={() => sheet.current?.close()} aria-label="Close" className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-tint"><Icon name="close" size={20} /></button>
          </div>
          {create.map((it) => (
            <Link key={it.href} href={it.href} onClick={() => sheet.current?.close()} className="flex items-center gap-4 rounded-2xl bg-tint p-4 hover:bg-line">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card text-brand"><Icon name={it.icon} /></span>
              <span><span className="block font-semibold">{it.label}</span><span className="block text-sm text-muted">{it.note}</span></span>
            </Link>
          ))}
        </div>
      </dialog>
    </>
  );
}
