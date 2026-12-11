import Link from "next/link";
import { inviteArtist, setStatus } from "@/app/actions";
import { Avatar, Empty, MatchBreakdown, btnGhost, btnPrimary } from "@/components/ui";
import { STATUS_LABEL } from "@/lib/format";
import { ageOn, cmToFeet } from "@/lib/matching";
import { requireUser } from "@/lib/session";
import { applicationsForCharacter, charactersForProject, getCharacter, getProject, projectsForOrg, rankTalent } from "@/lib/store";

export default async function Talent({ searchParams }: { searchParams: Promise<{ character?: string; min?: string; city?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser("filmmaker");
  const roles = projectsForOrg(user.orgId!).flatMap((p) => charactersForProject(p.id).map((c) => ({ c, p })));
  const characterId = sp.character ?? roles[0]?.c.id;
  const c = characterId ? getCharacter(characterId) : undefined;
  if (!c) return <Empty>Create a project and a role first, then matching artists appear here.</Empty>;
  const p = getProject(c.projectId)!;
  const min = Number(sp.min ?? 0);
  const ranked = rankTalent(c.id);
  const shown = ranked.filter((r) => r.match.score >= min && (!sp.city || r.artist.city.toLowerCase() === sp.city.toLowerCase()));
  const apps = applicationsForCharacter(c.id);
  const q = (o: Record<string, string | undefined>) => "?" + new URLSearchParams(Object.entries({ character: c.id, min: sp.min, city: sp.city, ...o }).filter(([, v]) => v) as [string, string][]).toString();

  const reqs: [string, string | undefined][] = [
    ["Gender", c.gender && c.gender !== "any" ? c.gender : undefined],
    ["Age", c.ageMin != null || c.ageMax != null ? `${c.ageMin ?? "any"} to ${c.ageMax ?? "any"}` : undefined],
    ["Height", c.heightMinCm ? `${cmToFeet(c.heightMinCm)} to ${c.heightMaxCm ? cmToFeet(c.heightMaxCm) : "any"}` : undefined],
    ["Body type", c.bodyTypes.join(", ") || undefined],
    ["Appearance", c.appearanceTags.join(", ") || undefined],
    ["Languages", c.languages.join(", ") || undefined],
    ["Skills", c.skills.join(", ") || undefined],
    ["Experience", c.experiencePref === "either" ? "Fresher or experienced" : c.experiencePref],
    ["Location", c.shootCity ? `${c.shootCity} or willing to travel` : undefined],
  ];

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <p className="font-display text-sm font-semibold uppercase tracking-widest text-bronze">{p.title}</p>
        <h1 className="font-display text-4xl font-bold uppercase">Discover talent for {c.name}</h1>
        <form className="mt-3">
          <label className="text-sm text-muted" htmlFor="character">Role </label>
          <select id="character" name="character" defaultValue={c.id} className="h-10 rounded border border-line bg-card px-2 text-sm">
            {roles.map(({ c: r, p: rp }) => <option key={r.id} value={r.id}>{rp.title}: {r.name}</option>)}
          </select>
          <button className="ml-2 text-sm text-bronze underline">Show</button>
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="h-fit space-y-4 rounded border border-line bg-card p-4">
          <h2 className="text-sm font-semibold">Requirements</h2>
          <dl className="space-y-2 text-sm">
            {reqs.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-line pb-2"><dt className="text-muted">{k}</dt><dd className="text-right capitalize">{v}</dd></div>
            ))}
          </dl>
          <div>
            <p className="mb-1 text-xs uppercase text-muted">Minimum fit</p>
            <div className="flex gap-1">
              {["0", "80", "90"].map((m) => (
                <Link key={m} href={q({ min: m === "0" ? undefined : m })} className={`flex-1 rounded-full py-1.5 text-center text-sm ${String(min) === m ? "bg-black text-gold" : "border border-line"}`}>{m === "0" ? "All" : `${m}%+`}</Link>
              ))}
            </div>
          </div>
          <p className="text-xs leading-relaxed text-muted">Fit ranks and explains; you decide. Nobody is hidden or rejected automatically. Complexion is never a requirement or a filter.</p>
        </aside>

        <section className="space-y-3">
          <p className="text-sm text-muted">{shown.length} of {ranked.length} artists shown, best match first</p>
          {shown.map(({ artist: a, match }) => {
            const app = apps.find((x) => x.artistId === a.id);
            return (
              <article key={a.id} className={`flex flex-wrap gap-4 rounded border bg-card p-4 ${app && app.status !== "applied" && app.status !== "viewed" ? "border-coral" : "border-line"}`}>
                <Avatar name={a.displayName} size={72} />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link href={`/studio/artists/${a.id}?character=${c.id}`} className="font-display text-2xl font-bold uppercase leading-tight hover:underline">{a.displayName}</Link>
                      <p className="text-sm text-muted">{ageOn(a.dateOfBirth)} · {cmToFeet(a.heightCm)} · {a.city}{a.willingToTravel ? ", will travel" : ""} · {a.experienceLevel}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-4xl font-bold leading-none text-coral">{match.score}%</p>
                      <p className="text-xs text-muted">match</p>
                    </div>
                  </div>
                  <MatchBreakdown match={match} compact />
                  {a.skills.length > 0 && <p className="text-sm">{a.skills.join(" · ")}</p>}
                  <div className="flex flex-wrap items-center gap-2">
                    {app ? (
                      <>
                        <span className="text-sm text-muted">{STATUS_LABEL[app.status]}</span>
                        {!["shortlisted", "invited", "audition", "selected"].includes(app.status) && (
                          <form action={setStatus}>
                            <input type="hidden" name="applicationId" value={app.id} />
                            <input type="hidden" name="status" value="shortlisted" />
                            <button className={btnPrimary}>Shortlist</button>
                          </form>
                        )}
                      </>
                    ) : (
                      <form action={inviteArtist}>
                        <input type="hidden" name="characterId" value={c.id} />
                        <input type="hidden" name="artistId" value={a.id} />
                        <button className={btnGhost}>Invite to audition</button>
                      </form>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}
