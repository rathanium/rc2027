import { Avatar } from "@/components/ui";
import { PROJECT_TYPE_LABEL } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { projectsForOrg, getOrg } from "@/lib/store";

export default async function StudioProfile() {
  const user = await requireUser("filmmaker");
  const org = getOrg(user.orgId!)!;
  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center gap-5 rounded bg-black p-6 text-white">
        <Avatar name={org.name} size={88} tone="#16262B" />
        <div>
          <h1 className="font-display text-4xl font-bold uppercase">{org.name}</h1>
          {org.nameKn && <p className="text-gold">{org.nameKn}</p>}
          <p className="text-sm text-gold">{org.verified ? "✓ Verified production house" : "Verification pending"} · {org.city}{org.foundedYear ? ` · since ${org.foundedYear}` : ""}</p>
        </div>
      </div>
      <p className="leading-relaxed">{org.about}</p>
      <section>
        <h2 className="mb-2 font-display text-2xl font-bold uppercase">On ReelChair</h2>
        <ul className="divide-y divide-line rounded border border-line bg-card text-sm">
          {projectsForOrg(org.id).map((p) => <li key={p.id} className="flex justify-between px-4 py-3"><span>{p.title}</span><span className="text-muted">{PROJECT_TYPE_LABEL[p.type]}</span></li>)}
        </ul>
      </section>
      <section>
        <h2 className="mb-2 font-display text-2xl font-bold uppercase">Previous work</h2>
        <ul className="list-disc pl-5 text-sm">{org.pastProjects.map((p) => <li key={p}>{p}</li>)}</ul>
      </section>
    </div>
  );
}
