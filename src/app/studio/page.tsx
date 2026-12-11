import Link from "next/link";
import { ActivityList } from "@/components/activity-list";
import { PrimaryLink, SectionTitle } from "@/components/ui";
import { STATUS_LABEL, daysLeft } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { applicationsForCharacter, charactersForProject, getArtist, projectsForOrg } from "@/lib/store";

export default async function Dashboard() {
  const user = await requireUser("filmmaker");
  const projects = projectsForOrg(user.orgId!);
  const roles = projects.flatMap((p) => charactersForProject(p.id).map((c) => ({ c, p })));
  const apps = roles.flatMap(({ c }) => applicationsForCharacter(c.id).map((a) => ({ a, c })));
  const kpis = [
    ["Open roles", roles.filter(({ c }) => daysLeft(c.deadline) !== "Closed").length],
    ["Applications", apps.length],
    ["New (not viewed)", apps.filter(({ a }) => a.status === "applied").length],
    ["Shortlisted", apps.filter(({ a }) => ["shortlisted", "invited", "audition"].includes(a.status)).length],
  ] as const;

  return (
    <div className="max-w-5xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-bold uppercase">Good to see you, {user.name.split(" ")[0]}</h1>
        <PrimaryLink href="/studio/projects/new">New project</PrimaryLink>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map(([k, v]) => (
          <div key={k} className="rounded border border-line bg-card p-4">
            <p className="text-xs uppercase text-muted">{k}</p>
            <p className="font-display text-4xl font-bold">{v}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <section>
          <SectionTitle action={<Link href="/studio/applications" className="text-sm text-bronze">Review all</Link>}>Latest applications</SectionTitle>
          <ul className="divide-y divide-line rounded border border-line bg-card">
            {apps
              .sort((x, y) => y.a.createdAt.localeCompare(x.a.createdAt))
              .slice(0, 6)
              .map(({ a, c }) => (
                <li key={a.id}>
                  <Link href={`/studio/artists/${a.artistId}?character=${c.id}`} className="flex items-center gap-3 px-4 py-3">
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{getArtist(a.artistId)?.displayName}</span>
                      <span className="block text-xs text-muted">{c.name} · {STATUS_LABEL[a.status]}</span>
                    </span>
                    <span className="font-display text-lg font-bold text-coral">{a.matchSnapshot}%</span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
        <section>
          <SectionTitle>Roles</SectionTitle>
          <ul className="space-y-2">
            {roles.map(({ c, p }) => (
              <li key={c.id} className="rounded border border-line bg-card px-4 py-3 text-sm">
                <Link href={`/studio/talent?character=${c.id}`} className="font-medium hover:underline">{c.name}</Link>
                <p className="text-xs text-muted">{p.title} · {applicationsForCharacter(c.id).length} applications · {daysLeft(c.deadline)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="-mx-4 md:mx-0">
        <ActivityList />
      </section>
    </div>
  );
}
