import Link from "next/link";
import { Poster, PrimaryLink } from "@/components/ui";
import { PROJECT_TYPE_LABEL } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { charactersForProject, projectsForOrg } from "@/lib/store";

export default async function Projects() {
  const user = await requireUser("filmmaker");
  const projects = projectsForOrg(user.orgId!);
  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-bold uppercase">Projects</h1>
        <PrimaryLink href="/studio/projects/new">New project</PrimaryLink>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {projects.map((p) => (
          <Link key={p.id} href={`/studio/projects/${p.id}`} className="group">
            <Poster project={p} className="aspect-[2/3] rounded group-hover:brightness-110" />
            <p className="mt-2 font-medium">{p.title}</p>
            <p className="text-xs text-muted">{PROJECT_TYPE_LABEL[p.type]} · {p.status.replace("_", " ")} · {charactersForProject(p.id).length} roles</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
