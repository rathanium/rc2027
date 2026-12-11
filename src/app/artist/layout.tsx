import Link from "next/link";
import { requireUser } from "@/lib/session";
import { notificationsFor } from "@/lib/store";
import { ArtistNav } from "./nav";

export default async function ArtistLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("artist");
  const unread = notificationsFor(user.id).filter((n) => !n.read).length;
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col bg-paper">
      <header className="sticky top-0 z-20 flex h-14 items-center gap-2 bg-black px-4 text-white">
        <Link href="/artist" className="flex-1 font-display text-2xl font-bold tracking-wide">
          ReelChair
        </Link>
        <Link href="/artist/discover" aria-label="Search" className="flex h-11 w-11 items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><circle cx="10" cy="10" r="6.5" /><path d="M15 15l6 6" /></svg>
        </Link>
        <Link href="/artist/activity" aria-label={`Notifications, ${unread} unread`} className="relative flex h-11 w-11 items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></svg>
          {unread > 0 && <span className="absolute right-2 top-2 min-w-4 rounded-full bg-coral px-1 text-center text-[10px] font-bold leading-4">{unread}</span>}
        </Link>
      </header>
      <main className="flex-1 pb-24">{children}</main>
      <ArtistNav />
    </div>
  );
}
