import Link from "next/link";
import { signOut } from "@/app/actions";
import { requireUser } from "@/lib/session";
import { getOrg, notificationsFor } from "@/lib/store";
import { StudioNav } from "./nav";

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("filmmaker");
  const org = getOrg(user.orgId!)!;
  const unread = notificationsFor(user.id).filter((n) => !n.read).length;
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col gap-6 bg-black p-4 text-white md:sticky md:top-0 md:h-dvh md:w-60">
        <div>
          <Link href="/studio" className="font-display text-2xl font-bold tracking-wide">ReelChair</Link>
          <p className="text-xs text-white/50">Casting studio</p>
        </div>
        <StudioNav unread={unread} />
        <div className="mt-auto hidden border-t border-white/15 pt-4 md:block">
          <p className="text-sm font-medium">{org.name}</p>
          <p className="text-xs text-gold">{org.verified ? "✓ Verified production house" : "Verification pending"}</p>
          <p className="mt-1 text-xs text-white/50">{user.name}</p>
          <form action={signOut} className="mt-3"><button className="text-xs text-white/60 underline">Sign out</button></form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 md:px-10">{children}</main>
    </div>
  );
}
