import Link from "next/link";
import { notFound } from "next/navigation";
import { DiscoverToggle } from "@/components/discover-toggle";
import { Icon } from "@/components/icons";
import { Empty, Notice, PageHead, Poster, btnSmall, card } from "@/components/ui";
import { PROJECT_TYPE_LABEL, daysLeft, formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { applicationsForCharacter, charactersForProject, getProject, isOnDiscover, rankTalent } from "@/lib/store";
import { CharacterForm } from "./character-form";

export default async function ProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ discoverError?: string }> }) {
  const { id } = await params;
  const { discoverError } = await searchParams;
  const user = await requireUser("filmmaker");
  const p = getProject(id);
  if (!p || p.orgId !== user.orgId) notFound();
  const roles = charactersForProject(p.id);

  return (
    <div className="rc-rise max-w-5xl space-y-8 px-4 pt-3 md:px-0 md:pt-8">
      <div>
        <PageHead title={p.title} back="/studio/projects" />
        <div className="flex gap-4 md:gap-6">
          <Poster project={p} small className="aspect-[2/3] w-28 shrink-0 self-start rounded-2xl shadow-card md:w-40" />
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-full bg-lilac px-3 py-1 text-sm font-semibold text-[#4a22b8]">{PROJECT_TYPE_LABEL[p.type]}</span>
            <p className="mt-2 leading-relaxed">{p.description}</p>
            <p className="mt-2 text-sm text-muted">
              {[p.genre, p.language].filter(Boolean).join(", ")}. Directed by {p.director}. {p.locations.join(", ")}
              {p.shootStart && `. Shoot ${formatDate(p.shootStart)}${p.shootEnd ? ` to ${formatDate(p.shootEnd)}` : ""}`}.
            </p>
          </div>
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold">Roles</h2>
        {!roles.length && <Empty>No roles yet. Add the first one below.</Empty>}
        <ul className="grid gap-3 md:grid-cols-2">
          {roles.map((c) => (
            <li key={c.id} className={`${card} p-4`}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold leading-snug">{c.name}</h3>
                {c.minorRole && <span className="whitespace-nowrap rounded-full bg-peach px-2.5 py-0.5 text-sm">Child role</span>}
              </div>
              <p className="text-sm text-muted">Apply by {formatDate(c.deadline)} · {daysLeft(c.deadline)}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Link href={`/studio/talent?character=${c.id}`} className={`${btnSmall} gap-1.5 bg-brand text-white hover:bg-brand-dark`}><Icon name="search" size={16} />Find talent</Link>
                <Link href={`/studio/applications?character=${c.id}`} className={`${btnSmall} bg-tint hover:bg-line`}>{applicationsForCharacter(c.id).length} applied</Link>
                <span className="text-sm text-muted">{rankTalent(c.id).filter((r) => r.match.score >= 80).length} strong fits</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="discover" className="scroll-mt-4">
        <h2 className="text-lg font-bold">Show on Explore</h2>
        <div className="divide-y divide-line">
          <DiscoverToggle kind="poster" refId={p.id} on={isOnDiscover("poster", p.id)} back={`/studio/projects/${p.id}#discover`} label="Poster release" note="Shows the poster full screen to everyone on Explore." disabled={p.approved ? undefined : "Waiting for approval."} />
          {roles.map((c) => (
            <DiscoverToggle key={c.id} kind="audition" refId={c.id} on={isOnDiscover("audition", c.id)} back={`/studio/projects/${p.id}#discover`} label={`Casting call: ${c.name}`} note={`Until the deadline, ${formatDate(c.deadline)}`} disabled={p.approved ? undefined : "Waiting for approval."} />
          ))}
        </div>
        {discoverError && <Notice tone="error">{discoverError}</Notice>}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">Add a role</h2>
        <CharacterForm projectId={p.id} />
      </section>
    </div>
  );
}
