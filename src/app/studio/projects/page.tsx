import Link from "next/link";
import { Icon } from "@/components/icons";
import { Empty, PageHead, Poster, btnSmall } from "@/components/ui";
import { PROJECT_TYPE_LABEL } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { charactersForProject, projectsForOrg } from "@/lib/store";

export const metadata = { title: "Projects" };

export default async function Projects() {
  const user = await requireUser("filmmaker");
  const projects = projectsForOrg(user.orgId!);
  return (
    <div className="rc-rise px-4 pt-3 md:px-0 md:pt-8">
      <PageHead title="Projects" back="/studio" action={<Link href="/studio/projects/new" className={`${btnSmall} gap-1.5 bg-brand text-white hover:bg-brand-dark`}><Icon name="plus" size={18} />New</Link>} />
      {!projects.length && <Empty>No projects yet. Announce your first one to start casting.</Empty>}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {projects.map((p) => {
          const n = charactersForProject(p.id).length;
          return (
            <Link key={p.id} href={`/studio/projects/${p.id}`} className="group">
              <Poster project={p} className="aspect-[2/3] rounded-2xl shadow-card transition-transform group-hover:-translate-y-1" />
              <p className="mt-2 font-semibold">{p.title}</p>
              <p className="text-sm text-muted">{PROJECT_TYPE_LABEL[p.type]} · {n} {n === 1 ? "role" : "roles"}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
