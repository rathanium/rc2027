import Link from "next/link";
import { CallRow } from "@/components/call-row";
import { Avatar, Empty, Poster, SectionTitle } from "@/components/ui";
import { toggleFollow } from "@/app/actions";
import { PROJECT_TYPE_LABEL, daysLeft, formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { followedIds, getArtist, listOpenCalls, listOrgs, recommendedCalls, savedIds } from "@/lib/store";
import type { ProjectType } from "@/lib/types";

export default async function ArtistHome() {
  const user = await requireUser("artist");
  const artist = getArtist(user.artistId!)!;
  const recs = recommendedCalls(artist.id);
  const saved = savedIds(user.id);
  const following = followedIds(user.id);
  const deadlines = [...recs].sort((a, b) => a.call.character.deadline.localeCompare(b.call.character.deadline)).slice(0, 3);
  const projects = [...new Map(listOpenCalls().map((c) => [c.project.id, c.project])).values()];
  const counts = listOpenCalls().reduce<Record<string, number>>((m, c) => ((m[c.project.type] = (m[c.project.type] ?? 0) + 1), m), {});

  return (
    <div className="space-y-7 py-5">
      <section className="px-4">
        <p className="text-sm text-bronze">ನಮಸ್ಕಾರ, {artist.displayName.split(" ")[0]}</p>
        <h1 className="font-display text-3xl font-bold uppercase leading-tight">
          {recs.filter((r) => r.match.score >= 80).length} roles fit your profile
        </h1>
      </section>

      <section>
        <div className="px-4">
          <SectionTitle action={<Link href="/artist/discover" className="text-sm text-bronze">See all</Link>}>Recommended for you</SectionTitle>
        </div>
        {recs.length ? recs.slice(0, 4).map((r) => <CallRow key={r.call.character.id} call={r.call} score={r.match.score} saved={saved.includes(r.call.character.id)} />) : <div className="px-4"><Empty>No open roles match yet. Complete your profile to get better suggestions.</Empty></div>}
      </section>

      <section className="px-4">
        <SectionTitle>Closing soon</SectionTitle>
        <ul className="divide-y divide-line rounded border border-line bg-card">
          {deadlines.map(({ call }) => (
            <li key={call.character.id}>
              <Link href={`/artist/calls/${call.character.id}`} className="flex items-center gap-4 px-4 py-3">
                <span className="w-16 text-center font-display text-sm font-bold uppercase text-coral">{daysLeft(call.character.deadline)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{call.character.name}</span>
                  <span className="block text-xs text-muted">{call.project.title} · apply by {formatDate(call.character.deadline)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <div className="px-4"><SectionTitle>Recently announced</SectionTitle></div>
        <div className="flex gap-3 overflow-x-auto px-4 pb-1">
          {projects.map((p) => (
            <div key={p.id} className="w-32 shrink-0">
              <Poster project={p} small className="h-44" />
              <p className="mt-1 truncate text-sm font-medium">{p.title}</p>
              <p className="text-xs text-muted">{PROJECT_TYPE_LABEL[p.type]}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4">
        <SectionTitle>Production houses</SectionTitle>
        <ul className="space-y-3">
          {listOrgs().filter((o) => o.verified).map((o) => {
            const on = following.includes(o.id);
            return (
              <li key={o.id} className="flex items-center gap-3">
                <Avatar name={o.name} tone="#16262B" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{o.name} <span className="text-xs text-bronze">✓ verified</span></p>
                  <p className="text-xs text-muted">{o.city}</p>
                </div>
                <form action={toggleFollow}>
                  <input type="hidden" name="targetId" value={o.id} />
                  <button className={`h-9 rounded-full px-4 text-sm font-medium ${on ? "border border-line bg-card" : "bg-black text-gold"}`}>{on ? "Following" : "Follow"}</button>
                </form>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="px-4">
        <SectionTitle>Categories</SectionTitle>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(PROJECT_TYPE_LABEL) as ProjectType[]).map((t) => (
            <Link key={t} href={`/artist/discover?type=${t}`} className="rounded border border-line bg-card px-3 py-3">
              <span className="block font-medium">{PROJECT_TYPE_LABEL[t]}</span>
              <span className="text-xs text-muted">{counts[t] ?? 0} open roles</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
