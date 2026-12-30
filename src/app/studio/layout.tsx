import { signOut } from "@/app/actions";
import { BottomNav } from "@/components/bottom-nav";
import { StudioNav } from "@/components/studio-nav";
import { Avatar, Logo, Verified } from "@/components/ui";
import { requireUser } from "@/lib/session";
import { getOrg, notificationsFor } from "@/lib/store";

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("filmmaker");
  const org = getOrg(user.orgId!)!;
  const unread = notificationsFor(user.id).filter((n) => !n.read).length;
  return (
    <div className="min-h-dvh md:flex">
      <aside className="hidden shrink-0 flex-col gap-8 border-r border-line bg-card p-5 md:sticky md:top-0 md:flex md:h-dvh md:w-64">
        <span className="px-2 pt-2"><Logo href="/studio" /></span>
        <StudioNav unread={unread} />
        <div className="mt-auto border-t border-line pt-5">
          <div className="flex items-center gap-3">
            <Avatar name={org.name} size={42} />
            <div className="min-w-0">
              <p className="flex items-center gap-1 truncate text-sm font-semibold">{org.name}{org.verified && <Verified size={15} />}</p>
              <p className="text-sm text-muted">{user.name}</p>
            </div>
          </div>
          <form action={signOut}><button className="mt-2 h-10 text-sm font-medium text-muted hover:text-ink hover:underline">Sign out</button></form>
        </div>
      </aside>
      <main className="mx-auto min-h-dvh w-full max-w-xl bg-card pb-28 shadow-card md:mx-0 md:max-w-none md:min-w-0 md:flex-1 md:bg-transparent md:pb-12 md:shadow-none">
        <div className="mx-auto max-w-6xl md:px-8">{children}</div>
      </main>
      <BottomNav role="filmmaker" className="md:hidden" />
    </div>
  );
}
