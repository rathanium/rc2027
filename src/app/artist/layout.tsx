import Link from "next/link";
import { requireUser } from "@/lib/session";
import { notificationsFor } from "@/lib/store";
import { NotificationBell } from "@/components/notification-bell";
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
        <NotificationBell userId={user.id} initialCount={unread} href="/artist/activity" />
      </header>
      <main className="flex-1 pb-24">{children}</main>
      <ArtistNav />
    </div>
  );
}
