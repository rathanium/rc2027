import Link from "next/link";
import { setStatus } from "@/app/actions";
import { ArtistAvatar, Empty, PageHead, btnSmall, card } from "@/components/ui";
import { STATUS_LABEL, formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { applicationsForCharacter, charactersForProject, getArtist, getCharacter, projectsForOrg } from "@/lib/store";
import type { ApplicationStatus } from "@/lib/types";

export const metadata = { title: "Applications" };

const COLUMNS: { name: string; statuses: ApplicationStatus[]; next?: ApplicationStatus; nextLabel?: string }[] = [
  { name: "New", statuses: ["applied", "viewed"], next: "shortlisted", nextLabel: "Shortlist" },
  { name: "Shortlisted", statuses: ["shortlisted"], next: "invited", nextLabel: "Invite to audition" },
  { name: "Invited", statuses: ["invited"], next: "audition", nextLabel: "Mark auditioned" },
  { name: "In auditions", statuses: ["audition"], next: "selected", nextLabel: "Select" },
  { name: "Decided", statuses: ["selected", "not_selected", "withdrawn"] },
];

export default async function Applications({ searchParams }: { searchParams: Promise<{ character?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser("filmmaker");
  const roles = projectsForOrg(user.orgId!).flatMap((p) => charactersForProject(p.id));
  const c = getCharacter(sp.character ?? roles[0]?.id ?? "");
  if (!c) return <div className="px-4 pt-3 md:px-0 md:pt-8"><PageHead title="Applications" /><Empty>Applications appear here once you publish a role.</Empty></div>;
  const apps = applicationsForCharacter(c.id);

  return (
    <div className="rc-rise px-4 pt-3 md:px-0 md:pt-8">
      <PageHead title="Applications" sub="Artists are notified of each change. “Not now” sends a respectful message." />
      <nav aria-label="Role" className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
        {roles.map((r) => (
          <Link key={r.id} href={`/studio/applications?character=${r.id}`} aria-current={r.id === c.id ? "page" : undefined} className={`flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-[15px] font-medium ${r.id === c.id ? "border-brand bg-brand text-white" : "border-line bg-tint md:bg-card"}`}>
            {r.name} <span className="opacity-75">{applicationsForCharacter(r.id).length}</span>
          </Link>
        ))}
      </nav>
      {!apps.length && <Empty>No applications for this role yet. <Link href={`/studio/talent?character=${c.id}`} className="font-semibold text-brand underline">Find artists to invite</Link></Empty>}
      <div className="space-y-6 md:flex md:gap-4 md:space-y-0 md:overflow-x-auto md:pb-3">
        {COLUMNS.map((col) => {
          const cards = apps.filter((a) => col.statuses.includes(a.status));
          return (
            <section key={col.name} className={`md:w-72 md:shrink-0 md:rounded-3xl md:bg-[#dfe3fb] md:p-3 ${cards.length ? "" : "hidden md:block"}`}>
              <h2 className="mb-2.5 flex items-center gap-2 text-lg font-bold md:px-1 md:text-base">{col.name}<span className="rounded-full bg-lilac px-2.5 text-sm font-semibold leading-6 text-[#4a22b8]">{cards.length}</span></h2>
              <div className="space-y-3">
                {cards.map((a) => {
                  const artist = getArtist(a.artistId)!;
                  return (
                    <article key={a.id} className={`${card} space-y-3 p-3.5`}>
                      <Link href={`/studio/artists/${artist.id}?character=${c.id}`} className="flex items-center gap-3">
                        <ArtistAvatar artist={artist} size={50} />
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">{artist.displayName}</span>
                          <span className="block text-sm text-muted">{STATUS_LABEL[a.status]}{a.status === "audition" && a.round ? ` ${a.round}` : ""} · {artist.city}</span>
                          <span className="block text-sm text-muted">{formatDate(a.createdAt)}</span>
                        </span>
                        <span className="self-start text-lg font-bold text-brand">{a.matchSnapshot}%</span>
                      </Link>
                      {a.note && <p className="rounded-xl bg-tint p-3 text-sm">&ldquo;{a.note}&rdquo;</p>}
                      {col.next && (
                        <div className="flex gap-2">
                          <form action={setStatus} className="flex-1">
                            <input type="hidden" name="applicationId" value={a.id} />
                            <input type="hidden" name="status" value={col.next} />
                            <button className={`${btnSmall} w-full bg-brand text-white hover:bg-brand-dark`}>{col.nextLabel}</button>
                          </form>
                          <form action={setStatus}>
                            <input type="hidden" name="applicationId" value={a.id} />
                            <input type="hidden" name="status" value="not_selected" />
                            <button className={`${btnSmall} bg-tint hover:bg-line`} aria-label={`Not now: ${artist.displayName}`}>Not now</button>
                          </form>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
