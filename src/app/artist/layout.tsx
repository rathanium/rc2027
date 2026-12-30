import { BottomNav } from "@/components/bottom-nav";
import { requireUser } from "@/lib/session";

export default async function ArtistLayout({ children }: { children: React.ReactNode }) {
  await requireUser("artist");
  return (
    <div className="mx-auto min-h-dvh max-w-xl bg-card pb-28 shadow-card">
      <main>{children}</main>
      <BottomNav role="artist" />
    </div>
  );
}
