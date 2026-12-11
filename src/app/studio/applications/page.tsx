import Link from "next/link";
import { setStatus } from "@/app/actions";
import { Empty } from "@/components/ui";
import { STATUS_LABEL, formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { applicationsForCharacter, charactersForProject, getArtist, getCharacter, projectsForOrg } from "@/lib/store";
import type { ApplicationStatus } from "@/lib/types";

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
  if (!c) return <Empty>No roles yet.</Empty>;
  const apps = applicationsForCharacter(c.id);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-4xl font-bold uppercase">Applications</h1>
        <nav className="mt-3 flex flex-wrap gap-2">
          {roles.map((r) => (
            <Link key={r.id} href={`/studio/applications?character=${r.id}`} className={`rounded-full px-3 py-1.5 text-sm ${r.id === c.id ? "bg-black text-gold" : "border border-line bg-card"}`}>
              {r.name} ({applicationsForCharacter(r.id).length})
            </Link>
          ))}
        </nav>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {COLUMNS.map((col) => {
          const cards = apps.filter((a) => col.statuses.includes(a.status));
          return (
            <section key={col.name} className="w-64 shrink-0 rounded border border-line bg-[#eceae7] p-3">
              <h2 className="mb-2 flex justify-between text-sm font-semibold">{col.name}<span className="text-bronze">{cards.length}</span></h2>
              <div className="space-y-2">
                {cards.map((a) => {
                  const artist = getArtist(a.artistId)!;
                  return (
                    <div key={a.id} className="space-y-2 rounded border border-line bg-card p-3">
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/studio/artists/${artist.id}?character=${c.id}`} className="font-medium hover:underline">{artist.displayName}</Link>
                        <span className="font-display font-bold text-coral">{a.matchSnapshot}%</span>
                      </div>
                      <p className="text-xs text-muted">{artist.city} · {STATUS_LABEL[a.status]}{a.round ? ` ${a.round}` : ""} · {formatDate(a.createdAt)}</p>
                      {a.note && <p className="text-xs italic">&ldquo;{a.note}&rdquo;</p>}
                      {col.next && (
                        <div className="flex gap-1">
                          <form action={setStatus} className="flex-1">
                            <input type="hidden" name="applicationId" value={a.id} />
                            <input type="hidden" name="status" value={col.next} />
                            <button className="h-9 w-full rounded bg-coral text-xs font-medium text-white">{col.nextLabel}</button>
                          </form>
                          <form action={setStatus}>
                            <input type="hidden" name="applicationId" value={a.id} />
                            <input type="hidden" name="status" value="not_selected" />
                            <button className="h-9 rounded border border-line px-2 text-xs" aria-label={`Not selected: ${artist.displayName}`}>Not now</button>
                          </form>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      <p className="text-xs text-muted">Artists are notified of each change. &ldquo;Not now&rdquo; sends a respectful message and keeps their profile visible to you.</p>
    </div>
  );
}
