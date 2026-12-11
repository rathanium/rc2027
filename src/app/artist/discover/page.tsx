import Link from "next/link";
import { CallRow } from "@/components/call-row";
import { Empty, input } from "@/components/ui";
import { PROJECT_TYPE_LABEL } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { recommendedCalls, savedIds } from "@/lib/store";
import type { ProjectType } from "@/lib/types";

export default async function Discover({ searchParams }: { searchParams: Promise<{ type?: string; q?: string }> }) {
  const { type, q } = await searchParams;
  const user = await requireUser("artist");
  const results = recommendedCalls(user.artistId!, { type, q });
  const saved = savedIds(user.id);
  const chip = (t?: string) => `/artist/discover?${new URLSearchParams({ ...(t ? { type: t } : {}), ...(q ? { q } : {}) })}`;

  return (
    <div>
      <div className="bg-charcoal px-4 pb-3 pt-3">
        <form>
          {type && <input type="hidden" name="type" value={type} />}
          <label className="sr-only" htmlFor="q">Search</label>
          <input id="q" name="q" defaultValue={q} placeholder="Search roles, projects, production houses" className={input} />
        </form>
        <div className="mt-3 flex gap-2 overflow-x-auto">
          <Link href={chip()} className={`shrink-0 rounded-full px-3 py-1.5 font-display text-sm font-semibold uppercase ${!type ? "bg-gold text-black" : "text-[#bdb6ae]"}`}>All</Link>
          {(Object.keys(PROJECT_TYPE_LABEL) as ProjectType[]).map((t) => (
            <Link key={t} href={chip(t)} className={`shrink-0 rounded-full px-3 py-1.5 font-display text-sm font-semibold uppercase ${type === t ? "bg-gold text-black" : "text-[#bdb6ae]"}`}>
              {PROJECT_TYPE_LABEL[t]}
            </Link>
          ))}
        </div>
      </div>
      <p className="px-4 py-3 text-xs text-muted">{results.length} open roles in Karnataka, best fit first</p>
      {results.length ? results.map((r) => <CallRow key={r.call.character.id} call={r.call} score={r.match.score} saved={saved.includes(r.call.character.id)} />) : <div className="px-4"><Empty>No roles match that search.</Empty></div>}
    </div>
  );
}
