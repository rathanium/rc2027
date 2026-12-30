import Link from "next/link";
import { inviteArtist, setStatus } from "@/app/actions";
import { ArtistCard } from "@/components/artist-card";
import { ArtistPhoto, publicPhoto } from "@/components/art";
import { Icon } from "@/components/icons";
import { Empty, MatchBreakdown, PageHead, btnSmall, card } from "@/components/ui";
import { STATUS_LABEL } from "@/lib/format";
import { ageOn, cmToFeet } from "@/lib/matching";
import { requireUser } from "@/lib/session";
import { applicationsForCharacter, charactersForProject, getOrg, listTalent, projectsForOrg, rankTalent, shortlistedArtistIds } from "@/lib/store";
import { FILTER_KEYS, matchesFilters, talentTitles, toRow, type TalentFilters } from "@/lib/talent-search";
import { TalentFilterForm } from "./filters";

export const metadata = { title: "Find talent" };

const DONE = ["shortlisted", "invited", "audition", "selected"];

export default async function Talent({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const sp: Record<string, string | undefined> = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  const user = await requireUser("filmmaker");
  const org = getOrg(user.orgId!)!;
  const saved = shortlistedArtistIds(user.id);
  const talent = listTalent(org);
  const rows = new Map(talent.map((a) => [a.id, toRow(a, saved.includes(a.id))]));
  const filters: TalentFilters = Object.fromEntries(FILTER_KEYS.map((k) => [k, sp[k]]).filter(([, v]) => v));

  const roles = projectsForOrg(user.orgId!).flatMap((p) => charactersForProject(p.id).map((c) => ({ c, p })));
  const role = roles.find(({ c }) => c.id === sp.character);
  const min = Number(sp.min) || 0;
  // Ranked by fit per role. A child role also lists guardian-managed child profiles.
  const rankedByRole = new Map(roles.map(({ c }) => [c.id, rankTalent(c.id).filter((r) => rows.has(r.artist.id) || r.artist.isMinor)]));
  for (const r of [...rankedByRole.values()].flat()) if (!rows.has(r.artist.id)) rows.set(r.artist.id, toRow(r.artist, false));
  const ranked = role ? rankedByRole.get(role.c.id)! : [];
  const shown = ranked.filter((r) => r.match.score >= min && matchesFilters(rows.get(r.artist.id)!, filters));
  const plain = role ? [] : talent.filter((a) => matchesFilters(rows.get(a.id)!, filters)).sort((a, b) => a.displayName.localeCompare(b.displayName));
  const apps = role ? applicationsForCharacter(role.c.id) : [];
  const searched = Object.keys(sp).length > 0;
  const total = role ? shown.length : plain.length;
  const withMin = (m: string) => {
    const p = new URLSearchParams(Object.entries(sp).filter((e): e is [string, string] => !!e[1] && e[0] !== "min"));
    if (m !== "0") p.set("min", m);
    return `/studio/talent?${p}`;
  };

  return (
    <div className="rc-rise px-4 pt-3 md:px-0 md:pt-8">
      <PageHead title="Find talent" back="/studio" />
      <div className="lg:grid lg:grid-cols-[21rem_1fr] lg:items-start lg:gap-8">
        <aside className="lg:rounded-3xl lg:border lg:border-line lg:bg-card lg:p-5 lg:shadow-card">
          <TalentFilterForm
            key={JSON.stringify(sp)}
            rows={[...rows.values()]}
            initial={filters}
            roles={roles.map(({ c, p }) => ({ id: c.id, label: `${c.name} (${p.title})`, artistIds: rankedByRole.get(c.id)!.map((r) => r.artist.id) }))}
            character={role?.c.id}
            min={sp.min}
            searched={searched}
          />
          <p className="mt-4 hidden text-sm text-muted lg:block">Fit ranks and explains; you decide. Nobody is rejected automatically, and complexion is never a filter.</p>
        </aside>

        <section aria-label="Results" className={`mt-6 lg:mt-0 lg:block ${searched ? "" : "hidden"}`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">{total} {total === 1 ? "artist" : "artists"}</h2>
              {role && <p className="text-sm text-muted">Best fit first for <Link href={`/studio/projects/${role.p.id}`} className="font-semibold text-brand hover:underline">{role.c.name}</Link></p>}
            </div>
            {role && (
              <nav aria-label="Minimum fit" className="flex rounded-full bg-tint p-1 md:bg-card">
                {["0", "80", "90"].map((m) => <Link key={m} href={withMin(m)} aria-current={String(min) === m ? "true" : undefined} className={`flex h-9 items-center rounded-full px-3.5 text-sm font-semibold ${String(min) === m ? "bg-brand text-white" : ""}`}>{m === "0" ? "All" : `${m}%+`}</Link>)}
              </nav>
            )}
          </div>

          {!total && <Empty>No artists match all of those filters. Remove one or two and search again.</Empty>}

          {!role && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {plain.map((a) => <ArtistCard key={a.id} artist={a} saved={saved.includes(a.id)} meta={<><span className="block truncate text-ink">{talentTitles(a).join(" • ")}</span><span className="block truncate">{ageOn(a.dateOfBirth)} yrs, {a.city}</span></>} />)}
            </div>
          )}

          <div className="space-y-3">
            {shown.map(({ artist: a, match }) => {
              const app = apps.find((x) => x.artistId === a.id);
              const href = `/studio/artists/${a.id}?character=${role!.c.id}`;
              return (
                <article key={a.id} className={`${card} p-3.5`}>
                  <div className="flex gap-3.5">
                    <Link href={href} tabIndex={-1} aria-hidden className="h-24 w-20 shrink-0 overflow-hidden rounded-xl"><ArtistPhoto artist={a} url={publicPhoto(a)} className="h-full w-full" /></Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg font-bold leading-tight"><Link href={href} className="hover:underline">{a.displayName}</Link></h3>
                        <p className="text-2xl font-bold leading-none text-brand">{match.score}%</p>
                      </div>
                      <p className="mt-0.5 text-sm text-[#33365f]">{talentTitles(a).join(" • ")}</p>
                      <p className="text-sm text-muted">{ageOn(a.dateOfBirth)} yrs, {cmToFeet(a.heightCm)}, {a.city}{a.willingToTravel ? ", will travel" : ""}</p>
                      {a.skills.length > 0 && <p className="mt-1 text-sm">{a.skills.join(", ")}</p>}
                    </div>
                  </div>
                  <div className="mt-3"><MatchBreakdown match={match} compact /></div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-sm text-muted">{app ? STATUS_LABEL[app.status] : "Has not applied"}</span>
                    {!app ? (
                      <form action={inviteArtist}>
                        <input type="hidden" name="characterId" value={role!.c.id} />
                        <input type="hidden" name="artistId" value={a.id} />
                        <button className={`${btnSmall} gap-1.5 bg-tint text-brand hover:bg-line`}><Icon name="mail" size={17} />Invite to audition</button>
                      </form>
                    ) : !DONE.includes(app.status) ? (
                      <form action={setStatus}>
                        <input type="hidden" name="applicationId" value={app.id} />
                        <input type="hidden" name="status" value="shortlisted" />
                        <button className={`${btnSmall} gap-1.5 bg-brand text-white hover:bg-brand-dark`}><Icon name="bookmark" size={17} />Shortlist</button>
                      </form>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
