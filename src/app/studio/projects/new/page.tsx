import { createProject } from "@/app/actions";
import { PageHead, btnPrimary, input, label } from "@/components/ui";
import { BRAND } from "@/lib/brand";
import { PROJECT_TYPE_LABEL } from "@/lib/format";
import type { ProjectType } from "@/lib/types";

export const metadata = { title: "Announce a project" };

export default function NewProject() {
  return (
    <div className="rc-rise max-w-3xl px-4 pt-3 md:px-0 md:pt-8">
      <PageHead title="Announce a project" back="/studio/projects" />
      <form action={createProject} className="grid gap-5 sm:grid-cols-2 md:rounded-3xl md:border md:border-line md:bg-card md:p-7 md:shadow-card">
        <div><label className={label} htmlFor="title">Title</label><input id="title" name="title" required className={input} /></div>
        <div><label className={label} htmlFor="titleKn">Title in Kannada</label><input id="titleKn" name="titleKn" className={input} /></div>
        <div>
          <label className={label} htmlFor="type">Type</label>
          <select id="type" name="type" className={input}>
            {(Object.keys(PROJECT_TYPE_LABEL) as ProjectType[]).map((t) => <option key={t} value={t}>{PROJECT_TYPE_LABEL[t]}</option>)}
          </select>
        </div>
        <div><label className={label} htmlFor="genre">Genre</label><input id="genre" name="genre" className={input} /></div>
        <div><label className={label} htmlFor="director">Director</label><input id="director" name="director" required className={input} /></div>
        <div><label className={label} htmlFor="language">Language</label><input id="language" name="language" defaultValue="Kannada" className={input} /></div>
        <div><label className={label} htmlFor="shootStart">Shoot starts</label><input id="shootStart" name="shootStart" type="date" className={input} /></div>
        <div><label className={label} htmlFor="shootEnd">Shoot ends</label><input id="shootEnd" name="shootEnd" type="date" className={input} /></div>
        <div className="sm:col-span-2"><label className={label} htmlFor="locations">Locations (comma separated)</label><input id="locations" name="locations" placeholder="Mysuru, Sakleshpur" className={input} /></div>
        <div className="sm:col-span-2"><label className={label} htmlFor="description">Description</label><textarea id="description" name="description" rows={4} className={`${input} h-auto py-3`} /></div>
        <p className="text-sm text-muted sm:col-span-2">Poster upload comes with storage. New projects are reviewed by the {BRAND} team before artists see them.</p>
        <div className="sm:col-span-2"><button className={`${btnPrimary} w-full sm:w-auto`}>Create project</button></div>
      </form>
    </div>
  );
}
