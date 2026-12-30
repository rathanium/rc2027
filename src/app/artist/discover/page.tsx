import Link from "next/link";
import { CallRow } from "@/components/call-row";
import { Icon } from "@/components/icons";
import { Empty, PageHead, input } from "@/components/ui";
import { PROJECT_TYPE_LABEL } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { recommendedCalls, savedIds } from "@/lib/store";
import type { ProjectType } from "@/lib/types";

export const metadata = { title: "Find roles" };

export default async function FindRoles({ searchParams }: { searchParams: Promise<{ type?: string; q?: string }> }) {
  const { type, q } = await searchParams;
  const user = await requireUser("artist");
  const results = recommendedCalls(user.artistId!, { type, q });
  const saved = savedIds(user.id);
  const chip = (t?: string) => `/artist/discover?${new URLSearchParams({ ...(t ? { type: t } : {}), ...(q ? { q } : {}) })}`;
  const chipClass = (on: boolean) => `flex h-11 shrink-0 items-center rounded-full border px-4 text-[15px] font-medium ${on ? "border-brand bg-brand text-white" : "border-line bg-tint hover:border-[#c3c8ec]"}`;

  return (
    <div className="rc-rise px-4 pt-3">
      <PageHead title="Find roles" back="/artist" />
      <form role="search" className="relative">
        {type && <input type="hidden" name="type" value={type} />}
        <label className="sr-only" htmlFor="q">Search roles, projects or houses</label>
        <Icon name="search" size={20} className="absolute left-4 top-3.5 text-muted" />
        <input id="q" name="q" type="search" enterKeyHint="search" defaultValue={q} placeholder="Search roles, projects or houses" className={`${input} pl-12`} />
      </form>
      <nav aria-label="Type" className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
        <Link href={chip()} aria-current={!type ? "true" : undefined} className={chipClass(!type)}>All</Link>
        {(Object.keys(PROJECT_TYPE_LABEL) as ProjectType[]).map((t) => (
          <Link key={t} href={chip(t)} aria-current={type === t ? "true" : undefined} className={chipClass(type === t)}>{PROJECT_TYPE_LABEL[t]}</Link>
        ))}
      </nav>
      <p className="my-4 text-sm text-muted">{results.length} open {results.length === 1 ? "role" : "roles"} in Karnataka, best fit first</p>
      <div className="space-y-2.5">
        {results.length ? results.map((r) => <CallRow key={r.call.character.id} call={r.call} score={r.match.score} saved={saved.includes(r.call.character.id)} />) : <Empty>No open roles match that search. Try another category or a shorter word.</Empty>}
      </div>
    </div>
  );
}
