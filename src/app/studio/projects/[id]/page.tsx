import Link from "next/link";
import { notFound } from "next/navigation";
import { Poster } from "@/components/ui";
import { PROJECT_TYPE_LABEL, daysLeft, formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { applicationsForCharacter, charactersForProject, getProject, isOnDiscover, rankTalent } from "@/lib/store";
import { DiscoverToggle } from "@/components/discover-toggle";
import { CharacterForm } from "./character-form";

export default async function ProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ discoverError?: string }> }) {
  const { id } = await params;
  const { discoverError } = await searchParams;
  const user = await requireUser("filmmaker");
  const p = getProject(id);
  if (!p || p.orgId !== user.orgId) notFound();
  const roles = charactersForProject(p.id);

  return (
    <div className="max-w-5xl space-y-8">
      <div className="flex flex-wrap gap-6">
        <Poster project={p} className="aspect-[2/3] w-40 rounded" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-semibold uppercase tracking-widest text-bronze">{PROJECT_TYPE_LABEL[p.type]} · {p.genre} · {p.language}</p>
          <h1 className="font-display text-4xl font-bold uppercase">{p.title}</h1>
          <p className="mt-2 text-sm leading-relaxed">{p.description}</p>
          <p className="mt-2 text-sm text-muted">
            Director {p.director} · {p.locations.join(", ")}
            {p.shootStart && ` · shoot ${formatDate(p.shootStart)}${p.shootEnd ? ` to ${formatDate(p.shootEnd)}` : ""}`}
          </p>
        </div>
      </div>

      <section>
        <h2 className="mb-2 font-display text-2xl font-bold uppercase">Roles</h2>
        <div className="overflow-x-auto rounded border border-line bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-muted">
              <tr><th className="p-3 font-medium">Character</th><th className="p-3 font-medium">Strong matches (80%+)</th><th className="p-3 font-medium">Applications</th><th className="p-3 font-medium">Deadline</th><th className="p-3" /></tr>
            </thead>
            <tbody>
              {roles.map((c) => (
                <tr key={c.id} className="border-t border-line">
                  <td className="p-3 font-medium">{c.name}{c.minorRole && <span className="ml-2 rounded bg-[#fff0ee] px-1.5 text-xs text-[#8a2a22]">child role</span>}</td>
                  <td className="p-3">{rankTalent(c.id).filter((r) => r.match.score >= 80).length}</td>
                  <td className="p-3">{applicationsForCharacter(c.id).length}</td>
                  <td className="p-3 text-muted">{formatDate(c.deadline)} · {daysLeft(c.deadline)}</td>
                  <td className="p-3 text-right"><Link href={`/studio/talent?character=${c.id}`} className="text-bronze underline">Find talent</Link></td>
                </tr>
              ))}
              {!roles.length && <tr><td colSpan={5} className="p-3 text-muted">No roles yet. Add the first one below.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section id="discover" className="scroll-mt-16">
        <h2 className="mb-2 font-display text-2xl font-bold uppercase">Show on Discover</h2>
        <div className="divide-y divide-line rounded border border-line bg-card px-4">
          <DiscoverToggle kind="poster" refId={p.id} on={isOnDiscover("poster", p.id)} back={`/studio/projects/${p.id}#discover`} label="Poster release" note="Shows the poster full screen to everyone on Discover." disabled={p.approved ? undefined : "Waiting for approval."} />
          {roles.map((c) => (
            <DiscoverToggle key={c.id} kind="audition" refId={c.id} on={isOnDiscover("audition", c.id)} back={`/studio/projects/${p.id}#discover`} label={`Casting call: ${c.name}`} note={`Until the deadline, ${formatDate(c.deadline)}`} disabled={p.approved ? undefined : "Waiting for approval."} />
          ))}
        </div>
        {discoverError && <p role="alert" className="mt-2 text-sm text-coral">{discoverError}</p>}
      </section>

      <section>
        <h2 className="mb-2 font-display text-2xl font-bold uppercase">Add a role</h2>
        <CharacterForm projectId={p.id} />
      </section>
    </div>
  );
}
