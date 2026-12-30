import Link from "next/link";
import { signOut } from "@/app/actions";
import { SunsetScene } from "@/components/art";
import { Icon } from "@/components/icons";
import { Avatar, Poster, SectionTitle, Verified, btnGhost } from "@/components/ui";
import { BRAND } from "@/lib/brand";
import { PROJECT_TYPE_LABEL } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { getOrg, projectsForOrg } from "@/lib/store";

export const metadata = { title: "Profile" };

export default async function StudioProfile() {
  const user = await requireUser("filmmaker");
  const org = getOrg(user.orgId!)!;
  return (
    <div className="rc-rise max-w-4xl md:pt-8">
      <div className="relative h-44 overflow-hidden md:h-56 md:rounded-3xl"><SunsetScene wide /></div>
      <div className="relative space-y-7 px-4 md:px-2">
        <div className="-mt-12">
          <span className="inline-block rounded-[1.4rem] border-4 border-card"><Avatar name={org.name} size={92} /></span>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold md:text-3xl">{org.name}{org.verified && <Verified size={24} label="Verified production house" />}</h1>
          {org.nameKn && <p className="text-lg">{org.nameKn}</p>}
          <p className="text-muted">{org.verified ? "Verified production house" : "Verification pending"} in {org.city}{org.foundedYear ? `, since ${org.foundedYear}` : ""}</p>
        </div>
        <p className="leading-relaxed text-[#33365f]">{org.about}</p>
        <section>
          <SectionTitle href="/studio/projects" linkText="Manage">On {BRAND}</SectionTitle>
          <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
            {projectsForOrg(org.id).map((p) => (
              <Link key={p.id} href={`/studio/projects/${p.id}`} className="w-36 shrink-0">
                <Poster project={p} small className="h-48 rounded-2xl" />
                <span className="mt-1.5 block truncate font-semibold">{p.title}</span>
                <span className="text-sm text-muted">{PROJECT_TYPE_LABEL[p.type]}</span>
              </Link>
            ))}
          </div>
        </section>
        {org.pastProjects.length > 0 && (
          <section>
            <SectionTitle>Previous work</SectionTitle>
            <ul className="divide-y divide-line">{org.pastProjects.map((p) => <li key={p} className="flex items-center gap-3 py-3"><Icon name="film" className="text-brand" />{p}</li>)}</ul>
          </section>
        )}
        <form action={signOut} className="md:hidden"><button className={`${btnGhost} w-full`}><Icon name="logout" size={20} />Sign out</button></form>
      </div>
    </div>
  );
}
