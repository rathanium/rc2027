"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const POLL_MS = 8000;
const seenKey = (userId: string) => `rc_seen_unread_${userId}`;

/**
 * Header bell with an unread counter. When the count goes up (a new notification),
 * the bell rings, the badge pops and the number counts up to the new value.
 */
export function NotificationBell({ userId, initialCount, href }: { userId: string; initialCount: number; href: string }) {
  const path = usePathname();
  // Polled count, tagged with the server count it was fetched against, so a fresh
  // server render (after navigation) wins over an older poll.
  const [polled, setPolled] = useState<{ base: number; value: number } | null>(null);
  const count = polled && polled.base === initialCount ? polled.value : initialCount;
  const [anim, setAnim] = useState<{ ring: number; shown: number } | null>(null);
  const last = useRef(initialCount);

  // Poll so notifications from filmmakers arrive without a reload.
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const res = await fetch("/api/notifications/unread", { cache: "no-store" });
        if (res.ok && alive) {
          const value = (await res.json()).count as number;
          setPolled({ base: initialCount, value });
        }
      } catch {
        /* offline: try again next tick */
      }
    };
    const timer = setInterval(tick, POLL_MS);
    window.addEventListener("focus", tick);
    return () => {
      alive = false;
      clearInterval(timer);
      window.removeEventListener("focus", tick);
    };
  }, [path, initialCount]);

  // Animate when the count rises above what this browser last saw.
  useEffect(() => {
    // First visit in this tab counts up from 0, so unread notifications are noticed on sign-in.
    const stored = Number(sessionStorage.getItem(seenKey(userId)) ?? 0);
    const from = Math.min(stored, last.current);
    last.current = count;
    sessionStorage.setItem(seenKey(userId), String(count));
    if (count <= from) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let n = reduce ? count : from;
    const start = setTimeout(() => setAnim((a) => ({ ring: (a?.ring ?? 0) + 1, shown: n })), 0);
    const step = setInterval(() => {
      if (n >= count) return clearInterval(step);
      n += 1;
      setAnim((a) => (a ? { ...a, shown: n } : a));
    }, 120);
    return () => {
      clearTimeout(start);
      clearInterval(step);
    };
  }, [count, userId]);

  const ringKey = anim?.ring ?? 0;
  const shown = anim ? Math.min(anim.shown, count) : count;

  return (
    <Link href={href} aria-label={`Notifications, ${count} unread`} className="relative flex h-11 w-11 items-center justify-center rounded-full">
      <svg key={`bell-${ringKey}`} className={ringKey ? "rc-bell-ring" : undefined} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9z" />
        <path d="M10 20.5a2 2 0 0 0 4 0" />
      </svg>
      {shown > 0 && (
        <span key={`badge-${ringKey}-${shown}`} aria-hidden className={`absolute right-1.5 top-1.5 min-w-4 rounded-full bg-heart px-1 text-center text-[10px] font-bold leading-4 text-white ${ringKey ? "rc-badge-pop" : ""}`}>
          {shown > 99 ? "99+" : shown}
        </span>
      )}
      {ringKey > 0 && count > 0 && <span key={`pulse-${ringKey}`} aria-hidden className="rc-badge-pulse absolute right-1.5 top-1.5 h-4 w-4 rounded-full bg-heart" />}
    </Link>
  );
}
